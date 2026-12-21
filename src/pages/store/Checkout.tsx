import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Loader2, Lock } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { rememberPayLang } from '@/lib/langUrl';
import { useCart } from '@/lib/cart';
import { useStore } from '@/lib/store';
import { money, pick } from '@/lib/format';
import { mediaUrl, supabase } from '@/lib/supabase';
import type { Area, CartCalc, Governorate } from '@/lib/types';
import { Seo } from '@/lib/seo';
import { Totals } from '@/components/store/CartDrawer';
import { CouponBox } from './Cart';
import { EmptyState } from '@/components/store/ui';

const FORM_KEY = 'lgc_checkout_form';
const IDEM_KEY = 'lgc_checkout_idem';

function newKey() { return crypto.randomUUID(); }

export default function Checkout() {
  const { t, lang } = useI18n();
  const { lines, coupon, clear, calc: cartCalc, refresh } = useCart();
  const { settings } = useStore();
  const nav = useNavigate();
  const [govs, setGovs] = useState<Governorate[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [form, setForm] = useState(() => {
    try { return { full_name: '', phone: '', email: '', governorate_id: '', area_id: '', city: '', address: '', notes: '', ...JSON.parse(localStorage.getItem(FORM_KEY) || '{}') }; }
    catch { return { full_name: '', phone: '', email: '', governorate_id: '', area_id: '', city: '', address: '', notes: '' }; }
  });
  const pay = settings.payments || {};
  const methods = [pay.cod_enabled !== false && 'cod', pay.paymob_enabled && 'paymob'].filter(Boolean) as ('cod' | 'paymob')[];
  const [method, setMethod] = useState<'cod' | 'paymob'>(methods[0] || 'cod');
  const [calc, setCalc] = useState<CartCalc | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<string | null>(null);
  const closed = settings.general?.store_open === false;

  useEffect(() => { if (methods.length && !methods.includes(method)) setMethod(methods[0]); }, [methods.join(',')]); // eslint-disable-line
  useEffect(() => { try { const { notes, ...keep } = form; localStorage.setItem(FORM_KEY, JSON.stringify(keep)); } catch { /* ignore */ } }, [form]);

  useEffect(() => {
    supabase.from('shipping_governorates').select('*').eq('is_active', true).order('sort_order').then(({ data }) => setGovs((data ?? []) as Governorate[]));
  }, []);
  useEffect(() => {
    if (!form.governorate_id) { setAreas([]); return; }
    supabase.from('shipping_areas').select('*').eq('governorate_id', form.governorate_id).eq('is_active', true).order('sort_order')
      .then(({ data }) => setAreas((data ?? []) as Area[]));
  }, [form.governorate_id]);

  const phoneDigits = form.phone.replace(/\D/g, '');
  // live server-side quote incl. shipping for the chosen location
  useEffect(() => {
    if (!lines.length) return;
    let alive = true;
    const h = setTimeout(async () => {
      const { data } = await supabase.rpc('calc_cart', {
        p_items: lines, p_coupon: coupon || null,
        p_governorate: form.governorate_id || null, p_area: form.area_id || null,
        p_phone: /^01[0125]\d{8}$/.test(phoneDigits) ? phoneDigits : null,
      });
      if (alive && data) setCalc(data as CartCalc);
    }, 200);
    return () => { alive = false; clearTimeout(h); };
  }, [lines, coupon, form.governorate_id, form.area_id, phoneDigits]);

  const shownCalc = calc || cartCalc;
  const gov = govs.find((g) => g.id === form.governorate_id);
  const eta = shownCalc && form.governorate_id ? pick(shownCalc, 'shipping_estimate', lang) : '';

  // one idempotency key per cart+details attempt — protects against double submits / refresh
  const idemSig = useMemo(() => JSON.stringify([lines, coupon, form, method]), [lines, coupon, form, method]);
  const getIdem = () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(IDEM_KEY) || 'null');
      if (saved && saved.sig === idemSig) return saved.key as string;
      const key = newKey();
      sessionStorage.setItem(IDEM_KEY, JSON.stringify({ sig: idemSig, key }));
      return key;
    } catch { return newKey(); }
  };

  const set = (k: string, v: string) => setForm((f: typeof form) => ({ ...f, [k]: v, ...(k === 'governorate_id' ? { area_id: '', city: '' } : {}) }));

  const submit = async (e: FormEvent, retried = false) => {
    e.preventDefault();
    setError(null); setFieldErr(null);
    if (!/^(\+?20|0)?1[0125]\d{8}$/.test(phoneDigits)) { setFieldErr('INVALID_PHONE'); return; }
    if (areas.length && !form.area_id) { setFieldErr('INVALID_AREA'); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, items: lines, coupon_code: coupon || null, payment_method: method, lang, idempotency_key: getIdem() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.error === 'RETRY_NEW_KEY' || data.error === 'PAYMENT_INIT_FAILED') sessionStorage.removeItem(IDEM_KEY);
        if (data.error === 'RETRY_NEW_KEY' && !retried) { setBusy(false); return submit(e, true); }
        setError(data.error || 'SERVER_ERROR');
        if (data.error === 'CART_INVALID') refresh();
        return;
      }
      if (data.payment_url) {
        // keep the idempotency key: re-submitting returns the same pending order with a fresh payment link
        localStorage.setItem('lgc_pending_payment', JSON.stringify({ number: data.order_number, token: data.access_token }));
        rememberPayLang(lang);
        window.location.href = data.payment_url;
        return;
      }
      sessionStorage.removeItem(IDEM_KEY);
      clear();
      localStorage.removeItem(FORM_KEY);
      nav(`/order/${data.order_number}?t=${data.access_token}&new=1`);
    } catch {
      setError('SERVER_ERROR');
    } finally {
      setBusy(false);
    }
  };

  if (!lines.length) {
    return <div className="mx-auto max-w-3xl px-4 py-10"><EmptyState title={t('cart.empty')} sub={t('cart.emptySub')} action={<Link to="/shop" className="btn-primary">{t('common.shopNow')}</Link>} /></div>;
  }

  const errText = (code: string | null) => (code ? (t(`err.${code}`) !== `err.${code}` ? t(`err.${code}`) : t('common.error')) : '');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <Seo title={t('checkout.title')} noindex />
      <h1 className="font-display mb-8 text-5xl font-extrabold">{t('checkout.title')}</h1>
      {closed || !methods.length ? (
        <div className="card p-8 text-center font-semibold">{closed ? t('checkout.closed') : t('checkout.noMethods')}</div>
      ) : (
        <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_420px]" noValidate={false}>
          <div className="space-y-8">
            <fieldset className="card p-6 md:p-8">
              <legend className="sr-only">{t('checkout.contact')}</legend>
              <h2 aria-hidden className="font-display mb-5 text-2xl font-extrabold"><span className="me-2 inline-grid h-8 w-8 place-items-center rounded-full bg-brand text-base text-cream">1</span>{t('checkout.contact')}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="label" htmlFor="fn">{t('checkout.fullName')} *</label>
                  <input id="fn" className="input" required minLength={3} maxLength={80} autoComplete="name" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="ph">{t('checkout.phone')} *</label>
                  <input id="ph" aria-describedby="ph-note" className="input" required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                  <p id="ph-note" className="mt-1.5 text-xs font-medium text-ink/70">{t('checkout.phoneNote')}</p>
                  {fieldErr === 'INVALID_PHONE' && <p className="mt-1 text-sm font-semibold text-brand">{t('err.INVALID_PHONE')}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="em">{t('checkout.email')} <span className="font-normal text-ink-soft">({t('common.optional')})</span></label>
                  <input id="em" className="input" type="email" autoComplete="email" dir="ltr" value={form.email} onChange={(e) => set('email', e.target.value)} />
                </div>
              </div>
            </fieldset>

            <fieldset className="card p-6 md:p-8">
              <legend className="sr-only">{t('checkout.delivery')}</legend>
              <h2 aria-hidden className="font-display mb-5 text-2xl font-extrabold"><span className="me-2 inline-grid h-8 w-8 place-items-center rounded-full bg-brand text-base text-cream">2</span>{t('checkout.delivery')}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="label" htmlFor="gv">{t('checkout.governorate')} *</label>
                  <select id="gv" className="input" required value={form.governorate_id} onChange={(e) => set('governorate_id', e.target.value)}>
                    <option value="">{t('checkout.selectGovernorate')}</option>
                    {govs.map((g) => <option key={g.id} value={g.id}>{pick(g, 'name', lang)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="ar">{t('checkout.city')} *</label>
                  {areas.length ? (
                    <select id="ar" className="input" required value={form.area_id} onChange={(e) => set('area_id', e.target.value)}>
                      <option value="">{t('checkout.selectArea')}</option>
                      {areas.map((a) => <option key={a.id} value={a.id}>{pick(a, 'name', lang)}{a.fee !== null && gov && Number(a.fee) !== Number(gov.fee) ? ` (${money(a.fee, lang)})` : ''}</option>)}
                    </select>
                  ) : (
                    <input id="ar" className="input" required minLength={2} maxLength={80} disabled={!form.governorate_id} value={form.city} onChange={(e) => set('city', e.target.value)} />
                  )}
                  {fieldErr === 'INVALID_AREA' && <p className="mt-1 text-sm font-semibold text-brand">{t('err.INVALID_AREA')}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="ad">{t('checkout.address')} *</label>
                  <textarea id="ad" className="input min-h-24" required minLength={5} maxLength={300} autoComplete="street-address" placeholder={t('checkout.addressHint')} value={form.address} onChange={(e) => set('address', e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="nt">{t('checkout.notes')} <span className="font-normal text-ink-soft">({t('common.optional')})</span></label>
                  <textarea id="nt" className="input min-h-20" maxLength={500} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
                </div>
              </div>
              {eta && <p className="mt-4 rounded-2xl bg-blush px-4 py-3 text-sm font-semibold">🚚 {t('checkout.eta', { eta })}</p>}
            </fieldset>

            <fieldset className="card p-6 md:p-8">
              <legend className="sr-only">{t('checkout.payment')}</legend>
              <h2 aria-hidden className="font-display mb-5 text-2xl font-extrabold"><span className="me-2 inline-grid h-8 w-8 place-items-center rounded-full bg-brand text-base text-cream">3</span>{t('checkout.payment')}</h2>
              <div className="grid gap-3" role="radiogroup">
                {methods.map((m) => (
                  <label key={m} className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition ${method === m ? 'border-brand bg-brand/5' : 'border-line hover:border-ink/40'}`}>
                    <input type="radio" name="pm" className="mt-1 h-5 w-5 accent-[#DB2429]" checked={method === m} onChange={() => setMethod(m)} />
                    <span className="flex-1">
                      <span className="flex items-center gap-2 font-bold">{m === 'cod' ? <Banknote className="h-5 w-5 text-brand" /> : <CreditCard className="h-5 w-5 text-brand" />}{t(`checkout.${m}`)}</span>
                      <span className="mt-1 block text-sm text-ink-soft">{pick(pay, `${m}_note`, lang)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card space-y-5 border-2 border-ink p-6">
              <h2 className="font-display text-2xl font-extrabold">{t('checkout.summary')}</h2>
              <ul className="max-h-72 space-y-3 overflow-y-auto pt-2.5">
                {shownCalc?.lines.map((l) => (
                  <li key={`${l.product_id}:${l.variant_id}`} className="flex items-center gap-3">
                    <span className="relative shrink-0">
                      <img src={mediaUrl(l.image_url)} alt="" className="h-16 w-14 rounded-xl bg-blush object-cover" />
                      <span className="absolute -end-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-ink px-1 text-xs font-bold text-cream">{l.quantity}</span>
                    </span>
                    <span className="min-w-0 flex-1 text-sm"><span className="block truncate font-bold">{pick(l, 'name', lang)}</span>{(l.variant_en || l.variant_ar) && <span className="text-ink-soft">{pick(l, 'variant', lang)}</span>}</span>
                    <span className="text-sm font-bold">{money(l.line_total, lang)}</span>
                  </li>
                ))}
              </ul>
              <CouponBox />
              {shownCalc && <Totals calc={shownCalc} showShipping />}
              {shownCalc && shownCalc.errors.filter((e) => !['INVALID_GOVERNORATE', 'INVALID_AREA'].includes(e.code)).length > 0 && (
                <p className="rounded-xl bg-brand/10 p-3 text-sm font-semibold text-brand">{t('cart.stockIssue')} <Link className="underline" to="/cart">{t('cart.viewCart')}</Link></p>
              )}
              {error && <p role="alert" className="rounded-xl bg-brand/10 p-3 text-sm font-semibold text-brand">{errText(error)}</p>}
              <button disabled={busy || !shownCalc || shownCalc.errors.some((e) => !['INVALID_GOVERNORATE', 'INVALID_AREA'].includes(e.code))} className="btn-primary w-full !py-4 !text-base">
                {busy ? <><Loader2 className="h-5 w-5 animate-spin" />{t('checkout.placing')}</> : method === 'paymob' ? <><Lock className="h-4 w-4" />{t('checkout.payNow')}</> : t('checkout.place')}
              </button>
              <p className="text-center text-xs leading-6 text-ink-soft">
                {t('checkout.agree')}{' '}
                <Link to="/pages/terms" target="_blank" className="font-semibold text-brand underline underline-offset-2">{t('policy.terms')}</Link>{lang === 'ar' ? '،' : ','}{' '}
                <Link to="/pages/privacy" target="_blank" className="font-semibold text-brand underline underline-offset-2">{t('policy.privacy')}</Link>{' '}
                {t('checkout.and')}{lang === 'ar' ? '' : ' '}
                <Link to="/pages/returns" target="_blank" className="font-semibold text-brand underline underline-offset-2">{t('policy.returns')}</Link>.
              </p>
              <p className="flex items-center justify-center gap-2 text-xs text-ink-soft"><Lock className="h-3.5 w-3.5" />{t('checkout.secure')}</p>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
