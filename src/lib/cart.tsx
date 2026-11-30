import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import type { CartCalc, CartLine } from './types';

interface CartCtx {
  lines: CartLine[];
  count: number;
  coupon: string;
  calc: CartCalc | null;
  calcLoading: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  add: (line: CartLine, openDrawer?: boolean) => void;
  setQty: (productId: string, variantId: string | null, qty: number) => void;
  remove: (productId: string, variantId: string | null) => void;
  clear: () => void;
  setCoupon: (c: string) => void;
  refresh: () => void;
  /** last item added (drives the add-to-cart bounce) */
  bump: number;
}

const KEY = 'lgc_cart_v1';
const Ctx = createContext<CartCtx>(null as unknown as CartCtx);

function load(): { lines: CartLine[]; coupon: string } {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { lines: Array.isArray(raw.lines) ? raw.lines : [], coupon: typeof raw.coupon === 'string' ? raw.coupon : '' };
  } catch { return { lines: [], coupon: '' }; }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const initial = useRef(load());
  const [lines, setLines] = useState<CartLine[]>(initial.current.lines);
  const [coupon, setCoupon] = useState(initial.current.coupon);
  const [calc, setCalc] = useState<CartCalc | null>(null);
  const [calcLoading, setCalcLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ lines, coupon })); } catch { /* ignore */ }
  }, [lines, coupon]);

  // sync between tabs
  useEffect(() => {
    const on = (e: StorageEvent) => { if (e.key === KEY) { const x = load(); setLines(x.lines); setCoupon(x.coupon); } };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);

  // server-side price calculation (authoritative numbers come from the database)
  useEffect(() => {
    if (!lines.length) { setCalc(null); return; }
    let alive = true;
    setCalcLoading(true);
    const h = setTimeout(async () => {
      const { data, error } = await supabase.rpc('calc_cart', { p_items: lines, p_coupon: coupon || null });
      if (!alive) return;
      setCalcLoading(false);
      if (!error && data) setCalc(data as CartCalc);
    }, 150);
    return () => { alive = false; clearTimeout(h); };
  }, [lines, coupon, tick]);

  const same = (l: CartLine, p: string, v: string | null) => l.product_id === p && (l.variant_id ?? null) === (v ?? null);

  const add = useCallback((line: CartLine, openDrawer = true) => {
    setLines((cur) => {
      const ex = cur.find((l) => same(l, line.product_id, line.variant_id));
      if (ex) return cur.map((l) => (l === ex ? { ...l, quantity: Math.min(99, l.quantity + line.quantity) } : l));
      return [...cur, { ...line, variant_id: line.variant_id ?? null }];
    });
    setBump((b) => b + 1);
    if (openDrawer) setDrawerOpen(true);
  }, []);
  const setQty = useCallback((p: string, v: string | null, q: number) => {
    setLines((cur) => (q <= 0 ? cur.filter((l) => !same(l, p, v)) : cur.map((l) => (same(l, p, v) ? { ...l, quantity: Math.min(99, q) } : l))));
  }, []);
  const remove = useCallback((p: string, v: string | null) => setLines((cur) => cur.filter((l) => !same(l, p, v))), []);
  const clear = useCallback(() => { setLines([]); setCoupon(''); }, []);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(() => ({
    lines, count: lines.reduce((s, l) => s + l.quantity, 0), coupon, calc, calcLoading, drawerOpen, setDrawerOpen,
    add, setQty, remove, clear, setCoupon, refresh, bump,
  }), [lines, coupon, calc, calcLoading, drawerOpen, add, setQty, remove, clear, refresh, bump]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);

// ---------- wishlist ----------
const WKEY = 'lgc_wishlist_v1';
const WCtx = createContext<{ ids: string[]; toggle: (id: string) => void; has: (id: string) => boolean }>(null as any);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(WKEY) || '[]'); } catch { return []; } });
  useEffect(() => { try { localStorage.setItem(WKEY, JSON.stringify(ids)); } catch { /* ignore */ } }, [ids]);
  const toggle = useCallback((id: string) => setIds((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])), []);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  return <WCtx.Provider value={{ ids, toggle, has }}>{children}</WCtx.Provider>;
}
export const useWishlist = () => useContext(WCtx);
