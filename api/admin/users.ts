import type { VercelRequest, VercelResponse } from '@vercel/node';
import { body, db, noStore, requireAdmin } from '../_lib/server.js';

const ROLES = ['owner', 'admin', 'editor', 'support'];

/**
 * Admin user management (owner only). There is no public sign-up: accounts exist only when an owner creates them.
 * GET    → list admins
 * POST   {email, password, full_name, role} → create
 * PATCH  {user_id, role?, is_active?, password?} → update
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  const me = await requireAdmin(req, ['owner']);
  if (!me) return res.status(403).json({ error: 'FORBIDDEN' });
  const b = body(req);

  if (req.method === 'GET') {
    const { data } = await db().from('admin_profiles').select('*').order('created_at');
    return res.status(200).json(data ?? []);
  }

  if (req.method === 'POST') {
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const role = ROLES.includes(b.role) ? b.role : 'support';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'INVALID_EMAIL' });
    if (password.length < 10) return res.status(400).json({ error: 'WEAK_PASSWORD' });
    const { data, error } = await db().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: b.full_name || '' } });
    if (error || !data.user) return res.status(400).json({ error: error?.message || 'CREATE_FAILED' });
    const { error: e2 } = await db().from('admin_profiles').insert({ user_id: data.user.id, email, full_name: String(b.full_name || '').slice(0, 80), role });
    if (e2) return res.status(400).json({ error: e2.message });
    return res.status(201).json({ user_id: data.user.id });
  }

  if (req.method === 'PATCH') {
    const id = String(b.user_id || '');
    if (id === me.user.id && (b.is_active === false || (b.role && b.role !== 'owner'))) return res.status(400).json({ error: 'CANNOT_DEMOTE_SELF' });
    const patch: Record<string, unknown> = {};
    if (b.role && ROLES.includes(b.role)) patch.role = b.role;
    if (typeof b.is_active === 'boolean') patch.is_active = b.is_active;
    if (typeof b.full_name === 'string') patch.full_name = b.full_name.slice(0, 80);
    if (Object.keys(patch).length) {
      const { error } = await db().from('admin_profiles').update(patch).eq('user_id', id);
      if (error) return res.status(400).json({ error: error.message });
    }
    if (typeof b.password === 'string' && b.password) {
      if (b.password.length < 10) return res.status(400).json({ error: 'WEAK_PASSWORD' });
      const { error } = await db().auth.admin.updateUserById(id, { password: b.password });
      if (error) return res.status(400).json({ error: error.message });
    }
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
}
