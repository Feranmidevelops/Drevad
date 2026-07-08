-- Run this as its own query in the Supabase SQL editor.
--
-- Card orders are created exactly like delivery orders (same atomic
-- create_order_from_cart, stock reserved immediately) but start life at
-- payment_status = 'pending' instead of 'not_required'. That guarantees
-- stock is only ever reserved against an order that was already fulfillable
-- - the payment step settles the order, it doesn't create it.
create type payment_status as enum ('not_required', 'pending', 'paid', 'failed', 'cancelled');

alter table orders add column payment_status payment_status not null default 'not_required';
alter table orders add column payment_reference text unique;
alter table orders add column gateway_transaction_id text;
alter table orders add column paid_at timestamptz;
alter table orders add column fx_rate_to_ngn numeric(10, 4);

create index idx_orders_payment_reference on orders(payment_reference);

-- Replaces create_order_from_cart (007) - identical body, only the new
-- payment_status assignment based on p_payment_method is added.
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
  v_payment_status payment_status;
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
  v_payment_status := case when p_payment_method = 'card' then 'pending' else 'not_required' end;

  insert into orders (
    user_id, status, subtotal, discount, coupon_code, tax, shipping, total,
    delivery_name, delivery_phone, delivery_address, delivery_email, payment_method,
    payment_status
  )
  values (
    p_user_id, 'pending', v_subtotal, v_discount, v_code, v_tax, v_shipping, v_total,
    p_delivery_name, p_delivery_phone, p_delivery_address, p_delivery_email, p_payment_method,
    v_payment_status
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

-- Both settle functions are a single UPDATE guarded by
-- `where payment_status = 'pending'`, so Postgres's own row-locking makes
-- double-settlement (a verify call racing the webhook) impossible without
-- any extra SELECT FOR UPDATE - whichever request lands first wins, the
-- second one's UPDATE simply matches zero rows.
create or replace function mark_order_paid(
  p_payment_reference text,
  p_gateway_transaction_id text
) returns setof orders
language plpgsql
as $$
begin
  return query
  update orders
  set payment_status = 'paid',
      gateway_transaction_id = p_gateway_transaction_id,
      paid_at = now()
  where payment_reference = p_payment_reference and payment_status = 'pending'
  returning *;
end;
$$;

create or replace function mark_order_failed(p_payment_reference text) returns setof orders
language plpgsql
as $$
begin
  return query
  update orders
  set payment_status = 'failed'
  where payment_reference = p_payment_reference and payment_status = 'pending'
  returning *;
end;
$$;

-- Used both when a shopper closes the Paystack popup without paying, and
-- when an admin cancels an order that's still awaiting card payment.
-- Restocks the reserved quantity - a no-op (returns false) if the order
-- isn't actually still pending, so it's safe to call more than once.
create or replace function cancel_unpaid_order(p_order_id uuid) returns boolean
language plpgsql
as $$
declare
  v_updated_id uuid;
begin
  update orders
  set status = 'cancelled', payment_status = 'cancelled'
  where id = p_order_id and payment_status = 'pending'
  returning id into v_updated_id;

  if v_updated_id is null then
    return false;
  end if;

  update products p
  set quantity = p.quantity + oi.quantity
  from order_items oi
  where oi.order_id = v_updated_id and oi.product_id = p.id;

  return true;
end;
$$;
