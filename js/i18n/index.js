import en from './en.js';
import de from './de.js';
import fr from './fr.js';
import es from './es.js';
import fi from './fi.js';
import fa from './fa.js';

export const DEFAULT_LANG = 'en';
// locale is for Open Graph; name is what the language menu shows.
export const LANGS = {
  en: { dict: en, locale: 'en_US', name: 'English' },
  de: { dict: de, locale: 'de_DE', name: 'Deutsch' },
  fr: { dict: fr, locale: 'fr_FR', name: 'Français' },
  es: { dict: es, locale: 'es_ES', name: 'Español' },
  fi: { dict: fi, locale: 'fi_FI', name: 'Suomi' },
  fa: { dict: fa, locale: 'fa_IR', name: 'فارسی' },
};
