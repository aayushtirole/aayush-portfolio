"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface IntroProps {
  onComplete?: () => void;
}

export default function Intro({ onComplete }: IntroProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const [skipExit, setSkipExit] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || sessionStorage.getItem("lc_intro_shown")) {
      const frame = requestAnimationFrame(() => {
        setSkipExit(true);
        setIsVisible(false);
      });
      return () => cancelAnimationFrame(frame);
    }

    const timer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem("lc_intro_shown", "true");
    }, 650);

    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isVisible && !shouldReduceMotion && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{
            duration: skipExit || shouldReduceMotion ? 0 : 0.55,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed inset-0 z-[9999999] bg-black text-white flex flex-col justify-center overflow-hidden pointer-events-auto"
        >
          {/* Row 1 moving left */}
          <div className="overflow-hidden whitespace-nowrap py-2 border-y border-white/10">
            <div
              className="flex w-max shrink-0 animate-marquee-left font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter uppercase text-white select-none"
              style={{ animationDuration: "18s" }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center gap-8 pr-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span key={i} className="flex items-center gap-8">
                      <span>AAYUSH TIROLE</span>
                      <span className="text-yellow">★</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Row 2 moving right */}
          <div className="overflow-hidden whitespace-nowrap py-2 border-b border-white/10 mt-3">
            <div
              className="flex w-max shrink-0 animate-marquee-right font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tighter uppercase text-lavender select-none"
              style={{ animationDuration: "18s" }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center gap-8 pr-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span key={i} className="flex items-center gap-8">
                      <span>AAYUSH TIROLE</span>
                      <span className="text-white">●</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
