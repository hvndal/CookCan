import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';

/** Every locale the app ships in. Strings not yet translated fall back to English. */
export const LOCALES = ['en-US', 'en-GB', 'en-AU', 'en-CA', 'fr-FR', 'fr-CA', 'de', 'it', 'es-ES', 'es-MX', 'pt-BR', 'pt-PT', 'nl', 'sv', 'da', 'nb', 'fi', 'pl', 'cs', 'sk', 'sl', 'hr', 'hu', 'ro', 'el', 'ca', 'ru', 'uk', 'tr', 'ar', 'he', 'ja', 'ko', 'zh-Hans', 'zh-Hant'] as const;
export const RTL = ['ar', 'he'];
const british = { home: { savedCount_one: '{{count}} favourite', savedCount_other: '{{count}} favourites' }, unlock: { b3: 'Save favourites and cook step by step' }, auth: { legal: 'By continuing you agree to our Terms and Privacy Policy. Photos you scan are sent to our AI partner to recognise ingredients.' } };

const device = getLocales()[0];
export const deviceLocale = device?.languageTag ?? 'en-US';
export const usesMetric = device?.measurementSystem !== 'us';

i18n.use(initReactI18next).init({
  lng: deviceLocale,
  fallbackLng: 'en',
  resources: { en: { translation: en }, 'en-GB': { translation: british }, 'en-AU': { translation: british }, 'en-CA': { translation: british } },
  interpolation: { escapeValue: false },
});
export default i18n;
