import { z } from 'zod';
import * as reviewService from '../services/review.service.js';

const ADMIN_ROLES = ['super_admin', 'sales_admin', 'finance_admin'];

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

export async function listForProduct(req, res, next) {
  try {
    const reviews = await reviewService.listReviewsForProduct(req.params.id);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const review = await reviewService.upsertReview(req.params.id, req.user.id, req.body);
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const review = await reviewService.findReviewById(req.params.reviewId);
    if (!review) return res.status(404).json({ error: 'Review not found' });

    const isOwner = review.user_id === req.user.id;
    const isAdmin = ADMIN_ROLES.includes(req.user.role);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only delete your own review' });
    }

    await reviewService.deleteReview(review.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
