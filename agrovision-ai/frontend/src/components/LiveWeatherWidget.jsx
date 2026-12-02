import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Search, Wind, Droplets } from 'lucide-react';
import WeatherMotionGraphic from './motion/WeatherMotionGraphic';
import Counter from './reactbits/CountUp';

const LiveWeatherWidget = ({ weatherData, loading, onFetchWeather }) => {
  const { t } = useTranslation();
  const [cityQuery, setCityQuery] = useState('');
  const [gpsError, setGpsError] = useState('');

  const handleCitySearch = (e) => {
    e.preventDefault();
    if (!cityQuery.trim() || !onFetchWeather) return;
    setGpsError('');
    onFetchWeather({ location: cityQuery.trim() });
  };

  const handleUseGPS = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onFetchWeather?.({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        setGpsError('Unable to access GPS location');
      }
    );
  };

  const temp = weatherData?.tempCelsius ?? 26;
  const humidity = weatherData?.humidityPercent ?? 60;
  const wind = weatherData?.windSpeedKmh;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-lg font-bold text-white">{t('liveWeather')}</h2>
        {weatherData?.location && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-full px-3 py-1">
            <MapPin className="w-3.5 h-3.5" />
            {weatherData.location}
          </span>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <WeatherMotionGraphic condition={weatherData?.conditionTag || 'CLEAR'} className="w-28 h-28 shrink-0" />

        <div className="flex-1 w-full space-y-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-4xl font-bold text-emerald-400">
              <Counter endValue={Math.round(temp)} duration={700} />°C
            </span>
            <span className="text-white/80 font-medium">{weatherData?.weatherSummary || 'Clear Sky'}</span>
            {loading && <span className="text-xs text-white/50">...</span>}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-400" />
              {t('humidity')}: {humidity}%
            </span>
            {wind != null && (
              <span className="inline-flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-emerald-300" />
                {wind} km/h
              </span>
            )}
          </div>

          <form onSubmit={handleCitySearch} className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleUseGPS}
              className="inline-flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-3 py-2 font-medium transition cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              {t('useGPS')}
            </button>
            <div className="flex flex-1 min-w-[200px] gap-2">
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={t('citySearch')}
                className="flex-1 text-xs bg-slate-900/70 border border-white/15 text-white rounded-lg px-3 py-2 outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-2 font-medium transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                {t('search')}
              </button>
            </div>
          </form>

          {gpsError && <p className="text-xs text-rose-300">{gpsError}</p>}
        </div>
      </div>
    </div>
  );
};

export default LiveWeatherWidget;
