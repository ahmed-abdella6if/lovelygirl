import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { useCart, useWishlist } from '@/lib/cart';
import { pct, pick } from '@/lib/format';
import { mediaUrl } from '@/lib/supabase';
import type { PricedProduct } from '@/lib/types';
import { useStore } from '@/lib/store';
import { Price } from './ui';

export default function ProductCard({ p, index = 0 }: { p: PricedProduct; index?: number }) {
  const { t, lang } = useI18n();
  const { add } = useCart();
  const wl = useWishlist();
  const nav = useNavigate();
  const { settings } = useStore();
  const low = Number(settings.general?.low_stock_threshold ?? 5);
  const img1 = p.images[0], img2 = p.images[1];
  const off = pct(p.original_price, p.unit_price);
  const badge = pick(p, 'badge', lang);
  const tilt = index % 2 ? 'rotate-3' : '-rotate-3';
  const name = pick(p, 'name', lang);

  const quickAdd = () => {
    if (p.variants.length > 1) { nav(`/product/${p.slug}`); return; }
    add({ product_id: p.id, variant_id: p.variants[0]?.id ?? null, quantity: 1 });
    toast.success(t('common.added'), { description: name });
  };

  return (
    <motion.article whileHover="hover" initial="rest" animate="rest" className="group relative">
      <div className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink bg-blush">
        <Link to={`/product/${p.slug}`} className="block aspect-[4/5]" aria-label={name}>
          {img1 && (
            <img src={mediaUrl(img1.url)} alt={pick(img1, 'alt', lang) || name} loading="lazy" decoding="async" width={800} height={1000}
              className={`absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 ${img2 ? 'group-hover:opacity-0' : ''}`} />
          )}
          {img2 && (
            <img src={mediaUrl(img2.url)} alt="" loading="lazy" decoding="async" width={800} height={1000}
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-500 group-hover:scale-100 group-hover:opacity-100" />
          )}
        </Link>
        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && <span className={`rounded-full border-2 border-ink bg-brand px-2.5 py-1 text-xs font-extrabold text-cream ${tilt}`}>{t('common.off', { n: off })}</span>}
          {badge && <span className="rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-xs font-bold">{badge}</span>}
          {!p.inStock && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-cream">{t('common.outOfStock')}</span>}
        </div>
        <button
          onClick={() => wl.toggle(p.id)}
          aria-label={wl.has(p.id) ? t('common.wishlistRemove') : t('common.wishlistAdd')}
          aria-pressed={wl.has(p.id)}
          className="absolute end-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-cream/90 backdrop-blur transition hover:scale-110"
        >
          <Heart className={`h-5 w-5 transition ${wl.has(p.id) ? 'fill-brand text-brand' : 'text-ink'}`} />
        </button>
        {p.inStock && (
          <motion.button
            variants={{ rest: { y: 0 }, hover: { y: -4 } }}
            onClick={quickAdd}
            className="absolute bottom-3 end-3 flex h-11 items-center gap-1.5 rounded-full border-2 border-ink bg-cream ps-3 pe-4 text-sm font-bold shadow-[var(--shadow-pop-sm)] transition hover:bg-brand hover:text-cream"
            aria-label={`${t('common.addToCart')} — ${name}`}
          >
            <Plus className="h-4 w-4" /> <span className="hidden sm:inline">{t('common.addToCart')}</span>
          </motion.button>
        )}
      </div>
      <div className="mt-4 px-1">
        <Link to={`/product/${p.slug}`} className="font-display text-lg font-extrabold leading-tight hover:text-brand">{name}</Link>
        {pick(p, 'short_desc', lang) && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{pick(p, 'short_desc', lang)}</p>}
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price price={p.unit_price} original={p.original_price} size="sm" />
          {p.inStock && p.totalStock <= low && <span className="text-xs font-bold text-brand">{t('common.lowStock', { n: p.totalStock })}</span>}
        </div>
      </div>
    </motion.article>
  );
}
