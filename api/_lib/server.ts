import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';

let _admin: SupabaseClient | null = null;

/** Service-role client. Server only — bypasses RLS, never ship to the browser. */
export function db() {
  if (_admin) return _admin;
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not configured');
  _admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return _admin;
}

export function clientIp(req: VercelRequest) {
  const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xf || String(req.headers['x-real-ip'] || '') || req.socket?.remoteAddress || 'unknown';
}

export function hashKey(v: string) {
  return crypto.createHash('sha256').update(`${process.env.RATE_LIMIT_SALT || 'lgc'}:${v}`).digest('hex').slice(0, 32);
}

/** Fixed-window rate limit stored in Postgres (works across serverless instances). */
export async function rateLimit(key: string, max: number, windowSeconds: number) {
  const { data, error } = await db().rpc('check_rate_limit', { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) { console.error('rateLimit', error.message); return true; } // fail open on infra errors, never block sales
  return data === true;
}

export function siteUrl(req: VercelRequest) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const proto = String(req.headers['x-forwarded-proto'] || 'https');
  return `${proto}://${req.headers.host}`;
}

export function body(req: VercelRequest): Record<string, any> {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(String(req.body || '{}')); } catch { return {}; }
}

export function noStore(res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
}

/** Validates the caller's Supabase JWT and returns their admin role (or null). */
export async function requireAdmin(req: VercelRequest, roles?: string[]) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await db().auth.getUser(token);
  if (error || !data.user) return null;
  const { data: prof } = await db().from('admin_profiles').select('role,is_active').eq('user_id', data.user.id).maybeSingle();
  if (!prof?.is_active) return null;
  if (roles && !roles.includes(prof.role)) return null;
  return { user: data.user, role: prof.role as string };
}

/** Extract the business error code raised by Postgres functions. */
export function pgCode(err: { message?: string; details?: string } | null) {
  const msg = err?.message || '';
  const m = msg.match(/^[A-Z_]+$/) ? msg : (msg.match(/\b([A-Z][A-Z_]{3,})\b/)?.[1] || 'SERVER_ERROR');
  return m;
}
