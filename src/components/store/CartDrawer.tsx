import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { money, pick } from '@/lib/format';
import { mediaUrl } from '@/lib/supabase';
import type { CartCalc } from '@/lib/types';
import { EmptyState } from './ui';

export function FreeShippingMeter({ calc }: { calc: CartCalc }) {
  const { t, lang } = useI18n();
  const th = calc.free_shipping_threshold;
  if (!th) return null;
  const base = calc.subtotal - calc.promo_discount - calc.coupon_discount;
  const left = Math.max(0, th - base);
  const p = Math.min(100, (base / th) * 100);
  return (
    <div className="rounded-2xl bg-blush p-3 text-sm font-semibold">
      <p className="mb-2">{left > 0 ? t('cart.freeShippingLeft', { amount: money(left, lang) }) : t('cart.freeShippingUnlocked')}</p>
      <div className="h-2.5 overflow-hidden rounded-full bg-white">
        <motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${p}%` }} transition={{ duration: 0.6 }} />
      </div>
    </div>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useI18n();
  const { calc, setQty, remove } = useCart();
  if (!calc) return null;
  return (
    <ul className="divide-y divide-line">
      {calc.lines.map((l) => {
        const err = calc.errors.find((e) => e.product_id === l.product_id && (e.variant_id ?? null) === (l.variant_id ?? null));
        return (
          <motion.li layout key={`${l.product_id}:${l.variant_id}`} className="flex gap-4 py-4">
            <Link to={`/product/${l.slug}`} className="shrink-0">
              <img src={mediaUrl(l.image_url)} alt="" className={`${compact ? 'h-20 w-16' : 'h-28 w-24'} rounded-2xl bg-blush object-cover`} loading="lazy" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/product/${l.slug}`} className="font-bold leading-tight hover:text-brand">{pick(l, 'name', lang)}</Link>
                  {(l.variant_en || l.variant_ar) && <p className="text-xs text-ink-soft">{pick(l, 'variant', lang)}</p>}
                </div>
                <button onClick={() => remove(l.product_id, l.variant_id)} className="rounded-full p-1.5 text-ink-soft hover:bg-blush hover:text-brand" aria-label={t('cart.remove')}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-1 flex items-baseline gap-2 text-sm">
                <span className="font-bold text-brand">{money(l.unit_price, lang)}</span>
                {l.original_price > l.unit_price && <span className="text-xs text-ink-soft line-through">{money(l.original_price, lang)}</span>}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="inline-flex items-center rounded-full border-2 border-ink">
                  <button className="grid h-8 w-8 place-items-center" onClick={() => setQty(l.product_id, l.variant_id, l.quantity - 1)} aria-label="-"><Minus className="h-3.5 w-3.5" /></button>
                  <span className="w-7 text-center text-sm font-bold">{l.quantity}</span>
                  <button className="grid h-8 w-8 place-items-center disabled:opacity-30" disabled={l.quantity >= l.available}
                    onClick={() => setQty(l.product_id, l.variant_id, l.quantity + 1)} aria-label="+"><Plus className="h-3.5 w-3.5" /></button>
                </div>
                <span className="font-bold">{money(l.line_total, lang)}</span>
              </div>
              {err && <p className="mt-2 rounded-xl bg-brand/10 px-2 py-1 text-xs font-semibold text-brand">{t(`err.${err.code}`, { n: err.available ?? 0 })}</p>}
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}

export function Totals({ calc, showShipping = false }: { calc: CartCalc; showShipping?: boolean }) {
  const { t, lang } = useI18n();
  const savings = calc.lines.reduce((s, l) => s + (l.original_price - l.unit_price) * l.quantity, 0) + calc.promo_discount + calc.coupon_discount;
  const row = (a: string, b: string, cls = '') => <div className={`flex justify-between gap-4 ${cls}`}><span>{a}</span><span className="font-semibold">{b}</span></div>;
  return (
    <div className="space-y-2 text-sm">
      {row(t('cart.subtotal'), money(calc.subtotal, lang))}
      {calc.promo_discount > 0 && row(pick(calc, 'promo_label', lang) || t('cart.discount'), `− ${money(calc.promo_discount, lang)}`, 'text-brand')}
      {calc.coupon_discount > 0 && row(`${t('cart.coupon')} (${calc.coupon_code})`, `− ${money(calc.coupon_discount, lang)}`, 'text-brand')}
      {row(t('cart.shipping'), showShipping && calc.shipping_fee !== null
        ? (calc.shipping_fee === 0 ? t('common.free') : money(calc.shipping_fee, lang))
        : calc.free_shipping ? t('common.free') : t('cart.shippingAtCheckout'))}
      {calc.tax > 0 && row(t('cart.tax'), money(calc.tax, lang))}
      <div className="my-2 border-t-2 border-dashed border-line" />
      <div className="flex items-baseline justify-between">
        <span className="font-display text-lg font-extrabold">{t('cart.total')}</span>
        <span className="font-display text-2xl font-extrabold text-brand">{money(calc.total, lang)}</span>
      </div>
      {savings > 0 && <p className="text-end text-xs font-semibold text-brand">{t('cart.youSave')} {money(savings, lang)} ✿</p>}
    </div>
  );
}

export default function CartDrawer() {
  const { t, lang } = useI18n();
  const { drawerOpen, setDrawerOpen, lines, calc, count } = useCart();
  const nav = useNavigate();
  useEffect(() => {
    if (!drawerOpen) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k); };
  }, [drawerOpen, setDrawerOpen]);
  const fromX = lang === 'ar' ? '-100%' : '100%';
  const hasErrors = !!calc?.errors.length;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div className="fixed inset-0 z-[70] bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)}>
          <motion.aside
            role="dialog" aria-label={t('cart.title')}
            initial={{ x: fromX }} animate={{ x: 0 }} exit={{ x: fromX }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-cream sm:rounded-s-[2rem] sm:border-s-2 sm:border-ink"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="font-display text-2xl font-extrabold">{t('cart.title')} <span className="text-brand">({count})</span></h2>
              <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-blush" onClick={() => setDrawerOpen(false)} aria-label={t('nav.close')}><X className="h-5 w-5" /></button>
            </div>
            {!lines.length ? (
              <div className="flex flex-1 items-center">
                <EmptyState title={t('cart.empty')} sub={t('cart.emptySub')}
                  action={<button className="btn-primary" onClick={() => { setDrawerOpen(false); nav('/shop'); }}>{t('common.shopNow')}</button>} />
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6">
                  {calc && <div className="pt-4"><FreeShippingMeter calc={calc} /></div>}
                  {calc ? <CartLines compact /> : <div className="space-y-4 py-6">{lines.map((_, i) => <div key={i} className="skeleton h-24" />)}</div>}
                </div>
                {calc && (
                  <div className="border-t border-line bg-white/60 px-6 py-5">
                    <Totals calc={calc} />
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <Link to="/cart" onClick={() => setDrawerOpen(false)} className="btn-ghost">{t('cart.viewCart')}</Link>
                      <button disabled={hasErrors} onClick={() => { setDrawerOpen(false); nav('/checkout'); }} className="btn-primary">{t('cart.checkout')}</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
