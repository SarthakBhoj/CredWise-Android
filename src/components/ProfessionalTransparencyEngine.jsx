import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Professional Animation Controller - GSAP-Driven Architecture
const ProfessionalTransparencyEngine = ({ className = "" }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const frameIdRef = useRef(null);

  // 3D Object References for GSAP Control
  const coreEngineRef = useRef(null);
  const decisionModulesRef = useRef([]);
  const transparencyWindowsRef = useRef([]);
  const dataFlowPathsRef = useRef([]);

  // GSAP Timeline References
  const timelinesRef = useRef({});

  const [isVisible, setIsVisible] = useState(true);
  const [supportsWebGL, setSupportsWebGL] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // Check WebGL support
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      setSupportsWebGL(false);
    }
  }, []);

  // Intersection Observer for performance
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

  useEffect(() => {
    if (!supportsWebGL || !mountRef.current) return;

    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // Professional Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance", // Professional grade
    });

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    mount.appendChild(renderer.domElement);

    sceneRef.current = scene;
    rendererRef.current = renderer;
    cameraRef.current = camera;

    // Create Professional 3D System
    const { coreEngine, decisionModules, transparencyWindows, dataFlowPaths } =
      createProfessionalGeometry();

    coreEngineRef.current = coreEngine;
    decisionModulesRef.current = decisionModules;
    transparencyWindowsRef.current = transparencyWindows;
    dataFlowPathsRef.current = dataFlowPaths;

    scene.add(coreEngine);
    decisionModules.forEach((module) => scene.add(module));
    transparencyWindows.forEach((window) => scene.add(window));
    dataFlowPaths.forEach((path) => scene.add(path));

    // Professional Lighting System
    setupInstitutionalLighting(scene);

    // Camera positioning - frontal, professional
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, 0);

    // Initialize GSAP Timeline System
    setupGSAPTimelines();

    // Setup Scroll-Driven Narrative
    setupScrollNarrative();

    // Professional Render Loop - ONLY rendering, NO animation
    const renderLoop = () => {
      if (!isVisible) return;

      frameIdRef.current = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };

    renderLoop();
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

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);

      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }

      // Kill all GSAP timelines
      Object.values(timelinesRef.current).forEach((timeline) => {
        if (timeline) timeline.kill();
      });

      // Clean up ScrollTriggers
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

  // Create Professional-Grade 3D Geometry
  const createProfessionalGeometry = () => {
    // Core Engine - Dodecahedron for institutional precision
    const coreGeometry = new THREE.DodecahedronGeometry(2.5, 2);
    const coreEngineMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      transparent: true,
      opacity: 0, // GSAP will control this
      envMapIntensity: 1.5,
    });
    const coreEngine = new THREE.Mesh(coreGeometry, coreEngineMaterial);
    coreEngine.name = "coreEngine";

    // Decision Modules - Chamfered boxes for precision
    const decisionModules = [];
    const moduleConfigs = [
      { name: "explainability", position: [4, 1.5, 0], color: 0x0f766e },
      { name: "calculation", position: [-4, 1.5, 0], color: 0x0d9488 },
      { name: "simulation", position: [0, 4, 0], color: 0x14b8a6 },
      { name: "tracking", position: [0, -4, 0], color: 0x2dd4bf },
      { name: "eligibility", position: [3, -3, 1.5], color: 0x5eead4 },
      { name: "ethics", position: [-3, -3, 1.5], color: 0x99f6e4 },
    ];

    moduleConfigs.forEach((config) => {
      const moduleGeometry = new THREE.BoxGeometry(1.2, 1.2, 1.2, 2, 2, 2);
      const moduleMaterial = new THREE.MeshPhysicalMaterial({
        color: config.color,
        metalness: 0.8,
        roughness: 0.2,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0, // GSAP controls this
        envMapIntensity: 1.2,
      });

      const module = new THREE.Mesh(moduleGeometry, moduleMaterial);
      module.position.set(...config.position);
      module.name = config.name;
      module.scale.set(0, 0, 0); // GSAP will animate this
      decisionModules.push(module);
    });

    // Transparency Windows - Glass precision
    const transparencyWindows = [];
    const windowPositions = [
      [3.2, 0, 0],
      [-3.2, 0, 0],
      [0, 3.2, 0],
      [0, -3.2, 0],
      [2.2, 2.2, 0],
      [-2.2, -2.2, 0],
    ];

    windowPositions.forEach((position, index) => {
      const windowGeometry = new THREE.PlaneGeometry(1.8, 1.8);
      const windowMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x14b8a6,
        metalness: 0.0,
        roughness: 0.0,
        transmission: 0.9,
        transparent: true,
        opacity: 0, // GSAP controls this
        thickness: 0.5,
      });

      const window = new THREE.Mesh(windowGeometry, windowMaterial);
      window.position.set(...position);
      window.lookAt(0, 0, 0);
      window.name = `window_${index}`;
      transparencyWindows.push(window);
    });

    // Data Flow Paths - Bezier curves for organic flow
    const dataFlowPaths = [];
    const flowPoints = [
      new THREE.Vector3(-4, 0, 0),
      new THREE.Vector3(-2, 2, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(2, -2, 0),
      new THREE.Vector3(4, 0, 0),
    ];

    const flowCurve = new THREE.CatmullRomCurve3(flowPoints);
    const flowGeometry = new THREE.TubeGeometry(flowCurve, 64, 0.08, 8, false);
    const flowMaterial = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0, // GSAP controls this
    });

    const flowPath = new THREE.Mesh(flowGeometry, flowMaterial);
    flowPath.name = "dataFlow";
    dataFlowPaths.push(flowPath);

    return { coreEngine, decisionModules, transparencyWindows, dataFlowPaths };
  };

  // Professional Lighting System
  const setupInstitutionalLighting = (scene) => {
    // Environment map for realistic reflections
    const pmremGenerator = new THREE.PMREMGenerator(rendererRef.current);
    const envTexture = pmremGenerator.fromScene(new THREE.Scene()).texture;
    scene.environment = envTexture;

    // Key light - professional photography setup
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    scene.add(keyLight);

    // Fill light - prevents harsh shadows
    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.4);
    fillLight.position.set(-3, -2, 3);
    scene.add(fillLight);

    // Rim light - edge definition
    const rimLight = new THREE.DirectionalLight(0x14b8a6, 0.3);
    rimLight.position.set(0, 0, -5);
    scene.add(rimLight);

    // Ambient light - minimal, controlled
    const ambientLight = new THREE.AmbientLight(0x64748b, 0.2);
    scene.add(ambientLight);
  };

  // GSAP Timeline System - PRIMARY ANIMATION CONTROLLER
  const setupGSAPTimelines = () => {
    if (prefersReducedMotion) {
      // Set final states immediately for accessibility
      gsap.set(coreEngineRef.current.material, { opacity: 0.9 });
      gsap.set(coreEngineRef.current.scale, { x: 1, y: 1, z: 1 });
      gsap.set(
        decisionModulesRef.current.map((m) => m.material),
        { opacity: 0.8 },
      );
      gsap.set(
        decisionModulesRef.current.map((m) => m.scale),
        { x: 1, y: 1, z: 1 },
      );
      gsap.set(
        transparencyWindowsRef.current.map((w) => w.material),
        { opacity: 0.4 },
      );
      return;
    }

    // 1. Hero Reveal Timeline - Institutional emergence
    const heroRevealTL = gsap.timeline({ paused: true });
    heroRevealTL
      .set(coreEngineRef.current.material, { opacity: 0 })
      .set(coreEngineRef.current.scale, { x: 0, y: 0, z: 0 })
      .to(coreEngineRef.current.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 2.5,
        ease: "power2.out",
      })
      .to(
        coreEngineRef.current.material,
        {
          opacity: 0.9,
          duration: 1.8,
          ease: "power1.inOut",
        },
        "-=1.2",
      )
      .to(
        cameraRef.current.position,
        {
          z: 7,
          duration: 2,
          ease: "power1.inOut",
        },
        "-=2",
      );

    // 2. Feature Expansion Timeline - Progressive revelation
    const featureExpansionTL = gsap.timeline({ paused: true });
    featureExpansionTL
      .to(coreEngineRef.current.material, {
        opacity: 0.6,
        duration: 1.2,
        ease: "power1.inOut",
      })
      .staggerTo(
        decisionModulesRef.current.map((m) => m.scale),
        1.8,
        {
          x: 1,
          y: 1,
          z: 1,
          ease: "back.out(1.3)",
        },
        0.15,
      )
      .staggerTo(
        decisionModulesRef.current.map((m) => m.material),
        1.5,
        {
          opacity: 0.85,
          ease: "power2.out",
        },
        0.1,
        "-=1.5",
      )
      .staggerTo(
        transparencyWindowsRef.current.map((w) => w.material),
        1.2,
        {
          opacity: 0.4,
          ease: "power2.out",
        },
        0.08,
        "-=1",
      );

    // 3. Flow Activation Timeline - Decision process visualization
    const flowActivationTL = gsap.timeline({ paused: true });
    flowActivationTL
      .to(
        dataFlowPathsRef.current.map((p) => p.material),
        {
          opacity: 0.8,
          duration: 1.5,
          ease: "power2.inOut",
        },
      )
      .staggerTo(
        decisionModulesRef.current.map((m) => m.rotation),
        2.5,
        {
          y: "+=6.28", // Full rotation in radians
          ease: "power1.inOut",
        },
        0.2,
        "-=1",
      )
      .to(
        decisionModulesRef.current.map((m) => m.material),
        {
          emissiveIntensity: 0.2,
          duration: 0.8,
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1,
        },
        "-=1.5",
      );

    // 4. Trust Stabilization Timeline - Motion reduction
    const trustStabilizationTL = gsap.timeline({ paused: true });
    trustStabilizationTL
      .to(
        [
          ...decisionModulesRef.current.map((m) => m.scale),
          coreEngineRef.current.scale,
        ],
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.5,
          ease: "power2.out",
        },
      )
      .to(
        [
          ...decisionModulesRef.current.map((m) => m.rotation),
          coreEngineRef.current.rotation,
        ],
        {
          x: 0,
          y: 0,
          z: 0,
          duration: 2,
          ease: "power1.inOut",
        },
        "-=1",
      )
      .to(
        sceneRef.current,
        {
          backgroundIntensity: 0.3,
          duration: 1.2,
          ease: "power1.out",
        },
        "-=1.5",
      );

    // 5. CTA Resolution Timeline - Full transparency
    const ctaResolutionTL = gsap.timeline({ paused: true });
    ctaResolutionTL
      .to(coreEngineRef.current.material, {
        opacity: 0.15,
        duration: 1.8,
        ease: "power1.out",
      })
      .to(
        decisionModulesRef.current.map((m) => m.material),
        {
          opacity: 1.0,
          duration: 1.2,
          ease: "power2.out",
        },
        "-=1.2",
      )
      .to(
        transparencyWindowsRef.current.map((w) => w.material),
        {
          opacity: 0.8,
          duration: 1,
          ease: "power1.out",
        },
        "-=0.8",
      )
      .to(
        cameraRef.current.position,
        {
          z: 6,
          duration: 2.2,
          ease: "power1.inOut",
        },
        "-=2",
      );

    // Store timelines for control
    timelinesRef.current = {
      heroReveal: heroRevealTL,
      featureExpansion: featureExpansionTL,
      flowActivation: flowActivationTL,
      trustStabilization: trustStabilizationTL,
      ctaResolution: ctaResolutionTL,
    };

    // Start with hero reveal
    heroRevealTL.play();
  };

  // Scroll-Driven Narrative System
  const setupScrollNarrative = () => {
    if (prefersReducedMotion) return;

    const timelines = timelinesRef.current;

    // Hero to Features Transition
    ScrollTrigger.create({
      trigger: ".features-section",
      start: "top 70%",
      end: "top 30%",
      onEnter: () => {
        timelines.heroReveal?.pause();
        timelines.featureExpansion?.restart();
      },
      onLeaveBack: () => {
        timelines.featureExpansion?.pause();
        timelines.heroReveal?.restart();
      },
    });

    // Features to Flow Transition
    ScrollTrigger.create({
      trigger: ".how-it-works-section",
      start: "top 70%",
      end: "top 30%",
      onEnter: () => {
        timelines.featureExpansion?.pause();
        timelines.flowActivation?.restart();
      },
      onLeaveBack: () => {
        timelines.flowActivation?.pause();
        timelines.featureExpansion?.restart();
      },
    });

    // Flow to Trust Transition
    ScrollTrigger.create({
      trigger: ".testimonials-section",
      start: "top 70%",
      end: "top 30%",
      onEnter: () => {
        timelines.flowActivation?.pause();
        timelines.trustStabilization?.restart();
      },
      onLeaveBack: () => {
        timelines.trustStabilization?.pause();
        timelines.flowActivation?.restart();
      },
    });

    // Trust to CTA Transition
    ScrollTrigger.create({
      trigger: ".cta-section",
      start: "top 70%",
      end: "bottom 30%",
      onEnter: () => {
        timelines.trustStabilization?.pause();
        timelines.ctaResolution?.restart();
      },
      onLeaveBack: () => {
        timelines.ctaResolution?.pause();
        timelines.trustStabilization?.restart();
      },
    });
  };

  // WebGL Fallback
  if (!supportsWebGL) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg`}
      >
        <div className="text-center p-8">
          <div className="w-20 h-20 mx-auto mb-6 bg-slate-800 rounded-lg flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-teal-600 rounded-lg"></div>
          </div>
          <h3 className="text-slate-800 font-semibold mb-2">
            Algorithmic Transparency Engine
          </h3>
          <p className="text-slate-600 text-sm">
            Professional AI visualization system
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`three-scene-container ${className}`}
      style={{ minHeight: "400px" }}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg">
          <div className="text-center">
            <div className="w-10 h-10 mx-auto mb-3 border-2 border-slate-800 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-700 text-sm font-medium">
              Initializing Professional Engine...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalTransparencyEngine;
