import { useI18n } from '@/lib/i18n';
import { date, money } from '@/lib/format';
import { Badge, EntityManager, useL } from '../ui';

export default function Coupons() {
  const { t, lang } = useI18n();
  const L = useL();
  const state = (r: any) => {
    const now = Date.now();
    if (!r.is_active) return <Badge>{L('Disabled', 'متوقف')}</Badge>;
    if (r.starts_at && new Date(r.starts_at).getTime() > now) return <Badge tone="blue">{L('Scheduled', 'مجدول')}</Badge>;
    if (r.expires_at && new Date(r.expires_at).getTime() <= now) return <Badge tone="red">{L('Expired', 'منتهي')}</Badge>;
    if (r.usage_limit && r.used_count >= r.usage_limit) return <Badge tone="amber">{L('Used up', 'خلص')}</Badge>;
    return <Badge tone="green">{t('a.active')}</Badge>;
  };
  return (
    <EntityManager
      table="coupons" title={t('a.coupons')} sub={L('Codes customers type at checkout. Validated on the server for every order.', 'أكواد بتكتبها العميلة وقت الطلب. بيتم التحقق منها على السيرفر مع كل طلب.')}
      orderBy="created_at" ascending={false} searchKeys={['code', 'description']}
      defaults={{ discount_type: 'percent', value: 10, min_order_amount: 0, is_active: true }}
      transformOut={(v) => { const { used_count, ...rest } = v; void used_count; return { ...rest, code: String(rest.code || '').trim().toUpperCase() }; }}
      fields={[
        { key: 'code', label: L('Code', 'الكود'), type: 'text', required: true, dir: 'ltr' },
        { key: 'description', label: L('Internal description', 'وصف داخلي'), type: 'text' },
        { key: 'discount_type', label: L('Type', 'النوع'), type: 'select', required: true, options: [{ value: 'percent', label: L('Percentage %', 'نسبة ٪') }, { value: 'fixed', label: L('Fixed amount (EGP)', 'مبلغ ثابت (ج.م)') }] },
        { key: 'value', label: L('Value', 'القيمة'), type: 'number', required: true },
        { key: 'min_order_amount', label: L('Minimum order (EGP)', 'أقل قيمة للطلب'), type: 'number' },
        { key: 'max_discount', label: L('Maximum discount (EGP)', 'أقصى خصم'), type: 'number' },
        { key: 'starts_at', label: L('Starts', 'يبدأ'), type: 'datetime' },
        { key: 'expires_at', label: L('Expires', 'ينتهي'), type: 'datetime' },
        { key: 'usage_limit', label: L('Total usage limit', 'عدد مرات الاستخدام الكلي'), type: 'number' },
        { key: 'per_customer_limit', label: L('Per-customer limit (by phone)', 'لكل عميلة (برقم الموبايل)'), type: 'number' },
        { key: 'is_active', label: t('a.active'), type: 'bool' },
      ]}
      columns={[
        { label: L('Code', 'الكود'), render: (r: any) => <span className="font-mono font-bold">{r.code}</span> },
        { label: L('Discount', 'الخصم'), render: (r: any) => (r.discount_type === 'percent' ? `${r.value}%` : money(r.value, lang)) + (r.max_discount ? ` (≤ ${money(r.max_discount, lang)})` : '') },
        { label: L('Min. order', 'الحد الأدنى'), render: (r: any) => money(r.min_order_amount, lang) },
        { label: L('Used', 'استُخدم'), render: (r: any) => `${r.used_count}${r.usage_limit ? ` / ${r.usage_limit}` : ''}` },
        { label: L('Valid', 'الصلاحية'), render: (r: any) => <span className="text-xs text-slate-500">{r.starts_at ? date(r.starts_at, lang) : '∞'} → {r.expires_at ? date(r.expires_at, lang) : '∞'}</span> },
        { label: t('a.status'), render: state },
      ]}
    />
  );
}
