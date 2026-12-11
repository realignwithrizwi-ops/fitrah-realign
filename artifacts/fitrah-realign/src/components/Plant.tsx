import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PlantStage } from "@/lib/journeyStore";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type PlantSpecies = "tulip" | "lotus" | "daisy" | "bellflower" | "olive";

const SPECIES: PlantSpecies[] = [
  "tulip",
  "lotus",
  "daisy",
  "bellflower",
  "olive",
];

// Soft curated palette: rose, lilac, peach, gold, sage, teal
const BLOOM_PALETTE = [
  { main: "#d98494", light: "#f4c4ce", deep: "#b56072", glow: "#f2b8c6" }, // rose
  { main: "#b292c7", light: "#dfd0ec", deep: "#8b6ca3", glow: "#d7c3ea" }, // lilac
  { main: "#e39f7d", light: "#f7d2bc", deep: "#c47c5a", glow: "#f5c7aa" }, // peach
  { main: "#d8ae56", light: "#f3dda0", deep: "#b58b35", glow: "#f2d68a" }, // gold
  { main: "#7ea487", light: "#bad4bf", deep: "#587e62", glow: "#b7d6bd" }, // sage
  { main: "#548c90", light: "#98c5c8", deep: "#37696d", glow: "#96c7ca" }, // teal
];

const LEAF_PALETTE = [
  { main: "#5b8368", light: "#87ad91", deep: "#3f634c" },
  { main: "#688c67", light: "#94b58f", deep: "#4a6c4b" },
  { main: "#4c7a72", light: "#7aa69d", deep: "#345b54" },
  { main: "#729168", light: "#9db892", deep: "#53704b" },
];

export function getPlantTraits(id: string) {
  const h = hash(id);
  const species = SPECIES[h % SPECIES.length];
  const bloom = BLOOM_PALETTE[(h >>> 3) % BLOOM_PALETTE.length];
  const leaf = LEAF_PALETTE[(h >>> 6) % LEAF_PALETTE.length];
  const lean = (((h >>> 9) % 17) - 8) * 1.1; // -8.8 to +8.8
  const petalCount = 6 + ((h >>> 13) % 4); // 6 to 9
  const leafScale = 0.85 + (((h >>> 16) % 30) / 100); // 0.85 to 1.14
  const swayDuration = 3.4 + (((h >>> 20) % 15) / 10); // 3.4s to 4.8s
  const swayDelay = -(((h >>> 24) % 40) / 10); // staggered start
  return {
    species,
    bloom,
    leaf,
    lean,
    petalCount,
    leafScale,
    swayDuration,
    swayDelay,
  };
}

export function Plant({
  id,
  stage,
  size = 120,
  animateKey,
  sway = true,
  justBloomed = false,
  growing = false,
}: {
  id: string;
  stage: PlantStage;
  size?: number;
  animateKey?: string | number;
  sway?: boolean;
  justBloomed?: boolean;
  growing?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();
  const {
    species,
    bloom,
    leaf,
    lean,
    petalCount,
    leafScale,
    swayDuration,
    swayDelay,
  } = getPlantTraits(id);

  // Plant grows directly from soil baseline at y = 132 (no flowerpot)
  const baseY = 132;
  const stemTop = stage === 1 ? 82 : stage === 2 ? 64 : 48;
  const tipX = 60 + lean;
  const ctrl1X = 60 + lean * 0.2;
  const ctrl1Y = baseY - (baseY - stemTop) * 0.35;
  const ctrl2X = tipX - lean * 0.45;
  const ctrl2Y = baseY - (baseY - stemTop) * 0.72;

  const petalGradId = `pg-${uid}`;
  const leafGradId = `lg-${uid}`;
  const glowGradId = `gl-${uid}`;
  const dewGradId = `dw-${uid}`;

  const leafCount = stage === 1 ? 2 : 3;

  return (
    <svg
      viewBox="0 0 120 140"
      width={size}
      height={size * (140 / 120)}
      aria-hidden
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={petalGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={bloom.light} />
          <stop offset="55%" stopColor={bloom.main} />
          <stop offset="100%" stopColor={bloom.deep} />
        </linearGradient>
        <linearGradient id={leafGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={leaf.light} />
          <stop offset="60%" stopColor={leaf.main} />
          <stop offset="100%" stopColor={leaf.deep} />
        </linearGradient>
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={bloom.glow} stopOpacity="0.62" />
          <stop offset="50%" stopColor={bloom.glow} stopOpacity="0.22" />
          <stop offset="100%" stopColor={bloom.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={dewGradId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#cce4ea" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#8bb8c4" stopOpacity="0.45" />
        </radialGradient>
      </defs>

      {/* Subtle grounded shadow on the soil */}
      <ellipse cx="60" cy="133" rx="16" ry="3.2" fill="#2c3e35" opacity="0.16" />

      <g
        className={sway && !prefersReduced ? "plant-sway" : undefined}
        style={
          sway && !prefersReduced
            ? {
                animationDuration: `${swayDuration}s`,
                animationDelay: `${swayDelay}s`,
                transformOrigin: "60px 132px",
              }
            : undefined
        }
      >
        {/* Soft stem */}
        <motion.path
          key={`stem-${animateKey ?? "init"}`}
          d={`M60 ${baseY} C ${ctrl1X} ${ctrl1Y}, ${ctrl2X} ${ctrl2Y}, ${tipX} ${stemTop}`}
          stroke={`url(#${leafGradId})`}
          strokeWidth={stage === 1 ? 2.6 : 3}
          fill="none"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: growing ? 0.08 : 0.55 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: growing ? 1.55 : 1.1,
            ease: [0.22, 1, 0.36, 1],
          }}
        />

        {/* Leaves along the stem */}
        {Array.from({ length: leafCount }).map((_, idx) => {
          const t = 0.25 + idx * 0.24;
          const ly = baseY - (baseY - stemTop) * t;
          const lx = 60 + lean * t * 0.85;
          const dir = idx % 2 === 0 ? -1 : 1;
          const ls = leafScale * (stage === 1 ? 0.82 : 1);
          const glossy = stage >= 2;
          return (
            <g
              key={idx}
              transform={`translate(${lx}, ${ly}) scale(${dir * ls}, ${ls})`}
            >
              <motion.g
                initial={
                  growing && !prefersReduced
                    ? { scale: 0.15, rotate: 18, opacity: 0 }
                    : false
                }
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{
                  duration: 1.05,
                  delay: growing ? 0.55 + idx * 0.28 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "0px 0px" }}
              >
                <path
                  d="M0 0 C -8 -2, -19 -9, -23 -19 C -13 -18, -4 -10, 0 0 Z"
                  fill={`url(#${leafGradId})`}
                  opacity={idx === 0 ? 0.94 : 0.86}
                />
                {glossy && (
                  <path
                    d="M-4 -4 C -10 -7, -15 -11, -18 -15"
                    stroke="#eef7f0"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.55"
                  />
                )}
              </motion.g>
            </g>
          );
        })}

        {/* Olive-leaf sprig extra tender leaves near upper stem */}
        {species === "olive" && stage >= 2 && (
          <g transform={`translate(${tipX - lean * 0.15}, ${stemTop + 14})`}>
            <path
              d="M0 0 C -9 -3, -15 -11, -17 -18 C -9 -15, -3 -9, 0 0 Z"
              fill={`url(#${leafGradId})`}
              opacity="0.88"
            />
            <path
              d="M0 -3 C 9 -6, 15 -13, 17 -20 C 9 -17, 3 -11, 0 -3 Z"
              fill={`url(#${leafGradId})`}
              opacity="0.82"
            />
          </g>
        )}

        {/* Stage 3 soft radiant glow + gentle bloom burst of light */}
        {stage === 3 && (
          <>
            <motion.circle
              key={`glow-${animateKey ?? "steady"}`}
              cx={tipX}
              cy={stemTop - 4}
              r={34}
              fill={`url(#${glowGradId})`}
              initial={
                prefersReduced
                  ? false
                  : justBloomed
                    ? { scale: 0.45, opacity: 0.2 }
                    : { scale: 0.92, opacity: 0.75 }
              }
              animate={
                justBloomed && !prefersReduced
                  ? { scale: [0.45, 0.95, 1.48, 1.04], opacity: [0.2, 0.65, 1, 0.9] }
                  : { scale: 1, opacity: 0.9 }
              }
              transition={{
                duration: justBloomed ? 2.2 : 1.1,
                times: justBloomed ? [0, 0.55, 0.85, 1] : undefined,
                ease: "easeOut",
              }}
              style={{ transformOrigin: `${tipX}px ${stemTop - 4}px` }}
            />
            {justBloomed && !prefersReduced && (
              <motion.circle
                key={`burst-${animateKey ?? "burst"}`}
                cx={tipX}
                cy={stemTop - 4}
                r={26}
                fill="none"
                stroke="#f8e3a8"
                strokeWidth="2"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [0.5, 1.95], opacity: [0, 0.75, 0] }}
                transition={{
                  delay: 1.55,
                  duration: 0.95,
                  ease: "easeOut",
                }}
                style={{ transformOrigin: `${tipX}px ${stemTop - 4}px` }}
              />
            )}
          </>
        )}

        {/* Bloom head */}
        <motion.g
          key={`head-${stage}-${animateKey ?? "steady"}`}
          initial={
            prefersReduced
              ? false
              : growing
                ? { scale: 0.55, opacity: 0.85 }
                : justBloomed
                  ? { scale: 0.45, opacity: 0.45 }
                  : { scale: 0.65, opacity: 0.2 }
          }
          animate={
            growing && !prefersReduced
              ? { scale: [0.55, 1.06, 1], opacity: 1 }
              : justBloomed && !prefersReduced
                ? { scale: [0.45, 1.05, 1], opacity: 1 }
                : { scale: 1, opacity: 1 }
          }
          transition={{
            duration: growing ? 1.5 : justBloomed ? 2.0 : 1.05,
            delay: growing ? 0.35 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ transformOrigin: `${tipX}px ${stemTop}px` }}
        >
          {/* STAGE 1: Closed small bud */}
          {stage === 1 && (
            <g transform={`translate(${tipX}, ${stemTop})`}>
              <path
                d="M0 2 C -7 -4, -7 -15, 0 -21 C 7 -15, 7 -4, 0 2 Z"
                fill={`url(#${petalGradId})`}
              />
              <path
                d="M0 2 C -3 -5, -2 -13, 0 -18"
                stroke={bloom.light}
                strokeWidth="1.2"
                strokeLinecap="round"
                fill="none"
                opacity="0.65"
              />
              {/* Soft enclosing sepals */}
              <path
                d="M0 3 C -7 0, -9 -7, -6 -13 C -4 -7, -2 -3, 0 3 Z"
                fill={leaf.main}
                opacity="0.92"
              />
              <path
                d="M0 3 C 7 0, 9 -7, 6 -13 C 4 -7, 2 -3, 0 3 Z"
                fill={leaf.deep}
                opacity="0.88"
              />
            </g>
          )}

          {/* STAGE 2: Slightly open bud + dew drops */}
          {stage === 2 && (
            <g transform={`translate(${tipX}, ${stemTop})`}>
              {/* Outer opening petals */}
              <motion.path
                d="M0 2 C -14 -3, -17 -16, -9 -24 C -4 -16, -2 -7, 0 2 Z"
                fill={`url(#${petalGradId})`}
                opacity="0.86"
                initial={growing && !prefersReduced ? { rotate: 16 } : false}
                animate={{ rotate: 0 }}
                transition={{
                  duration: 1.25,
                  delay: growing ? 0.75 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "0px 2px" }}
              />
              <motion.path
                d="M0 2 C 14 -3, 17 -16, 9 -24 C 4 -16, 2 -7, 0 2 Z"
                fill={`url(#${petalGradId})`}
                opacity="0.86"
                initial={growing && !prefersReduced ? { rotate: -16 } : false}
                animate={{ rotate: 0 }}
                transition={{
                  duration: 1.25,
                  delay: growing ? 0.75 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "0px 2px" }}
              />
              {/* Center emerging petal */}
              <path
                d="M0 2 C -8 -6, -7 -20, 0 -26 C 7 -20, 8 -6, 0 2 Z"
                fill={`url(#${petalGradId})`}
              />
              <path
                d="M0 -3 C -2 -10, -1 -17, 0 -22"
                stroke={bloom.light}
                strokeWidth="1.3"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
              {/* Sepal cup */}
              <path
                d="M0 4 C -8 1, -11 -5, -8 -10 C -5 -5, -2 -2, 0 4 Z"
                fill={leaf.main}
                opacity="0.9"
              />
              <path
                d="M0 4 C 8 1, 11 -5, 8 -10 C 5 -5, 2 -2, 0 4 Z"
                fill={leaf.deep}
                opacity="0.85"
              />
              {/* Translucent dew drops */}
              <path
                d="M14 -20 C 16 -17, 16 -14, 14 -14 C 12 -14, 12 -17, 14 -20 Z"
                fill={`url(#${dewGradId})`}
              />
              <circle cx="-13" cy="-12" r="2.2" fill={`url(#${dewGradId})`} />
              <circle cx="9" cy="-4" r="1.6" fill={`url(#${dewGradId})`} />
            </g>
          )}

          {/* STAGE 3: Fully open bloom, tailored by species */}
          {stage === 3 && (
            <g transform={`translate(${tipX}, ${stemTop})`}>
              {species === "tulip" && (
                <>
                  <path
                    d="M0 4 C -18 -2, -23 -20, -12 -31 C -6 -22, -3 -9, 0 4 Z"
                    fill={`url(#${petalGradId})`}
                    opacity="0.88"
                  />
                  <path
                    d="M0 4 C 18 -2, 23 -20, 12 -31 C 6 -22, 3 -9, 0 4 Z"
                    fill={`url(#${petalGradId})`}
                    opacity="0.88"
                  />
                  <path
                    d="M0 4 C -12 -8, -11 -26, 0 -34 C 11 -26, 12 -8, 0 4 Z"
                    fill={`url(#${petalGradId})`}
                  />
                  <path
                    d="M-6 -10 C -5 -19, -2 -25, 0 -29 C 2 -25, 5 -19, 6 -10"
                    fill={bloom.light}
                    opacity="0.45"
                  />
                  <circle cx="0" cy="-12" r="3.4" fill="#f3d47c" opacity="0.9" />
                </>
              )}

              {species === "lotus" && (
                <>
                  {[-58, -30, 0, 30, 58].map((deg, idx) => (
                    <path
                      key={idx}
                      d="M0 2 C -8 -8, -7 -24, 0 -30 C 7 -24, 8 -8, 0 2 Z"
                      fill={`url(#${petalGradId})`}
                      opacity={idx === 2 ? 0.98 : idx === 1 || idx === 3 ? 0.88 : 0.74}
                      transform={`rotate(${deg} 0 2)`}
                    />
                  ))}
                  <path
                    d="M0 2 C -6 -7, -5 -18, 0 -23 C 5 -18, 6 -7, 0 2 Z"
                    fill={bloom.light}
                    opacity="0.65"
                  />
                  <circle cx="0" cy="-8" r="4.2" fill="#f2cf73" />
                </>
              )}

              {species === "daisy" && (
                <>
                  {Array.from({ length: petalCount }).map((_, idx) => (
                    <ellipse
                      key={idx}
                      cx="0"
                      cy="-13"
                      rx="4.6"
                      ry="12.5"
                      fill={`url(#${petalGradId})`}
                      opacity="0.92"
                      transform={`rotate(${(360 / petalCount) * idx} 0 -2)`}
                    />
                  ))}
                  <circle cx="0" cy="-2" r="6.4" fill="#f2cf73" />
                  <circle cx="-1.5" cy="-3.5" r="2.2" fill="#fff3c7" opacity="0.7" />
                </>
              )}

              {species === "bellflower" && (
                <g transform="rotate(14 0 0)">
                  <path
                    d="M0 -4 C -13 0, -18 14, -15 24 C -9 20, -4 23, 0 25 C 4 23, 9 20, 15 24 C 18 14, 13 0, 0 -4 Z"
                    fill={`url(#${petalGradId})`}
                  />
                  <path
                    d="M0 -3 C -6 4, -7 14, -5 21 C -1 19, 1 19, 5 21 C 7 14, 6 4, 0 -3 Z"
                    fill={bloom.light}
                    opacity="0.45"
                  />
                  <circle cx="0" cy="22" r="2.6" fill="#f2cf73" />
                  <path
                    d="M-4 -4 C -7 -8, -4 -10, 0 -7 C 4 -10, 7 -8, 4 -4 Z"
                    fill={leaf.main}
                  />
                </g>
              )}

              {species === "olive" && (
                <>
                  {/* Delicate flowering olive sprig with small luminous blossoms */}
                  {[-34, 0, 34].map((deg, idx) => (
                    <g key={idx} transform={`rotate(${deg} 0 4)`}>
                      <path
                        d="M0 4 C -6 -5, -6 -19, 0 -27 C 6 -19, 6 -5, 0 4 Z"
                        fill={`url(#${leafGradId})`}
                        opacity={idx === 1 ? 0.95 : 0.84}
                      />
                    </g>
                  ))}
                  {[
                    { cx: -9, cy: -16, r: 5.5 },
                    { cx: 10, cy: -14, r: 5 },
                    { cx: 0, cy: -24, r: 6.2 },
                  ].map((b, idx) => (
                    <g key={idx}>
                      {[0, 72, 144, 216, 288].map((a) => (
                        <ellipse
                          key={a}
                          cx={b.cx}
                          cy={b.cy - b.r * 0.6}
                          rx={b.r * 0.42}
                          ry={b.r * 0.72}
                          fill={`url(#${petalGradId})`}
                          opacity="0.92"
                          transform={`rotate(${a} ${b.cx} ${b.cy})`}
                        />
                      ))}
                      <circle cx={b.cx} cy={b.cy} r={b.r * 0.34} fill="#f2cf73" />
                    </g>
                  ))}
                </>
              )}
            </g>
          )}
        </motion.g>
      </g>
    </svg>
  );
}
