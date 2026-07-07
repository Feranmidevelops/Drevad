import { supabase } from '../config/supabase.js';

const TAX_RATE = 0.1;

export function computeTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const shipping = 0;
  const total = Number((subtotal + tax + shipping).toFixed(2));
  return { subtotal: Number(subtotal.toFixed(2)), tax, shipping, total };
}

export async function getCartRows(userId) {
  const { data, error } = await supabase
    .from('cart_items')
    .select('id, quantity, product:products(id, name, price, image_url, quantity, category)')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;

  return data
    .filter((row) => row.product) // drop rows whose product was deleted
    .map((row) => ({
      id: row.id,
      productId: row.product.id,
      name: row.product.name,
      imageUrl: row.product.image_url,
      price: Number(row.product.price),
      quantity: row.quantity,
      stock: row.product.quantity,
      lineTotal: Number((row.product.price * row.quantity).toFixed(2)),
    }));
}

export async function buildCartResponse(userId) {
  const items = await getCartRows(userId);
  return { items, ...computeTotals(items) };
}

export async function findCartItem(userId, productId) {
  const { data, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function findCartItemById(userId, itemId) {
  const { data, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('id', itemId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertCartItem(userId, productId, quantity) {
  const existing = await findCartItem(userId, productId);
  if (existing) {
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: existing.quantity + quantity })
      .eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('cart_items')
      .insert({ user_id: userId, product_id: productId, quantity });
    if (error) throw error;
  }
}

export async function setCartItemQuantity(itemId, quantity) {
  const { error } = await supabase.from('cart_items').update({ quantity }).eq('id', itemId);
  if (error) throw error;
}

export async function deleteCartItem(userId, itemId) {
  const { error } = await supabase.from('cart_items').delete().eq('id', itemId).eq('user_id', userId);
  if (error) throw error;
}
