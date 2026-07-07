import { supabase } from '../config/supabase.js';

const DAYS_WINDOW = 14;
const LOW_STOCK_THRESHOLD = 5;

function dateKey(isoString) {
  return isoString.slice(0, 10); // YYYY-MM-DD
}

// Small dataset (demo-store scale) so we aggregate in JS rather than adding
// another Postgres function - revisit with a SQL aggregate/materialized
// view if order volume grows enough for this to matter.
export async function getDashboardStats() {
  const [{ data: orders, error: ordersError }, { data: orderItems, error: itemsError }, { data: lowStockProducts, error: stockError }] =
    await Promise.all([
      supabase.from('orders').select('id, status, total, created_at'),
      supabase.from('order_items').select('order_id, product_id, product_name, quantity, price'),
      supabase
        .from('products')
        .select('id, name, quantity, category')
        .lte('quantity', LOW_STOCK_THRESHOLD)
        .order('quantity', { ascending: true })
        .limit(10),
    ]);
  if (ordersError) throw ordersError;
  if (itemsError) throw itemsError;
  if (stockError) throw stockError;

  const orderStatusById = new Map(orders.map((o) => [o.id, o.status]));

  const nonCancelledOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = Number(nonCancelledOrders.reduce((sum, o) => sum + Number(o.total), 0).toFixed(2));

  const ordersByStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const today = new Date();
  const dailyBuckets = new Map();
  for (let i = DAYS_WINDOW - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dailyBuckets.set(d.toISOString().slice(0, 10), { date: d.toISOString().slice(0, 10), revenue: 0, orders: 0 });
  }
  for (const order of orders) {
    const key = dateKey(order.created_at);
    const bucket = dailyBuckets.get(key);
    if (!bucket) continue; // outside the window
    bucket.orders += 1;
    if (order.status !== 'cancelled') bucket.revenue += Number(order.total);
  }
  const revenueByDay = Array.from(dailyBuckets.values()).map((b) => ({ ...b, revenue: Number(b.revenue.toFixed(2)) }));

  const productSales = new Map();
  for (const item of orderItems) {
    if (orderStatusById.get(item.order_id) === 'cancelled') continue;
    const existing = productSales.get(item.product_id) || { productId: item.product_id, name: item.product_name, unitsSold: 0, revenue: 0 };
    existing.unitsSold += item.quantity;
    existing.revenue += Number(item.price) * item.quantity;
    productSales.set(item.product_id, existing);
  }
  const topProducts = Array.from(productSales.values())
    .map((p) => ({ ...p, revenue: Number(p.revenue.toFixed(2)) }))
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  return {
    totalRevenue,
    totalOrders: orders.length,
    ordersByStatus,
    revenueByDay,
    topProducts,
    lowStockProducts,
  };
}
