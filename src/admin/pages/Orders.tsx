import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Download, Loader2, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, money, waLink } from '@/lib/format';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/lib/types';
import { Badge, PageHeader, STATUS_TONE, useL } from '../ui';
import { NEW_ORDER_EVENT } from '../OrderAlerts';
import { SocialIcon } from '@/components/store/ui';

const PAGE = 25;

export default function Orders() {
  const { t, lang } = useI18n();
  const L = useL();
  const [rows, setRows] = useState<any[] | null>(null);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(0);
  const [q, setQ] = useState('');
  const [qApplied, setQApplied] = useState('');
  const [status, setStatus] = useState('');
  const [pay, setPay] = useState('');
  const [method, setMethod] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const build = useCallback((sel: string, opts?: any) => {
    let query = supabase.from('orders').select(sel, opts).order('created_at', { ascending: false });
    const s = qApplied.trim();
    if (s) {
      const digits = s.replace(/\D/g, '');
      const ors = [`order_number.ilike.%${s.replace(/[%,()]/g, '')}%`, `customer_name.ilike.%${s.replace(/[%,()]/g, '')}%`];
      if (digits.length >= 3) ors.push(`phone.ilike.%${digits}%`);
      query = query.or(ors.join(','));
    }
    if (status) query = query.eq('status', status);
    if (pay) query = query.eq('payment_status', pay);
    if (method) query = query.eq('payment_method', method);
    if (from) query = query.gte('created_at', new Date(from).toISOString());
    if (to) { const d = new Date(to); d.setDate(d.getDate() + 1); query = query.lt('created_at', d.toISOString()); }
    return query;
  }, [qApplied, status, pay, method, from, to]);

  useEffect(() => { setPage(0); }, [qApplied, status, pay, method, from, to]);
  // a new order refreshes the list in place
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((n) => n + 1);
    window.addEventListener(NEW_ORDER_EVENT, on);
    return () => window.removeEventListener(NEW_ORDER_EVENT, on);
  }, []);
  useEffect(() => { setRows(null); }, [build, page]);
  useEffect(() => {
    build('id,order_number,customer_name,phone,created_at,total,shipping_fee,payment_method,payment_status,status,order_items(product_name_en,product_name_ar,quantity)', { count: 'exact' })
      .range(page * PAGE, page * PAGE + PAGE - 1)
      .then(({ data, count: c }: any) => { setRows(data ?? []); setCount(c ?? 0); });
  }, [build, page, tick]);

  const exportCsv = async () => {
    const { data } = await build('order_number,created_at,customer_name,phone,governorate_name,area_name,address,subtotal,promo_discount,coupon_code,coupon_discount,shipping_fee,total,payment_method,payment_status,status').limit(5000);
    if (!data?.length) return;
    const cols = Object.keys(data[0]);
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '﻿' + [cols.join(','), ...data.map((r: any) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const pages = Math.max(1, Math.ceil(count / PAGE));
  return (
    <div>
      <PageHeader title={t('a.orders')} sub={`${count} ${L('orders', 'طلب')}`} actions={<button onClick={exportCsv} className="a-btn-ghost"><Download className="h-4 w-4" />CSV</button>} />
      <div className="a-card mb-4 grid gap-3 p-4 md:grid-cols-6">
        <form className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 md:col-span-2" onSubmit={(e) => { e.preventDefault(); setQApplied(q); }}>
          <Search className="h-4 w-4 text-slate-400" />
          <input className="flex-1 py-2 text-sm outline-none" placeholder={L('Order #, phone or name', 'رقم الطلب، الموبايل أو الاسم')} value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => setQApplied(q)} />
        </form>
        <select className="a-input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('a.status')}>
          <option value="">{t('a.status')}: {t('a.all')}</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select>
        <select className="a-input" value={pay} onChange={(e) => setPay(e.target.value)} aria-label={t('a.payment')}>
          <option value="">{t('a.payment')}: {t('a.all')}</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{t(`pay.${s}`)}</option>)}
        </select>
        <select className="a-input" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="method">
          <option value="">{L('Method', 'الطريقة')}: {t('a.all')}</option>
          <option value="cod">COD</option><option value="paymob">Paymob</option>
        </select>
        <div className="flex items-center gap-1">
          <input type="date" className="a-input !px-2" value={from} onChange={(e) => setFrom(e.target.value)} aria-label={t('a.from')} />
          <input type="date" className="a-input !px-2" value={to} onChange={(e) => setTo(e.target.value)} aria-label={t('a.to')} />
        </div>
      </div>

      <div className="a-card overflow-x-auto">
        <table className="w-full min-w-[960px]">
          <thead className="border-b border-slate-200 bg-slate-50/60"><tr>
            <th className="a-th">{t('a.order')}</th><th className="a-th">{t('a.customer')}</th><th className="a-th">{t('a.date')}</th>
            <th className="a-th">{L('Products', 'المنتجات')}</th><th className="a-th">{t('a.total')}</th><th className="a-th">{t('a.payment')}</th>
            <th className="a-th">{t('a.status')}</th><th className="a-th" />
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!rows ? <tr><td colSpan={8} className="a-td"><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" /></td></tr>
              : !rows.length ? <tr><td colSpan={8} className="a-td py-10 text-center text-slate-400">{t('a.noResults')}</td></tr>
                : rows.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="a-td"><Link to={`/admin/orders/${o.id}`} className="font-semibold text-slate-900 hover:text-brand">{o.order_number}</Link></td>
                    <td className="a-td"><p className="font-medium">{o.customer_name}</p><p className="text-xs text-slate-500" dir="ltr">{o.phone}</p></td>
                    <td className="a-td whitespace-nowrap text-slate-500">{date(o.created_at, lang, true)}</td>
                    <td className="a-td max-w-[220px] truncate text-xs text-slate-600" title={o.order_items.map((i: any) => `${i.quantity}× ${i.product_name_en}`).join(', ')}>
                      {o.order_items.map((i: any) => `${i.quantity}× ${lang === 'ar' ? i.product_name_ar : i.product_name_en}`).join('، ')}
                    </td>
                    <td className="a-td whitespace-nowrap font-semibold">{money(o.total, lang)}<p className="text-xs font-normal text-slate-400">{L('Ship', 'شحن')} {money(o.shipping_fee, lang)}</p></td>
                    <td className="a-td"><Badge tone={STATUS_TONE[o.payment_status]}>{t(`pay.${o.payment_status}`)}</Badge><p className="mt-0.5 text-[11px] uppercase text-slate-400">{o.payment_method}</p></td>
                    <td className="a-td"><Badge tone={STATUS_TONE[o.status]}>{t(`status.${o.status}`)}</Badge></td>
                    <td className="a-td">
                      <a href={waLink(o.phone)} target="_blank" rel="noopener noreferrer" className="inline-grid h-8 w-8 place-items-center rounded-lg text-emerald-600 hover:bg-emerald-50" aria-label="WhatsApp"><SocialIcon platform="whatsapp" className="h-4 w-4" /></a>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-end gap-2 text-sm">
        <span className="text-slate-500">{page + 1} / {pages}</span>
        <button disabled={page === 0} onClick={() => setPage(page - 1)} className="a-btn-ghost !p-2" aria-label="prev"><ChevronLeft className="h-4 w-4 rtl:rotate-180" /></button>
        <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className="a-btn-ghost !p-2" aria-label="next"><ChevronRight className="h-4 w-4 rtl:rotate-180" /></button>
      </div>
    </div>
  );
}
