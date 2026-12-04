"use client";

import React, { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  AnimatedBotanicalWall,
  BotanicalBranch,
  HandDrawnWiggle,
  HandDrawnCorner,
} from "./HandDrawnElements";

const EASE = [0.16, 1, 0.3, 1] as const;

// GPU-cached woven linen canvas + mineral limewash plaster texture (zero scroll lag)
const CANVAS_LINEN_TEX = `url("data:image/svg+xml,%3Csvg width='140' height='140' viewBox='0 0 140 140' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23p)' opacity='0.42'/%3E%3Cpath d='M0 2H140M0 6H140M2 0V140M6 0V140' stroke='%23f7f4ee' stroke-width='0.35' stroke-opacity='0.08'/%3E%3C/svg%3E")`;

export default function SwatiStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.18 });

  const [showJournal, setShowJournal] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  const active = isInView || replayKey > 0;

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative w-full bg-[#111015] text-[#ece7df] py-28 sm:py-36 px-6 sm:px-12 lg:px-20 border-t border-stone-800/70 overflow-hidden select-none"
    >
      {/* Tactile Painted Linen Canvas & Limewash Plaster Texture Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay transform-gpu"
        style={{
          backgroundImage: CANVAS_LINEN_TEX,
          backgroundRepeat: "repeat",
        }}
      />

      {/* Painterly Chiaroscuro Wall Washes (Sage, Ochre & Terracotta undertones) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          background:
            "radial-gradient(ellipse 55% 60% at 14% 72%, rgba(181, 196, 174, 0.08) 0%, transparent 70%), radial-gradient(ellipse 50% 55% at 86% 68%, rgba(223, 199, 155, 0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 50% 20%, rgba(217, 151, 135, 0.05) 0%, transparent 75%)",
        }}
      />

      {/* ACT 1 (0.0s - 1.1s): Hand-Painted Botanical Leaves Bloom First */}
      <AnimatedBotanicalWall
        active={active}
        replayKey={replayKey}
        className="pointer-events-none absolute inset-0 w-full h-full text-pastel-cream/35"
      />

      {/* ACT 2 & 3 (1.05s+): Portrait First, Then About Copy */}
      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Subtle Editorial Sub-Header */}
        <motion.div
          key={`sub-${replayKey}`}
          initial={{ opacity: 0, y: 12 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 1.0, delay: 1.35, ease: EASE }}
          className="flex items-center justify-between pb-5 mb-14 sm:mb-20 border-b border-stone-800/50 text-xs font-sans tracking-[0.22em] uppercase text-pastel-dust"
        >
          <div className="flex items-center gap-3">
            <span className="font-script text-base text-pastel-ochre normal-case tracking-normal">
              the atelier
            </span>
            <span className="text-pastel-cream/80">by Swati Kalani</span>
          </div>
          <span className="hidden sm:inline font-script text-base text-pastel-sage/90 normal-case tracking-normal">
            Dubai, UAE
          </span>
        </motion.div>

        {/* Balanced, Uncrowded Layout: Intimate Portrait + Airy Editorial Copy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* ACT 2 (1.55s): Scaled-Down, Intimate Artist Portrait */}
          <motion.div
            key={`portrait-${replayKey}`}
            initial={{ opacity: 0, y: 24 }}
            animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 1.3, delay: 1.55, ease: EASE }}
            className="lg:col-span-4 flex flex-col items-center lg:items-start gap-4"
          >
            <div className="relative w-full max-w-[250px] sm:max-w-[270px] p-2.5 border border-stone-800/75 bg-[#141318]/90">
              <HandDrawnCorner className="absolute top-1 left-1 w-5 h-5 text-pastel-ochre/50 pointer-events-none" />
              <HandDrawnCorner className="absolute bottom-1 right-1 w-5 h-5 text-pastel-ochre/50 pointer-events-none rotate-180" />

              <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-900 group">
                <img
                  src="/swati-kalani.jpg"
                  alt="Swati Kalani, Full-time Licensed Artist and Founder of SWATIKART"
                  className="w-full h-full object-cover object-center filter grayscale contrast-[1.04] brightness-95 group-hover:scale-[1.03] group-hover:grayscale-0 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />

                <div className="absolute bottom-3 inset-x-3 flex items-end justify-between">
                  <div>
                    <span className="font-script text-lg text-pastel-ochre block leading-none">
                      Swati Kalani
                    </span>
                    <span className="font-serif text-[10px] uppercase tracking-[0.18em] text-pastel-bone/75">
                      Licensed Artist
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <span className="font-script text-sm text-pastel-sage/75 pl-1">
              ~ Sir J.J. Institute of Applied Arts
            </span>
          </motion.div>

          {/* ACT 3 (1.95s): Quiet, Airy Editorial Narrative in Clean Sans */}
          <motion.div
            key={`copy-${replayKey}`}
            initial={{ opacity: 0, y: 22 }}
            animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            transition={{ duration: 1.35, delay: 1.95, ease: EASE }}
            className="lg:col-span-8 lg:pl-6 flex flex-col gap-6"
          >
            <div className="flex items-center gap-3">
              <BotanicalBranch className="w-16 text-pastel-sage/45" />
              <span className="font-script text-lg text-pastel-terracotta/90">
                Botanical murals &amp; kinetic louvers
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-serif italic font-light text-pastel-cream/95 tracking-tight leading-[1.2] max-w-xl">
              Where quiet architectural walls breathe in pigment and foliage.
            </h2>

            <p className="text-[15.5px] sm:text-[16.5px] text-pastel-bone/85 font-sans font-light leading-[1.9] tracking-[0.015em] max-w-[52ch]">
              Based in the UAE and teaching at Amity University Dubai and Ajman
              University for over a decade, Swati Kalani founded SWATIKART in
              2015, evolving from handmade Indian textiles and ceramic art into
              bespoke botanical murals and 24-louver kinetic canvases.
            </p>

            <HandDrawnWiggle className="w-24 text-pastel-terracotta/30 my-1" />

            {/* Subtle Collapsible Studio Note */}
            <div>
              <button
                type="button"
                onClick={() => setShowJournal((prev) => !prev)}
                className="flex items-center gap-2 font-sans text-[11px] tracking-[0.2em] uppercase text-pastel-bone/60 hover:text-pastel-ochre transition-colors cursor-pointer"
              >
                <span className="font-sans font-light text-[11px]">
                  {showJournal ? "[ − ]" : "[ + ]"}
                </span>
                <span>
                  {showJournal ? "Close Studio Note" : "Read Studio Note"}
                </span>
              </button>

              {showJournal && (
                <div className="mt-4 p-5 border border-stone-800/80 bg-[#141318]/90 max-w-xl">
                  <p className="font-sans font-light text-sm sm:text-[15px] italic text-pastel-cream/90 leading-relaxed">
                    &ldquo;Filling up these holes today and somehow I don’t even
                    mind them. They’re just little reminders that the biggest
                    painting I’ve made so far was created right here, on this
                    wall, in my home.&rdquo;
                  </p>
                  <span className="mt-2 block font-script text-base text-pastel-ochre">
                    Swati Kalani, Dubai Studio
                  </span>
                </div>
              )}
            </div>

            {/* Minimalist Footnote */}
            <div className="pt-5 mt-2 border-t border-stone-800/50 flex flex-wrap items-center justify-between gap-4 text-[11px] font-sans tracking-wider text-pastel-dust/80">
              <div className="flex items-center gap-3">
                <img
                  src="/swatik-logo.png"
                  alt="SWATIKART"
                  className="h-5 w-auto object-contain opacity-80"
                />
                <span>· Amity &amp; Ajman Faculty</span>
              </div>
              <a
                href="https://www.linkedin.com/in/swatikalani/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-script text-base text-pastel-ochre/90 hover:text-pastel-cream transition-colors"
              >
                LinkedIn ↗
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Subtle borderless replay trigger */}
      <button
        type="button"
        onClick={() => setReplayKey((prev) => prev + 1)}
        className="absolute bottom-5 right-6 z-20 font-sans font-light text-[10px] uppercase tracking-[0.26em] text-pastel-dust/55 hover:text-pastel-ochre transition-colors cursor-pointer"
      >
        Replay Mural
      </button>
    </section>
  );
}
