import type { VercelRequest, VercelResponse } from '@vercel/node';
import { body, clientIp, db, hashKey, noStore, pgCode, rateLimit, siteUrl } from './_lib/server.js';
import { createIntention, paymobConfig } from './_lib/paymob.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const s = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/**
 * POST /api/checkout
 * Creates the order atomically in Postgres (prices, discounts, shipping and stock are all
 * computed server-side by place_order). For Paymob, then creates a payment intention.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res);
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });

  const b = body(req);
  const ip = clientIp(req);
  if (!(await rateLimit(`checkout:ip:${hashKey(ip)}`, 12, 600))) return res.status(429).json({ error: 'RATE_LIMITED' });

  // ---- shape validation (business validation happens in the database) ----
  const items = Array.isArray(b.items) ? b.items.slice(0, 50) : [];
  const cleanItems = items
    .filter((i: any) => i && UUID.test(String(i.product_id)) && (!i.variant_id || UUID.test(String(i.variant_id))))
    .map((i: any) => ({ product_id: i.product_id, variant_id: i.variant_id || null, quantity: Math.max(1, Math.min(99, parseInt(i.quantity, 10) || 0)) }));
  if (!cleanItems.length) return res.status(400).json({ error: 'EMPTY_CART' });
  const method = b.payment_method === 'paymob' ? 'paymob' : b.payment_method === 'cod' ? 'cod' : null;
  if (!method) return res.status(400).json({ error: 'INVALID_PAYMENT_METHOD' });
  const phone = s(b.phone, 20).replace(/\D/g, '');
  if (phone && !(await rateLimit(`checkout:phone:${hashKey(phone)}`, 6, 600))) return res.status(429).json({ error: 'RATE_LIMITED' });

  const cfg = paymobConfig();
  if (method === 'paymob' && !cfg.configured) return res.status(400).json({ error: 'PAYMENT_METHOD_DISABLED' });

  const payload = {
    idempotency_key: UUID.test(String(b.idempotency_key)) ? b.idempotency_key : null,
    payment_method: method,
    full_name: s(b.full_name, 80), phone: s(b.phone, 20), email: s(b.email, 120),
    governorate_id: UUID.test(String(b.governorate_id)) ? b.governorate_id : null,
    area_id: UUID.test(String(b.area_id)) ? b.area_id : null,
    city: s(b.city, 80), address: s(b.address, 300), notes: s(b.notes, 500),
    coupon_code: s(b.coupon_code, 40) || null,
    lang: b.lang === 'en' ? 'en' : 'ar',
    items: cleanItems,
  };

  const { data: order, error } = await db().rpc('place_order', { p: payload });
  if (error) {
    const code = pgCode(error);
    let details: unknown = null;
    try { details = error.details ? JSON.parse(error.details) : null; } catch { details = error.details; }
    const status = code === 'SERVER_ERROR' ? 500 : 400;
    if (status === 500) console.error('[checkout] place_order', error);
    return res.status(status).json({ error: code, details });
  }

  if (method === 'cod') {
    return res.status(200).json({ order_number: order.order_number, access_token: order.access_token });
  }

  // ---- Paymob ----
  if (order.duplicate && order.payment_status !== 'pending') {
    // previous attempt with this key is finished (paid/failed) — client should retry with a fresh key
    if (order.payment_status === 'paid') return res.status(200).json({ order_number: order.order_number, access_token: order.access_token });
    return res.status(409).json({ error: 'RETRY_NEW_KEY' });
  }
  const { data: full } = await db().from('orders').select('order_number,total,customer_name,phone,email,governorate_name,area_name,address')
    .eq('id', order.order_id).single();
  const base = siteUrl(req);
  try {
    const intent = await createIntention({
      reference: `${order.order_number}-${Date.now().toString(36)}`,
      amountCents: Math.round(Number(full!.total) * 100),
      orderNumber: order.order_number,
      customer: {
        name: full!.customer_name, phone: full!.phone, email: full!.email,
        governorate: String(full!.governorate_name).split(' / ').pop() || '', city: String(full!.area_name).split(' / ').pop() || '',
        address: full!.address,
      },
      notificationUrl: `${base}/api/paymob/webhook`,
      redirectionUrl: `${base}/api/paymob/return`,
    });
    await db().rpc('set_payment_intention', { p_order: order.order_id, p_intention: intent.id, p_pm_order: intent.paymobOrderId, p_env: cfg.mode });
    return res.status(200).json({ order_number: order.order_number, access_token: order.access_token, payment_url: intent.checkoutUrl });
  } catch (e) {
    // could not start payment: release the order (trigger restocks) so the customer can retry
    await db().from('orders').update({ status: 'cancelled', payment_status: 'failed', internal_notes: 'Paymob intention could not be created' })
      .eq('id', order.order_id).eq('payment_status', 'pending');
    await db().from('payments').update({ status: 'failed', failure_reason: 'INTENTION_FAILED' }).eq('order_id', order.order_id).eq('status', 'pending');
    console.error('[checkout] paymob', (e as Error).message);
    return res.status(502).json({ error: 'PAYMENT_INIT_FAILED' });
  }
}
