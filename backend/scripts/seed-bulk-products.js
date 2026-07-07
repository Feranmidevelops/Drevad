// Seeds 50 realistic-looking products each for Electronics, Fashion, and
// Groceries (150 total) with varied prices/stock and real, category-relevant
// photos from LoremFlickr (a live placeholder-photo service - not exact
// product photos, but real images tagged to the right category).
//
// Safe to re-run - it only adds rows, it doesn't touch existing products.
// Run the smaller scripts/seed-products.js separately if you also want the
// original 6 demo items (or run this after clearing products yourself).
//
//   node scripts/seed-bulk-products.js

import 'dotenv/config';
import { supabase } from '../src/config/supabase.js';

const CATEGORIES = [
  {
    name: 'Electronics',
    flickrTag: 'electronics',
    priceRange: [20, 2000],
    brands: ['Zenith', 'Nova', 'Pulse', 'Vertex', 'Orbit', 'Quantum', 'Apex', 'Fusion', 'Titan', 'Nimbus'],
    types: [
      'Wireless Earbuds', 'Bluetooth Speaker', 'Smartwatch', '4K Monitor', 'Gaming Laptop',
      'Mechanical Keyboard', 'Wireless Mouse', 'Action Camera', 'Portable SSD', 'Smart Home Hub',
    ],
  },
  {
    name: 'Fashion',
    flickrTag: 'fashion',
    priceRange: [10, 300],
    brands: ['Luxe', 'Urban', 'Aria', 'Solstice', 'Meridian', 'Drift', 'Halo', 'Onyx', 'Willow', 'Cascade'],
    types: [
      'Denim Jacket', 'Leather Handbag', 'Running Sneakers', 'Wool Sweater', 'Summer Dress',
      'Slim Fit Chinos', 'Silk Scarf', 'Aviator Sunglasses', 'Ankle Boots', 'Cotton T-Shirt',
    ],
  },
  {
    name: 'Groceries',
    flickrTag: 'grocery',
    priceRange: [1, 50],
    brands: ['Farm Fresh', 'Golden Harvest', 'Pure', 'Organic Valley', "Nature's", 'Wholesome', 'Green Acres', 'Sunrise', 'Heritage', 'Meadow'],
    types: [
      'Extra Virgin Olive Oil 1L', 'Basmati Rice 5kg', 'Roasted Coffee Beans 500g', 'Whole Wheat Bread',
      'Free Range Eggs (12)', 'Almond Milk 1L', 'Honey 500g', 'Pasta 1kg', 'Greek Yogurt 500g', 'Sea Salt 1kg',
    ],
  },
];

const ITEMS_PER_CATEGORY = 50;

function randomBetween(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function buildProducts(category, startingLock) {
  const combos = [];
  for (const brand of category.brands) {
    for (const type of category.types) {
      combos.push(`${brand} ${type}`);
    }
  }
  // Shuffle so the 50 picked aren't just the first 5 brands.
  for (let i = combos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combos[i], combos[j]] = [combos[j], combos[i]];
  }

  return combos.slice(0, ITEMS_PER_CATEGORY).map((name, index) => ({
    name,
    description: `${name} - a great pick from our ${category.name.toLowerCase()} range.`,
    price: randomBetween(...category.priceRange),
    quantity: Math.floor(Math.random() * 80) + 5,
    category: category.name,
    image_url: `https://loremflickr.com/400/400/${category.flickrTag}?lock=${startingLock + index}`,
    rating: randomBetween(3.5, 5),
    reviews_count: Math.floor(Math.random() * 200),
  }));
}

let lockCounter = 1;
const allProducts = CATEGORIES.flatMap((category) => {
  const products = buildProducts(category, lockCounter);
  lockCounter += ITEMS_PER_CATEGORY;
  return products;
});

const { data, error } = await supabase.from('products').insert(allProducts).select('id, name, category');
if (error) {
  console.error('Failed to seed bulk products:', error.message);
  process.exit(1);
}

console.log(`Seeded ${data.length} products.`);
for (const category of CATEGORIES) {
  console.log(`  ${category.name}: ${data.filter((p) => p.category === category.name).length}`);
}
