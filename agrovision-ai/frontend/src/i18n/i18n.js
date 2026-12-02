import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import resources from './locales';

i18next
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('agrovision_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    ns: ['translation'],
    defaultNS: 'translation',
    supportedLngs: ['en', 'hi', 'bn', 'mr', 'ta', 'te', 'pa'],
  });

export default i18next;
