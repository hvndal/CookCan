import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';
import fr from './locales/fr.json';
import fr_CA from './locales/fr-CA.json';
import de from './locales/de.json';
import it from './locales/it.json';
import es from './locales/es.json';
import es_MX from './locales/es-MX.json';
import pt from './locales/pt.json';
import pt_PT from './locales/pt-PT.json';
import nl from './locales/nl.json';
import ca from './locales/ca.json';
import sv from './locales/sv.json';
import da from './locales/da.json';
import nb from './locales/nb.json';
import fi from './locales/fi.json';
import hu from './locales/hu.json';
import ro from './locales/ro.json';
import el from './locales/el.json';
import tr from './locales/tr.json';
import pl from './locales/pl.json';
import cs from './locales/cs.json';
import sk from './locales/sk.json';
import sl from './locales/sl.json';
import hr from './locales/hr.json';
import ru from './locales/ru.json';
import uk from './locales/uk.json';
import ar from './locales/ar.json';
import he from './locales/he.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import zh_Hans from './locales/zh-Hans.json';
import zh_Hant from './locales/zh-Hant.json';

/** Every locale the app ships in. Region variants hold only the strings that differ from their base language. */
export const LOCALES = ['en-US', 'en-GB', 'en-AU', 'en-CA', 'fr-FR', 'fr-CA', 'de', 'it', 'es-ES', 'es-MX', 'pt-BR', 'pt-PT', 'nl', 'sv', 'da', 'nb', 'fi', 'pl', 'cs', 'sk', 'sl', 'hr', 'hu', 'ro', 'el', 'ca', 'ru', 'uk', 'tr', 'ar', 'he', 'ja', 'ko', 'zh-Hans', 'zh-Hant'] as const;
export const RTL = ['ar', 'he'];
const british = { home: { savedCount_one: '{{count}} favourite', savedCount_other: '{{count}} favourites' }, unlock: { b3: 'Save favourites and cook step by step' }, auth: { legal: 'By continuing you agree to our Terms and Privacy Policy. Photos you scan are sent to our AI partner to recognise ingredients.' } };

const device = getLocales()[0];
export const deviceLocale = device?.languageTag ?? 'en-US';
export const usesMetric = device?.measurementSystem !== 'us';

// eslint-disable-next-line import/no-named-as-default-member -- i18next's named `use` is unbound; the default instance is required
i18n.use(initReactI18next).init({
  lng: deviceLocale,
  // Latin American Spanish reads closer to the Mexican wording; Norwegian and Chinese tags vary by device.
  fallbackLng: { 'es-419': ['es-MX', 'es', 'en'], 'es-US': ['es-MX', 'es', 'en'], no: ['nb', 'en'], nn: ['nb', 'en'], 'zh-CN': ['zh-Hans', 'en'], 'zh-SG': ['zh-Hans', 'en'], 'zh-TW': ['zh-Hant', 'en'], 'zh-HK': ['zh-Hant', 'en'], 'zh-MO': ['zh-Hant', 'en'], zh: ['zh-Hans', 'en'], default: ['en'] },
  resources: { en: { translation: en }, 'en-GB': { translation: british }, 'en-AU': { translation: british }, 'en-CA': { translation: british }, fr: { translation: fr }, 'fr-CA': { translation: fr_CA }, de: { translation: de }, it: { translation: it }, es: { translation: es }, 'es-MX': { translation: es_MX }, pt: { translation: pt }, 'pt-PT': { translation: pt_PT }, nl: { translation: nl }, ca: { translation: ca }, sv: { translation: sv }, da: { translation: da }, nb: { translation: nb }, fi: { translation: fi }, hu: { translation: hu }, ro: { translation: ro }, el: { translation: el }, tr: { translation: tr }, pl: { translation: pl }, cs: { translation: cs }, sk: { translation: sk }, sl: { translation: sl }, hr: { translation: hr }, ru: { translation: ru }, uk: { translation: uk }, ar: { translation: ar }, he: { translation: he }, ja: { translation: ja }, ko: { translation: ko }, 'zh-Hans': { translation: zh_Hans }, 'zh-Hant': { translation: zh_Hant } },
  interpolation: { escapeValue: false },
});

/** Capitals for poster lines: Turkish keeps its dotted İ, Greek capitals drop their accents. */
export function upper(text: string) {
  const lang = i18n.language ?? 'en';
  const out = text.toLocaleUpperCase(lang);
  return lang.startsWith('el') ? out.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') : out;
}
export default i18n;
