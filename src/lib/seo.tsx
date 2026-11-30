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
  const url = typeof window !== 'undefined' ? window.location.href.split('?')[0] : '';
  return (
    <>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={store} />
      <meta property="og:locale" content={lang === 'ar' ? 'ar_EG' : 'en_US'} />
      {img && <meta property="og:image" content={abs(img)} />}
      <meta name="twitter:card" content={img ? 'summary_large_image' : 'summary'} />
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  );
}
