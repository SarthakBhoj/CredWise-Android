import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Brain } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// FINTECH-GRADE AI CORE - ONLY ALLOWED OBJECTS
const ALLOWED_OBJECTS = {
  EXPLAINABLE_AI_CORE: "explainable_ai_core",
  FEATURE_NODES: "feature_nodes",
  DECISION_TRANSFORMER: "decision_transformer",
  DECISION_TRANSFORMER: "decision_transformer",
  STABILITY_FIELD: "stability_field",
};

// GSAP-CONTROLLED STATES (NO THREE.JS ANIMATION)
const CORE_STATES = {
  HERO_REVEAL: "hero_reveal",
  FEATURES_EMERGE: "features_emerge",
  DECISION_PROCESS: "decision_process",
  TESTIMONIAL_CALM: "testimonial_calm",
  CTA_RESOLVED: "cta_resolved",
};

const ExplainableAICore = ({ className = "" }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const frameIdRef = useRef(null);

  // ONLY ALLOWED OBJECTS
  const aiCoreRef = useRef(null);
  const featureNodesRef = useRef([]);
  const reasoningLinesRef = useRef([]);

  const [isVisible, setIsVisible] = useState(true);
  const [supportsWebGL, setSupportsWebGL] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // GSAP TIMELINES - MANDATORY
  const heroTimelineRef = useRef(null);
  const featuresScrollTriggerRef = useRef(null);
  const howItWorksScrollTriggerRef = useRef(null);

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
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    // 1️⃣ EXPLAINABLE AI CREDIT CORE (ONLY ALLOWED OBJECT)
    const aiCore = createExplainableAICore();
    aiCoreRef.current = aiCore;
    scene.add(aiCore);

    // 2️⃣ FEATURE CAPABILITY NODES (ONLY ALLOWED OBJECT)
    const featureNodes = createFeatureNodes();
    featureNodesRef.current = featureNodes;
    featureNodes.forEach((node) => scene.add(node));

    // Setup fintech lighting
    setupFintechLighting(scene);

    // Camera positioning: frontal, stable, accessible
    camera.position.set(0, 0, 6); // Start slightly zoomed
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

    // SETUP ALL GSAP ANIMATIONS
    setupGSAPAnimations();

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }

      // Kill all GSAP animations
      if (heroTimelineRef.current) heroTimelineRef.current.kill();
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

  // 1️⃣ CREATE EXPLAINABLE AI CREDIT CORE (ONLY ALLOWED)
  const createExplainableAICore = () => {
    const group = new THREE.Group();
    group.name = ALLOWED_OBJECTS.EXPLAINABLE_AI_CORE;

    // Transparent outer shell (glass-like)
    const shellGeometry = new THREE.SphereGeometry(1.5, 32, 32);
    const shellMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.0, // Start invisible for GSAP reveal
      roughness: 0,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0,
    });
    const shell = new THREE.Mesh(shellGeometry, shellMaterial);
    shell.name = "shell";
    group.add(shell);

    // Inner solid core (neutral teal)
    const coreGeometry = new THREE.IcosahedronGeometry(0.8, 1);
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      transparent: true,
      opacity: 0.0, // Start invisible for GSAP reveal
      metalness: 0.3,
      roughness: 0.2,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    core.name = "core";
    group.add(core);

    // Internal reasoning paths (straight/curved lines)
    const reasoningLines = createReasoningPaths();
    reasoningLinesRef.current = reasoningLines;
    reasoningLines.forEach((line) => group.add(line));

    // Inner glow for explainability
    const glowGeometry = new THREE.SphereGeometry(0.9, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.0, // Start invisible for GSAP reveal
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.name = "glow";
    group.add(glow);

    // Start scaled down for GSAP reveal
    group.scale.set(0.7, 0.7, 0.7);

    return group;
  };

  // Internal reasoning paths (ONLY ALLOWED)
  const createReasoningPaths = () => {
    const lines = [];

    // Create 6 internal reasoning lines
    for (let i = 0; i < 6; i++) {
      const points = [];
      const angle = (i / 6) * Math.PI * 2;

      // Straight reasoning path from center to edge
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(
        new THREE.Vector3(
          Math.cos(angle) * 0.6,
          Math.sin(angle) * 0.6,
          (Math.random() - 0.5) * 0.3,
        ),
      );

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0x2dd4bf,
        transparent: true,
        opacity: 0.0, // Start invisible for GSAP reveal
      });

      const line = new THREE.Line(geometry, material);
      line.name = `reasoning_line_${i}`;
      lines.push(line);
    }

    return lines;
  };

  // 2️⃣ CREATE FEATURE CAPABILITY NODES (ONLY ALLOWED)
  const createFeatureNodes = () => {
    const nodes = [];
    const nodeConfigs = [
      { name: "explainable_ai", color: 0x0f766e, targetPos: [2.5, 1.5, 0] },
      { name: "emi_calculator", color: 0x0d9488, targetPos: [-2.5, 1.5, 0] },
      { name: "what_if_simulator", color: 0x14b8a6, targetPos: [0, 2.5, 0] },
      { name: "credit_tracking", color: 0x2dd4bf, targetPos: [0, -2.5, 0] },
      { name: "eligibility_checker", color: 0x5eead4, targetPos: [2, -2, 0] },
      { name: "ethical_ai", color: 0x99f6e4, targetPos: [-2, -2, 0] },
    ];

    nodeConfigs.forEach((config) => {
      const nodeGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
      const nodeMaterial = new THREE.MeshPhysicalMaterial({
        color: config.color,
        metalness: 0.8,
        roughness: 0.2,
        transparent: true,
        opacity: 0.0, // Start invisible
      });

      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.set(0, 0, 0); // Start at center (inside core)
      node.userData = {
        name: config.name,
        targetPosition: config.targetPos,
        originalPosition: [0, 0, 0],
      };
      node.name = `feature_node_${config.name}`;
      nodes.push(node);
    });

    return nodes;
  };

  // Setup fintech-grade lighting
  const setupFintechLighting = (scene) => {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x64748b, 0.4);
    scene.add(ambientLight);

    // Main directional light
    const directionalLight = new THREE.DirectionalLight(0xf8fafc, 0.8);
    directionalLight.position.set(4, 6, 4);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.3);
    fillLight.position.set(-2, -2, 2);
    scene.add(fillLight);
  };

  // SETUP ALL GSAP ANIMATIONS (MANDATORY)
  const setupGSAPAnimations = () => {
    if (prefersReducedMotion) return;

    // 1️⃣ HERO SECTION - GSAP TIMELINE (MANDATORY)
    heroTimelineRef.current = gsap.timeline({ delay: 0.5 });

    const aiCore = aiCoreRef.current;
    const camera = cameraRef.current;

    if (aiCore && camera) {
      const shell = aiCore.getObjectByName("shell");
      const core = aiCore.getObjectByName("core");
      const glow = aiCore.getObjectByName("glow");

      heroTimelineRef.current
        // Scale 0.7 → 1
        .to(aiCore.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.5,
          ease: "power2.out",
        })
        // Opacity 0 → 1
        .to(
          [shell.material, core.material],
          {
            opacity: 0.6,
            duration: 1.2,
            ease: "power2.out",
          },
          "-=1",
        )
        // Camera z 6 → 4
        .to(
          camera.position,
          {
            z: 4,
            duration: 1.0,
            ease: "power2.out",
          },
          "-=0.8",
        )
        // Glow intensity low → readable
        .to(
          glow.material,
          {
            opacity: 0.3,
            duration: 0.8,
            ease: "power2.out",
          },
          "-=0.5",
        )
        // Reasoning lines appear
        .to(
          reasoningLinesRef.current.map((line) => line.material),
          {
            opacity: 0.4,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out",
          },
          "-=0.3",
        );
    }

    // 2️⃣ CTA INTERACTION (MANDATORY)
    setupCTAInteraction();

    // 3️⃣ FEATURES SECTION - SCROLLTRIGGER (MANDATORY)
    setupFeaturesScrollTrigger();

    // 4️⃣ HOW IT WORKS - PINNED SCROLL (MANDATORY)
    setupHowItWorksScrollTrigger();

    // 5️⃣ TESTIMONIALS - REDUCE MOTION (MANDATORY)
    setupTestimonialsScrollTrigger();

    // 6️⃣ FINAL CTA - RESOLUTION (MANDATORY)
    setupFinalCTAScrollTrigger();
  };

  // CTA INTERACTION (MANDATORY)
  const setupCTAInteraction = () => {
    // This will be called from the landing page component
    window.handleCTAHover = (isHovering) => {
      if (prefersReducedMotion || !aiCoreRef.current) return;

      const glow = aiCoreRef.current.getObjectByName("glow");
      if (glow) {
        gsap.to(glow.material, {
          opacity: isHovering ? 0.5 : 0.3,
          duration: 0.3,
          ease: "power2.out",
        });
      }
    };
  };

  // 3️⃣ FEATURES SCROLLTRIGGER (MANDATORY)
  const setupFeaturesScrollTrigger = () => {
    featuresScrollTriggerRef.current = ScrollTrigger.create({
      trigger: ".features-section",
      start: "top 70%",
      end: "bottom 30%",
      onEnter: () => {
        // Feature nodes emerge ONE BY ONE from core
        featureNodesRef.current.forEach((node, index) => {
          gsap.to(node.position, {
            x: node.userData.targetPosition[0],
            y: node.userData.targetPosition[1],
            z: node.userData.targetPosition[2],
            duration: 1.2,
            delay: index * 0.2,
            ease: "back.out(1.7)",
          });

          gsap.to(node.material, {
            opacity: 0.8,
            duration: 0.8,
            delay: index * 0.2,
          });
        });
      },
      onLeaveBack: () => {
        // Return nodes to center
        featureNodesRef.current.forEach((node) => {
          gsap.to(node.position, {
            x: 0,
            y: 0,
            z: 0,
            duration: 0.8,
            ease: "power2.inOut",
          });

          gsap.to(node.material, {
            opacity: 0,
            duration: 0.6,
          });
        });
      },
    });

    // Feature hover interactions
    setupFeatureHoverInteractions();
  };

  // Feature hover interactions (MANDATORY)
  const setupFeatureHoverInteractions = () => {
    // This will be called from the landing page component
    window.handleFeatureHover = (featureName, isHovering) => {
      if (prefersReducedMotion) return;

      const targetNode = featureNodesRef.current.find(
        (node) => node.userData.name === featureName,
      );

      if (targetNode) {
        if (isHovering) {
          // Highlight this node
          gsap.to(targetNode.material, {
            opacity: 1.0,
            duration: 0.3,
          });
          gsap.to(targetNode.scale, {
            x: 1.2,
            y: 1.2,
            z: 1.2,
            duration: 0.3,
            ease: "power2.out",
          });

          // Dim other nodes
          featureNodesRef.current.forEach((otherNode) => {
            if (otherNode !== targetNode) {
              gsap.to(otherNode.material, {
                opacity: 0.3,
                duration: 0.3,
              });
            }
          });
        } else {
          // Reset all nodes
          featureNodesRef.current.forEach((node) => {
            gsap.to(node.material, {
              opacity: 0.8,
              duration: 0.3,
            });
            gsap.to(node.scale, {
              x: 1,
              y: 1,
              z: 1,
              duration: 0.3,
            });
          });
        }
      }
    };
  };

  // 4️⃣ HOW IT WORKS - PINNED SCROLL (MANDATORY)
  const setupHowItWorksScrollTrigger = () => {
    howItWorksScrollTriggerRef.current = ScrollTrigger.create({
      trigger: ".how-it-works-section",
      start: "top top",
      end: "bottom bottom",
      pin: true,
      scrub: 1,
      onUpdate: (self) => {
        if (!aiCoreRef.current) return;

        const progress = self.progress;
        const core = aiCoreRef.current.getObjectByName("core");
        const glow = aiCoreRef.current.getObjectByName("glow");

        if (progress < 0.33) {
          // Step 1: Create Profile - compress (input)
          gsap.to(aiCoreRef.current.scale, {
            x: 0.8,
            y: 0.8,
            z: 0.8,
            duration: 0.3,
          });
        } else if (progress < 0.66) {
          // Step 2: Get AI Analysis - internal pulse (analysis)
          gsap.to(aiCoreRef.current.scale, {
            x: 1.1,
            y: 1.1,
            z: 1.1,
            duration: 0.3,
          });
          if (glow) {
            gsap.to(glow.material, {
              opacity: 0.6,
              duration: 0.3,
            });
          }
        } else {
          // Step 3: Improve & Track - stabilize (clarity)
          gsap.to(aiCoreRef.current.scale, {
            x: 1.0,
            y: 1.0,
            z: 1.0,
            duration: 0.3,
          });
          if (glow) {
            gsap.to(glow.material, {
              opacity: 0.3,
              duration: 0.3,
            });
          }
        }
      },
    });
  };

  // 5️⃣ TESTIMONIALS - REDUCE MOTION (MANDATORY)
  const setupTestimonialsScrollTrigger = () => {
    ScrollTrigger.create({
      trigger: ".testimonials-section",
      start: "top 80%",
      onEnter: () => {
        // GSAP reduces all 3D motion
        if (aiCoreRef.current) {
          const glow = aiCoreRef.current.getObjectByName("glow");
          if (glow) {
            gsap.to(glow.material, {
              opacity: 0.1,
              duration: 1.0,
              ease: "power2.out",
            });
          }
        }
      },
    });
  };

  // 6️⃣ FINAL CTA - RESOLUTION (MANDATORY)
  const setupFinalCTAScrollTrigger = () => {
    ScrollTrigger.create({
      trigger: ".cta-section",
      start: "top 80%",
      onEnter: () => {
        if (!aiCoreRef.current) return;

        // GSAP recenters core, motion slows, glow softens
        gsap.to(aiCoreRef.current.scale, {
          x: 0.8,
          y: 0.8,
          z: 0.8,
          duration: 1.5,
          ease: "power2.out",
        });

        const shell = aiCoreRef.current.getObjectByName("shell");
        if (shell) {
          gsap.to(shell.material, {
            opacity: 0.3,
            duration: 1.5,
          });
        }

        const glow = aiCoreRef.current.getObjectByName("glow");
        if (glow) {
          gsap.to(glow.material, {
            opacity: 0.15,
            duration: 1.5,
          });
        }
      },
    });
  };

  // Fallback for no WebGL support
  if (!supportsWebGL) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg`}
      >
        <div className="text-center p-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-teal-600 rounded-full flex items-center justify-center">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <p className="text-teal-700 text-sm">AI-Powered Insights</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`three-scene-container ${className}`}
      style={{ minHeight: "300px" }}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg">
          <div className="text-center">
            <div className="w-8 h-8 mx-auto mb-2 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-teal-700 text-sm">Loading AI Core...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export { ALLOWED_OBJECTS, CORE_STATES };
export default ExplainableAICore;
