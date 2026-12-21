import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, PackageSearch, Search, ShoppingBag, X } from 'lucide-react';
import { Toaster } from 'sonner';
import { langPath } from '@/lib/langUrl';
import { useI18n } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useCart, useWishlist } from '@/lib/cart';
import { money, pick, waLink } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import CartDrawer from './CartDrawer';
import Footer from './Footer';
import { HeartShape, SocialIcon, Sparkle } from './ui';

function Countdown({ to }: { to: string }) {
  const { t } = useI18n();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const ms = new Date(to).getTime() - now;
  if (!(ms > 0)) return null;
  const d = Math.floor(ms / 864e5), h = Math.floor((ms / 36e5) % 24), m = Math.floor((ms / 6e4) % 60), s = Math.floor((ms / 1e3) % 60);
  const box = (v: number, l: string) => <span className="rounded-md bg-black/15 px-1.5 py-0.5 tabular-nums">{String(v).padStart(2, '0')}{l}</span>;
  return (
    <span className="ms-3 inline-flex items-center gap-1 text-xs font-bold" dir="ltr">
      <span className="opacity-80">{t('home.countdown')}</span>{box(d, t('home.d'))}{box(h, t('home.h'))}{box(m, t('home.m'))}{box(s, t('home.s'))}
    </span>
  );
}

/**
 * The bar text is split on ✿. A part containing {threshold} is the free-shipping promise: it shows the live
 * threshold from Admin → Shipping, and is dropped entirely while free shipping is switched off.
 */
function announcementText(text: string, shipping: { free_shipping_enabled: boolean; free_shipping_threshold: number } | null, lang: 'ar' | 'en') {
  if (!text) return '';
  return text.split('✿').map((p) => p.trim()).filter(Boolean)
    .filter((p) => !p.includes('{threshold}') || shipping?.free_shipping_enabled)
    .map((p) => p.replaceAll('{threshold}', money(shipping?.free_shipping_threshold ?? 0, lang)))
    .join(' ✿ ');
}

function AnnouncementBar() {
  const { settings, shipping } = useStore();
  const { lang } = useI18n();
  const a = settings.announcement;
  if (!a?.enabled) return null;
  const text = announcementText(pick(a, 'text', lang), shipping, lang);
  if (!text) return null;
  const inner = (
    <>
      <Sparkle className="hidden h-3 w-3 sm:block" />
      <span>{text}</span>
      {a.countdown_enabled && a.countdown_ends_at && <Countdown to={a.countdown_ends_at} />}
    </>
  );
  return (
    <div style={{ background: a.bg_color || '#DB2429', color: a.text_color || '#FFF9F1' }} className="relative z-40 text-center text-xs font-semibold sm:text-sm">
      {a.link ? (
        <Link to={a.link} className="flex flex-wrap items-center justify-center gap-2 px-4 py-2.5">{inner}</Link>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-2.5">{inner}</div>
      )}
    </div>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.form
            initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => { e.preventDefault(); onClose(); nav(`/shop?q=${encodeURIComponent(q.trim())}`); }}
            className="mx-auto mt-20 flex max-w-2xl items-center gap-3 rounded-full border-2 border-ink bg-cream p-2 ps-6 shadow-[var(--shadow-pop)] mx-4 sm:mx-auto"
          >
            <Search className="h-5 w-5 shrink-0 text-brand" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('shop.search')} className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none" />
            <button className="btn-primary !px-5 !py-2.5">{t('nav.search')}</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A real link (so search engines can follow it) that switches language without reloading. */
function LangLink({ className, children }: { className: string; children: ReactNode }) {
  const { lang, setLang } = useI18n();
  const { pathname } = useLocation();
  const other = lang === 'ar' ? 'en' : 'ar';
  return (
    <a href={langPath(pathname, other)} hrefLang={other} lang={other} className={className} aria-label={other === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setLang(other); }}>
      {children}
    </a>
  );
}

function Header() {
  const { t, lang } = useI18n();
  const { settings, categories } = useStore();
  const { count, setDrawerOpen, bump } = useCart();
  const { ids } = useWishlist();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  useEffect(() => { setMenu(false); }, [loc.pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/shop', label: t('nav.shop') },
    ...(categories.some((c) => c.slug === 'bundles') ? [{ to: '/shop/bundles', label: t('nav.bundles') }] : []),
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];
  // /shop also matches /shop/bundles, which has its own link
  const shadowed = (to: string) => to === '/shop' && loc.pathname.startsWith('/shop/bundles');
  const logo = settings.general?.logo_url || '/brand/logo.webp';
  const name = pick(settings.general, 'store_name', lang) || 'Lovely Girl';
  const iconBtn = 'relative grid h-11 w-11 place-items-center rounded-full transition hover:bg-blush';

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all ${scrolled ? 'bg-cream/90 shadow-[0_1px_0_#f0dfd3] backdrop-blur-md' : 'bg-cream'}`}>
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-2 px-4 md:px-8">
          <button className={`${iconBtn} md:hidden`} onClick={() => setMenu(true)} aria-label={t('nav.menu')}><Menu className="h-6 w-6" /></button>
          <Link to="/" className="flex shrink-0 items-center" aria-label={name}>
            <img src={logo} alt={name} className="h-12 w-auto md:h-14" width={93} height={56} />
          </Link>
          <nav className="mx-auto hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end}
                className={({ isActive }) => `whitespace-nowrap rounded-full px-2.5 py-2 text-[15px] font-semibold transition lg:px-4 ${isActive && !shadowed(l.to) ? 'bg-ink text-cream' : 'hover:bg-blush'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-0.5 md:ms-0">
            <LangLink className="hidden h-10 items-center rounded-full border-2 border-ink px-3 text-xs font-extrabold transition hover:bg-ink hover:text-cream sm:flex">{t('lang.switch')}</LangLink>
            <button className={iconBtn} onClick={() => setSearch(true)} aria-label={t('nav.search')}><Search className="h-5 w-5" /></button>
            <Link to="/track" className={`${iconBtn} hidden sm:grid`} aria-label={t('nav.account')}><PackageSearch className="h-5 w-5" /></Link>
            <Link to="/wishlist" className={`${iconBtn} hidden sm:grid`} aria-label={t('nav.wishlist')}>
              <Heart className="h-5 w-5" />
              {ids.length > 0 && <span className="absolute end-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-brand" />}
            </Link>
            <motion.button key={bump} animate={bump ? { scale: [1, 1.25, 0.95, 1], rotate: [0, -8, 6, 0] } : {}} transition={{ duration: 0.5 }}
              className={`${iconBtn} bg-brand !text-cream hover:!bg-brand-dark`} onClick={() => setDrawerOpen(true)} aria-label={t('nav.cart')}>
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-cream bg-ink px-1 text-[10px] font-bold text-cream">{count}</span>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[60] bg-ink/40 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside
              initial={{ x: lang === 'ar' ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: lang === 'ar' ? '100%' : '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="absolute inset-y-0 start-0 flex w-[85%] max-w-sm flex-col bg-cream p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-8 flex items-center justify-between">
                <img src={logo} alt={name} className="h-14 w-auto" />
                <button className={iconBtn} onClick={() => setMenu(false)} aria-label={t('nav.close')}><X className="h-6 w-6" /></button>
              </div>
              <nav className="flex flex-col gap-1">
                {[...links, { to: '/faq', label: t('nav.faq') }, { to: '/track', label: t('nav.account') }, { to: '/wishlist', label: t('nav.wishlist') }].map((l) => (
                  <NavLink key={l.to} to={l.to} end={(l as any).end}
                    className={({ isActive }) => `font-display rounded-2xl px-4 py-3 text-2xl font-extrabold ${isActive && !shadowed(l.to) ? 'bg-brand text-cream' : ''}`}>
                    {l.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-auto space-y-4">
                <LangLink className="btn-ghost w-full">{lang === 'ar' ? 'English' : 'العربية'}</LangLink>
                <SocialRow />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </>
  );
}

export function SocialRow({ dark = false }: { dark?: boolean }) {
  const { socials } = useStore();
  if (!socials.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {socials.map((s) => (
        <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform}
          className={`grid h-11 w-11 place-items-center rounded-full border-2 transition hover:-translate-y-0.5 ${dark ? 'border-cream/30 text-cream hover:bg-cream hover:text-brand' : 'border-ink text-ink hover:bg-ink hover:text-cream'}`}>
          <SocialIcon platform={s.platform} />
        </a>
      ))}
    </div>
  );
}

function WhatsAppFloat() {
  const { settings, socials } = useStore();
  const { lang, t } = useI18n();
  const c = settings.contact;
  const wa = socials.find((s) => s.platform === 'whatsapp');
  if (!c?.floating_whatsapp || !wa) return null;
  const msg = pick(c, 'whatsapp_message', lang);
  const href = wa.url.includes('wa.me') && msg ? `${wa.url}${wa.url.includes('?') ? '&' : '?'}text=${encodeURIComponent(msg)}` : wa.url || waLink(c.whatsapp);
  return (
    <motion.a
      href={href} target="_blank" rel="noopener noreferrer" aria-label={t('common.whatsappUs')}
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: 'spring' }}
      className="no-print fixed bottom-5 end-5 z-40 grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-[#25D366] text-white shadow-[var(--shadow-pop-sm)] transition hover:-translate-y-1"
    >
      <SocialIcon platform="whatsapp" className="h-7 w-7" />
    </motion.a>
  );
}

function Maintenance() {
  const { settings } = useStore();
  const { lang, t } = useI18n();
  return (
    <div className="grid min-h-screen place-items-center bg-brand p-6 text-center text-cream">
      <div>
        <HeartShape className="mx-auto mb-6 h-16 w-16 animate-float" />
        <h1 className="font-display text-5xl font-extrabold">{t('maintenance.title')}</h1>
        <p className="mt-4 text-lg opacity-90">{pick(settings.general, 'maintenance_message', lang)}</p>
        <div className="mt-8 flex justify-center"><SocialRow dark /></div>
      </div>
    </div>
  );
}

export default function StoreLayout() {
  const { settings, ready, failed } = useStore();
  const { lang } = useI18n();
  const loc = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [loc.pathname]);
  useEffect(() => {
    if (!settings.general?.maintenance_mode) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      const { data: ok } = await supabase.rpc('is_admin');
      setIsAdmin(!!ok);
    });
  }, [settings.general?.maintenance_mode]);

  if (ready && settings.general?.maintenance_mode && !isAdmin) return <Maintenance />;

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Header />
      {failed && (
        <div className="bg-ink px-4 py-2 text-center text-sm text-cream">
          {lang === 'ar' ? 'مش قادرين نوصل للمتجر دلوقتي. جربي تحدّثي الصفحة.' : 'We can’t reach the store right now. Please refresh.'}
        </div>
      )}
      <main className="flex-1">
        <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
      <Toaster position={lang === 'ar' ? 'top-left' : 'top-right'} dir={lang === 'ar' ? 'rtl' : 'ltr'}
        toastOptions={{ className: '!rounded-2xl !border-2 !border-ink !bg-cream !text-ink !font-semibold' }} />
    </div>
  );
}
