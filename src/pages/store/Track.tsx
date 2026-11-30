import { useState, type FormEvent } from 'react';
import { Loader2, PackageSearch } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { date, money } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { Seo } from '@/lib/seo';

export default function Track() {
  const { t, lang } = useI18n();
  const [num, setNum] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(undefined);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const n = num.trim().toUpperCase();
    const { data } = await supabase.rpc('track_order', { p_number: n.startsWith('LGC-') ? n : `LGC-${n.replace(/\D/g, '')}`, p_phone: phone });
    setBusy(false);
    setRes(data ?? null);
  };
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Seo title={t('order.track')} />
      <div className="mb-8 text-center">
        <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl border-2 border-ink bg-brand text-cream"><PackageSearch className="h-8 w-8" /></span>
        <h1 className="font-display text-5xl font-extrabold">{t('order.track')}</h1>
        <p className="mt-3 text-ink-soft">{t('order.trackSub')}</p>
      </div>
      <form onSubmit={submit} className="card grid gap-4 border-2 border-ink p-6 sm:grid-cols-2">
        <div><label className="label" htmlFor="on">{t('order.number')}</label><input id="on" className="input" dir="ltr" placeholder="LGC-10001" required value={num} onChange={(e) => setNum(e.target.value)} /></div>
        <div><label className="label" htmlFor="op">{t('checkout.phone')}</label><input id="op" className="input" dir="ltr" type="tel" placeholder="01xxxxxxxxx" required value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button disabled={busy} className="btn-primary sm:col-span-2">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('order.trackBtn')}</button>
      </form>
      {res === null && <p className="mt-6 text-center font-semibold text-brand">{t('order.notFound')}</p>}
      {res && (
        <div className="card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-2xl font-extrabold">{res.order_number}</span>
            <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-cream">{t(`status.${res.status}`)}</span>
          </div>
          <p className="mt-2 text-sm text-ink-soft">{date(res.created_at, lang)} · {money(res.total, lang)} · {t(`method.${res.payment_method}`)} · {t(`pay.${res.payment_status}`)}</p>
          <h2 className="mb-3 mt-6 font-bold">{t('order.timeline')}</h2>
          <ol className="relative space-y-4 border-s-2 border-brand/30 ps-6">
            {res.history.map((h: any, i: number) => (
              <li key={i} className="relative">
                <span className="absolute -start-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 border-cream bg-brand" />
                <p className="font-semibold">{t(`status.${h.value}`)}</p>
                <p className="text-xs text-ink-soft">{date(h.at, lang, true)}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
