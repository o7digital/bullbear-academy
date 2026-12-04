import english from './en.json';
import russian from './ru.json';
import chinese from './zh.json';
import german from './de.json';
import italian from './it.json';
import french from './fr.json';
import portuguese from './pt.json';
import courses from '../data/courses.json';
import { records, overrideCopy, localized, courseContent } from '../data/content';
import { locales, type Locale } from './locales';
export { locales, languageNames, languageTags, type Locale } from './locales';

const dictionaries: Record<Exclude<Locale, 'es'>, Record<string, string>> = { en: english, ru: russian, zh: chinese, de: german, it: italian, fr: french, pt: portuguese };
export const getLocale = (pathname: string): Locale =>
  locales.find(locale => locale !== 'es' && new RegExp(`^/${locale}(?:/|$)`).test(pathname)) ?? 'es';
export const translator = (locale: Locale) => (text: string): string =>
  overrideCopy(text, locale) ?? (locale === 'es' ? text : dictionaries[locale][text] ?? text);

const pageRoutes: Record<string, string> = {
  '/': '/en/',
  '/nosotros/': '/en/about/',
  '/noticias/': '/en/news/',
  '/aviso-de-privacidad/': '/en/privacy/',
  '/trading-club/': '/en/trading-club/',
  '/videos/': '/en/videos/',
  '/aprende-lo-fundamental-del-trading/': '/en/webinars/',
  '/guerra-de-traders/': '/en/guerra-de-traders/',
  '/proximos-eventos/': '/en/events/',
  '/tienda/': '/en/courses/',
  '/contacto/': '/en/contact/',
  '/preguntas-frecuentes-faq/': '/en/faq/',
};
const courseSlugs: Record<string, string> = {
  'curso-de-criptomonedas-10-hrs': 'cryptocurrency-course-10-hours',
  'curso-de-criptomonedas': 'cryptocurrency-course-25-hours',
  'forex-para-todos': 'forex-for-everyone',
  'desencriptando-forex': 'decoding-forex',
  'elliott-wave-and-harmonic-patterns': 'elliott-wave-and-harmonic-patterns',
  'finanzas-para-no-financieros': 'finance-for-non-financial-professionals',
  'finanzas-personales': 'personal-finance',
  'portafolios-de-inversion': 'investment-portfolios',
  'trading-con-forex': 'forex-trading',
  'trading-con-futuros': 'futures-trading',
  'trading-options': 'options-trading',
  'value-investing': 'value-investing',
};
export const routes: Record<string, string> = {
  ...pageRoutes,
  ...Object.fromEntries(courses.map(course => [course.url, `/en/courses/${courseSlugs[course.slug]}/`])),
};
const spanishRoutes = Object.fromEntries(Object.entries(routes).map(([es, en]) => [en, es]));

export function localizePath(pathname: string, locale: Locale): string {
  const [, rawPath, suffix = ''] = pathname.match(/^([^?#]*)(.*)$/)!;
  const path = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
  const sourceLocale = getLocale(path);
  const englishPath = sourceLocale === 'es' ? path : `/en${path.slice(sourceLocale.length + 1)}`;
  const dynamicNews = englishPath.match(/^\/en\/news\/([^/]+)\/$/);
  if(dynamicNews)return (locale==='es'?`/noticias/${dynamicNews[1]}/`:`/${locale}/news/${dynamicNews[1]}/`)+suffix;
  if(path.startsWith('/noticias/')&&path!=='/noticias/')return (locale==='es'?path:`/${locale}/news/${path.split('/')[2]}/`)+suffix;
  const dynamicCourse = englishPath.match(/^\/en\/courses\/([^/]+)\/$/);
  const spanish = spanishRoutes[englishPath] ?? (dynamicCourse ? `/tienda/producto/${dynamicCourse[1]}/` : path);
  const fallback = spanish.startsWith('/tienda/producto/') ? `/en/courses/${spanish.split('/')[3]}/` : path;
  const result = locale === 'es' ? spanish : (routes[spanish] ?? fallback).replace(/^\/en\//, `/${locale}/`);
  return result + suffix;
}

export function getCourses(locale: Locale) {
  const t = translator(locale);
  const managed = records.filter(row => row.kind === 'course');
  const catalog = managed.length ? managed.map(row => ({...localized(row, locale), category:row.category, slug:row.id, official:row.url, url:`/tienda/producto/${row.id}/`})) : courses.map(course=>({...courseContent(course.slug,locale),...course}));
  return catalog.map(course => ({
    ...course,
    title: t(course.title),
    duration: t(course.duration),
    url: localizePath(course.url, locale),
  }));
}
