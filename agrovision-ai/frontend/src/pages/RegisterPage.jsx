import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import Aurora from '../components/reactbits/Aurora';
import Magnet from '../components/reactbits/Magnet';
import HeroAgriFieldMotion from '../components/motion/HeroAgriFieldMotion';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    farmLocation: '',
    preferredLanguage: i18n.language || 'en',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen text-white pt-24 pb-12 px-6 md:px-12 flex items-center">
      <Aurora />

      <div className="max-w-5xl mx-auto w-full grid md:grid-cols-2 gap-10 items-center">
        <div className="hidden md:block">
          <HeroAgriFieldMotion />
        </div>

        <div className="w-full rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl shadow-2xl">
          <h2 className="text-3xl font-bold text-emerald-400 mb-2">{t('register')}</h2>
          <p className="text-white/65 text-sm mb-6">{t('registerSubtitle')}</p>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/70 mb-1">{t('fullName')}</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={handleChange('fullName')}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder={t('fullName')}
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">{t('email')}</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={handleChange('email')}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="farmer@example.com"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">{t('password')}</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={handleChange('password')}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">{t('farmLocation')}</label>
              <input
                type="text"
                value={form.farmLocation}
                onChange={handleChange('farmLocation')}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="Nagpur, Maharashtra"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1">{t('preferredLanguage')}</label>
              <select
                value={form.preferredLanguage}
                onChange={handleChange('preferredLanguage')}
                className="w-full rounded-lg border border-white/15 bg-slate-900/80 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              >
                <option value="en">{t('english')}</option>
                <option value="hi">{t('hindi')}</option>
                <option value="bn">{t('bengali')}</option>
                <option value="mr">{t('marathi')}</option>
                <option value="ta">{t('tamil')}</option>
                <option value="te">{t('telugu')}</option>
                <option value="pa">{t('punjabi')}</option>
              </select>
            </div>

            <Magnet
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-base font-bold mt-2"
            >
              {submitting ? t('creatingAccount') : t('register')}
            </Magnet>
          </form>

          <p className="mt-6 text-center text-sm text-white/60">
            {t('haveAccount')}{' '}
            <Link to="/login" className="text-emerald-400 hover:underline font-medium">
              {t('login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
