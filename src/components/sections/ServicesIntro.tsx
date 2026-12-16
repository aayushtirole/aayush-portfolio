"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { clients } from "@/data/clients";

const PIXELS_PER_SECOND = 40;
const entrance = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

function ClientItems({ decorative = false }: { decorative?: boolean }) {
  return clients.map((client) => (
    <div
      key={`${decorative ? "duplicate-" : ""}${client.src}`}
      className="flex w-36 shrink-0 flex-col items-center gap-4 text-center sm:w-40 md:w-44"
    >
      <div className="relative h-24 w-24 overflow-hidden rounded-full border border-white/25 bg-white p-2 transition-transform duration-300 ease-out hover:scale-105 sm:h-28 sm:w-28 md:h-36 md:w-36">
        <Image
          src={client.src}
          alt={decorative ? "" : client.name}
          fill
          sizes="(max-width: 640px) 96px, (max-width: 768px) 112px, 144px"
          className="object-contain"
        />
      </div>
      <span className="max-w-full text-xs font-medium leading-snug text-white sm:text-sm">
        {client.name}
      </span>
    </div>
  ));
}

export default function ServicesIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [duration, setDuration] = useState(60);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const track = firstSetRef.current;
    if (!track) return;

    const updateDuration = () => {
      setDuration(Math.max(track.getBoundingClientRect().width / PIXELS_PER_SECOND, 1));
    };

    updateDuration();
    const resizeObserver = new ResizeObserver(updateDuration);
    resizeObserver.observe(track);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const isAnimationPaused =
    isPaused || isHovered || !isInView || Boolean(shouldReduceMotion);

  return (
    <section
      id="collaborations"
      ref={sectionRef}
      className="relative w-full overflow-hidden border-b border-white/15 bg-black px-6 py-20 text-white sm:py-24 md:px-12 md:py-28"
    >
      <div className="mx-auto max-w-[1200px] text-center">
        <motion.span
          variants={entrance}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block rounded-full border border-white/40 px-5 py-1.5 text-xs font-bold uppercase tracking-widest text-white"
        >
          Collaborations
        </motion.span>
        <motion.h2
          variants={entrance}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl"
        >
          Brands &amp; Clients I&apos;ve
          <br className="hidden sm:block" /> Worked With
        </motion.h2>
        <motion.p
          variants={entrance}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-neutral-400 sm:text-base"
        >
          A selection of brands, creators, and companies I&apos;ve collaborated
          with through independent projects and professional experience.
        </motion.p>
      </div>

      <motion.div
        variants={entrance}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="mt-14"
      >
        <div
          className={`client-marquee-mask overflow-hidden ${
            shouldReduceMotion ? "client-marquee-reduced" : ""
          }`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div
            className={`client-marquee-track flex w-max items-start ${
              shouldReduceMotion ? "client-marquee-static" : ""
            }`}
            style={{
              animationDuration: `${duration}s`,
              animationPlayState: isAnimationPaused ? "paused" : "running",
            }}
          >
            <div
              ref={firstSetRef}
              className="flex shrink-0 items-start gap-8 px-4 sm:gap-10 md:gap-12"
            >
              <ClientItems />
            </div>
            {!shouldReduceMotion && (
              <div
                className="flex shrink-0 items-start gap-8 px-4 sm:gap-10 md:gap-12"
                aria-hidden="true"
              >
                <ClientItems decorative />
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            aria-pressed={isPaused}
            onClick={() => setIsPaused((paused) => !paused)}
            className="rounded-full border border-white/30 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-300 transition-colors hover:border-yellow hover:text-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow"
          >
            {isPaused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
