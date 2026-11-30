import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, money } from '@/lib/format';
import { PageHeader, useL } from '../ui';

export default function Customers() {
  const { t, lang } = useI18n();
  const L = useL();
  const [rows, setRows] = useState<any[] | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('last_order_at');
  useEffect(() => {
    const h = setTimeout(async () => {
      let query = supabase.from('customer_summary').select('*').order(sort, { ascending: false, nullsFirst: false }).limit(300);
      const s = q.trim().replace(/[%,()]/g, '');
      if (s) query = query.or(`full_name.ilike.%${s}%,phone.ilike.%${s.replace(/\D/g, '') || s}%`);
      const { data } = await query;
      setRows(data ?? []);
    }, 250);
    return () => clearTimeout(h);
  }, [q, sort]);
  return (
    <div>
      <PageHeader title={t('a.customers')} sub={L('Customers are created automatically from orders (matched by phone).', 'العملاء بيتسجلوا أوتوماتيك من الطلبات (حسب رقم الموبايل).')} />
      <div className="a-card mb-4 flex flex-wrap gap-3 p-4">
        <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-slate-300 px-3"><Search className="h-4 w-4 text-slate-400" /><input className="flex-1 py-2 text-sm outline-none" placeholder={L('Name or phone', 'الاسم أو الموبايل')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="a-input !w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="last_order_at">{L('Latest order', 'آخر طلب')}</option><option value="total_spent">{L('Top spenders', 'الأكثر إنفاقًا')}</option>
          <option value="orders_count">{L('Most orders', 'الأكثر طلبات')}</option><option value="created_at">{L('Newest', 'الأحدث')}</option>
        </select>
      </div>
      <div className="a-card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-slate-200 bg-slate-50/60"><tr><th className="a-th">{t('a.name')}</th><th className="a-th">{t('a.phone')}</th><th className="a-th">{L('Location', 'المكان')}</th><th className="a-th">{L('Orders', 'الطلبات')}</th><th className="a-th">{L('Total spent', 'إجمالي الإنفاق')}</th><th className="a-th">{L('Last order', 'آخر طلب')}</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!rows ? <tr><td colSpan={6} className="a-td"><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" /></td></tr>
              : !rows.length ? <tr><td colSpan={6} className="a-td py-10 text-center text-slate-400">{t('a.noResults')}</td></tr>
                : rows.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="a-td"><Link to={`/admin/customers/${c.id}`} className="font-medium hover:text-brand">{c.full_name}</Link>{c.email && <p className="text-xs text-slate-400">{c.email}</p>}</td>
                    <td className="a-td" dir="ltr">{c.phone}</td>
                    <td className="a-td text-xs text-slate-500">{[c.governorate, c.city].filter(Boolean).join(' · ')}</td>
                    <td className="a-td">{c.orders_count}</td>
                    <td className="a-td font-semibold">{money(c.total_spent, lang)}</td>
                    <td className="a-td text-xs text-slate-500">{c.last_order_at ? date(c.last_order_at, lang) : '—'}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
