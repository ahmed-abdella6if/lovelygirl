import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { pick } from '@/lib/format';
import { Badge, EntityManager, FormGrid, Modal, PageHeader, SettingsForm, Thumb, useL, type FieldDef } from '../ui';

const ICONS = ['sparkles', 'shopping-bag', 'truck', 'shield-check', 'heart', 'leaf', 'gift', 'star'];

function Sections() {
  const { t, lang } = useI18n();
  const L = useL();
  const { reload } = useStore();
  const [rows, setRows] = useState<any[] | null>(null);
  const [edit, setEdit] = useState<any>(null);
  const load = useCallback(async () => { const { data } = await supabase.from('homepage_sections').select('*').order('sort_order'); setRows(data ?? []); }, []);
  useEffect(() => { load(); }, [load]);
  const names: Record<string, string> = {
    hero: L('Hero', 'الواجهة الرئيسية'), categories: L('Featured categories', 'الأقسام'), bundles: L('Bundles', 'الباندلز'), best_sellers: L('Best sellers / featured', 'الأكثر مبيعًا / المميز'),
    brand_intro: L('Brand introduction', 'تعريف البراند'), promo_banner: L('Promotional banners', 'البانرات الإعلانية'), why_us: L('Why choose us', 'ليه تختارينا'),
    reviews: L('Customer reviews', 'آراء العملاء'), instagram: 'Instagram', newsletter: L('Newsletter', 'النشرة البريدية'),
  };
  const patch = async (key: string, p: any) => {
    const { error } = await supabase.from('homepage_sections').update(p).eq('key', key);
    if (error) toast.error(error.message); else { load(); reload(); }
  };
  const move = async (i: number, d: number) => {
    const a = rows![i], b = rows![i + d];
    await Promise.all([patch(a.key, { sort_order: b.sort_order }), patch(b.key, { sort_order: a.sort_order })]);
  };
  const save = async () => {
    const { key, updated_at, ...rest } = edit; void updated_at;
    const { error } = await supabase.from('homepage_sections').update(rest).eq('key', key);
    if (error) { toast.error(error.message); return; }
    toast.success(t('a.saved')); setEdit(null); load(); reload();
  };
  const setC = (k: string, v: any) => setEdit((e: any) => ({ ...e, content: { ...e.content, [k]: v } }));

  const contentFields = (key: string): FieldDef[] => {
    if (key === 'hero') return [
      { key: 'eyebrow', label: L('Small label above title', 'عنوان صغير فوق'), type: 'bi' },
      { key: 'cta', label: L('Button text', 'نص الزرار'), type: 'bi' },
      { key: 'cta_link', label: L('Button link', 'رابط الزرار'), type: 'url' },
      { key: 'secondary_cta', label: L('Second button text', 'نص الزرار التاني'), type: 'bi' },
      { key: 'secondary_cta_link', label: L('Second button link', 'رابط الزرار التاني'), type: 'url' },
      { key: 'sticker', label: L('Rotating sticker text', 'نص الستيكر اللي بيلف'), type: 'bi' },
      { key: 'image_desktop', label: L('Desktop image (square)', 'صورة الكمبيوتر (مربعة)'), type: 'image' },
      { key: 'image_mobile', label: L('Mobile image (portrait)', 'صورة الموبايل (طولية)'), type: 'image' },
    ];
    if (key === 'bundles') return [{ key: 'sticker', label: L('Rotating sticker text', 'نص الستيكر اللي بيلف'), type: 'bi' }];
    if (key === 'best_sellers') return [
      { key: 'source', label: L('Show', 'اعرضي'), type: 'select', options: [{ value: 'best_sellers', label: L('Products marked best seller', 'المنتجات المعلّمة الأكثر مبيعًا') }, { value: 'featured', label: L('Products marked featured', 'المنتجات المميزة') }] },
      { key: 'limit', label: L('How many', 'العدد'), type: 'number' },
    ];
    if (key === 'brand_intro') return [
      { key: 'body', label: L('Text', 'النص'), type: 'bi', multiline: true },
      { key: 'cta', label: L('Button text', 'نص الزرار'), type: 'bi' },
      { key: 'cta_link', label: L('Button link', 'رابط الزرار'), type: 'url' },
      { key: 'image', label: L('Image', 'الصورة'), type: 'image' },
    ];
    if (key === 'reviews') return [{ key: 'limit', label: L('How many reviews', 'عدد التقييمات'), type: 'number' }];
    return [];
  };

  return (
    <section className="a-card mb-8">
      <div className="border-b border-slate-200 p-5"><h2 className="font-bold">{L('Homepage sections', 'أقسام الصفحة الرئيسية')}</h2><p className="text-sm text-slate-500">{L('Reorder, show/hide and edit every section.', 'رتّبي، اظهري/اخفي وعدّلي كل قسم.')}</p></div>
      {!rows ? <Loader2 className="m-6 mx-auto h-5 w-5 animate-spin text-slate-400" /> : (
        <ul className="divide-y divide-slate-100">
          {rows.map((s, i) => (
            <li key={s.key} className="flex items-center gap-3 px-5 py-3">
              <div className="flex flex-col"><button disabled={i === 0} onClick={() => move(i, -1)} className="disabled:opacity-20"><ArrowUp className="h-3.5 w-3.5" /></button><button disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="disabled:opacity-20"><ArrowDown className="h-3.5 w-3.5" /></button></div>
              <div className="flex-1"><p className="font-medium">{names[s.key] || s.key}</p><p className="text-xs text-slate-400">{pick(s, 'title', lang)}</p></div>
              <Badge tone={s.is_visible ? 'green' : 'slate'}>{s.is_visible ? t('a.visible') : t('a.inactive')}</Badge>
              <button onClick={() => patch(s.key, { is_visible: !s.is_visible })} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="toggle">{s.is_visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              <button onClick={() => setEdit({ ...s, content: { ...s.content } })} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={t('a.edit')}><Pencil className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit ? names[edit.key] || edit.key : ''} wide>
        {edit && (
          <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-6">
            <FormGrid values={edit} setValue={(k, v) => setEdit((x: any) => ({ ...x, [k]: v }))} fields={[
              { key: 'title', label: L('Title', 'العنوان'), type: 'bi' },
              { key: 'subtitle', label: L('Subtitle', 'العنوان الفرعي'), type: 'bi', multiline: edit.key === 'hero' },
              { key: 'is_visible', label: t('a.visible'), type: 'bool' },
            ]} />
            {contentFields(edit.key).length > 0 && <FormGrid values={edit.content} setValue={setC} fields={contentFields(edit.key)} />}
            {edit.key === 'brand_intro' && (
              <div><label className="a-label">{L('Stickers (comma separated)', 'الستيكرز (افصلي بفاصلة)')}</label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="a-input" dir="ltr" value={(edit.content.stickers_en || []).join(', ')} onChange={(e) => setC('stickers_en', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
                  <input className="a-input" dir="rtl" value={(edit.content.stickers_ar || []).join('، ')} onChange={(e) => setC('stickers_ar', e.target.value.split(/[,،]/).map((x) => x.trim()).filter(Boolean))} />
                </div></div>
            )}
            {edit.key === 'why_us' && (
              <div className="space-y-3">
                {(edit.content.items || []).map((it: any, i: number) => {
                  const upd = (k: string, v: any) => setC('items', edit.content.items.map((x: any, j: number) => (j === i ? { ...x, [k]: v } : x)));
                  return (
                    <div key={i} className="rounded-xl border border-slate-200 p-3">
                      <div className="mb-2 flex items-center gap-2">
                        <select className="a-input !w-40" value={it.icon} onChange={(e) => upd('icon', e.target.value)}>{ICONS.map((x) => <option key={x}>{x}</option>)}</select>
                        <button type="button" className="ms-auto rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setC('items', edit.content.items.filter((_: any, j: number) => j !== i))}><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <FormGrid values={it} setValue={upd} fields={[{ key: 'title', label: L('Title', 'العنوان'), type: 'bi' }, { key: 'text', label: L('Text', 'النص'), type: 'bi' }]} />
                    </div>
                  );
                })}
                <button type="button" className="a-btn-ghost" onClick={() => setC('items', [...(edit.content.items || []), { icon: 'sparkles', title_en: '', title_ar: '', text_en: '', text_ar: '' }])}><Plus className="h-4 w-4" />{t('a.add')}</button>
              </div>
            )}
            {edit.key === 'bundles' && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{L('Shows your active bundles automatically (up to 3). Edit them in Products.', 'بيعرض الباندلز المفعّلة لوحده (لحد ٣). عدّليها من صفحة المنتجات.')}</p>}
            {edit.key === 'promo_banner' && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{L('Banners are managed in the "Promotional banners" list below.', 'البانرات بتتعدل من قائمة "البانرات الإعلانية" تحت.')}</p>}
            {edit.key === 'instagram' && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{L('Images are managed in the "Instagram gallery" list below; the profile link comes from Social & contact.', 'الصور من قائمة "معرض إنستجرام" تحت، ورابط الحساب من صفحة التواصل والسوشيال.')}</p>}
            <div className="flex justify-end gap-2"><button type="button" className="a-btn-ghost" onClick={() => setEdit(null)}>{t('a.cancel')}</button><button className="a-btn-primary">{t('a.save')}</button></div>
          </form>
        )}
      </Modal>
    </section>
  );
}

export default function Homepage() {
  const { t, lang } = useI18n();
  const L = useL();
  const { reload } = useStore();
  return (
    <div className="space-y-8">
      <PageHeader title={t('a.content')} sub={L('Everything on the homepage is editable here.', 'كل حاجة في الصفحة الرئيسية بتتعدل من هنا.')} />
      <SettingsForm settingKey="announcement" onSaved={reload} title={L('Announcement bar', 'شريط الإعلانات')} fields={[
        { key: 'enabled', label: L('Show announcement bar', 'إظهار الشريط'), type: 'bool', full: true },
        { key: 'text', label: L('Message', 'الرسالة'), type: 'bi', full: true,
          help: L('Separate parts with ✿. Write {threshold} where the free-shipping amount goes, e.g. "Free shipping on orders over {threshold}". That part follows Shipping settings and hides itself when free shipping is off.',
            'افصلي الأجزاء بـ ✿. اكتبي {threshold} مكان مبلغ الشحن المجاني، مثلاً "شحن مجاني للطلبات فوق {threshold}". الجزء ده بيتبع إعدادات الشحن وبيختفي لو الشحن المجاني مقفول.') },
        { key: 'link', label: L('Link (optional)', 'رابط (اختياري)'), type: 'url' },
        { key: 'bg_color', label: L('Background', 'الخلفية'), type: 'color' },
        { key: 'text_color', label: L('Text colour', 'لون النص'), type: 'color' },
        { key: 'countdown_enabled', label: L('Show countdown', 'إظهار العد التنازلي'), type: 'bool' },
        { key: 'countdown_ends_at', label: L('Countdown ends at', 'العد ينتهي في'), type: 'datetime' },
      ]} />
      <Sections />
      <EntityManager table="banners" title={L('Promotional banners', 'البانرات الإعلانية')} sortable
        defaults={{ placement: 'promo', is_active: true, bg_color: '#DB2429', text_color: '#FFF9F1', sort_order: 99 }}
        fields={[
          { key: 'title', label: L('Title', 'العنوان'), type: 'bi' },
          { key: 'subtitle', label: L('Discount message', 'رسالة الخصم'), type: 'bi' },
          { key: 'cta', label: L('Button text', 'نص الزرار'), type: 'bi' },
          { key: 'link', label: L('Link', 'الرابط'), type: 'url' },
          { key: 'bg_color', label: L('Background', 'الخلفية'), type: 'color' },
          { key: 'text_color', label: L('Text colour', 'لون النص'), type: 'color' },
          { key: 'image_desktop', label: L('Image (desktop)', 'الصورة (كمبيوتر)'), type: 'image' },
          { key: 'image_mobile', label: L('Image (mobile)', 'الصورة (موبايل)'), type: 'image' },
          { key: 'starts_at', label: L('Show from', 'يظهر من'), type: 'datetime' },
          { key: 'ends_at', label: L('Show until', 'يظهر لحد'), type: 'datetime' },
          { key: 'is_active', label: t('a.active'), type: 'bool' },
        ]}
        columns={[
          { label: L('Banner', 'البانر'), render: (r: any) => <div className="flex items-center gap-3"><Thumb src={r.image_desktop} /><span className="font-medium">{pick(r, 'title', lang) || '—'}</span></div> },
          { label: t('a.status'), render: (r: any) => <Badge tone={r.is_active ? 'green' : 'slate'}>{r.is_active ? t('a.active') : t('a.inactive')}</Badge> },
        ]} />
      <EntityManager table="instagram_posts" title={L('Instagram gallery', 'معرض إنستجرام')} sortable
        defaults={{ is_visible: true, sort_order: 99 }}
        fields={[
          { key: 'image_url', label: L('Image', 'الصورة'), type: 'image' },
          { key: 'link', label: L('Post link', 'رابط البوست'), type: 'url' },
          { key: 'caption', label: L('Caption (internal)', 'وصف (داخلي)'), type: 'text' },
          { key: 'is_visible', label: t('a.visible'), type: 'bool' },
        ]}
        columns={[
          { label: L('Image', 'الصورة'), render: (r: any) => <Thumb src={r.image_url} /> },
          { label: L('Link', 'الرابط'), render: (r: any) => <span className="block max-w-xs truncate text-xs text-slate-500" dir="ltr">{r.link}</span> },
          { label: t('a.status'), render: (r: any) => <Badge tone={r.is_visible ? 'green' : 'slate'}>{r.is_visible ? t('a.visible') : t('a.inactive')}</Badge> },
        ]} />
    </div>
  );
}
