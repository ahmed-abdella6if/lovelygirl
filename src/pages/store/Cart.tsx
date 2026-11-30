import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Tag, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { Seo } from '@/lib/seo';
import { CartLines, FreeShippingMeter, Totals } from '@/components/store/CartDrawer';
import { EmptyState, Skeleton } from '@/components/store/ui';

export function CouponBox() {
  const { t } = useI18n();
  const { coupon, setCoupon, calc } = useCart();
  const [v, setV] = useState(coupon);
  useEffect(() => setV(coupon), [coupon]);
  const apply = () => { if (v.trim()) setCoupon(v.trim().toUpperCase()); };
  const err = coupon && calc?.coupon_error;
  return (
    <div>
      {coupon && calc && !calc.coupon_error ? (
        <div className="flex items-center justify-between rounded-2xl border-2 border-dashed border-brand bg-brand/5 px-4 py-3 text-sm font-bold text-brand">
          <span className="flex items-center gap-2"><Tag className="h-4 w-4" />{t('cart.couponApplied', { code: calc.coupon_code || coupon })}</span>
          <button type="button" onClick={() => setCoupon('')} aria-label={t('cart.couponRemove')}><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input className="input !py-2.5 uppercase" value={v} onChange={(e) => setV(e.target.value)} placeholder={t('cart.coupon')} aria-label={t('cart.coupon')} dir="ltr"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }} />
          <button type="button" onClick={apply} className="btn-dark !py-2.5" disabled={!v.trim()}>{t('cart.apply')}</button>
        </div>
      )}
      {err && <p className="mt-2 text-sm font-semibold text-brand">{t(`err.${calc!.coupon_error}`)}</p>}
    </div>
  );
}

export default function CartPage() {
  const { t } = useI18n();
  const { lines, calc } = useCart();
  const nav = useNavigate();
  if (!lines.length) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Seo title={t('cart.title')} noindex />
        <EmptyState title={t('cart.empty')} sub={t('cart.emptySub')} action={<Link to="/shop" className="btn-primary">{t('common.shopNow')}</Link>} />
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <Seo title={t('cart.title')} noindex />
      <h1 className="font-display mb-8 text-5xl font-extrabold">{t('cart.title')}</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div>
          {calc ? <CartLines /> : <div className="space-y-4">{lines.map((_, i) => <Skeleton key={i} className="h-28" />)}</div>}
          <Link to="/shop" className="mt-6 inline-flex items-center gap-2 font-bold text-brand">{t('cart.continue')} <ArrowUpRight className="rtl-flip h-4 w-4" /></Link>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 border-2 border-ink p-6">
            {calc && <FreeShippingMeter calc={calc} />}
            <CouponBox />
            {calc && <Totals calc={calc} />}
            {calc && calc.errors.length > 0 && <p className="rounded-xl bg-brand/10 p-3 text-sm font-semibold text-brand">{t('cart.stockIssue')}</p>}
            <button className="btn-primary w-full !py-4 !text-base" disabled={!calc || calc.errors.length > 0} onClick={() => nav('/checkout')}>{t('cart.checkout')}</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
