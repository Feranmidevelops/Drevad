-- Run this as its own query in the Supabase SQL editor.
-- Replaces create_order_from_cart (003) to add optional coupon support.
-- The coupon row is locked with the product rows so two concurrent
-- checkouts sharing a limited-use coupon can't both redeem the last use.
create or replace function create_order_from_cart(
  p_user_id uuid,
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_address text,
  p_delivery_email text,
  p_payment_method text,
  p_coupon_code text default null
) returns uuid
language plpgsql
as $$
declare
  v_order_id uuid;
  v_subtotal numeric(10, 2);
  v_discount numeric(10, 2) := 0;
  v_tax numeric(10, 2);
  v_shipping numeric(10, 2) := 0;
  v_total numeric(10, 2);
  v_coupon coupons%rowtype;
  v_code text := null;
begin
  perform 1
  from products p
  join cart_items c on c.product_id = p.id
  where c.user_id = p_user_id
  for update;

  if not exists (select 1 from cart_items where user_id = p_user_id) then
    raise exception 'Cart is empty';
  end if;

  if exists (
    select 1
    from cart_items c
    join products p on p.id = c.product_id
    where c.user_id = p_user_id and c.quantity > p.quantity
  ) then
    raise exception 'Insufficient stock for one or more items in the cart';
  end if;

  select coalesce(sum(p.price * c.quantity), 0)
  into v_subtotal
  from cart_items c
  join products p on p.id = c.product_id
  where c.user_id = p_user_id;

  if p_coupon_code is not null and trim(p_coupon_code) <> '' then
    v_code := upper(trim(p_coupon_code));

    select * into v_coupon from coupons where code = v_code for update;

    if v_coupon.id is null then
      raise exception 'Invalid coupon code';
    end if;
    if not v_coupon.active then
      raise exception 'Coupon is no longer active';
    end if;
    if v_coupon.expires_at is not null and v_coupon.expires_at < now() then
      raise exception 'Coupon has expired';
    end if;
    if v_coupon.max_uses is not null and v_coupon.times_used >= v_coupon.max_uses then
      raise exception 'Coupon usage limit has been reached';
    end if;
    if v_subtotal < v_coupon.min_order_amount then
      raise exception 'Order does not meet the minimum amount for this coupon';
    end if;

    if v_coupon.discount_type = 'percent' then
      v_discount := round(v_subtotal * v_coupon.discount_value / 100, 2);
    else
      v_discount := v_coupon.discount_value;
    end if;
    if v_discount > v_subtotal then
      v_discount := v_subtotal;
    end if;

    update coupons set times_used = times_used + 1 where id = v_coupon.id;
  end if;

  v_tax := round((v_subtotal - v_discount) * 0.1, 2);
  v_total := v_subtotal - v_discount + v_tax + v_shipping;

  insert into orders (
    user_id, status, subtotal, discount, coupon_code, tax, shipping, total,
    delivery_name, delivery_phone, delivery_address, delivery_email, payment_method
  )
  values (
    p_user_id, 'pending', v_subtotal, v_discount, v_code, v_tax, v_shipping, v_total,
    p_delivery_name, p_delivery_phone, p_delivery_address, p_delivery_email, p_payment_method
  )
  returning id into v_order_id;

  insert into order_items (order_id, product_id, product_name, price, quantity)
  select v_order_id, p.id, p.name, p.price, c.quantity
  from cart_items c
  join products p on p.id = c.product_id
  where c.user_id = p_user_id;

  update products p
  set quantity = p.quantity - c.quantity
  from cart_items c
  where c.product_id = p.id and c.user_id = p_user_id;

  delete from cart_items where user_id = p_user_id;

  return v_order_id;
end;
$$;
