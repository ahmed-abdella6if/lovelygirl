import type { Lang } from './types';

/**
 * The storefront language lives in the URL so search engines can index both versions:
 *   English → /shop        Arabic → /ar/shop
 * /admin has a single URL and simply remembers the chosen language.
 */
export const AR_PREFIX = '/ar';
// Only an explicit choice from the language switch is remembered.
const PICK_KEY = 'lgc_lang_pick';
// Paymob always returns to /order/…; this brings an Arabic customer back to the Arabic page.
const PAY_LANG_KEY = 'lgc_pay_lang';

export const readPick = (): Lang | null => {
  try { const v = localStorage.getItem(PICK_KEY); return v === 'ar' || v === 'en' ? v : null; } catch { return null; }
};
export const savePick = (l: Lang) => { try { localStorage.setItem(PICK_KEY, l); } catch { /* ignore */ } };
export const rememberPayLang = (l: Lang) => { try { sessionStorage.setItem(PAY_LANG_KEY, l); } catch { /* ignore */ } };

const isArPath = (p: string) => p === AR_PREFIX || p.startsWith(`${AR_PREFIX}/`);
/** Path without the language prefix. */
export const stripLang = (p: string) => (isArPath(p) ? p.slice(AR_PREFIX.length) || '/' : p);
export const isAdminPath = (p: string) => /^\/admin(\/|$)/.test(stripLang(p));
/** Same page in the given language. `path` may already carry a prefix. */
export const langPath = (path: string, l: Lang) => {
  const p = stripLang(path);
  return l === 'ar' ? (p === '/' ? AR_PREFIX : AR_PREFIX + p) : p;
};

/** Make the address bar match the language, keeping query, hash and router state. */
export function syncUrl(l: Lang) {
  const { pathname, search, hash } = window.location;
  const next = isAdminPath(pathname) ? stripLang(pathname) : langPath(pathname, l);
  if (next !== pathname) window.history.replaceState(window.history.state, '', next + search + hash);
}

/** Decide the language on first load: Arabic URL → remembered choice → English. */
export function initialLang(): Lang {
  const { pathname } = window.location;
  let lang: Lang = readPick() || 'en';
  if (!isAdminPath(pathname)) {
    if (isArPath(pathname)) lang = 'ar';
    else if (!readPick() && pathname.startsWith('/order/')) {
      try { if (sessionStorage.getItem(PAY_LANG_KEY) === 'ar') lang = 'ar'; } catch { /* ignore */ }
    }
  }
  syncUrl(lang);
  return lang;
}
