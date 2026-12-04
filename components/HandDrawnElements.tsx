"use client";

import React from "react";
import { motion } from "framer-motion";

export function BotanicalBranch({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Central Stem */}
      <path d="M 10 24 C 50 16, 110 28, 170 18" />
      {/* Leaves branching off */}
      <path d="M 35 22 C 32 12, 46 10, 48 21" />
      <path d="M 60 20 C 64 10, 78 12, 74 23" />
      <path d="M 88 23 C 86 12, 102 11, 102 24" />
      <path d="M 118 22 C 124 11, 138 14, 132 25" />
      <path d="M 146 20 C 148 10, 162 12, 158 21" />
      {/* Lower leaves */}
      <path d="M 46 22 C 48 32, 34 35, 36 23" />
      <path d="M 74 23 C 78 34, 64 36, 62 21" />
      <path d="M 104 24 C 108 34, 94 36, 92 23" />
      <path d="M 132 25 C 136 35, 122 36, 120 22" />
    </svg>
  );
}

export function HandDrawnWiggle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
    >
      <path d="M 4 8 C 24 2, 36 14, 56 7 C 76 1, 92 13, 112 7 C 132 1, 148 13, 168 7 C 182 2, 192 11, 196 7" />
    </svg>
  );
}

export function HandDrawnAsterisk({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
    >
      <path d="M 12 4 L 12 20" />
      <path d="M 5 8 L 19 16" />
      <path d="M 5 16 L 19 8" />
    </svg>
  );
}

export function HandDrawnCorner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      className={className}
    >
      <path d="M 4 24 L 4 4 L 24 4" />
    </svg>
  );
}

interface FrondStem {
  path: string;
  leaves: { x: number; y: number; angle: number; scale: number; opacity: number }[];
}

function generateFrondStems(): FrondStem[] {
  // Hand-choreographed graceful stems inspired by Swati Kalani's botanical wall mural
  const configs = [
    { x0: 90, y0: 760, cx1: 120, cy1: 520, cx2: 240, cy2: 340, x1: 310, y1: 120, count: 14 },
    { x0: 210, y0: 780, cx1: 230, cy1: 580, cx2: 180, cy2: 410, x1: 125, y1: 210, count: 12 },
    { x0: 360, y0: 780, cx1: 395, cy1: 600, cx2: 470, cy2: 470, x1: 530, y1: 310, count: 10 },
    { x0: 1120, y0: 780, cx1: 1080, cy1: 540, cx2: 960, cy2: 350, x1: 890, y1: 140, count: 14 },
    { x0: 1260, y0: 760, cx1: 1210, cy1: 520, cx2: 1280, cy2: 340, x1: 1340, y1: 160, count: 12 },
    { x0: 980, y0: 780, cx1: 960, cy1: 610, cx2: 880, cy2: 490, x1: 810, y1: 350, count: 9 },
  ];

  return configs.map((c) => {
    const path = `M ${c.x0} ${c.y0} C ${c.cx1} ${c.cy1}, ${c.cx2} ${c.cy2}, ${c.x1} ${c.y1}`;
    const leaves: FrondStem["leaves"] = [];

    for (let i = 1; i <= c.count; i++) {
      const t = i / (c.count + 1);
      const mt = 1 - t;
      // Cubic Bezier point
      const x =
        mt * mt * mt * c.x0 +
        3 * mt * mt * t * c.cx1 +
        3 * mt * t * t * c.cx2 +
        t * t * t * c.x1;
      const y =
        mt * mt * mt * c.y0 +
        3 * mt * mt * t * c.cy1 +
        3 * mt * t * t * c.cy2 +
        t * t * t * c.y1;

      // Tangent angle
      const dx =
        3 * mt * mt * (c.cx1 - c.x0) +
        6 * mt * t * (c.cx2 - c.cx1) +
        3 * t * t * (c.x1 - c.cx2);
      const dy =
        3 * mt * mt * (c.cy1 - c.y0) +
        6 * mt * t * (c.cy2 - c.cy1) +
        3 * t * t * (c.y1 - c.cy2);
      const baseAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const taper = 1 - t * 0.45;
      const fade = 0.55 + (1 - Math.abs(t - 0.45)) * 0.45;

      // Pair of alternating willow/fern leaves
      leaves.push({
        x,
        y,
        angle: baseAngle - 42,
        scale: 0.9 * taper,
        opacity: fade,
      });
      leaves.push({
        x,
        y,
        angle: baseAngle + 42,
        scale: 0.85 * taper,
        opacity: fade * 0.88,
      });
    }

    return { path, leaves };
  });
}

const FROND_STEMS = generateFrondStems();

export function BotanicalMuralBackdrop({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
    >
      {FROND_STEMS.map((stem, sIdx) => (
        <g key={sIdx}>
          <path
            d={stem.path}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
          {stem.leaves.map((leaf, lIdx) => (
            <path
              key={lIdx}
              d="M 0 0 C 10 -6, 26 -5, 36 0 C 26 5, 10 6, 0 0 Z"
              fill="currentColor"
              fillOpacity={leaf.opacity * 0.65}
              transform={`translate(${leaf.x.toFixed(1)}, ${leaf.y.toFixed(
                1
              )}) rotate(${leaf.angle.toFixed(1)}) scale(${leaf.scale.toFixed(
                2
              )})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

// Painterly hand-painted botanical wall mural (tapered brush-dab leaves + organic stems)
interface PaintedLeaf {
  transform: string;
  leafPath: string;
  ribPath: string;
  gradUrl: string;
  targetOpacity: number;
  delay: number;
}

interface PaintedStem {
  d: string;
  width: number;
  delay: number;
  leaves: PaintedLeaf[];
}

function makeLeafPaths(L: number, W: number, variant: number) {
  const leafPath =
    variant === 0
      ? `M 0 0 C ${(L * 0.25).toFixed(1)} ${(-W * 0.95).toFixed(1)}, ${(L * 0.72).toFixed(1)} ${(-W * 0.65).toFixed(1)}, ${L.toFixed(1)} 0 C ${(L * 0.68).toFixed(1)} ${(W * 0.75).toFixed(1)}, ${(L * 0.22).toFixed(1)} ${(W * 0.85).toFixed(1)}, 0 0 Z`
      : `M 0 0 C ${(L * 0.28).toFixed(1)} ${(-W * 0.8).toFixed(1)}, ${(L * 0.75).toFixed(1)} ${(-W * 0.75).toFixed(1)}, ${L.toFixed(1)} ${(W * 0.08).toFixed(1)} C ${(L * 0.65).toFixed(1)} ${(W * 0.85).toFixed(1)}, ${(L * 0.2).toFixed(1)} ${(W * 0.7).toFixed(1)}, 0 0 Z`;
  const ribPath = `M 2 0 Q ${(L * 0.48).toFixed(1)} ${(-W * 0.14).toFixed(1)}, ${(L * 0.84).toFixed(1)} 0`;
  return { leafPath, ribPath };
}

function buildPaintedMural(): PaintedStem[] {
  // Asymmetric botanical clusters strictly in the outer left/right margins (never overlapping portrait or text)
  const stemSpecs = [
    // Far-left outer margin tall frond (stays within x: 18..140)
    { x0: 24, y0: 760, cx1: 42, cy1: 540, cx2: 92, cy2: 360, x1: 132, y1: 140, count: 15, width: 2.5, delay: 0.0, size: 1.0 },
    // Far-left secondary arching stem (stays within x: 35..115)
    { x0: 96, y0: 760, cx1: 108, cy1: 600, cx2: 74, cy2: 450, x1: 42, y1: 260, count: 12, width: 1.9, delay: 0.14, size: 0.85 },
    // Far-left low corner sprig (stays within x: 12..148)
    { x0: 14, y0: 640, cx1: 58, cy1: 560, cx2: 105, cy2: 495, x1: 145, y1: 410, count: 9, width: 1.6, delay: 0.24, size: 0.74 },
    // Far-right tall sweeping frond (stays within x: 1265..1415)
    { x0: 1395, y0: 760, cx1: 1365, cy1: 540, cx2: 1310, cy2: 350, x1: 1268, y1: 145, count: 15, width: 2.5, delay: 0.06, size: 1.02 },
    // Far-right outer curving stem (stays within x: 1330..1425)
    { x0: 1424, y0: 700, cx1: 1390, cy1: 540, cx2: 1405, cy2: 380, x1: 1345, y1: 210, count: 12, width: 1.9, delay: 0.18, size: 0.88 },
    // Far-right low delicate sprig (stays within x: 1255..1370)
    { x0: 1360, y0: 760, cx1: 1335, cy1: 640, cx2: 1295, cy2: 545, x1: 1258, y1: 435, count: 10, width: 1.6, delay: 0.28, size: 0.76 },
  ];

  return stemSpecs.map((s, sIdx) => {
    const d = `M ${s.x0} ${s.y0} C ${s.cx1} ${s.cy1}, ${s.cx2} ${s.cy2}, ${s.x1} ${s.y1}`;
    const leaves: PaintedLeaf[] = [];

    for (let i = 1; i <= s.count; i++) {
      const t = i / (s.count + 1);
      const mt = 1 - t;
      const x =
        mt * mt * mt * s.x0 +
        3 * mt * mt * t * s.cx1 +
        3 * mt * t * t * s.cx2 +
        t * t * t * s.x1;
      const y =
        mt * mt * mt * s.y0 +
        3 * mt * mt * t * s.cy1 +
        3 * mt * t * t * s.cy2 +
        t * t * t * s.y1;

      const dx =
        3 * mt * mt * (s.cx1 - s.x0) +
        6 * mt * t * (s.cx2 - s.cx1) +
        3 * t * t * (s.x1 - s.cx2);
      const dy =
        3 * mt * mt * (s.cy1 - s.y0) +
        6 * mt * t * (s.cy2 - s.cy1) +
        3 * t * t * (s.y1 - s.cy2);
      const tangent = (Math.atan2(dy, dx) * 180) / Math.PI;

      // Natural organic variation in leaf size, angle, and pigment opacity
      const taper = (1 - t * 0.48) * s.size;
      const jitterA = Math.sin(i * 2.7 + sIdx) * 8;
      const jitterB = Math.cos(i * 3.1 + sIdx) * 8;

      const lenA = (34 + (i % 3) * 5) * taper;
      const widA = (11 + (i % 2) * 3) * taper;
      const varA = i % 2;
      const pathsA = makeLeafPaths(lenA, widA, varA);

      leaves.push({
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${(tangent - 44 + jitterA).toFixed(1)})`,
        leafPath: pathsA.leafPath,
        ribPath: pathsA.ribPath,
        gradUrl: varA === 0 ? "url(#gouache-leaf-a)" : "url(#gouache-leaf-b)",
        targetOpacity: Number(((0.24 + (1 - t) * 0.22) * 1.35).toFixed(3)),
        delay: Number((s.delay + 0.25 + i * 0.065).toFixed(3)),
      });

      const lenB = (32 + ((i + 1) % 3) * 5) * taper;
      const widB = (10.5 + ((i + 1) % 2) * 3) * taper;
      const varB = (i + 1) % 2;
      const pathsB = makeLeafPaths(lenB, widB, varB);

      leaves.push({
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${(tangent + 44 + jitterB).toFixed(1)})`,
        leafPath: pathsB.leafPath,
        ribPath: pathsB.ribPath,
        gradUrl: varB === 0 ? "url(#gouache-leaf-a)" : "url(#gouache-leaf-b)",
        targetOpacity: Number(((0.2 + (1 - t) * 0.2) * 1.35).toFixed(3)),
        delay: Number((s.delay + 0.3 + i * 0.065).toFixed(3)),
      });
    }

    return { d, width: s.width, delay: s.delay, leaves };
  });
}

const PAINTED_MURAL = buildPaintedMural();

export function AnimatedBotanicalWall({
  active,
  replayKey,
  className = "",
}: {
  active: boolean;
  replayKey: number;
  className?: string;
}) {
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <svg
      key={`mural-${replayKey}`}
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {/* Two-tone loaded gouache brush gradients for painterly pigment variation */}
        <linearGradient id="gouache-leaf-a" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#b5c4ae" stopOpacity="0.45" />
          <stop offset="48%" stopColor="#f7f4ee" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#dfc79b" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="gouache-leaf-b" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#dfc79b" stopOpacity="0.4" />
          <stop offset="52%" stopColor="#f7f4ee" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#d99787" stopOpacity="0.55" />
        </linearGradient>

        {/* Fine dry-brush bristle grain pattern (GPU-cached vector pattern, zero filter lag) */}
        <pattern
          id="bristle-striation"
          width="12"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 0 1.5 Q 6 0.5, 12 1.8 M 0 4.2 Q 6 5.2, 12 3.9"
            fill="none"
            stroke="#0e0d11"
            strokeWidth="0.65"
            strokeOpacity="0.28"
          />
        </pattern>
      </defs>

      <g>
        {PAINTED_MURAL.map((stem, sIdx) => (
          <g key={sIdx}>
            {/* Soft under-painted stem shadow for impasto depth */}
            <motion.path
              d={stem.d}
              fill="none"
              stroke="#dfc79b"
              strokeWidth={stem.width + 1.8}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={
                active
                  ? { pathLength: 1, opacity: 0.12 }
                  : { pathLength: 0, opacity: 0 }
              }
              transition={{ duration: 1.45, delay: stem.delay, ease }}
            />

            {/* Primary chalk-gouache stem stroke */}
            <motion.path
              d={stem.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={stem.width}
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={
                active
                  ? { pathLength: 1, opacity: 0.42 }
                  : { pathLength: 0, opacity: 0 }
              }
              transition={{ duration: 1.45, delay: stem.delay, ease }}
            />

            {/* Textured gouache brush-dab leaves with compositor-accelerated CSS transitions */}
            {stem.leaves.map((leaf, lIdx) => (
              <g key={lIdx} transform={leaf.transform}>
                <g
                  style={{
                    transformOrigin: "0px 0px",
                    transform: active ? "scale(1)" : "scale(0.2)",
                    opacity: active ? leaf.targetOpacity : 0,
                    transitionProperty: "transform, opacity",
                    transitionDuration: "0.95s",
                    transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                    transitionDelay: `${leaf.delay}s`,
                  }}
                >
                  {/* 1. Loaded-brush pigment body */}
                  <path
                    d={leaf.leafPath}
                    fill={leaf.gradUrl}
                    stroke="#f7f4ee"
                    strokeWidth="0.6"
                    strokeOpacity="0.45"
                  />
                  {/* 2. Dry-brush bristle texture across the petal */}
                  <path d={leaf.leafPath} fill="url(#bristle-striation)" />
                  {/* 3. Hand-painted center rib & bristle highlight */}
                  <path
                    d={leaf.ribPath}
                    fill="none"
                    stroke="#f7f4ee"
                    strokeWidth="0.85"
                    strokeOpacity="0.55"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}

