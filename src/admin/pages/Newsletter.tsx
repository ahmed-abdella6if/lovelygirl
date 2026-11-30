import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { date } from '@/lib/format';
import { Badge, EntityManager, useL } from '../ui';

export default function Newsletter() {
  const { t, lang } = useI18n();
  const L = useL();
  const [count, setCount] = useState(0);
  useEffect(() => { supabase.from('newsletter_subscribers').select('id', { count: 'exact', head: true }).eq('is_active', true).then(({ count: c }) => setCount(c ?? 0)); }, []);
  const exportCsv = async () => {
    const { data } = await supabase.from('newsletter_subscribers').select('email,lang,created_at').eq('is_active', true).order('created_at');
    const csv = 'email,lang,subscribed_at\n' + (data ?? []).map((r) => `${r.email},${r.lang},${r.created_at}`).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };
  return (
    <div>
      <div className="mb-2 flex justify-end"><button onClick={exportCsv} className="a-btn-ghost"><Download className="h-4 w-4" />CSV ({count})</button></div>
      <EntityManager table="newsletter_subscribers" title={t('a.newsletter')} orderBy="created_at" ascending={false} searchKeys={['email']}
        defaults={{ is_active: true, lang: 'ar' }}
        fields={[
          { key: 'email', label: 'Email', type: 'email', required: true },
          { key: 'lang', label: L('Language', 'اللغة'), type: 'select', options: [{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }] },
          { key: 'is_active', label: L('Subscribed', 'مشترك'), type: 'bool' },
        ]}
        columns={[
          { label: 'Email', render: (r: any) => <span dir="ltr">{r.email}</span> },
          { label: L('Language', 'اللغة'), render: (r: any) => r.lang?.toUpperCase() },
          { label: t('a.date'), render: (r: any) => <span className="text-xs text-slate-500">{date(r.created_at, lang)}</span> },
          { label: t('a.status'), render: (r: any) => <Badge tone={r.is_active ? 'green' : 'slate'}>{r.is_active ? L('Subscribed', 'مشترك') : L('Unsubscribed', 'ملغي')}</Badge> },
        ]} />
    </div>
  );
}
