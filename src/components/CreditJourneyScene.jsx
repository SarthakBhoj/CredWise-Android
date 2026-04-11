import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * CREDIT JOURNEY SCENE
 *
 * GSAP/MetaMask-style scroll choreography for CredWise
 * Maps vertical scroll to camera + 3D model transforms
 *
 * 5-PHASE SCROLL CHOREOGRAPHY:
 * 1. SCROLL DOWN (INTRO) - Card appears calmly
 * 2. SCROLL RIGHT (HORIZONTAL ILLUSION) - Camera X-axis movement
 * 3. ZOOM OUT (CONTEXT) - Camera Z-axis backward
 * 4. SCROLL DOWN (PROGRESSION) - Camera Y-axis downward
 * 5. RELEASE PIN - Motion settles, normal scroll resumes
 */

const CreditJourneyScene = ({ className = "" }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const frameIdRef = useRef(null);
  const creditCardRef = useRef(null);
  const scrollListenerRef = useRef(null); // Add ref for scroll listener

  const [isVisible, setIsVisible] = useState(true);
  const [supportsWebGL, setSupportsWebGL] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // GSAP ScrollTrigger refs
  const scrollTriggerRef = useRef(null);

  // Check WebGL support
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      setSupportsWebGL(false);
    }
  }, []);

  // Intersection observer for performance
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    if (mountRef.current) {
      observer.observe(mountRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Main Three.js setup - RENDER ONLY
  useEffect(() => {
    if (!supportsWebGL || !mountRef.current) return;

    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = null; // Transparent for overlay

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0); // Transparent background - NO WHITE
    renderer.shadowMap.enabled = false; // DISABLE shadows to improve performance
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.background = "transparent"; // FORCE transparent
    renderer.domElement.style.willChange = "transform"; // Optimize for animations
    mount.appendChild(renderer.domElement);

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    // Create credit card model (placeholder for now)
    const creditCard = createCreditCardModel();
    creditCardRef.current = creditCard;
    scene.add(creditCard);

    console.log("💳 Credit card created and added to scene:", {
      position: creditCard.position,
      rotation: creditCard.rotation,
      scale: creditCard.scale,
      visible: creditCard.visible,
    });

    // Setup premium lighting
    setupPremiumLighting(scene);

    // Initial camera position
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, 0);

    // RENDER LOOP - NO ANIMATION LOGIC
    const render = () => {
      if (!isVisible) return;
      frameIdRef.current = requestAnimationFrame(render);
      renderer.render(scene, camera);
    };

    render();
    setIsLoading(false);

    // Handle resize
    const handleResize = () => {
      if (!mount) return;
      const newWidth = mount.clientWidth;
      const newHeight = mount.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    // Setup scroll choreography (PART 2 will implement this)
    if (!prefersReducedMotion) {
      setupScrollChoreography();
      // Initialize text elements with proper starting positions
      initializeKineticTypography();
      // Removed cursor interaction to prevent interference with scroll animations
    }

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      // Clean up scroll listener if it exists
      if (scrollListenerRef.current) {
        window.removeEventListener("scroll", scrollListenerRef.current);
      }
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }

      // Kill GSAP animations
      if (scrollTriggerRef.current) scrollTriggerRef.current.kill();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }

      // Dispose Three.js objects
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [isVisible, supportsWebGL, prefersReducedMotion]);

  // Create credit card 3D model (enhanced with better geometry and animations)
  const createCreditCardModel = () => {
    const group = new THREE.Group();
    group.name = "creditCard";

    // Enhanced credit card geometry with rounded corners
    const cardGeometry = new THREE.BoxGeometry(4, 2.5, 0.15, 16, 16, 1);

    // Apply rounded corners by modifying vertices
    const positions = cardGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);

      // Round the corners
      if (Math.abs(x) > 1.8 && Math.abs(y) > 1.1) {
        const cornerRadius = 0.2;
        const signX = Math.sign(x);
        const signY = Math.sign(y);
        const newX =
          signX *
          (1.8 +
            cornerRadius *
              Math.cos(Math.atan2(Math.abs(y) - 1.1, Math.abs(x) - 1.8)));
        const newY =
          signY *
          (1.1 +
            cornerRadius *
              Math.sin(Math.atan2(Math.abs(y) - 1.1, Math.abs(x) - 1.8)));
        positions.setXYZ(i, newX, newY, z);
      }
    }
    positions.needsUpdate = true;
    cardGeometry.computeVertexNormals();

    // CARD MATERIAL (MANDATORY) - FULLY OPAQUE
    const cardMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a2e,
      metalness: 0.3,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: false, // MANDATORY: Card must be fully opaque
      opacity: 1, // MANDATORY: Full opacity
      depthWrite: true, // MANDATORY: Proper depth handling
      side: THREE.FrontSide, // MANDATORY: Single-sided rendering
    });

    const card = new THREE.Mesh(cardGeometry, cardMaterial);
    card.renderOrder = 0; // MANDATORY: Card renders first

    // Add holographic stripe (FRONT FACE) - ONLY green strip, white strip removed
    const stripeGeometry = new THREE.PlaneGeometry(3.8, 0.4);
    const stripeMaterial = new THREE.MeshBasicMaterial({
      color: 0x14b8a6, // Teal/green color - this is the ONLY strip on front face
      transparent: true,
      opacity: 0.8,
    });

    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    stripe.position.set(0, 0.8, 0.08); // FRONT face (positive Z)
    card.add(stripe);

    // REMOVED: White CredWise logo - this was the unwanted white strip

    // Add card number with better styling (less prominent to avoid white artifacts)
    const numberGeometry = new THREE.PlaneGeometry(2.5, 0.3);
    const numberMaterial = new THREE.MeshBasicMaterial({
      color: 0x64748b, // Darker gray instead of light gray
      transparent: true,
      opacity: 0.6, // Reduced opacity
    });

    const cardNumber = new THREE.Mesh(numberGeometry, numberMaterial);
    cardNumber.position.set(0, -0.2, 0.08);
    card.add(cardNumber);

    // Add chip
    const chipGeometry = new THREE.BoxGeometry(0.4, 0.3, 0.05);
    const chipMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffd700,
      metalness: 0.8,
      roughness: 0.2,
    });

    const chip = new THREE.Mesh(chipGeometry, chipMaterial);
    chip.position.set(-1.2, -0.2, 0.1);
    card.add(chip);

    // Add contactless symbol
    const contactlessGeometry = new THREE.RingGeometry(0.15, 0.2, 16);
    const contactlessMaterial = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.6,
    });

    const contactless = new THREE.Mesh(
      contactlessGeometry,
      contactlessMaterial,
    );
    contactless.position.set(1.2, -0.2, 0.08);
    contactless.rotation.x = Math.PI / 2;
    card.add(contactless);

    // Add back face logo (BACK FACE ONLY - FINAL: vertical flip correction for PlaneGeometry back-face V inversion)
    const textureLoader = new THREE.TextureLoader();
    const backTexture = textureLoader.load(
      "/icon.png",
      // onLoad callback
      (texture) => {
        console.log("✅ Back face texture loaded successfully");
      },
      // onProgress callback
      undefined,
      // onError callback
      (error) => {
        console.warn("⚠️ Failed to load back face texture:", error);
      },
    );

    // FINAL FIX - VERTICAL FLIP ONLY (PlaneGeometry back-face V inversion correction)
    backTexture.colorSpace = THREE.SRGBColorSpace;
    backTexture.generateMipmaps = true;
    backTexture.minFilter = THREE.LinearMipmapLinearFilter;
    backTexture.magFilter = THREE.LinearFilter;
    backTexture.wrapS = THREE.ClampToEdgeWrapping;
    backTexture.wrapT = THREE.ClampToEdgeWrapping;
    backTexture.flipY = false; // Keep standard orientation
    // MANDATORY ACTION - VERTICAL FLIP ONLY
    backTexture.repeat.y = -1; // EXACTLY: Vertical flip correction
    backTexture.offset.y = 1; // EXACTLY: Offset correction for vertical flip
    backTexture.needsUpdate = true;

    const backLogoGeometry = new THREE.PlaneGeometry(1.0, 1.0);
    // LOGO MATERIAL (MANDATORY) - FINAL BUG FIX
    const backLogoMaterial = new THREE.MeshBasicMaterial({
      map: backTexture,
      transparent: true, // MANDATORY: PNG transparency
      alphaTest: 0.3, // MANDATORY: Relaxed alpha test
      depthWrite: false, // MANDATORY: Must remain false
      opacity: 1.0, // Full opacity, PNG alpha handles transparency
      side: THREE.DoubleSide, // MANDATORY FIX 3: Prevent grazing-angle disappearance
      // Prevent Z-fighting with back face
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const backLogo = new THREE.Mesh(backLogoGeometry, backLogoMaterial);
    // MANDATORY FIX: Position with offset AWAY from card surface (more negative Z)
    backLogo.position.set(0, -0.5, -0.078); // BACK face, offset from card surface
    // FINAL FIX - ROTATION ONLY (PlaneGeometry handles UV mirroring)
    backLogo.rotation.y = Math.PI; // KEEP ONLY: Face outward from back
    // REMOVED: backLogo.scale.set(-1, 1, 1) (causes vertical inversion)
    backLogo.renderOrder = 1; // MANDATORY: Logo renders after card
    card.add(backLogo);

    group.add(card);

    // Start with good default position (no dramatic initial state)
    group.scale.set(1, 1, 1); // Normal size
    group.position.set(0, 0, 0); // Center position
    group.rotation.set(0, 0, 0); // No rotation

    return group;
  };

  // Setup premium fintech lighting (ENHANCED)
  const setupPremiumLighting = (scene) => {
    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0x64748b, 0.4);
    scene.add(ambientLight);

    // Key light (main directional) - more dramatic
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(8, 8, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 4096;
    keyLight.shadow.mapSize.height = 4096;
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 50;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    scene.add(keyLight);

    // Fill light (softer, opposite side)
    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.6);
    fillLight.position.set(-5, 3, 5);
    scene.add(fillLight);

    // Rim light (edge definition) - more intense
    const rimLight = new THREE.DirectionalLight(0x14b8a6, 0.5);
    rimLight.position.set(0, 0, -8);
    scene.add(rimLight);

    // Additional dramatic lighting
    const accentLight1 = new THREE.SpotLight(
      0x14b8a6,
      0.8,
      20,
      Math.PI / 6,
      0.5,
    );
    accentLight1.position.set(5, 5, 5);
    accentLight1.target.position.set(0, 0, 0);
    scene.add(accentLight1);
    scene.add(accentLight1.target);

    const accentLight2 = new THREE.SpotLight(
      0x6366f1,
      0.6,
      15,
      Math.PI / 8,
      0.3,
    );
    accentLight2.position.set(-5, -3, 3);
    accentLight2.target.position.set(0, 0, 0);
    scene.add(accentLight2);
    scene.add(accentLight2.target);
  };

  // PART 2: Scroll choreography setup (5-PHASE IMPLEMENTATION) - ENHANCED
  const setupScrollChoreography = () => {
    if (!cameraRef.current || !creditCardRef.current) {
      console.warn(
        "⚠️ Camera or credit card not ready for scroll choreography",
      );
      return;
    }

    console.log("🎬 Setting up scroll choreography");

    const camera = cameraRef.current;
    const creditCard = creditCardRef.current;

    console.log("📦 Credit card initial state:", {
      position: creditCard.position,
      rotation: creditCard.rotation,
      scale: creditCard.scale,
    });

    // SIMPLE SCROLL ANIMATION - NO FLICKERING
    const handleSimpleScroll = () => {
      const section = document.querySelector(".credit-journey-section");
      if (!section || !creditCard || !camera) {
        return;
      }

      const rect = section.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -rect.top / (rect.height - window.innerHeight)),
      );

      // Simple, smooth animations based on scroll
      const scale = 0.8 + progress * 0.4; // Scale from 0.8 to 1.2
      const rotationY = progress * Math.PI * 0.5; // Gentle rotation
      const positionZ = progress * -2; // Slight movement

      // Apply transformations smoothly
      creditCard.scale.setScalar(scale);
      creditCard.rotation.y = rotationY;
      creditCard.position.z = positionZ;

      // Gentle camera movement
      camera.position.z = 8 - progress * 1;
    };

    // Add throttled scroll listener
    let scrollTimeout;
    const throttledScroll = () => {
      if (!scrollTimeout) {
        scrollTimeout = setTimeout(() => {
          handleSimpleScroll();
          scrollTimeout = null;
        }, 16); // ~60fps
      }
    };

    // RESTORE PROPER GSAP 5-PHASE SCROLL CHOREOGRAPHY
    // This is the correct implementation of your vision
    scrollTriggerRef.current = ScrollTrigger.create({
      trigger: ".credit-journey-section",
      start: "top top",
      end: "+=500vh", // Reduced from 600vh to 500vh for slightly faster animation
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      refreshPriority: -1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (self.isActive) {
          const progress = self.progress;

          // ANIMATE TEXT STEPS BASED ON SCROLL PROGRESS
          animateTextSteps(progress);

          // PHASE 1: SCROLL DOWN (INTRO) - Card appears calmly
          if (progress < 0.2) {
            const phaseProgress = progress / 0.2;

            gsap.to(creditCard.scale, {
              x: 0.1 + phaseProgress * 1.4,
              y: 0.1 + phaseProgress * 1.4,
              z: 0.1 + phaseProgress * 1.4,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(creditCard.rotation, {
              x: Math.PI - phaseProgress * Math.PI,
              y: phaseProgress * Math.PI * 0.1,
              z: 0,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(creditCard.position, {
              x: 0,
              y: 0,
              z: -5 + phaseProgress * 5,
              duration: 1.5,
              ease: "power2.out",
            });

            // REMOVED: updatePhaseContent("intro") - using kinetic typography instead
          }
          // PHASE 2: SCROLL RIGHT (HORIZONTAL ILLUSION) - Camera X-axis movement
          else if (progress < 0.4) {
            const phaseProgress = (progress - 0.2) / 0.2;

            gsap.to(creditCard.rotation, {
              x: 0,
              y: phaseProgress * Math.PI * 1.2,
              z: phaseProgress * Math.PI * 0.2,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(creditCard.position, {
              x: phaseProgress * 4,
              y: Math.sin(phaseProgress * Math.PI * 2) * 0.2,
              z: 0,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(camera.position, {
              x: phaseProgress * 2,
              y: 0,
              z: 8,
              duration: 1.5,
              ease: "power2.out",
            });

            // REMOVED: updatePhaseContent("analysis") - using kinetic typography instead
          }
          // PHASE 3: ZOOM OUT (CONTEXT) - Camera Z-axis backward
          else if (progress < 0.6) {
            const phaseProgress = (progress - 0.4) / 0.2;

            gsap.to(creditCard.scale, {
              x: 1.5 - phaseProgress * 1.0,
              y: 1.5 - phaseProgress * 1.0,
              z: 1.5 - phaseProgress * 1.0,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(camera.position, {
              x: 2,
              y: phaseProgress * 1,
              z: 8 + phaseProgress * 6,
              duration: 1.5,
              ease: "power2.out",
            });

            // REMOVED: updatePhaseContent("opportunities") - using kinetic typography instead
          }
          // PHASE 4: SCROLL DOWN (PROGRESSION) - Camera Y-axis downward
          else if (progress < 0.8) {
            const phaseProgress = (progress - 0.6) / 0.2;

            gsap.to(creditCard.position, {
              x: 4 - phaseProgress * 4,
              y: -phaseProgress * 2,
              z: -phaseProgress * 2,
              duration: 1.5,
              ease: "power2.out",
            });

            gsap.to(camera.position, {
              x: 2 - phaseProgress * 2,
              y: 1 - phaseProgress * 3,
              z: 14 - phaseProgress * 2,
              duration: 1.5,
              ease: "power2.out",
            });

            // REMOVED: updatePhaseContent("action") - using kinetic typography instead
          }
          // PHASE 5: FINAL SETTLE - Everything comes to rest
          else {
            gsap.to(creditCard.scale, {
              x: 1,
              y: 1,
              z: 1,
              duration: 2.0,
              ease: "power2.out",
            });

            gsap.to(creditCard.rotation, {
              x: 0,
              y: 0,
              z: 0,
              duration: 2.0,
              ease: "power2.out",
            });

            gsap.to(creditCard.position, {
              x: 0,
              y: 0,
              z: 0,
              duration: 2.0,
              ease: "power2.out",
            });

            gsap.to(camera.position, {
              x: 0,
              y: 0,
              z: 8,
              duration: 2.0,
              ease: "power2.out",
            });
          }
        }
      },
      onRefresh: () => {
        console.log("🔄 ScrollTrigger refreshed");
      },
    });

    console.log("✅ GSAP 5-phase scroll choreography restored");

    /* DISABLED TO PREVENT FLICKERING - COMPLEX 5-PHASE ANIMATION
      // This contains the detailed 3D choreography but was causing flickering issues
      // Keep for future reference when we can solve the flickering problem
      // Main scroll choreography controller - FIXED FOR UPWARD SCROLLING
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: ".credit-journey-section",
        start: "top top",
        end: "bottom bottom",
        pin: true,
        scrub: 1, // REDUCED back to 1 for better responsiveness
        anticipatePin: 1, // Helps with pin flickering
        refreshPriority: -1, // Lower priority to reduce conflicts
        invalidateOnRefresh: true, // Prevent stale calculations
        onUpdate: (self) => {
          // Add debouncing to prevent rapid updates
          if (self.isActive) {
          const progress = self.progress;

          // Map scroll progress to 5 phases with SMOOTH animations (FIXED SPEED)
          if (progress < 0.2) {
            // PHASE 1: DRAMATIC ENTRANCE - Card flips and zooms in
            const phaseProgress = progress / 0.2;

            gsap.to(creditCard.scale, {
              x: 0.1 + phaseProgress * 1.4, // Zoom from tiny to large
              y: 0.1 + phaseProgress * 1.4,
              z: 0.1 + phaseProgress * 1.4,
              duration: 2.0, // INCREASED from 1.2s for ultra-smooth
              ease: "power1.out", // GENTLER easing
            });

            gsap.to(creditCard.rotation, {
              x: Math.PI - phaseProgress * Math.PI, // Flip from back to front
              y: phaseProgress * Math.PI * 0.15, // REDUCED rotation
              z: 0,
              duration: 2.0, // INCREASED
              ease: "power1.out",
            });

            gsap.to(creditCard.position, {
              x: 0,
              y: 0,
              z: -5 + phaseProgress * 5, // Move from far back to center
              duration: 2.0, // INCREASED
              ease: "power1.out",
            });

            gsap.to(camera.position, {
              x: 0,
              y: 0,
              z: 8,
              duration: 2.0, // INCREASED
              ease: "power1.out",
            });

            updatePhaseContent("intro");
          } else if (progress < 0.4) {
            // PHASE 2: HORIZONTAL SWEEP - Card spins and moves right
            const phaseProgress = (progress - 0.2) / 0.2;

            gsap.to(creditCard.scale, {
              x: 1.5,
              y: 1.5,
              z: 1.5, // Keep large
              duration: 1.8, // INCREASED
              ease: "power1.out",
            });

            gsap.to(creditCard.rotation, {
              x: 0,
              y: phaseProgress * Math.PI * 1.5, // REDUCED from 720° to 540°
              z: phaseProgress * Math.PI * 0.3, // REDUCED tilt
              duration: 1.8, // INCREASED
              ease: "power1.out",
            });

            gsap.to(creditCard.position, {
              x: phaseProgress * 6, // Sweep right
              y: Math.sin(phaseProgress * Math.PI * 2) * 0.3, // REDUCED floating
              z: 0,
              duration: 1.8, // INCREASED
              ease: "power1.out",
            });

            gsap.to(camera.position, {
              x: phaseProgress * 3,
              y: 0,
              z: 8,
              duration: 1.8, // INCREASED
              ease: "power1.out",
            });

            updatePhaseContent("analysis");
          } else if (progress < 0.6) {
            // PHASE 3: ZOOM OUT EXPLOSION - Card shrinks dramatically
            const phaseProgress = (progress - 0.4) / 0.2;

            gsap.to(creditCard.scale, {
              x: 1.5 - phaseProgress * 1.2, // Shrink dramatically
              y: 1.5 - phaseProgress * 1.2,
              z: 1.5 - phaseProgress * 1.2,
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(creditCard.rotation, {
              x: phaseProgress * Math.PI * 0.2, // REDUCED tilt
              y: Math.PI * 1.5 + phaseProgress * Math.PI * 0.8, // REDUCED spinning
              z: Math.PI * 0.3 - phaseProgress * Math.PI * 0.3, // Level out
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(creditCard.position, {
              x: 6 - phaseProgress * 2, // Move back towards center
              y: phaseProgress * -1, // Drop down
              z: -phaseProgress * 3, // Move away
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(camera.position, {
              x: 3,
              y: phaseProgress * 2, // Camera rises
              z: 8 + phaseProgress * 8, // REDUCED zoom out
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            updatePhaseContent("opportunities");
          } else if (progress < 0.8) {
            // PHASE 4: DIVE DOWN - Card and camera plunge
            const phaseProgress = (progress - 0.6) / 0.2;

            gsap.to(creditCard.scale, {
              x: 0.3 + phaseProgress * 0.4, // Grow slightly
              y: 0.3 + phaseProgress * 0.4,
              z: 0.3 + phaseProgress * 0.4,
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(creditCard.rotation, {
              x: Math.PI * 0.2 + phaseProgress * Math.PI * 0.15, // REDUCED rotation
              y: Math.PI * 2.3 + phaseProgress * Math.PI * 0.7, // REDUCED spinning
              z: phaseProgress * Math.PI * 0.2, // REDUCED wobble
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(creditCard.position, {
              x: 4 - phaseProgress * 4, // Return to center
              y: -1 - phaseProgress * 3, // REDUCED dive
              z: -3 + phaseProgress * 2, // Come closer
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(camera.position, {
              x: 3 - phaseProgress * 3,
              y: 2 - phaseProgress * 6, // REDUCED camera dive
              z: 16 - phaseProgress * 4, // REDUCED zoom
              duration: 1.0, // SLOWED DOWN
              ease: "power1.out",
            });

            updatePhaseContent("action");
          } else {
            // PHASE 5: FINAL SETTLE - Everything comes to rest
            gsap.to(creditCard.scale, {
              x: 1,
              y: 1,
              z: 1,
              duration: 1.5, // SLOWED DOWN
              ease: "power1.out", // GENTLER easing
            });

            gsap.to(creditCard.rotation, {
              x: 0,
              y: 0,
              z: 0,
              duration: 1.5, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(creditCard.position, {
              x: 0,
              y: 0,
              z: 0,
              duration: 1.5, // SLOWED DOWN
              ease: "power1.out",
            });

            gsap.to(camera.position, {
              x: 0,
              y: 0,
              z: 8,
              duration: 1.5, // SLOWED DOWN
              ease: "power1.out",
            });

            updatePhaseContent("action");
          }
        },
        onRefresh: () => {
          console.log("🔄 ScrollTrigger refreshed");
        },
      });
      */ // END DISABLED ScrollTrigger - Complex 5-phase animation
  };

  // REMOVED: updatePhaseContent function - no longer needed with kinetic typography

  // Initialize kinetic typography elements with proper starting positions
  const initializeKineticTypography = () => {
    const line1 = document.querySelector(".line-1");
    const line2 = document.querySelector(".line-2");
    const line3 = document.querySelector(".line-3");
    const line4 = document.querySelector(".line-4");

    if (!line1 || !line2 || !line3 || !line4) {
      console.warn("⚠️ Text elements not found for initialization");
      return;
    }

    // CRITICAL: Set ALL elements to opacity 0 and off-screen positions
    // GSAP.com method: ONLY ONE element visible at any time
    gsap.set([line1, line2, line3, line4], {
      opacity: 0, // ALL start invisible
      xPercent: -100, // ALL start off-screen left
    });

    console.log("✅ GSAP.com method initialized - ALL elements opacity: 0");
    console.log("   Line 1: TOP LANE (28%) - Above card");
    console.log("   Line 2: CENTER LANE (42%) - Clear of card");
    console.log("   Line 3: CENTER LANE (42%) - Clear of card");
    console.log("   Line 4: BOTTOM LANE (58%) - Below card");
  };

  // Animate side panels based on scroll progress
  const animateSidePanels = (progress) => {
    const leftPanel = document.querySelector(".animated-panel-left");
    const rightPanel = document.querySelector(".animated-panel-right");

    if (!leftPanel || !rightPanel) return;

    // Different animations for different phases
    if (progress < 0.2) {
      // Phase 1: Panels slide in from sides
      gsap.to(leftPanel, {
        x: 400, // Slide in from left
        opacity: 1,
        duration: 1.5,
        ease: "power2.out",
      });
      gsap.to(rightPanel, {
        x: -400, // Slide in from right
        opacity: 1,
        duration: 1.5,
        ease: "power2.out",
        delay: 0.2,
      });
    } else if (progress < 0.4) {
      // Phase 2: Panels move with horizontal motion
      const phaseProgress = (progress - 0.2) / 0.2;
      gsap.to(leftPanel, {
        x: 400 + phaseProgress * 100,
        y: Math.sin(phaseProgress * Math.PI * 4) * 30,
        rotation: phaseProgress * 5,
        duration: 1.2,
        ease: "power2.out",
      });
      gsap.to(rightPanel, {
        x: -400 - phaseProgress * 100,
        y: Math.cos(phaseProgress * Math.PI * 4) * 30,
        rotation: -phaseProgress * 5,
        duration: 1.2,
        ease: "power2.out",
      });
    } else if (progress < 0.6) {
      // Phase 3: Panels zoom out with main content
      const phaseProgress = (progress - 0.4) / 0.2;
      gsap.to([leftPanel, rightPanel], {
        scale: 1 - phaseProgress * 0.3,
        opacity: 1 - phaseProgress * 0.4,
        y: phaseProgress * 50,
        duration: 1.0,
        ease: "power2.out",
      });
    } else if (progress < 0.8) {
      // Phase 4: Panels dive down
      const phaseProgress = (progress - 0.6) / 0.2;
      gsap.to(leftPanel, {
        y: 50 + phaseProgress * 200,
        x: 400 - phaseProgress * 100,
        opacity: 0.6 - phaseProgress * 0.3,
        rotation: phaseProgress * 15,
        duration: 1.0,
        ease: "power2.out",
      });
      gsap.to(rightPanel, {
        y: 50 + phaseProgress * 200,
        x: -400 + phaseProgress * 100,
        opacity: 0.6 - phaseProgress * 0.3,
        rotation: -phaseProgress * 15,
        duration: 1.0,
        ease: "power2.out",
      });
    } else {
      // Phase 5: Panels return to center and settle
      gsap.to([leftPanel, rightPanel], {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotation: 0,
        duration: 2.0,
        ease: "power2.out",
      });
    }
  };

  // GSAP.COM EXACT METHOD - KINETIC TYPOGRAPHY
  // ABSOLUTE RULE: ONLY ONE TEXT ELEMENT VISIBLE AT ANY TIME
  // HARD GATES: Strict timeline windows with opacity control
  const animateTextSteps = (progress) => {
    const line1 = document.querySelector(".line-1");
    const line2 = document.querySelector(".line-2");
    const line3 = document.querySelector(".line-3");
    const line4 = document.querySelector(".line-4");

    if (!line1 || !line2 || !line3 || !line4) {
      console.warn("⚠️ Text elements not found for kinetic typography");
      return;
    }

    // TIMELINE WINDOW 0.00–0.20: Line 1 enters from LEFT, ALL others opacity 0
    if (progress < 0.2) {
      const phaseProgress = progress / 0.2;

      // Line 1: Enter from LEFT with glow animation
      gsap.set(line1, {
        xPercent: -100 + 100 * phaseProgress, // -100 → 0
        opacity: phaseProgress, // 0 → 1
        "--glow-opacity": phaseProgress * 0.6, // 0 → 0.6
        "--glow-blur": phaseProgress * 16, // 0 → 16
      });

      // ALL OTHERS: opacity 0, no glow (HARD GATE)
      gsap.set([line2, line3, line4], {
        opacity: 0,
        "--glow-opacity": 0,
        "--glow-blur": 0,
      });
    }
    // TIMELINE WINDOW 0.20–0.40: Line 1 exits RIGHT, Line 2 enters RIGHT, ALL others opacity 0
    else if (progress < 0.4) {
      const phaseProgress = (progress - 0.2) / 0.2;

      // Line 1: Exit to RIGHT (xPercent: 0 → 100, opacity: 1 → 0)
      gsap.set(line1, {
        xPercent: 100 * phaseProgress, // 0 → 100
        opacity: 1 - phaseProgress, // 1 → 0
      });

      // Line 2: Enter from RIGHT (xPercent: 100 → 0, opacity: 0 → 1)
      gsap.set(line2, {
        xPercent: 100 - 100 * phaseProgress, // 100 → 0
        opacity: phaseProgress, // 0 → 1
      });

      // ALL OTHERS: opacity 0 (HARD GATE)
      gsap.set([line3, line4], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.40–0.60: Line 2 exits LEFT, Line 3 enters LEFT, ALL others opacity 0
    else if (progress < 0.6) {
      const phaseProgress = (progress - 0.4) / 0.2;

      // Line 2: Exit to LEFT (xPercent: 0 → -100, opacity: 1 → 0)
      gsap.set(line2, {
        xPercent: -100 * phaseProgress, // 0 → -100
        opacity: 1 - phaseProgress, // 1 → 0
      });

      // Line 3: Enter from LEFT (xPercent: -100 → 0, opacity: 0 → 1)
      gsap.set(line3, {
        xPercent: -100 + 100 * phaseProgress, // -100 → 0
        opacity: phaseProgress, // 0 → 1
      });

      // ALL OTHERS: opacity 0 (HARD GATE)
      gsap.set([line1, line4], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.60–0.80: Line 3 exits RIGHT, Line 4 enters RIGHT, ALL others opacity 0
    else if (progress < 0.8) {
      const phaseProgress = (progress - 0.6) / 0.2;

      // Line 3: Exit to RIGHT (xPercent: 0 → 100, opacity: 1 → 0)
      gsap.set(line3, {
        xPercent: 100 * phaseProgress, // 0 → 100
        opacity: 1 - phaseProgress, // 1 → 0
      });

      // Line 4: Enter from RIGHT (xPercent: 100 → 0, opacity: 0 → 1)
      gsap.set(line4, {
        xPercent: 100 - 100 * phaseProgress, // 100 → 0
        opacity: phaseProgress, // 0 → 1
      });

      // ALL OTHERS: opacity 0 (HARD GATE)
      gsap.set([line1, line2], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.80–1.00: Line 4 fades out, ALL opacity 0
    else {
      const phaseProgress = (progress - 0.8) / 0.2;

      // Line 4: Fade out (opacity: 1 → 0)
      gsap.set(line4, {
        opacity: 1 - phaseProgress, // 1 → 0
      });

      // ALL OTHERS: opacity 0 (HARD GATE)
      gsap.set([line1, line2, line3], {
        opacity: 0,
      });
    }

    // Debug: Log which element is visible
    const visibleElement =
      progress < 0.2
        ? "line-1"
        : progress < 0.4
          ? "line-1→line-2"
          : progress < 0.6
            ? "line-2→line-3"
            : progress < 0.8
              ? "line-3→line-4"
              : "line-4→fade";

    console.log(
      `🎬 GSAP.com method: ${(progress * 100).toFixed(1)}% - ${visibleElement}`,
    );

    // Animate bold finance symbols as side actors
    animateBoldFinanceSymbols(progress);
  };

  // BOLD FINANCE SYMBOL ANIMATION - EXPRESSIVE SIDE ACTORS
  // CORNER-LOCKED BUTTERFLY MOTION - ORGANIC FROM CORNERS ONLY
  // CRITICAL: Symbols originate from corners, flutter inward slightly, return to SAME corner
  const animateBoldFinanceSymbols = (progress) => {
    const step1Symbol = document.querySelector(".symbol-step1-topleft");
    const step2SymbolTopRight = document.querySelector(
      ".symbol-step2-topright",
    );
    const step2SymbolBottomLeft = document.querySelector(
      ".symbol-step2-bottomleft",
    );
    const step3Symbol = document.querySelector(".symbol-step3-bottomleft");
    const step4SymbolTopLeft = document.querySelector(".symbol-step4-topleft");
    const step4SymbolBottomRight = document.querySelector(
      ".symbol-step4-bottomright",
    );

    if (
      !step1Symbol ||
      !step2SymbolTopRight ||
      !step2SymbolBottomLeft ||
      !step3Symbol ||
      !step4SymbolTopLeft ||
      !step4SymbolBottomRight
    ) {
      return; // Symbols are optional, don't warn if missing
    }

    // TIMELINE WINDOW 0.00–0.20: Step 1 - ₹ butterfly from TOP-LEFT corner
    if (progress < 0.2) {
      const phaseProgress = progress / 0.2;

      // Step 1 symbol: Butterfly entry from TOP-LEFT CORNER
      gsap.set(step1Symbol, {
        // FLUTTER INWARD from corner (x/y relative to corner position)
        x: 40 * phaseProgress, // 0 → 40px (toward center)
        y: 30 * phaseProgress, // 0 → 30px (toward center)
        rotation: -35 + 35 * phaseProgress, // -35deg → 0deg
        scale: 0.85 + 0.15 * phaseProgress, // 0.85 → 1
        opacity: phaseProgress * 0.65, // 0 → 0.65 (INCREASED for clarity)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // All other symbols hidden
      gsap.set(
        [
          step2SymbolTopRight,
          step2SymbolBottomLeft,
          step3Symbol,
          step4SymbolTopLeft,
          step4SymbolBottomRight,
        ],
        {
          opacity: 0,
        },
      );
    }
    // TIMELINE WINDOW 0.20–0.40: Step 1 exits to corner, Step 2 - % (TOP-RIGHT) and → (BOTTOM-LEFT) from corners
    else if (progress < 0.4) {
      const phaseProgress = (progress - 0.2) / 0.2;

      // Step 1 symbol: Butterfly exit (BACK TO TOP-LEFT CORNER)
      gsap.set(step1Symbol, {
        x: 40 - 40 * phaseProgress, // 40px → 0 (back to corner)
        y: 30 - 30 * phaseProgress, // 30px → 0 (back to corner)
        rotation: -25 * phaseProgress, // 0deg → -25deg
        scale: 1 - 0.15 * phaseProgress, // 1 → 0.85
        opacity: 0.65 * (1 - phaseProgress), // 0.65 → 0 (UPDATED from 0.5)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      // Step 2 top-right symbol: Butterfly entry from TOP-RIGHT CORNER
      gsap.set(step2SymbolTopRight, {
        x: -35 * phaseProgress, // 0 → -35px (toward center from right)
        y: 25 * phaseProgress, // 0 → 25px (toward center from top)
        rotation: 35 - 35 * phaseProgress, // 35deg → 0deg
        scale: 0.85 + 0.15 * phaseProgress, // 0.85 → 1
        opacity: phaseProgress * 0.7, // 0 → 0.7 (INCREASED for clarity)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // Step 2 bottom-left symbol: Butterfly entry from BOTTOM-LEFT CORNER
      gsap.set(step2SymbolBottomLeft, {
        x: 30 * phaseProgress, // 0 → 30px (toward center from left)
        y: -20 * phaseProgress, // 0 → -20px (toward center from bottom)
        rotation: -30 + 25 * phaseProgress, // -30deg → -5deg
        scale: 0.85 + 0.15 * phaseProgress, // 0.85 → 1
        opacity: phaseProgress * 0.6, // 0 → 0.6 (INCREASED from 0.45)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // Other symbols hidden
      gsap.set([step3Symbol, step4SymbolTopLeft, step4SymbolBottomRight], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.40–0.60: Step 2 exits to corners, Step 3 - ↑ from BOTTOM-LEFT corner
    else if (progress < 0.6) {
      const phaseProgress = (progress - 0.4) / 0.2;

      // Step 2 symbols: Butterfly exit (BACK TO THEIR CORNERS)
      gsap.set(step2SymbolTopRight, {
        x: -35 + 35 * phaseProgress, // -35px → 0 (back to TOP-RIGHT corner)
        y: 25 - 25 * phaseProgress, // 25px → 0 (back to TOP-RIGHT corner)
        rotation: 30 * phaseProgress, // 0deg → 30deg
        scale: 1 - 0.15 * phaseProgress, // 1 → 0.85
        opacity: 0.7 * (1 - phaseProgress), // 0.7 → 0 (UPDATED from 0.6)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      gsap.set(step2SymbolBottomLeft, {
        x: 30 - 30 * phaseProgress, // 30px → 0 (back to BOTTOM-LEFT corner)
        y: -20 + 20 * phaseProgress, // -20px → 0 (back to BOTTOM-LEFT corner)
        rotation: -5 - 20 * phaseProgress, // -5deg → -25deg
        scale: 1 - 0.15 * phaseProgress, // 1 → 0.85
        opacity: 0.6 * (1 - phaseProgress), // 0.6 → 0 (UPDATED from 0.45)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      // Step 3 symbol: Dramatic butterfly entry from BOTTOM-LEFT CORNER
      gsap.set(step3Symbol, {
        x: 45 * phaseProgress, // 0 → 45px (toward center from left)
        y: -35 * phaseProgress, // 0 → -35px (toward center from bottom)
        rotation: -40 + 40 * phaseProgress, // -40deg → 0deg
        scale: 0.8 + 0.2 * phaseProgress, // 0.8 → 1 (dramatic scale)
        opacity: phaseProgress * 0.6, // 0 → 0.6 (INCREASED from 0.4)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // Other symbols hidden
      gsap.set([step1Symbol, step4SymbolTopLeft, step4SymbolBottomRight], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.60–0.80: Step 3 exits to corner, Step 4 - ₹ (TOP-LEFT) and ⇢ (BOTTOM-RIGHT) from corners
    else if (progress < 0.8) {
      const phaseProgress = (progress - 0.6) / 0.2;

      // Step 3 symbol: Butterfly exit (BACK TO BOTTOM-LEFT CORNER)
      gsap.set(step3Symbol, {
        x: 45 - 45 * phaseProgress, // 45px → 0 (back to BOTTOM-LEFT corner)
        y: -35 + 35 * phaseProgress, // -35px → 0 (back to BOTTOM-LEFT corner)
        rotation: -30 * phaseProgress, // 0deg → -30deg
        scale: 1 - 0.2 * phaseProgress, // 1 → 0.8
        opacity: 0.6 * (1 - phaseProgress), // 0.6 → 0 (UPDATED from 0.4)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      // Step 4 TOP-LEFT symbol (₹): Butterfly entry from TOP-LEFT CORNER
      gsap.set(step4SymbolTopLeft, {
        x: 38 * phaseProgress, // 0 → 38px (toward center from left)
        y: 28 * phaseProgress, // 0 → 28px (toward center from top)
        rotation: -35 + 35 * phaseProgress, // -35deg → 0deg
        scale: 0.85 + 0.15 * phaseProgress, // 0.85 → 1
        opacity: phaseProgress * 0.65, // 0 → 0.65 (INCREASED from 0.55)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // Step 4 BOTTOM-RIGHT symbol (⇢): Butterfly entry from BOTTOM-RIGHT CORNER
      gsap.set(step4SymbolBottomRight, {
        x: -42 * phaseProgress, // 0 → -42px (toward center from right)
        y: -32 * phaseProgress, // 0 → -32px (toward center from bottom)
        rotation: 40 - 40 * phaseProgress, // 40deg → 0deg
        scale: 0.85 + 0.15 * phaseProgress, // 0.85 → 1
        opacity: phaseProgress * 0.6, // 0 → 0.6 (INCREASED from 0.5)
        filter: `blur(${Math.max(0, (1 - phaseProgress) * 1)}px)`, // Motion blur fades to 0
      });

      // Other symbols hidden
      gsap.set([step1Symbol, step2SymbolTopRight, step2SymbolBottomLeft], {
        opacity: 0,
      });
    }
    // TIMELINE WINDOW 0.80–1.00: All symbols butterfly exit to their corners
    else {
      const phaseProgress = (progress - 0.8) / 0.2;

      // Step 4 TOP-LEFT symbol (₹): Butterfly exit (BACK TO TOP-LEFT CORNER)
      gsap.set(step4SymbolTopLeft, {
        x: 38 - 38 * phaseProgress, // 38px → 0 (back to TOP-LEFT corner)
        y: 28 - 28 * phaseProgress, // 28px → 0 (back to TOP-LEFT corner)
        rotation: -25 * phaseProgress, // 0deg → -25deg
        scale: 1 - 0.15 * phaseProgress, // 1 → 0.85
        opacity: 0.65 * (1 - phaseProgress), // 0.65 → 0 (UPDATED from 0.55)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      // Step 4 BOTTOM-RIGHT symbol (⇢): Butterfly exit (BACK TO BOTTOM-RIGHT CORNER)
      gsap.set(step4SymbolBottomRight, {
        x: -42 + 42 * phaseProgress, // -42px → 0 (back to BOTTOM-RIGHT corner)
        y: -32 + 32 * phaseProgress, // -32px → 0 (back to BOTTOM-RIGHT corner)
        rotation: 30 * phaseProgress, // 0deg → 30deg
        scale: 1 - 0.15 * phaseProgress, // 1 → 0.85
        opacity: 0.6 * (1 - phaseProgress), // 0.6 → 0 (UPDATED from 0.5)
        filter: `blur(${phaseProgress * 1}px)`, // Motion blur during exit
      });

      // All other symbols hidden
      gsap.set(
        [step1Symbol, step2SymbolTopRight, step2SymbolBottomLeft, step3Symbol],
        {
          opacity: 0,
        },
      );
    }
  };

  // Fallback for no WebGL support
  if (!supportsWebGL) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg`}
      >
        <div className="text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-slate-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">CW</span>
          </div>
          <p className="text-slate-700 text-sm">Credit Journey Visualization</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`credit-journey-canvas ${className}`}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none", // Allow scroll through
        zIndex: 2, // ABOVE background, BELOW text (text is z-100)
        opacity: 1, // Full opacity for 3D model
      }}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 mx-auto mb-2 border-2 border-slate-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-700 text-sm">Loading Credit Journey...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreditJourneyScene;
