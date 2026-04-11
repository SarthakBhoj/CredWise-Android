import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP-Driven Algorithmic Transparency Engine
 * 
 * Architecture:
 * - GSAP: Primary animation controller, storytelling, state transitions
 * - Three.js: Geometry creation, material properties, rendering only
 * - requestAnimationFrame: Pure rendering loop, no animation logic
 */
const AlgorithmicTransparencyEngine = ({ className = "" }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const frameIdRef = useRef(null);
  const engineRef = useRef(null);
  const masterTimelineRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const [supportsWebGL, setSupportsWebGL] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  // WebGL support detection
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      setSupportsWebGL(false);
    }
  }, []);

  // Performance-based visibility detection
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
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

    // Three.js Setup - GEOMETRY AND RENDERING ONLY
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

    // Create high-quality engine geometry
    const engine = createProfessionalEngine();
    engineRef.current = engine;
    scene.add(engine);

    // Setup institutional lighting
    setupFinancialLighting(scene);

    // Camera positioning
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);

    // GSAP BECOMES PRIMARY CONTROLLER
    setupMasterTimeline(engine, camera);

    // Pure rendering loop - NO ANIMATION LOGIC
    const render = () => {
      if (!isVisible) return;
      frameIdRef.current = requestAnimationFrame(render);
      renderer.render(scene, camera);
    };

    render()