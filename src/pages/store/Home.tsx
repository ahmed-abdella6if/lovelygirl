import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Loader2, ShieldCheck, ShoppingBag, Sparkles, Truck, Heart as HeartIcon, Leaf, Gift, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { fetchProducts, fetchReviews } from '@/lib/catalog';
import { pick } from '@/lib/format';
import { mediaUrl, supabase } from '@/lib/supabase';
import type { HomeSection, PricedProduct, Review } from '@/lib/types';
import { Seo } from '@/lib/seo';
import BundleShowcase from '@/components/store/BundleShowcase';
import ProductCard from '@/components/store/ProductCard';
import { Flower, HeartShape, ProductCardSkeleton, Reveal, SectionHeading, SocialIcon, Sparkle, SpinSticker, Squiggle, Stars } from '@/components/store/ui';

const ICONS: Record<string, any> = { sparkles: Sparkles, 'shopping-bag': ShoppingBag, truck: Truck, 'shield-check': ShieldCheck, heart: HeartIcon, leaf: Leaf, gift: Gift, star: Star };

function Hero({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const c = s.content || {};
  const title = pick(s, 'title', lang);
  const words = title.split(' ');
  const last = words.pop();
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-16 pt-6 md:grid-cols-2 md:gap-4 md:px-8 md:pb-20 md:pt-10">
        <div className="relative z-10 md:order-1">
          {pick(c, 'eyebrow', lang) && (
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip mb-5 border-ink bg-cream text-brand">
              <Sparkle className="h-3 w-3" /> {pick(c, 'eyebrow', lang)}
            </motion.span>
          )}
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="font-display text-[clamp(2.8rem,8vw,6.2rem)] font-extrabold leading-[0.95] text-ink">
            {words.join(' ')}{' '}
            <span className="relative inline-block text-brand">
              {last}
              <Squiggle className="absolute -bottom-2 start-0 h-4 w-full text-brand md:-bottom-3" />
            </span>
          </motion.h1>
          {pick(s, 'subtitle', lang) && (
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mt-6 max-w-md text-lg leading-8 text-ink-soft">
              {pick(s, 'subtitle', lang)}
            </motion.p>
          )}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 flex flex-wrap gap-3">
            {pick(c, 'cta', lang) && <Link to={c.cta_link || '/shop'} className="btn-primary !px-8 !py-4 !text-base">{pick(c, 'cta', lang)} <ArrowUpRight className="rtl-flip h-5 w-5" /></Link>}
            {pick(c, 'secondary_cta', lang) && <Link to={c.secondary_cta_link || '/shop'} className="btn-ghost !px-7 !py-4 !text-base">{pick(c, 'secondary_cta', lang)}</Link>}
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative mx-auto w-full max-w-sm md:order-2 md:max-w-none">
          <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-ink bg-blush shadow-[var(--shadow-pop)]">
            <picture>
              {c.image_mobile && <source media="(max-width: 767px)" srcSet={mediaUrl(c.image_mobile)} />}
              <img src={mediaUrl(c.image_desktop)} alt={title} className="aspect-[8/9] w-full object-cover md:aspect-square" fetchPriority="high" width={1000} height={1000} />
            </picture>
          </div>
          {pick(c, 'sticker', lang) && <SpinSticker text={pick(c, 'sticker', lang)} className="absolute bottom-0 left-6 z-10 h-24 w-24 translate-y-1/2 border-2 border-ink shadow-[var(--shadow-pop-sm)] md:left-10 md:h-36 md:w-36" />}
          <Sparkle className="absolute -end-2 -top-4 h-12 w-12 animate-float text-brand" />
          <HeartShape className="absolute right-10 -bottom-5 h-10 w-10 animate-float text-brand [animation-delay:1.5s]" />
        </motion.div>
      </div>
    </section>
  );
}

function Categories({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const { categories } = useStore();
  if (!categories.length) return null;
  // 4 (or 8…) categories fill rows of four; otherwise rows of three
  const cols = categories.length % 4 === 0 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <Reveal><SectionHeading title={pick(s, 'title', lang)} subtitle={pick(s, 'subtitle', lang)} /></Reveal>
      <div className={`grid gap-5 sm:grid-cols-2 ${cols}`}>
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.08}>
            <Link to={`/shop/${c.slug}`} className="group relative block overflow-hidden rounded-[2rem] border-2 border-ink transition hover:-translate-y-1 hover:shadow-[var(--shadow-pop)]" style={{ background: c.accent_color || '#FFD3CE' }}>
              {c.image_url && <img src={mediaUrl(c.image_url)} alt={pick(c, 'name', lang)} loading="lazy" className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105" width={800} height={800} />}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full border-2 border-ink bg-cream py-2 pe-2 ps-5">
                <span className="font-display text-xl font-extrabold">{pick(c, 'name', lang)}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-cream transition group-hover:rotate-45"><ArrowUpRight className="rtl-flip h-5 w-5" /></span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function BestSellers({ s }: { s: HomeSection }) {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<PricedProduct[] | null>(null);
  const limit = Number(s.content?.limit || 8);
  const source = s.content?.source || 'best_sellers';
  useEffect(() => {
    fetchProducts().then((all) => {
      let list = all.filter((p) => (source === 'featured' ? p.is_featured : p.is_best_seller));
      if (!list.length) list = [...all].sort((a, b) => b.sales_count - a.sales_count);
      setItems(list.slice(0, limit));
    }).catch(() => setItems([]));
  }, [limit, source]);
  if (items && !items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <Reveal>
        <SectionHeading title={pick(s, 'title', lang)} subtitle={pick(s, 'subtitle', lang)}
          action={<Link to="/shop?sort=popular" className="btn-ghost">{t('common.viewAll')} <ArrowUpRight className="rtl-flip h-4 w-4" /></Link>} />
      </Reveal>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {items ? items.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 0.06}><ProductCard p={p} index={i} /></Reveal>)
          : Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </section>
  );
}

function BrandIntro({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const c = s.content || {};
  const stickers: string[] = (lang === 'ar' ? c.stickers_ar : c.stickers_en) || [];
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <div className="grid items-center gap-10 rounded-[2.5rem] bg-blush p-6 md:grid-cols-2 md:p-14">
        <Reveal className="relative">
          {c.image && <img src={mediaUrl(c.image)} alt="" loading="lazy" className="mx-auto aspect-square w-full max-w-md rounded-[2rem] border-2 border-ink object-cover" width={1000} height={1000} />}
          {stickers.map((st, i) => (
            <span key={i} className={`absolute rounded-full border-2 border-ink px-4 py-2 text-sm font-extrabold shadow-[var(--shadow-pop-sm)] ${['bg-brand text-cream start-0 top-10 -rotate-6', 'bg-cream -end-5 top-16 rotate-6 md:end-0 md:top-1/3', 'bg-peach start-6 -bottom-3 -rotate-3'][i % 3]}`}>
              {st}
            </span>
          ))}
        </Reveal>
        <Reveal delay={0.1}>
          <HeartShape className="mb-4 h-10 w-10 text-brand" />
          <h2 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{pick(s, 'title', lang)}</h2>
          <p className="mt-6 text-lg leading-9 text-ink/80">{pick(c, 'body', lang)}</p>
          {pick(c, 'cta', lang) && <Link to={c.cta_link || '/about'} className="btn-primary mt-8">{pick(c, 'cta', lang)} <ArrowUpRight className="rtl-flip h-4 w-4" /></Link>}
        </Reveal>
      </div>
    </section>
  );
}

function PromoBanner() {
  const { lang } = useI18n();
  const { banners } = useStore();
  const list = banners.filter((b) => b.placement === 'promo');
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 md:px-8">
      {list.map((b) => (
        <Reveal key={b.id}>
          <div className="relative grid overflow-hidden rounded-[2.5rem] border-2 border-ink md:grid-cols-2" style={{ background: b.bg_color || '#DB2429', color: b.text_color || '#FFF9F1' }}>
            <div className="relative z-10 flex flex-col justify-center p-8 md:p-14">
              <Flower className="absolute -start-10 -top-10 h-40 w-40 opacity-15" center="transparent" />
              <h2 className="font-display text-4xl font-extrabold leading-none md:text-6xl">{pick(b, 'title', lang)}</h2>
              {pick(b, 'subtitle', lang) && <p className="mt-4 max-w-md text-lg opacity-90">{pick(b, 'subtitle', lang)}</p>}
              {pick(b, 'cta', lang) && (
                <Link to={b.link || '/shop'} className="btn mt-8 w-fit border-2 border-ink bg-cream text-ink shadow-[var(--shadow-pop-sm)] hover:-translate-y-0.5">
                  {pick(b, 'cta', lang)} <ArrowUpRight className="rtl-flip h-4 w-4" />
                </Link>
              )}
            </div>
            {b.image_desktop && (
              <picture>
                {b.image_mobile && <source media="(max-width: 767px)" srcSet={mediaUrl(b.image_mobile)} />}
                <img src={mediaUrl(b.image_desktop)} alt="" loading="lazy" className="h-full max-h-[480px] w-full object-cover" width={1200} height={800} />
              </picture>
            )}
          </div>
        </Reveal>
      ))}
    </section>
  );
}

function WhyUs({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const items: any[] = s.content?.items || [];
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <Reveal><SectionHeading title={pick(s, 'title', lang)} subtitle={pick(s, 'subtitle', lang)} align="center" /></Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => {
          const Icon = ICONS[it.icon] || Sparkles;
          return (
            <Reveal key={i} delay={i * 0.07}>
              <div className={`h-full rounded-[2rem] border-2 border-ink p-7 transition hover:-translate-y-1 ${['bg-cream', 'bg-brand-soft', 'bg-peach', 'bg-white'][i % 4]}`}>
                <span className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-brand text-cream ${i % 2 ? 'rotate-6' : '-rotate-6'}`}><Icon className="h-6 w-6" /></span>
                <h3 className="font-display text-xl font-extrabold">{pick(it, 'title', lang)}</h3>
                <p className="mt-2 leading-7 text-ink-soft">{pick(it, 'text', lang)}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Reviews({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const [list, setList] = useState<Review[] | null>(null);
  useEffect(() => { fetchReviews(null, { homeOnly: true, limit: Number(s.content?.limit || 6) }).then(setList); }, [s.content?.limit]);
  if (!list || !list.length) return null;
  return (
    <section className="overflow-hidden py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8"><Reveal><SectionHeading title={pick(s, 'title', lang)} subtitle={pick(s, 'subtitle', lang)} /></Reveal></div>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 md:grid-cols-3 md:px-8">
        {list.map((r, i) => (
          <Reveal key={r.id} delay={i * 0.06}>
            <figure className={`h-full rounded-[2rem] border-2 border-ink bg-white p-7 ${i % 3 === 1 ? 'md:translate-y-6' : ''}`}>
              <Stars value={r.rating} />
              <blockquote className="mt-4 text-lg leading-8">“{r.body}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {r.photo_url ? <img src={mediaUrl(r.photo_url)} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" />
                  : <span className="grid h-11 w-11 place-items-center rounded-full bg-brand font-bold text-cream">{r.customer_name[0]}</span>}
                <span className="font-bold">{r.customer_name}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Instagram({ s }: { s: HomeSection }) {
  const { lang } = useI18n();
  const { socials } = useStore();
  const [posts, setPosts] = useState<{ id: string; image_url: string; link: string | null }[]>([]);
  useEffect(() => { supabase.from('instagram_posts').select('id,image_url,link').eq('is_visible', true).order('sort_order').limit(12).then(({ data }) => setPosts(data ?? [])); }, []);
  const ig = socials.find((x) => x.platform === 'instagram');
  if (!posts.length && !ig) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <Reveal>
        <SectionHeading title={pick(s, 'title', lang)} subtitle={ig ? (ig.label || pick(s, 'subtitle', lang)) : pick(s, 'subtitle', lang)}
          action={ig && <a href={ig.url} target="_blank" rel="noopener noreferrer" className="btn-primary"><SocialIcon platform="instagram" /> {ig.label || 'Instagram'}</a>} />
      </Reveal>
      <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {posts.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.04}>
            <a href={p.link || ig?.url || '#'} target="_blank" rel="noopener noreferrer" className={`group relative block overflow-hidden rounded-3xl border-2 border-ink ${i % 2 ? 'md:mt-8' : ''}`}>
              <img src={mediaUrl(p.image_url)} alt="" loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" width={600} height={600} />
              <span className="absolute inset-0 grid place-items-center bg-brand/0 text-cream opacity-0 transition group-hover:bg-brand/50 group-hover:opacity-100"><SocialIcon platform="instagram" className="h-8 w-8" /></span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Newsletter({ s }: { s?: HomeSection }) {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc('subscribe_newsletter', { p_email: email.trim(), p_lang: lang });
    setBusy(false);
    if (error) { toast.error(error.message.includes('INVALID_EMAIL') ? t('err.INVALID_EMAIL') : t('common.error')); return; }
    setDone(true); setEmail('');
  };
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-ink bg-peach px-6 py-14 text-center md:px-16">
          <Sparkle className="absolute start-8 top-8 h-10 w-10 text-brand" />
          <Flower className="absolute -end-10 -bottom-10 h-40 w-40 text-brand-soft" />
          <h2 className="font-display relative text-4xl font-extrabold md:text-5xl">{pick(s, 'title', lang) || t('home.subscribe')}</h2>
          {pick(s, 'subtitle', lang) && <p className="relative mx-auto mt-3 max-w-lg text-lg text-ink-soft">{pick(s, 'subtitle', lang)}</p>}
          {done ? (
            <p className="relative mt-8 text-xl font-extrabold text-brand">{t('home.subscribed')}</p>
          ) : (
            <form onSubmit={submit} className="relative mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full border-2 border-ink bg-cream p-1.5 ps-5">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('home.emailPlaceholder')} aria-label={t('home.emailPlaceholder')} className="min-w-0 flex-1 bg-transparent outline-none" dir="ltr" />
              <button disabled={busy} className="btn-primary !py-2.5">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t('home.subscribe')}</button>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}

const RENDER: Record<string, (s: HomeSection) => React.ReactNode> = {
  hero: (s) => <Hero s={s} />,
  categories: (s) => <Categories s={s} />,
  bundles: (s) => <BundleShowcase s={s} />,
  best_sellers: (s) => <BestSellers s={s} />,
  brand_intro: (s) => <BrandIntro s={s} />,
  promo_banner: () => <PromoBanner />,
  why_us: (s) => <WhyUs s={s} />,
  reviews: (s) => <Reviews s={s} />,
  instagram: (s) => <Instagram s={s} />,
  newsletter: (s) => <Newsletter s={s} />,
};

export default function Home() {
  const { sections, ready } = useStore();
  if (!ready) {
    return (
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:px-8">
        <div className="space-y-4"><div className="skeleton h-24" /><div className="skeleton h-24" /><div className="skeleton h-12 w-1/2" /></div>
        <div className="skeleton aspect-square" />
      </div>
    );
  }
  return (
    <>
      <Seo />
      {sections.filter((s) => s.is_visible && RENDER[s.key]).map((s) => <div key={s.key}>{RENDER[s.key](s)}</div>)}
    </>
  );
}
