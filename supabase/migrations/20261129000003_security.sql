-- =====================================================================
-- Lovely Girl — Row Level Security, grants, storage
-- Roles: owner (everything incl. admins) · admin (everything except admin users)
--        editor (catalog + content) · support (orders + customers + reviews)
-- =====================================================================

do $$
declare t text;
begin
  foreach t in array array['admin_profiles','categories','products','product_images','product_categories',
    'product_variants','promotions','coupons','customers','shipping_governorates','shipping_areas',
    'shipping_settings','orders','order_items','coupon_usage','payments','payment_events','order_status_history',
    'reviews','homepage_sections','banners','website_settings','social_links','newsletter_subscribers',
    'content_pages','faqs','instagram_posts','rate_limits']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Grants: RLS does the real work; anon gets read-only on tables at most.
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- never expose these to the browser at all
revoke all on public.rate_limits, public.payment_events from anon;
revoke all on public.rate_limits from authenticated;

-- ---------- public catalog/content: read for everyone, write for role ----------
-- catalog (editor+)
create policy categories_read on public.categories for select using (is_visible or public.is_admin());
create policy categories_write on public.categories for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

create policy products_read on public.products for select using (is_active or public.is_admin());
create policy products_write on public.products for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

create policy product_images_read on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_admin())));
create policy product_images_write on public.product_images for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

create policy product_categories_read on public.product_categories for select using (true);
create policy product_categories_write on public.product_categories for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

create policy product_variants_read on public.product_variants for select using (is_active or public.is_admin());
create policy product_variants_write on public.product_variants for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

create policy promotions_read on public.promotions for select using (is_active or public.is_admin());
create policy promotions_write on public.promotions for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

-- coupons are secret: admins only
create policy coupons_admin on public.coupons for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy coupon_usage_admin on public.coupon_usage for select to authenticated using (public.is_admin());

-- shipping (admin+)
create policy gov_read on public.shipping_governorates for select using (is_active or public.is_admin());
create policy gov_write on public.shipping_governorates for all to authenticated
  using (public.has_role(array['owner','admin'])) with check (public.has_role(array['owner','admin']));
create policy area_read on public.shipping_areas for select using (is_active or public.is_admin());
create policy area_write on public.shipping_areas for all to authenticated
  using (public.has_role(array['owner','admin'])) with check (public.has_role(array['owner','admin']));
create policy ship_settings_read on public.shipping_settings for select using (true);
create policy ship_settings_write on public.shipping_settings for update to authenticated
  using (public.has_role(array['owner','admin'])) with check (public.has_role(array['owner','admin']));

-- content (editor+)
create policy home_read on public.homepage_sections for select using (true);
create policy home_write on public.homepage_sections for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy banners_read on public.banners for select using (is_active or public.is_admin());
create policy banners_write on public.banners for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy pages_read on public.content_pages for select using (true);
create policy pages_write on public.content_pages for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy faqs_read on public.faqs for select using (is_visible or public.is_admin());
create policy faqs_write on public.faqs for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy insta_read on public.instagram_posts for select using (is_visible or public.is_admin());
create policy insta_write on public.instagram_posts for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));
create policy social_read on public.social_links for select using (is_enabled or public.is_admin());
create policy social_write on public.social_links for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

-- settings: public read (no secrets ever stored here); write owner/admin, content keys editor too
create policy settings_read on public.website_settings for select using (true);
create policy settings_write on public.website_settings for all to authenticated
  using (public.has_role(array['owner','admin'])
         or (public.has_role(array['editor']) and key in ('announcement','footer','seo','contact')))
  with check (public.has_role(array['owner','admin'])
         or (public.has_role(array['editor']) and key in ('announcement','footer','seo','contact')));

-- reviews: public sees approved; inserts only through submit_review(); support+ moderates
create policy reviews_read on public.reviews for select using (status = 'approved' or public.is_admin());
create policy reviews_write on public.reviews for all to authenticated
  using (public.has_role(array['owner','admin','editor','support']))
  with check (public.has_role(array['owner','admin','editor','support']));

-- ---------- private data: staff only ----------
create policy customers_staff on public.customers for all to authenticated
  using (public.has_role(array['owner','admin','support'])) with check (public.has_role(array['owner','admin','support']));
create policy orders_staff_read on public.orders for select to authenticated
  using (public.has_role(array['owner','admin','support']));
create policy orders_staff_update on public.orders for update to authenticated
  using (public.has_role(array['owner','admin','support'])) with check (public.has_role(array['owner','admin','support']));
create policy order_items_staff on public.order_items for select to authenticated
  using (public.has_role(array['owner','admin','support']));
create policy payments_staff on public.payments for select to authenticated
  using (public.has_role(array['owner','admin','support']));
create policy payment_events_staff on public.payment_events for select to authenticated
  using (public.has_role(array['owner','admin']));
create policy history_staff on public.order_status_history for select to authenticated
  using (public.has_role(array['owner','admin','support']));
create policy newsletter_staff on public.newsletter_subscribers for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

-- admin profiles: everyone sees self; owner manages
create policy admin_self_read on public.admin_profiles for select to authenticated
  using (user_id = auth.uid() or public.has_role(array['owner','admin']));
create policy admin_owner_write on public.admin_profiles for all to authenticated
  using (public.has_role(array['owner'])) with check (public.has_role(array['owner']));

-- rate_limits: no policies → nobody but service_role

-- ---------- function execute grants ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.admin_role(), public.has_role(text[]) to anon, authenticated;
grant execute on function public.product_unit_price(uuid, uuid) to anon, authenticated;
grant execute on function public.calc_cart(jsonb, text, uuid, uuid, text) to anon, authenticated;
grant execute on function public.get_order_public(text, text) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.submit_review(uuid, text, int, text) to anon, authenticated;
grant execute on function public.subscribe_newsletter(text, text) to anon, authenticated;
grant execute on function public.admin_dashboard(timestamptz, timestamptz) to authenticated;
-- service role only (Vercel API routes)
grant execute on function public.place_order(jsonb) to service_role;
grant execute on function public.apply_paymob_transaction(jsonb) to service_role;
grant execute on function public.set_payment_intention(uuid, text, text, text) to service_role;
grant execute on function public.check_rate_limit(text, int, int) to service_role;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- ---------- storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','image/x-icon','image/vnd.microsoft.icon'])
on conflict (id) do nothing;

create policy media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.has_role(array['owner','admin','editor','support']));
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.has_role(array['owner','admin','editor']));
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.has_role(array['owner','admin','editor']));
