import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const DROPS = [28, 42, 56, 70];

const WeatherMotionGraphic = ({ condition = 'CLEAR', className = 'w-28 h-28' }) => {
  const reduce = useReducedMotion();
  const tag = String(condition || 'CLEAR').toUpperCase();

  const isRain = tag === 'RAIN' || tag === 'STORM';
  const isStorm = tag === 'STORM';
  const isCloudy = tag === 'CLOUDY' || tag === 'PARTLY_CLOUDY' || isRain;
  const isWindy = tag === 'WINDY';
  const hasSun = tag === 'CLEAR' || tag === 'PARTLY_CLOUDY';

  return (
    <div className={`relative flex items-center justify-center rounded-xl bg-white/5 border border-white/10 p-2 ${className}`}>
      <svg className="w-full h-full" viewBox="0 0 100 100">
        {hasSun && (
          <motion.g
            style={{ transformOrigin: tag === 'PARTLY_CLOUDY' ? '36px 36px' : '50px 48px' }}
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx={tag === 'PARTLY_CLOUDY' ? 36 : 50}
              cy={tag === 'PARTLY_CLOUDY' ? 36 : 48}
              r={tag === 'PARTLY_CLOUDY' ? 14 : 18}
              fill="#f59e0b"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const cx = tag === 'PARTLY_CLOUDY' ? 36 : 50;
              const cy = tag === 'PARTLY_CLOUDY' ? 36 : 48;
              const r1 = tag === 'PARTLY_CLOUDY' ? 18 : 23;
              const r2 = tag === 'PARTLY_CLOUDY' ? 23 : 29;
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={cx + Math.cos(rad) * r1}
                  y1={cy + Math.sin(rad) * r1}
                  x2={cx + Math.cos(rad) * r2}
                  y2={cy + Math.sin(rad) * r2}
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              );
            })}
          </motion.g>
        )}

        {isCloudy && (
          <motion.g
            animate={reduce ? undefined : { x: [-3, 3, -3] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 28 60 H 72 A 11 11 0 0 0 72 38 A 15 15 0 0 0 43 34 A 13 13 0 0 0 28 60 Z"
              fill={isStorm ? '#475569' : isRain ? '#64748b' : '#cbd5e1'}
              opacity="0.92"
            />
          </motion.g>
        )}

        {isRain &&
          DROPS.map((x, idx) => (
            <motion.line
              key={x}
              x1={x}
              y1="64"
              x2={x - 4}
              y2="76"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinecap="round"
              animate={reduce ? undefined : { y1: [62, 74], y2: [72, 86], opacity: [0.9, 0.1] }}
              transition={{ duration: 0.9, delay: idx * 0.2, repeat: Infinity, ease: 'linear' }}
            />
          ))}

        {isStorm && (
          <motion.polygon
            points="52,58 44,72 51,72 47,85 59,68 52,68"
            fill="#facc15"
            animate={reduce ? undefined : { opacity: [0.2, 1, 0.1, 0.9, 0.2] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
        )}

        {isWindy && (
          <g>
            {[38, 52, 66].map((y, idx) => (
              <motion.path
                key={y}
                d={`M 16 ${y} Q 45 ${y - 8} 82 ${y}`}
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="18 10"
                animate={reduce ? undefined : { strokeDashoffset: [0, -56] }}
                transition={{ duration: 1.8 + idx * 0.3, repeat: Infinity, ease: 'linear' }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};

export default WeatherMotionGraphic;
