import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { JourneyRecord, PlantStage } from "@/lib/journeyStore";
import { getOptionById } from "@/data/content";
import { Plant } from "@/components/Plant";
import { useTimeTheme, type TimeTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

interface SkyTheme {
  stops: [string, string, string, string];
  hillBack: string;
  hillMid: string;
  hillFront: string;
  soilTop: string;
  soilBottom: string;
  soilRim: string;
  textClass: string;
  subTextClass: string;
  patternStroke: string;
  patternOpacity: number;
  moteColor: string;
  showStars: boolean;
  showCrescent: boolean;
  showSun: boolean;
  showClouds: boolean;
  showMosque: boolean;
  mosqueColor: string;
  mosqueWindows: boolean;
  showLanterns: boolean;
  showDew: boolean;
}

const SKY_THEMES: Record<TimeTheme, SkyTheme> = {
  morning: {
    // Soft sunrise: peach, blush, pale apricot, creamy ivory
    stops: ["#f2cfc4", "#f8ddd1", "#fcebd9", "#fdf5eb"],
    hillBack: "#d4c8be",
    hillMid: "#a6bea8",
    hillFront: "#7fa086",
    soilTop: "#836957",
    soilBottom: "#675142",
    soilRim: "#d6b89e",
    textClass: "text-[#243b2d]",
    subTextClass: "text-[#584239]",
    patternStroke: "#8e5f4b",
    patternOpacity: 0.065,
    moteColor: "#fff8e8",
    showStars: false,
    showCrescent: false,
    showSun: true,
    showClouds: true,
    showMosque: false,
    mosqueColor: "transparent",
    mosqueWindows: false,
    showLanterns: false,
    showDew: true,
  },
  afternoon: {
    // Warm cream, soft butter yellow, muted olive & beige, airy sunlight
    stops: ["#f5e8bf", "#f8eed0", "#faf3df", "#f9f4e6"],
    hillBack: "#cdd0b6",
    hillMid: "#a8b38f",
    hillFront: "#7d926c",
    soilTop: "#7f6c54",
    soilBottom: "#64533f",
    soilRim: "#cfbe9c",
    textClass: "text-[#1f3a2c]",
    subTextClass: "text-[#4e4936]",
    patternStroke: "#6d663f",
    patternOpacity: 0.065,
    moteColor: "#fff9dc",
    showStars: false,
    showCrescent: false,
    showSun: true,
    showClouds: false,
    showMosque: false,
    mosqueColor: "transparent",
    mosqueWindows: false,
    showLanterns: false,
    showDew: false,
  },
  evening: {
    // Dusty lavender, mauve, dusty rose, terracotta & amber sunset
    stops: ["#544266", "#8c596e", "#c4776e", "#e8b087"],
    hillBack: "#6d4e66",
    hillMid: "#5b4c5e",
    hillFront: "#485452",
    soilTop: "#5f493e",
    soilBottom: "#46352d",
    soilRim: "#d4a487",
    textClass: "text-[#fff4ea]",
    subTextClass: "text-[#fae1cf]",
    patternStroke: "#fff0de",
    patternOpacity: 0.075,
    moteColor: "#ffe0a8",
    showStars: false,
    showCrescent: false,
    showSun: false,
    showClouds: false,
    showMosque: true,
    mosqueColor: "#462f48",
    mosqueWindows: false,
    showLanterns: true,
    showDew: false,
  },
  night: {
    // Deep midnight navy & indigo gradients, stars, crescent, mosque with warm windows, golden lanterns
    stops: ["#081124", "#101e3c", "#182b52", "#223862"],
    hillBack: "#182746",
    hillMid: "#193048",
    hillFront: "#1d3840",
    soilTop: "#332c2d",
    soilBottom: "#231e21",
    soilRim: "#bfa26a",
    textClass: "text-[#f7eedb]",
    subTextClass: "text-[#dfd1b5]",
    patternStroke: "#e6c886",
    patternOpacity: 0.07,
    moteColor: "#f8e09e",
    showStars: true,
    showCrescent: true,
    showSun: false,
    showClouds: false,
    showMosque: true,
    mosqueColor: "#0c1730",
    mosqueWindows: true,
    showLanterns: true,
    showDew: false,
  },
};

function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const MOTES = [
  { cx: 14, cy: 32, r: 2.0, delay: "0s", dur: "7.6s" },
  { cx: 28, cy: 54, r: 1.6, delay: "-2.1s", dur: "8.8s" },
  { cx: 46, cy: 26, r: 2.2, delay: "-4.3s", dur: "7.0s" },
  { cx: 64, cy: 48, r: 1.7, delay: "-1.2s", dur: "8.2s" },
  { cx: 82, cy: 36, r: 2.1, delay: "-3.4s", dur: "7.9s" },
  { cx: 91, cy: 58, r: 1.5, delay: "-5.1s", dur: "9.2s" },
];

const STARS = [
  { x: 9, y: 12, r: 1.3, d: "0s" },
  { x: 18, y: 22, r: 1.0, d: "1.1s" },
  { x: 27, y: 9, r: 1.5, d: "2.2s" },
  { x: 39, y: 17, r: 1.1, d: "0.7s" },
  { x: 52, y: 10, r: 1.4, d: "1.9s" },
  { x: 63, y: 21, r: 1.0, d: "2.8s" },
  { x: 74, y: 13, r: 1.5, d: "0.4s" },
  { x: 88, y: 19, r: 1.2, d: "1.5s" },
  { x: 94, y: 10, r: 1.1, d: "2.5s" },
  { x: 14, y: 31, r: 0.9, d: "1.4s" },
  { x: 82, y: 29, r: 1.0, d: "2.1s" },
];

function SceneLantern({
  x,
  cordLen,
  scale = 1,
  glowId,
  reduced,
  delay = "0s",
}: {
  x: number;
  cordLen: number;
  scale?: number;
  glowId: string;
  reduced: boolean;
  delay?: string;
}) {
  return (
    <g
      transform={`translate(${x}, 0)`}
      className={reduced ? undefined : "lantern-sway"}
      style={reduced ? undefined : { animationDelay: delay }}
    >
      <line
        x1="0"
        y1="0"
        x2="0"
        y2={cordLen}
        stroke="#e2be76"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <g transform={`translate(0, ${cordLen}) scale(${scale})`}>
        <circle cx="0" cy="18" r="32" fill={`url(#${glowId})`} />
        <path d="M-5 3 Q0 -3 5 3 Z" fill="#c99e52" />
        <rect x="-7" y="3" width="14" height="2.4" rx="1" fill="#e2be76" />
        <path
          d="M-6 5.5 L-9 18 L-5.5 29 L5.5 29 L9 18 L6 5.5 Z"
          fill="#f8dc92"
          fillOpacity="0.9"
          stroke="#c99e52"
          strokeWidth="1.2"
        />
        <path
          d="M0 6 L0 29 M-6 18 L6 18"
          stroke="#9e7432"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        <ellipse cx="0" cy="17.5" rx="3.5" ry="5.5" fill="#fff8de" opacity="0.95" />
        <path d="M-5 29 L0 34.5 L5 29 Z" fill="#c99e52" />
      </g>
    </g>
  );
}

export interface GardenPlantItem {
  id: string;
  stage: PlantStage;
  title: string;
  waiting: boolean;
  onSelect?: () => void;
}

/**
 * Illustrated Heart Garden scene — follows the active time-of-day theme
 * (Morning, Afternoon, Evening, Night) with SVG sky, 8-point star tessellation,
 * theme-specific atmospheric details, layered hills, warm soil bed, and
 * potless seeded plants.
 */
export function GardenScene({
  plants,
  eyebrow,
  heading,
  subheading,
  action,
  period: forcedTheme,
  highlightedId,
  gatheringGlowId,
  justBloomedId,
  bloomedMessageJourneyId,
}: {
  plants: GardenPlantItem[];
  eyebrow?: React.ReactNode;
  heading: React.ReactNode;
  subheading?: React.ReactNode;
  action?: React.ReactNode;
  period?: TimeTheme;
  highlightedId?: string | null;
  gatheringGlowId?: string | null;
  justBloomedId?: string | null;
  bloomedMessageJourneyId?: string | null;
}) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = Boolean(useReducedMotion());
  const { theme: activeTheme } = useTimeTheme();
  const themeKey = forcedTheme ?? activeTheme;
  const theme = SKY_THEMES[themeKey];

  const skyGradId = `sky-${uid}`;
  const soilGradId = `soil-${uid}`;
  const starPatId = `starpat-${uid}`;
  const crescentMaskId = `crescent-${uid}`;
  const sunGlowId = `sunglow-${uid}`;
  const lanternGlowId = `lglow-${uid}`;
  const seedGlowId = `seedglow-${uid}`;

  return (
    <section
      className="relative overflow-hidden rounded-b-[2.5rem] sm:rounded-b-[3.25rem] shadow-[0_24px_60px_-34px_rgba(10,18,36,0.42)]"
      data-testid="garden-scene"
    >
      {/* Background illustrated SVG */}
      <svg
        viewBox="0 0 1200 540"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden
      >
        <defs>
          <linearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.stops[0]} />
            <stop offset="38%" stopColor={theme.stops[1]} />
            <stop offset="74%" stopColor={theme.stops[2]} />
            <stop offset="100%" stopColor={theme.stops[3]} />
          </linearGradient>

          <linearGradient id={soilGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.soilTop} />
            <stop offset="100%" stopColor={theme.soilBottom} />
          </linearGradient>

          {/* Subtle eight-point star tessellation (~7% opacity) */}
          <pattern
            id={starPatId}
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={theme.patternStroke}
              strokeWidth="0.9"
              strokeOpacity={theme.patternOpacity}
            >
              <path d="M32 6 38.5 25.5 58 32 38.5 38.5 32 58 25.5 38.5 6 32 25.5 25.5 Z" />
              <rect
                x="20"
                y="20"
                width="24"
                height="24"
                transform="rotate(45 32 32)"
              />
            </g>
          </pattern>

          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.86" />
            <stop offset="48%" stopColor="#fbe2a8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#fbe2a8" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={lanternGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe59e" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#e8b85a" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#e8b85a" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={seedGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5d98e" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#f5d98e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f5d98e" stopOpacity="0" />
          </radialGradient>

          <mask id={crescentMaskId}>
            <rect width="1200" height="540" fill="white" />
            <circle cx="1014" cy="96" r="24" fill="black" />
          </mask>
        </defs>

        {/* Sky */}
        <rect width="1200" height="540" fill={`url(#${skyGradId})`} />

        {/* Subtle geometric sky tessellation */}
        <rect width="1200" height="440" fill={`url(#${starPatId})`} />

        {/* Soft sun glow (Morning / Afternoon) */}
        {theme.showSun && (
          <circle cx="990" cy="112" r="108" fill={`url(#${sunGlowId})`} />
        )}

        {/* Gentle sunrise clouds (Morning) */}
        {theme.showClouds && (
          <g opacity="0.62">
            <path
              d="M92 142 Q124 120 164 130 Q198 112 238 132 Q268 128 286 150 L78 150 Q82 142 92 142 Z"
              fill="#fffaf4"
              className={prefersReduced ? undefined : "cloud-drift"}
            />
            <path
              d="M848 164 Q876 146 910 155 Q940 138 976 156 Q1004 152 1018 172 L836 172 Q840 164 848 164 Z"
              fill="#fff9f2"
              className={prefersReduced ? undefined : "cloud-drift"}
              style={prefersReduced ? undefined : { animationDelay: "-8s" }}
            />
          </g>
        )}

        {/* Glowing crescent moon (Night) */}
        {theme.showCrescent && (
          <g>
            <circle cx="1000" cy="106" r="64" fill={`url(#${sunGlowId})`} opacity="0.52" />
            <circle
              cx="1000"
              cy="106"
              r="26"
              fill="#fdf1d2"
              opacity="0.95"
              mask={`url(#${crescentMaskId})`}
            />
          </g>
        )}

        {/* Tiny glowing stars (Night) */}
        {theme.showStars &&
          STARS.map((s, i) => (
            <circle
              key={i}
              cx={s.x * 12}
              cy={s.y * 5.4}
              r={s.r * 1.35}
              fill="#fff7e2"
              className={prefersReduced ? undefined : "twinkle"}
              style={prefersReduced ? undefined : { animationDelay: s.d }}
              opacity="0.88"
            />
          ))}

        {/* Drifting soft light motes */}
        {MOTES.map((m, i) => (
          <circle
            key={i}
            cx={m.cx * 12}
            cy={m.cy * 5.4}
            r={m.r * 1.45}
            fill={theme.moteColor}
            opacity={themeKey === "night" ? 0.6 : 0.48}
            className={prefersReduced ? undefined : "mote-drift"}
            style={
              prefersReduced
                ? undefined
                : { animationDelay: m.delay, animationDuration: m.dur }
            }
          />
        ))}

        {/* Distant mosque silhouettes & minarets (Evening & Night) */}
        {theme.showMosque && (
          <g opacity={themeKey === "night" ? 0.78 : 0.45}>
            {/* Left distant mosque */}
            <path
              d="M28 380 L28 338 L66 338 L66 296 L71 268 L76 296 L76 338 L104 338 Q138 292 172 338 L198 338 L198 302 L203 276 L208 302 L208 338 L254 338 L254 380 Z"
              fill={theme.mosqueColor}
            />
            {/* Right distant mosque */}
            <path
              d="M936 376 L936 334 L978 334 L978 294 L983 266 L988 294 L988 334 L1016 334 Q1050 286 1084 334 L1112 334 L1112 298 L1117 272 L1122 298 L1122 334 L1168 334 L1168 376 Z"
              fill={theme.mosqueColor}
            />
            {/* Tiny warm golden windows at Night */}
            {theme.mosqueWindows && (
              <g fill="#f5cc73" opacity="0.85">
                <rect x="128" y="328" width="4" height="7" rx="2" />
                <rect x="140" y="328" width="4" height="7" rx="2" />
                <rect x="152" y="328" width="4" height="7" rx="2" />
                <rect x="1038" y="324" width="4" height="7" rx="2" />
                <rect x="1050" y="324" width="4" height="7" rx="2" />
                <rect x="1062" y="324" width="4" height="7" rx="2" />
              </g>
            )}
          </g>
        )}

        {/* Layered soft hills */}
        <path
          d="M0 370 Q 220 300 470 345 T 960 330 T 1200 355 L 1200 540 L 0 540 Z"
          fill={theme.hillBack}
          opacity="0.56"
        />
        <path
          d="M0 402 Q 290 340 580 385 T 1200 372 L 1200 540 L 0 540 Z"
          fill={theme.hillMid}
          opacity="0.76"
        />
        <path
          d="M0 432 Q 320 388 680 418 T 1200 406 L 1200 540 L 0 540 Z"
          fill={theme.hillFront}
          opacity="0.9"
        />

        {/* Delicate morning dew sparkles on the foreground hill */}
        {theme.showDew && (
          <g fill="#fffdf8" opacity="0.65">
            <circle cx="192" cy="426" r="2.2" />
            <circle cx="428" cy="422" r="1.9" />
            <circle cx="764" cy="428" r="2.1" />
            <circle cx="980" cy="418" r="2.0" />
          </g>
        )}

        {/* Subtle botanical meadow grass tufts along the horizon where hills meet soil */}
        <g
          stroke={theme.hillFront}
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.72"
        >
          <path d="M96 454 Q93 442 88 436 M98 454 Q100 440 105 434" />
          <path d="M242 450 Q239 438 234 432 M245 450 Q248 437 253 433" />
          <path d="M412 448 Q409 437 405 431 M415 448 Q418 436 422 432" />
          <path d="M624 452 Q621 440 616 434 M627 452 Q630 439 635 434" />
          <path d="M818 452 Q815 441 810 435 M821 452 Q824 439 829 434" />
          <path d="M1014 450 Q1011 438 1006 432 M1017 450 Q1020 437 1025 433" />
          <path d="M1126 449 Q1123 438 1118 433 M1129 449 Q1132 437 1136 433" />
        </g>

        {/* Warm soil ground strip where plants grow directly from the earth */}
        <path
          d="M0 450 Q 340 434 720 448 T 1200 442 L 1200 540 L 0 540 Z"
          fill={`url(#${soilGradId})`}
        />
        <path
          d="M0 450 Q 340 434 720 448 T 1200 442"
          stroke={theme.soilRim}
          strokeOpacity="0.3"
          strokeWidth="2"
          fill="none"
        />
        {/* Soft foreground earth contour for visual depth */}
        <path
          d="M0 492 Q 300 478 640 490 T 1200 484 L 1200 540 L 0 540 Z"
          fill={theme.soilBottom}
          opacity="0.45"
        />
      </svg>

      {/* Top-anchored glowing hanging lanterns (Evening / Night) — never clipped */}
      {theme.showLanterns && (
        <svg
          viewBox="0 0 1200 180"
          preserveAspectRatio="xMidYMin meet"
          className="absolute inset-x-0 top-0 h-[180px] w-full pointer-events-none z-[5]"
          aria-hidden
        >
          <defs>
            <radialGradient id={`${lanternGlowId}-top`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe59e" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#e8b85a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#e8b85a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g opacity={themeKey === "night" ? 0.94 : 0.8}>
            <SceneLantern
              x={68}
              cordLen={52}
              scale={0.92}
              glowId={`${lanternGlowId}-top`}
              reduced={prefersReduced}
              delay="0s"
            />
            <SceneLantern
              x={124}
              cordLen={86}
              scale={0.7}
              glowId={`${lanternGlowId}-top`}
              reduced={prefersReduced}
              delay="-2.2s"
            />
            <SceneLantern
              x={1124}
              cordLen={68}
              scale={0.85}
              glowId={`${lanternGlowId}-top`}
              reduced={prefersReduced}
              delay="-1.4s"
            />
          </g>
        </svg>
      )}

      {/* Foreground content: sky header + plants rooted in the ground strip */}
      <div className="relative z-10 pt-[92px] sm:pt-[108px]">
        <div className="mx-auto max-w-3xl px-5 text-center">
          {eyebrow && (
            <div className={cn("mb-3", theme.subTextClass)}>{eyebrow}</div>
          )}
          <div className={theme.textClass}>{heading}</div>
          {subheading && (
            <div className={cn("mt-5", theme.subTextClass)}>{subheading}</div>
          )}
          {action && <div className="mt-8">{action}</div>}
        </div>

        {/* Soil bed with plants (or empty-state glowing seed) */}
        <div id="my-garden" className="mt-10 sm:mt-14 pb-6 sm:pb-8">
          {plants.length === 0 ? (
            <div
              className="mx-auto max-w-md px-5 pt-6 pb-2 flex flex-col items-center text-center"
              data-testid="garden-empty-state"
            >
              <svg
                viewBox="0 0 80 48"
                width="80"
                height="48"
                aria-hidden
                className="overflow-visible"
              >
                <defs>
                  <radialGradient id={`${seedGlowId}-fg`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f8df96" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="#f8df96" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#f8df96" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle
                  cx="40"
                  cy="26"
                  r="22"
                  fill={`url(#${seedGlowId}-fg)`}
                  className={prefersReduced ? undefined : "seed-glow"}
                />
                <ellipse
                  cx="40"
                  cy="31"
                  rx="14"
                  ry="4"
                  fill="#1e1814"
                  opacity="0.4"
                />
                <path
                  d="M40 20 C 44 23, 44 29, 40 31 C 36 29, 36 23, 40 20 Z"
                  fill="#f3d68a"
                />
                <path
                  d="M40 22 C 41.5 24, 41.5 27, 40 28.5"
                  stroke="#fff8e0"
                  strokeWidth="1"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <p className="mt-1 font-display italic text-base sm:text-lg text-[#f7efe0] drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
                Your garden begins with one small bud.
              </p>
            </div>
          ) : (
            <div
              className="mx-auto max-w-5xl px-2 sm:px-8 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              data-testid="garden-plants-bed"
            >
              <div className="flex items-end justify-center min-w-max mx-auto pt-8 pb-5 px-2 sm:px-6 gap-1 sm:gap-5">
                {plants.map((item) => {
                  const seed = hashSeed(item.id);
                  // Three organic depth layers (0 = back slope, 1 = mid bed, 2 = foreground)
                  const depthLayer = seed % 3;
                  const baseByDepth = depthLayer === 0 ? 92 : depthLayer === 1 ? 110 : 124;
                  const sizeJitter = 0.92 + (((seed >>> 3) % 17) / 100); // 0.92..1.08
                  const plantPx = Math.round(baseByDepth * sizeJitter);
                  const yOffset =
                    depthLayer === 0
                      ? -14 + ((seed >>> 8) % 5)
                      : depthLayer === 1
                        ? -3 + ((seed >>> 8) % 6)
                        : 7 + ((seed >>> 8) % 6);
                  const xNudge = (((seed >>> 12) % 11) - 5) * 1.4;
                  const zIndex = depthLayer === 0 ? 10 : depthLayer === 1 ? 20 : 30;
                  const isHighlighted = highlightedId === item.id;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={item.onSelect}
                      initial={
                        isHighlighted && !prefersReduced
                          ? { opacity: 0.55, scale: 0.86, x: xNudge, y: yOffset - 12 }
                          : { x: xNudge, y: yOffset }
                      }
                      animate={{ opacity: 1, scale: 1, x: xNudge, y: yOffset }}
                      whileHover={prefersReduced ? undefined : { scale: 1.07, y: yOffset - 4 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      transition={
                        isHighlighted && !prefersReduced
                          ? { duration: 1.1, ease: [0.22, 1, 0.36, 1] }
                          : { duration: 0.35, ease: "easeOut" }
                      }
                      style={{
                        zIndex: isHighlighted ? 40 : zIndex,
                      }}
                      data-testid={`button-plant-${item.id}`}
                      data-highlighted={isHighlighted ? "true" : undefined}
                      aria-label={item.title}
                      className="group relative flex flex-col items-center justify-end focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f7efe0]/80 rounded-full px-1 sm:px-1.5 cursor-pointer"
                    >
                      {/* Soft highlight glow for newly settled plant */}
                      {isHighlighted && (
                        <motion.span
                          aria-hidden
                          initial={{ opacity: 0, scale: 0.75 }}
                          animate={{ opacity: [0.35, 0.85, 0.45], scale: [0.92, 1.08, 1] }}
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                          }
                          className="pointer-events-none absolute inset-0 -m-3 rounded-full"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(248, 224, 150, 0.52) 0%, rgba(248, 224, 150, 0.16) 52%, transparent 74%)",
                          }}
                        />
                      )}
                      {/* Gathering golden glow on the bud during the 1s pause before blooming */}
                      {item.id === gatheringGlowId && (
                        <motion.span
                          aria-hidden
                          initial={{ opacity: 0.3, scale: 0.65 }}
                          animate={{
                            opacity: [0.45, 0.95, 1],
                            scale: [0.7, 1.15, 1.3],
                          }}
                          transition={{
                            duration: prefersReduced ? 0 : 1.0,
                            ease: "easeInOut",
                          }}
                          className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 h-16 w-16 rounded-full z-30"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(255, 249, 220, 0.95) 0%, rgba(245, 211, 126, 0.6) 42%, rgba(245, 211, 126, 0.14) 70%, transparent 100%)",
                          }}
                          data-testid="bud-gathering-glow"
                        />
                      )}
                      <Plant
                        id={item.id}
                        stage={item.stage}
                        size={plantPx}
                        justBloomed={item.id === justBloomedId}
                        animateKey={
                          item.id === justBloomedId ? "bloom-reward" : undefined
                        }
                      />
                      {/* Rooted earth shadow & tiny meadow grass tuft so the stem sits naturally in the soil */}
                      <svg
                        viewBox="0 0 64 14"
                        width={Math.round(plantPx * 0.56)}
                        height="12"
                        className="-mt-2.5 pointer-events-none"
                        aria-hidden
                      >
                        <ellipse
                          cx="32"
                          cy="9"
                          rx="20"
                          ry="3.6"
                          fill="#120e0b"
                          opacity={depthLayer === 2 ? 0.36 : 0.26}
                        />
                        <path
                          d="M23 9 Q21 4 18 2 M28 9 Q27 5 25 3 M36 9 Q38 4 41 2 M41 9 Q43 5 46 3"
                          stroke={theme.hillFront}
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          fill="none"
                          opacity="0.82"
                        />
                      </svg>
                    </motion.button>
                  );
                })}
              </div>
              {bloomedMessageJourneyId && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none pb-2 text-center font-display italic text-base sm:text-lg text-[#f7efe0] [text-shadow:0_1px_6px_rgba(12,16,24,0.65)]"
                  data-testid="text-alhamdulillah-bloom"
                >
                  Alhamdulillah for the small step.
                </motion.p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Mini illustrated garden scene for the Reflection / Plant Detail screen.
 * Follows the active time-of-day theme.
 */
export function PlantMiniScene({
  journeyId,
  stage,
  title,
  bloomKey,
  justBloomed = false,
}: {
  journeyId: string;
  stage: PlantStage;
  title: string;
  bloomKey?: number;
  justBloomed?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = Boolean(useReducedMotion());
  const { theme: activeTheme } = useTimeTheme();
  const theme = SKY_THEMES[activeTheme];

  const skyGradId = `msky-${uid}`;
  const soilGradId = `msoil-${uid}`;
  const starPatId = `mpat-${uid}`;
  const crescentMaskId = `mcres-${uid}`;
  const sunGlowId = `msun-${uid}`;

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-card-border/70 shadow-[0_20px_50px_-28px_rgba(10,18,36,0.4)]"
      data-testid="plant-mini-scene"
    >
      <svg
        viewBox="0 0 640 280"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden
      >
        <defs>
          <linearGradient id={skyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.stops[0]} />
            <stop offset="40%" stopColor={theme.stops[1]} />
            <stop offset="76%" stopColor={theme.stops[2]} />
            <stop offset="100%" stopColor={theme.stops[3]} />
          </linearGradient>
          <linearGradient id={soilGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.soilTop} />
            <stop offset="100%" stopColor={theme.soilBottom} />
          </linearGradient>
          <pattern
            id={starPatId}
            width="52"
            height="52"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke={theme.patternStroke}
              strokeWidth="0.8"
              strokeOpacity={theme.patternOpacity}
            >
              <path d="M26 5 31 21 47 26 31 31 26 47 21 31 5 26 21 21 Z" />
              <rect
                x="16"
                y="16"
                width="20"
                height="20"
                transform="rotate(45 26 26)"
              />
            </g>
          </pattern>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.8" />
            <stop offset="55%" stopColor="#fbe2a8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#fbe2a8" stopOpacity="0" />
          </radialGradient>
          <mask id={crescentMaskId}>
            <rect width="640" height="280" fill="white" />
            <circle cx="556" cy="52" r="15" fill="black" />
          </mask>
        </defs>

        <rect width="640" height="280" fill={`url(#${skyGradId})`} />
        <rect width="640" height="225" fill={`url(#${starPatId})`} />

        {theme.showSun && (
          <circle cx="535" cy="64" r="60" fill={`url(#${sunGlowId})`} />
        )}

        {theme.showCrescent && (
          <g>
            <circle cx="546" cy="58" r="38" fill={`url(#${sunGlowId})`} opacity="0.45" />
            <circle
              cx="546"
              cy="58"
              r="16"
              fill="#fdf2d6"
              opacity="0.94"
              mask={`url(#${crescentMaskId})`}
            />
          </g>
        )}

        {theme.showStars &&
          STARS.slice(0, 7).map((s, i) => (
            <circle
              key={i}
              cx={s.x * 6.4}
              cy={s.y * 3.4}
              r={s.r}
              fill="#fff7e2"
              className={prefersReduced ? undefined : "twinkle"}
              style={prefersReduced ? undefined : { animationDelay: s.d }}
              opacity="0.84"
            />
          ))}

        {MOTES.slice(0, 4).map((m, i) => (
          <circle
            key={i}
            cx={m.cx * 6.4}
            cy={m.cy * 2.8}
            r={m.r}
            fill={theme.moteColor}
            opacity="0.54"
            className={prefersReduced ? undefined : "mote-drift"}
            style={
              prefersReduced
                ? undefined
                : { animationDelay: m.delay, animationDuration: m.dur }
            }
          />
        ))}

        <path
          d="M0 198 Q 160 162 330 186 T 640 176 L 640 280 L 0 280 Z"
          fill={theme.hillMid}
          opacity="0.68"
        />
        <path
          d="M0 218 Q 200 192 420 210 T 640 202 L 640 280 L 0 280 Z"
          fill={theme.hillFront}
          opacity="0.88"
        />
        <path
          d="M0 232 Q 210 222 430 230 T 640 226 L 640 280 L 0 280 Z"
          fill={`url(#${soilGradId})`}
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center pt-8 pb-5 px-6 text-center">
        <Plant
          id={journeyId}
          stage={stage}
          size={188}
          animateKey={bloomKey}
          justBloomed={justBloomed}
        />
        <p className="mt-2 font-display italic text-base sm:text-lg text-[#faf3e6] drop-shadow-[0_1px_4px_rgba(12,16,24,0.7)]">
          {title}
        </p>
      </div>
    </div>
  );
}

export function mapJourneysToGardenPlants(
  journeys: JourneyRecord[],
  onSelectJourney: (journey: JourneyRecord) => void,
): GardenPlantItem[] {
  return journeys.map((j) => {
    const opt = getOptionById(j.option_id);
    return {
      id: j.journey_id,
      stage: j.plant_stage,
      title: opt?.title ?? "Reflection",
      waiting: j.plant_stage < 3,
      onSelect: () => onSelectJourney(j),
    };
  });
}
