import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { pick, waLink } from '@/lib/format';
import { SocialRow } from './StoreLayout';
import { Flower, HeartShape, Marquee, Sparkle } from './ui';

export default function Footer() {
  const { t, lang } = useI18n();
  const { settings } = useStore();
  const f = settings.footer || {};
  const c = settings.contact || {};
  const logo = settings.general?.logo_url;
  const isDefaultLogo = !logo || logo.startsWith('/brand/logo');
  const year = new Date().getFullYear();
  const links: any[] = f.links || [];
  const policies: any[] = f.policy_links || [];

  return (
    <footer className="no-print relative mt-24 overflow-hidden bg-brand text-cream">
      <div className="border-y-2 border-ink bg-cream text-brand">
        <Marquee items={lang === 'ar' ? ['لافلي جيرل', 'بشرة حقيقية', 'لمعة كل يوم', 'من غير ضغط'] : ['lovely girl', 'real skin', 'everyday glow', 'zero pressure']} />
      </div>
      <Flower className="pointer-events-none absolute -end-16 top-24 h-64 w-64 text-cream/10" center="transparent" />
      <Sparkle className="pointer-events-none absolute start-8 bottom-24 h-10 w-10 text-cream/30" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-4">
          <img src={isDefaultLogo ? '/brand/logo-cream.webp' : logo} alt="Lovely Girl" className="h-20 w-auto" loading="lazy" width={133} height={80} />
          <p className="mt-5 max-w-sm leading-7 text-cream/85">{pick(f, 'about', lang)}</p>
          <div className="mt-6"><SocialRow dark /></div>
        </div>
        <div className="md:col-span-2">
          <h3 className="font-display mb-4 text-lg font-extrabold">{t('footer.quick')}</h3>
          <ul className="space-y-2.5 text-cream/85">
            {links.map((l, i) => <li key={i}><Link className="hover:text-cream hover:underline" to={l.url}>{pick(l, 'label', lang)}</Link></li>)}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h3 className="font-display mb-4 text-lg font-extrabold">{t('footer.care')}</h3>
          <ul className="space-y-3 text-cream/85">
            {c.phone && <li><a className="flex items-center gap-2 hover:text-cream" href={`tel:${c.phone}`}><Phone className="h-4 w-4" /><span dir="ltr">{c.phone}</span></a></li>}
            {c.whatsapp && <li><a className="flex items-center gap-2 hover:text-cream" href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer"><HeartShape className="h-4 w-4" />WhatsApp</a></li>}
            {c.email && <li><a className="flex items-center gap-2 hover:text-cream" href={`mailto:${c.email}`}><Mail className="h-4 w-4" />{c.email}</a></li>}
            {pick(c, 'address', lang) && <li className="flex items-center gap-2"><MapPin className="h-4 w-4" />{pick(c, 'address', lang)}</li>}
            {pick(c, 'hours', lang) && <li className="text-sm text-cream/70">{pick(c, 'hours', lang)}</li>}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h3 className="font-display mb-4 text-lg font-extrabold">{t('footer.policies')}</h3>
          <ul className="space-y-2.5 text-cream/85">
            {policies.map((l, i) => <li key={i}><Link className="hover:text-cream hover:underline" to={l.url}>{pick(l, 'label', lang)}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-cream/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-cream/70 md:px-8">
          <span>{(pick(f, 'copyright', lang) || '© Lovely Girl').replace('©', `© ${year}`)}</span>
          <span className="font-display text-base font-extrabold text-cream">{lang === 'ar' ? 'لافلي جيرل ♥' : 'lovely girl ♥'}</span>
        </div>
      </div>
    </footer>
  );
}
