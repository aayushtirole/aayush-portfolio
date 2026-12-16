"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const easeCustom = [0.22, 1, 0.36, 1] as const;

export default function Statement() {
  const shouldReduceMotion = useReducedMotion();
  const paragraphs = [
    "I’ve always felt that good editing is about much more than making things look visually appealing.",
    "It’s about knowing what to show, what to leave out, when to slow things down, and when to make things hit harder.",
    "When I work on a project, I don’t just think about how it will look. I think about how someone will watch it, what they’ll take away from it, and whether it will hold their attention.",
    "Sometimes, it’s a perfectly timed cut. Sometimes, it’s a small sound effect, a subtle animation, or simply knowing when not to add anything.",
    "I enjoy bringing different elements together — editing, motion graphics, sound design, colour, and storytelling — to create something that feels complete.",
    "I’m also someone who likes experimenting with new tools and exploring better ways to work. AI has become a part of that journey, helping me explore ideas and work smarter. But I still believe the creative decisions, attention to detail, and final quality should come from the person behind the work.",
    "At the end of the day, I don’t believe every video needs more effects or complicated animations. It just needs the right decisions.",
  ];

  return (
    <section className="relative w-full bg-white text-black py-28 md:py-40 px-6 md:px-12 flex items-center justify-center overflow-hidden border-y border-black">
      <div className="max-w-[1000px] mx-auto">
        {/* Outlined pill label */}
        <div className="mb-8 flex justify-center">
          <span className="px-5 py-1.5 rounded-full border border-black text-xs font-bold uppercase tracking-widest text-black">
            The Philosophy
          </span>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: easeCustom }}
          className="space-y-5 text-xl sm:text-2xl md:text-[28px] font-medium leading-[1.55] text-neutral-800"
        >
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="pt-2 text-2xl sm:text-3xl md:text-4xl font-black text-black">
            That&apos;s what good editing means to me.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
