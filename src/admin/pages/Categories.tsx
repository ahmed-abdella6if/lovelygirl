import { useI18n } from '@/lib/i18n';
import { pick, slugify } from '@/lib/format';
import { Badge, EntityManager, Thumb, useL } from '../ui';

export default function Categories() {
  const { t, lang } = useI18n();
  const L = useL();
  return (
    <EntityManager
      table="categories" title={t('a.categories')} sortable searchKeys={['name_en', 'name_ar', 'slug']}
      defaults={{ is_visible: true, sort_order: 99, accent_color: '#FFD3CE' }}
      transformOut={(v) => ({ ...v, slug: slugify(v.slug || v.name_en || '') })}
      fields={[
        { key: 'name', label: L('Name', 'الاسم'), type: 'bi', required: true },
        { key: 'description', label: L('Description', 'الوصف'), type: 'bi', multiline: true },
        { key: 'slug', label: L('URL slug (auto from English name if empty)', 'الرابط (بيتعمل من الاسم الإنجليزي لو فاضي)'), type: 'text', dir: 'ltr' },
        { key: 'accent_color', label: L('Card colour', 'لون الكارت'), type: 'color' },
        { key: 'image_url', label: L('Category image', 'صورة القسم'), type: 'image' },
        { key: 'sort_order', label: t('a.sortOrder'), type: 'number' },
        { key: 'is_visible', label: t('a.visible'), type: 'bool' },
      ]}
      columns={[
        { label: t('a.name'), render: (r: any) => <div className="flex items-center gap-3"><Thumb src={r.image_url} /><div><p className="font-medium">{pick(r, 'name', lang)}</p><p className="text-xs text-slate-400">/shop/{r.slug}</p></div></div> },
        { label: L('Colour', 'اللون'), render: (r: any) => <span className="inline-block h-6 w-6 rounded-full border border-slate-200" style={{ background: r.accent_color }} /> },
        { label: t('a.status'), render: (r: any) => <Badge tone={r.is_visible ? 'green' : 'slate'}>{r.is_visible ? t('a.visible') : t('a.inactive')}</Badge> },
      ]}
    />
  );
}
