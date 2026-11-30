-- =====================================================================
-- Lovely Girl — business logic (all money math happens here)
-- =====================================================================

-- ---------- unit price incl. sale price + product/category promotions ----------
create or replace function public.product_unit_price(p_product uuid, p_variant uuid,
  out unit_price numeric, out original_price numeric)
language plpgsql stable security definer set search_path = public as $$
declare
  base numeric; sale numeric; best numeric := 0; d numeric; cats uuid[]; promo record;
begin
  if p_variant is not null then
    select v.price, v.sale_price into base, sale from product_variants v
     where v.id = p_variant and v.product_id = p_product;
  else
    select p.price, p.sale_price into base, sale from products p where p.id = p_product;
  end if;
  if base is null then raise exception 'PRODUCT_NOT_FOUND'; end if;

  original_price := base;
  unit_price := coalesce(sale, base);

  select coalesce(array_agg(category_id), '{}') into cats from product_categories where product_id = p_product;
  for promo in
    select * from promotions
     where is_active and scope in ('product','category')
       and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())
  loop
    if (promo.scope = 'product' and p_product = any(promo.product_ids))
       or (promo.scope = 'category' and promo.category_ids && cats) then
      d := case when promo.discount_type = 'percent' then round(unit_price * promo.value / 100, 2) else promo.value end;
      if promo.max_discount is not null then d := least(d, promo.max_discount); end if;
      best := greatest(best, d);
    end if;
  end loop;
  unit_price := round(greatest(unit_price - best, 0), 2);
end $$;

create or replace view public.product_pricing with (security_invoker = true) as
  select p.id as product_id, null::uuid as variant_id, x.unit_price, x.original_price
    from public.products p cross join lateral public.product_unit_price(p.id, null) x
  union all
  select v.product_id, v.id, x.unit_price, x.original_price
    from public.product_variants v cross join lateral public.product_unit_price(v.product_id, v.id) x;

-- ---------- cart calculation (used for preview AND for placing orders) ----------
create or replace function public.calc_cart(
  p_items jsonb, p_coupon text default null, p_governorate uuid default null,
  p_area uuid default null, p_phone text default null)
returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare
  it jsonb; k text; agg jsonb := '{}'; v_pid uuid; v_vid uuid; v_qty int;
  p record; pr record; v_name_en text; v_name_ar text; v_sku text; avail int; img text;
  lines jsonb := '[]'; errors jsonb := '[]';
  subtotal numeric := 0; promo_disc numeric := 0; coupon_disc numeric := 0;
  ship numeric := null; tax numeric := 0; after_disc numeric;
  promo record; promo_label_en text; promo_label_ar text; d numeric;
  c record; coupon_err text; uses int; v_cid uuid; v_ccode text;
  ss record; g record; a record; est_en text; est_ar text; free_ship boolean := false;
  gen jsonb; tax_rate numeric;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    return jsonb_build_object('lines','[]'::jsonb,'errors',jsonb_build_array(jsonb_build_object('code','EMPTY_CART')),
      'subtotal',0,'promo_discount',0,'coupon_discount',0,'shipping_fee',null,'tax',0,'total',0);
  end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'TOO_MANY_ITEMS'; end if;

  -- merge duplicate lines
  for it in select * from jsonb_array_elements(p_items) loop
    begin
      v_pid := (it->>'product_id')::uuid;
      v_vid := nullif(it->>'variant_id','')::uuid;
      v_qty := (it->>'quantity')::int;
    exception when others then
      errors := errors || jsonb_build_object('code','INVALID_ITEM'); continue;
    end;
    if v_pid is null or v_qty is null or v_qty < 1 or v_qty > 99 then
      errors := errors || jsonb_build_object('code','INVALID_QUANTITY','product_id',v_pid); continue;
    end if;
    k := v_pid::text || ':' || coalesce(v_vid::text,'');
    agg := jsonb_set(agg, array[k], to_jsonb(coalesce((agg->>k)::int,0) + v_qty));
  end loop;

  for k in select jsonb_object_keys(agg) loop
    v_pid := split_part(k, ':', 1)::uuid;
    v_vid := nullif(split_part(k, ':', 2), '')::uuid;
    v_qty := (agg->>k)::int;
    v_name_en := null; v_name_ar := null; v_sku := null;

    select * into p from products where id = v_pid and is_active;
    if not found then
      errors := errors || jsonb_build_object('code','PRODUCT_UNAVAILABLE','product_id',v_pid,'variant_id',v_vid); continue;
    end if;
    v_sku := p.sku;

    if v_vid is null then
      if exists (select 1 from product_variants where product_id = v_pid and is_active) then
        errors := errors || jsonb_build_object('code','VARIANT_REQUIRED','product_id',v_pid); continue;
      end if;
      avail := p.stock;
    else
      select name_en, name_ar, coalesce(sku, p.sku), stock into v_name_en, v_name_ar, v_sku, avail
        from product_variants where id = v_vid and product_id = v_pid and is_active;
      if not found then
        errors := errors || jsonb_build_object('code','VARIANT_UNAVAILABLE','product_id',v_pid,'variant_id',v_vid); continue;
      end if;
    end if;

    if avail < v_qty then
      errors := errors || jsonb_build_object('code','INSUFFICIENT_STOCK','product_id',v_pid,'variant_id',v_vid,
        'available',avail,'name_en',p.name_en,'name_ar',p.name_ar);
    end if;

    select * into pr from product_unit_price(v_pid, v_vid);
    select url into img from product_images where product_id = v_pid order by sort_order, created_at limit 1;

    lines := lines || jsonb_build_object(
      'product_id',v_pid,'variant_id',v_vid,'quantity',v_qty,'slug',p.slug,
      'name_en',p.name_en,'name_ar',p.name_ar,'variant_en',v_name_en,'variant_ar',v_name_ar,'sku',v_sku,
      'image_url',img,'unit_price',pr.unit_price,'original_price',pr.original_price,
      'line_total',round(pr.unit_price * v_qty, 2),'available',avail);
    subtotal := subtotal + round(pr.unit_price * v_qty, 2);
  end loop;

  -- automatic cart-level promotion (best one wins)
  for promo in
    select * from promotions
     where is_active and scope = 'cart' and min_subtotal <= subtotal
       and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())
  loop
    d := case when promo.discount_type = 'percent' then round(subtotal * promo.value / 100, 2) else promo.value end;
    if promo.max_discount is not null then d := least(d, promo.max_discount); end if;
    if d > promo_disc then promo_disc := d; promo_label_en := promo.name_en; promo_label_ar := promo.name_ar; end if;
  end loop;
  promo_disc := least(promo_disc, subtotal);

  -- coupon
  if nullif(btrim(coalesce(p_coupon,'')),'') is not null then
    select * into c from coupons where code = btrim(p_coupon)::citext;
    if not found or not c.is_active then coupon_err := 'COUPON_NOT_FOUND';
    elsif c.starts_at is not null and c.starts_at > now() then coupon_err := 'COUPON_NOT_STARTED';
    elsif c.expires_at is not null and c.expires_at <= now() then coupon_err := 'COUPON_EXPIRED';
    elsif c.usage_limit is not null and c.used_count >= c.usage_limit then coupon_err := 'COUPON_USAGE_LIMIT';
    elsif (subtotal - promo_disc) < c.min_order_amount then coupon_err := 'COUPON_MIN_ORDER';
    else
      if c.per_customer_limit is not null and p_phone is not null then
        select count(*) into uses from coupon_usage where coupon_id = c.id and phone = p_phone;
        if uses >= c.per_customer_limit then coupon_err := 'COUPON_CUSTOMER_LIMIT'; end if;
      end if;
      if coupon_err is null then
        coupon_disc := case when c.discount_type = 'percent'
                            then round((subtotal - promo_disc) * c.value / 100, 2) else c.value end;
        if c.max_discount is not null then coupon_disc := least(coupon_disc, c.max_discount); end if;
        coupon_disc := least(coupon_disc, subtotal - promo_disc);
        v_cid := c.id; v_ccode := c.code::text;
      end if;
    end if;
  end if;

  after_disc := greatest(subtotal - promo_disc - coupon_disc, 0);

  -- shipping
  select * into ss from shipping_settings where id = 1;
  est_en := ss.default_estimate_en; est_ar := ss.default_estimate_ar;
  if p_governorate is not null then
    select * into g from shipping_governorates where id = p_governorate and is_active;
    if not found then
      errors := errors || jsonb_build_object('code','INVALID_GOVERNORATE');
    else
      ship := g.fee;
      est_en := coalesce(g.estimate_en, est_en); est_ar := coalesce(g.estimate_ar, est_ar);
      if p_area is not null then
        select * into a from shipping_areas where id = p_area and governorate_id = p_governorate and is_active;
        if not found then
          errors := errors || jsonb_build_object('code','INVALID_AREA');
        else
          ship := coalesce(a.fee, g.fee);
          est_en := coalesce(a.estimate_en, est_en); est_ar := coalesce(a.estimate_ar, est_ar);
        end if;
      end if;
    end if;
  end if;
  if ss.free_shipping_enabled and after_disc >= ss.free_shipping_threshold and subtotal > 0 then
    free_ship := true;
    if ship is not null then ship := 0; end if;
  end if;

  -- tax (only when enabled and prices are tax-exclusive)
  select value into gen from website_settings where key = 'general';
  if coalesce((gen->>'tax_enabled')::boolean, false) and not coalesce((gen->>'tax_inclusive')::boolean, true) then
    tax_rate := coalesce((gen->>'tax_rate')::numeric, 0);
    tax := round(after_disc * tax_rate / 100, 2);
  end if;

  return jsonb_build_object(
    'lines', lines, 'errors', errors,
    'subtotal', subtotal,
    'promo_discount', promo_disc, 'promo_label_en', promo_label_en, 'promo_label_ar', promo_label_ar,
    'coupon_code', v_ccode,
    'coupon_id', v_cid,
    'coupon_discount', coupon_disc, 'coupon_error', coupon_err,
    'shipping_fee', ship, 'free_shipping', free_ship,
    'free_shipping_threshold', case when ss.free_shipping_enabled then ss.free_shipping_threshold end,
    'shipping_estimate_en', est_en, 'shipping_estimate_ar', est_ar,
    'tax', tax,
    'total', after_disc + coalesce(ship, 0) + tax);
end $$;

-- ---------- place order (service role only, called from /api/checkout) ----------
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
    if line->>'variant_id' is not null then
      update product_variants set stock = stock - (line->>'quantity')::int
       where id = (line->>'variant_id')::uuid and stock >= (line->>'quantity')::int;
    else
      update products set stock = stock - (line->>'quantity')::int
       where id = (line->>'product_id')::uuid and stock >= (line->>'quantity')::int;
    end if;
    get diagnostics n = row_count;
    if n = 0 then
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
    sku, image_url, unit_price, original_unit_price, quantity, line_total)
  select v_order.id, (l->>'product_id')::uuid, nullif(l->>'variant_id','')::uuid, l->>'name_en', l->>'name_ar',
         nullif(concat_ws(' / ', l->>'variant_ar', l->>'variant_en'), ''), l->>'sku', l->>'image_url',
         (l->>'unit_price')::numeric, (l->>'original_price')::numeric, (l->>'quantity')::int, (l->>'line_total')::numeric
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

-- ---------- triggers on orders ----------
create or replace function public.orders_log_status() returns trigger
language plpgsql security definer set search_path = public as $$
declare note text := nullif(current_setting('app.status_note', true), '');
begin
  if tg_op = 'INSERT' then
    insert into order_status_history (order_id, field, old_value, new_value, changed_by, note)
    values (new.id, 'status', null, new.status, auth.uid(), 'Order placed'),
           (new.id, 'payment_status', null, new.payment_status, auth.uid(), null);
  else
    if new.status is distinct from old.status then
      insert into order_status_history (order_id, field, old_value, new_value, changed_by, note)
      values (new.id, 'status', old.status, new.status, auth.uid(), note);
    end if;
    if new.payment_status is distinct from old.payment_status then
      insert into order_status_history (order_id, field, old_value, new_value, changed_by, note)
      values (new.id, 'payment_status', old.payment_status, new.payment_status, auth.uid(), note);
    end if;
  end if;
  return null;
end $$;
create trigger trg_orders_log_status after insert or update of status, payment_status on public.orders
  for each row execute function public.orders_log_status();

-- return stock (and release coupon) when an order is cancelled / returned; re-reserve if reactivated
create or replace function public.orders_stock_sync() returns trigger
language plpgsql security definer set search_path = public as $$
declare it record;
begin
  if new.status in ('cancelled','returned') and old.status not in ('cancelled','returned') and not old.stock_restored then
    for it in select * from order_items where order_id = new.id loop
      if it.variant_id is not null then
        update product_variants set stock = stock + it.quantity where id = it.variant_id;
      elsif it.product_id is not null then
        update products set stock = stock + it.quantity where id = it.product_id;
      end if;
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
      if it.variant_id is not null then
        update product_variants set stock = greatest(stock - it.quantity, 0) where id = it.variant_id;
      elsif it.product_id is not null then
        update products set stock = greatest(stock - it.quantity, 0) where id = it.product_id;
      end if;
      if it.product_id is not null then
        update products set sales_count = sales_count + it.quantity where id = it.product_id;
      end if;
    end loop;
    new.stock_restored := false;
  end if;
  return new;
end $$;
create trigger trg_orders_stock_sync before update of status on public.orders
  for each row execute function public.orders_stock_sync();

-- ---------- Paymob transaction reconciliation (service role only) ----------
create or replace function public.apply_paymob_transaction(p jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  v_txn text := p->>'transaction_id';
  v_success boolean := coalesce((p->>'success')::boolean, false);
  v_pending boolean := coalesce((p->>'pending')::boolean, false);
  v_refunded boolean := coalesce((p->>'is_refunded')::boolean, false);
  v_voided boolean := coalesce((p->>'is_voided')::boolean, false);
  v_amount bigint := (p->>'amount_cents')::bigint;
  v_currency text := coalesce(p->>'currency','EGP');
  v_ref text := p->>'merchant_order_id';
  v_pm_order text := p->>'paymob_order_id';
  v_key text; v_oid uuid; ord record; pay record; v_outcome text; n int; v_ps text;
begin
  if v_txn is null then raise exception 'MISSING_TRANSACTION_ID'; end if;
  v_key := 'paymob:' || v_txn || ':' || v_success || ':' || v_pending || ':' || v_refunded || ':' || v_voided;

  if v_ref is not null then
    select id into v_oid from orders where order_number = v_ref;
  end if;
  if v_oid is null and v_pm_order is not null then
    select pm.order_id into v_oid from payments pm where pm.provider_order_id = v_pm_order limit 1;
  end if;
  if v_oid is not null then
    select * into ord from orders where id = v_oid for update;
  end if;

  insert into payment_events (provider, event_key, source, order_id, transaction_id, success, pending, amount_cents, payload)
  values ('paymob', v_key, coalesce(p->>'source','webhook'), v_oid, v_txn, v_success, v_pending, v_amount, p->'payload')
  on conflict (event_key) do nothing;
  get diagnostics n = row_count;
  if n = 0 then
    if v_oid is null then return jsonb_build_object('outcome','duplicate'); end if;
    return jsonb_build_object('outcome','duplicate','order_number',ord.order_number,
      'access_token',ord.access_token,'payment_status',ord.payment_status);
  end if;

  if v_oid is null then
    update payment_events set outcome = 'order_not_found' where event_key = v_key;
    return jsonb_build_object('outcome','order_not_found');
  end if;

  perform set_config('app.status_note', 'Paymob ' || coalesce(p->>'source','webhook') || ' · txn ' || v_txn, true);

  select * into pay from payments where order_id = ord.id and provider = 'paymob'
   order by created_at desc limit 1 for update;
  if pay.id is null then
    insert into payments (order_id, provider, amount, currency, status) values (ord.id, 'paymob', ord.total, 'EGP', 'pending')
    returning * into pay;
  end if;

  if v_refunded or v_voided then
    update payments set status = 'refunded', raw = p->'payload' where id = pay.id;
    if ord.payment_status = 'paid' then
      update orders set payment_status = 'refunded' where id = ord.id;
    end if;
    v_outcome := 'refunded';
  elsif v_success and not v_pending then
    if v_amount is distinct from round(ord.total * 100)::bigint or upper(v_currency) <> 'EGP' then
      update payments set failure_reason = 'AMOUNT_MISMATCH ' || coalesce(v_amount::text,'?') || ' ' || v_currency,
             raw = p->'payload' where id = pay.id;
      v_outcome := 'amount_mismatch';
    elsif ord.payment_status = 'paid' then
      v_outcome := 'already_paid';
    else
      update payments set status = 'paid', provider_transaction_id = v_txn,
             provider_order_id = coalesce(v_pm_order, provider_order_id),
             environment = coalesce(p->>'environment', environment), failure_reason = null, raw = p->'payload'
       where id = pay.id;
      update orders set payment_status = 'paid',
             status = case when status = 'pending' then 'confirmed' else status end
       where id = ord.id;
      v_outcome := 'paid';
    end if;
  elsif v_pending then
    update payments set provider_order_id = coalesce(v_pm_order, provider_order_id), raw = p->'payload' where id = pay.id;
    v_outcome := 'pending';
  else
    if ord.payment_status = 'paid' then
      v_outcome := 'ignored_failure_after_paid';
    else
      update payments set status = 'failed', failure_reason = left(coalesce(p->>'message','declined'), 300),
             provider_order_id = coalesce(v_pm_order, provider_order_id), raw = p->'payload'
       where id = pay.id;
      update orders set payment_status = 'failed',
             status = case when status = 'pending' then 'cancelled' else status end
       where id = ord.id;
      v_outcome := 'failed';
    end if;
  end if;

  update payment_events set outcome = v_outcome, payment_id = pay.id where event_key = v_key;
  select payment_status into v_ps from orders where id = ord.id;
  return jsonb_build_object('outcome', v_outcome, 'order_number', ord.order_number,
                            'access_token', ord.access_token, 'payment_status', v_ps);
end $$;

-- record Paymob intention on our payment row (service role only)
create or replace function public.set_payment_intention(p_order uuid, p_intention text, p_pm_order text, p_env text)
returns void language sql volatile security definer set search_path = public as $$
  update payments set provider_intention_id = p_intention, provider_order_id = coalesce(p_pm_order, provider_order_id),
         environment = p_env
   where id = (select id from payments where order_id = p_order and provider = 'paymob' order by created_at desc limit 1);
$$;

-- ---------- public order access (token-gated) ----------
create or replace function public.get_order_public(p_number text, p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'order_number', o.order_number, 'created_at', o.created_at, 'status', o.status,
    'payment_status', o.payment_status, 'payment_method', o.payment_method,
    'customer_name', o.customer_name, 'phone', o.phone, 'governorate_name', o.governorate_name,
    'area_name', o.area_name, 'address', o.address, 'customer_notes', o.customer_notes,
    'subtotal', o.subtotal, 'promo_discount', o.promo_discount, 'coupon_code', o.coupon_code,
    'coupon_discount', o.coupon_discount, 'shipping_fee', o.shipping_fee, 'tax_total', o.tax_total, 'total', o.total,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('name_en', i.product_name_en, 'name_ar', i.product_name_ar,
               'variant', i.variant_name, 'image_url', i.image_url, 'unit_price', i.unit_price,
               'quantity', i.quantity, 'line_total', i.line_total) order by i.product_name_en), '[]')
              from order_items i where i.order_id = o.id))
  from orders o
  where o.order_number = p_number and o.access_token = p_token and length(p_token) >= 32
$$;

-- order tracking by number + phone: status only, no address
create or replace function public.track_order(p_number text, p_phone text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('order_number', o.order_number, 'created_at', o.created_at, 'status', o.status,
    'payment_status', o.payment_status, 'payment_method', o.payment_method, 'total', o.total,
    'history', (select coalesce(jsonb_agg(jsonb_build_object('value', h.new_value, 'at', h.created_at) order by h.created_at), '[]')
                  from order_status_history h where h.order_id = o.id and h.field = 'status'))
  from orders o
  where upper(o.order_number) = upper(btrim(p_number))
    and o.phone = regexp_replace(coalesce(p_phone,''), '[^0-9]', '', 'g')
$$;

-- ---------- public write helpers ----------
create or replace function public.submit_review(p_product uuid, p_name text, p_rating int, p_body text)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if p_product is not null and not exists (select 1 from products where id = p_product and is_active) then
    raise exception 'PRODUCT_NOT_FOUND';
  end if;
  if (select count(*) from reviews where status = 'pending' and created_at > now() - interval '1 hour') > 50 then
    raise exception 'RATE_LIMITED';
  end if;
  insert into reviews (product_id, customer_name, rating, body, status)
  values (p_product, btrim(p_name), p_rating, btrim(p_body), 'pending');
end $$;

create or replace function public.subscribe_newsletter(p_email text, p_lang text default 'ar')
returns void language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(p_email) > 200 then
    raise exception 'INVALID_EMAIL';
  end if;
  insert into newsletter_subscribers (email, lang) values (lower(btrim(p_email)), coalesce(p_lang,'ar'))
  on conflict (email) do update set is_active = true;
end $$;

-- ---------- rate limiting (service role only) ----------
create or replace function public.check_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean language plpgsql volatile security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds); h int;
begin
  insert into rate_limits (key, window_start, hits) values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = rate_limits.hits + 1
  returning hits into h;
  if random() < 0.02 then delete from rate_limits where window_start < now() - interval '1 day'; end if;
  return h <= p_max;
end $$;

-- ---------- admin: customers summary ----------
create or replace view public.customer_summary with (security_invoker = true) as
  select c.*,
         count(o.id) filter (where o.status not in ('cancelled','returned')) as orders_count,
         coalesce(sum(o.total) filter (where o.status not in ('cancelled','returned')
                  and not (o.payment_method = 'paymob' and o.payment_status <> 'paid')), 0) as total_spent,
         max(o.created_at) as last_order_at
    from public.customers c left join public.orders o on o.customer_id = c.id
   group by c.id;

-- ---------- admin: dashboard stats ----------
create or replace function public.admin_dashboard(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb; low int;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  select coalesce((value->>'low_stock_threshold')::int, 5) into low from website_settings where key = 'general';
  low := coalesce(low, 5);

  with o as (
    select *, (status not in ('cancelled','returned') and not (payment_method = 'paymob' and payment_status <> 'paid')) as counts
      from orders where created_at >= p_from and created_at < p_to
  )
  select jsonb_build_object(
    'revenue', coalesce((select sum(total) from o where counts), 0),
    'orders', (select count(*) from o),
    'pending', (select count(*) from o where status in ('pending','confirmed','processing','shipped')),
    'completed', (select count(*) from o where status = 'delivered'),
    'cancelled', (select count(*) from o where status in ('cancelled','returned')),
    'avg_order', coalesce((select round(avg(total), 2) from o where counts), 0),
    'customers', (select count(*) from customers),
    'new_customers', (select count(*) from customers where created_at >= p_from and created_at < p_to),
    'products', (select count(*) from products),
    'low_stock', (select coalesce(jsonb_agg(x), '[]') from (
        select id, name_en, name_ar, stock from products where stock <= low and is_active order by stock limit 10) x),
    'low_stock_count', (select count(*) from products where stock <= low and is_active),
    'series', (select coalesce(jsonb_agg(s order by s.day), '[]') from (
        select date_trunc('day', created_at)::date as day,
               coalesce(sum(total) filter (where counts), 0) as revenue, count(*) as orders
          from o group by 1) s),
    'best_sellers', (select coalesce(jsonb_agg(b), '[]') from (
        select i.product_id, max(i.product_name_en) as name_en, max(i.product_name_ar) as name_ar,
               sum(i.quantity) as qty, sum(i.line_total) as revenue
          from order_items i join o on o.id = i.order_id where o.counts
         group by i.product_id order by sum(i.quantity) desc limit 5) b),
    'by_payment', (select coalesce(jsonb_object_agg(payment_method, c), '{}') from (
        select payment_method, count(*) c from o group by 1) pm),
    'recent', (select coalesce(jsonb_agg(r), '[]') from (
        select id, order_number, customer_name, total, status, payment_status, payment_method, created_at
          from orders order by created_at desc limit 8) r)
  ) into res;
  return res;
end $$;
