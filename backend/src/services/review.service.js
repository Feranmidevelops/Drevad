import { supabase } from '../config/supabase.js';

export async function listReviewsForProduct(productId) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, comment, created_at, user_id, users(name)')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    created_at: r.created_at,
    user_id: r.user_id,
    reviewer_name: r.users?.name || 'Anonymous',
  }));
}

export async function findReviewById(reviewId) {
  const { data, error } = await supabase.from('reviews').select('*').eq('id', reviewId).maybeSingle();
  if (error) throw error;
  return data;
}

// Upsert on (product_id, user_id): resubmitting updates your existing review
// instead of erroring, so users can edit by reviewing again.
export async function upsertReview(productId, userId, { rating, comment }) {
  const { data, error } = await supabase
    .from('reviews')
    .upsert(
      { product_id: productId, user_id: userId, rating, comment },
      { onConflict: 'product_id,user_id' }
    )
    .select('id, rating, comment, created_at, user_id')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteReview(reviewId) {
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) throw error;
}
