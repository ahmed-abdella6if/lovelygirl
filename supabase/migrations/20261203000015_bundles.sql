-- =====================================================================
-- Bundles: a bundle is a product (own name, photos, price) made of other products.
-- * Its stock is derived: how many complete bundles the components' stock allows.
-- * Ordering a bundle takes stock from its components; cancelling gives it back
--   (using a snapshot of the bundle's contents stored on the order line).
-- * Components must be simple products (not bundles, no variants).
-- =====================================================================

alter table public.products add column if not exists is_bundle boolean not null default false;
alter table public.order_items add column if not exists bundle_items jsonb;

create table if not exists public.product_bundle_items (
  bundle_id   uuid not null references public.products(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  quantity    int  not null default 1 check (quantity between 1 and 20),
  sort_order  int  not null default 0,
  primary key (bundle_id, product_id),
  check (bundle_id <> product_id)
);
create index if not exists product_bundle_items_product_idx on public.product_bundle_items (product_id);

alter table public.product_bundle_items enable row level security;
grant select on public.product_bundle_items to anon;
grant select, insert, update, delete on public.product_bundle_items to authenticated;
drop policy if exists bundle_items_read on public.product_bundle_items;
create policy bundle_items_read on public.product_bundle_items for select
  using (exists (select 1 from public.products b where b.id = bundle_id and (b.is_active or public.is_admin())));
drop policy if exists bundle_items_write on public.product_bundle_items;
create policy bundle_items_write on public.product_bundle_items for all to authenticated
  using (public.has_role(array['owner','admin','editor'])) with check (public.has_role(array['owner','admin','editor']));

-- how many complete bundles the components allow (0 if empty or any component is inactive)
create or replace function public.bundle_available(p_bundle uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(min(case when c.is_active then floor(c.stock / bi.quantity)::int else 0 end), 0)
    from product_bundle_items bi join products c on c.id = bi.product_id
   where bi.bundle_id = p_bundle
$$;

create or replace function public.bundle_snapshot(p_product uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when (select is_bundle from products where id = p_product) then
    (select coalesce(jsonb_agg(jsonb_build_object('product_id', product_id, 'quantity', quantity) order by sort_order), '[]'::jsonb)
       from product_bundle_items where bundle_id = p_product)
  end
$$;

-- bundle rows always carry their derived stock
create or replace function public.products_bundle_stock() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.is_bundle then
    new.stock := case when tg_op = 'INSERT' then 0 else bundle_available(new.id) end;
  end if;
  return new;
end $$;
drop trigger if exists trg_products_bundle_stock on public.products;
create trigger trg_products_bundle_stock before insert or update on public.products
  for each row execute function public.products_bundle_stock();

-- when a component's stock or visibility changes, refresh the bundles that use it
create or replace function public.products_refresh_bundles() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update products set stock = stock
   where is_bundle and id in (select bundle_id from product_bundle_items where product_id = new.id);
  return null;
end $$;
drop trigger if exists trg_products_refresh_bundles on public.products;
create trigger trg_products_refresh_bundles after update of stock, is_active on public.products
  for each row when (not new.is_bundle) execute function public.products_refresh_bundles();

-- validate bundle contents and refresh the bundle's stock when they change
create or replace function public.bundle_items_check() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from products where id = new.bundle_id and is_bundle) then
    raise exception 'NOT_A_BUNDLE';
  end if;
  if exists (select 1 from products where id = new.product_id and is_bundle)
     or exists (select 1 from product_variants where product_id = new.product_id) then
    raise exception 'BUNDLE_COMPONENT_INVALID';
  end if;
  return new;
end $$;
drop trigger if exists trg_bundle_items_check on public.product_bundle_items;
create trigger trg_bundle_items_check before insert or update on public.product_bundle_items
  for each row execute function public.bundle_items_check();

create or replace function public.bundle_items_refresh() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update products set stock = stock
   where is_bundle and id in (select coalesce(new.bundle_id, old.bundle_id) union select old.bundle_id);
  return null;
end $$;
drop trigger if exists trg_bundle_items_refresh on public.product_bundle_items;
create trigger trg_bundle_items_refresh after insert or update or delete on public.product_bundle_items
  for each row execute function public.bundle_items_refresh();

-- take stock for one order line (bundles take from their components); false if not enough
create or replace function public.take_stock(p_product uuid, p_variant uuid, p_qty int) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare bi record; n int;
begin
  if p_variant is not null then
    update product_variants set stock = stock - p_qty where id = p_variant and stock >= p_qty;
    get diagnostics n = row_count; return n > 0;
  end if;
  if exists (select 1 from products where id = p_product and is_bundle) then
    if not exists (select 1 from product_bundle_items where bundle_id = p_product) then return false; end if;
    for bi in select * from product_bundle_items where bundle_id = p_product order by product_id loop
      update products set stock = stock - p_qty * bi.quantity
       where id = bi.product_id and is_active and stock >= p_qty * bi.quantity;
      get diagnostics n = row_count;
      if n = 0 then return false; end if;   -- caller raises; the whole order rolls back
    end loop;
    return true;
  end if;
  update products set stock = stock - p_qty where id = p_product and stock >= p_qty;
  get diagnostics n = row_count; return n > 0;
end $$;

-- give stock back (p_qty > 0) or re-reserve it (p_qty < 0, never below zero)
create or replace function public.give_stock(p_product uuid, p_variant uuid, p_qty int, p_bundle jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare c jsonb;
begin
  if p_variant is not null then
    update product_variants set stock = greatest(stock + p_qty, 0) where id = p_variant;
  elsif p_bundle is not null and jsonb_typeof(p_bundle) = 'array' then
    for c in select * from jsonb_array_elements(p_bundle) loop
      update products set stock = greatest(stock + p_qty * (c->>'quantity')::int, 0) where id = (c->>'product_id')::uuid;
    end loop;
  elsif p_product is not null then
    update products set stock = greatest(stock + p_qty, 0) where id = p_product;
  end if;
end $$;

revoke execute on function public.take_stock(uuid, uuid, int), public.give_stock(uuid, uuid, int, jsonb),
  public.bundle_snapshot(uuid) from public, anon, authenticated;
grant execute on function public.bundle_available(uuid) to anon, authenticated;

-- place_order: stock now goes through take_stock(); order lines keep a bundle snapshot
create or replace function public.place_order(p jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_key uuid; ex record; gen jsonb; pay jsonb; cart jsonb; line jsonb;
  v_method text := p->>'payment_method';
  v_name text := btrim(coalesce(p->>'full_name',''));
  v_phone text := regexp_replace(coalesce(p->>'phone',''), '[^0-9]', '', 'g');
  v_email text := nullif(btrim(coalesce(p->>'email','')), '');
  v_address text := btrim(coalesce(p->>'address',''));
  v_notes text := nullif(btrim(coalesce(p->>'notes','')), '');
  v_gov uuid; v_area uuid; g record; a record; v_coupon text := nullif(btrim(coalesce(p->>'coupon_code','')),'');
  v_customer uuid; v_order record; n int; v_area_en text := ''; v_area_ar text;
begin
  begin
    v_key := nullif(p->>'idempotency_key','')::uuid;
    v_gov := nullif(p->>'governorate_id','')::uuid;
    v_area := nullif(p->>'area_id','')::uuid;
  exception when others then raise exception 'INVALID_INPUT';
  end;

  if v_key is not null then
    select id, order_number, access_token, total, payment_method, payment_status into ex
      from orders where idempotency_key = v_key;
    if found then
      return jsonb_build_object('order_id',ex.id,'order_number',ex.order_number,'access_token',ex.access_token,
        'total',ex.total,'payment_method',ex.payment_method,'payment_status',ex.payment_status,'duplicate',true);
    end if;
  end if;

  -- validation
  if v_phone ~ '^20' and length(v_phone) = 12 then v_phone := '0' || substr(v_phone, 3); end if;
  if v_phone !~ '^01[0125][0-9]{8}$' then raise exception 'INVALID_PHONE'; end if;
  if char_length(v_name) not between 3 and 80 then raise exception 'INVALID_NAME'; end if;
  if char_length(v_address) not between 5 and 300 then raise exception 'INVALID_ADDRESS'; end if;
  if v_notes is not null and char_length(v_notes) > 500 then raise exception 'INVALID_NOTES'; end if;
  if v_email is not null and v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'INVALID_EMAIL'; end if;
  if v_gov is null then raise exception 'INVALID_GOVERNORATE'; end if;

  select * into g from shipping_governorates where id = v_gov and is_active;
  if not found then raise exception 'INVALID_GOVERNORATE'; end if;
  if v_area is null then
    if exists (select 1 from shipping_areas where governorate_id = v_gov and is_active) then
      raise exception 'INVALID_AREA';
    end if;
    v_area_en := btrim(coalesce(p->>'city',''));
    if char_length(v_area_en) not between 2 and 80 then raise exception 'INVALID_CITY'; end if;
  else
    select * into a from shipping_areas where id = v_area and governorate_id = v_gov and is_active;
    if not found then raise exception 'INVALID_AREA'; end if;
    v_area_en := a.name_en; v_area_ar := a.name_ar;
  end if;

  select value into gen from website_settings where key = 'general';
  if coalesce((gen->>'maintenance_mode')::boolean, false) or not coalesce((gen->>'store_open')::boolean, true) then
    raise exception 'STORE_CLOSED';
  end if;
  select value into pay from website_settings where key = 'payments';
  if v_method = 'cod' then
    if not coalesce((pay->>'cod_enabled')::boolean, true) then raise exception 'PAYMENT_METHOD_DISABLED'; end if;
  elsif v_method = 'paymob' then
    if not coalesce((pay->>'paymob_enabled')::boolean, false) then raise exception 'PAYMENT_METHOD_DISABLED'; end if;
  else
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;

  -- lock the coupon row so usage limits are race-safe
  if v_coupon is not null then
    perform 1 from coupons where code = v_coupon::citext for update;
  end if;

  cart := calc_cart(p->'items', v_coupon, v_gov, v_area, v_phone);
  if jsonb_array_length(cart->'errors') > 0 then
    raise exception 'CART_INVALID' using detail = (cart->'errors')::text;
  end if;
  if v_coupon is not null and cart->>'coupon_error' is not null then
    raise exception 'COUPON_INVALID' using detail = cart->>'coupon_error';
  end if;
  if cart->>'shipping_fee' is null then raise exception 'INVALID_GOVERNORATE'; end if;

  -- atomic stock decrement
  for line in select * from jsonb_array_elements(cart->'lines') loop
    if not take_stock((line->>'product_id')::uuid, nullif(line->>'variant_id','')::uuid, (line->>'quantity')::int) then
      raise exception 'CART_INVALID' using detail = jsonb_build_array(jsonb_build_object(
        'code','INSUFFICIENT_STOCK','product_id',line->>'product_id','variant_id',line->>'variant_id'))::text;
    end if;
    update products set sales_count = sales_count + (line->>'quantity')::int where id = (line->>'product_id')::uuid;
  end loop;

  insert into customers (phone, full_name, email, governorate, city, address)
  values (v_phone, v_name, v_email, g.name_en, v_area_en, v_address)
  on conflict (phone) do update
    set full_name = excluded.full_name, email = coalesce(excluded.email, customers.email),
        governorate = excluded.governorate, city = excluded.city, address = excluded.address
  returning id into v_customer;

  insert into orders (idempotency_key, customer_id, customer_name, phone, email,
    governorate_id, governorate_name, area_id, area_name, address, customer_notes,
    subtotal, promo_discount, coupon_id, coupon_code, coupon_discount, shipping_fee, tax_total, total,
    payment_method, payment_status, status, lang)
  values (v_key, v_customer, v_name, v_phone, v_email,
    v_gov, g.name_ar || ' / ' || g.name_en, v_area,
    case when v_area is null then v_area_en else v_area_ar || ' / ' || v_area_en end, v_address, v_notes,
    (cart->>'subtotal')::numeric, (cart->>'promo_discount')::numeric,
    nullif(cart->>'coupon_id','')::uuid, cart->>'coupon_code', (cart->>'coupon_discount')::numeric,
    (cart->>'shipping_fee')::numeric, (cart->>'tax')::numeric, (cart->>'total')::numeric,
    v_method, case when v_method = 'cod' then 'unpaid' else 'pending' end, 'pending',
    case when p->>'lang' = 'en' then 'en' else 'ar' end)
  returning * into v_order;

  insert into order_items (order_id, product_id, variant_id, product_name_en, product_name_ar, variant_name,
    sku, image_url, unit_price, original_unit_price, quantity, line_total, bundle_items)
  select v_order.id, (l->>'product_id')::uuid, nullif(l->>'variant_id','')::uuid, l->>'name_en', l->>'name_ar',
         nullif(concat_ws(' / ', l->>'variant_ar', l->>'variant_en'), ''), l->>'sku', l->>'image_url',
         (l->>'unit_price')::numeric, (l->>'original_price')::numeric, (l->>'quantity')::int, (l->>'line_total')::numeric,
         bundle_snapshot((l->>'product_id')::uuid)
    from jsonb_array_elements(cart->'lines') l;

  if v_order.coupon_id is not null then
    insert into coupon_usage (coupon_id, order_id, phone, discount)
    values (v_order.coupon_id, v_order.id, v_phone, v_order.coupon_discount);
    update coupons set used_count = used_count + 1 where id = v_order.coupon_id;
  end if;

  if v_method = 'paymob' then
    insert into payments (order_id, provider, amount, currency, status)
    values (v_order.id, 'paymob', v_order.total, 'EGP', 'pending');
  end if;

  return jsonb_build_object('order_id',v_order.id,'order_number',v_order.order_number,
    'access_token',v_order.access_token,'total',v_order.total,'payment_method',v_order.payment_method,
    'payment_status',v_order.payment_status,'customer_name',v_name,'phone',v_phone,'email',v_email,
    'address',v_address,'governorate',g.name_en,'area',v_area_en,'lines',cart->'lines','duplicate',false);
end $$;

-- cancel / reactivate: stock goes through give_stock()
create or replace function public.orders_stock_sync() returns trigger
language plpgsql security definer set search_path = public as $$
declare it record;
begin
  if new.status in ('cancelled','returned') and old.status not in ('cancelled','returned') and not old.stock_restored then
    for it in select * from order_items where order_id = new.id loop
      perform give_stock(it.product_id, it.variant_id, it.quantity, it.bundle_items);
      if it.product_id is not null then
        update products set sales_count = greatest(sales_count - it.quantity, 0) where id = it.product_id;
      end if;
    end loop;
    if new.coupon_id is not null and exists (select 1 from coupon_usage where order_id = new.id) then
      delete from coupon_usage where order_id = new.id;
      update coupons set used_count = greatest(used_count - 1, 0) where id = new.coupon_id;
    end if;
    new.stock_restored := true;
  elsif new.status not in ('cancelled','returned') and old.stock_restored then
    for it in select * from order_items where order_id = new.id loop
      perform give_stock(it.product_id, it.variant_id, -it.quantity, it.bundle_items);
      if it.product_id is not null then
        update products set sales_count = sales_count + it.quantity where id = it.product_id;
      end if;
    end loop;
    new.stock_restored := false;
  end if;
  return new;
end $$;
