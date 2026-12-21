import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { miniMarkdown, pick } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { Seo } from '@/lib/seo';
import { EmptyState, Flower, Skeleton, Sparkle } from '@/components/store/ui';
import { Newsletter } from './Home';

export default function ContentPage({ slug: fixed }: { slug?: string }) {
  const params = useParams();
  const slug = fixed || params.slug;
  const { t, lang } = useI18n();
  const [page, setPage] = useState<any>(undefined);
  useEffect(() => {
    setPage(undefined);
    supabase.from('content_pages').select('*').eq('slug', slug!).maybeSingle().then(({ data }) => setPage(data ?? null));
  }, [slug]);
  if (page === undefined) return <div className="mx-auto max-w-3xl space-y-4 px-4 py-10"><Skeleton className="h-16 w-2/3" /><Skeleton className="h-64" /></div>;
  if (!page) return <EmptyState title={t('notFound.title')} action={<Link className="btn-primary" to="/">{t('nav.home')}</Link>} />;
  return (
    <div>
      <Seo title={pick(page, 'title', lang)} description={pick(page, 'meta_description', lang)} />
      <header className="relative mx-4 my-6 overflow-hidden rounded-[2.5rem] border-2 border-ink bg-brand px-6 py-16 text-center text-cream md:mx-8">
        <Flower className="absolute -start-12 -top-12 h-48 w-48 text-cream/10" center="transparent" />
        <Sparkle className="absolute end-12 bottom-10 h-10 w-10 animate-float text-cream/60" />
        <h1 className="font-display relative text-5xl font-extrabold md:text-6xl">{pick(page, 'title', lang)}</h1>
      </header>
      <article className="prose-lgc mx-auto max-w-3xl px-4 py-8 text-lg" dangerouslySetInnerHTML={{ __html: miniMarkdown(pick(page, 'body', lang), lang) }} />
      {slug === 'about' && <Newsletter />}
    </div>
  );
}
