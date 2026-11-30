import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { SocialIcon } from '@/components/store/ui';
import { Badge, EntityManager, PageHeader, SettingsForm, useL } from '../ui';

function FooterLinks() {
  const { t } = useI18n();
  const L = useL();
  const { reload } = useStore();
  const [v, setV] = useState<any>(null);
  useEffect(() => { supabase.from('website_settings').select('value').eq('key', 'footer').single().then(({ data }) => setV(data?.value ?? {})); }, []);
  if (!v) return null;
  const save = async () => {
    const { error } = await supabase.from('website_settings').update({ value: v }).eq('key', 'footer');
    if (error) toast.error(error.message); else { toast.success(t('a.saved')); reload(); }
  };
  const list = (k: 'links' | 'policy_links', title: string) => (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <div className="space-y-2">
        {(v[k] || []).map((l: any, i: number) => {
          const upd = (f: string, val: string) => setV({ ...v, [k]: v[k].map((x: any, j: number) => (j === i ? { ...x, [f]: val } : x)) });
          return (
            <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
              <input className="a-input" dir="ltr" placeholder="Label" value={l.label_en} onChange={(e) => upd('label_en', e.target.value)} />
              <input className="a-input" dir="rtl" placeholder="الاسم" value={l.label_ar} onChange={(e) => upd('label_ar', e.target.value)} />
              <input className="a-input" dir="ltr" placeholder="/path" value={l.url} onChange={(e) => upd('url', e.target.value)} />
              <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setV({ ...v, [k]: v[k].filter((_: any, j: number) => j !== i) })}><Trash2 className="h-4 w-4" /></button>
            </div>
          );
        })}
        <button className="a-btn-ghost !py-1.5 text-xs" onClick={() => setV({ ...v, [k]: [...(v[k] || []), { label_en: '', label_ar: '', url: '/' }] })}><Plus className="h-3.5 w-3.5" />{t('a.add')}</button>
      </div>
    </div>
  );
  return (
    <section className="a-card space-y-6 p-6">
      <h2 className="text-lg font-bold">{L('Footer links', 'روابط الفوتر')}</h2>
      {list('links', L('Quick links', 'روابط سريعة'))}
      {list('policy_links', L('Policy links', 'روابط السياسات'))}
      <div className="flex justify-end"><button className="a-btn-primary" onClick={save}><Save className="h-4 w-4" />{t('a.save')}</button></div>
    </section>
  );
}

export default function Social() {
  const { t } = useI18n();
  const L = useL();
  const { reload } = useStore();
  return (
    <div className="space-y-8">
      <PageHeader title={t('a.social')} />
      <EntityManager table="social_links" title={L('Social media', 'السوشيال ميديا')} sortable reloadKey={0}
        sub={L('Shown in the footer, mobile menu, contact page and Instagram section. WhatsApp links should look like https://wa.me/2012XXXXXXXX.', 'بتظهر في الفوتر، منيو الموبايل، صفحة التواصل وقسم إنستجرام. رابط الواتساب يكون بالشكل https://wa.me/2012XXXXXXXX.')}
        defaults={{ is_enabled: true, sort_order: 99 }}
        fields={[
          { key: 'platform', label: L('Platform', 'المنصة'), type: 'select', required: true, options: ['instagram', 'facebook', 'whatsapp', 'tiktok'].map((x) => ({ value: x, label: x })) },
          { key: 'label', label: L('Label / handle', 'الاسم / اليوزر'), type: 'text' },
          { key: 'url', label: 'URL', type: 'url', required: true, full: true },
          { key: 'is_enabled', label: L('Enabled', 'مفعّل'), type: 'bool' },
        ]}
        columns={[
          { label: L('Platform', 'المنصة'), render: (r: any) => <span className="flex items-center gap-2 font-medium capitalize"><SocialIcon platform={r.platform} className="h-4 w-4" />{r.platform}</span> },
          { label: 'URL', render: (r: any) => <a href={r.url} target="_blank" rel="noopener noreferrer" className="block max-w-sm truncate text-xs text-brand" dir="ltr">{r.url}</a> },
          { label: t('a.status'), render: (r: any) => <Badge tone={r.is_enabled ? 'green' : 'slate'}>{r.is_enabled ? L('Enabled', 'مفعّل') : L('Disabled', 'متوقف')}</Badge> },
        ]} />
      <SettingsForm settingKey="contact" onSaved={reload} title={L('Contact information', 'بيانات التواصل')} fields={[
        { key: 'phone', label: L('Phone', 'الموبايل'), type: 'text', dir: 'ltr' },
        { key: 'whatsapp', label: L('WhatsApp number (international, e.g. 2012…)', 'رقم الواتساب (دولي، مثلاً 2012…)'), type: 'text', dir: 'ltr' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'address', label: L('Address', 'العنوان'), type: 'bi' },
        { key: 'hours', label: L('Working hours', 'مواعيد العمل'), type: 'bi' },
        { key: 'whatsapp_message', label: L('Default WhatsApp message', 'رسالة الواتساب الافتراضية'), type: 'bi' },
        { key: 'floating_whatsapp', label: L('Show floating WhatsApp button', 'إظهار زرار الواتساب العائم'), type: 'bool' },
      ]} />
      <SettingsForm settingKey="footer" onSaved={reload} title={L('Footer text', 'نصوص الفوتر')} fields={[
        { key: 'about', label: L('About text', 'نبذة'), type: 'bi', multiline: true },
        { key: 'copyright', label: L('Copyright', 'حقوق النشر'), type: 'bi' },
      ]} />
      <FooterLinks />
    </div>
  );
}
