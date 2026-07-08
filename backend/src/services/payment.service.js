import crypto from 'crypto';
import { supabase } from '../config/supabase.js';
import { getOrderById, notifyOrderPlaced } from './order.service.js';

const PAYSTACK_BASE_URL = 'https://api.paystack.co';

function paystackSecret() {
  return process.env.PAYSTACK_SECRET_KEY;
}

export async function findOrderByPaymentReference(reference) {
  const { data, error } = await supabase.from('orders').select('*').eq('payment_reference', reference).maybeSingle();
  if (error) throw error;
  return data;
}

// POST /payments/initialize - the charge amount is always derived from the
// order's own stored total (never accepted from the client), so a tampered
// request can't under-charge. Product prices are stored natively in NGN, so
// this is a straight kobo conversion, not a currency conversion - fx_rate_to_ngn
// is still stamped as 1 so verifyAndSettle's formula doesn't need special-casing.
export async function initializePayment(orderId, userId) {
  const order = await getOrderById(orderId);
  if (!order || order.user_id !== userId) {
    throw new Error('Order not found');
  }
  if (order.payment_method !== 'card') {
    throw new Error('This order does not require card payment');
  }
  if (order.payment_status !== 'pending') {
    throw new Error('This order is not awaiting payment');
  }

  const reference = `drevad_${crypto.randomUUID()}`;
  const amountKobo = Math.round(Number(order.total) * 100);

  const { data, error } = await supabase
    .from('orders')
    .update({ payment_reference: reference, fx_rate_to_ngn: 1 })
    .eq('id', orderId)
    .eq('payment_status', 'pending')
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('This order is not awaiting payment');

  return {
    publicKey: process.env.PAYSTACK_PUBLIC_KEY,
    reference,
    amount: amountKobo,
    currency: process.env.PAYSTACK_CURRENCY || 'NGN',
    email: order.delivery_email,
    ngnAmount: amountKobo / 100,
  };
}

export async function markOrderPaid(reference, gatewayTransactionId) {
  const { data, error } = await supabase.rpc('mark_order_paid', {
    p_payment_reference: reference,
    p_gateway_transaction_id: gatewayTransactionId,
  });
  if (error) throw error;
  return data;
}

export async function markOrderFailed(reference) {
  const { data, error } = await supabase.rpc('mark_order_failed', { p_payment_reference: reference });
  if (error) throw error;
  return data;
}

// Shared by the client-triggered POST /payments/verify (called right after
// the Paystack popup closes) and the webhook - neither trusts the webhook
// payload or the popup's own success callback; both re-derive the real
// outcome from a fresh server-to-server call to Paystack's Verify API.
export async function verifyAndSettle(reference) {
  const order = await findOrderByPaymentReference(reference);
  if (!order) return null;
  if (order.payment_status !== 'pending') return order; // already settled - idempotent no-op

  const verifyRes = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${paystackSecret()}` },
  });
  const verifyBody = await verifyRes.json();

  if (!verifyBody.status || verifyBody.data?.status !== 'success') {
    const [failed] = await markOrderFailed(reference);
    return failed || order;
  }

  // Never trust the amount Paystack's callback/webhook claims without
  // cross-checking it against what this order should actually cost.
  // fx_rate_to_ngn is always 1 now (prices are native NGN) but kept in the
  // formula so this doesn't need to change if a real conversion ever returns.
  const expectedKobo = Math.round(Number(order.total) * Number(order.fx_rate_to_ngn) * 100);
  if (verifyBody.data.amount !== expectedKobo) {
    const [failed] = await markOrderFailed(reference);
    return failed || order;
  }

  const [paid] = await markOrderPaid(reference, String(verifyBody.data.id));
  if (paid) {
    // Only now is this a confirmed sale - fetch the full row with items for
    // the notification (mark_order_paid's RETURNING doesn't include them).
    getOrderById(paid.id).then(notifyOrderPlaced).catch(() => {});
  }
  return paid || order;
}

export function verifyWebhookSignature(rawBody, signature) {
  if (!signature) return false;
  const expected = crypto.createHmac('sha512', paystackSecret()).update(rawBody).digest('hex');
  return signature === expected;
}
