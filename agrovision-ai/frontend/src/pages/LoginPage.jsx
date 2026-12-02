import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import Aurora from '../components/reactbits/Aurora';
import Magnet from '../components/reactbits/Magnet';
import HeroAgriFieldMotion from '../components/motion/HeroAgriFieldMotion';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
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
          <h2 className="text-3xl font-bold text-emerald-400 mb-2">{t('login')}</h2>
          <p className="text-white/65 text-sm mb-6">{t('loginSubtitle')}</p>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/70 mb-1.5">{t('email')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="farmer@example.com"
              />
            </div>

            <div>
              <label className="block text-sm text-white/70 mb-1.5">{t('password')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="••••••••"
              />
            </div>

            <Magnet
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 text-base font-bold mt-2"
            >
              {submitting ? t('signingIn') : t('login')}
            </Magnet>
          </form>

          <p className="mt-6 text-center text-sm text-white/60">
            {t('noAccount')}{' '}
            <Link to="/register" className="text-emerald-400 hover:underline font-medium">
              {t('register')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
