import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { langPath } from './langUrl';
import { useStore } from './store';
import { useI18n } from './i18n';
import { pick } from './format';

/** React 19 hoists <title>/<meta>/<link> to <head> automatically. */
export function Seo({ title, description, image, type = 'website', jsonLd, noindex }: {
  title?: string; description?: string; image?: string; type?: string; jsonLd?: object; noindex?: boolean;
}) {
  const { settings } = useStore();
  const { lang } = useI18n();
  const store = pick(settings.general, 'store_name', lang) || 'Lovely Girl';
  const fullTitle = title ? `${title} | ${store}` : pick(settings.seo, 'meta_title', lang) || store;
  const desc = description || pick(settings.seo, 'meta_description', lang);
  const img = image || settings.seo?.og_image || '';
  const abs = (u: string) => (u && u.startsWith('/') ? `${window.location.origin}${u}` : u);
  const { pathname } = useLocation(); // without the /ar prefix (router basename)
  const path = pathname.replace(/(.)\/+$/, '$1');
  const at = (l: 'ar' | 'en') => window.location.origin + langPath(path, l);
  const url = at(lang);
  // index.html ships fallback tags for crawlers that don't run JS; drop them once the real ones exist
  useEffect(() => { document.head.querySelectorAll('[data-fallback]').forEach((el) => el.remove()); }, []);
  return (
    <>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      <link rel="canonical" href={url} />
      {!noindex && <link rel="alternate" hrefLang="en" href={at('en')} />}
      {!noindex && <link rel="alternate" hrefLang="ar" href={at('ar')} />}
      {!noindex && <link rel="alternate" hrefLang="x-default" href={at('en')} />}
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={store} />
      <meta property="og:locale" content={lang === 'ar' ? 'ar_EG' : 'en_US'} />
      <meta property="og:locale:alternate" content={lang === 'ar' ? 'en_US' : 'ar_EG'} />
      {img && <meta property="og:image" content={abs(img)} />}
      <meta name="twitter:card" content={img ? 'summary_large_image' : 'summary'} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  );
}
