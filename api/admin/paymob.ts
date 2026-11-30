import type { VercelRequest, VercelResponse } from '@vercel/node';
import { body, db, noStore, requireAdmin, siteUrl } from '../_lib/server.js';
import { inquireTransaction, paymobConfig, toTxn } from '../_lib/paymob.js';

/**
 * GET  /api/admin/paymob            → integration status (never returns secrets)
 * POST /api/admin/paymob {order_number} → re-check a payment directly with Paymob (needs PAYMOB_API_KEY)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  const admin = await requireAdmin(req);
  if (!admin) return res.status(401).json({ error: 'UNAUTHORIZED' });
  const cfg = paymobConfig();

  if (req.method === 'GET') {
    const base = siteUrl(req);
    const { data: last } = await db().from('payment_events').select('created_at,outcome,source').order('created_at', { ascending: false }).limit(1).maybeSingle();
    return res.status(200).json({
      configured: cfg.configured,
      mode: cfg.mode,
      checks: cfg.checks,
      integration_ids: cfg.integrationIds,
      public_key_hint: cfg.publicKey ? `${cfg.publicKey.slice(0, 14)}…` : null,
      base_url: cfg.base,
      webhook_url: `${base}/api/paymob/webhook`,
      redirect_url: `${base}/api/paymob/return`,
      last_event: last,
      server_ok: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    });
  }

  if (req.method === 'POST') {
    if (!['owner', 'admin', 'support'].includes(admin.role)) return res.status(403).json({ error: 'FORBIDDEN' });
    const num = String(body(req).order_number || '');
    const { data: o } = await db().from('orders').select('id,order_number').eq('order_number', num).maybeSingle();
    if (!o) return res.status(404).json({ error: 'ORDER_NOT_FOUND' });
    const { data: pay } = await db().from('payments').select('provider_order_id').eq('order_id', o.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (!pay?.provider_order_id) return res.status(400).json({ error: 'NO_PAYMOB_ORDER' });
    try {
      const txn = await inquireTransaction(pay.provider_order_id);
      const payload = toTxn(txn, 'reconcile');
      payload.merchant_order_id = o.order_number;
      const { data, error } = await db().rpc('apply_paymob_transaction', { p: payload });
      if (error) throw new Error(error.message);
      return res.status(200).json(data);
    } catch (e) {
      return res.status(400).json({ error: (e as Error).message });
    }
  }
  return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
}
