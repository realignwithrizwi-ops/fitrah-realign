import { motion } from "framer-motion";
import type { PlantStage } from "@/lib/journeyStore";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PETALS = ["#e7907a", "#d9a441", "#c97b9a", "#e5b37c", "#b97fb0", "#ef9f8c"];
const LEAVES = ["#5f8a6b", "#6f9a5c", "#4f7d73", "#7e9b62"];

export function Plant({
  id,
  stage,
  size = 120,
  animateKey,
  sway = true,
}: {
  id: string;
  stage: PlantStage;
  size?: number;
  animateKey?: string | number;
  sway?: boolean;
}) {
  const h = hash(id);
  const petal = PETALS[h % PETALS.length];
  const leaf = LEAVES[(h >> 3) % LEAVES.length];
  const lean = ((h >> 6) % 14) - 7;
  const leafPairs = 1 + ((h >> 9) % 2);
  const petalCount = 5 + ((h >> 11) % 3);
  const stemTop = stage === 1 ? 70 : stage === 2 ? 58 : 46;
  const tipX = 60 + lean;

  return (
    <svg viewBox="0 0 120 140" width={size} height={size * (140 / 120)} aria-hidden>
      <ellipse cx="60" cy="128" rx="30" ry="6" fill="#b9805f" opacity=".22" />
      <path d="M40 120 h40 l-5 14 h-30z" fill="#c98a68" />
      <path d="M38 116 h44 v6 h-44z" fill="#b5735a" />
      <g className={sway ? "sway" : undefined}>
        <motion.path
          key={`stem-${animateKey}`}
          d={`M60 117 C ${60 + lean * 0.2} 100, ${tipX - lean * 0.6} 80, ${tipX} ${stemTop}`}
          stroke={leaf}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0.4 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
        {Array.from({ length: leafPairs }).map((_, i) => {
          const y = 106 - i * 14;
          const x = 60 + lean * (0.15 + i * 0.2);
          return (
            <g key={i}>
              <path d={`M${x} ${y} q -16 -4 -20 -14 q 14 0 20 14z`} fill={leaf} opacity=".9" />
              <path d={`M${x} ${y - 4} q 16 -4 20 -14 q -14 0 -20 14z`} fill={leaf} opacity=".75" />
            </g>
          );
        })}
        <motion.g
          key={`head-${stage}-${animateKey}`}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${tipX}px ${stemTop}px` }}
        >
          {stage === 1 && (
            <>
              <path d={`M${tipX} ${stemTop - 16} q 9 8 0 16 q -9 -8 0 -16z`} fill={petal} />
              <path d={`M${tipX} ${stemTop} q -7 -4 -6 -10 q 4 4 6 10z M${tipX} ${stemTop} q 7 -4 6 -10 q -4 4 -6 10z`} fill={leaf} />
            </>
          )}
          {stage === 2 && (
            <>
              <path d={`M${tipX} ${stemTop - 20} q 6 10 0 20 q -6 -10 0 -20z`} fill={petal} />
              <path d={`M${tipX} ${stemTop} q -14 -6 -12 -18 q 8 6 12 18z`} fill={petal} opacity=".8" />
              <path d={`M${tipX} ${stemTop} q 14 -6 12 -18 q -8 6 -12 18z`} fill={petal} opacity=".8" />
              <circle cx={tipX + 12} cy={stemTop - 22} r="1.8" fill="#8fb8c4" />
              <circle cx={tipX - 13} cy={stemTop - 14} r="1.4" fill="#8fb8c4" />
            </>
          )}
          {stage === 3 && (
            <>
              {Array.from({ length: petalCount }).map((_, i) => (
                <ellipse
                  key={i}
                  cx={tipX}
                  cy={stemTop - 10}
                  rx="5.5"
                  ry="11"
                  fill={petal}
                  opacity=".92"
                  transform={`rotate(${(360 / petalCount) * i} ${tipX} ${stemTop})`}
                />
              ))}
              <circle cx={tipX} cy={stemTop} r="5" fill="#f2cf73" />
              <circle cx={tipX} cy={stemTop} r="2" fill="#b5735a" />
            </>
          )}
        </motion.g>
      </g>
    </svg>
  );
}
