import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Professional ReactBits-Style Animations for Fintech
 *
 * PRINCIPLES:
 * - Lightweight and performant
 * - Trust-building through subtle sophistication
 * - No heavy 3D - pure CSS/SVG animations
 * - Institutional-grade polish
 */

// Animated Trust Badge Component
export const AnimatedTrustBadge = ({ className = "" }) => {
  const badgeRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !badgeRef.current) return;

    const badge = badgeRef.current;

    // Professional entrance animation
    gsap.fromTo(
      badge,
      {
        scale: 0.8,
        opacity: 0,
        rotateY: -15,
      },
      {
        scale: 1,
        opacity: 1,
        rotateY: 0,
        duration: 1.2,
        ease: "power2.out",
        delay: 0.3,
      },
    );

    // Subtle breathing animation for trust
    gsap.to(badge, {
      scale: 1.02,
      duration: 3,
      ease: "power1.inOut",
      yoyo: true,
      repeat: -1,
    });
  }, [prefersReducedMotion]);

  return (
    <div ref={badgeRef} className={`${className} relative`}>
      {/* Trust Badge */}
      <div className="relative w-80 h-80 mx-auto">
        {/* Outer Ring - Security */}
        <div className="absolute inset-0 rounded-full border-4 border-teal-200 opacity-30"></div>

        {/* Middle Ring - Reliability */}
        <div className="absolute inset-4 rounded-full border-3 border-teal-400 opacity-50"></div>

        {/* Inner Core - AI Intelligence */}
        <div className="absolute inset-8 rounded-full bg-gradient-to-br from-teal-500 to-teal-700 shadow-2xl flex items-center justify-center">
          <div className="text-center text-white">
            <div className="text-4xl font-bold mb-2">AI</div>
            <div className="text-sm font-medium opacity-90">POWERED</div>
          </div>
        </div>

        {/* Floating Elements - Data Points */}
        <div className="absolute top-8 right-8 w-4 h-4 bg-teal-400 rounded-full animate-pulse"></div>
        <div className="absolute bottom-12 left-12 w-3 h-3 bg-teal-300 rounded-full animate-pulse delay-300"></div>
        <div className="absolute top-16 left-16 w-2 h-2 bg-teal-500 rounded-full animate-pulse delay-700"></div>
        <div className="absolute bottom-8 right-16 w-3 h-3 bg-teal-200 rounded-full animate-pulse delay-1000"></div>
      </div>
    </div>
  );
};

// Animated Feature Cards
export const AnimatedFeatureGrid = ({ features, className = "" }) => {
  const gridRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll(".feature-card");

    // Staggered entrance animation
    gsap.fromTo(
      cards,
      {
        y: 60,
        opacity: 0,
        scale: 0.9,
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.15,
      },
    );

    // Scroll-triggered animations
    ScrollTrigger.create({
      trigger: gridRef.current,
      start: "top 80%",
      end: "bottom 20%",
      onEnter: () => {
        gsap.to(cards, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: "power1.out",
        });
      },
    });
  }, [prefersReducedMotion]);

  return (
    <div
      ref={gridRef}
      className={`${className} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`}
    >
      {features.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <div
            key={feature.title}
            className="feature-card group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-slate-100 hover:border-teal-200"
          >
            {/* Icon Container */}
            <div
              className={`w-16 h-16 rounded-xl ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
            >
              <Icon className="w-8 h-8 text-white" />
            </div>

            {/* Content */}
            <h3 className="text-xl font-bold text-slate-900 mb-4 group-hover:text-teal-700 transition-colors duration-300">
              {feature.title}
            </h3>
            <p className="text-slate-600 leading-relaxed">
              {feature.description}
            </p>

            {/* Hover Effect Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none"></div>
          </div>
        );
      })}
    </div>
  );
};

// Animated Process Flow
export const AnimatedProcessFlow = ({ steps, className = "" }) => {
  const flowRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !flowRef.current) return;

    const stepElements = flowRef.current.querySelectorAll(".process-step");
    const connectors = flowRef.current.querySelectorAll(".process-connector");

    // Initial state
    gsap.set(stepElements, { scale: 0.8, opacity: 0 });
    gsap.set(connectors, { scaleX: 0, transformOrigin: "left center" });

    // Scroll-triggered sequence
    ScrollTrigger.create({
      trigger: flowRef.current,
      start: "top 70%",
      end: "bottom 30%",
      onEnter: () => {
        // Animate steps
        gsap.to(stepElements, {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          stagger: 0.3,
          ease: "back.out(1.7)",
        });

        // Animate connectors with delay
        gsap.to(connectors, {
          scaleX: 1,
          duration: 0.8,
          stagger: 0.3,
          delay: 0.4,
          ease: "power2.out",
        });
      },
    });
  }, [prefersReducedMotion]);

  return (
    <div ref={flowRef} className={`${className} relative`}>
      <div className="flex flex-col lg:flex-row items-center justify-between space-y-8 lg:space-y-0 lg:space-x-8">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={step.title}>
              {/* Process Step */}
              <div className="process-step flex-1 text-center max-w-sm">
                <div className="relative mb-6">
                  {/* Step Number */}
                  <div className="w-20 h-20 mx-auto bg-gradient-to-br from-teal-500 to-teal-700 rounded-full flex items-center justify-center shadow-lg mb-4">
                    <span className="text-2xl font-bold text-white">
                      {index + 1}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-12 h-12 bg-white rounded-full border-4 border-teal-200 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-teal-600" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-slate-600">{step.description}</p>
              </div>

              {/* Connector Arrow */}
              {index < steps.length - 1 && (
                <div className="process-connector hidden lg:block flex-shrink-0">
                  <div className="w-16 h-0.5 bg-gradient-to-r from-teal-300 to-teal-500"></div>
                  <div className="w-0 h-0 border-l-8 border-l-teal-500 border-t-4 border-t-transparent border-b-4 border-b-transparent ml-auto -mt-2"></div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// Animated Statistics Counter
export const AnimatedStatsCounter = ({ stats, className = "" }) => {
  const statsRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !statsRef.current) return;

    const statElements = statsRef.current.querySelectorAll(".stat-item");

    ScrollTrigger.create({
      trigger: statsRef.current,
      start: "top 80%",
      onEnter: () => {
        statElements.forEach((stat, index) => {
          const numberElement = stat.querySelector(".stat-number");
          const targetValue = parseInt(numberElement.dataset.target);

          // Counter animation
          gsap.fromTo(
            { value: 0 },
            { value: targetValue },
            {
              duration: 2,
              delay: index * 0.2,
              ease: "power2.out",
              onUpdate: function () {
                numberElement.textContent = Math.round(
                  this.targets()[0].value,
                ).toLocaleString();
              },
            },
          );

          // Entrance animation
          gsap.fromTo(
            stat,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              delay: index * 0.1,
              ease: "power2.out",
            },
          );
        });
      },
    });
  }, [prefersReducedMotion]);

  return (
    <div
      ref={statsRef}
      className={`${className} grid grid-cols-2 lg:grid-cols-4 gap-8`}
    >
      {stats.map((stat, index) => (
        <div key={stat.label} className="stat-item text-center">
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
  );
};

// Animated CTA Section
export const AnimatedCTA = ({ className = "" }) => {
  const ctaRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !ctaRef.current) return;

    const elements = ctaRef.current.querySelectorAll(".cta-element");

    ScrollTrigger.create({
      trigger: ctaRef.current,
      start: "top 80%",
      onEnter: () => {
        gsap.fromTo(
          elements,
          {
            y: 40,
            opacity: 0,
            scale: 0.95,
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: "power2.out",
          },
        );
      },
    });
  }, [prefersReducedMotion]);

  return (
    <div ref={ctaRef} className={`${className} text-center`}>
      <div className="cta-element mb-8">
        <div className="inline-flex items-center px-4 py-2 bg-teal-100 text-teal-800 rounded-full text-sm font-medium mb-6">
          <span className="w-2 h-2 bg-teal-500 rounded-full mr-2 animate-pulse"></span>
          Trusted by 10,000+ users
        </div>
      </div>

      <h2 className="cta-element text-4xl lg:text-5xl font-bold text-white mb-6">
        Ready to make smarter
        <span className="text-teal-300"> financial decisions?</span>
      </h2>

      <p className="cta-element text-xl text-teal-100 mb-8 max-w-2xl mx-auto">
        Join thousands of users who have improved their financial understanding
        with CredWise AI
      </p>

      <div className="cta-element flex flex-col sm:flex-row gap-4 justify-center">
        <button className="px-8 py-4 bg-white text-teal-700 font-bold rounded-xl hover:bg-teal-50 transition-all duration-300 transform hover:scale-105 shadow-lg">
          Get Started Free
        </button>
        <button className="px-8 py-4 border-2 border-teal-300 text-white font-bold rounded-xl hover:bg-teal-700 transition-all duration-300">
          Watch Demo
        </button>
      </div>
    </div>
  );
};
