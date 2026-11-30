-- =====================================================================
-- Lovely Girl — core schema
-- =====================================================================
create extension if not exists citext with schema extensions;

-- ---------- helpers ----------
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

-- ---------- admin ----------
create table public.admin_profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  role        text not null default 'admin' check (role in ('owner','admin','editor','support')),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admin_profiles where user_id = auth.uid() and is_active
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid() and is_active)
$$;
create or replace function public.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.admin_role() = any(roles), false)
$$;

-- ---------- catalog ----------
create table public.categories (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en        text not null,
  name_ar        text not null,
  description_en text,
  description_ar text,
  image_url      text,
  accent_color   text default '#FFD9D2',
  is_visible     boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku               text unique,
  name_en           text not null,
  name_ar           text not null,
  short_desc_en     text,
  short_desc_ar     text,
  description_en    text,
  description_ar    text,
  ingredients_en    text,
  ingredients_ar    text,
  benefits_en       text,
  benefits_ar       text,
  how_to_use_en     text,
  how_to_use_ar     text,
  details_en        text,
  details_ar        text,
  skin_types        text[] not null default '{}',
  size_label        text,
  badge_en          text,
  badge_ar          text,
  price             numeric(10,2) not null check (price >= 0),
  sale_price        numeric(10,2) check (sale_price >= 0),
  stock             int not null default 0 check (stock >= 0),
  is_active         boolean not null default true,
  is_featured       boolean not null default false,
  is_best_seller    boolean not null default false,
  sort_order        int not null default 0,
  sales_count       int not null default 0,
  meta_title        text,
  meta_description  text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint sale_lt_price check (sale_price is null or sale_price < price)
);
create index products_active_sort_idx on public.products (is_active, sort_order);
create index products_sales_idx on public.products (sales_count desc);

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  url         text not null,
  alt_en      text,
  alt_ar      text,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.product_categories (
  product_id  uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (product_id, category_id)
);
create index product_categories_cat_idx on public.product_categories (category_id);

create table public.product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  name_en     text not null,
  name_ar     text not null,
  sku         text unique,
  price       numeric(10,2) not null check (price >= 0),
  sale_price  numeric(10,2) check (sale_price >= 0),
  stock       int not null default 0 check (stock >= 0),
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint variant_sale_lt_price check (sale_price is null or sale_price < price)
);
create index product_variants_product_idx on public.product_variants (product_id, sort_order);

-- ---------- promotions & coupons ----------
create table public.promotions (
  id             uuid primary key default gen_random_uuid(),
  name_en        text not null,
  name_ar        text not null,
  scope          text not null check (scope in ('cart','product','category')),
  discount_type  text not null check (discount_type in ('percent','fixed')),
  value          numeric(10,2) not null check (value > 0),
  product_ids    uuid[] not null default '{}',
  category_ids   uuid[] not null default '{}',
  min_subtotal   numeric(10,2) not null default 0,
  max_discount   numeric(10,2),
  starts_at      timestamptz,
  ends_at        timestamptz,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint promo_percent_range check (discount_type <> 'percent' or value <= 100)
);

create table public.coupons (
  id                  uuid primary key default gen_random_uuid(),
  code                extensions.citext not null unique,
  description         text,
  discount_type       text not null check (discount_type in ('percent','fixed')),
  value               numeric(10,2) not null check (value > 0),
  min_order_amount    numeric(10,2) not null default 0,
  max_discount        numeric(10,2),
  starts_at           timestamptz,
  expires_at          timestamptz,
  usage_limit         int check (usage_limit > 0),
  per_customer_limit  int check (per_customer_limit > 0),
  used_count          int not null default 0,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint coupon_percent_range check (discount_type <> 'percent' or value <= 100)
);

-- ---------- shipping ----------
create table public.shipping_governorates (
  id            uuid primary key default gen_random_uuid(),
  name_en       text not null,
  name_ar       text not null,
  fee           numeric(10,2) not null check (fee >= 0),
  estimate_en   text,
  estimate_ar   text,
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.shipping_areas (
  id              uuid primary key default gen_random_uuid(),
  governorate_id  uuid not null references public.shipping_governorates(id) on delete cascade,
  name_en         text not null,
  name_ar         text not null,
  fee             numeric(10,2) check (fee >= 0),   -- null = inherit governorate fee
  estimate_en     text,
  estimate_ar     text,
  is_active       boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index shipping_areas_gov_idx on public.shipping_areas (governorate_id, sort_order);

create table public.shipping_settings (
  id                        int primary key default 1 check (id = 1),
  default_fee               numeric(10,2) not null default 60,
  free_shipping_enabled     boolean not null default false,
  free_shipping_threshold   numeric(10,2) not null default 1000,
  default_estimate_en       text default '2–5 business days',
  default_estimate_ar       text default 'من ٢ إلى ٥ أيام عمل',
  updated_at                timestamptz not null default now()
);

-- ---------- customers & orders ----------
create table public.customers (
  id              uuid primary key default gen_random_uuid(),
  phone           text not null unique,
  full_name       text not null,
  email           text,
  governorate     text,
  city            text,
  address         text,
  internal_notes  text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create sequence public.order_number_seq start 10001;

create table public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique default ('LGC-' || nextval('public.order_number_seq')),
  access_token      text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  idempotency_key   uuid unique,
  customer_id       uuid references public.customers(id) on delete set null,
  customer_name     text not null,
  phone             text not null,
  email             text,
  governorate_id    uuid references public.shipping_governorates(id) on delete set null,
  governorate_name  text not null,
  area_id           uuid references public.shipping_areas(id) on delete set null,
  area_name         text not null,
  address           text not null,
  customer_notes    text,
  internal_notes    text,
  subtotal          numeric(10,2) not null,
  promo_discount    numeric(10,2) not null default 0,
  coupon_id         uuid references public.coupons(id) on delete set null,
  coupon_code       text,
  coupon_discount   numeric(10,2) not null default 0,
  shipping_fee      numeric(10,2) not null default 0,
  tax_total         numeric(10,2) not null default 0,
  total             numeric(10,2) not null check (total >= 0),
  currency          text not null default 'EGP',
  payment_method    text not null check (payment_method in ('cod','paymob')),
  payment_status    text not null check (payment_status in ('pending','paid','failed','unpaid','refunded')),
  status            text not null default 'pending'
                    check (status in ('pending','confirmed','processing','shipped','delivered','cancelled','returned')),
  stock_restored    boolean not null default false,
  lang              text not null default 'ar' check (lang in ('ar','en')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index orders_created_idx on public.orders (created_at desc);
create index orders_phone_idx on public.orders (phone);
create index orders_status_idx on public.orders (status, payment_status);
create index orders_customer_idx on public.orders (customer_id);
create index orders_coupon_idx on public.orders (coupon_id);
create index orders_gov_idx on public.orders (governorate_id);
create index orders_area_idx on public.orders (area_id);

create table public.order_items (
  id                   uuid primary key default gen_random_uuid(),
  order_id             uuid not null references public.orders(id) on delete cascade,
  product_id           uuid references public.products(id) on delete set null,
  variant_id           uuid references public.product_variants(id) on delete set null,
  product_name_en      text not null,
  product_name_ar      text not null,
  variant_name         text,
  sku                  text,
  image_url            text,
  unit_price           numeric(10,2) not null,
  original_unit_price  numeric(10,2) not null,
  quantity             int not null check (quantity > 0),
  line_total           numeric(10,2) not null
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index order_items_variant_idx on public.order_items (variant_id);

create table public.coupon_usage (
  id         uuid primary key default gen_random_uuid(),
  coupon_id  uuid not null references public.coupons(id) on delete cascade,
  order_id   uuid not null references public.orders(id) on delete cascade,
  phone      text not null,
  discount   numeric(10,2) not null,
  created_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);
create index coupon_usage_phone_idx on public.coupon_usage (coupon_id, phone);
create index coupon_usage_order_idx on public.coupon_usage (order_id);

create table public.payments (
  id                       uuid primary key default gen_random_uuid(),
  order_id                 uuid not null references public.orders(id) on delete cascade,
  provider                 text not null default 'paymob',
  amount                   numeric(10,2) not null,
  currency                 text not null default 'EGP',
  status                   text not null default 'pending' check (status in ('pending','paid','failed','refunded','cancelled')),
  environment              text check (environment in ('test','live')),
  provider_intention_id    text,
  provider_order_id        text,
  provider_transaction_id  text unique,
  failure_reason           text,
  raw                      jsonb,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);

create table public.payment_events (
  id              uuid primary key default gen_random_uuid(),
  provider        text not null default 'paymob',
  event_key       text not null unique,          -- idempotency key
  source          text not null check (source in ('webhook','redirect','reconcile')),
  order_id        uuid references public.orders(id) on delete set null,
  payment_id      uuid references public.payments(id) on delete set null,
  transaction_id  text,
  success         boolean,
  pending         boolean,
  amount_cents    bigint,
  outcome         text,
  payload         jsonb,
  created_at      timestamptz not null default now()
);
create index payment_events_order_idx on public.payment_events (order_id);
create index payment_events_payment_idx on public.payment_events (payment_id);

create table public.order_status_history (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  field       text not null check (field in ('status','payment_status')),
  old_value   text,
  new_value   text not null,
  changed_by  uuid references auth.users(id) on delete set null,
  note        text,
  created_at  timestamptz not null default now()
);
create index order_status_history_order_idx on public.order_status_history (order_id, created_at);
create index order_status_history_user_idx on public.order_status_history (changed_by);

-- ---------- content ----------
create table public.reviews (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid references public.products(id) on delete cascade,
  customer_name  text not null check (char_length(customer_name) between 2 and 60),
  rating         int not null check (rating between 1 and 5),
  body           text not null check (char_length(body) between 5 and 1200),
  photo_url      text,
  status         text not null default 'pending' check (status in ('pending','approved','rejected')),
  show_on_home   boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index reviews_product_idx on public.reviews (product_id, status);

create table public.homepage_sections (
  key          text primary key,
  title_en     text,
  title_ar     text,
  subtitle_en  text,
  subtitle_ar  text,
  content      jsonb not null default '{}',
  is_visible   boolean not null default true,
  sort_order   int not null default 0,
  updated_at   timestamptz not null default now()
);

create table public.banners (
  id             uuid primary key default gen_random_uuid(),
  placement      text not null default 'promo' check (placement in ('promo','shop')),
  title_en       text,
  title_ar       text,
  subtitle_en    text,
  subtitle_ar    text,
  cta_en         text,
  cta_ar         text,
  link           text,
  image_desktop  text,
  image_mobile   text,
  bg_color       text default '#DB2429',
  text_color     text default '#FFF9F1',
  is_active      boolean not null default true,
  sort_order     int not null default 0,
  starts_at      timestamptz,
  ends_at        timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.website_settings (
  key         text primary key,
  value       jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);

create table public.social_links (
  id          uuid primary key default gen_random_uuid(),
  platform    text not null unique,
  label       text,
  url         text not null,
  is_enabled  boolean not null default true,
  sort_order  int not null default 0,
  updated_at  timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       extensions.citext not null unique,
  lang        text default 'ar',
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table public.content_pages (
  slug                 text primary key,
  title_en             text not null,
  title_ar             text not null,
  body_en              text not null default '',
  body_ar              text not null default '',
  meta_description_en  text,
  meta_description_ar  text,
  updated_at           timestamptz not null default now()
);

create table public.faqs (
  id           uuid primary key default gen_random_uuid(),
  question_en  text not null,
  question_ar  text not null,
  answer_en    text not null,
  answer_ar    text not null,
  is_visible   boolean not null default true,
  sort_order   int not null default 0,
  updated_at   timestamptz not null default now()
);

create table public.instagram_posts (
  id          uuid primary key default gen_random_uuid(),
  image_url   text not null,
  link        text,
  caption     text,
  is_visible  boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create table public.rate_limits (
  key           text not null,
  window_start  timestamptz not null,
  hits          int not null default 0,
  primary key (key, window_start)
);

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['admin_profiles','categories','products','product_variants','promotions','coupons',
    'customers','shipping_governorates','shipping_areas','shipping_settings','orders','payments','reviews',
    'homepage_sections','banners','website_settings','social_links','content_pages','faqs']
  loop
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
