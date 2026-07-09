import { parse } from 'csv-parse/sync';
import { supabase } from '../config/supabase.js';

const MAX_ROWS = 1000;

// Maps a normalized (lowercased, trimmed) CSV header to the product field it
// fills. Covers the header spellings a CSV exported from Excel/Sheets is
// likely to use, since requiring an exact match ("image_url" only) would
// make the feature fragile for the people actually using it.
const HEADER_ALIASES = {
  name: 'name',
  'product name': 'name',
  description: 'description',
  desc: 'description',
  price: 'price',
  quantity: 'quantity',
  qty: 'quantity',
  stock: 'quantity',
  'stock quantity': 'quantity',
  category: 'category',
  sku: 'sku',
  image_url: 'image_url',
  imageurl: 'image_url',
  'image url': 'image_url',
  image: 'image_url',
};

function normalizeHeader(header) {
  return header.trim().toLowerCase();
}

function normalizeRow(rawRow) {
  const normalized = {};
  for (const [key, value] of Object.entries(rawRow)) {
    const mapped = HEADER_ALIASES[normalizeHeader(key)];
    if (mapped) normalized[mapped] = typeof value === 'string' ? value.trim() : value;
  }
  return normalized;
}

// Validates one normalized CSV row against the same constraints as the
// manual "Add Product" form (createProductSchema in product.controller.js),
// plus the CSV-only sku field. Returns { data, issues } - data only contains
// the fields that passed, issues is a human-readable list for the row.
function validateRow(normalized) {
  const issues = [];
  const data = {};

  const name = normalized.name || '';
  if (!name) issues.push('name is required');
  else if (name.length < 2 || name.length > 200) issues.push('name must be 2-200 characters');
  else data.name = name;

  if (normalized.price === undefined || normalized.price === '') {
    issues.push('price is required');
  } else {
    const price = Number(normalized.price);
    if (!Number.isFinite(price) || price < 0) issues.push('price must be a non-negative number');
    else data.price = price;
  }

  if (normalized.quantity === undefined || normalized.quantity === '') {
    issues.push('quantity (stock) is required');
  } else {
    const quantity = Number(normalized.quantity);
    if (!Number.isInteger(quantity) || quantity < 0) issues.push('quantity (stock) must be a non-negative whole number');
    else data.quantity = quantity;
  }

  if (normalized.description) {
    if (normalized.description.length > 2000) issues.push('description must be under 2000 characters');
    else data.description = normalized.description;
  }

  if (normalized.category) {
    if (normalized.category.length > 100) issues.push('category must be under 100 characters');
    else data.category = normalized.category;
  }

  if (normalized.image_url) {
    try {
      // eslint-disable-next-line no-new
      new URL(normalized.image_url);
      data.image_url = normalized.image_url;
    } catch {
      issues.push('image_url must be a valid URL');
    }
  }

  if (normalized.sku) {
    if (normalized.sku.length > 64) issues.push('sku must be under 64 characters');
    else data.sku = normalized.sku;
  }

  return { data, issues };
}

export function parseProductsCsv(buffer) {
  return parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });
}

// Parses, validates, and bulk-inserts a product CSV. Every row is validated
// in memory first (including sku duplicates, both within the file and
// against the database) - only the rows that pass everything are sent to
// Postgres in a single insert, so one bad row can't fail the whole batch
// and a good row's success never depends on a rejected row nearby it.
export async function importProductsFromCsv(buffer) {
  let rawRows;
  try {
    rawRows = parseProductsCsv(buffer);
  } catch (err) {
    const error = new Error(`Could not parse CSV file: ${err.message}`);
    error.status = 400;
    throw error;
  }

  if (rawRows.length === 0) {
    const error = new Error('CSV file has no data rows');
    error.status = 400;
    throw error;
  }
  if (rawRows.length > MAX_ROWS) {
    const error = new Error(`CSV file has ${rawRows.length} rows - the limit is ${MAX_ROWS} per import`);
    error.status = 400;
    throw error;
  }

  const errors = [];
  const candidates = [];
  const seenSkus = new Map();

  rawRows.forEach((rawRow, index) => {
    const rowNumber = index + 2; // +1 for zero-index, +1 for the header row
    const normalized = normalizeRow(rawRow);
    const { data, issues } = validateRow(normalized);

    if (issues.length > 0) {
      errors.push({ row: rowNumber, message: issues.join('; ') });
      return;
    }

    if (data.sku) {
      if (seenSkus.has(data.sku)) {
        errors.push({ row: rowNumber, message: `Duplicate SKU "${data.sku}" (also used on row ${seenSkus.get(data.sku)})` });
        return;
      }
      seenSkus.set(data.sku, rowNumber);
    }

    candidates.push({ rowNumber, data });
  });

  const skusToCheck = candidates.map((c) => c.data.sku).filter(Boolean);
  let existingSkus = new Set();
  if (skusToCheck.length > 0) {
    const { data: existingRows, error: fetchError } = await supabase.from('products').select('sku').in('sku', skusToCheck);
    if (fetchError) throw fetchError;
    existingSkus = new Set(existingRows.map((r) => r.sku));
  }

  const toInsert = [];
  for (const candidate of candidates) {
    if (candidate.data.sku && existingSkus.has(candidate.data.sku)) {
      errors.push({ row: candidate.rowNumber, message: `SKU "${candidate.data.sku}" already exists` });
      continue;
    }
    toInsert.push(candidate.data);
  }

  let importedCount = 0;
  if (toInsert.length > 0) {
    const { data: inserted, error: insertError } = await supabase.from('products').insert(toInsert).select('id');
    if (insertError) throw insertError;
    importedCount = inserted.length;
  }

  errors.sort((a, b) => a.row - b.row);

  return {
    totalRows: rawRows.length,
    importedCount,
    errorCount: errors.length,
    errors,
  };
}
