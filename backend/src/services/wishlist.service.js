import { supabase } from '../config/supabase.js';

export async function listWishlist(userId) {
  const { data, error } = await supabase
    .from('wishlist_items')
    .select('id, created_at, product:products(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  return data
    .filter((row) => row.product) // drop rows whose product was deleted
    .map((row) => ({ id: row.id, addedAt: row.created_at, product: row.product }));
}

export async function addToWishlist(userId, productId) {
  const { error } = await supabase
    .from('wishlist_items')
    .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id', ignoreDuplicates: true });
  if (error) throw error;
}

export async function removeFromWishlist(userId, productId) {
  const { error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw error;
}
