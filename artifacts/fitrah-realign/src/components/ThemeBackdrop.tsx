import { useId } from "react";
import { useReducedMotion } from "framer-motion";
import { useLocation } from "wouter";
import { useTimeTheme } from "@/lib/theme";

const NIGHT_STARS = [
  { cx: 8, cy: 7, r: 1.2, delay: "0s" },
  { cx: 16, cy: 14, r: 0.9, delay: "1.1s" },
  { cx: 24, cy: 5, r: 1.4, delay: "2.2s" },
  { cx: 35, cy: 12, r: 1.0, delay: "0.7s" },
  { cx: 48, cy: 6, r: 1.3, delay: "1.9s" },
  { cx: 61, cy: 15, r: 0.9, delay: "2.8s" },
  { cx: 73, cy: 8, r: 1.4, delay: "0.4s" },
  { cx: 84, cy: 13, r: 1.1, delay: "1.5s" },
  { cx: 92, cy: 6, r: 1.0, delay: "2.5s" },
  { cx: 12, cy: 26, r: 0.8, delay: "1.7s" },
  { cx: 88, cy: 25, r: 0.9, delay: "0.9s" },
  { cx: 68, cy: 22, r: 0.8, delay: "2.1s" },
];

const LIGHT_PARTICLES = [
  { cx: 15, cy: 36, r: 1.9, delay: "0s", dur: "8.2s" },
  { cx: 29, cy: 58, r: 1.5, delay: "-2.3s", dur: "9.4s" },
  { cx: 74, cy: 42, r: 2.0, delay: "-4.1s", dur: "7.8s" },
  { cx: 86, cy: 64, r: 1.6, delay: "-1.5s", dur: "8.9s" },
  { cx: 52, cy: 30, r: 1.4, delay: "-3.2s", dur: "9.1s" },
];

function HangingLantern({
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
        stroke="#dfb86f"
        strokeWidth="1.1"
        strokeOpacity="0.6"
      />
      <g transform={`translate(0, ${cordLen}) scale(${scale})`}>
        <circle cx="0" cy="18" r="30" fill={`url(#${glowId})`} />
        {/* Cap */}
        <path d="M-5 3 Q0 -3 5 3 Z" fill="#c99e52" />
        <rect x="-7" y="3" width="14" height="2.4" rx="1" fill="#dfb86f" />
        {/* Lantern body */}
        <path
          d="M-6 5.5 L-9 18 L-5.5 29 L5.5 29 L9 18 L6 5.5 Z"
          fill="#f7d88c"
          fillOpacity="0.88"
          stroke="#c99e52"
          strokeWidth="1.2"
        />
        {/* Inner arch lattice */}
        <path
          d="M0 6 L0 29 M-6 18 L6 18"
          stroke="#9e7432"
          strokeWidth="0.9"
          strokeOpacity="0.55"
        />
        {/* Warm flame core */}
        <ellipse cx="0" cy="17.5" rx="3.4" ry="5.5" fill="#fff7da" opacity="0.95" />
        {/* Bottom finial */}
        <path d="M-5 29 L0 34.5 L5 29 Z" fill="#c99e52" />
      </g>
    </g>
  );
}

/**
 * Global lightweight SVG atmospheric backdrop for the entire app.
 * Renders strictly behind main content and stops above the footer so
 * the footer, "Need support?" link, and modals stay completely unobstructed.
 */
export function ThemeBackdrop() {
  const { theme } = useTimeTheme();
  const [location] = useLocation();
  const prefersReduced = Boolean(useReducedMotion());
  const uid = useId().replace(/:/g, "");
  const isHome = location === "/" || location === "";

  const glowId = `tb-glow-${uid}`;
  const sunId = `tb-sun-${uid}`;
  const crescentMaskId = `tb-cres-${uid}`;
  const patId = `tb-pat-${uid}`;

  return (
    <div
      className="pointer-events-none fixed inset-0 bottom-16 z-0 overflow-hidden transition-opacity duration-[1500ms]"
      aria-hidden
      data-testid="theme-backdrop"
    >
      {/* NIGHT: Deep midnight navy & indigo, stars, crescent, mosque silhouettes, golden lanterns, particles, glowing botanicals */}
      {theme === "night" && (
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMin slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe49e" stopOpacity="0.58" />
              <stop offset="45%" stopColor="#e8b85a" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#e8b85a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={sunId} cx="50%" cy="20%" r="65%">
              <stop offset="0%" stopColor="#1b2f59" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0b1427" stopOpacity="0" />
            </radialGradient>
            <pattern id={patId} width="64" height="64" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#e4c580" strokeWidth="0.7" strokeOpacity="0.05">
                <path d="M32 6 38.5 25.5 58 32 38.5 38.5 32 58 25.5 38.5 6 32 25.5 25.5 Z" />
              </g>
            </pattern>
            <mask id={crescentMaskId}>
              <rect width="1200" height="800" fill="white" />
              <circle cx="1076" cy="76" r="21" fill="black" />
            </mask>
          </defs>

          <rect width="1200" height="800" fill={`url(#${sunId})`} />
          <rect width="1200" height="420" fill={`url(#${patId})`} />

          {/* Tiny glowing stars */}
          {!isHome &&
            NIGHT_STARS.map((s, i) => (
              <circle
                key={i}
                cx={s.cx * 12}
                cy={s.cy * 8}
                r={s.r}
                fill="#fff4d2"
                className={prefersReduced ? undefined : "twinkle"}
                style={prefersReduced ? undefined : { animationDelay: s.delay }}
                opacity="0.78"
              />
            ))}

          {/* Glowing crescent moon on inner pages */}
          {!isHome && (
            <g opacity="0.92">
              <circle cx="1064" cy="84" r="54" fill={`url(#${glowId})`} />
              <circle
                cx="1064"
                cy="84"
                r="23"
                fill="#fbecc8"
                mask={`url(#${crescentMaskId})`}
              />
            </g>
          )}

          {/* Subtle golden hanging lanterns on inner pages (wide screens) */}
          {!isHome && (
            <g className="hidden sm:block" opacity="0.88">
              <HangingLantern
                x={86}
                cordLen={46}
                scale={0.95}
                glowId={glowId}
                reduced={prefersReduced}
                delay="0s"
              />
              <HangingLantern
                x={1114}
                cordLen={66}
                scale={0.82}
                glowId={glowId}
                reduced={prefersReduced}
                delay="-2.2s"
              />
            </g>
          )}

          {/* Floating light particles */}
          {LIGHT_PARTICLES.map((p, i) => (
            <circle
              key={i}
              cx={p.cx * 12}
              cy={p.cy * 8}
              r={p.r}
              fill="#f7df9d"
              opacity="0.45"
              className={prefersReduced ? undefined : "mote-drift"}
              style={
                prefersReduced
                  ? undefined
                  : { animationDelay: p.delay, animationDuration: p.dur }
              }
            />
          ))}

          {/* Distant mosque silhouettes & minarets with tiny warm windows along lower horizon */}
          {!isHome && (
            <g opacity="0.42" transform="translate(0, 610)">
              {/* Soft distant dome & minarets */}
              <path
                d="M0 190 L0 148 L72 148 L72 112 L78 82 L84 112 L84 148 L112 148 Q145 102 178 148 L210 148 L210 118 L215 92 L220 118 L220 148 L340 148 L340 190 Z"
                fill="#070e1f"
              />
              {/* Warm tiny windows on left silhouette */}
              <rect x="136" y="138" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.8" />
              <rect x="148" y="138" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.7" />
              <rect x="160" y="138" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.8" />

              <path
                d="M880 190 L880 150 L965 150 L965 116 L970 86 L975 116 L975 150 L1005 150 Q1042 98 1079 150 L1106 150 L1106 112 L1111 80 L1116 112 L1116 150 L1200 150 L1200 190 Z"
                fill="#070e1f"
              />
              <rect x="1032" y="140" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.8" />
              <rect x="1044" y="140" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.75" />
              <rect x="1056" y="140" width="4" height="7" rx="2" fill="#f5cc73" opacity="0.8" />
            </g>
          )}

          {/* Soft glowing botanical sprigs on side margins */}
          <g opacity="0.22" stroke="#c8b47c" fill="none" strokeWidth="1.2">
            <path d="M-8 560 Q32 520 56 468" />
            <path d="M22 528 Q44 516 54 498 Q32 504 22 528 Z" fill="#8fb39b" fillOpacity="0.22" />
            <path d="M38 498 Q58 486 64 468 Q46 476 38 498 Z" fill="#8fb39b" fillOpacity="0.18" />
            <path d="M1208 540 Q1168 500 1144 452" />
            <path d="M1178 510 Q1156 498 1146 480 Q1168 486 1178 510 Z" fill="#8fb39b" fillOpacity="0.22" />
          </g>
        </svg>
      )}

      {/* MORNING: Soft sunrise glow, gentle clouds, subtle sage/floral botanical sprigs with dew */}
      {theme === "morning" && (
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMin slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={sunId} cx="82%" cy="8%" r="48%">
              <stop offset="0%" stopColor="#fde3c8" stopOpacity="0.75" />
              <stop offset="55%" stopColor="#f8d8ce" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#fcf4ec" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="800" fill={`url(#${sunId})`} />

          {/* Gentle clouds on inner pages */}
          {!isHome && (
            <g opacity="0.55">
              <path
                d="M110 115 Q138 96 172 104 Q202 88 238 106 Q266 104 282 122 L96 122 Q100 115 110 115 Z"
                fill="#fffaf5"
                className={prefersReduced ? undefined : "cloud-drift"}
              />
              <path
                d="M840 94 Q868 78 902 86 Q930 72 962 88 Q986 86 1000 102 L828 102 Q832 94 840 94 Z"
                fill="#fffaf5"
                className={prefersReduced ? undefined : "cloud-drift"}
                style={prefersReduced ? undefined : { animationDelay: "-7s" }}
              />
            </g>
          )}

          {/* Subtle sage & dewdrop botanical sprigs in lower side margins */}
          <g opacity="0.24" stroke="#6c8e74" fill="none" strokeWidth="1.2">
            <path d="M-10 610 Q34 560 54 504" />
            <path d="M18 574 Q42 560 52 540 Q28 548 18 574 Z" fill="#89ac90" fillOpacity="0.28" />
            <path d="M36 538 Q58 526 66 508 Q44 516 36 538 Z" fill="#e6b8ad" fillOpacity="0.32" />
            <circle cx="48" cy="544" r="2.2" fill="#ffffff" stroke="none" opacity="0.85" />
            <path d="M1210 590 Q1166 544 1146 490" />
            <path d="M1182 556 Q1158 542 1148 524 Q1172 532 1182 556 Z" fill="#89ac90" fillOpacity="0.28" />
            <circle cx="1154" cy="530" r="2.1" fill="#ffffff" stroke="none" opacity="0.85" />
          </g>
        </svg>
      )}

      {/* AFTERNOON: Airy warm cream & butter-yellow sunlight, subtle olive botanical leaves */}
      {theme === "afternoon" && (
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMin slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={sunId} cx="85%" cy="6%" r="52%">
              <stop offset="0%" stopColor="#f8e7b4" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#f7eed3" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f9f3e3" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="800" fill={`url(#${sunId})`} />

          {/* Subtle botanical olive sprigs */}
          <g opacity="0.22" stroke="#6f7e58" fill="none" strokeWidth="1.2">
            <path d="M-8 580 Q32 536 56 482" />
            <path d="M16 548 Q40 536 50 518 Q26 524 16 548 Z" fill="#8b9a6f" fillOpacity="0.28" />
            <path d="M34 514 Q56 502 64 484 Q42 492 34 514 Z" fill="#8b9a6f" fillOpacity="0.24" />
            <path d="M1208 570 Q1168 524 1144 470" />
            <path d="M1184 538 Q1160 526 1150 508 Q1174 514 1184 538 Z" fill="#8b9a6f" fillOpacity="0.28" />
          </g>
        </svg>
      )}

      {/* EVENING: Dusty rose, mauve, terracotta, amber & dusky lavender sunset, distant mosque silhouettes & glowing lanterns */}
      {theme === "evening" && (
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMin slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id={sunId} cx="78%" cy="10%" r="54%">
              <stop offset="0%" stopColor="#f0b98e" stopOpacity="0.58" />
              <stop offset="50%" stopColor="#d89aa0" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f3e1db" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe19e" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#e5a36b" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#e5a36b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="800" fill={`url(#${sunId})`} />

          {/* Softly glowing lanterns on inner pages (wide screens) */}
          {!isHome && (
            <g className="hidden sm:block" opacity="0.72">
              <HangingLantern
                x={84}
                cordLen={44}
                scale={0.86}
                glowId={glowId}
                reduced={prefersReduced}
                delay="0s"
              />
              <HangingLantern
                x={1116}
                cordLen={62}
                scale={0.78}
                glowId={glowId}
                reduced={prefersReduced}
                delay="-2.5s"
              />
            </g>
          )}

          {/* Subtle distant mosque silhouette on inner pages */}
          {!isHome && (
            <g opacity="0.14" transform="translate(0, 620)">
              <path
                d="M0 180 L0 144 L96 144 Q130 104 164 144 L196 144 L196 116 L201 92 L206 116 L206 144 L310 144 L310 180 Z"
                fill="#59354f"
              />
              <path
                d="M910 180 L910 146 L986 146 L986 116 L991 90 L996 116 L996 146 L1026 146 Q1060 102 1094 146 L1200 146 L1200 180 Z"
                fill="#59354f"
              />
            </g>
          )}

          {/* Warm sunset motes */}
          {LIGHT_PARTICLES.slice(0, 4).map((p, i) => (
            <circle
              key={i}
              cx={p.cx * 12}
              cy={p.cy * 8}
              r={p.r}
              fill="#f2c48c"
              opacity="0.45"
              className={prefersReduced ? undefined : "mote-drift"}
              style={
                prefersReduced
                  ? undefined
                  : { animationDelay: p.delay, animationDuration: p.dur }
              }
            />
          ))}
        </svg>
      )}
    </div>
  );
}
