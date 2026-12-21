import crypto from 'node:crypto';

/**
 * Paymob (Accept, Egypt) — Unified Intention API + Unified Checkout.
 * Docs: https://developers.paymob.com/paymob-docs/developers/intention-apis/create-intention
 *       https://developers.paymob.com/paymob-docs/developers/checkout-experiences/unified-checkout-redirection
 *       https://developers.paymob.com/paymob-docs/developers/webhook-callbacks-and-hmac/hmac/hmac-transaction-callback
 * All credentials live in server env vars only.
 */
export function paymobConfig() {
  const secret = process.env.PAYMOB_SECRET_KEY || '';
  const publicKey = process.env.PAYMOB_PUBLIC_KEY || '';
  const hmac = process.env.PAYMOB_HMAC_SECRET || '';
  const integrationIds = (process.env.PAYMOB_INTEGRATION_IDS || '')
    .split(',').map((x) => Number(x.trim())).filter((n) => Number.isFinite(n) && n > 0);
  const base = (process.env.PAYMOB_BASE_URL || 'https://accept.paymob.com').replace(/\/$/, '');
  const apiKey = process.env.PAYMOB_API_KEY || '';
  const checkoutBase = (process.env.PAYMOB_CHECKOUT_URL || 'https://eg.checkout.paymob.com').replace(/\/$/, '');
  const mode: 'test' | 'live' | null = secret ? (/_test_/i.test(secret) ? 'test' : 'live') : null;
  return {
    secret, publicKey, hmac, integrationIds, base, apiKey, mode, checkoutBase,
    configured: Boolean(secret && publicKey && hmac && integrationIds.length),
    checks: {
      secret_key: Boolean(secret), public_key: Boolean(publicKey), hmac_secret: Boolean(hmac),
      integration_ids: integrationIds.length > 0, api_key_optional: Boolean(apiKey),
      keys_match_mode: !secret || !publicKey || (/_test_/i.test(secret) === /_test_/i.test(publicKey)),
    },
  };
}

export interface IntentionInput {
  reference: string;           // our special_reference (unique per attempt)
  amountCents: number;
  orderNumber: string;
  customer: { name: string; phone: string; email?: string | null; governorate: string; city: string; address: string };
  notificationUrl: string;
  redirectionUrl: string;
}

export async function createIntention(i: IntentionInput) {
  const cfg = paymobConfig();
  if (!cfg.configured) throw new Error('PAYMOB_NOT_CONFIGURED');
  const [first, ...rest] = i.customer.name.trim().split(/\s+/);
  const last = rest.join(' ') || first;
  const phone = i.customer.phone.startsWith('0') ? `+2${i.customer.phone}` : i.customer.phone;
  const email = i.customer.email || `orders+${i.orderNumber.toLowerCase()}@lovelygirlclub.com`;
  const payload = {
    amount: i.amountCents,
    currency: 'EGP',
    payment_methods: cfg.integrationIds,
    // a single line equal to the order total keeps Paymob's item-sum validation exact
    items: [{ name: `Order ${i.orderNumber}`, amount: i.amountCents, description: 'Lovely Girl order', quantity: 1 }],
    billing_data: {
      first_name: first.slice(0, 50), last_name: last.slice(0, 50), phone_number: phone, email,
      street: i.customer.address.slice(0, 200), building: 'NA', floor: 'NA', apartment: 'NA',
      city: i.customer.city || i.customer.governorate, state: i.customer.governorate, country: 'EG',
    },
    customer: { first_name: first.slice(0, 50), last_name: last.slice(0, 50), email },
    special_reference: i.reference,
    notification_url: i.notificationUrl,
    redirection_url: i.redirectionUrl,
    extras: { order_number: i.orderNumber },
    expiration: 3600,
  };
  const r = await fetch(`${cfg.base}/v1/intention/`, {
    method: 'POST',
    headers: { Authorization: `Token ${cfg.secret}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json: any = await r.json().catch(() => ({}));
  if (!r.ok || !json.client_secret) {
    console.error('[paymob] intention failed', r.status, JSON.stringify(json).slice(0, 500));
    throw new Error('PAYMENT_INIT_FAILED');
  }
  return {
    id: String(json.id || ''),
    clientSecret: String(json.client_secret),
    paymobOrderId: json.intention_order_id ? String(json.intention_order_id) : null,
    checkoutUrl: `${cfg.checkoutBase}/?publicKey=${encodeURIComponent(cfg.publicKey)}&clientSecret=${encodeURIComponent(json.client_secret)}`,
  };
}

// ---------- HMAC verification ----------
const FIELDS = [
  'amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction', 'id', 'integration_id',
  'is_3d_secure', 'is_auth', 'is_capture', 'is_refunded', 'is_standalone_payment', 'is_voided', 'order.id', 'owner',
  'pending', 'source_data.pan', 'source_data.sub_type', 'source_data.type', 'success',
];

const str = (v: unknown) => (v === undefined || v === null ? '' : typeof v === 'boolean' ? String(v) : String(v));
const get = (o: any, path: string) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a.toLowerCase()), y = Buffer.from((b || '').toLowerCase());
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function sign(concat: string) {
  return crypto.createHmac('sha512', paymobConfig().hmac).update(concat).digest('hex');
}

/** Transaction processed callback (POST body `obj`). */
export function verifyTransactionHmac(obj: any, received: string) {
  if (!paymobConfig().hmac || !received) return false;
  const concat = FIELDS.map((f) => str(get(obj, f))).join('');
  return safeEqual(sign(concat), received);
}

/** Transaction response callback (GET redirect query string — flattened keys, `order` instead of `order.id`). */
export function verifyRedirectHmac(q: Record<string, any>) {
  if (!paymobConfig().hmac || !q.hmac) return false;
  // Paymob documents `order_id` for the GET callback; older accounts send `order`
  const concat = FIELDS.map((f) => str(f === 'order.id' ? (q.order_id ?? q.order) : q[f])).join('');
  return safeEqual(sign(concat), String(q.hmac));
}

/** "LGC-10023-k3j2" → "LGC-10023" */
export function orderNumberFromReference(ref?: string | null) {
  return (ref || '').match(/^(LGC-\d+)/i)?.[1]?.toUpperCase() || null;
}

const bool = (v: unknown) => v === true || v === 'true';

/** Normalise POST obj or GET query into the payload `apply_paymob_transaction` expects. */
export function toTxn(src: any, source: 'webhook' | 'redirect' | 'reconcile') {
  const isQuery = source === 'redirect';
  const ref = isQuery
    ? src.merchant_order_id
    : (src.order?.merchant_order_id ?? src.payment_key_claims?.extra?.order_number ?? src.merchant_order_id);
  return {
    source,
    transaction_id: str(src.id),
    success: bool(src.success),
    pending: bool(src.pending),
    is_refunded: bool(src.is_refunded),
    is_voided: bool(src.is_voided),
    amount_cents: Number(src.amount_cents),
    currency: str(src.currency || 'EGP'),
    merchant_order_id: orderNumberFromReference(ref),
    paymob_order_id: str(isQuery ? (src.order_id ?? src.order) : src.order?.id) || null,
    message: str(isQuery ? src['data.message'] : src.data?.message) || null,
    environment: paymobConfig().mode,
    payload: isQuery ? { ...src, hmac: undefined } : src,
  };
}

/** Optional server-to-server status check (needs PAYMOB_API_KEY). */
export async function inquireTransaction(paymobOrderId: string) {
  const cfg = paymobConfig();
  if (!cfg.apiKey) throw new Error('PAYMOB_API_KEY_MISSING');
  const auth = await fetch(`${cfg.base}/api/auth/tokens`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: cfg.apiKey }),
  }).then((r) => r.json());
  if (!auth?.token) throw new Error('PAYMOB_AUTH_FAILED');
  const r = await fetch(`${cfg.base}/api/ecommerce/orders/transaction_inquiry`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` },
    body: JSON.stringify({ order_id: paymobOrderId }),
  });
  const json: any = await r.json().catch(() => null);
  if (!r.ok || !json?.id) throw new Error('PAYMOB_TXN_NOT_FOUND');
  return json;
}
