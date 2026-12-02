import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const AiLaserScannerMotion = ({ isScanning = false }) => {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);

  const stages = [t('detectingCrop'), t('measuringRipeness'), t('matchingWeather')];

  useEffect(() => {
    if (!isScanning) return undefined;
    const id = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % 3);
    }, 1300);
    return () => clearInterval(id);
  }, [isScanning]);

  if (!isScanning) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl bg-slate-950/55 backdrop-blur-[2px]">
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <pattern id="scanGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#10b981" strokeOpacity="0.22" strokeWidth="0.4" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="100" height="100" fill="url(#scanGrid)" />

        {/* Corner targeting brackets */}
        <path d="M 4 12 L 4 4 L 12 4" fill="none" stroke="#34d399" strokeWidth="1.2" />
        <path d="M 88 4 L 96 4 L 96 12" fill="none" stroke="#34d399" strokeWidth="1.2" />
        <path d="M 4 88 L 4 96 L 12 96" fill="none" stroke="#34d399" strokeWidth="1.2" />
        <path d="M 88 96 L 96 96 L 96 88" fill="none" stroke="#34d399" strokeWidth="1.2" />

        {/* Rotating radar reticle */}
        <motion.circle
          cx="50"
          cy="50"
          r="20"
          fill="none"
          stroke="#10b981"
          strokeWidth="0.7"
          strokeDasharray="4 4"
          style={{ transformOrigin: '50px 50px' }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />

        {/* Laser sweep line */}
        <motion.line
          x1="0"
          x2="100"
          y1="8"
          y2="8"
          stroke="#34d399"
          strokeWidth="1.4"
          animate={reduce ? undefined : { y1: [8, 92, 8], y2: [8, 92, 8] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-400/40 text-emerald-300 text-xs font-medium whitespace-nowrap shadow-lg">
        {stages[stepIdx]}
      </div>
    </div>
  );
};

export default AiLaserScannerMotion;
