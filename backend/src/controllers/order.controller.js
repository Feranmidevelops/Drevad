import { z } from 'zod';
import * as orderService from '../services/order.service.js';

export const createOrderSchema = z.object({
  deliveryName: z.string().trim().min(2).max(200),
  deliveryPhone: z.string().trim().min(5).max(30),
  deliveryAddress: z.string().trim().min(5).max(500),
  deliveryEmail: z.string().trim().toLowerCase().email(),
  paymentMethod: z.enum(['card', 'delivery']),
  couponCode: z.string().trim().max(30).optional(),
});

const COUPON_ERROR_MESSAGES = [
  'Invalid coupon code',
  'Coupon is no longer active',
  'Coupon has expired',
  'Coupon usage limit has been reached',
  'Order does not meet the minimum amount for this coupon',
];

export const updateStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

export async function createOrder(req, res, next) {
  try {
    const orderId = await orderService.createOrderFromCart(req.user.id, req.body);
    const order = await orderService.getOrderById(orderId);
    // Card orders aren't a confirmed sale until payment settles (see
    // payment.service.js) - only pay-on-delivery is notified here.
    if (order.payment_method === 'delivery') {
      orderService.notifyOrderPlaced(order);
    }
    res.status(201).json({ order });
  } catch (err) {
    // Business-rule failures raised from the SQL function (empty cart /
    // insufficient stock) surface as Postgres errors, not exceptions we throw
    // ourselves - treat them as client errors rather than 500s.
    if (err.message?.includes('Cart is empty') || err.message?.includes('Insufficient stock')) {
      return res.status(409).json({ error: err.message });
    }
    if (COUPON_ERROR_MESSAGES.some((msg) => err.message?.includes(msg))) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}

export async function listMyOrders(req, res, next) {
  try {
    const orders = await orderService.listOrdersForUser(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrder(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    if (!order || order.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// POST /orders/:id/cancel - the abandon-Paystack-popup path: the shopper
// closed the payment window without paying, so the stock reserved at
// checkout is released back rather than left sitting against a payment
// that's never coming.
export async function cancelMyOrder(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id);
    if (!order || order.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const cancelled = await orderService.cancelOrder(req.params.id);
    if (!cancelled) {
      return res.status(409).json({ error: 'Order can no longer be cancelled' });
    }

    const updated = await orderService.getOrderById(req.params.id);
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
}

export async function listAllOrders(req, res, next) {
  try {
    const orders = await orderService.listAllOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    orderService.notifyOrderStatusChange(order, order.status);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
