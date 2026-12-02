import React from 'react';
import { useTranslation } from 'react-i18next';
import CropGrowthTimelineMotion from './motion/CropGrowthTimelineMotion';
import ReadinessRadialGaugeMotion from './motion/ReadinessRadialGaugeMotion';
import WeatherMotionGraphic from './motion/WeatherMotionGraphic';
import SpotlightCard from './reactbits/SpotlightCard';
import { resolveAssetUrl } from '../services/api';

const HARVEST_BADGES = {
  READY_TO_HARVEST: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  ALMOST_READY: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  NOT_READY: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  OVERRIPE: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
};

const WEATHER_BADGES = {
  OPTIMAL_NOW: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  CAUTION_MONITOR: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  DELAY_HARVEST: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

const AnalysisResultCard = ({ analysis }) => {
  const { t } = useTranslation();

  if (!analysis) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl mb-8 text-center">
        <h2 className="text-lg font-bold text-white mb-2">{t('analysisResult')}</h2>
        <p className="text-white/60 text-sm">{t('noAnalysisYet')}</p>
      </div>
    );
  }

  const harvestBadgeClass = HARVEST_BADGES[analysis.harvestStatus] || HARVEST_BADGES.ALMOST_READY;
  const weatherBadgeClass = WEATHER_BADGES[analysis.weatherMatchStatus] || WEATHER_BADGES.OPTIMAL_NOW;
  const imageSrc = resolveAssetUrl(analysis.imageUrl);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-bold text-white">{t('analysisResult')}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${harvestBadgeClass}`}>
            {t(analysis.harvestStatus)}
          </span>
          {analysis.confidenceScore != null && (
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-white/10 text-white/80 border border-white/15">
              {t('confidenceScore')}: {analysis.confidenceScore}%
            </span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <SpotlightCard>
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <ReadinessRadialGaugeMotion
                readinessScore={analysis.readinessScore}
                harvestStatus={analysis.harvestStatus}
              />

              <div className="flex-1 space-y-2 text-center sm:text-left">
                <div>
                  <span className="text-xs text-white/55 uppercase tracking-wider">{t('cropName')}</span>
                  <p className="text-2xl font-bold text-emerald-400">{analysis.cropName}</p>
                </div>
                <div>
                  <span className="text-xs text-white/55 uppercase tracking-wider">{t('growthStage')}</span>
                  <p className="text-base font-semibold text-white">{t(analysis.growthStage)}</p>
                </div>
              </div>

              {imageSrc && (
                <img
                  src={imageSrc}
                  alt={analysis.cropName}
                  className="w-24 h-24 rounded-xl object-cover border border-white/15 shrink-0"
                />
              )}
            </div>
          </SpotlightCard>

          <CropGrowthTimelineMotion
            growthStage={analysis.growthStage}
            estimatedDays={analysis.estimatedDaysToHarvest}
            optimalSellingWindow={analysis.optimalSellingWindow}
          />
        </div>

        <div className="space-y-4">
          <SpotlightCard>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-white/80 text-sm font-semibold">{t('liveWeatherMatch')}</h3>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${weatherBadgeClass}`}>
                {t(analysis.weatherMatchStatus)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <WeatherMotionGraphic
                condition={analysis.liveWeather?.conditionTag || 'CLEAR'}
                className="w-24 h-24 shrink-0"
              />
              <div className="space-y-1.5 text-sm">
                <p className="text-white font-medium">
                  {analysis.liveWeather?.location || 'Farm'} • {analysis.liveWeather?.tempCelsius ?? 26}°C •{' '}
                  {analysis.liveWeather?.humidityPercent ?? 60}%
                </p>
                <p className="text-white/65 text-xs">{analysis.liveWeather?.weatherSummary}</p>
                <p className="text-white/80 text-sm pt-1">
                  <span className="text-white/55">{t('weatherMatchReason')}: </span>
                  {analysis.weatherMatchReason}
                </p>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <h3 className="text-white/80 text-sm font-semibold mb-3">{t('weatherConditions')}</h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-white/55 text-xs block">{t('temperature')}</span>
                <p className="text-emerald-300 font-semibold">{analysis.idealTempRange}</p>
              </div>
              <div>
                <span className="text-white/55 text-xs block">{t('humidity')}</span>
                <p className="text-emerald-300 font-semibold">{analysis.idealHumidityRange}</p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-sm text-white/75">
              <p>
                <span className="text-white/50">{t('bestHarvestTime')}: </span>
                {analysis.harvestTimeOfDay}
              </p>
              <p>
                <span className="text-white/50">{t('weatherAdvice')}: </span>
                {analysis.weatherAdvice}
              </p>
              <p>
                <span className="text-white/50">{t('storageTips')}: </span>
                {analysis.sellingAndStorageTips}
              </p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResultCard;
