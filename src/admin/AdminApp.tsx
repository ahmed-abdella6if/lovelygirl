import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { Toaster } from 'sonner';
import {
  BadgePercent, CreditCard, ExternalLink, FileText, Gift, Home, LayoutDashboard, Loader2, LogOut, Mail, Menu, MessageSquareHeart,
  Package, Settings, Share2, ShieldCheck, ShoppingCart, Tags, Truck, Users, X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { AdminCtx, can, Forbidden, type Role } from './ui';
import { OrderSoundButton, useOrderAlerts } from './OrderAlerts';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Products from './pages/Products';
import ProductEdit from './pages/ProductEdit';
import Categories from './pages/Categories';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Shipping from './pages/Shipping';
import Coupons from './pages/Coupons';
import Promotions from './pages/Promotions';
import Reviews from './pages/Reviews';
import Homepage from './pages/Homepage';
import Pages from './pages/Pages';
import Social from './pages/Social';
import SettingsPage from './pages/Settings';
import Payments from './pages/Payments';
import Admins from './pages/Admins';
import Newsletter from './pages/Newsletter';

function Login() {
  const { t, lang, setLang } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setErr(error.message.toLowerCase().includes('rate') ? error.message : t('a.badLogin'));
  };
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <form onSubmit={submit} className="a-card w-full max-w-sm space-y-4 p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <img src="/brand/logo.webp" alt="Lovely Girl" className="h-12 w-auto" />
          <button type="button" className="text-xs font-bold text-slate-500" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'EN' : 'عربي'}</button>
        </div>
        <h1 className="text-xl font-bold">{t('a.login')}</h1>
        <div><label className="a-label" htmlFor="em">{t('a.email')}</label><input id="em" type="email" autoComplete="username" dir="ltr" className="a-input" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="a-label" htmlFor="pw">{t('a.password')}</label><input id="pw" type="password" autoComplete="current-password" dir="ltr" className="a-input" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {err && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <button className="a-btn-primary w-full" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('a.signIn')}</button>
      </form>
    </div>
  );
}

function Shell({ role, email, children }: { role: Role; email: string; children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const alerts = useOrderAlerts(can(role, 'orders'));
  useEffect(() => setOpen(false), [loc.pathname]);
  const groups: { label?: string; items: { to: string; label: string; icon: any; area?: Parameters<typeof can>[1] }[] }[] = [
    { items: [{ to: '/admin', label: t('a.dashboard'), icon: LayoutDashboard }] },
    { label: lang === 'ar' ? 'المبيعات' : 'Sales', items: [
      { to: '/admin/orders', label: t('a.orders'), icon: ShoppingCart, area: 'orders' },
      { to: '/admin/customers', label: t('a.customers'), icon: Users, area: 'orders' },
      { to: '/admin/reviews', label: t('a.reviews'), icon: MessageSquareHeart },
    ] },
    { label: lang === 'ar' ? 'الكتالوج' : 'Catalog', items: [
      { to: '/admin/products', label: t('a.products'), icon: Package, area: 'catalog' },
      { to: '/admin/categories', label: t('a.categories'), icon: Tags, area: 'catalog' },
      { to: '/admin/coupons', label: t('a.coupons'), icon: BadgePercent, area: 'catalog' },
      { to: '/admin/promotions', label: t('a.promotions'), icon: Gift, area: 'catalog' },
    ] },
    { label: lang === 'ar' ? 'المحتوى' : 'Content', items: [
      { to: '/admin/homepage', label: t('a.content'), icon: Home, area: 'content' },
      { to: '/admin/pages', label: t('a.pages'), icon: FileText, area: 'content' },
      { to: '/admin/social', label: t('a.social'), icon: Share2, area: 'content' },
      { to: '/admin/newsletter', label: t('a.newsletter'), icon: Mail, area: 'content' },
    ] },
    { label: lang === 'ar' ? 'الإعدادات' : 'Settings', items: [
      { to: '/admin/shipping', label: t('a.shipping'), icon: Truck, area: 'settings' },
      { to: '/admin/payments', label: t('a.integrations'), icon: CreditCard, area: 'settings' },
      { to: '/admin/settings', label: t('a.settings'), icon: Settings, area: 'settings' },
      { to: '/admin/admins', label: t('a.admins'), icon: ShieldCheck, area: 'owner' },
    ] },
  ];
  const nav = (
    <nav className="space-y-5">
      {groups.map((g, i) => {
        const items = g.items.filter((it) => !it.area || can(role, it.area));
        if (!items.length) return null;
        return (
          <div key={i}>
            {g.label && <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{g.label}</p>}
            {items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.to === '/admin'}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                <it.icon className="h-4 w-4" />{it.label}
              </NavLink>
            ))}
          </div>
        );
      })}
    </nav>
  );
  const side = (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="mb-6 flex items-center gap-2 px-2"><img src="/brand/logo.webp" alt="Lovely Girl" className="h-12 w-auto" /></Link>
      <div className="flex-1 overflow-y-auto pb-4">{nav}</div>
      <div className="space-y-1 border-t border-slate-200 pt-3">
        <p className="truncate px-3 text-xs text-slate-500" title={email}>{email} · <span className="font-semibold capitalize">{role}</span></p>
        {can(role, 'orders') && <OrderSoundButton {...alerts} />}
        <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="w-full rounded-xl px-3 py-2 text-start text-sm text-slate-600 hover:bg-slate-100">{lang === 'ar' ? 'English' : 'العربية'}</button>
        <a href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"><ExternalLink className="h-4 w-4" />{t('a.viewStore')}</a>
        <button onClick={() => supabase.auth.signOut()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" />{t('a.signOut')}</button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-slate-50 font-[system-ui] text-slate-800 [font-family:'Plus_Jakarta_Sans',system-ui] rtl:[font-family:'IBM_Plex_Sans_Arabic',system-ui]">
      <aside className="no-print fixed inset-y-0 start-0 z-30 hidden w-64 border-e border-slate-200 bg-white p-4 lg:block">{side}</aside>
      <header className="no-print sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="rounded-lg p-1.5 hover:bg-slate-100" aria-label="Menu"><Menu className="h-5 w-5" /></button>
        <img src="/brand/logo.webp" alt="Lovely Girl" className="h-9 w-auto" />
      </header>
      {open && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="absolute inset-y-0 start-0 w-72 bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <button className="absolute end-3 top-3 rounded-lg p-1.5 hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            {side}
          </aside>
        </div>
      )}
      <main className="p-4 md:p-8 lg:ms-64">{children}</main>
    </div>
  );
}

export default function AdminApp() {
  const { lang } = useI18n();
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<{ role: Role } | null | undefined>(undefined);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex,nofollow';
    document.head.appendChild(meta);
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { sub.subscription.unsubscribe(); meta.remove(); };
  }, []);

  useEffect(() => {
    if (!session) { setProfile(session === null ? null : undefined); return; }
    supabase.from('admin_profiles').select('role,is_active').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => setProfile(data?.is_active ? { role: data.role as Role } : null));
  }, [session]);

  const toaster = <Toaster position={lang === 'ar' ? 'bottom-left' : 'bottom-right'} richColors />;
  if (session === undefined || (session && profile === undefined)) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>;
  if (!session) return <>{toaster}<Login /></>;
  if (!profile) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-4 text-center">
        <div className="a-card max-w-sm p-8">
          <p className="font-semibold">{lang === 'ar' ? 'الحساب ده مالوش صلاحية دخول.' : 'This account does not have admin access.'}</p>
          <button onClick={() => supabase.auth.signOut()} className="a-btn-ghost mt-4">{lang === 'ar' ? 'تسجيل الخروج' : 'Sign out'}</button>
        </div>
      </div>
    );
  }
  const role = profile.role;
  const gate = (area: Parameters<typeof can>[1], el: ReactNode) => (can(role, area) ? el : <Forbidden />);

  return (
    <AdminCtx.Provider value={{ session, role, email: session.user.email || '' }}>
      {toaster}
      <Shell role={role} email={session.user.email || ''}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={gate('orders', <Orders />)} />
          <Route path="orders/:id" element={gate('orders', <OrderDetail />)} />
          <Route path="customers" element={gate('orders', <Customers />)} />
          <Route path="customers/:id" element={gate('orders', <CustomerDetail />)} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="products" element={gate('catalog', <Products />)} />
          <Route path="products/:id" element={gate('catalog', <ProductEdit />)} />
          <Route path="categories" element={gate('catalog', <Categories />)} />
          <Route path="coupons" element={gate('catalog', <Coupons />)} />
          <Route path="promotions" element={gate('catalog', <Promotions />)} />
          <Route path="homepage" element={gate('content', <Homepage />)} />
          <Route path="pages" element={gate('content', <Pages />)} />
          <Route path="social" element={gate('content', <Social />)} />
          <Route path="newsletter" element={gate('content', <Newsletter />)} />
          <Route path="shipping" element={gate('settings', <Shipping />)} />
          <Route path="payments" element={gate('settings', <Payments />)} />
          <Route path="settings" element={gate('settings', <SettingsPage />)} />
          <Route path="admins" element={gate('owner', <Admins />)} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Shell>
    </AdminCtx.Provider>
  );
}
