import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';
import da from './locales/da.json';
import de from './locales/de.json';
import es from './locales/es.json';
import es_MX from './locales/es-MX.json';
import fr from './locales/fr.json';
import fr_CA from './locales/fr-CA.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import nb from './locales/nb.json';
import nl from './locales/nl.json';
import pt from './locales/pt.json';
import pt_PT from './locales/pt-PT.json';
import sv from './locales/sv.json';

/**
 * English, French, Spanish and Portuguese with their regional forms, German, and the high-spending markets that shop in
 * their own language: Japan, South Korea, the Netherlands, Sweden, Denmark and Norway. Region files hold only what differs.
 */
export const LOCALES = ['en-US', 'en-GB', 'en-AU', 'en-CA', 'fr-FR', 'fr-CA', 'de', 'es-ES', 'es-MX', 'pt-BR', 'pt-PT', 'nl', 'sv', 'da', 'nb', 'ja', 'ko'] as const;

// American English is the base. Canada keeps -ize and writes favourite; Britain and Australia write -ise; the shop is a grocery store in Canada and the US.
const favourite = { home: { savedCount_one: '{{count}} favourite', savedCount_other: '{{count}} favourites' }, unlock: { b3: 'Save favourites and cook step by step' } };
const british = {
  ...favourite,
  auth: { legal: en.auth.legal.replace('recognize', 'recognise') },
  list: { clear: 'Clear ticked items' },
  fix: { typeLead: 'What have you', typePoster: 'got in?' },
  results: { shortNote: 'Worth a quick trip to the shops' },
};
const us = { ...en, list: { ...en.list, title: 'Grocery list' }, recipe: { ...en.recipe, addMissing: 'Add to grocery list', onList: 'On your grocery list' } };
const canadian = { ...favourite, list: { title: 'Grocery list' }, recipe: { addMissing: 'Add to grocery list', onList: 'On your grocery list' } };
const australian = { ...british, onb: { usualLead: 'A regular' } };

const device = getLocales()[0];
export const deviceLocale = device?.languageTag ?? 'en-US';
export const usesMetric = device?.measurementSystem !== 'us';

const tr = (translation: object) => ({ translation });
// eslint-disable-next-line import/no-named-as-default-member -- i18next's named `use` is unbound; the default instance is required
i18n.use(initReactI18next).init({
  lng: deviceLocale,
  fallbackLng: (code?: string) => {
    const c = code ?? 'en';
    // Latin American Spanish reads closer to the Mexican wording; Norwegian tags vary by device; other Englishes follow Britain.
    if (/^es-(?!ES)/.test(c)) return ['es-MX', 'es', 'en'];
    if (/^(no|nn)/.test(c)) return ['nb', 'en'];
    if (/^en-(?!US|CA|AU|GB)/.test(c)) return [/^en-NZ/.test(c) ? 'en-AU' : 'en-GB', 'en'];
    if (/^pt-(?!BR)/.test(c)) return ['pt-PT', 'pt', 'en'];
    return ['en'];
  },
  resources: {
    en: tr(en), 'en-US': tr(us), 'en-GB': tr(british), 'en-AU': tr(australian), 'en-CA': tr(canadian), fr: tr(fr), 'fr-CA': tr(fr_CA), de: tr(de), es: tr(es), 'es-MX': tr(es_MX),
    pt: tr(pt), 'pt-PT': tr(pt_PT), nl: tr(nl), sv: tr(sv), da: tr(da), nb: tr(nb), ja: tr(ja), ko: tr(ko),
  },
  interpolation: { escapeValue: false },
});

export default i18n;
