import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  Shield,
  Users,
  TrendingUp,
  Calculator,
  CheckCircle,
  BarChart3,
  Lightbulb,
  Star,
  Menu,
  X,
  CreditCard,
  Target,
  Zap,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../lib/api";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CreditJourneyScene from "../components/CreditJourneyScene";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Credit Journey phases for scroll storytelling
const creditJourneyPhases = [
  {
    id: "intro",
    title: "Your Credit Story Begins",
    subtitle: "Understanding where you are",
    description:
      "Every financial journey starts with understanding your current credit position. Our AI analyzes your profile to create a clear starting point.",
    icon: CreditCard,
  },
  {
    id: "analysis",
    title: "AI-Powered Analysis",
    subtitle: "Seeing the bigger picture",
    description:
      "Our explainable AI examines hundreds of factors to understand your credit health, identifying opportunities and potential risks.",
    icon: Brain,
  },
  {
    id: "opportunities",
    title: "Discover Opportunities",
    subtitle: "Your path to better credit",
    description:
      "Based on your analysis, we reveal personalized strategies to improve your credit score and unlock better financial products.",
    icon: Target,
  },
  {
    id: "action",
    title: "Take Action",
    subtitle: "Transform your financial future",
    description:
      "With clear guidance and ongoing support, you can confidently make decisions that improve your credit health over time.",
    icon: Zap,
  },
];

const processSteps = [
  {
    icon: Users,
    title: "Create Your Profile",
    description:
      "Share your financial information securely with our privacy-first approach.",
  },
  {
    icon: Lightbulb,
    title: "Get AI Analysis",
    description:
      "Our explainable AI analyzes your profile and provides clear recommendations.",
  },
  {
    icon: TrendingUp,
    title: "Improve & Track",
    description:
      "Follow personalized recommendations and track your progress toward better credit health.",
  },
];

const trustStats = [
  { value: 10000, suffix: "+", label: "Active Users" },
  { value: 95, suffix: "%", label: "Accuracy Rate" },
  { value: 24, suffix: "/7", label: "Support" },
  { value: 4.9, suffix: "★", label: "User Rating" },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "First-time Home Buyer",
    content:
      "CredWise AI helped me understand exactly what I needed to improve my credit score. The explanations were so clear!",
    rating: 5,
  },
  {
    name: "Rajesh Kumar",
    role: "Small Business Owner",
    content:
      "The What-If simulator showed me how reducing my expenses could improve my loan eligibility. Game changer!",
    rating: 5,
  },
  {
    name: "Anita Patel",
    role: "Recent Graduate",
    content:
      "As someone new to credit, this platform made everything so easy to understand. No confusing jargon!",
    rating: 5,
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statsAnimated, setStatsAnimated] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  // DEBUG: Log component loading
  console.log("🚀 LandingPage component loaded");
  console.log("📊 Credit journey phases:", creditJourneyPhases.length);

  // DEBUG: Test if JavaScript is working
  useEffect(() => {
    console.log("✅ LandingPage useEffect triggered");
    // Uncomment next line to test if JS is working
    // alert("LandingPage loaded!");
  }, []);

  // Scroll-based text phase management - TEMPORARILY DISABLED TO FIX FLICKERING
  useEffect(() => {
    // Disabled to prevent flickering - will re-enable with better performance
    return;

    if (prefersReducedMotion) return;

    const handleScroll = () => {
      const creditSection = document.querySelector(".credit-journey-section");
      if (!creditSection) return;

      const rect = creditSection.getBoundingClientRect();
      const progress = Math.max(
        0,
        Math.min(1, -rect.top / (rect.height - window.innerHeight)),
      );

      // Update text based on scroll progress
      const textBox = document.querySelector(".journey-phase-inline");
      if (!textBox) return;

      const title = textBox.querySelector("h2");
      const subtitle = textBox.querySelector("p:nth-of-type(1)");
      const description = textBox.querySelector("p:nth-of-type(2)");
      const icon = textBox.querySelector("div > span");

      if (progress < 0.25) {
        // Phase 1: Intro
        if (title) title.textContent = "Your Credit Story Begins";
        if (subtitle) subtitle.textContent = "Understanding where you are";
        if (description)
          description.textContent =
            "Every financial journey starts with understanding your current credit position. Our AI analyzes your profile to create a clear starting point.";
        if (icon) icon.textContent = "💳";
      } else if (progress < 0.5) {
        // Phase 2: Analysis
        if (title) title.textContent = "AI-Powered Analysis";
        if (subtitle) subtitle.textContent = "Seeing the bigger picture";
        if (description)
          description.textContent =
            "Our explainable AI examines hundreds of factors to understand your credit health, identifying opportunities and potential risks.";
        if (icon) icon.textContent = "🧠";
      } else if (progress < 0.75) {
        // Phase 3: Opportunities
        if (title) title.textContent = "Discover Opportunities";
        if (subtitle) subtitle.textContent = "Your path to better credit";
        if (description)
          description.textContent =
            "Based on your analysis, we reveal personalized strategies to improve your credit score and unlock better financial products.";
        if (icon) icon.textContent = "🎯";
      } else {
        // Phase 4: Action
        if (title) title.textContent = "Take Action";
        if (subtitle) subtitle.textContent = "Transform your financial future";
        if (description)
          description.textContent =
            "With clear guidance and ongoing support, you can confidently make decisions that improve your credit health over time.";
        if (icon) icon.textContent = "⚡";
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial call

    return () => window.removeEventListener("scroll", handleScroll);
  }, [prefersReducedMotion]);
  const testimonialsRef = useRef(null);
  const finalCtaRef = useRef(null);
  const statsRef = useRef(null);

  // Warm up the server on landing page load
  useEffect(() => {
    const warmUpServer = async () => {
      try {
        await api.get("/health");
        console.log("✅ Server warmed up successfully");
      } catch (error) {
        console.log("🔥 Server warming up in background...");
      }
    };

    const timer = setTimeout(warmUpServer, 1000);
    return () => clearTimeout(timer);
  }, []);

  // GSAP Stats Counter
  useEffect(() => {
    if (prefersReducedMotion) {
      // If reduced motion is preferred, show values immediately
      const statNumbers = document.querySelectorAll(".stat-number");
      statNumbers.forEach((numberEl) => {
        const target = parseFloat(numberEl.dataset.target);
        if (target % 1 !== 0) {
          numberEl.textContent = target.toFixed(1);
        } else {
          numberEl.textContent = Math.round(target).toLocaleString();
        }
      });
      setStatsAnimated(true);
      return;
    }

    // Add a small delay to ensure DOM is fully ready
    const timer = setTimeout(() => {
      // Ensure DOM is ready and ScrollTrigger calculates correctly
      const ctx = gsap.context(() => {
        // First, check if elements are visible on load and animate immediately if so
        const checkAndAnimate = () => {
          if (!statsRef.current) return;

          const rect = statsRef.current.getBoundingClientRect();
          const isVisible = rect.top < window.innerHeight * 0.9;

          if (isVisible) {
            // Animate immediately if already visible
            animateStats();
          } else {
            // Set up ScrollTrigger for later
            ScrollTrigger.create({
              trigger: statsRef.current,
              start: "top 90%",
              once: true,
              onEnter: animateStats,
            });
          }
        };

        const animateStats = () => {
          setStatsAnimated(true);
          const statNumbers =
            statsRef.current?.querySelectorAll(".stat-number") || [];

          statNumbers.forEach((numberEl) => {
            const target = parseFloat(numberEl.dataset.target);
            const obj = { value: 0 };

            gsap.to(obj, {
              value: target,
              duration: 2.5,
              ease: "power2.out",
              onUpdate: () => {
                // Handle decimal values (like 4.9) differently from integers
                if (target % 1 !== 0) {
                  numberEl.textContent = obj.value.toFixed(1);
                } else {
                  numberEl.textContent = Math.round(obj.value).toLocaleString();
                }
              },
            });
          });
        };

        checkAndAnimate();
      }, statsRef);

      // Force refresh to ensure positions are correct
      ScrollTrigger.refresh();

      return () => ctx.revert();
    }, 100); // Small delay to ensure DOM is ready

    // Fallback: if animation hasn't started after 3 seconds, show values immediately
    const fallbackTimer = setTimeout(() => {
      if (!statsAnimated) {
        const statNumbers = document.querySelectorAll(".stat-number");
        statNumbers.forEach((numberEl) => {
          const target = parseFloat(numberEl.dataset.target);
          if (target % 1 !== 0) {
            numberEl.textContent = target.toFixed(1);
          } else {
            numberEl.textContent = Math.round(target).toLocaleString();
          }
        });
        setStatsAnimated(true);
      }
    }, 3000);

    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, [prefersReducedMotion, statsAnimated]);

  // GSAP Testimonials Animation
  useEffect(() => {
    if (prefersReducedMotion) return;

    ScrollTrigger.create({
      trigger: testimonialsRef.current,
      start: "top 80%",
      onEnter: () => {
        const testimonialCards =
          testimonialsRef.current?.querySelectorAll(".testimonial-card") || [];
        gsap.fromTo(
          testimonialCards,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: "power1.out" },
        );
      },
    });

    return () => ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }, [prefersReducedMotion]);

  // GSAP Final CTA Animation
  useEffect(() => {
    if (prefersReducedMotion) return;

    ScrollTrigger.create({
      trigger: finalCtaRef.current,
      start: "top 80%",
      onEnter: () => {
        gsap.fromTo(
          finalCtaRef.current?.children || [],
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power2.out" },
        );
      },
    });

    return () => ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }, [prefersReducedMotion]);

  return (
    <div className="flex flex-col">
      {/* Navigation Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-[100]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between p-4 lg:px-6 xl:px-8">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="-m-1.5 p-1.5 flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
                <span className="text-sm font-bold text-white">CW</span>
              </div>
              <span className="text-xl font-heading font-bold text-slate-900">
                {import.meta.env.VITE_APP_NAME || "CredWise"}
              </span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-slate-700"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-6">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Dashboard
                </Link>
                <Link to={user?.is_admin ? "/admin" : "/dashboard"}>
                  <Button size="sm">
                    {user?.is_admin ? "Admin Panel" : "Go to Dashboard"}
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Sign In
                </Link>
                <Link to="/auth">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* Mobile menu - MOVED TO LEVEL BELOW HEADER */}
      {mobileMenuOpen && (
      <div className="md:hidden relative">
        <div className="fixed inset-0 z-[150] bg-slate-900/20 backdrop-blur-sm" />
        <div className="fixed inset-y-0 right-0 z-[160] w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-slate-900/10 shadow-2xl flex flex-col h-screen">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="-m-1.5 p-1.5 flex items-center space-x-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
                <span className="text-sm font-bold text-white">CW</span>
              </div>
              <span className="text-xl font-heading font-bold text-slate-900">
                {import.meta.env.VITE_APP_NAME || "CredWise"}
              </span>
            </Link>
            <button
              type="button"
              className="-m-2.5 rounded-md p-2.5 text-slate-700"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="sr-only">Close menu</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 flow-root flex-1">
            <div className="-my-6 divide-y divide-slate-500/10">
              <div className="space-y-4 py-6">
                <Link
                  to="/"
                  className="block rounded-lg px-3 py-2 text-lg font-semibold leading-7 text-slate-900 hover:bg-slate-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Home
                </Link>
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="block rounded-lg px-3 py-2 text-lg font-semibold leading-7 text-slate-900 hover:bg-slate-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      to={user?.is_admin ? "/admin" : "/dashboard"}
                      className="block rounded-lg px-3 py-2 text-lg font-semibold leading-7 text-white bg-teal-600 hover:bg-teal-700 text-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {user?.is_admin ? "Admin Panel" : "Go to Dashboard"}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth"
                      className="block rounded-lg px-3 py-2 text-lg font-semibold leading-7 text-slate-900 hover:bg-slate-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/auth"
                      className="block rounded-lg px-3 py-2 text-lg font-semibold leading-7 text-white bg-teal-600 hover:bg-teal-700 text-center"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

      {/* 1️⃣ HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 py-24 sm:py-32">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-8">
              <div className="inline-flex items-center px-4 py-2 bg-teal-100 text-teal-800 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-teal-500 rounded-full mr-2"></span>
                Empowering financial decisions with AI transparency
              </div>
            </div>

            <h1 className="text-4xl font-heading font-bold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
              Your AI-Powered
              <span className="text-teal-600 block">Credit Journey</span>
            </h1>

            <p className="mt-6 text-xl leading-8 text-slate-600 max-w-3xl mx-auto">
              Experience the future of credit analysis with explainable AI that
              guides you through every step of your financial journey with
              complete transparency.
            </p>

            <div
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
              style={{ visibility: "hidden" }}
            >
              <Link
                to={
                  isAuthenticated
                    ? user?.is_admin
                      ? "/admin"
                      : "/dashboard"
                    : "/auth"
                }
              >
                <Button
                  size="lg"
                  className="flex items-center space-x-2 px-8 py-4 text-lg"
                >
                  <span>
                    {isAuthenticated
                      ? user?.is_admin
                        ? "Admin Panel"
                        : "Go to Dashboard"
                      : "Start Your Journey"}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>

              <Button variant="outline" size="lg" className="px-8 py-4 text-lg">
                Watch Demo
              </Button>
            </div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]">
          <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-teal-500 to-slate-400 opacity-20 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]" />
        </div>
      </section>

      {/* 2️⃣ CREDIT JOURNEY SECTION - PINNED SCROLL CHOREOGRAPHY */}
      <section
        className="credit-journey-section relative text-white overflow-hidden"
        style={{ height: "100vh", background: "transparent" }}
      >
        {/* 3D Scene Overlay - WITH PROPER BACKGROUND */}
        <div className="sticky top-0 w-full h-screen">
          {/* 3D Scene */}
          <CreditJourneyScene className="absolute inset-0" />

          {/* Proper gradient background - CHANGED TO WHITE */}
          <div className="absolute inset-0 bg-gradient-to-br from-white via-slate-50 to-slate-100"></div>

          {/* Content Overlay - KINETIC TYPOGRAPHY ONLY */}
          <div className="relative z-50 h-full flex items-center justify-center">
            {/* STORY TEXT LAYER - GSAP.COM EXACT METHOD */}
            <div
              className="story-text"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
              }}
            >
              {/* LINE 1 - TOP LANE */}
              <h1
                className="story-line line-1"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "26%", // TOP LANE: above card
                  transform: "translateX(-50%)",
                  opacity: 0,
                  whiteSpace: "nowrap",
                  fontSize: "4rem",
                  fontWeight: "bold",
                  color: "#1e293b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  textShadow:
                    "0 2px 4px rgba(0, 0, 0, 0.1), 0 0 calc(var(--glow-blur, 0) * 1px) rgba(255, 255, 255, var(--glow-opacity, 0))",
                  margin: 0,
                  "--glow-opacity": 0,
                  "--glow-blur": 0,
                }}
              >
                Your Credit Journey Starts Here
              </h1>

              {/* LINE 2 - UPPER-MIDDLE LANE */}
              <h1
                className="story-line line-2"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "38%", // UPPER-MIDDLE LANE: clear of card
                  transform: "translateX(-50%)",
                  opacity: 0,
                  whiteSpace: "nowrap",
                  fontSize: "4rem",
                  fontWeight: "bold",
                  color: "#0f766e",
                  fontFamily: "Inter, system-ui, sans-serif",
                  textShadow:
                    "0 2px 4px rgba(0, 0, 0, 0.2), 0 0 calc(var(--glow-blur, 0) * 1px) rgba(20, 184, 166, var(--glow-opacity, 0))",
                  margin: 0,
                  "--glow-opacity": 0,
                  "--glow-blur": 0,
                }}
              >
                Understand Your Credit with Clarity
              </h1>

              {/* LINE 3 - LOWER-MIDDLE LANE */}
              <h1
                className="story-line line-3"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "48%", // LOWER-MIDDLE LANE: clear of card
                  transform: "translateX(-50%)",
                  opacity: 0,
                  whiteSpace: "nowrap",
                  fontSize: "4rem",
                  fontWeight: "bold",
                  color: "#1e293b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  textShadow:
                    "0 2px 4px rgba(0, 0, 0, 0.1), 0 0 calc(var(--glow-blur, 0) * 1px) rgba(255, 255, 255, var(--glow-opacity, 0))",
                  margin: 0,
                  "--glow-opacity": 0,
                  "--glow-blur": 0,
                }}
              >
                See the Bigger Financial Picture
              </h1>

              {/* LINE 4 - BOTTOM LANE */}
              <h1
                className="story-line line-4"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "60%", // BOTTOM LANE: below card
                  transform: "translateX(-50%)",
                  opacity: 0,
                  whiteSpace: "nowrap",
                  fontSize: "4rem",
                  fontWeight: "bold",
                  color: "#f59e0b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  textShadow:
                    "0 2px 4px rgba(0, 0, 0, 0.1), 0 0 calc(var(--glow-blur, 0) * 1px) rgba(245, 158, 11, var(--glow-opacity, 0))",
                  margin: 0,
                  "--glow-opacity": 0,
                  "--glow-blur": 0,
                }}
              >
                Improve, Track, and Move Forward
              </h1>
            </div>

            {/* FINANCE SYMBOL LAYER - CORNER-LOCKED BUTTERFLY MOTION */}
            <div
              className="finance-symbol-layer"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 40, // BELOW text (100), ABOVE canvas (2)
              }}
            >
              {/* STEP 1 SYMBOLS - TOP-LEFT CORNER: ₹ */}
              <span
                className="symbol symbol-step1-topleft"
                style={{
                  position: "absolute",
                  left: "6vw", // TOP-LEFT CORNER: 4-8vw
                  top: "8vh", // TOP-LEFT CORNER: 6-12vh
                  transformOrigin: "left top",
                  opacity: 0,
                  fontSize: "8rem",
                  fontWeight: "900",
                  color: "#64748b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                ₹
              </span>

              {/* STEP 2 SYMBOLS - TOP-RIGHT: % + BOTTOM-LEFT: → */}
              <span
                className="symbol symbol-step2-topright"
                style={{
                  position: "absolute",
                  right: "7vw", // TOP-RIGHT CORNER: 4-8vw
                  top: "10vh", // TOP-RIGHT CORNER: 6-12vh
                  transformOrigin: "right top",
                  opacity: 0,
                  fontSize: "10rem",
                  fontWeight: "800",
                  color: "#0f766e",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                %
              </span>

              <span
                className="symbol symbol-step2-bottomleft"
                style={{
                  position: "absolute",
                  left: "5vw", // BOTTOM-LEFT CORNER: 4-8vw
                  bottom: "9vh", // BOTTOM-LEFT CORNER: 6-12vh
                  transformOrigin: "left bottom",
                  opacity: 0,
                  fontSize: "6rem",
                  fontWeight: "700",
                  color: "#14b8a6",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                →
              </span>

              {/* STEP 3 SYMBOLS - BOTTOM-LEFT CORNER: ↗ */}
              <span
                className="symbol symbol-step3-bottomleft"
                style={{
                  position: "absolute",
                  left: "8vw", // BOTTOM-LEFT CORNER: 4-8vw
                  bottom: "7vh", // BOTTOM-LEFT CORNER: 6-12vh
                  transformOrigin: "left bottom",
                  opacity: 0,
                  fontSize: "12rem",
                  fontWeight: "900",
                  color: "#475569",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                ↗
              </span>

              {/* STEP 4 SYMBOLS - TOP-LEFT: ₹ + BOTTOM-RIGHT: ⇢ */}
              <span
                className="symbol symbol-step4-topleft"
                style={{
                  position: "absolute",
                  left: "7vw", // TOP-LEFT CORNER: 4-8vw
                  top: "9vh", // TOP-LEFT CORNER: 6-12vh
                  transformOrigin: "left top",
                  opacity: 0,
                  fontSize: "7rem",
                  fontWeight: "800",
                  color: "#f59e0b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                ₹
              </span>

              <span
                className="symbol symbol-step4-bottomright"
                style={{
                  position: "absolute",
                  right: "6vw", // BOTTOM-RIGHT CORNER: 4-8vw
                  bottom: "8vh", // BOTTOM-RIGHT CORNER: 6-12vh
                  transformOrigin: "right bottom",
                  opacity: 0,
                  fontSize: "8rem",
                  fontWeight: "700",
                  color: "#f59e0b",
                  fontFamily: "Inter, system-ui, sans-serif",
                  filter: "blur(0px)", // CRISP at rest
                }}
              >
                ⇢
              </span>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
            <div className="flex flex-col items-center text-slate-400">
              <span className="text-sm mb-2">Scroll to explore</span>
              <div className="w-6 h-10 border-2 border-slate-400 rounded-full flex justify-center">
                <div className="w-1 h-3 bg-slate-400 rounded-full mt-2 animate-bounce"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPACER SECTION - Creates breathing room after credit journey */}
      <section className="spacer-section bg-white" style={{ height: "50vh" }}>
        {/* Empty space for visual separation */}
      </section>

      {/* 3️⃣ HOW IT WORKS SECTION */}
      <section className="relative bg-slate-50 py-24 sm:py-32">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-heading font-bold tracking-tight text-slate-900 sm:text-4xl">
              How CredWise AI Works
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              Simple steps to understand and improve your credit health
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {processSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="text-center">
                  <div className="relative mb-8">
                    <div className="w-12 h-12 mx-auto bg-white rounded-full border-4 border-teal-200 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-teal-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4️⃣ TESTIMONIALS SECTION */}
      <section
        ref={testimonialsRef}
        className="testimonials-section relative bg-white py-24 sm:py-32 overflow-hidden"
      >
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-heading font-bold tracking-tight text-slate-900 sm:text-4xl">
              Trusted by thousands of users
            </h2>
            <p className="mt-4 text-lg leading-8 text-slate-600">
              See how CredWise AI has helped people make better financial
              decisions
            </p>
          </div>

          {/* Trust Statistics */}
          <div
            ref={statsRef}
            className="mb-16 grid grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {trustStats.map((stat, index) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl lg:text-5xl font-bold text-teal-600 mb-2">
                  <span className="stat-number" data-target={stat.value}>
                    0
                  </span>
                  <span className="text-teal-500">{stat.suffix}</span>
                </div>
                <div className="text-slate-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="testimonial-card bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300"
              >
                <CardHeader>
                  <div className="flex items-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <blockquote className="text-slate-600 mb-4">
                    "{testimonial.content}"
                  </blockquote>
                  <div>
                    <div className="font-semibold text-slate-900">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-slate-500">
                      {testimonial.role}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5️⃣ FINAL CTA SECTION */}
      <section
        ref={finalCtaRef}
        className="cta-section relative bg-teal-600 py-24 sm:py-32 overflow-hidden"
      >
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-8">
              <div className="inline-flex items-center px-4 py-2 bg-teal-100 text-teal-800 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-teal-500 rounded-full mr-2 animate-pulse"></span>
                Trusted by 10,000+ users
              </div>
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to take control of your
              <span className="text-teal-200 block">credit health?</span>
            </h2>

            <p className="text-xl text-teal-100 mb-8 max-w-2xl mx-auto">
              Join thousands of users who have improved their financial
              understanding with CredWise AI
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to={
                  isAuthenticated
                    ? user?.is_admin
                      ? "/admin"
                      : "/dashboard"
                    : "/auth"
                }
              >
                <Button
                  size="lg"
                  className="px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-slate-50 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  {isAuthenticated
                    ? user?.is_admin
                      ? "Admin Panel"
                      : "Go to Dashboard"
                    : "Get Started Free"}
                </Button>
              </Link>
              <Button
                variant="outline"
                size="lg"
                className="px-8 py-4 border-2 border-teal-200 text-black font-bold rounded-xl hover:bg-teal-700 hover:text-white transition-all duration-300"
              >
                Watch Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600">
                  <span className="text-sm font-bold text-white">CW</span>
                </div>
                <span className="text-xl font-heading font-bold">CredWise</span>
              </div>
              <p className="text-slate-400 max-w-md">
                Empowering financial decisions with transparent AI. Make
                informed choices about your credit health and loan options.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link
                    to={isAuthenticated ? "/emi-calculator" : "/auth"}
                    className="hover:text-white"
                  >
                    EMI Calculator
                  </Link>
                </li>
                <li>
                  <Link
                    to={isAuthenticated ? "/credit-tracker" : "/auth"}
                    className="hover:text-white"
                  >
                    Credit Tracker
                  </Link>
                </li>
                <li>
                  <Link
                    to={isAuthenticated ? "/what-if-simulator" : "/auth"}
                    className="hover:text-white"
                  >
                    What-If Simulator
                  </Link>
                </li>
                <li>
                  <Link
                    to={isAuthenticated ? "/eligibility-checker" : "/auth"}
                    className="hover:text-white"
                  >
                    Eligibility Checker
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <Link
                    to={
                      isAuthenticated
                        ? user?.is_admin
                          ? "/admin"
                          : "/dashboard"
                        : "/auth"
                    }
                    className="hover:text-white"
                  >
                    {isAuthenticated
                      ? user?.is_admin
                        ? "Admin Panel"
                        : "Dashboard"
                      : "Get Started"}
                  </Link>
                </li>
                {!isAuthenticated && (
                  <li>
                    <Link to="/auth" className="hover:text-white">
                      Sign In
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>
              &copy; 2026 CredWise. All rights reserved. Built with transparency
              and fairness in mind.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
