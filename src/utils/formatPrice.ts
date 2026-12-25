import { LOCALES, type Language } from '../i18n/translations';
export const activeLanguage = (): Language => {
  try {
    const saved = localStorage.getItem('technikwelt_lang') || localStorage.getItem('techstore_lang');
    if (saved === 'de' || saved === 'en' || saved === 'fr' || saved === 'es') return saved;
  } catch { /* ignore */ }
  return 'de';
};
export const formatPrice = (price: number, lang?: Language): string =>
  new Intl.NumberFormat(LOCALES[lang || activeLanguage()], { style: 'currency', currency: 'EUR' }).format(price);
export const formatDate = (value: string | Date, lang?: Language): string =>
  new Date(value).toLocaleDateString(LOCALES[lang || activeLanguage()], { day: '2-digit', month: 'long', year: 'numeric' });
