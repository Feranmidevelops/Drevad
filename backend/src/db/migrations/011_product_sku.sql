-- Adds an optional SKU to products, used as the dedup key for CSV batch
-- import (see productImport.service.js). Nullable + unique: existing
-- products keep sku = null (Postgres does not consider multiple nulls to
-- violate a unique constraint), only products that specify a SKU need to
-- be distinct from one another.
alter table products add column if not exists sku text unique;
