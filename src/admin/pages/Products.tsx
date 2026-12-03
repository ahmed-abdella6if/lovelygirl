import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { money, pick } from '@/lib/format';
import { Badge, PageHeader, Thumb, Toggle, useL } from '../ui';

export default function Products() {
  const { t, lang } = useI18n();
  const L = useL();
  const [rows, setRows] = useState<any[] | null>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [stockF, setStockF] = useState('');

  const load = async () => {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*, product_images(url,sort_order), product_categories(category_id), product_variants(stock,is_active), bundle_items:product_bundle_items!product_bundle_items_bundle_id_fkey(product_id,quantity,sort_order)').order('sort_order').order('created_at', { ascending: false }),
      supabase.from('categories').select('id,name_en,name_ar').order('sort_order'),
    ]);
    setRows(p.data ?? []); setCats(c.data ?? []);
  };
  useEffect(() => { load(); }, []);

  const stockOf = (p: any) => (p.product_variants?.filter((v: any) => v.is_active).length ? p.product_variants.filter((v: any) => v.is_active).reduce((s: number, v: any) => s + v.stock, 0) : p.stock);
  const shown = useMemo(() => (rows ?? []).filter((p) => {
    const s = q.trim().toLowerCase();
    if (s && ![p.name_en, p.name_ar, p.sku, p.slug].some((x) => x?.toLowerCase().includes(s))) return false;
    if (cat && !p.product_categories.some((c: any) => c.category_id === cat)) return false;
    if (stockF === 'out' && stockOf(p) > 0) return false;
    if (stockF === 'low' && !(stockOf(p) > 0 && stockOf(p) <= 5)) return false;
    return true;
  }), [rows, q, cat, stockF]);

  const quick = async (id: string, patch: Record<string, unknown>) => {
    setRows((r) => r!.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const { error } = await supabase.from('products').update(patch).eq('id', id);
    if (error) { toast.error(error.message); load(); }
  };
  const del = async (p: any) => {
    if (!confirm(L(`Delete "${p.name_en}"? Past orders keep their copy of the item.`, `حذف "${p.name_ar}"؟ الطلبات القديمة هتفضل محتفظة بنسخة المنتج.`))) return;
    const { error } = await supabase.from('products').delete().eq('id', p.id);
    if (error) toast.error(error.message); else load();
  };
  const duplicate = async (p: any) => {
    const { id, created_at, updated_at, product_images, product_categories, product_variants, bundle_items, sales_count, ...rest } = p;
    void created_at; void updated_at; void product_variants; void sales_count;
    const slug = `${p.slug}-copy-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await supabase.from('products').insert({ ...rest, slug, sku: null, is_active: false, name_en: `${p.name_en} (copy)`, name_ar: `${p.name_ar} (نسخة)` }).select('id').single();
    if (error) { toast.error(error.message); return; }
    if (product_images?.length) await supabase.from('product_images').insert(product_images.map((i: any) => ({ product_id: data.id, url: i.url, sort_order: i.sort_order })));
    if (product_categories?.length) await supabase.from('product_categories').insert(product_categories.map((c: any) => ({ product_id: data.id, category_id: c.category_id })));
    if (bundle_items?.length) await supabase.from('product_bundle_items').insert(bundle_items.map((b: any) => ({ bundle_id: data.id, product_id: b.product_id, quantity: b.quantity, sort_order: b.sort_order })));
    void id; toast.success(t('a.saved')); load();
  };

  return (
    <div>
      <PageHeader title={t('a.products')} sub={rows ? `${rows.length}` : ''} actions={<Link to="/admin/products/new" className="a-btn-primary"><Plus className="h-4 w-4" />{t('a.add')}</Link>} />
      <div className="a-card mb-4 grid gap-3 p-4 sm:grid-cols-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3"><Search className="h-4 w-4 text-slate-400" /><input className="flex-1 py-2 text-sm outline-none" placeholder={L('Name, SKU…', 'الاسم، الكود…')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="a-input" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t('a.categories')}: {t('a.all')}</option>{cats.map((c) => <option key={c.id} value={c.id}>{pick(c, 'name', lang)}</option>)}</select>
        <select className="a-input" value={stockF} onChange={(e) => setStockF(e.target.value)}><option value="">{t('a.stock')}: {t('a.all')}</option><option value="low">{t('a.lowStock')}</option><option value="out">{L('Out of stock', 'خلصان')}</option></select>
      </div>
      <div className="a-card overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="border-b border-slate-200 bg-slate-50/60"><tr>
            <th className="a-th">{t('a.name')}</th><th className="a-th">SKU</th><th className="a-th">{t('a.price')}</th><th className="a-th">{t('a.stock')}</th>
            <th className="a-th">{L('Sold', 'اتباع')}</th><th className="a-th">{L('Featured', 'مميز')}</th><th className="a-th">{L('Best seller', 'الأكثر مبيعًا')}</th><th className="a-th">{t('a.active')}</th><th className="a-th" />
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {!rows ? <tr><td colSpan={9} className="a-td"><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-400" /></td></tr>
              : !shown.length ? <tr><td colSpan={9} className="a-td py-10 text-center text-slate-400">{t('a.noResults')}</td></tr>
                : shown.map((p) => {
                  const st = stockOf(p);
                  const img = [...(p.product_images || [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.url;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="a-td"><Link to={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium hover:text-brand"><Thumb src={img} /><span><span className="block">{pick(p, 'name', lang)}{p.is_bundle && <span className="ms-2"><Badge tone="blue">{L('Bundle', 'باندل')}</Badge></span>}</span><span className="text-xs font-normal text-slate-400">/{p.slug}</span></span></Link></td>
                      <td className="a-td font-mono text-xs">{p.sku || '—'}</td>
                      <td className="a-td whitespace-nowrap">{p.sale_price ? <>{money(p.sale_price, lang)} <span className="text-xs text-slate-400 line-through">{money(p.price, lang)}</span></> : money(p.price, lang)}</td>
                      <td className="a-td"><Badge tone={st === 0 ? 'red' : st <= 5 ? 'amber' : 'green'}>{st}</Badge>{p.product_variants?.length > 0 && <span className="ms-1 text-[10px] text-slate-400">{L('variants', 'أحجام')}</span>}{p.is_bundle && <span className="ms-1 text-[10px] text-slate-400">{L('bundle · auto', 'باندل · تلقائي')}</span>}</td>
                      <td className="a-td">{p.sales_count}</td>
                      <td className="a-td"><Toggle checked={p.is_featured} onChange={(v) => quick(p.id, { is_featured: v })} /></td>
                      <td className="a-td"><Toggle checked={p.is_best_seller} onChange={(v) => quick(p.id, { is_best_seller: v })} /></td>
                      <td className="a-td"><Toggle checked={p.is_active} onChange={(v) => quick(p.id, { is_active: v })} /></td>
                      <td className="a-td"><div className="flex justify-end gap-1">
                        <button onClick={() => duplicate(p)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" title={L('Duplicate', 'نسخ')}><Copy className="h-4 w-4" /></button>
                        <button onClick={() => del(p)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={t('a.delete')}><Trash2 className="h-4 w-4" /></button>
                      </div></td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
