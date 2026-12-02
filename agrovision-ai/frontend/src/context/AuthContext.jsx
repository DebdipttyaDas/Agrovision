import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [farmer, setFarmer] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));

  const syncLanguage = useCallback(
    (lang) => {
      if (lang) {
        i18n.changeLanguage(lang);
        localStorage.setItem('agrovision_lang', lang);
        document.documentElement.lang = lang;
      }
    },
    [i18n]
  );

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    api
      .get('/auth/me')
      .then((res) => {
        if (!active) return;
        setFarmer(res.data);
        if (res.data?.preferredLanguage) {
          syncLanguage(res.data.preferredLanguage);
        }
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('token');
        setFarmer(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [syncLanguage]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setFarmer(res.data.farmer);
    if (res.data.farmer?.preferredLanguage) {
      syncLanguage(res.data.farmer.preferredLanguage);
    }
    return res.data.farmer;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('token', res.data.token);
    setFarmer(res.data.farmer);
    if (res.data.farmer?.preferredLanguage) {
      syncLanguage(res.data.farmer.preferredLanguage);
    }
    return res.data.farmer;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setFarmer(null);
  };

  const updateLanguage = async (language) => {
    syncLanguage(language);
    if (localStorage.getItem('token')) {
      try {
        const res = await api.patch('/auth/language', { language });
        setFarmer(res.data);
      } catch {
        // Keep local language change even if profile sync fails temporarily
      }
    }
  };

  return (
    <AuthContext.Provider value={{ farmer, setFarmer, loading, login, register, logout, updateLanguage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
