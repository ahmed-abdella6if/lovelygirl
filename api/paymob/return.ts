import type { VercelRequest, VercelResponse } from '@vercel/node';
import { db, noStore } from '../_lib/server.js';
import { toTxn, verifyRedirectHmac } from '../_lib/paymob.js';

/**
 * GET /api/paymob/return — where Paymob sends the customer after checkout.
 * Query params are only trusted when their HMAC verifies; otherwise we just send the
 * customer to the order page (whose state comes from the verified webhook).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  const q = req.query as Record<string, string>;
  if (verifyRedirectHmac(q)) {
    const { data } = await db().rpc('apply_paymob_transaction', { p: toTxn(q, 'redirect') });
    if (data?.order_number && data?.access_token) {
      return res.redirect(302, `/order/${encodeURIComponent(data.order_number)}?t=${encodeURIComponent(data.access_token)}`);
    }
  }
  // unverified: the browser knows its own pending order (localStorage) — never reveal tokens here
  return res.redirect(302, '/order/return');
}
