// Seeds a handful of demo products so the frontend has real product IDs to
// add to cart against. Safe to re-run - it clears existing products first.
//
//   node scripts/seed-products.js

import 'dotenv/config';
import { supabase } from '../src/config/supabase.js';

const products = [
  {
    name: 'Smart watch',
    description: 'Feature-packed smart watch with health tracking.',
    price: 250.0,
    quantity: 40,
    category: 'Wearables',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    rating: 4.8,
    reviews_count: 83,
  },
  {
    name: 'P77 wireless headset',
    description: 'Over-ear wireless headset with noise cancellation.',
    price: 399.5,
    quantity: 25,
    category: 'Audio Devices',
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
    rating: 4.5,
    reviews_count: 11,
  },
  {
    name: 'HDMI Sony Camera',
    description: '180MP high resolution camera with HDMI output.',
    price: 269.9,
    quantity: 15,
    category: 'Cameras',
    image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop',
    rating: 4.8,
    reviews_count: 11,
  },
  {
    name: 'Apple iphone 13',
    description: 'iPhone 13 dual camera, 128GB.',
    price: 500.0,
    quantity: 30,
    category: 'Mobile phones & Accessories',
    image_url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
    rating: 4.9,
    reviews_count: 121,
  },
  {
    name: 'LG 150KG standing Freezer',
    description: 'Large capacity standing freezer.',
    price: 899.0,
    quantity: 8,
    category: 'Home Appliances',
    image_url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=400&fit=crop',
    rating: 4.5,
    reviews_count: 91,
  },
  {
    name: '80KG Hisense washing machine',
    description: 'High efficiency washing machine.',
    price: 650.0,
    quantity: 12,
    category: 'Home Appliances',
    image_url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=400&fit=crop',
    rating: 4.5,
    reviews_count: 91,
  },
];

const { error: deleteError } = await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
if (deleteError) {
  console.error('Failed to clear existing products:', deleteError.message);
  process.exit(1);
}

const { data, error } = await supabase.from('products').insert(products).select('id, name, price, category');
if (error) {
  console.error('Failed to seed products:', error.message);
  process.exit(1);
}

console.log(`Seeded ${data.length} products:`);
console.table(data);
