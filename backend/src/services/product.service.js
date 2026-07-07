import { supabase } from '../config/supabase.js';

const SORT_COLUMNS = {
  newest: { column: 'created_at', ascending: false },
  price_asc: { column: 'price', ascending: true },
  price_desc: { column: 'price', ascending: false },
  rating: { column: 'rating', ascending: false },
};

export async function listProducts({
  category,
  search,
  sort = 'newest',
  page = 1,
  limit = 24,
  minPrice,
  maxPrice,
} = {}) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));
  const from = (safePage - 1) * safeLimit;
  const to = from + safeLimit - 1;

  let query = supabase.from('products').select('*', { count: 'exact' });

  if (category) query = query.eq('category', category);
  if (search) {
    // Strip characters with special meaning in PostgREST filter syntax
    // (comma separates conditions, parens group them) so a search term
    // can't be used to inject additional filter clauses.
    const safeSearch = search.replace(/[,()]/g, '').trim();
    if (safeSearch) query = query.or(`name.ilike.%${safeSearch}%,description.ilike.%${safeSearch}%`);
  }
  if (minPrice !== undefined) query = query.gte('price', minPrice);
  if (maxPrice !== undefined) query = query.lte('price', maxPrice);

  const { column, ascending } = SORT_COLUMNS[sort] || SORT_COLUMNS.newest;
  query = query.order(column, { ascending }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    products: data,
    total: count,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(count / safeLimit)),
  };
}

export async function getProductById(id) {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createProduct(fields) {
  const { data, error } = await supabase.from('products').insert(fields).select('*').single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id, fields) {
  const { data, error } = await supabase
    .from('products')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function bulkDeleteProducts(ids) {
  const { error } = await supabase.from('products').delete().in('id', ids);
  if (error) throw error;
}

// Adjusts price by a percentage (positive to raise, negative to discount) for
// a specific set of product ids. Done as one read + one batched write rather
// than a raw SQL expression update, since the Supabase JS client has no
// "price = price * x" update syntax.
export async function bulkAdjustPrice(ids, percent) {
  const { data: products, error: fetchError } = await supabase.from('products').select('id, price').in('id', ids);
  if (fetchError) throw fetchError;

  const updates = products.map((p) => ({
    id: p.id,
    price: Math.max(0, Number((p.price * (1 + percent / 100)).toFixed(2))),
  }));

  for (const update of updates) {
    const { error } = await supabase
      .from('products')
      .update({ price: update.price, updated_at: new Date().toISOString() })
      .eq('id', update.id);
    if (error) throw error;
  }

  return updates.length;
}
