import { z } from 'zod';
import * as cartService from '../services/cart.service.js';
import { getProductById } from '../services/product.service.js';

export const addItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99).default(1),
});

export const updateItemSchema = z.object({
  quantity: z.number().int().min(1).max(99),
});

export async function getCart(req, res, next) {
  try {
    const cart = await cartService.buildCartResponse(req.user.id);
    res.json(cart);
  } catch (err) {
    next(err);
  }
}

export async function addItem(req, res, next) {
  try {
    const { productId, quantity } = req.body;

    const product = await getProductById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const existing = await cartService.findCartItem(req.user.id, productId);
    const requestedTotal = (existing?.quantity || 0) + quantity;
    if (requestedTotal > product.quantity) {
      return res.status(409).json({ error: `Only ${product.quantity} in stock` });
    }

    await cartService.upsertCartItem(req.user.id, productId, quantity);
    const cart = await cartService.buildCartResponse(req.user.id);
    res.status(201).json(cart);
  } catch (err) {
    next(err);
  }
}

export async function updateItem(req, res, next) {
  try {
    const { quantity } = req.body;
    const item = await cartService.findCartItemById(req.user.id, req.params.id);
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    const product = await getProductById(item.product_id);
    if (product && quantity > product.quantity) {
      return res.status(409).json({ error: `Only ${product.quantity} in stock` });
    }

    await cartService.setCartItemQuantity(item.id, quantity);
    const cart = await cartService.buildCartResponse(req.user.id);
    res.json(cart);
  } catch (err) {
    next(err);
  }
}

export async function removeItem(req, res, next) {
  try {
    await cartService.deleteCartItem(req.user.id, req.params.id);
    const cart = await cartService.buildCartResponse(req.user.id);
    res.json(cart);
  } catch (err) {
    next(err);
  }
}
