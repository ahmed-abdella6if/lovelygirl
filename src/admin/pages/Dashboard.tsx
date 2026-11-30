import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, Package, ShoppingCart, TrendingUp, Users, Wallet, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, money, num, pick } from '@/lib/format';
import { Badge, PageHeader, STATUS_TONE, can, useAdmin } from '../ui';

type Range = 'today' | '7d' | '30d' | 'year' | 'custom';

function rangeDates(r: Range, from: string, to: string) {
  const now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  const end = new Date(now); end.setHours(24, 0, 0, 0);
  if (r === '7d') start.setDate(start.getDate() - 6);
  if (r === '30d') start.setDate(start.getDate() - 29);
  if (r === 'year') { start.setMonth(0, 1); }
  if (r === 'custom' && from && to) {
    const f = new Date(from); f.setHours(0, 0, 0, 0);
    const tt = new Date(to); tt.setHours(24, 0, 0, 0);
    return { from: f, to: tt };
  }
  return { from: start, to: end };
}

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { role } = useAdmin();
  const [range, setRange] = useState<Range>('30d');
  const [cf, setCf] = useState('');
  const [ct, setCt] = useState('');
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState('');
  const { from, to } = useMemo(() => rangeDates(range, cf, ct), [range, cf, ct]);

  useEffect(() => {
    setD(null);
    supabase.rpc('admin_dashboard', { p_from: from.toISOString(), p_to: to.toISOString() }).then(({ data, error }) => {
      if (error) setErr(error.message); else setD(data);
    });
  }, [from, to]);

  const series = useMemo(() => {
    if (!d) return [];
    const map = new Map<string, any>((d.series || []).map((x: any) => [x.day, x]));
    const days = Math.min(400, Math.ceil((to.getTime() - from.getTime()) / 864e5));
    const out = [];
    for (let i = 0; i < days; i++) {
      const day = new Date(from.getTime() + i * 864e5);
      const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
      const x = map.get(key);
      out.push({ day: key, label: new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' }).format(day), revenue: Number(x?.revenue || 0), orders: Number(x?.orders || 0) });
    }
    return out;
  }, [d, from, to, lang]);

  const ranges: [Range, string][] = [['today', t('a.today')], ['7d', t('a.7d')], ['30d', t('a.30d')], ['year', t('a.year')], ['custom', t('a.custom')]];
  const kpis = d ? [
    { label: t('a.revenue'), value: money(d.revenue, lang), icon: Wallet, tone: 'bg-brand text-white' },
    { label: t('a.totalOrders'), value: num(d.orders, lang), icon: ShoppingCart, tone: 'bg-sky-50 text-sky-700' },
    { label: t('a.pendingOrders'), value: num(d.pending, lang), icon: Clock, tone: 'bg-amber-50 text-amber-700' },
    { label: t('a.completed'), value: num(d.completed, lang), icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: t('a.cancelled'), value: num(d.cancelled, lang), icon: XCircle, tone: 'bg-red-50 text-red-700' },
    { label: t('a.avgOrder'), value: money(d.avg_order, lang), icon: TrendingUp, tone: 'bg-violet-50 text-violet-700' },
    { label: t('a.totalCustomers'), value: num(d.customers, lang), icon: Users, tone: 'bg-slate-100 text-slate-700' },
    { label: t('a.totalProducts'), value: num(d.products, lang), icon: Package, tone: 'bg-slate-100 text-slate-700' },
  ] : [];

  return (
    <div>
      <PageHeader title={t('a.dashboard')} sub={`${date(from, lang)} – ${date(new Date(to.getTime() - 1), lang)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-300 bg-white p-0.5">
              {ranges.map(([k, l]) => (
                <button key={k} onClick={() => setRange(k)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${range === k ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{l}</button>
              ))}
            </div>
            {range === 'custom' && (
              <div className="flex items-center gap-1 text-xs">
                <input type="date" className="a-input !w-auto !py-1.5" value={cf} onChange={(e) => setCf(e.target.value)} aria-label={t('a.from')} />
                <span>→</span>
                <input type="date" className="a-input !w-auto !py-1.5" value={ct} onChange={(e) => setCt(e.target.value)} aria-label={t('a.to')} />
              </div>
            )}
          </div>
        } />
      {err && <p className="a-card mb-4 p-4 text-sm text-red-700">{err}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {d ? kpis.map((k) => (
          <div key={k.label} className="a-card flex items-center gap-3 p-4">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${k.tone}`}><k.icon className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="truncate text-xs font-medium text-slate-500">{k.label}</p><p className="truncate text-lg font-bold">{k.value}</p></div>
          </div>
        )) : Array.from({ length: 8 }).map((_, i) => <div key={i} className="a-card h-[76px] animate-pulse bg-slate-100" />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="a-card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">{t('a.salesChart')}</h2>
          <div className="h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: 0, right: 8, top: 8 }}>
                <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#DB2429" stopOpacity={0.25} /><stop offset="100%" stopColor="#DB2429" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} minTickGap={24} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} width={56} />
                <Tooltip formatter={(v: any, n: any) => (n === 'revenue' ? [money(v, lang), t('a.revenue')] : [v, t('a.totalOrders')])} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="revenue" stroke="#DB2429" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="a-card p-5">
          <h2 className="mb-4 font-bold">{t('a.bestSellers')}</h2>
          {!d?.best_sellers?.length ? <p className="text-sm text-slate-400">{t('a.noResults')}</p> : (
            <ol className="space-y-3">
              {d.best_sellers.map((b: any, i: number) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{pick(b, 'name', lang)}</span>
                  <span className="text-slate-500">×{b.qty}</span>
                  <span className="w-24 text-end font-semibold">{money(b.revenue, lang)}</span>
                </li>
              ))}
            </ol>
          )}
          <h2 className="mb-3 mt-8 flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4 text-amber-500" />{t('a.lowStock')} {d && <Badge tone="amber">{d.low_stock_count}</Badge>}</h2>
          {!d?.low_stock?.length ? <p className="text-sm text-slate-400">{t('a.noResults')}</p> : (
            <ul className="space-y-2 text-sm">
              {d.low_stock.map((p: any) => (
                <li key={p.id} className="flex justify-between gap-2">
                  {can(role, 'catalog') ? <Link to={`/admin/products/${p.id}`} className="truncate hover:text-brand">{pick(p, 'name', lang)}</Link> : <span className="truncate">{pick(p, 'name', lang)}</span>}
                  <Badge tone={p.stock === 0 ? 'red' : 'amber'}>{p.stock}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="a-card mt-6 overflow-x-auto">
        <div className="flex items-center justify-between p-5 pb-3"><h2 className="font-bold">{t('a.recentOrders')}</h2>{can(role, 'orders') && <Link to="/admin/orders" className="text-sm font-semibold text-brand">{lang === 'ar' ? 'كل الطلبات' : 'All orders'} →</Link>}</div>
        <table className="w-full min-w-[640px]">
          <thead className="border-y border-slate-200 bg-slate-50/60"><tr>
            <th className="a-th">{t('a.order')}</th><th className="a-th">{t('a.customer')}</th><th className="a-th">{t('a.date')}</th>
            <th className="a-th">{t('a.status')}</th><th className="a-th">{t('a.payment')}</th><th className="a-th text-end">{t('a.total')}</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {(d?.recent || []).map((o: any) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="a-td font-semibold">{can(role, 'orders') ? <Link className="hover:text-brand" to={`/admin/orders/${o.id}`}>{o.order_number}</Link> : o.order_number}</td>
                <td className="a-td">{o.customer_name}</td>
                <td className="a-td text-slate-500">{date(o.created_at, lang, true)}</td>
                <td className="a-td"><Badge tone={STATUS_TONE[o.status]}>{t(`status.${o.status}`)}</Badge></td>
                <td className="a-td"><Badge tone={STATUS_TONE[o.payment_status]}>{t(`pay.${o.payment_status}`)}</Badge> <span className="text-xs text-slate-400">{o.payment_method.toUpperCase()}</span></td>
                <td className="a-td text-end font-semibold">{money(o.total, lang)}</td>
              </tr>
            ))}
            {d && !d.recent?.length && <tr><td colSpan={6} className="a-td py-8 text-center text-slate-400">{t('a.noResults')}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
