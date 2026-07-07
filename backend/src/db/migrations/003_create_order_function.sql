-- Run this as its own query in the Supabase SQL editor.
--
-- Order creation touches four things at once: insert the order, snapshot
-- cart items into order_items, decrement product stock, and clear the
-- cart. Doing that as separate JS calls risks a half-finished order if
-- anything fails partway (e.g. sold-out stock mid-checkout). This function
-- makes the whole thing one atomic Postgres transaction.
create or replace function create_order_from_cart(
  p_user_id uuid,
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_address text,
  p_delivery_email text,
  p_payment_method text
) returns uuid
language plpgsql
as $$
declare
  v_order_id uuid;
  v_subtotal numeric(10, 2);
  v_tax numeric(10, 2);
  v_shipping numeric(10, 2) := 0;
  v_total numeric(10, 2);
begin
  -- Lock the involved product rows so concurrent checkouts can't both
  -- oversell the same stock.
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

  v_tax := round(v_subtotal * 0.1, 2);
  v_total := v_subtotal + v_tax + v_shipping;

  insert into orders (
    user_id, status, subtotal, tax, shipping, total,
    delivery_name, delivery_phone, delivery_address, delivery_email, payment_method
  )
  values (
    p_user_id, 'pending', v_subtotal, v_tax, v_shipping, v_total,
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
