import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, BellOff } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { money } from '@/lib/format';

/** Fired on window when a new order comes in, so open pages can refresh their list. */
export const NEW_ORDER_EVENT = 'lgc:new-order';
const POLL_MS = 15_000;
const MUTE_KEY = 'lgc_admin_order_sound';

let ctx: AudioContext | null = null;
/** Browsers keep audio locked until the first click or key press on the page. */
async function unlockAudio() {
  ctx ??= new AudioContext();
  if (ctx.state !== 'running') await ctx.resume();
  return ctx.state === 'running';
}

/** Two rounds of a three-note bell, generated in the browser (no audio file needed). */
function playChime() {
  if (!ctx || ctx.state !== 'running') return;
  const start = ctx.currentTime + 0.02;
  [0, 0.75].forEach((round) => [659.25, 830.61, 987.77].forEach((freq, i) => {
    const at = start + round + i * 0.14;
    const gain = ctx!.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.35, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
    gain.connect(ctx!.destination);
    const osc = ctx!.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.connect(gain);
    osc.start(at);
    osc.stop(at + 0.65);
  }));
}

/**
 * Watches for new orders while the admin is open: sound + message on every admin page.
 * Cash on delivery counts as soon as it is placed; online payment only once it is paid.
 */
export function useOrderAlerts(enabled: boolean) {
  const { lang } = useI18n();
  const nav = useNavigate();
  const [on, setOn] = useState(() => { try { return localStorage.getItem(MUTE_KEY) !== 'off'; } catch { return true; } });
  const [ready, setReady] = useState(false);
  const live = useRef({ on, lang, nav });
  live.current = { on, lang, nav };

  useEffect(() => {
    if (!enabled) return;
    const unlock = () => {
      unlockAudio().then((ok) => {
        if (!ok) return;
        setReady(true);
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      }).catch(() => { /* try again on the next click */ });
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    let busy = false;
    let seen: Set<string> | null = null;
    const check = async () => {
      if (busy) return;
      busy = true;
      try {
        const { data, error } = await supabase.from('orders').select('id,order_number,customer_name,total,created_at')
          .or('payment_method.eq.cod,payment_status.eq.paid').order('created_at', { ascending: false }).limit(50);
        if (!alive || error || !data) return;
        // the first load only records what already exists
        // (the age check ignores old orders that slide into the window when a newer one is refunded)
        const recent = Date.now() - 48 * 3600_000;
        const fresh = seen ? data.filter((o) => !seen!.has(o.id) && new Date(o.created_at).getTime() > recent) : [];
        seen ??= new Set();
        for (const o of data) seen.add(o.id);
        if (!fresh.length) return;
        const { on: sound, lang: l } = live.current;
        if (sound) playChime();
        for (const o of fresh.slice(0, 3).reverse()) {
          toast.success(l === 'ar' ? `طلب جديد ${o.order_number}` : `New order ${o.order_number}`, {
            description: `${o.customer_name} · ${money(o.total, l)}`, duration: 30_000,
            action: { label: l === 'ar' ? 'افتحي' : 'Open', onClick: () => live.current.nav(`/admin/orders/${o.id}`) },
          });
        }
        window.dispatchEvent(new Event(NEW_ORDER_EVENT));
      } finally { busy = false; }
    };
    check();
    const timer = setInterval(check, POLL_MS);
    const visible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', visible);
    return () => { alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [enabled]);

  const toggle = async () => {
    const next = !on;
    setOn(next);
    try { localStorage.setItem(MUTE_KEY, next ? 'on' : 'off'); } catch { /* ignore */ }
    if (next && await unlockAudio()) { setReady(true); playChime(); } // turning it on plays a sample
  };
  return { on, ready, toggle };
}

export function OrderSoundButton({ on, ready, toggle }: ReturnType<typeof useOrderAlerts>) {
  const { lang } = useI18n();
  const Icon = on ? Bell : BellOff;
  return (
    <button onClick={toggle} aria-pressed={on} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-sm text-slate-600 hover:bg-slate-100">
      <Icon className="h-4 w-4 shrink-0" />
      <span>
        {lang === 'ar' ? `صوت الطلبات: ${on ? 'شغال' : 'مقفول'}` : `Order sound: ${on ? 'on' : 'off'}`}
        {on && !ready && <span className="block text-xs text-amber-700">{lang === 'ar' ? 'دوسي في أي مكان لتفعيل الصوت' : 'Click anywhere to activate it'}</span>}
      </span>
    </button>
  );
}
