import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { useI18n } from './i18n';
import type { Banner, Category, HomeSection, SocialLink } from './types';

export interface Settings {
  general: Record<string, any>;
  payments: Record<string, any>;
  seo: Record<string, any>;
  announcement: Record<string, any>;
  contact: Record<string, any>;
  footer: Record<string, any>;
  [k: string]: Record<string, any>;
}

interface StoreCtx {
  ready: boolean;
  failed: boolean;
  settings: Settings;
  socials: SocialLink[];
  categories: Category[];
  sections: HomeSection[];
  banners: Banner[];
  shipping: { free_shipping_enabled: boolean; free_shipping_threshold: number } | null;
  reload: () => Promise<void>;
}

const empty: Settings = { general: {}, payments: {}, seo: {}, announcement: {}, contact: {}, footer: {} };
const Ctx = createContext<StoreCtx>(null as unknown as StoreCtx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<StoreCtx, 'reload'>>({
    ready: false, failed: false, settings: empty, socials: [], categories: [], sections: [], banners: [], shipping: null,
  });

  const load = useCallback(async () => {
    const [s, so, c, h, b, sh] = await Promise.all([
      supabase.from('website_settings').select('key,value'),
      supabase.from('social_links').select('*').eq('is_enabled', true).order('sort_order'),
      supabase.from('categories').select('*').eq('is_visible', true).order('sort_order'),
      supabase.from('homepage_sections').select('*').order('sort_order'),
      supabase.from('banners').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('shipping_settings').select('free_shipping_enabled,free_shipping_threshold').eq('id', 1).maybeSingle(),
    ]);
    if (s.error) { setState((x) => ({ ...x, ready: true, failed: true })); return; }
    const settings = { ...empty } as Settings;
    for (const row of s.data ?? []) settings[row.key] = row.value ?? {};
    const now = Date.now();
    setState({
      ready: true, failed: false, settings,
      shipping: sh.data ? { free_shipping_enabled: !!sh.data.free_shipping_enabled, free_shipping_threshold: Number(sh.data.free_shipping_threshold) } : null,
      socials: (so.data ?? []) as SocialLink[],
      categories: (c.data ?? []) as Category[],
      sections: (h.data ?? []) as HomeSection[],
      banners: ((b.data ?? []) as Banner[]).filter((x) =>
        (!x.starts_at || new Date(x.starts_at).getTime() <= now) && (!x.ends_at || new Date(x.ends_at).getTime() > now)),
    });
  }, []);

  useEffect(() => { load(); }, [load]);

  // store default language (Admin → Settings), unless the visitor picked one
  const { setDefaultLang } = useI18n();
  const defaultLang = state.settings.general?.default_lang;
  useEffect(() => { if (defaultLang) setDefaultLang(defaultLang); }, [defaultLang, setDefaultLang]);

  // keep favicon in sync with settings
  useEffect(() => {
    const fav = state.settings.general?.favicon_url;
    const el = document.getElementById('favicon') as HTMLLinkElement | null;
    if (fav && el) el.href = fav;
  }, [state.settings.general?.favicon_url]);

  const value = useMemo(() => ({ ...state, reload: load }), [state, load]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
