import { z } from 'zod';
import * as productService from '../services/product.service.js';

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).optional(),
  price: z.number().nonnegative(),
  quantity: z.number().int().nonnegative(),
  image_url: z.string().trim().url().optional(),
  category: z.string().trim().max(100).optional(),
  specifications: z.record(z.string(), z.string()).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const bulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(500),
});

export const bulkAdjustPriceSchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(500),
  percent: z.number().min(-90).max(1000),
});

const SORT_VALUES = ['newest', 'price_asc', 'price_desc', 'rating'];

function parsePositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
}

function parseNonNegativeNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export async function list(req, res, next) {
  try {
    const { category, search, sort, page, limit, minPrice, maxPrice } = req.query;
    const result = await productService.listProducts({
      category,
      search,
      sort: SORT_VALUES.includes(sort) ? sort : undefined,
      page: parsePositiveInt(page),
      limit: parsePositiveInt(limit),
      minPrice: parseNonNegativeNumber(minPrice),
      maxPrice: parseNonNegativeNumber(maxPrice),
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await productService.deleteProduct(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function bulkDelete(req, res, next) {
  try {
    await productService.bulkDeleteProducts(req.body.ids);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function bulkAdjustPrice(req, res, next) {
  try {
    const { ids, percent } = req.body;
    const count = await productService.bulkAdjustPrice(ids, percent);
    res.json({ updated: count });
  } catch (err) {
    next(err);
  }
}
