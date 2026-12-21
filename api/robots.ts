import type { VercelRequest, VercelResponse } from '@vercel/node';
import { siteUrl } from './_lib/server.js';

/** GET /robots.txt — generated so the sitemap line always has the full address of the current domain. */
export default function handler(req: VercelRequest, res: VercelResponse) {
  const blocked = ['/admin', '/checkout', '/cart', '/order/', '/wishlist'];
  const lines = ['User-agent: *', 'Allow: /', ...blocked.flatMap((p) => [`Disallow: ${p}`, `Disallow: /ar${p}`]), 'Disallow: /api/', '', `Sitemap: ${siteUrl(req)}/sitemap.xml`, ''];
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600');
  res.status(200).send(lines.join('\n'));
}
