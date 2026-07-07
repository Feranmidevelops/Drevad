import { z } from 'zod';
import * as paymentService from '../services/payment.service.js';

export const initializeSchema = z.object({
  orderId: z.string().uuid(),
});

export const verifySchema = z.object({
  reference: z.string().min(1),
});

const CLIENT_ERROR_MESSAGES = ['Order not found', 'This order does not require card payment', 'This order is not awaiting payment'];

export async function initialize(req, res, next) {
  try {
    const result = await paymentService.initializePayment(req.body.orderId, req.user.id);
    res.json(result);
  } catch (err) {
    if (CLIENT_ERROR_MESSAGES.includes(err.message)) {
      return res.status(err.message === 'Order not found' ? 404 : 409).json({ error: err.message });
    }
    next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const order = await paymentService.verifyAndSettle(req.body.reference);
    if (!order) return res.status(404).json({ error: 'Unknown payment reference' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// Mounted directly in app.js ahead of express.json() with express.raw(), so
// req.body here is the exact raw byte buffer the HMAC signature was computed
// over - never re-serialize and re-verify a parsed copy. Always responds
// 200 once a settlement attempt was made (or the signature was valid but the
// reference unknown) since this is a secondary, best-effort confirmation
// path - the primary path is the client calling /verify right after the
// popup closes, so a dropped webhook here doesn't strand a real payment.
export async function webhook(req, res) {
  const signature = req.headers['x-paystack-signature'];
  if (!paymentService.verifyWebhookSignature(req.body, signature)) {
    return res.status(401).send();
  }

  let event;
  try {
    event = JSON.parse(req.body.toString('utf8'));
  } catch {
    return res.status(400).send();
  }

  const reference = event?.data?.reference;
  if (reference) {
    await paymentService.verifyAndSettle(reference).catch((err) => {
      console.error('Webhook settlement failed:', err.message);
    });
  }

  res.status(200).send();
}
