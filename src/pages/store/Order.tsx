import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Clock, Copy, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useI18n } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { useStore } from '@/lib/store';
import { date, money, pick, waLink } from '@/lib/format';
import { mediaUrl, supabase } from '@/lib/supabase';
import { Seo } from '@/lib/seo';
import { EmptyState, HeartShape, Skeleton, SocialIcon, Sparkle } from '@/components/store/ui';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderPage() {
  const { number } = useParams();
  const [sp] = useSearchParams();
  const token = sp.get('t') || '';
  const { t, lang } = useI18n();
  const { clear } = useCart();
  const { settings } = useStore();
  const [o, setO] = useState<any>(undefined);
  const polls = useRef(0);

  const fromReturn = number === 'return';
  useEffect(() => {
    if (fromReturn) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      const { data } = await supabase.rpc('get_order_public', { p_number: number, p_token: token });
      if (!alive) return;
      setO(data ?? null);
      if (data?.payment_method === 'paymob') {
        const pending = JSON.parse(localStorage.getItem('lgc_pending_payment') || 'null');
        if (data.payment_status === 'paid' && pending?.number === number) { clear(); localStorage.removeItem('lgc_pending_payment'); }
        if (data.payment_status === 'failed' && pending?.number === number) localStorage.removeItem('lgc_pending_payment');
        if (data.payment_status === 'pending' && polls.current < 40) { polls.current++; timer = setTimeout(load, 4000); }
      }
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [number, token, clear, fromReturn]);

  if (fromReturn) {
    const pending = (() => { try { return JSON.parse(localStorage.getItem('lgc_pending_payment') || 'null'); } catch { return null; } })();
    return pending ? <Navigate replace to={`/order/${pending.number}?t=${pending.token}`} /> : <Navigate replace to="/track" />;
  }

  if (o === undefined) return <div className="mx-auto max-w-3xl space-y-4 px-4 py-10"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (!o) return <EmptyState title={t('order.notFound')} action={<Link to="/track" className="btn-primary">{t('order.track')}</Link>} />;

  const wa = settings.contact?.whatsapp || settings.general?.whatsapp;
  const waText = lang === 'ar' ? `أهلاً! بخصوص طلب رقم ${o.order_number}` : `Hi! About my order ${o.order_number}`;
  const isPaymob = o.payment_method === 'paymob';
  const failed = o.payment_status === 'failed';
  const pendingPay = isPaymob && o.payment_status === 'pending';
  const stepIdx = STEPS.indexOf(o.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <Seo title={`${t('order.number')} ${o.order_number}`} noindex />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[2.5rem] border-2 border-ink p-8 text-center md:p-12 ${failed ? 'bg-white' : 'bg-brand text-cream'}`}>
        {!failed && <><Sparkle className="absolute start-8 top-8 h-10 w-10 animate-float opacity-60" /><HeartShape className="absolute end-10 bottom-8 h-12 w-12 animate-float opacity-50" /></>}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-cream text-brand">
          {failed ? <AlertCircle className="h-10 w-10" /> : pendingPay ? <Clock className="h-10 w-10" /> : <CheckCircle2 className="h-10 w-10" />}
        </motion.div>
        <h1 className="font-display text-4xl font-extrabold md:text-5xl">{failed ? t('pay.failed') : t('order.thanks', { name: o.customer_name.split(' ')[0] })}</h1>
        <p className="mt-3 text-lg opacity-90">
          {failed ? t('order.paymentFailed') : pendingPay ? t('order.paymentPending') : isPaymob ? t('order.paymentConfirmed') : t('order.placed')}
        </p>
        <button onClick={() => { navigator.clipboard.writeText(o.order_number); toast.success(o.order_number); }}
          className={`mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2 font-display text-xl font-extrabold ${failed ? 'bg-blush' : 'bg-cream text-ink'}`}>
          {o.order_number} <Copy className="h-4 w-4" />
        </button>
        {failed && <div className="mt-6"><Link to="/cart" className="btn-primary">{t('order.tryAgain')}</Link></div>}
      </motion.div>

      {!['cancelled', 'returned'].includes(o.status) && (
        <div className="card mt-8 p-6">
          <h2 className="mb-5 font-bold">{t('order.status')}</h2>
          <ol className="grid grid-cols-5 gap-2">
            {STEPS.map((s, i) => (
              <li key={s} className="text-center">
                <span className={`mx-auto mb-2 block h-2 rounded-full ${i <= stepIdx ? 'bg-brand' : 'bg-line'}`} />
                <span className={`text-xs font-semibold ${i <= stepIdx ? 'text-ink' : 'text-ink-soft'}`}>{t(`status.${s}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="card space-y-3 p-6 text-sm">
          <p className="flex justify-between"><span className="text-ink-soft">{t('a.date')}</span><span className="font-semibold">{date(o.created_at, lang, true)}</span></p>
          <p className="flex justify-between"><span className="text-ink-soft">{t('order.status')}</span><span className="font-semibold">{t(`status.${o.status}`)}</span></p>
          <p className="flex justify-between"><span className="text-ink-soft">{t('order.paymentMethod')}</span><span className="font-semibold">{t(`method.${o.payment_method}`)}</span></p>
          <p className="flex justify-between"><span className="text-ink-soft">{t('order.paymentStatus')}</span><span className="font-semibold">{t(`pay.${o.payment_status}`)}</span></p>
        </div>
        <div className="card p-6 text-sm">
          <p className="mb-2 flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-brand" />{t('order.deliverTo')}</p>
          <p className="font-semibold">{o.customer_name} · <span dir="ltr">{o.phone}</span></p>
          <p className="mt-1 text-ink-soft">{o.governorate_name} — {o.area_name}</p>
          <p className="mt-1 text-ink-soft">{o.address}</p>
        </div>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="mb-4 font-bold">{t('order.items')}</h2>
        <ul className="divide-y divide-line">
          {o.items.map((it: any, i: number) => (
            <li key={i} className="flex items-center gap-4 py-3">
              {it.image_url && <img src={mediaUrl(it.image_url)} alt="" className="h-16 w-14 rounded-xl bg-blush object-cover" />}
              <span className="flex-1 text-sm"><span className="block font-bold">{pick(it, 'name', lang)}</span>{it.variant && <span className="text-ink-soft">{it.variant}</span>} <span className="text-ink-soft">× {it.quantity}</span></span>
              <span className="font-bold">{money(it.line_total, lang)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t-2 border-dashed border-line pt-4 text-sm">
          <p className="flex justify-between"><span>{t('cart.subtotal')}</span><span>{money(o.subtotal, lang)}</span></p>
          {Number(o.promo_discount) > 0 && <p className="flex justify-between text-brand"><span>{t('cart.discount')}</span><span>− {money(o.promo_discount, lang)}</span></p>}
          {Number(o.coupon_discount) > 0 && <p className="flex justify-between text-brand"><span>{t('cart.coupon')} ({o.coupon_code})</span><span>− {money(o.coupon_discount, lang)}</span></p>}
          <p className="flex justify-between"><span>{t('cart.shipping')}</span><span>{Number(o.shipping_fee) === 0 ? t('common.free') : money(o.shipping_fee, lang)}</span></p>
          {Number(o.tax_total) > 0 && <p className="flex justify-between"><span>{t('cart.tax')}</span><span>{money(o.tax_total, lang)}</span></p>}
          <p className="flex justify-between pt-2 font-display text-xl font-extrabold"><span>{t('cart.total')}</span><span className="text-brand">{money(o.total, lang)}</span></p>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        {wa && (
          <a href={waLink(wa, waText)} target="_blank" rel="noopener noreferrer" className="btn border-2 border-ink bg-[#25D366] text-white shadow-[var(--shadow-pop-sm)] hover:-translate-y-0.5">
            <SocialIcon platform="whatsapp" /> {t('order.whatsapp')}
          </a>
        )}
        <p className="text-sm text-ink-soft">{t('order.saveLink')}</p>
      </div>
    </div>
  );
}
