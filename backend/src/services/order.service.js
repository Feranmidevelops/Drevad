import { supabase } from '../config/supabase.js';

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
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data;
}
