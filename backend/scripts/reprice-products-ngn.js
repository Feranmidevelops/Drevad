// One-off: reprices every existing product to a small Naira amount (all
// under N200) for cheap end-to-end Paystack test-mode payments. Updates in
// place by id - unlike seed-products.js, this never deletes/recreates rows,
// so existing orders/reviews/cart_items keep pointing at the same products.
//
//   node scripts/reprice-products-ngn.js

import 'dotenv/config';
import { supabase } from '../src/config/supabase.js';

const { data: products, error: listError } = await supabase.from('products').select('id, name');
if (listError) {
  console.error('Failed to list products:', listError.message);
  process.exit(1);
}

for (const product of products) {
  const price = Math.floor(Math.random() * 146) + 50; // 50-195
  const { error } = await supabase.from('products').update({ price }).eq('id', product.id);
  if (error) {
    console.error(`Failed to reprice ${product.name}:`, error.message);
    continue;
  }
  console.log(`${product.name}: N${price}`);
}

console.log(`Repriced ${products.length} products.`);
