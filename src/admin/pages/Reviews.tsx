import { useEffect, useState } from 'react';
import { Check, Home, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, pick } from '@/lib/format';
import { Stars } from '@/components/store/ui';
import { Badge, EntityManager, useL } from '../ui';

export default function Reviews() {
  const { lang, t } = useI18n();
  const L = useL();
  const [status, setStatus] = useState('pending');
  const [products, setProducts] = useState<{ value: string; label: string }[]>([]);
  const [key, setKey] = useState(0);
  useEffect(() => {
    supabase.from('products').select('id,name_en,name_ar').order('sort_order').then(({ data }) => setProducts((data ?? []).map((p) => ({ value: p.id, label: pick(p, 'name', lang) }))));
  }, [lang]);
  const setRow = async (id: string, patch: Record<string, unknown>, reload: () => void) => {
    const { error } = await supabase.from('reviews').update(patch).eq('id', id);
    if (error) toast.error(error.message); else reload();
  };
  const tone: Record<string, any> = { pending: 'amber', approved: 'green', rejected: 'red' };
  const label: Record<string, string> = { pending: L('Pending', 'قيد المراجعة'), approved: L('Approved', 'متوافق عليه'), rejected: L('Rejected', 'مرفوض') };
  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-xl border border-slate-300 bg-white p-0.5 w-fit">
        {['pending', 'approved', 'rejected', ''].map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${status === s ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{s ? label[s] : t('a.all')}</button>
        ))}
      </div>
      <EntityManager
        key={status} reloadKey={key}
        table="reviews" title={t('a.reviews')} orderBy="created_at" ascending={false} searchKeys={['customer_name', 'body']}
        sub={L('Customer reviews appear only after approval. Tick "Show on homepage" to feature them.', 'التقييمات بتظهر بعد الموافقة بس. فعّلي "يظهر في الرئيسية" عشان يتعرض في الصفحة الرئيسية.')}
        filter={status ? (q: any) => q.eq('status', status) : undefined}
        defaults={{ rating: 5, status: 'approved', show_on_home: false }}
        fields={[
          { key: 'customer_name', label: L('Customer name', 'اسم العميلة'), type: 'text', required: true },
          { key: 'rating', label: L('Rating (1–5)', 'التقييم (١–٥)'), type: 'number', required: true },
          { key: 'body', label: L('Review', 'التقييم'), type: 'textarea', required: true },
          { key: 'product_id', label: L('Product (optional)', 'المنتج (اختياري)'), type: 'select', options: products },
          { key: 'status', label: t('a.status'), type: 'select', required: true, options: Object.entries(label).map(([value, l]) => ({ value, label: l })) },
          { key: 'photo_url', label: L('Customer photo (optional)', 'صورة العميلة (اختياري)'), type: 'image' },
          { key: 'show_on_home', label: L('Show on homepage', 'يظهر في الرئيسية'), type: 'bool' },
        ]}
        columns={[
          { label: L('Review', 'التقييم'), render: (r: any) => <div className="max-w-md"><div className="flex items-center gap-2"><b>{r.customer_name}</b><Stars value={r.rating} size={12} /></div><p className="mt-1 line-clamp-2 text-xs text-slate-600">{r.body}</p></div> },
          { label: L('Product', 'المنتج'), render: (r: any) => <span className="text-xs">{products.find((p) => p.value === r.product_id)?.label || '—'}</span> },
          { label: t('a.date'), render: (r: any) => <span className="text-xs text-slate-500">{date(r.created_at, lang)}</span> },
          { label: t('a.status'), render: (r: any) => <div className="flex gap-1"><Badge tone={tone[r.status]}>{label[r.status]}</Badge>{r.show_on_home && <Badge tone="violet"><Home className="h-3 w-3" /></Badge>}</div> },
        ]}
        extraActions={(r: any, reload) => <>
          {r.status !== 'approved' && <button title={L('Approve', 'موافقة')} onClick={() => setRow(r.id, { status: 'approved' }, () => { reload(); setKey((k) => k + 1); })} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"><Check className="h-4 w-4" /></button>}
          {r.status !== 'rejected' && <button title={L('Reject', 'رفض')} onClick={() => setRow(r.id, { status: 'rejected', show_on_home: false }, reload)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><X className="h-4 w-4" /></button>}
          {r.status === 'approved' && <button title={L('Toggle homepage', 'الرئيسية')} onClick={() => setRow(r.id, { show_on_home: !r.show_on_home }, reload)} className={`rounded-lg p-2 hover:bg-violet-50 ${r.show_on_home ? 'text-violet-600' : 'text-slate-400'}`}><Home className="h-4 w-4" /></button>}
        </>}
      />
    </div>
  );
}
