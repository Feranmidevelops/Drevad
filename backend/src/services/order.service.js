import { supabase } from '../config/supabase.js';
import { findUsersByRole } from './user.service.js';
import { sendOrderPlacedEmail, sendOrderStatusUpdateEmail } from './email.service.js';

const NOTIFIED_STATUSES = new Set(['shipped', 'delivered', 'cancelled']);

async function attachItems(orders) {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const { data: items, error } = await supabase
    .from('order_items')
    .select('id, order_id, product_id, product_name, price, quantity')
    .in('order_id', orderIds);
  if (error) throw error;

  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.order_id === order.id),
  }));
}

export async function createOrderFromCart(userId, delivery) {
  const { data: orderId, error } = await supabase.rpc('create_order_from_cart', {
    p_user_id: userId,
    p_delivery_name: delivery.deliveryName,
    p_delivery_phone: delivery.deliveryPhone,
    p_delivery_address: delivery.deliveryAddress,
    p_delivery_email: delivery.deliveryEmail,
    p_payment_method: delivery.paymentMethod,
    p_coupon_code: delivery.couponCode || null,
  });
  if (error) throw error;
  return orderId;
}

export async function getOrderById(orderId) {
  const { data, error } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [withItems] = await attachItems([data]);
  return withItems;
}

export async function listOrdersForUser(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return attachItems(data);
}

export async function listAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return attachItems(data);
}

export async function updateOrderStatus(orderId, status) {
  // Cancelling an order that's still awaiting card payment goes through the
  // same restock path as an abandoned checkout, so stock reserved against a
  // payment that's never coming isn't left stranded. A paid or COD order
  // being cancelled is a refund/ops matter, out of scope here - it just gets
  // the plain status update below.
  if (status === 'cancelled') {
    const existing = await getOrderById(orderId);
    if (existing?.payment_status === 'pending') {
      await cancelOrder(orderId);
      return getOrderById(orderId);
    }
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Restocks the reserved quantity and marks the order cancelled - used when a
// shopper abandons the Paystack popup and by the admin cancel path above.
// Idempotent: returns false (no-op) if the order isn't still awaiting payment.
export async function cancelOrder(orderId) {
  const { data, error } = await supabase.rpc('cancel_unpaid_order', { p_order_id: orderId });
  if (error) throw error;
  return data;
}

// Fire-and-forget - called right after a COD order is created, or right
// after a card order settles as paid. Never throws: a failed notification
// must never fail or delay the order/payment flow it's reporting on.
export async function notifyOrderPlaced(order) {
  try {
    const recipients = await findUsersByRole(['sales_admin', 'super_admin']);
    const to = recipients.map((r) => r.email).join(',');
    if (!to) {
      console.warn(`No sales_admin/super_admin recipients found - skipping order notification for order ${order.id}.`);
      return;
    }
    const { sent } = await sendOrderPlacedEmail({ to, order });
    if (sent) console.log(`Order notification sent to ${to} for order ${order.id}.`);
  } catch (err) {
    console.error('Failed to send order-placed notification:', err.message);
  }
}

// Fire-and-forget - called after an admin-driven status change (see
// order.controller.js's updateStatus). Customer-facing, sent to whatever
// email the shopper entered at checkout. Only fires for the statuses a
// customer actually needs to hear about; same never-throws contract as
// notifyOrderPlaced above.
export async function notifyOrderStatusChange(order, status) {
  if (!NOTIFIED_STATUSES.has(status)) return;
  try {
    const { sent } = await sendOrderStatusUpdateEmail({ to: order.delivery_email, order, status });
    if (sent) console.log(`Order status notification (${status}) sent to ${order.delivery_email} for order ${order.id}.`);
  } catch (err) {
    console.error('Failed to send order-status notification:', err.message);
  }
}
