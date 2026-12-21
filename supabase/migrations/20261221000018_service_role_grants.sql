-- The server (/api, service-role key) needs table access for the sitemap, admin checks,
-- the admin Payments page and cancelling an order whose Paymob payment could not start.
-- Newer Supabase projects do not grant this automatically. The browser roles are unchanged.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
