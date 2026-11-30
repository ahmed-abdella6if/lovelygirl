import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { pick } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { Seo } from '@/lib/seo';
import { Skeleton, Sparkle } from '@/components/store/ui';

export default function Faq() {
  const { t, lang } = useI18n();
  const [list, setList] = useState<any[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { supabase.from('faqs').select('*').eq('is_visible', true).order('sort_order').then(({ data }) => setList(data ?? [])); }, []);
  const jsonLd = list && {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: list.map((f) => ({ '@type': 'Question', name: pick(f, 'question', lang), acceptedAnswer: { '@type': 'Answer', text: pick(f, 'answer', lang) } })),
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Seo title={t('nav.faq')} jsonLd={jsonLd || undefined} />
      <h1 className="font-display mb-10 text-center text-5xl font-extrabold"><Sparkle className="me-2 inline h-8 w-8 text-brand" />{t('faq.title')}</h1>
      {!list ? <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div> : (
        <div className="space-y-3">
          {list.map((f) => (
            <div key={f.id} className="overflow-hidden rounded-3xl border-2 border-ink bg-white">
              <button onClick={() => setOpen(open === f.id ? null : f.id)} aria-expanded={open === f.id} className="flex w-full items-center justify-between gap-4 p-5 text-start font-bold">
                {pick(f, 'question', lang)}
                <motion.span animate={{ rotate: open === f.id ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-cream"><Plus className="h-4 w-4" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === f.id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <p className="px-5 pb-5 leading-8 text-ink/80">{pick(f, 'answer', lang)}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
