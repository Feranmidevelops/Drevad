import { z } from 'zod';
import * as couponService from '../services/coupon.service.js';
import { buildCartResponse } from '../services/cart.service.js';

export const createCouponSchema = z.object({
  code: z.string().trim().min(3).max(30),
  description: z.string().trim().max(200).optional(),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().nonnegative().default(0),
  maxUses: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  active: z.boolean().default(true),
});

export const updateCouponSchema = createCouponSchema.partial();

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1),
});

function toDbFields(body) {
  const fields = {};
  if (body.code !== undefined) fields.code = body.code;
  if (body.description !== undefined) fields.description = body.description;
  if (body.discountType !== undefined) fields.discount_type = body.discountType;
  if (body.discountValue !== undefined) fields.discount_value = body.discountValue;
  if (body.minOrderAmount !== undefined) fields.min_order_amount = body.minOrderAmount;
  if (body.maxUses !== undefined) fields.max_uses = body.maxUses;
  if (body.expiresAt !== undefined) fields.expires_at = body.expiresAt;
  if (body.active !== undefined) fields.active = body.active;
  return fields;
}

export async function list(req, res, next) {
  try {
    const coupons = await couponService.listCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const coupon = await couponService.createCoupon({ ...toDbFields(req.body), created_by: req.user.id });
    res.status(201).json({ coupon });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'A coupon with that code already exists' });
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const coupon = await couponService.updateCoupon(req.params.id, toDbFields(req.body));
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    res.json({ coupon });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'A coupon with that code already exists' });
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await couponService.deleteCoupon(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// POST /api/coupons/validate - authenticated shopper checks a code against
// their own real cart subtotal before checkout. Purely a preview: the order
// function re-validates and redeems the coupon itself at order-creation time.
export async function validate(req, res, next) {
  try {
    const { code } = req.body;
    const coupon = await couponService.findCouponByCode(code);
    const { subtotal } = await buildCartResponse(req.user.id);
    const result = couponService.previewDiscount(coupon, subtotal);
    if (!result.valid) return res.status(400).json({ error: result.message });
    res.json({ code: coupon.code, ...result });
  } catch (err) {
    next(err);
  }
}
