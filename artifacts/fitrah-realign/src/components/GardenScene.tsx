import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { JourneyRecord, PlantStage } from "@/lib/journeyStore";
import { getOptionById } from "@/data/content";
import { Plant } from "@/components/Plant";
import { cn } from "@/lib/utils";

export type SkyPeriod = "dawn" | "day" | "dusk" | "night";

export function getSkyPeriod(date = new Date()): SkyPeriod {
  const h = date.getHours();
  if (h >= 4 && h < 7) return "dawn";
  if (h >= 7 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}

interface SkyTheme {
  stops: [string, string, string];
  hillBack: string;
  hillMid: string;
  hillFront: string;
  soilTop: string;
  soilBottom: string;
  textClass: string;
  subTextClass: string;
  patternStroke: string;
  moteColor: string;
  showStars: boolean;
  showCrescent: boolean;
  showSun: boolean;
}

const SKY_THEMES: Record<SkyPeriod, SkyTheme> = {
  dawn: {
    stops: ["#2c3f63", "#7b6c8d", "#e8c4b4"],
    hillBack: "#7b7a91",
    hillMid: "#6f8079",
    hillFront: "#5d7768",
    soilTop: "#6d5b4e",
    soilBottom: "#55453b",
    textClass: "text-[#fdf6ec]",
    subTextClass: "text-[#f2e5dc]",
    patternStroke: "#fff4e6",
    moteColor: "#ffecc7",
    showStars: true,
    showCrescent: false,
    showSun: true,
  },
  day: {
    stops: ["#c8e0df", "#e5efe2", "#f6ebd7"],
    hillBack: "#b5cbbd",
    hillMid: "#94b49f",
    hillFront: "#769a82",
    soilTop: "#846d5b",
    soilBottom: "#6a5647",
    textClass: "text-[#1d393f]",
    subTextClass: "text-[#355359]",
    patternStroke: "#1d393f",
    moteColor: "#fff8df",
    showStars: false,
    showCrescent: false,
    showSun: true,
  },
  dusk: {
    stops: ["#4e466e", "#b9706a", "#efc08e"],
    hillBack: "#7a5e72",
    hillMid: "#626a6d",
    hillFront: "#4e675e",
    soilTop: "#665246",
    soilBottom: "#4e3e35",
    textClass: "text-[#fff5e8]",
    subTextClass: "text-[#fae3cf]",
    patternStroke: "#fff2df",
    moteColor: "#ffe4b3",
    showStars: false,
    showCrescent: true,
    showSun: false,
  },
  night: {
    stops: ["#15253c", "#233a58", "#475572"],
    hillBack: "#2d4057",
    hillMid: "#29464d",
    hillFront: "#264743",
    soilTop: "#443a35",
    soilBottom: "#332b27",
    textClass: "text-[#f7efe0]",
    subTextClass: "text-[#d9d6df]",
    patternStroke: "#f7efe0",
    moteColor: "#f7e6b7",
    showStars: true,
    showCrescent: true,
    showSun: false,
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
  { cx: 14, cy: 32, r: 2.1, delay: "0s", dur: "7.5s" },
  { cx: 28, cy: 54, r: 1.7, delay: "-2.1s", dur: "8.8s" },
  { cx: 46, cy: 26, r: 2.4, delay: "-4.3s", dur: "6.9s" },
  { cx: 64, cy: 48, r: 1.8, delay: "-1.2s", dur: "8.2s" },
  { cx: 82, cy: 36, r: 2.2, delay: "-3.4s", dur: "7.8s" },
  { cx: 91, cy: 58, r: 1.6, delay: "-5.1s", dur: "9.1s" },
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
];

export interface GardenPlantItem {
  id: string;
  stage: PlantStage;
  title: string;
  waiting: boolean;
  onSelect?: () => void;
}

/**
 * Illustrated Heart Garden scene (SVG sky, subtle 8-point star tessellation,
 * crescent at dusk/night, layered soft hills, drifting light motes, warm soil,
 * and plants growing directly from the earth with stable seeded placement).
 */
export function GardenScene({
  plants,
  eyebrow,
  heading,
  subheading,
  action,
  period: forcedPeriod,
}: {
  plants: GardenPlantItem[];
  eyebrow?: React.ReactNode;
  heading: React.ReactNode;
  subheading?: React.ReactNode;
  action?: React.ReactNode;
  period?: SkyPeriod;
}) {
  const uid = useId().replace(/:/g, "");
  const prefersReduced = useReducedMotion();
  const period = forcedPeriod ?? getSkyPeriod();
  const theme = SKY_THEMES[period];

  const skyGradId = `sky-${uid}`;
  const soilGradId = `soil-${uid}`;
  const starPatId = `starpat-${uid}`;
  const crescentMaskId = `crescent-${uid}`;
  const sunGlowId = `sunglow-${uid}`;
  const seedGlowId = `seedglow-${uid}`;

  return (
    <section
      className="relative overflow-hidden rounded-b-[2.5rem] sm:rounded-b-[3.25rem] shadow-[0_24px_60px_-34px_rgba(32,58,64,0.32)]"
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
            <stop offset="56%" stopColor={theme.stops[1]} />
            <stop offset="100%" stopColor={theme.stops[2]} />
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
              strokeOpacity="0.07"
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
            <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#fbe2a8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#fbe2a8" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={seedGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5d98e" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#f5d98e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f5d98e" stopOpacity="0" />
          </radialGradient>

          <mask id={crescentMaskId}>
            <rect width="1200" height="540" fill="white" />
            <circle cx="1014" cy="98" r="24" fill="black" />
          </mask>
        </defs>

        {/* Sky */}
        <rect width="1200" height="540" fill={`url(#${skyGradId})`} />

        {/* Subtle geometric sky tessellation */}
        <rect width="1200" height="440" fill={`url(#${starPatId})`} />

        {/* Soft sun glow (dawn / day) */}
        {theme.showSun && (
          <circle cx="990" cy="115" r="95" fill={`url(#${sunGlowId})`} />
        )}

        {/* Soft crescent (dusk / night only, no real moon phase) */}
        {theme.showCrescent && (
          <g>
            <circle cx="1000" cy="108" r="56" fill={`url(#${sunGlowId})`} opacity="0.45" />
            <circle
              cx="1000"
              cy="108"
              r="26"
              fill="#fdf2d6"
              opacity="0.92"
              mask={`url(#${crescentMaskId})`}
            />
          </g>
        )}

        {/* Soft twinkling stars (dawn / night) */}
        {theme.showStars &&
          STARS.map((s, i) => (
            <circle
              key={i}
              cx={s.x * 12}
              cy={s.y * 5.4}
              r={s.r * 1.4}
              fill="#fff7e2"
              className={!prefersReduced ? "twinkle" : undefined}
              style={!prefersReduced ? { animationDelay: s.d } : undefined}
              opacity="0.85"
            />
          ))}

        {/* Drifting soft light motes (small glowing dots, not insects) */}
        {MOTES.map((m, i) => (
          <circle
            key={i}
            cx={m.cx * 12}
            cy={m.cy * 5.4}
            r={m.r * 1.5}
            fill={theme.moteColor}
            opacity="0.55"
            className={!prefersReduced ? "mote-drift" : undefined}
            style={
              !prefersReduced
                ? { animationDelay: m.delay, animationDuration: m.dur }
                : undefined
            }
          />
        ))}

        {/* Layered soft hills */}
        <path
          d="M0 370 Q 220 300 470 345 T 960 330 T 1200 355 L 1200 540 L 0 540 Z"
          fill={theme.hillBack}
          opacity="0.52"
        />
        <path
          d="M0 402 Q 290 340 580 385 T 1200 372 L 1200 540 L 0 540 Z"
          fill={theme.hillMid}
          opacity="0.72"
        />
        <path
          d="M0 432 Q 320 388 680 418 T 1200 406 L 1200 540 L 0 540 Z"
          fill={theme.hillFront}
          opacity="0.88"
        />

        {/* Warm soil ground strip where plants grow directly from the earth */}
        <path
          d="M0 456 Q 360 442 740 454 T 1200 448 L 1200 540 L 0 540 Z"
          fill={`url(#${soilGradId})`}
        />
        <path
          d="M0 456 Q 360 442 740 454 T 1200 448"
          stroke="#b89f87"
          strokeOpacity="0.22"
          strokeWidth="2"
          fill="none"
        />
      </svg>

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
        <div className="mt-12 sm:mt-16 pb-7 sm:pb-9">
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
                  className={!prefersReduced ? "seed-glow" : undefined}
                />
                <ellipse
                  cx="40"
                  cy="31"
                  rx="14"
                  ry="4"
                  fill="#2c241e"
                  opacity="0.35"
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
              <p className="mt-1 font-display italic text-base sm:text-lg text-[#f7efe0] drop-shadow-[0_1px_4px_rgba(0,0,0,0.28)]">
                Your garden begins with one small bud.
              </p>
            </div>
          ) : (
            <div
              className="mx-auto max-w-5xl px-2 sm:px-8 overflow-x-auto"
              data-testid="garden-plants-bed"
            >
              <div className="flex items-end justify-center gap-1 sm:gap-5 min-w-max mx-auto pt-4 pb-2 px-1">
                {plants.map((item) => {
                  const seed = hashSeed(item.id);
                  const scale = 0.88 + ((seed % 24) / 100); // 0.88 to 1.11
                  const yOffset = ((seed >>> 5) % 14) - 5; // -5px to +8px organic soil depth
                  const xNudge = (((seed >>> 10) % 11) - 5) * 1.2;
                  const plantPx = Math.round(96 * scale);

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={item.onSelect}
                      whileHover={prefersReduced ? undefined : { scale: 1.06, y: -3 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      style={{
                        transform: `translate(${xNudge}px, ${yOffset}px)`,
                      }}
                      data-testid={`button-plant-${item.id}`}
                      aria-label={item.title}
                      className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f7efe0]/80 rounded-2xl px-1 sm:px-2 pb-1 cursor-pointer"
                    >
                      <Plant
                        id={item.id}
                        stage={item.stage}
                        size={plantPx}
                      />
                      <span className="mt-1 max-w-[96px] sm:max-w-[124px] text-[11px] leading-tight text-[#f7efe0]/90 font-medium line-clamp-2 text-center drop-shadow-[0_1px_3px_rgba(20,25,22,0.55)]">
                        {item.title}
                      </span>
                      {item.waiting && (
                        <span className="mt-0.5 text-[10px] italic font-display text-[#f3e5cf]/80 drop-shadow-[0_1px_2px_rgba(20,25,22,0.5)]">
                          Whenever you're ready.
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Mini illustrated garden scene for the Reflection / Plant Detail screen.
 * Larger plant rooted directly in warm soil with time-of-day sky, subtle
 * geometric pattern, crescent at dusk/night, and soft glow behind the bloom.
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
  const prefersReduced = useReducedMotion();
  const period = getSkyPeriod();
  const theme = SKY_THEMES[period];

  const skyGradId = `msky-${uid}`;
  const soilGradId = `msoil-${uid}`;
  const starPatId = `mpat-${uid}`;
  const crescentMaskId = `mcres-${uid}`;
  const sunGlowId = `msun-${uid}`;

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] border border-card-border/70 shadow-[0_20px_50px_-28px_rgba(32,58,64,0.3)]"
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
            <stop offset="58%" stopColor={theme.stops[1]} />
            <stop offset="100%" stopColor={theme.stops[2]} />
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
              strokeOpacity="0.07"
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
            <stop offset="0%" stopColor="#fff4d2" stopOpacity="0.78" />
            <stop offset="60%" stopColor="#fbe2a8" stopOpacity="0.22" />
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
          <circle cx="535" cy="64" r="56" fill={`url(#${sunGlowId})`} />
        )}

        {theme.showCrescent && (
          <g>
            <circle cx="546" cy="58" r="34" fill={`url(#${sunGlowId})`} opacity="0.4" />
            <circle
              cx="546"
              cy="58"
              r="16"
              fill="#fdf2d6"
              opacity="0.92"
              mask={`url(#${crescentMaskId})`}
            />
          </g>
        )}

        {theme.showStars &&
          STARS.slice(0, 6).map((s, i) => (
            <circle
              key={i}
              cx={s.x * 6.4}
              cy={s.y * 3.4}
              r={s.r}
              fill="#fff7e2"
              className={!prefersReduced ? "twinkle" : undefined}
              style={!prefersReduced ? { animationDelay: s.d } : undefined}
              opacity="0.82"
            />
          ))}

        {MOTES.slice(0, 4).map((m, i) => (
          <circle
            key={i}
            cx={m.cx * 6.4}
            cy={m.cy * 2.8}
            r={m.r}
            fill={theme.moteColor}
            opacity="0.52"
            className={!prefersReduced ? "mote-drift" : undefined}
            style={
              !prefersReduced
                ? { animationDelay: m.delay, animationDuration: m.dur }
                : undefined
            }
          />
        ))}

        <path
          d="M0 198 Q 160 162 330 186 T 640 176 L 640 280 L 0 280 Z"
          fill={theme.hillMid}
          opacity="0.65"
        />
        <path
          d="M0 218 Q 200 192 420 210 T 640 202 L 640 280 L 0 280 Z"
          fill={theme.hillFront}
          opacity="0.86"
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
        <p className="mt-2 font-display italic text-base sm:text-lg text-[#f7efe0] drop-shadow-[0_1px_4px_rgba(20,25,22,0.55)]">
          {title}
        </p>
      </div>
    </div>
  );
}

export function mapJourneysToGardenPlants(
  journeys: JourneyRecord[],
  onNavigate: (path: string) => void,
  getResumeRoute: (j: JourneyRecord) => string,
): GardenPlantItem[] {
  return journeys.map((j) => {
    const opt = getOptionById(j.option_id);
    return {
      id: j.journey_id,
      stage: j.plant_stage,
      title: opt?.title ?? "Reflection",
      waiting: j.plant_stage < 3,
      onSelect: () =>
        onNavigate(
          j.plant_stage === 1 ? getResumeRoute(j) : `/plant/${j.journey_id}`,
        ),
    };
  });
}
