import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { fetchBundleItems, fetchProducts } from '@/lib/catalog';
import { money, pct, pick } from '@/lib/format';
import { mediaUrl } from '@/lib/supabase';
import type { BundleComponent, HomeSection, PricedProduct } from '@/lib/types';
import { Flower, HeartShape, Reveal, SectionHeading, Sparkle, SpinSticker } from './ui';

const MAX_BUNDLES = 3;
const MAX_ITEMS = 4;
type Row = { p: PricedProduct; items: BundleComponent[] };

/** Home page section: each active bundle gets a big panel showing the pack and what's inside it. */
export default function BundleShowcase({ s }: { s: HomeSection }) {
  const { t, lang } = useI18n();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let alive = true;
    fetchProducts()
      .then((all) => Promise.all(all.filter((p) => p.is_bundle).slice(0, MAX_BUNDLES).map(async (p) => ({ p, items: await fetchBundleItems(p.id) }))))
      .then((r) => { if (alive) setRows(r); })
      .catch(() => { if (alive) setRows([]); });
    return () => { alive = false; };
  }, []);
  if (rows && !rows.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <Reveal>
        <SectionHeading title={pick(s, 'title', lang)} subtitle={pick(s, 'subtitle', lang)}
          action={<Link to="/shop/bundles" className="btn-ghost">{t('common.viewAll')} <ArrowUpRight className="rtl-flip h-4 w-4" /></Link>} />
      </Reveal>
      {rows ? (
        <div className="space-y-10">{rows.map((r, i) => <Reveal key={r.p.id}><Panel {...r} flip={i % 2 === 1} sticker={pick(s.content, 'sticker', lang)} /></Reveal>)}</div>
      ) : <div className="skeleton h-[520px] rounded-[2.5rem]" />}
    </section>
  );
}

function Panel({ p, items, flip, sticker }: Row & { flip: boolean; sticker: string }) {
  const { t, lang } = useI18n();
  const { add } = useCart();
  const name = pick(p, 'name', lang);
  const off = pct(p.original_price, p.unit_price);
  const shown = items.slice(0, MAX_ITEMS);
  const buy = () => {
    add({ product_id: p.id, variant_id: null, quantity: 1 });
    toast.success(t('common.added'), { description: name });
  };
  return (
    <article className={`relative rounded-[2.5rem] border-2 border-ink shadow-[var(--shadow-pop)] ${flip ? 'bg-peach text-ink' : 'bg-brand text-cream'}`}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.4rem]" aria-hidden>
        <Flower className="absolute overflow-visible -end-16 -top-16 h-56 w-56 opacity-15" center="transparent" />
        <Flower className="absolute overflow-visible -bottom-20 start-1/3 h-52 w-52 opacity-10" center="transparent" />
        <HeartShape className="absolute bottom-8 end-8 hidden h-14 w-14 rotate-12 opacity-20 md:block" />
      </div>
      <div className="relative grid grid-cols-1 items-center gap-10 p-5 pb-8 md:grid-cols-2 md:gap-12 md:p-12">
        <div className={`relative min-w-0 ${flip ? 'md:order-2' : ''}`}>
          <div className={`absolute inset-0 rounded-[2rem] border-2 border-ink ${flip ? 'rotate-3 bg-brand' : '-rotate-3 bg-peach'}`} aria-hidden />
          <Link to={`/product/${p.slug}`} className="group relative block overflow-hidden rounded-[2rem] border-2 border-ink bg-blush" aria-label={name}>
            {p.images[0] && <img src={mediaUrl(p.images[0].url)} alt={pick(p.images[0], 'alt', lang) || name} loading="lazy" width={1000} height={1000} className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105" />}
          </Link>
          {off > 0 && <span className="absolute -top-4 start-5 -rotate-6 rounded-full border-2 border-ink bg-cream px-4 py-2 text-base font-extrabold text-brand shadow-[var(--shadow-pop-sm)]">{t('common.off', { n: off })}</span>}
          {sticker && <SpinSticker text={sticker} className="absolute -bottom-8 end-3 h-24 w-24 border-2 border-ink md:-end-6 md:h-32 md:w-32" />}
        </div>

        <div className="min-w-0">
          <h3 className="font-display text-4xl font-extrabold leading-none md:text-6xl rtl:leading-tight">{name}</h3>
          {pick(p, 'short_desc', lang) && <p className="mt-4 text-lg font-semibold opacity-90">{pick(p, 'short_desc', lang)}</p>}

          {shown.length > 0 && (
            <>
              <p className="mt-7 flex items-center gap-2 text-sm font-bold"><Sparkle className="h-3 w-3" />{t('product.bundleInside')}</p>
              <ul className="mt-3 flex items-start gap-1 sm:gap-2">
                {shown.map((b, i) => (
                  <Fragment key={b.id}>
                    {i > 0 && <li aria-hidden className="mt-8 shrink-0 sm:mt-10"><Plus className="h-4 w-4" strokeWidth={3.5} /></li>}
                    <li className="min-w-0 max-w-32 flex-1">
                      <Link to={`/product/${b.slug}`} className="block rounded-2xl border-2 border-ink bg-cream p-1.5 text-ink transition hover:-translate-y-1">
                        <span className="relative block overflow-hidden rounded-xl bg-blush">
                          {b.image ? <img src={mediaUrl(b.image)} alt="" loading="lazy" width={300} height={300} className="aspect-square w-full object-cover" /> : <span className="block aspect-square" />}
                          {b.quantity > 1 && <span className="absolute end-1 top-1 rounded-full bg-ink px-2 text-xs font-bold text-cream">×{b.quantity}</span>}
                        </span>
                        <span className="mt-1.5 block min-h-[2.5em] text-center text-xs font-bold leading-tight">{pick(b, 'name', lang)}</span>
                      </Link>
                    </li>
                  </Fragment>
                ))}
                {items.length > MAX_ITEMS && <li className="mt-8 shrink-0 font-extrabold">+{items.length - MAX_ITEMS}</li>}
              </ul>
            </>
          )}

          <div className="mt-7 flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-4xl font-extrabold">{money(p.unit_price, lang)}</span>
            {off > 0 && <s className="text-lg opacity-75">{money(p.original_price, lang)}</s>}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={buy} disabled={!p.inStock} className="btn border-2 border-ink bg-cream !px-7 !py-4 !text-base text-ink shadow-[var(--shadow-pop-sm)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">
              <ShoppingBag className="h-5 w-5" />{p.inStock ? t('common.addToCart') : t('common.outOfStock')}
            </button>
            <Link to={`/product/${p.slug}`} className="btn border-2 border-current !px-6 !py-4 !text-base transition hover:-translate-y-0.5">
              {t('common.viewDetails')} <ArrowUpRight className="rtl-flip h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
