import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Loader2, Printer, RefreshCw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { supabase, mediaUrl } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { date, money, pick, waLink } from '@/lib/format';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/lib/types';
import { adminFetch, Badge, PageHeader, STATUS_TONE, useL } from '../ui';
import { SocialIcon } from '@/components/store/ui';

export default function OrderDetail() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const L = useL();
  const { settings } = useStore();
  const [o, setO] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [hist, setHist] = useState<any[]>([]);
  const [pays, setPays] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [payStatus, setPayStatus] = useState('');
  const [note, setNote] = useState('');
  const [delivery, setDelivery] = useState<any>(null);
  const [internal, setInternal] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    const [a, b, c, d] = await Promise.all([
      supabase.from('orders').select('*').eq('id', id!).single(),
      supabase.from('order_items').select('*').eq('order_id', id!),
      supabase.from('order_status_history').select('*').eq('order_id', id!).order('created_at', { ascending: false }),
      supabase.from('payments').select('*').eq('order_id', id!).order('created_at', { ascending: false }),
    ]);
    if (a.error) { toast.error(a.error.message); return; }
    setO(a.data); setItems(b.data ?? []); setHist(c.data ?? []); setPays(d.data ?? []);
    setStatus(a.data.status); setPayStatus(a.data.payment_status); setInternal(a.data.internal_notes || '');
    setDelivery({ customer_name: a.data.customer_name, phone: a.data.phone, email: a.data.email || '', address: a.data.address, area_name: a.data.area_name, governorate_name: a.data.governorate_name, customer_notes: a.data.customer_notes || '' });
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const updateStatus = async (s?: string) => {
    setBusy('status');
    const { error } = await supabase.rpc('admin_update_order', {
      p_order: id, p_status: (s ?? status) !== o.status ? (s ?? status) : null,
      p_payment_status: payStatus !== o.payment_status && !s ? payStatus : null, p_note: note || null,
    });
    setBusy('');
    if (error) { toast.error(error.message); return; }
    toast.success(t('a.saved')); setNote(''); load();
  };
  const saveDelivery = async () => {
    setBusy('delivery');
    const { error } = await supabase.from('orders').update({ ...delivery, email: delivery.email || null, customer_notes: delivery.customer_notes || null }).eq('id', id!);
    setBusy('');
    if (error) toast.error(error.message); else { toast.success(t('a.saved')); load(); }
  };
  const saveInternal = async () => {
    setBusy('internal');
    const { error } = await supabase.from('orders').update({ internal_notes: internal || null }).eq('id', id!);
    setBusy('');
    if (error) toast.error(error.message); else toast.success(t('a.saved'));
  };
  const recheck = async () => {
    setBusy('paymob');
    try { const r = await adminFetch('/api/admin/paymob', { method: 'POST', body: JSON.stringify({ order_number: o.order_number }) }); toast.success(`Paymob: ${r.outcome}`); load(); }
    catch (e) { toast.error((e as Error).message); }
    setBusy('');
  };

  if (!o || !delivery) return <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-slate-400" />;
  const storeName = pick(settings.general, 'store_name', lang) || 'Lovely Girl';
  const waMsg = lang === 'ar' ? `أهلاً ${o.customer_name}! بخصوص طلبك ${o.order_number} من ${storeName}` : `Hi ${o.customer_name}! About your ${storeName} order ${o.order_number}`;

  return (
    <div>
      <div className="no-print">
        <Link to="/admin/orders" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t('a.orders')}</Link>
        <PageHeader title={o.order_number} sub={date(o.created_at, lang, true)} actions={<>
          <a href={waLink(o.phone, waMsg)} target="_blank" rel="noopener noreferrer" className="a-btn border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"><SocialIcon platform="whatsapp" className="h-4 w-4" />WhatsApp</a>
          <button onClick={() => window.print()} className="a-btn-ghost"><Printer className="h-4 w-4" />{L('Print invoice', 'طباعة الفاتورة')}</button>
          {!['cancelled', 'returned'].includes(o.status) && (
            <button onClick={() => { if (confirm(L('Cancel this order? Stock will be returned.', 'إلغاء الطلب؟ المخزون هيرجع.'))) updateStatus('cancelled'); }} className="a-btn-danger"><Ban className="h-4 w-4" />{L('Cancel order', 'إلغاء الطلب')}</button>
          )}
        </>} />
      </div>

      <div className="no-print grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="a-card overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50/60"><tr><th className="a-th">{L('Item', 'المنتج')}</th><th className="a-th">{t('a.price')}</th><th className="a-th">{L('Qty', 'الكمية')}</th><th className="a-th text-end">{t('a.total')}</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((i) => (
                  <tr key={i.id}>
                    <td className="a-td"><div className="flex items-center gap-3">{i.image_url && <img src={mediaUrl(i.image_url)} alt="" className="h-12 w-10 rounded-lg object-cover" />}<div><p className="font-medium">{lang === 'ar' ? i.product_name_ar : i.product_name_en}</p><p className="text-xs text-slate-500">{[i.variant_name, i.sku].filter(Boolean).join(' · ')}</p></div></div></td>
                    <td className="a-td">{money(i.unit_price, lang)}{Number(i.original_unit_price) > Number(i.unit_price) && <span className="ms-1 text-xs text-slate-400 line-through">{money(i.original_unit_price, lang)}</span>}</td>
                    <td className="a-td">{i.quantity}</td>
                    <td className="a-td text-end font-semibold">{money(i.line_total, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1.5 border-t border-slate-200 p-5 text-sm">
              <p className="flex justify-between"><span>{t('cart.subtotal')}</span><span>{money(o.subtotal, lang)}</span></p>
              {Number(o.promo_discount) > 0 && <p className="flex justify-between text-emerald-700"><span>{L('Promotion', 'عرض')}</span><span>− {money(o.promo_discount, lang)}</span></p>}
              {Number(o.coupon_discount) > 0 && <p className="flex justify-between text-emerald-700"><span>{L('Coupon', 'كوبون')} {o.coupon_code}</span><span>− {money(o.coupon_discount, lang)}</span></p>}
              <p className="flex justify-between"><span>{t('cart.shipping')}</span><span>{money(o.shipping_fee, lang)}</span></p>
              {Number(o.tax_total) > 0 && <p className="flex justify-between"><span>{t('cart.tax')}</span><span>{money(o.tax_total, lang)}</span></p>}
              <p className="flex justify-between pt-2 text-base font-bold"><span>{t('cart.total')}</span><span>{money(o.total, lang)}</span></p>
            </div>
          </div>

          <div className="a-card p-5">
            <h2 className="mb-4 font-bold">{L('Customer & delivery', 'العميل والتوصيل')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {([['customer_name', L('Name', 'الاسم')], ['phone', t('a.phone')], ['email', 'Email'], ['governorate_name', L('Governorate', 'المحافظة')], ['area_name', L('City / Area', 'المدينة / المنطقة')]] as const).map(([k, l]) => (
                <div key={k}><label className="a-label">{l}</label><input className="a-input" dir={k === 'phone' || k === 'email' ? 'ltr' : undefined} value={delivery[k]} onChange={(e) => setDelivery({ ...delivery, [k]: e.target.value })} /></div>
              ))}
              <div className="sm:col-span-2"><label className="a-label">{L('Address', 'العنوان')}</label><textarea className="a-input" value={delivery.address} onChange={(e) => setDelivery({ ...delivery, address: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className="a-label">{L('Customer notes', 'ملاحظات العميل')}</label><textarea className="a-input" value={delivery.customer_notes} onChange={(e) => setDelivery({ ...delivery, customer_notes: e.target.value })} /></div>
            </div>
            <div className="mt-4 flex justify-end"><button onClick={saveDelivery} disabled={busy === 'delivery'} className="a-btn-primary"><Save className="h-4 w-4" />{t('a.save')}</button></div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="a-card space-y-4 p-5">
            <h2 className="font-bold">{t('a.status')}</h2>
            <div><label className="a-label">{L('Order status', 'حالة الطلب')}</label>
              <select className="a-input" value={status} onChange={(e) => setStatus(e.target.value)}>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}</select></div>
            <div><label className="a-label">{L('Payment status', 'حالة الدفع')} · {o.payment_method.toUpperCase()}</label>
              <select className="a-input" value={payStatus} onChange={(e) => setPayStatus(e.target.value)}>{PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{t(`pay.${s}`)}</option>)}</select>
              {o.payment_method === 'paymob' && payStatus === 'paid' && o.payment_status !== 'paid' && <p className="mt-1 text-xs text-amber-700">{L('Only mark Paymob orders paid after confirming in your Paymob dashboard.', 'متعلّميش طلب Paymob مدفوع غير بعد ما تتأكدي من لوحة Paymob.')}</p>}
            </div>
            <div><label className="a-label">{L('Note (saved in history)', 'ملاحظة (بتتسجل في السجل)')}</label><input className="a-input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <button disabled={busy === 'status' || (status === o.status && payStatus === o.payment_status)} onClick={() => updateStatus()} className="a-btn-primary w-full">{busy === 'status' && <Loader2 className="h-4 w-4 animate-spin" />}{L('Update', 'تحديث')}</button>
          </div>

          {o.payment_method === 'paymob' && (
            <div className="a-card p-5 text-sm">
              <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Paymob</h2>
                <button onClick={recheck} disabled={busy === 'paymob'} className="a-btn-ghost !py-1 text-xs"><RefreshCw className={`h-3.5 w-3.5 ${busy === 'paymob' ? 'animate-spin' : ''}`} />{L('Re-check', 'إعادة التحقق')}</button></div>
              {pays.map((p) => (
                <div key={p.id} className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="flex justify-between"><span>{t('a.status')}</span><Badge tone={STATUS_TONE[p.status]}>{p.status}</Badge></p>
                  <p className="flex justify-between"><span>{L('Transaction', 'المعاملة')}</span><span className="font-mono">{p.provider_transaction_id || '—'}</span></p>
                  <p className="flex justify-between"><span>Paymob order</span><span className="font-mono">{p.provider_order_id || '—'}</span></p>
                  <p className="flex justify-between"><span>{L('Env', 'البيئة')}</span><span>{p.environment || '—'}</span></p>
                  {p.failure_reason && <p className="text-red-600">{p.failure_reason}</p>}
                </div>
              ))}
            </div>
          )}

          <div className="a-card p-5">
            <h2 className="mb-3 font-bold">{L('Internal notes', 'ملاحظات داخلية')}</h2>
            <textarea className="a-input min-h-24" value={internal} onChange={(e) => setInternal(e.target.value)} placeholder={L('Only visible to admins', 'بتظهر للمشرفين بس')} />
            <div className="mt-3 flex justify-end"><button onClick={saveInternal} disabled={busy === 'internal'} className="a-btn-ghost"><Save className="h-4 w-4" />{t('a.save')}</button></div>
          </div>

          <div className="a-card p-5">
            <h2 className="mb-3 font-bold">{L('History', 'السجل')}</h2>
            <ol className="space-y-3 border-s-2 border-slate-200 ps-4">
              {hist.map((h) => (
                <li key={h.id} className="relative text-sm">
                  <span className="absolute -start-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand" />
                  <p><span className="text-slate-500">{h.field === 'status' ? L('Order', 'الطلب') : L('Payment', 'الدفع')}:</span> {h.old_value && <>{t(`${h.field === 'status' ? 'status' : 'pay'}.${h.old_value}`)} → </>}<b>{t(`${h.field === 'status' ? 'status' : 'pay'}.${h.new_value}`)}</b></p>
                  {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
                  <p className="text-xs text-slate-400">{date(h.created_at, lang, true)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* printable invoice */}
      <div className="hidden print:block">
        <div className="flex items-start justify-between border-b-2 border-black pb-4">
          <div><img src={settings.general?.logo_url || '/brand/logo.png'} alt="" className="h-16 w-auto" /><p className="mt-2 text-sm">{[settings.contact?.phone, settings.contact?.email].filter(Boolean).join(' · ')}</p></div>
          <div className="text-end"><h1 className="text-2xl font-bold">{L('INVOICE', 'فاتورة')}</h1><p>{o.order_number}</p><p className="text-sm">{date(o.created_at, lang, true)}</p></div>
        </div>
        <div className="my-4 text-sm"><p className="font-bold">{o.customer_name} · <span dir="ltr">{o.phone}</span></p><p>{o.governorate_name} — {o.area_name}</p><p>{o.address}</p></div>
        <table className="w-full text-sm"><thead><tr className="border-b border-black"><th className="py-2 text-start">{L('Item', 'المنتج')}</th><th className="text-start">{L('Qty', 'الكمية')}</th><th className="text-start">{t('a.price')}</th><th className="text-end">{t('a.total')}</th></tr></thead>
          <tbody>{items.map((i) => <tr key={i.id} className="border-b border-slate-300"><td className="py-2">{lang === 'ar' ? i.product_name_ar : i.product_name_en} {i.variant_name && `(${i.variant_name})`}</td><td>{i.quantity}</td><td>{money(i.unit_price, lang)}</td><td className="text-end">{money(i.line_total, lang)}</td></tr>)}</tbody></table>
        <div className="ms-auto mt-4 w-64 space-y-1 text-sm">
          <p className="flex justify-between"><span>{t('cart.subtotal')}</span><span>{money(o.subtotal, lang)}</span></p>
          {Number(o.promo_discount) + Number(o.coupon_discount) > 0 && <p className="flex justify-between"><span>{t('cart.discount')}</span><span>− {money(Number(o.promo_discount) + Number(o.coupon_discount), lang)}</span></p>}
          <p className="flex justify-between"><span>{t('cart.shipping')}</span><span>{money(o.shipping_fee, lang)}</span></p>
          <p className="flex justify-between border-t border-black pt-1 text-base font-bold"><span>{t('cart.total')}</span><span>{money(o.total, lang)}</span></p>
          <p className="pt-2 text-xs">{t(`method.${o.payment_method}`)} · {t(`pay.${o.payment_status}`)}</p>
        </div>
      </div>
    </div>
  );
}
