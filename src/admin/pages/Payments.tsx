import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { date } from '@/lib/format';
import { adminFetch, Badge, PageHeader, SettingsForm, useL } from '../ui';

export default function Payments() {
  const { t, lang } = useI18n();
  const L = useL();
  const { reload } = useStore();
  const [s, setS] = useState<any>(null);
  const [err, setErr] = useState('');
  useEffect(() => { adminFetch('/api/admin/paymob').then(setS).catch((e) => setErr(e.message)); }, []);
  const Check = ({ ok, label, optional }: { ok: boolean; label: string; optional?: boolean }) => (
    <li className="flex items-center gap-2 text-sm">{ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : optional ? <AlertTriangle className="h-4 w-4 text-amber-500" /> : <XCircle className="h-4 w-4 text-red-500" />}{label}</li>
  );
  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success(L('Copied', 'اتنسخ')); };
  return (
    <div className="space-y-8">
      <PageHeader title={t('a.integrations')} />
      <SettingsForm settingKey="payments" onSaved={reload} title={L('Payment methods', 'طرق الدفع')}
        sub={L('Turn each method on/off independently. Paymob only works once its keys are configured on the server (below).', 'فعّلي أو وقّفي كل طريقة لوحدها. Paymob بيشتغل بس لما مفاتيحه تتظبط على السيرفر (تحت).')}
        fields={[
          { key: 'cod_enabled', label: L('Cash on delivery', 'الدفع عند الاستلام'), type: 'bool' },
          { key: 'paymob_enabled', label: L('Online payment (Paymob)', 'الدفع الأونلاين (Paymob)'), type: 'bool' },
          { key: 'cod_note', label: L('COD note shown at checkout', 'ملاحظة الدفع عند الاستلام'), type: 'bi' },
          { key: 'paymob_note', label: L('Paymob note shown at checkout', 'ملاحظة الدفع الأونلاين'), type: 'bi' },
        ]} />

      <section className="a-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Paymob</h2>
          {s && <div className="flex gap-2">
            <Badge tone={s.configured ? 'green' : 'red'}>{s.configured ? L('Connected', 'متصل') : L('Not configured', 'مش متظبط')}</Badge>
            {s.mode && <Badge tone={s.mode === 'live' ? 'violet' : 'amber'}>{s.mode === 'live' ? L('LIVE', 'حقيقي') : L('TEST / sandbox', 'تجريبي')}</Badge>}
          </div>}
        </div>
        {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err} — {L('the /api server functions are not reachable.', 'مش قادرين نوصل لدوال السيرفر /api.')}</p>}
        {!s && !err && <Loader2 className="h-5 w-5 animate-spin text-slate-400" />}
        {s && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-semibold">{L('Configuration status', 'حالة الإعداد')}</h3>
              <ul className="space-y-1.5">
                <Check ok={s.checks.secret_key} label="PAYMOB_SECRET_KEY" />
                <Check ok={s.checks.public_key} label="PAYMOB_PUBLIC_KEY" />
                <Check ok={s.checks.hmac_secret} label="PAYMOB_HMAC_SECRET" />
                <Check ok={s.checks.integration_ids} label={`PAYMOB_INTEGRATION_IDS ${s.integration_ids.length ? `(${s.integration_ids.join(', ')})` : ''}`} />
                <Check ok={s.checks.keys_match_mode} label={L('Secret & public key are both test or both live', 'المفتاحين الاتنين تجريبي أو الاتنين حقيقي')} />
                <Check ok={s.checks.api_key_optional} optional label={`PAYMOB_API_KEY (${L('optional — enables "Re-check"', 'اختياري — لزرار إعادة التحقق')})`} />
                <Check ok={s.server_ok} label="SUPABASE_SERVICE_ROLE_KEY" />
              </ul>
              <p className="mt-4 text-xs text-slate-500">{L('Secrets are set as Vercel environment variables, never in this dashboard, so they can never leak to the browser.', 'المفاتيح السرية بتتحط كمتغيرات بيئة في Vercel، مش في اللوحة دي، عشان مستحيل توصل للمتصفح.')}</p>
              {s.last_event && <p className="mt-3 text-xs text-slate-500">{L('Last Paymob event', 'آخر حدث من Paymob')}: {date(s.last_event.created_at, lang, true)} · {s.last_event.source} · {s.last_event.outcome}</p>}
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">{L('Paste these in your Paymob dashboard (Developers → Payment Integrations → each integration)', 'حطي دول في لوحة Paymob (Developers ← Payment Integrations ← كل integration)')}</h3>
              {[['Transaction processed callback', s.webhook_url], ['Transaction response callback', s.redirect_url]].map(([k, v]) => (
                <div key={k}><p className="a-label">{k}</p><div className="flex gap-2"><input readOnly className="a-input font-mono text-xs" dir="ltr" value={v} /><button onClick={() => copy(v)} className="a-btn-ghost !px-2"><Copy className="h-4 w-4" /></button></div></div>
              ))}
              <p className="text-xs text-slate-500">{L('These URLs must be public HTTPS (your Vercel domain), not localhost.', 'الروابط دي لازم تكون HTTPS عامة (دومين Vercel)، مش localhost.')}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
