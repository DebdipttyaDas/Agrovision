import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const PARTICLES = [
  { cx: 120, cy: 65, r: 3 },
  { cx: 260, cy: 110, r: 2.5 },
  { cx: 410, cy: 50, r: 3 },
  { cx: 580, cy: 130, r: 2.5 },
  { cx: 740, cy: 75, r: 3.5 },
  { cx: 880, cy: 105, r: 2.5 },
];

const STALKS = [90, 170, 260, 350, 440, 530, 620, 710, 800, 890];

const HeroAgriFieldMotion = () => {
  const reduce = useReducedMotion();

  return (
    <div className="relative w-full h-72 md:h-96 rounded-2xl border border-white/10 bg-gradient-to-b from-emerald-950/60 via-[#07140e] to-emerald-950/80 overflow-hidden shadow-2xl">
      <svg className="w-full h-full" viewBox="0 0 1000 320" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="agriSun" cx="50%" cy="30%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="760" cy="95" r="140" fill="url(#agriSun)" />

        {/* Orbiting AI scan arcs */}
        <motion.path
          d="M 160 110 Q 500 10 840 110"
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="8 10"
          fill="none"
          opacity="0.55"
          animate={reduce ? undefined : { strokeDashoffset: [0, -36] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M 220 155 Q 500 65 780 155"
          stroke="#10b981"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          fill="none"
          opacity="0.45"
          animate={reduce ? undefined : { strokeDashoffset: [0, 28] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
        />

        {/* Rolling horizon */}
        <path d="M 0 250 Q 260 210 520 248 T 1000 240 L 1000 320 L 0 320 Z" fill="#064e3b" opacity="0.5" />
        <path d="M 0 275 Q 320 245 640 272 T 1000 268 L 1000 320 L 0 320 Z" fill="#047857" opacity="0.45" />

        {/* Swaying crop stalks */}
        {STALKS.map((x, i) => (
          <motion.path
            key={x}
            d={`M ${x} 310 Q ${x - 8} 230 ${x + 6} 185`}
            stroke={i % 3 === 0 ? '#f59e0b' : '#10b981'}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            animate={
              reduce
                ? undefined
                : {
                    d: [
                      `M ${x} 310 Q ${x - 8} 230 ${x + 6} 185`,
                      `M ${x} 310 Q ${x + 10} 230 ${x - 6} 187`,
                      `M ${x} 310 Q ${x - 8} 230 ${x + 6} 185`,
                    ],
                  }
            }
            transition={{ duration: 3 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Luminous pollen/telemetry particles */}
        {PARTICLES.map((p, i) => (
          <motion.circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r={p.r}
            fill={i % 2 === 0 ? '#34d399' : '#fbbf24'}
            animate={
              reduce
                ? undefined
                : {
                    cy: [p.cy, p.cy - 18, p.cy],
                    opacity: [0.35, 0.9, 0.35],
                  }
            }
            transition={{ duration: 3.5 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </svg>

      {/* Telemetry pills */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 justify-between items-center pointer-events-none">
        <span className="text-xs font-semibold text-emerald-300 bg-slate-900/80 border border-emerald-500/30 rounded-full px-3 py-1 backdrop-blur-md">
          94% Ready
        </span>
        <span className="text-xs font-semibold text-amber-300 bg-slate-900/80 border border-amber-500/30 rounded-full px-3 py-1 backdrop-blur-md">
          26°C Ideal Window
        </span>
        <span className="text-xs font-semibold text-teal-200 bg-slate-900/80 border border-white/15 rounded-full px-3 py-1 backdrop-blur-md">
          4 Days Left
        </span>
      </div>
    </div>
  );
};

export default HeroAgriFieldMotion;
