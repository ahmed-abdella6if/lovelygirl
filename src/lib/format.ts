import type { Lang } from './types';
import { langPath } from './langUrl';

export function money(n: number | null | undefined, lang: Lang) {
  const v = Number(n ?? 0);
  const num = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: v % 1 === 0 ? 0 : 2,
    minimumFractionDigits: v % 1 === 0 ? 0 : 2,
  }).format(v);
  return lang === 'ar' ? `${num} ج.م` : `EGP ${num}`;
}

export function num(n: number, lang: Lang) {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(n);
}

export function date(d: string | Date, lang: Lang, withTime = false) {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(d));
}

export function pct(original: number, current: number) {
  if (!original || current >= original) return 0;
  return Math.round(((original - current) / original) * 100);
}

/** Pick the localized field: pick(obj, 'name', lang) → obj.name_ar || obj.name_en */
export function pick<T extends Record<string, any>>(obj: T | null | undefined, field: string, lang: Lang): string {
  if (!obj) return '';
  const other = lang === 'ar' ? 'en' : 'ar';
  return (obj[`${field}_${lang}`] ?? obj[`${field}_${other}`] ?? '') as string;
}

export function waLink(number: string, text?: string) {
  const n = (number || '').replace(/\D/g, '').replace(/^0(?=1)/, '20');
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

export function lines(s?: string | null) {
  return (s || '').split('\n').map((x) => x.trim()).filter(Boolean);
}

/** Tiny, safe markdown subset → HTML (headings, bold, italics, lists, links, paragraphs). Escapes everything first. */
export function miniMarkdown(src: string, lang: Lang = 'en') {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inline = (t: string) =>
    esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[(.+?)\]\(((?:https?:\/\/|\/|mailto:|tel:)[^\s)]+)\)/g, (_m, text, href) => `<a href="${/^\/(?!\/)/.test(href) ? langPath(href, lang) : href}" rel="noopener">${text}</a>`);
  const out: string[] = [];
  let list: string[] = [];
  let tag: 'ul' | 'ol' = 'ul';
  const flush = () => { if (list.length) { out.push(`<${tag}>${list.join('')}</${tag}>`); list = []; } };
  const item = (t: 'ul' | 'ol', text: string) => {
    if (list.length && tag !== t) flush();
    tag = t;
    list.push(`<li>${inline(text)}</li>`);
  };
  for (const raw of (src || '').split(/\n/)) {
    const l = raw.trim();
    if (!l) { flush(); continue; }
    if (l.startsWith('- ')) { item('ul', l.slice(2)); continue; }
    const n = /^\d+[.)]\s+(.*)$/.exec(l);
    if (n) { item('ol', n[1]); continue; }
    flush();
    if (l.startsWith('### ')) out.push(`<h3>${inline(l.slice(4))}</h3>`);
    else if (l.startsWith('## ')) out.push(`<h2>${inline(l.slice(3))}</h2>`);
    else out.push(`<p>${inline(l)}</p>`);
  }
  flush();
  return out.join('');
}
