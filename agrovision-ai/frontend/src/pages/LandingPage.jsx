import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Camera, CloudSun, Sparkles } from 'lucide-react';
import Aurora from '../components/reactbits/Aurora';
import HeroAgriFieldMotion from '../components/motion/HeroAgriFieldMotion';
import ReadinessRadialGaugeMotion from '../components/motion/ReadinessRadialGaugeMotion';
import WeatherMotionGraphic from '../components/motion/WeatherMotionGraphic';
import CropGrowthTimelineMotion from '../components/motion/CropGrowthTimelineMotion';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import Magnet from '../components/reactbits/Magnet';
import SplitText from '../components/reactbits/SplitText';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { t } = useTranslation();
  const { farmer } = useAuth();
  const navigate = useNavigate();

  const handlePrimaryAction = () => {
    navigate(farmer ? '/dashboard' : '/register');
  };

  return (
    <div className="relative min-h-screen text-white">
      <Aurora />

      <main className="pt-28 pb-20 px-6 md:px-12 max-w-7xl mx-auto">
        <section className="grid md:grid-cols-2 gap-10 items-center min-h-[72vh]">
          <AnimatedContent>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              {t('tagline')}
            </span>
            <SplitText
              text={t('appName')}
              className="text-4xl sm:text-5xl md:text-6xl font-bold mb-5 text-emerald-400 leading-tight"
            />
            <p className="text-base md:text-lg text-white/75 mb-8 max-w-xl leading-relaxed">
              {t('heroSubcopy')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Magnet
                onClick={handlePrimaryAction}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 text-base font-bold shadow-lg shadow-emerald-950/50"
              >
                {t('analyzeCrop')}
              </Magnet>
              {!farmer && (
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-7 py-3.5 text-base font-semibold text-white transition cursor-pointer"
                >
                  {t('login')}
                </button>
              )}
            </div>
          </AnimatedContent>

          <AnimatedContent delay={0.15}>
            <HeroAgriFieldMotion />
          </AnimatedContent>
        </section>

        <section id="how-it-works" className="mt-20">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t('howItWorks')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <AnimatedContent delay={0.05}>
              <SpotlightCard className="h-full">
                <Camera className="w-8 h-8 text-emerald-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{t('step1Title')}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{t('step1Desc')}</p>
              </SpotlightCard>
            </AnimatedContent>

            <AnimatedContent delay={0.12}>
              <SpotlightCard className="h-full">
                <Sparkles className="w-8 h-8 text-amber-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{t('step2Title')}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{t('step2Desc')}</p>
              </SpotlightCard>
            </AnimatedContent>

            <AnimatedContent delay={0.2}>
              <SpotlightCard className="h-full">
                <CloudSun className="w-8 h-8 text-sky-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">{t('step3Title')}</h3>
                <p className="text-sm text-white/70 leading-relaxed">{t('step3Desc')}</p>
              </SpotlightCard>
            </AnimatedContent>
          </div>
        </section>

        <section id="features" className="mt-20">
          <AnimatedContent>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8 backdrop-blur-xl">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                  <ReadinessRadialGaugeMotion readinessScore={91} harvestStatus="READY_TO_HARVEST" />
                  <WeatherMotionGraphic condition="CLEAR" className="w-28 h-28" />
                </div>
                <div className="flex-1 w-full">
                  <CropGrowthTimelineMotion
                    growthStage="Ripening"
                    estimatedDays="2-4 days"
                    optimalSellingWindow="Next 5-7 days"
                  />
                </div>
              </div>
            </div>
          </AnimatedContent>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
