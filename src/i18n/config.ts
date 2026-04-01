import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import zhCN from '../locales/zh-CN/translation.json';
import enUS from '../locales/en-US/translation.json';
import zhTW from '../locales/zh-TW/translation.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      'zh-CN': {
        translation: zhCN,
      },
      'en-US': {
        translation: enUS,
      },
      'zh-TW': {
        translation: zhTW,
      },
      // support both zh-CN and zh
      'zh': {
        translation: zhCN,
      },
      // support both en-US and en
      'en': {
        translation: enUS,
      }
    },
    fallbackLng: 'zh-CN',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
  });

export default i18n;
