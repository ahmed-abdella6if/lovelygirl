import { useI18n } from '@/lib/i18n';
import { pick, slugify } from '@/lib/format';
import { Badge, EntityManager, useL } from '../ui';

export default function Pages() {
  const { t, lang } = useI18n();
  const L = useL();
  const url = (slug: string) => (slug === 'about' ? '/about' : slug === 'contact' ? '/contact' : `/pages/${slug}`);
  return (
    <div className="space-y-10">
      <EntityManager table="content_pages" idKey="slug" title={t('a.pages')} orderBy="slug"
        sub={L('About, contact intro and policy pages. Formatting: "## Heading", "- list item", "**bold**", "[text](/link)".', 'صفحة عنّا، مقدمة التواصل وصفحات السياسات. التنسيق: "## عنوان"، "- عنصر"، "**عريض**"، "[نص](/رابط)".')}
        transformOut={(v) => ({ ...v, slug: slugify(v.slug || v.title_en || '') })}
        fields={[
          { key: 'slug', label: L('Slug (about, contact, privacy, terms, shipping, returns, or a new one)', 'الرابط (about, contact, privacy, terms, shipping, returns أو جديد)'), type: 'text', required: true, dir: 'ltr' },
          { key: 'title', label: L('Title', 'العنوان'), type: 'bi', required: true },
          { key: 'body', label: L('Content', 'المحتوى'), type: 'bi', multiline: true },
          { key: 'meta_description', label: L('SEO description', 'وصف SEO'), type: 'bi' },
        ]}
        columns={[
          { label: L('Page', 'الصفحة'), render: (r: any) => <span className="font-medium">{pick(r, 'title', lang)}</span> },
          { label: 'URL', render: (r: any) => <a className="text-xs text-brand" href={url(r.slug)} target="_blank" dir="ltr">{url(r.slug)}</a> },
        ]} />
      <EntityManager table="faqs" title={L('FAQ', 'الأسئلة الشائعة')} sortable defaults={{ is_visible: true, sort_order: 99 }} searchKeys={['question_en', 'question_ar']}
        fields={[
          { key: 'question', label: L('Question', 'السؤال'), type: 'bi', required: true },
          { key: 'answer', label: L('Answer', 'الإجابة'), type: 'bi', multiline: true, required: true },
          { key: 'is_visible', label: t('a.visible'), type: 'bool' },
        ]}
        columns={[
          { label: L('Question', 'السؤال'), render: (r: any) => <span className="font-medium">{pick(r, 'question', lang)}</span> },
          { label: t('a.status'), render: (r: any) => <Badge tone={r.is_visible ? 'green' : 'slate'}>{r.is_visible ? t('a.visible') : t('a.inactive')}</Badge> },
        ]} />
    </div>
  );
}
