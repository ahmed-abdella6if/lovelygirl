import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date, money, pick } from '@/lib/format';
import { Badge, EntityManager, useL } from '../ui';

export default function Promotions() {
  const { t, lang } = useI18n();
  const L = useL();
  const [products, setProducts] = useState<{ value: string; label: string }[]>([]);
  const [cats, setCats] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    supabase.from('products').select('id,name_en,name_ar').order('sort_order').then(({ data }) => setProducts((data ?? []).map((p) => ({ value: p.id, label: pick(p, 'name', lang) }))));
    supabase.from('categories').select('id,name_en,name_ar').order('sort_order').then(({ data }) => setCats((data ?? []).map((c) => ({ value: c.id, label: pick(c, 'name', lang) }))));
  }, [lang]);
  const scopeLabel: Record<string, string> = { cart: L('Whole cart', 'السلة كلها'), product: L('Specific products', 'منتجات محددة'), category: L('Categories', 'أقسام') };
  return (
    <EntityManager
      table="promotions" title={t('a.promotions')} orderBy="created_at" ascending={false}
      sub={L('Automatic discounts — no code needed. Product/category promos lower the displayed price; cart promos apply at checkout when the minimum is met. The best matching promo wins.',
        'خصومات أوتوماتيك من غير كود. عروض المنتجات/الأقسام بتقلل السعر المعروض؛ وعروض السلة بتتطبق وقت الطلب لما توصل للحد الأدنى. بيتطبق أفضل عرض.')}
      defaults={{ scope: 'product', discount_type: 'percent', value: 10, min_subtotal: 0, is_active: true, product_ids: [], category_ids: [] }}
      fields={[
        { key: 'name', label: L('Name (shown to customers on cart promos)', 'الاسم (بيظهر للعميلة في عروض السلة)'), type: 'bi', required: true },
        { key: 'scope', label: L('Applies to', 'ينطبق على'), type: 'select', required: true, options: Object.entries(scopeLabel).map(([value, label]) => ({ value, label })) },
        { key: 'discount_type', label: L('Type', 'النوع'), type: 'select', required: true, options: [{ value: 'percent', label: '%' }, { value: 'fixed', label: L('Fixed EGP', 'مبلغ ثابت') }] },
        { key: 'value', label: L('Value', 'القيمة'), type: 'number', required: true },
        { key: 'max_discount', label: L('Max discount (EGP)', 'أقصى خصم'), type: 'number' },
        { key: 'min_subtotal', label: L('Min. cart subtotal (cart promos)', 'أقل مجموع للسلة (لعروض السلة)'), type: 'number' },
        { key: 'product_ids', label: L('Products (product promos)', 'المنتجات (لعروض المنتجات)'), type: 'multiselect', options: products },
        { key: 'category_ids', label: L('Categories (category promos)', 'الأقسام (لعروض الأقسام)'), type: 'multiselect', options: cats },
        { key: 'starts_at', label: L('Starts', 'يبدأ'), type: 'datetime' },
        { key: 'ends_at', label: L('Ends', 'ينتهي'), type: 'datetime' },
        { key: 'is_active', label: t('a.active'), type: 'bool' },
      ]}
      columns={[
        { label: t('a.name'), render: (r: any) => <span className="font-medium">{pick(r, 'name', lang)}</span> },
        { label: L('Scope', 'النطاق'), render: (r: any) => scopeLabel[r.scope] + (r.scope === 'product' ? ` (${r.product_ids.length})` : r.scope === 'category' ? ` (${r.category_ids.length})` : r.min_subtotal ? ` ≥ ${money(r.min_subtotal, lang)}` : '') },
        { label: L('Discount', 'الخصم'), render: (r: any) => (r.discount_type === 'percent' ? `${r.value}%` : money(r.value, lang)) },
        { label: L('Period', 'المدة'), render: (r: any) => <span className="text-xs text-slate-500">{r.starts_at ? date(r.starts_at, lang) : '∞'} → {r.ends_at ? date(r.ends_at, lang) : '∞'}</span> },
        { label: t('a.status'), render: (r: any) => <Badge tone={r.is_active ? 'green' : 'slate'}>{r.is_active ? t('a.active') : t('a.inactive')}</Badge> },
      ]}
    />
  );
}
