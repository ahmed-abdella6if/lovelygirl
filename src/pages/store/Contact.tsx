import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { miniMarkdown, pick, waLink } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { Seo } from '@/lib/seo';
import { SocialRow } from '@/components/store/StoreLayout';
import { HeartShape, Reveal, SocialIcon } from '@/components/store/ui';

export default function Contact() {
  const { t, lang } = useI18n();
  const { settings } = useStore();
  const c = settings.contact || {};
  const [page, setPage] = useState<any>(null);
  useEffect(() => { supabase.from('content_pages').select('*').eq('slug', 'contact').maybeSingle().then(({ data }) => setPage(data)); }, []);
  const cards = [
    c.whatsapp && { icon: <SocialIcon platform="whatsapp" className="h-6 w-6" />, title: 'WhatsApp', value: c.phone || c.whatsapp, href: waLink(c.whatsapp, pick(c, 'whatsapp_message', lang)), cls: 'bg-[#25D366] text-white' },
    c.phone && { icon: <Phone className="h-6 w-6" />, title: t('contact.call'), value: c.phone, href: `tel:${c.phone}`, cls: 'bg-brand text-cream' },
    c.email && { icon: <Mail className="h-6 w-6" />, title: t('contact.email'), value: c.email, href: `mailto:${c.email}`, cls: 'bg-peach' },
    pick(c, 'hours', lang) && { icon: <Clock className="h-6 w-6" />, title: t('contact.hours'), value: pick(c, 'hours', lang), cls: 'bg-brand-soft' },
    pick(c, 'address', lang) && { icon: <MapPin className="h-6 w-6" />, title: t('contact.address'), value: pick(c, 'address', lang), cls: 'bg-cream' },
  ].filter(Boolean) as any[];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:px-8">
      <Seo title={pick(page, 'title', lang) || t('nav.contact')} />
      <div className="mb-10 text-center">
        <HeartShape className="mx-auto mb-4 h-12 w-12 text-brand" />
        <h1 className="font-display text-5xl font-extrabold md:text-6xl">{t('contact.title')}</h1>
        {page && <div className="prose-lgc mx-auto mt-4 max-w-xl text-lg" dangerouslySetInnerHTML={{ __html: miniMarkdown(pick(page, 'body', lang), lang) }} />}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((x, i) => {
          const inner = (
            <div className={`h-full rounded-[2rem] border-2 border-ink p-7 transition hover:-translate-y-1 hover:shadow-[var(--shadow-pop)] ${x.cls}`}>
              <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl border-2 border-current/20">{x.icon}</span>
              <p className="text-sm font-bold uppercase tracking-wider opacity-80">{x.title}</p>
              <p className="mt-1 font-display text-xl font-extrabold" dir={/^[\d+ ]+$/.test(x.value) ? 'ltr' : undefined}>{x.value}</p>
            </div>
          );
          return <Reveal key={i} delay={i * 0.05}>{x.href ? <a href={x.href} target={x.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{inner}</a> : inner}</Reveal>;
        })}
      </div>
      <div className="mt-12 flex justify-center"><SocialRow /></div>
    </div>
  );
}
