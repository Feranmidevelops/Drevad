import { supabase } from '../config/supabase.js';

export async function listCoupons() {
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function findCouponByCode(code) {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', code.trim().toUpperCase())
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createCoupon(fields) {
  const { data, error } = await supabase
    .from('coupons')
    .insert({ ...fields, code: fields.code.trim().toUpperCase() })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function updateCoupon(id, fields) {
  const payload = { ...fields };
  if (payload.code) payload.code = payload.code.trim().toUpperCase();
  const { data, error } = await supabase.from('coupons').update(payload).eq('id', id).select('*').maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteCoupon(id) {
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
}

// Read-only preview so the cart/checkout UI can show the discount before
// placing the order. The authoritative check + redemption happens inside
// create_order_from_cart at order time - this can't be trusted to reserve
// a use or guarantee availability under concurrent checkouts.
export function previewDiscount(coupon, subtotal) {
  if (!coupon) return { valid: false, message: 'Invalid coupon code' };
  if (!coupon.active) return { valid: false, message: 'Coupon is no longer active' };
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, message: 'Coupon has expired' };
  }
  if (coupon.max_uses !== null && coupon.times_used >= coupon.max_uses) {
    return { valid: false, message: 'Coupon usage limit has been reached' };
  }
  if (subtotal < coupon.min_order_amount) {
    return { valid: false, message: `Minimum order of ₦${Number(coupon.min_order_amount).toFixed(2)} required for this coupon` };
  }

  let discount =
    coupon.discount_type === 'percent' ? Number((subtotal * coupon.discount_value / 100).toFixed(2)) : Number(coupon.discount_value);
  if (discount > subtotal) discount = subtotal;

  return { valid: true, discount, discountType: coupon.discount_type, discountValue: Number(coupon.discount_value) };
}
