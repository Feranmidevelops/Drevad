import { describe, it, expect } from 'vitest';
import { previewDiscount } from './coupon.service.js';

function makeCoupon(overrides = {}) {
  return {
    code: 'SAVE10',
    active: true,
    discount_type: 'percent',
    discount_value: 10,
    min_order_amount: 0,
    max_uses: null,
    times_used: 0,
    expires_at: null,
    ...overrides,
  };
}

describe('previewDiscount', () => {
  it('rejects a missing coupon', () => {
    expect(previewDiscount(null, 100)).toEqual({ valid: false, message: 'Invalid coupon code' });
  });

  it('rejects an inactive coupon', () => {
    const result = previewDiscount(makeCoupon({ active: false }), 100);
    expect(result).toEqual({ valid: false, message: 'Coupon is no longer active' });
  });

  it('rejects an expired coupon', () => {
    const result = previewDiscount(makeCoupon({ expires_at: '2000-01-01T00:00:00Z' }), 100);
    expect(result).toEqual({ valid: false, message: 'Coupon has expired' });
  });

  it('rejects a coupon that has hit its usage limit', () => {
    const result = previewDiscount(makeCoupon({ max_uses: 5, times_used: 5 }), 100);
    expect(result).toEqual({ valid: false, message: 'Coupon usage limit has been reached' });
  });

  it('rejects an order below the minimum amount', () => {
    const result = previewDiscount(makeCoupon({ min_order_amount: 50 }), 20);
    expect(result.valid).toBe(false);
    expect(result.message).toContain('Minimum order');
  });

  it('computes a percent discount', () => {
    const result = previewDiscount(makeCoupon({ discount_type: 'percent', discount_value: 25 }), 100);
    expect(result).toEqual({ valid: true, discount: 25, discountType: 'percent', discountValue: 25 });
  });

  it('computes a fixed discount', () => {
    const result = previewDiscount(makeCoupon({ discount_type: 'fixed', discount_value: 15 }), 100);
    expect(result).toEqual({ valid: true, discount: 15, discountType: 'fixed', discountValue: 15 });
  });

  it('clamps a fixed discount so it never exceeds the subtotal', () => {
    const result = previewDiscount(makeCoupon({ discount_type: 'fixed', discount_value: 500 }), 30);
    expect(result.valid).toBe(true);
    expect(result.discount).toBe(30);
  });
});
