import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import CountUp from '../reactbits/CountUp';

const ReadinessRadialGaugeMotion = ({ readinessScore = 0, harvestStatus = 'ALMOST_READY' }) => {
  const reduce = useReducedMotion();
  const score = Math.max(0, Math.min(100, Number(readinessScore) || 0));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (score / 100) * circumference;

  const strokeColor =
    harvestStatus === 'READY_TO_HARVEST' || score >= 85
      ? '#10b981'
      : harvestStatus === 'NOT_READY' || score < 50
        ? '#f43f5e'
        : '#f59e0b';

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="8"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduce ? { strokeDashoffset: targetOffset } : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">
          <CountUp endValue={score} duration={900} />%
        </span>
      </div>
    </div>
  );
};

export default ReadinessRadialGaugeMotion;
