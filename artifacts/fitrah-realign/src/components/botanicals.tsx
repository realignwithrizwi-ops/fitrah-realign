import { motion } from 'framer-motion';
import type { FeelingId } from '@/data/replies';

/* Each feeling has its own bloom: petal shape + colour family. */
interface Variety {
  petal: string;
  petalDeep: string;
  center: string;
  petals: number;
  shape: 'round' | 'pointed' | 'tulip' | 'bell' | 'daisy';
}
export const VARIETIES: Record<FeelingId, Variety> = {
  Peaceful: { petal: '#c9d6e8', petalDeep: '#8ea4c4', center: '#e9c27a', petals: 5, shape: 'round' },
  Grateful: { petal: '#f0c27b', petalDeep: '#d9923f', center: '#8a4b2a', petals: 12, shape: 'daisy' },
  Heavy: { petal: '#b98aa6', petalDeep: '#7d4d6c', center: '#f1d9a6', petals: 3, shape: 'tulip' },
  Restless: { petal: '#ec9f86', petalDeep: '#c96447', center: '#f6dc9a', petals: 6, shape: 'pointed' },
  Overwhelmed: { petal: '#e7b4b8', petalDeep: '#b8576a', center: '#f5e1b0', petals: 8, shape: 'round' },
  Disconnected: { petal: '#c7bfe0', petalDeep: '#8476ad', center: '#f3e0a8', petals: 1, shape: 'bell' },
  Unsure: { petal: '#e9dcc0', petalDeep: '#b89b66', center: '#a8455a', petals: 7, shape: 'pointed' },
};

const PETAL_PATHS = {
  round: 'M0 0 C -9 -6 -9 -22 0 -26 C 9 -22 9 -6 0 0 Z',
  pointed: 'M0 0 C -7 -8 -6 -20 0 -28 C 6 -20 7 -8 0 0 Z',
  daisy: 'M0 0 C -3 -8 -3 -20 0 -24 C 3 -20 3 -8 0 0 Z',
};

function Bloom({ v, id }: { v: Variety; id: string }) {
  if (v.shape === 'tulip') {
    return (
      <g>
        <path d="M-14 -4 C -18 -22 -10 -34 -4 -30 L 0 -20 L 4 -30 C 10 -34 18 -22 14 -4 C 8 4 -8 4 -14 -4 Z" fill={`url(#g-${id})`} />
        <path d="M-6 -2 C -8 -18 -2 -30 0 -32 C 2 -30 8 -18 6 -2 Z" fill={v.petalDeep} opacity=".55" />
      </g>
    );
  }
  if (v.shape === 'bell') {
    return (
      <g transform="rotate(18)">
        <path d="M0 -26 C -12 -24 -14 -8 -16 4 C -10 0 -6 6 0 2 C 6 6 10 0 16 4 C 14 -8 12 -24 0 -26 Z" fill={`url(#g-${id})`} />
        <path d="M0 2 L 0 10" stroke={v.center} strokeWidth="2" strokeLinecap="round" />
        <circle cx="0" cy="11" r="2.2" fill={v.center} />
      </g>
    );
  }
  const d = PETAL_PATHS[v.shape];
  return (
    <g>
      {Array.from({ length: v.petals }).map((_, i) => (
        <path key={i} d={d} transform={`rotate(${(360 / v.petals) * i})`} fill={`url(#g-${id})`} stroke={v.petalDeep} strokeOpacity=".25" strokeWidth=".6" />
      ))}
      <circle r={v.shape === 'daisy' ? 6 : 5} fill={v.center} />
      <circle r="2" cx="-1.5" cy="-1.5" fill="#fff8ec" opacity=".45" />
    </g>
  );
}

/** A single plant. `bloomed` = flower, otherwise a closed bud. */
export function Plant({
  feeling,
  bloomed,
  seed = 0,
  size = 96,
  animateBloom = false,
}: {
  feeling: FeelingId;
  bloomed: boolean;
  seed?: number;
  size?: number;
  animateBloom?: boolean;
}) {
  const v = VARIETIES[feeling];
  const id = `${feeling}-${seed}`;
  const lean = ((seed % 7) - 3) * 2.2;
  const leafSide = seed % 2 ? 1 : -1;
  return (
    <svg viewBox="-40 -60 80 120" width={size} height={size * 1.5} aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`g-${id}`} cx="50%" cy="80%" r="80%">
          <stop offset="0%" stopColor={v.petalDeep} />
          <stop offset="70%" stopColor={v.petal} />
        </radialGradient>
      </defs>
      <g transform={`rotate(${lean} 0 60)`}>
        <path d="M0 60 C 2 40 -3 20 0 0" stroke="#6f7d55" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path
          d={`M0 34 C ${12 * leafSide} 30 ${20 * leafSide} 20 ${22 * leafSide} 14 C ${12 * leafSide} 14 ${3 * leafSide} 22 0 34 Z`}
          fill="#8a9a6a"
        />
        <path d={`M0 46 C ${-10 * leafSide} 44 ${-16 * leafSide} 36 ${-17 * leafSide} 30 C ${-8 * leafSide} 31 ${-2 * leafSide} 38 0 46 Z`} fill="#9fae7f" />
        <g className="sway">
          {bloomed ? (
            <motion.g
              initial={animateBloom ? { scale: 0.2, opacity: 0, rotate: -40 } : false}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <Bloom v={v} id={id} />
            </motion.g>
          ) : (
            <g>
              <path d="M0 2 C -9 -4 -8 -18 0 -24 C 8 -18 9 -4 0 2 Z" fill={v.petal} />
              <path d="M0 2 C -4 -6 -3 -16 0 -24 C 2 -16 3 -6 0 2 Z" fill={v.petalDeep} opacity=".6" />
              <path d="M0 4 C -7 2 -9 -6 -8 -10 C -4 -4 -2 -2 0 0 C 2 -2 4 -4 8 -10 C 9 -6 7 2 0 4 Z" fill="#7f8f5e" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

export function Sprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden="true">
      <path d="M4 30 C 40 26 80 22 116 10" stroke="#8a9a6a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {[20, 42, 64, 86].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={27 - i * 4 - 6} rx="7" ry="3" transform={`rotate(-35 ${x} ${27 - i * 4 - 6})`} fill="#9fae7f" />
          <ellipse cx={x + 6} cy={27 - i * 4 + 4} rx="6" ry="2.6" transform={`rotate(25 ${x + 6} ${27 - i * 4 + 4})`} fill="#b5c196" />
        </g>
      ))}
      <circle cx="114" cy="10" r="4" fill="#a8455a" />
    </svg>
  );
}
