import React from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, Eye, Sprout } from 'lucide-react';
import { resolveAssetUrl } from '../services/api';

const WEATHER_BADGE_CLASSES = {
  OPTIMAL_NOW: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  CAUTION_MONITOR: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  DELAY_HARVEST: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
};

const ScanHistoryGrid = ({ scans = [], selectedId, onSelectScan, onDeleteScan }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-white">{t('scanHistory')}</h2>

      {scans.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center text-sm text-white/60">
          {t('noScansYet')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scans.map((scan) => {
            const matchClass = WEATHER_BADGE_CLASSES[scan.weatherMatchStatus] || WEATHER_BADGE_CLASSES.OPTIMAL_NOW;
            const imgSrc = resolveAssetUrl(scan.imageUrl);
            const isSelected = scan.id === selectedId;
            const formattedDate = scan.scannedAt ? String(scan.scannedAt).slice(0, 10) : '';

            return (
              <div
                key={scan.id}
                className={`rounded-xl border p-4 backdrop-blur-xl transition-all ${
                  isSelected
                    ? 'border-emerald-400/70 bg-emerald-950/30'
                    : 'border-white/10 bg-white/5 hover:border-white/25'
                }`}
              >
                <div className="flex items-start gap-3">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={scan.cropName}
                      className="w-14 h-14 rounded-lg object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                      <Sprout className="w-6 h-6 text-emerald-400" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold truncate">{scan.cropName}</p>
                    <p className="text-white/60 text-xs truncate">{t(scan.growthStage)}</p>
                    <p className="text-emerald-300 text-xs font-medium mt-1">
                      {t('readinessScore')}: {scan.readinessScore}%
                    </p>
                  </div>

                  <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full border shrink-0 ${matchClass}`}>
                    {t(scan.weatherMatchStatus)}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-white/50">{formattedDate}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectScan?.(scan)}
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-emerald-600/30 px-2.5 py-1 text-white/85 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t('viewReport')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteScan?.(scan.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 hover:bg-rose-500/30 px-2.5 py-1 text-rose-300 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t('deleteScan')}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ScanHistoryGrid;
