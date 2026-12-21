import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, Heart, Loader2, Minus, Plus, Share2, ShieldCheck, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { langPath } from '@/lib/langUrl';
import { useI18n } from '@/lib/i18n';
import { useCart, useWishlist } from '@/lib/cart';
import { useStore } from '@/lib/store';
import { fetchBundleItems, fetchProductBySlug, fetchProducts, fetchReviews } from '@/lib/catalog';
import { lines as toLines, money, pct, pick } from '@/lib/format';
import { mediaUrl, supabase } from '@/lib/supabase';
import type { BundleComponent, PricedProduct, Review } from '@/lib/types';
import { Seo } from '@/lib/seo';
import ProductCard from '@/components/store/ProductCard';
import { EmptyState, HeartShape, Price, Reveal, SectionHeading, Skeleton, Sparkle, Stars } from '@/components/store/ui';

export default function ProductPage() {
  const { slug } = useParams();
  const { t, lang } = useI18n();
  const { add } = useCart();
  const wl = useWishlist();
  const nav = useNavigate();
  const { settings } = useStore();
  const [p, setP] = useState<PricedProduct | null | undefined>(undefined);
  const [img, setImg] = useState(0);
  const [variant, setVariant] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<PricedProduct[]>([]);
  const [added, setAdded] = useState(false);
  const [bundle, setBundle] = useState<BundleComponent[]>([]);

  useEffect(() => {
    setP(undefined); setImg(0); setQty(1); setTab('description'); setBundle([]);
    fetchProductBySlug(slug!).then((x) => {
      setP(x);
      setVariant(x?.variants[0]?.id ?? null);
      if (x) {
        fetchReviews(x.id).then(setReviews);
        if (x.is_bundle) fetchBundleItems(x.id).then(setBundle);
        fetchProducts().then((all) => setRelated(all.filter((o) => o.id !== x.id && o.category_ids.some((c) => x.category_ids.includes(c))).slice(0, 4)));
      }
    }).catch(() => setP(null));
  }, [slug]);

  const v = p?.variants.find((x) => x.id === variant);
  const price = v && p ? Number(p.variantPrices[v.id]?.unit_price ?? v.sale_price ?? v.price) : p?.unit_price ?? 0;
  const original = v && p ? Number(p.variantPrices[v.id]?.original_price ?? v.price) : p?.original_price ?? 0;
  const stock = v ? v.stock : p?.stock ?? 0;
  const low = Number(settings.general?.low_stock_threshold ?? 5);
  const avg = useMemo(() => (reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0), [reviews]);

  if (p === undefined) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-8 md:grid-cols-2 md:px-8">
        <Skeleton className="aspect-[4/5] w-full rounded-[2rem]" />
        <div className="space-y-4"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-32" /><Skeleton className="h-14 w-1/2" /></div>
      </div>
    );
  }
  if (!p) return <EmptyState title={t('product.notFound')} action={<Link to="/shop" className="btn-primary">{t('common.shopNow')}</Link>} />;

  const name = pick(p, 'name', lang);
  const doAdd = (buy = false) => {
    add({ product_id: p.id, variant_id: variant, quantity: qty }, !buy);
    if (buy) { nav('/checkout'); return; }
    setAdded(true); setTimeout(() => setAdded(false), 1600);
    toast.success(t('common.added'), { description: name });
  };

  const tabs = [
    ['description', t('product.description'), pick(p, 'description', lang)],
    ['benefits', t('product.benefits'), pick(p, 'benefits', lang)],
    ['ingredients', t('product.ingredients'), pick(p, 'ingredients', lang)],
    ['how', t('product.howToUse'), pick(p, 'how_to_use', lang)],
    ['details', t('product.details'), pick(p, 'details', lang)],
  ].filter((x) => x[2]) as [string, string, string][];

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name, sku: v?.sku || p.sku || undefined,
    description: pick(p, 'short_desc', lang) || pick(p, 'description', lang),
    image: p.images.map((i) => (i.url.startsWith('/') ? origin + i.url : mediaUrl(i.url))),
    brand: { '@type': 'Brand', name: 'Lovely Girl' },
    offers: { '@type': 'Offer', priceCurrency: 'EGP', price: price.toFixed(2), availability: stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: origin + langPath(`/product/${p.slug}`, lang) },
    ...(reviews.length ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}),
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) { try { await navigator.share({ title: name, url }); } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(url); toast.success('Link copied'); }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-8">
      <Seo title={(lang === 'ar' ? p.meta_title_ar : p.meta_title) || name} description={(lang === 'ar' ? p.meta_description_ar : p.meta_description) || pick(p, 'short_desc', lang)} image={p.images[0] ? mediaUrl(p.images[0].url) : undefined} type="product" jsonLd={jsonLd} />
      <nav className="mb-6 flex items-center gap-1 text-sm text-ink-soft" aria-label="breadcrumb">
        <Link to="/shop" className="hover:text-brand">{t('nav.shop')}</Link><ChevronLeft className="h-4 w-4 ltr:rotate-180" /><span className="truncate text-ink">{name}</span>
      </nav>

      {/* min-w-0: lets the tab and thumbnail rows scroll instead of stretching the page on phones */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
        {/* gallery */}
        <div className="min-w-0 md:sticky md:top-24 md:self-start">
          <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-blush">
            <AnimatePresence mode="wait">
              <motion.img key={img} src={mediaUrl(p.images[img]?.url)} alt={pick(p.images[img], 'alt', lang) || name}
                initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className="aspect-[4/5] w-full object-cover" width={800} height={1000} fetchPriority="high" />
            </AnimatePresence>
            {pct(original, price) > 0 && <span className="absolute start-4 top-4 -rotate-6 rounded-full border-2 border-ink bg-brand px-3 py-1.5 text-sm font-extrabold text-cream">{t('common.off', { n: pct(original, price) })}</span>}
          </div>
          {p.images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {p.images.map((im, i) => (
                <button key={im.id} onClick={() => setImg(i)} aria-label={`${i + 1}`}
                  className={`shrink-0 overflow-hidden rounded-2xl border-2 transition ${i === img ? 'border-brand' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  <img src={mediaUrl(im.url)} alt="" className="h-24 w-20 object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div className="min-w-0">
          {pick(p, 'badge', lang) && <span className="chip mb-4 border-ink bg-cream text-brand"><Sparkle className="h-3 w-3" />{pick(p, 'badge', lang)}</span>}
          <h1 className="font-display text-4xl font-extrabold leading-tight md:text-5xl">{name}</h1>
          {reviews.length > 0 && (
            <button onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })} className="mt-3 flex items-center gap-2 text-sm font-semibold">
              <Stars value={Math.round(avg)} /> <span className="text-ink-soft">({reviews.length})</span>
            </button>
          )}
          {pick(p, 'short_desc', lang) && <p className="mt-4 text-lg leading-8 text-ink-soft">{pick(p, 'short_desc', lang)}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Price price={price} original={original} size="lg" />
            {original > price && <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-bold text-brand">{t('product.save', { n: money(original - price, lang) })}</span>}
          </div>

          {p.variants.length > 0 && (
            <div className="mt-8">
              <p className="label">{t('product.size')}</p>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {p.variants.map((x) => (
                  <button key={x.id} role="radio" aria-checked={variant === x.id} disabled={x.stock <= 0} onClick={() => { setVariant(x.id); setQty(1); }}
                    className={`rounded-full border-2 px-5 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${variant === x.id ? 'border-ink bg-ink text-cream' : 'border-ink/20 hover:border-ink'}`}>
                    {pick(x, 'name', lang)}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!p.variants.length && p.size_label && <p className="mt-6 text-sm font-semibold text-ink-soft">{t('product.size')}: {p.size_label}</p>}
          {bundle.length > 0 && (() => {
            const worth = bundle.reduce((s, b) => s + b.unit_price * b.quantity, 0);
            const save = Math.round((worth - p.unit_price) * 100) / 100;
            return (
              <div className="mt-6 rounded-[1.5rem] border-2 border-ink bg-cream p-4">
                <p className="font-display mb-3 text-lg font-extrabold">{t('product.bundleInside')}</p>
                <ul className="space-y-2.5">
                  {bundle.map((b) => (
                    <li key={b.id}>
                      <Link to={`/product/${b.slug}`} className="flex items-center gap-3 rounded-2xl p-1 transition hover:bg-blush">
                        {b.image ? <img src={mediaUrl(b.image)} alt="" className="h-14 w-14 rounded-xl border border-ink/10 bg-white object-cover" loading="lazy" /> : <span className="h-14 w-14 rounded-xl bg-blush" />}
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold leading-tight">{pick(b, 'name', lang)}</span>
                          {b.size_label && <span className="text-xs text-ink-soft">{b.size_label}</span>}
                        </span>
                        <span className="chip shrink-0 bg-peach">×{b.quantity}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {save > 0 && (
                  <p className="mt-3 border-t border-ink/10 pt-3 text-sm text-ink-soft">
                    {t('product.bundleWorth', { amount: money(worth, lang) })} · <b className="text-brand">{t('product.bundleSave', { amount: money(save, lang) })}</b>
                  </p>
                )}
              </div>
            );
          })()}

          <p className={`mt-6 flex items-center gap-2 text-sm font-bold ${stock > 0 ? 'text-emerald-700' : 'text-brand'}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${stock > 0 ? 'bg-emerald-500' : 'bg-brand'}`} />
            {stock <= 0 ? t('common.outOfStock') : stock <= low ? t('common.lowStock', { n: stock }) : t('common.inStock')}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border-2 border-ink bg-white" aria-label={t('common.quantity')}>
              <button className="grid h-12 w-12 place-items-center disabled:opacity-30" disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="-"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button className="grid h-12 w-12 place-items-center disabled:opacity-30" disabled={qty >= stock} onClick={() => setQty(qty + 1)} aria-label="+"><Plus className="h-4 w-4" /></button>
            </div>
            <button disabled={stock <= 0} onClick={() => doAdd()} className="btn-primary min-w-[180px] flex-1 !py-4 !text-base">
              <AnimatePresence mode="wait" initial={false}>
                {added ? <motion.span key="ok" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center gap-2"><Check className="h-5 w-5" />{t('common.added')}</motion.span>
                  : <motion.span key="add" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{stock > 0 ? t('common.addToCart') : t('common.outOfStock')}</motion.span>}
              </AnimatePresence>
            </button>
            <button onClick={() => wl.toggle(p.id)} aria-pressed={wl.has(p.id)} aria-label={t('common.wishlistAdd')} className="grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-white transition hover:bg-blush">
              <Heart className={`h-5 w-5 ${wl.has(p.id) ? 'fill-brand text-brand' : ''}`} />
            </button>
          </div>
          <button disabled={stock <= 0} onClick={() => doAdd(true)} className="btn-dark mt-3 w-full !py-4 !text-base">{t('common.buyNow')}</button>

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 rounded-2xl bg-blush p-3 font-semibold"><Truck className="h-5 w-5 text-brand" />{lang === 'ar' ? 'توصيل لكل مصر' : 'Delivery all over Egypt'}</div>
            <div className="flex items-center gap-2 rounded-2xl bg-blush p-3 font-semibold"><ShieldCheck className="h-5 w-5 text-brand" />{lang === 'ar' ? 'دفع آمن أو كاش' : 'Secure or cash payment'}</div>
          </div>

          {p.skin_types.length > 0 && (
            <div className="mt-8">
              <p className="label">{t('product.skinTypes')}</p>
              <div className="flex flex-wrap gap-2">{p.skin_types.map((s) => <span key={s} className="chip bg-peach">{t(`skin.${s}`)}</span>)}</div>
            </div>
          )}

          {tabs.length > 0 && (
            <div className="mt-10">
              <div className="flex gap-1 overflow-x-auto border-b-2 border-line" role="tablist">
                {tabs.map(([k, label]) => (
                  <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                    className={`relative shrink-0 px-4 py-3 text-sm font-bold transition ${tab === k ? 'text-brand' : 'text-ink-soft hover:text-ink'}`}>
                    {label}
                    {tab === k && <motion.span layoutId="tab" className="absolute inset-x-0 -bottom-0.5 h-1 rounded-full bg-brand" />}
                  </button>
                ))}
              </div>
              <div className="py-6" role="tabpanel">
                {tabs.filter((x) => x[0] === tab).map(([k, , body]) =>
                  k === 'benefits' || k === 'how' ? (
                    <ul key={k} className="space-y-3">{toLines(body).map((l, i) => <li key={i} className="flex gap-3"><HeartShape className="mt-1 h-4 w-4 shrink-0 text-brand" /><span className="leading-7">{l}</span></li>)}</ul>
                  ) : <p key={k} className="whitespace-pre-line leading-8 text-ink/85">{body}</p>)}
                {(v?.sku || p.sku) && tab === 'details' && <p className="mt-3 text-sm text-ink-soft">{t('product.sku')}: {v?.sku || p.sku}</p>}
              </div>
            </div>
          )}
          <button onClick={share} className="flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-brand"><Share2 className="h-4 w-4" />{t('product.share')}</button>
        </div>
      </div>

      <ReviewsBlock productId={p.id} reviews={reviews} avg={avg} />

      {related.length > 0 && (
        <section className="mt-20">
          <SectionHeading title={t('product.related')} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{related.map((r, i) => <Reveal key={r.id} delay={i * 0.05}><ProductCard p={r} index={i} /></Reveal>)}</div>
        </section>
      )}
    </div>
  );
}

function ReviewsBlock({ productId, reviews, avg }: { productId: string; reviews: Review[]; avg: number }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.rpc('submit_review', { p_product: productId, p_name: name, p_rating: rating, p_body: body });
    setBusy(false);
    if (error) { toast.error(t('common.error')); return; }
    setSent(true); setOpen(false);
  };
  return (
    <section id="reviews" className="mt-20 scroll-mt-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold md:text-4xl">{t('product.reviews')}</h2>
          {reviews.length > 0 && <p className="mt-2 flex items-center gap-2 font-semibold"><Stars value={Math.round(avg)} size={20} /> {avg.toFixed(1)} / 5 · {reviews.length}</p>}
        </div>
        {!sent && <button className="btn-ghost" onClick={() => setOpen(!open)}>{t('product.writeReview')}</button>}
      </div>
      {sent && <p className="mb-6 rounded-2xl bg-blush p-4 font-semibold">{t('product.reviewThanks')}</p>}
      <AnimatePresence>
        {open && (
          <motion.form initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} onSubmit={submit} className="mb-8 overflow-hidden">
            <div className="card grid gap-4 p-6 md:grid-cols-2">
              <div><label className="label" htmlFor="rn">{t('product.yourName')}</label><input id="rn" className="input" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><span className="label">{t('product.rating')}</span><Stars value={rating} onChange={setRating} size={28} /></div>
              <div className="md:col-span-2"><label className="label" htmlFor="rb">{t('product.yourReview')}</label><textarea id="rb" className="input min-h-28" required minLength={5} maxLength={1200} value={body} onChange={(e) => setBody(e.target.value)} /></div>
              <div><button disabled={busy} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('product.submitReview')}</button></div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {!reviews.length ? <p className="text-ink-soft">{t('product.noReviews')}</p> : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <figure key={r.id} className="card p-6">
              <div className="flex items-center justify-between"><figcaption className="font-bold">{r.customer_name}</figcaption><Stars value={r.rating} /></div>
              <blockquote className="mt-3 leading-7 text-ink/85">{r.body}</blockquote>
              {r.photo_url && <img src={mediaUrl(r.photo_url)} alt="" className="mt-4 h-28 w-28 rounded-2xl object-cover" loading="lazy" />}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
