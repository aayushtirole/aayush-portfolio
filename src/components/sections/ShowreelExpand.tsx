"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import VideoLightbox from "@/components/VideoLightbox";
import Shape from "@/components/Shape";

export default function ShowreelExpand() {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Scroll linked scale: 0.55 -> 1.0, borderRadius: 24px -> 0px
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const scale = useTransform(scrollYProgress, [0.1, 0.9], [0.55, 1]);

  return (
    <>
      <section
        id="showreel"
        ref={containerRef}
        className="relative min-h-[110vh] bg-black text-white flex flex-col items-center justify-center overflow-hidden py-20 px-4 md:px-0"
      >
        {/* Top header badge */}
        <div className="text-center mb-8 z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest text-neutral-300 mb-3">
            <Shape type="octagon" fill="yellow" size={16} spin={false} pop={false} />
            <span>Motion Reel 2026</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold uppercase tracking-tight">
            Kinetic rhythm &amp; motion design
          </h2>
        </div>

        {/* Scalable 16:9 Frame */}
        <motion.div
          style={{
            scale: shouldReduceMotion ? 1 : scale,
            willChange: "transform",
            transform: "translateZ(0)",
          }}
          className="group/showreel relative w-full max-w-[1200px] aspect-video overflow-hidden rounded-2xl shadow-2xl bg-neutral-900 border border-white/10"
        >
          {/* Muted autoplay loop video */}
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/reel-hero-poster.jpg"
            className="w-full h-full object-cover"
          >
            <source src="/reel-hero.mp4" type="video/mp4" />
            Your browser does not support HTML5 video.
          </video>

          {/* Centered Watch Full Reel Pill Button */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/20 opacity-0 transition-opacity duration-300 ease-out group-hover/showreel:opacity-100 group-focus-visible/showreel:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="pointer-events-none flex scale-90 items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-extrabold uppercase tracking-widest text-black opacity-0 shadow-2xl transition-[opacity,transform] duration-300 ease-out group-hover/showreel:pointer-events-auto group-hover/showreel:opacity-100 group-hover/showreel:scale-100 group-focus-visible/showreel:pointer-events-auto group-focus-visible/showreel:opacity-100 group-focus-visible/showreel:scale-100 focus-visible:ring-2 focus-visible:ring-yellow [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100 [@media(hover:none)]:scale-100 active:scale-95 motion-reduce:transition-none"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black pl-0.5 text-xs text-white transition-colors group-hover/showreel:bg-yellow group-hover/showreel:text-black group-focus-visible/showreel:bg-yellow group-focus-visible/showreel:text-black">
                ▶
              </span>
              <span>Watch full reel</span>
            </button>
          </div>

          {/* Corner subtle watermark */}
          <div className="absolute bottom-6 left-6 pointer-events-none hidden sm:block">
            <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[11px] font-bold uppercase tracking-widest text-white border border-white/20">
              AAYUSH TIROLE · REEL
            </span>
          </div>
        </motion.div>
      </section>

      {/* Lightbox */}
      <VideoLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        embedUrl="https://drive.google.com/file/d/1fQG2HPpWJxtFT77hhQifJ7JM9J88QmCb/preview"
        title="Aayush Tirole — Motion and Editing Reel"
        poster="https://lh3.googleusercontent.com/d/1fQG2HPpWJxtFT77hhQifJ7JM9J88QmCb=w1000"
      />
    </>
  );
}
