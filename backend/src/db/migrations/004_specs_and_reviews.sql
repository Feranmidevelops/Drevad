-- Run this as a single query in the Supabase SQL editor.
alter table products add column if not exists specifications jsonb not null default '{}'::jsonb;

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create index if not exists idx_reviews_product_id on reviews(product_id);

alter table reviews enable row level security;
-- No policies -> only the service role (backend) can read/write, same as other tables.

-- Keeps products.rating / products.reviews_count in sync with the reviews
-- table automatically, the same way stock is kept in sync by the order
-- function - application code should never write rating/reviews_count directly.
create or replace function refresh_product_rating() returns trigger
language plpgsql
as $$
declare
  v_product_id uuid;
begin
  v_product_id := coalesce(new.product_id, old.product_id);
  update products
  set rating = coalesce((select round(avg(rating)::numeric, 1) from reviews where product_id = v_product_id), 0),
      reviews_count = (select count(*) from reviews where product_id = v_product_id)
  where id = v_product_id;
  return null;
end;
$$;

drop trigger if exists trg_reviews_after_change on reviews;
create trigger trg_reviews_after_change
after insert or update or delete on reviews
for each row execute function refresh_product_rating();
