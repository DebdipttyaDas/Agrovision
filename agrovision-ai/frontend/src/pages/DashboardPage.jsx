import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LiveWeatherWidget from '../components/LiveWeatherWidget';
import CropUploader from '../components/CropUploader';
import AnalysisResultCard from '../components/AnalysisResultCard';
import ScanHistoryGrid from '../components/ScanHistoryGrid';
import CountUp from '../components/reactbits/CountUp';
import Aurora from '../components/reactbits/Aurora';
import api from '../services/api';

const DashboardPage = () => {
  const { t } = useTranslation();
  const { farmer } = useAuth();

  const [weatherData, setWeatherData] = useState(null);
  const [weatherQuery, setWeatherQuery] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [scans, setScans] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);

  const fetchWeather = useCallback(async (params = {}) => {
    setWeatherLoading(true);
    setWeatherQuery(params);
    try {
      const res = await api.get('/weather/current', { params });
      setWeatherData(res.data);
    } catch {
      // Keep previous weather if transient failure occurs
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/crops/history');
      const list = Array.isArray(res.data) ? res.data : [];
      setScans(list);
      setSelectedScan((prev) => prev || list[0] || null);
    } catch {
      setScans([]);
    }
  }, []);

  useEffect(() => {
    if (!farmer) return;
    fetchWeather(farmer.farmLocation ? { location: farmer.farmLocation } : {});
    fetchHistory();
  }, [farmer, fetchWeather, fetchHistory]);

  const handleAnalysisComplete = (newScan) => {
    setScans((prev) => [newScan, ...prev]);
    setSelectedScan(newScan);
    if (newScan?.liveWeather?.location) {
      setWeatherData(newScan.liveWeather);
    }
  };

  const handleDeleteScan = async (id) => {
    try {
      await api.delete(`/crops/${id}`);
      setScans((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (selectedScan?.id === id) {
          setSelectedScan(next[0] || null);
        }
        return next;
      });
    } catch {
      // Ignore error
    }
  };

  if (!farmer) return null;

  const readyCount = scans.filter((s) => s.harvestStatus === 'READY_TO_HARVEST').length;
  const upcomingCount = scans.filter(
    (s) => s.harvestStatus === 'ALMOST_READY' || s.harvestStatus === 'NOT_READY'
  ).length;

  const kpis = [
    { label: t('totalScans'), value: scans.length, icon: BarChart3, accent: 'text-sky-400' },
    { label: t('readyToHarvest'), value: readyCount, icon: CheckCircle2, accent: 'text-emerald-400' },
    { label: t('upcomingHarvests'), value: upcomingCount, icon: Calendar, accent: 'text-amber-400' },
  ];

  return (
    <div className="relative min-h-screen text-white">
      <Aurora />

      <main className="pt-24 pb-16 px-6 md:px-12 max-w-7xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              {t('welcomeBack')}, {farmer.fullName}
            </h1>
            <p className="text-white/60 text-sm mt-1">{t('farmerDashboard')}</p>
          </div>
          {farmer.farmLocation && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/80">
              <MapPin className="w-4 h-4 text-emerald-400" />
              {farmer.farmLocation}
            </span>
          )}
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl flex items-center justify-between"
              >
                <div>
                  <span className="text-white/60 text-xs uppercase tracking-wider block">{kpi.label}</span>
                  <span className="text-3xl font-bold text-white mt-1 block">
                    <CountUp endValue={kpi.value} duration={600} />
                  </span>
                </div>
                <Icon className={`w-8 h-8 ${kpi.accent}`} />
              </div>
            );
          })}
        </section>

        <LiveWeatherWidget
          weatherData={weatherData}
          loading={weatherLoading}
          onFetchWeather={fetchWeather}
        />

        <CropUploader weatherQuery={weatherQuery} onAnalysisComplete={handleAnalysisComplete} />

        <AnalysisResultCard analysis={selectedScan} />

        <ScanHistoryGrid
          scans={scans}
          selectedId={selectedScan?.id}
          onSelectScan={setSelectedScan}
          onDeleteScan={handleDeleteScan}
        />
      </main>
    </div>
  );
};

export default DashboardPage;
