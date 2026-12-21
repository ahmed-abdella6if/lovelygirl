import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db, siteUrl } from './_lib/server.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const base = siteUrl(req);
  const [p, c, pg] = await Promise.all([
    db().from('products').select('slug,updated_at').eq('is_active', true),
    db().from('categories').select('slug,updated_at').eq('is_visible', true),
    db().from('content_pages').select('slug,updated_at'),
  ]);
  const urls: { loc: string; lastmod?: string; pr: string }[] = [
    { loc: '/', pr: '1.0' }, { loc: '/shop', pr: '0.9' }, { loc: '/contact', pr: '0.5' }, { loc: '/faq', pr: '0.5' },
    ...(c.data ?? []).map((x) => ({ loc: `/shop/${x.slug}`, lastmod: x.updated_at, pr: '0.8' })),
    ...(p.data ?? []).map((x) => ({ loc: `/product/${x.slug}`, lastmod: x.updated_at, pr: '0.8' })),
    ...(pg.data ?? []).filter((x) => x.slug !== 'contact').map((x) => ({ loc: x.slug === 'about' ? '/about' : `/pages/${x.slug}`, lastmod: x.updated_at, pr: '0.4' })),
  ];
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // every page exists in English (/shop) and Arabic (/ar/shop); each entry lists both versions
  const en = (loc: string) => esc(base + loc);
  const ar = (loc: string) => esc(`${base}/ar${loc === '/' ? '' : loc}`);
  const alternates = (loc: string) =>
    [['en', en(loc)], ['ar', ar(loc)], ['x-default', en(loc)]].map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls
    .flatMap((u) => [en(u.loc), ar(u.loc)].map((loc) => `  <url><loc>${loc}</loc>${alternates(u.loc)}${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}<priority>${u.pr}</priority></url>`))
    .join('\n')}\n</urlset>\n`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
