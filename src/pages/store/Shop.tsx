import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { fetchProducts } from '@/lib/catalog';
import { pct, pick } from '@/lib/format';
import type { PricedProduct } from '@/lib/types';
import { Seo } from '@/lib/seo';
import ProductCard from '@/components/store/ProductCard';
import { EmptyState, ProductCardSkeleton, Sparkle } from '@/components/store/ui';

const SORTS = ['featured', 'newest', 'popular', 'priceAsc', 'priceDesc'] as const;

export default function Shop() {
  const { t, lang } = useI18n();
  const { categories } = useStore();
  const { category } = useParams();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [all, setAll] = useState<PricedProduct[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [panel, setPanel] = useState(false);
  const [qInput, setQInput] = useState(sp.get('q') || '');

  useEffect(() => { fetchProducts().then(setAll).catch(() => setFailed(true)); }, []);
  useEffect(() => { setQInput(sp.get('q') || ''); }, [sp]);

  const cat = categories.find((c) => c.slug === category);
  const q = (sp.get('q') || '').trim().toLowerCase();
  const sort = (sp.get('sort') as (typeof SORTS)[number]) || 'featured';
  const min = Number(sp.get('min') || 0);
  const max = Number(sp.get('max') || 0);
  const best = sp.get('best') === '1';
  const sale = sp.get('sale') === '1';
  const stock = sp.get('stock') === '1';

  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v); else n.delete(k);
    setSp(n, { replace: true });
  };

  const list = useMemo(() => {
    if (!all) return null;
    let r = all.filter((p) => {
      if (cat && !p.category_ids.includes(cat.id)) return false;
      if (q && ![p.name_en, p.name_ar, p.short_desc_en, p.short_desc_ar, p.sku].some((x) => x?.toLowerCase().includes(q))) return false;
      if (min && p.unit_price < min) return false;
      if (max && p.unit_price > max) return false;
      if (best && !p.is_best_seller) return false;
      if (sale && pct(p.original_price, p.unit_price) <= 0) return false;
      if (stock && !p.inStock) return false;
      return true;
    });
    r = [...r].sort((a, b) => {
      switch (sort) {
        case 'newest': return +new Date(b.created_at) - +new Date(a.created_at);
        case 'popular': return b.sales_count - a.sales_count;
        case 'priceAsc': return a.unit_price - b.unit_price;
        case 'priceDesc': return b.unit_price - a.unit_price;
        default: return Number(b.inStock) - Number(a.inStock) || Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order;
      }
    });
    return r;
  }, [all, cat, q, min, max, best, sale, stock, sort]);

  const activeCount = [min, max, best, sale, stock].filter(Boolean).length;
  const title = cat ? pick(cat, 'name', lang) : t('shop.title');

  const Filters = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider">{t('shop.categories')}</h3>
        <div className="flex flex-wrap gap-2">
          <Link to={`/shop${sp.toString() ? `?${sp}` : ''}`} className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${!cat ? 'border-ink bg-ink text-cream' : 'border-ink/15 hover:border-ink'}`}>{t('shop.all')}</Link>
          {categories.map((c) => (
            <Link key={c.id} to={`/shop/${c.slug}${sp.toString() ? `?${sp}` : ''}`} className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${cat?.id === c.id ? 'border-ink bg-ink text-cream' : 'border-ink/15 hover:border-ink'}`}>
              {pick(c, 'name', lang)}
            </Link>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider">{t('shop.price')}</h3>
        <div className="flex items-center gap-2">
          <input type="number" min={0} inputMode="numeric" className="input !py-2" placeholder={t('shop.min')} value={sp.get('min') || ''} onChange={(e) => set('min', e.target.value)} aria-label={t('shop.min')} />
          <span>–</span>
          <input type="number" min={0} inputMode="numeric" className="input !py-2" placeholder={t('shop.max')} value={sp.get('max') || ''} onChange={(e) => set('max', e.target.value)} aria-label={t('shop.max')} />
        </div>
      </div>
      <div className="space-y-3">
        {([['best', t('shop.bestSellers')], ['sale', t('shop.onSale')], ['stock', t('shop.inStockOnly')]] as const).map(([k, label]) => (
          <label key={k} className="flex cursor-pointer items-center justify-between gap-3 font-semibold">
            {label}
            <input type="checkbox" className="peer sr-only" checked={sp.get(k) === '1'} onChange={(e) => set(k, e.target.checked ? '1' : null)} />
            <span className="relative h-7 w-12 rounded-full border-2 border-ink bg-white transition peer-checked:bg-brand after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border-2 after:border-ink after:bg-cream after:transition peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5" />
          </label>
        ))}
      </div>
      {activeCount > 0 && (
        <button onClick={() => { const n = new URLSearchParams(); if (sp.get('q')) n.set('q', sp.get('q')!); if (sp.get('sort')) n.set('sort', sp.get('sort')!); setSp(n); }} className="text-sm font-bold text-brand underline underline-offset-4">
          {t('shop.clear')}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 md:px-8">
      <Seo title={title} description={cat ? pick(cat, 'description', lang) : t('shop.subtitle')} />
      <header className="relative my-6 overflow-hidden rounded-[2.5rem] border-2 border-ink px-6 py-12 md:px-12" style={{ background: cat?.accent_color || '#FFD3CE' }}>
        <Sparkle className="absolute end-10 top-8 h-10 w-10 animate-float text-brand" />
        <h1 className="font-display text-5xl font-extrabold md:text-7xl">{title}</h1>
        <p className="mt-3 max-w-xl text-lg text-ink/75">{cat ? pick(cat, 'description', lang) : t('shop.subtitle')}</p>
      </header>

      <div className="sticky top-[72px] z-30 -mx-4 mb-8 flex flex-wrap items-center gap-3 bg-cream/90 px-4 py-3 backdrop-blur md:mx-0 md:px-0">
        <form className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border-2 border-ink bg-white px-4" onSubmit={(e) => { e.preventDefault(); set('q', qInput.trim() || null); }}>
          <Search className="h-4 w-4 text-ink-soft" />
          <input value={qInput} onChange={(e) => setQInput(e.target.value)} onBlur={() => set('q', qInput.trim() || null)} placeholder={t('shop.search')} className="min-w-0 flex-1 bg-transparent py-2.5 outline-none" aria-label={t('shop.search')} />
          {qInput && <button type="button" onClick={() => { setQInput(''); set('q', null); }} aria-label={t('shop.clear')}><X className="h-4 w-4" /></button>}
        </form>
        <select value={sort} onChange={(e) => set('sort', e.target.value === 'featured' ? null : e.target.value)} className="rounded-full border-2 border-ink bg-white px-4 py-2.5 text-sm font-bold outline-none" aria-label={t('shop.sort')}>
          {SORTS.map((s) => <option key={s} value={s}>{t(`shop.sort.${s}`)}</option>)}
        </select>
        <button onClick={() => setPanel(true)} className="btn-ghost !py-2.5 lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> {t('shop.filters')}{activeCount > 0 && ` (${activeCount})`}
        </button>
        {list && <span className="text-sm font-semibold text-ink-soft">{t('shop.results', { n: list.length })}</span>}
      </div>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block"><div className="sticky top-40">{Filters}</div></aside>
        <div>
          {failed ? (
            <EmptyState title={t('common.error')} action={<button className="btn-primary" onClick={() => location.reload()}>{t('common.retry')}</button>} />
          ) : !list ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}</div>
          ) : !list.length ? (
            <EmptyState title={t('shop.empty')} action={<button className="btn-primary" onClick={() => nav('/shop')}>{t('shop.clear')}</button>} />
          ) : (
            <motion.div layout className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              <AnimatePresence>
                {list.map((p, i) => (
                  <motion.div layout key={p.id} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                    <ProductCard p={p} index={i} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.div className="fixed inset-0 z-[70] bg-ink/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanel(false)}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()} className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[2rem] border-t-2 border-ink bg-cream p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-2xl font-extrabold">{t('shop.filters')}</h2>
                <button onClick={() => setPanel(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-blush" aria-label={t('nav.close')}><X className="h-5 w-5" /></button>
              </div>
              {Filters}
              <button onClick={() => setPanel(false)} className="btn-primary mt-8 w-full">{t('shop.apply')}{list ? ` (${list.length})` : ''}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
