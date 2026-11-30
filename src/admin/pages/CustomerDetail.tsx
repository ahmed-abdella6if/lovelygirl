import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Mail, MapPin, Phone, Save } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, money, waLink } from '@/lib/format';
import { SocialIcon } from '@/components/store/ui';
import { Badge, PageHeader, STATUS_TONE, useL } from '../ui';

export default function CustomerDetail() {
  const { id } = useParams();
  const { t, lang } = useI18n();
  const L = useL();
  const [c, setC] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [notes, setNotes] = useState('');
  useEffect(() => {
    supabase.from('customer_summary').select('*').eq('id', id!).single().then(({ data }) => { setC(data); setNotes(data?.internal_notes || ''); });
    supabase.from('orders').select('id,order_number,created_at,total,status,payment_status,payment_method').eq('customer_id', id!).order('created_at', { ascending: false }).then(({ data }) => setOrders(data ?? []));
  }, [id]);
  const save = async () => {
    const { error } = await supabase.from('customers').update({ internal_notes: notes || null }).eq('id', id!);
    if (error) toast.error(error.message); else toast.success(t('a.saved'));
  };
  if (!c) return <Loader2 className="mx-auto mt-20 h-6 w-6 animate-spin text-slate-400" />;
  return (
    <div>
      <Link to="/admin/customers" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t('a.customers')}</Link>
      <PageHeader title={c.full_name} sub={`${L('Customer since', 'عميلة من')} ${date(c.created_at, lang)}`} actions={<a href={waLink(c.phone)} target="_blank" rel="noopener noreferrer" className="a-btn border border-emerald-200 bg-emerald-50 text-emerald-700"><SocialIcon platform="whatsapp" className="h-4 w-4" />WhatsApp</a>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="a-card grid grid-cols-2 gap-4 p-5">
            <div><p className="text-xs text-slate-500">{L('Orders', 'الطلبات')}</p><p className="text-2xl font-bold">{c.orders_count}</p></div>
            <div><p className="text-xs text-slate-500">{L('Total spent', 'إجمالي الإنفاق')}</p><p className="text-2xl font-bold">{money(c.total_spent, lang)}</p></div>
          </div>
          <div className="a-card space-y-2 p-5 text-sm">
            <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /><a href={`tel:${c.phone}`} dir="ltr">{c.phone}</a></p>
            {c.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" />{c.email}</p>}
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-slate-400" />{[c.governorate, c.city, c.address].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="a-card p-5">
            <h2 className="mb-2 font-bold">{L('Internal notes', 'ملاحظات داخلية')}</h2>
            <textarea className="a-input min-h-28" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="mt-3 flex justify-end"><button onClick={save} className="a-btn-primary"><Save className="h-4 w-4" />{t('a.save')}</button></div>
          </div>
        </div>
        <div className="a-card overflow-x-auto lg:col-span-2">
          <h2 className="p-5 pb-3 font-bold">{L('Order history', 'سجل الطلبات')}</h2>
          <table className="w-full min-w-[560px]">
            <thead className="border-y border-slate-200 bg-slate-50/60"><tr><th className="a-th">{t('a.order')}</th><th className="a-th">{t('a.date')}</th><th className="a-th">{t('a.status')}</th><th className="a-th">{t('a.payment')}</th><th className="a-th text-end">{t('a.total')}</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="a-td"><Link className="font-semibold hover:text-brand" to={`/admin/orders/${o.id}`}>{o.order_number}</Link></td>
                <td className="a-td text-slate-500">{date(o.created_at, lang, true)}</td>
                <td className="a-td"><Badge tone={STATUS_TONE[o.status]}>{t(`status.${o.status}`)}</Badge></td>
                <td className="a-td"><Badge tone={STATUS_TONE[o.payment_status]}>{t(`pay.${o.payment_status}`)}</Badge></td>
                <td className="a-td text-end font-semibold">{money(o.total, lang)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
