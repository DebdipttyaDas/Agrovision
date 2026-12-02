import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Ripening', 'Harvest Ready'];

const CropGrowthTimelineMotion = ({ growthStage = 'Ripening', estimatedDays = '', optimalSellingWindow = '' }) => {
  const { t } = useTranslation();
  const reduce = useReducedMotion();

  const normalized = STAGES.findIndex((s) => s.toLowerCase() === String(growthStage).toLowerCase());
  const currentIndex = normalized !== -1 ? normalized : 3;
  const progressRatio = currentIndex / (STAGES.length - 1);

  return (
    <div className="w-full rounded-xl border border-white/10 bg-white/5 p-4 mt-4">
      <div className="relative pt-2 pb-1">
        <svg className="w-full h-14" viewBox="0 0 400 50" preserveAspectRatio="xMidYMid meet">
          <line x1="30" y1="20" x2="370" y2="20" stroke="rgba(255,255,255,0.15)" strokeWidth="3" strokeLinecap="round" />
          <motion.line
            x1="30"
            y1="20"
            x2={30 + 340 * progressRatio}
            y2="20"
            stroke="#10b981"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={reduce ? undefined : { x2: 30 }}
            animate={{ x2: 30 + 340 * progressRatio }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
          {STAGES.map((stage, i) => {
            const cx = 30 + i * 85;
            const active = i <= currentIndex;
            const isCurrent = i === currentIndex;
            return (
              <g key={stage}>
                {isCurrent && (
                  <motion.circle
                    cx={cx}
                    cy="20"
                    r="11"
                    fill="#f59e0b"
                    opacity="0.3"
                    animate={reduce ? undefined : { r: [9, 14, 9], opacity: [0.45, 0.1, 0.45] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
                <circle
                  cx={cx}
                  cy="20"
                  r={isCurrent ? 7 : 5.5}
                  fill={isCurrent ? '#f59e0b' : active ? '#10b981' : '#334155'}
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
        <div className="grid grid-cols-5 gap-1 text-center text-[11px] mt-1">
          {STAGES.map((stage, i) => (
            <span
              key={stage}
              className={
                i === currentIndex
                  ? 'text-amber-300 font-semibold'
                  : i < currentIndex
                    ? 'text-emerald-300'
                    : 'text-white/45'
              }
            >
              {t(stage)}
            </span>
          ))}
        </div>
      </div>

      {(estimatedDays || optimalSellingWindow) && (
        <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2 text-xs">
          {estimatedDays && (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {t('estimatedDays')}: {estimatedDays}
            </span>
          )}
          {optimalSellingWindow && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {t('optimalSellingWindow')}: {optimalSellingWindow}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default CropGrowthTimelineMotion;
