-- Run this as its own query in the Supabase SQL editor.
create table wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index idx_wishlist_items_user_id on wishlist_items(user_id);

alter table wishlist_items enable row level security;
-- No policies - only the service role (backend) can read/write, same as every other table.
