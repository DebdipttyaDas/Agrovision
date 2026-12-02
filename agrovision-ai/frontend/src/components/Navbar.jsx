import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, LogOut, Menu, User, X } from 'lucide-react';
import LanguageSwitcher from './reactbits/LanguageSwitcher';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { t } = useTranslation();
  const { farmer, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 backdrop-blur-xl bg-[#07140e]/80 px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 text-white hover:opacity-90 transition">
          <span className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
            <Leaf className="w-5 h-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">{t('appName')}</span>
        </Link>

        {location.pathname === '/' && (
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#features" className="text-white/70 hover:text-white transition-colors">
              {t('features')}
            </a>
            <a href="#how-it-works" className="text-white/70 hover:text-white transition-colors">
              {t('howItWorks')}
            </a>
          </div>
        )}

        <div className="flex items-center gap-3">
          <LanguageSwitcher />

          <div className="hidden md:flex items-center gap-2">
            {farmer ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-3.5 py-1.5 text-sm font-medium text-emerald-300 hover:bg-emerald-600/30 transition"
                >
                  {t('dashboard')}
                </Link>
                <span className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-white/75 bg-white/5 rounded-lg border border-white/10">
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  {farmer.fullName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-sm text-white/80 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-200 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  {t('logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-500 transition"
                >
                  {t('register')}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden rounded-lg p-2 text-white/80 hover:bg-white/10 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-2 max-w-7xl mx-auto">
          {farmer ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-emerald-600/20 px-3 py-2 text-sm text-emerald-300 font-medium"
              >
                {t('dashboard')} ({farmer.fullName})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-white/5 px-3 py-2 text-left text-sm text-rose-300 cursor-pointer"
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-white/5 px-3 py-2 text-sm text-white"
              >
                {t('login')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white font-semibold"
              >
                {t('register')}
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
