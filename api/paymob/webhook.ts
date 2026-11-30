import type { VercelRequest, VercelResponse } from '@vercel/node';
import { body, db, noStore } from '../_lib/server.js';
import { toTxn, verifyTransactionHmac } from '../_lib/paymob.js';

/**
 * POST /api/paymob/webhook — Paymob "Transaction processed callback".
 * The HMAC is the ONLY thing that makes this trustworthy; unsigned or mismatched calls are rejected.
 * Idempotent: replays of the same transaction state are recorded once (payment_events.event_key).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  const b = body(req);
  const obj = b.obj;
  const hmac = String(req.query.hmac || '');

  if (b.type && b.type !== 'TRANSACTION') return res.status(200).json({ ignored: b.type });
  if (!obj || !verifyTransactionHmac(obj, hmac)) {
    console.warn('[paymob webhook] rejected: invalid HMAC');
    return res.status(401).json({ error: 'INVALID_HMAC' });
  }

  const { data, error } = await db().rpc('apply_paymob_transaction', { p: toTxn(obj, 'webhook') });
  if (error) {
    console.error('[paymob webhook]', error.message);
    return res.status(500).json({ error: 'SERVER_ERROR' }); // Paymob retries on non-2xx
  }
  return res.status(200).json({ ok: true, outcome: data?.outcome });
}
