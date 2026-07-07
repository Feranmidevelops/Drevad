import { z } from 'zod';
import * as wishlistService from '../services/wishlist.service.js';
import { getProductById } from '../services/product.service.js';

export const addToWishlistSchema = z.object({
  productId: z.string().uuid(),
});

export async function list(req, res, next) {
  try {
    const items = await wishlistService.listWishlist(req.user.id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function add(req, res, next) {
  try {
    const { productId } = req.body;
    const product = await getProductById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    await wishlistService.addToWishlist(req.user.id, productId);
    const items = await wishlistService.listWishlist(req.user.id);
    res.status(201).json({ items });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await wishlistService.removeFromWishlist(req.user.id, req.params.productId);
    const items = await wishlistService.listWishlist(req.user.id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}
