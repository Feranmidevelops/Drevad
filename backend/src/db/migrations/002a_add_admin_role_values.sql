-- STEP 1 of 2. Paste ONLY this file's contents into a query and Run it.
-- Then open a brand new query tab for 002b before running that one.
alter type user_role add value if not exists 'super_admin';
alter type user_role add value if not exists 'sales_admin';
alter type user_role add value if not exists 'finance_admin';
