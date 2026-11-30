import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode, SVGProps } from 'react';
import { useI18n } from '@/lib/i18n';
import { money, pct } from '@/lib/format';

export function Reveal({ children, delay = 0, className, y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ---------- decorative stickers ----------
export function Sparkle({ className, ...p }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden {...p}>
      <path d="M0 -20 C 3.6 -3.6 3.6 -3.6 20 0 C 3.6 3.6 3.6 3.6 0 20 C -3.6 3.6 -3.6 3.6 -20 0 C -3.6 -3.6 -3.6 -3.6 0 -20Z" fill="currentColor" />
    </svg>
  );
}
export function HeartShape({ className, ...p }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 28" className={className} aria-hidden {...p}>
      <path d="M16 27.2C14.6 26 1 16.6 1 8.6 1 4.1 4.4 1 8.6 1c3.2 0 5.9 1.8 7.4 4.5C17.5 2.8 20.2 1 23.4 1 27.6 1 31 4.1 31 8.6c0 8-13.6 17.4-15 18.6Z" fill="currentColor" />
    </svg>
  );
}
export function Flower({ className, center = '#FFF9F1', ...p }: SVGProps<SVGSVGElement> & { center?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden {...p}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return <circle key={i} cx={Math.cos(a) * 31} cy={Math.sin(a) * 31} r={24} fill="currentColor" />;
      })}
      <circle r={19} fill={center} />
    </svg>
  );
}
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 20" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M2 14 C 20 2, 36 2, 52 12 S 86 22, 102 10 S 136 0, 152 10 S 184 20, 198 6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** Round rotating text sticker */
export function SpinSticker({ text, className }: { text: string; className?: string }) {
  const id = `c${text.length}${text.charCodeAt(0)}`;
  const arabic = /[؀-ۿ]/.test(text);
  // Ring circumference ≈ 239 units. Repeat the phrase as many times as fits, then spread it evenly.
  // Arabic is cursive: no letter-spacing / stretching, or the letters disconnect. direction="ltr" keeps
  // RTL text on the path (Chrome otherwise lays it out before the path start, where it is invisible).
  const unit = `${text} ✿ `;
  const approx = unit.length * (arabic ? 4.9 : 7.4);
  const repeat = Math.max(1, Math.floor(239 / approx));
  return (
    <div className={`grid place-items-center rounded-full bg-cream ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
        <defs><path id={id} d="M50 50 m -38 0 a 38 38 0 1 1 76 0 a 38 38 0 1 1 -76 0" /></defs>
        <text direction="ltr" fontSize="10.5" fontWeight="700" letterSpacing={arabic ? 0 : 1.5} fill="#DB2429"
          {...(arabic ? {} : { textLength: 236, lengthAdjust: 'spacing' })}>
          <textPath href={`#${id}`}>{unit.repeat(repeat)}</textPath>
        </text>
      </svg>
      <HeartShape className="h-7 w-7 text-brand" />
    </div>
  );
}

export function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = [...items, ...items, ...items];
  return (
    <div className={`overflow-hidden ${className}`} dir="ltr">
      <div className="marquee-track flex w-max animate-marquee gap-8 py-3">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-lg font-extrabold uppercase">
            {t} <Sparkle className="h-4 w-4" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'start', action }: {
  eyebrow?: string; title?: string | null; subtitle?: string | null; align?: 'start' | 'center'; action?: ReactNode;
}) {
  if (!title) return null;
  return (
    <div className={`mb-8 flex gap-4 ${align === 'center' ? 'flex-col items-center text-center' : 'flex-wrap items-end justify-between'}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>}
        <h2 className="font-display text-3xl font-extrabold leading-tight text-ink md:text-5xl">{title}</h2>
        {subtitle && <p className="mt-3 text-base text-ink-soft md:text-lg">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Price({ price, original, size = 'md' }: { price: number; original?: number; size?: 'sm' | 'md' | 'lg' }) {
  const { lang } = useI18n();
  const off = original ? pct(original, price) : 0;
  const cls = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`font-display font-extrabold text-brand ${cls}`}>{money(price, lang)}</span>
      {off > 0 && <span className="text-sm text-ink-soft line-through decoration-brand/60">{money(original!, lang)}</span>}
    </span>
  );
}

export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  return (
    <span className="inline-flex gap-0.5" dir="ltr" role={onChange ? 'radiogroup' : 'img'} aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i} type="button" disabled={!onChange} onClick={() => onChange?.(i)}
          className={onChange ? 'cursor-pointer transition hover:scale-110' : 'cursor-default'}
          aria-label={`${i}`}
        >
          <HeartShape style={{ width: size, height: size }} className={i <= value ? 'text-brand' : 'text-brand/20'} />
        </button>
      ))}
    </span>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] w-full rounded-[1.75rem]" />
      <Skeleton className="mt-4 h-5 w-3/4" />
      <Skeleton className="mt-2 h-4 w-1/2" />
    </div>
  );
}

export function EmptyState({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="relative mb-6 h-36 w-36">
        <div className="absolute inset-0 rounded-[45%_55%_60%_40%] bg-brand-soft" />
        <svg viewBox="0 0 120 120" className="absolute inset-0 m-auto h-28 w-28 animate-float" aria-hidden>
          <path d="M30 44 h60 l-6 56 a8 8 0 0 1 -8 7 h-32 a8 8 0 0 1 -8 -7z" fill="#DB2429" stroke="#2B1D1C" strokeWidth="3" />
          <path d="M44 44 v-8 a16 16 0 0 1 32 0 v8" fill="none" stroke="#2B1D1C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="68" r="3" fill="#2B1D1C" /><circle cx="70" cy="68" r="3" fill="#2B1D1C" />
          <path d="M52 80 q8 -6 16 0" fill="none" stroke="#2B1D1C" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <Sparkle className="absolute -end-2 top-2 h-6 w-6 text-brand" />
      </div>
      <h3 className="font-display text-2xl font-extrabold">{title}</h3>
      {sub && <p className="mt-2 max-w-sm text-ink-soft">{sub}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

// ---------- brand icons (lucide no longer ships brand marks) ----------
export function SocialIcon({ platform, className = 'h-5 w-5' }: { platform: string; className?: string }) {
  const p = platform.toLowerCase();
  if (p === 'instagram')
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    );
  if (p === 'facebook')
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z" />
      </svg>
    );
  if (p === 'whatsapp')
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
      </svg>
    );
  if (p === 'tiktok')
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z" />
      </svg>
    );
  return <span className={className}>•</span>;
}
