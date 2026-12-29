-- ============================================================================
--  AMA — store schema (Supabase / Postgres)
--
--  HOW TO RUN
--    Supabase dashboard -> SQL Editor -> New query -> paste all of this -> Run.
--
--  SAFE TO RUN AGAIN
--    Running it a second time changes nothing and deletes nothing: pieces,
--    sold pieces, orders and photos all stay where they are. Nothing here
--    ever drops a table or a column.
--
--  WHAT IT HOLDS
--    products      one row per piece: price, cost, condition, measurements,
--                  where it came from, and whether it is available/sold
--    size_charts   height + weight -> size, per garment type
--    orders        what a buyer sent from the site
--    views         profit per piece, profit in total, profit per order line
--    storage       the product-images bucket for photos
-- ============================================================================

create extension if not exists "pgcrypto";


-- ----------------------------------------------------------------------------
--  1. Who may write
--     Only the emails in public.admins can add, edit or delete anything.
--     Everyone else — the site, a buyer, a stranger with the anon key — can
--     read published pieces and place an order. Nothing else.
-- ----------------------------------------------------------------------------
create table if not exists public.admins (
  email      text primary key,
  created_at timestamptz not null default now()
);

--  >>> EDIT THIS LINE: put the email you log in to Supabase with. <<<
insert into public.admins (email) values ('you@example.com')
on conflict (email) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;


-- ----------------------------------------------------------------------------
--  2. The two fixed lists
--     source_type : where the piece came from (one column, not one table
--                   per type — a piece is always exactly one of these)
--     status      : available / reserved / sold
--                   sold pieces stay in the table for ever; they are never
--                   deleted, they just stop being orderable
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.source_type as enum
    ('shop', 'consignment', 'bale', 'stock', 'wekala', 'krimi', 'manufacturing');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.product_status as enum ('available', 'reserved', 'sold');
exception when duplicate_object then null; end $$;


-- ----------------------------------------------------------------------------
--  3. Products — one row per piece
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  slug           text,
  name           text not null,
  short_name     text,
  brand          text,
  category       text not null default 'clothes',
  garment_type   text,                          -- coat / jacket / shirt / knit / tee / trousers / other

  -- where it came from
  source_type    public.source_type not null default 'shop',
  source_name    text,                          -- the shop, the bale, the workshop

  -- what state it is in
  status         public.product_status not null default 'available',
  condition      text,                          -- new_with_tags / new / excellent / good / fair
  condition_note text,                          -- the honest sentence: "small mark at the left cuff"

  -- money: profit = price - cost_price - shipping_cost
  price          numeric(10,2),
  cost_price     numeric(10,2),
  shipping_cost  numeric(10,2) not null default 0,
  currency       text not null default 'EGP',

  -- the piece itself, measured with a tape, in centimetres
  size_label     text,                          -- what the label says: M, 48, L (fits M)
  sizes          text[] not null default '{}',  -- kept for older rows
  chest_cm       numeric(5,1),
  length_cm      numeric(5,1),
  shoulder_cm    numeric(5,1),
  sleeve_cm      numeric(5,1),
  waist_cm       numeric(5,1),
  inseam_cm      numeric(5,1),

  -- description
  colour         text,
  colour_hex     text,
  fabric         text,
  fit            text,
  care           text,
  description    text,

  images         text[] not null default '{}',  -- front, back, side, styling
  stock          integer not null default 1,
  published      boolean not null default false,
  position       integer not null default 999,
  sold_at        timestamptz,

  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Bring an older products table (from an earlier schema) up to date.
alter table public.products add column if not exists brand          text;
alter table public.products add column if not exists garment_type   text;
alter table public.products add column if not exists source_type    public.source_type not null default 'shop';
alter table public.products add column if not exists source_name    text;
alter table public.products add column if not exists status         public.product_status not null default 'available';
alter table public.products add column if not exists condition      text;
alter table public.products add column if not exists condition_note text;
alter table public.products add column if not exists cost_price     numeric(10,2);
alter table public.products add column if not exists shipping_cost  numeric(10,2) not null default 0;
alter table public.products add column if not exists size_label     text;
alter table public.products add column if not exists chest_cm       numeric(5,1);
alter table public.products add column if not exists length_cm      numeric(5,1);
alter table public.products add column if not exists shoulder_cm    numeric(5,1);
alter table public.products add column if not exists sleeve_cm      numeric(5,1);
alter table public.products add column if not exists waist_cm       numeric(5,1);
alter table public.products add column if not exists inseam_cm      numeric(5,1);
alter table public.products add column if not exists sold_at        timestamptz;

create unique index if not exists products_slug_key on public.products (slug);
create index if not exists products_position_idx on public.products (position, created_at);
create index if not exists products_status_idx   on public.products (status);
create index if not exists products_type_idx     on public.products (source_type);

-- Measurements and money must be sane. Added only if missing, so re-running
-- does not error.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_price_check') then
    alter table public.products add constraint products_price_check
      check (price is null or price >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_cost_check') then
    alter table public.products add constraint products_cost_check
      check (cost_price is null or cost_price >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_ship_check') then
    alter table public.products add constraint products_ship_check
      check (shipping_cost >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_measure_check') then
    alter table public.products add constraint products_measure_check
      check (
        (chest_cm    is null or chest_cm    > 0) and
        (length_cm   is null or length_cm   > 0) and
        (shoulder_cm is null or shoulder_cm > 0) and
        (sleeve_cm   is null or sleeve_cm   > 0) and
        (waist_cm    is null or waist_cm    > 0) and
        (inseam_cm   is null or inseam_cm   > 0)
      );
  end if;
end $$;


-- ----------------------------------------------------------------------------
--  4. Size charts — height and weight in, a size out, per garment type
-- ----------------------------------------------------------------------------
create table if not exists public.size_charts (
  id             uuid primary key default gen_random_uuid(),
  garment_type   text not null,
  size_label     text not null,
  min_height_cm  integer,
  max_height_cm  integer,
  min_weight_kg  integer,
  max_weight_kg  integer,
  chest_min_cm   numeric(5,1),
  chest_max_cm   numeric(5,1),
  waist_min_cm   numeric(5,1),
  waist_max_cm   numeric(5,1),
  note           text,
  created_at     timestamptz not null default now()
);

create unique index if not exists size_charts_key on public.size_charts (garment_type, size_label);

-- STARTING VALUES ONLY — these are a normal men's chart, not your pieces.
-- Measure your own garments and edit these rows in Table Editor.
insert into public.size_charts
  (garment_type, size_label, min_height_cm, max_height_cm, min_weight_kg, max_weight_kg, chest_min_cm, chest_max_cm)
values
  ('coat',     'S',  160, 170, 55,  68,  94, 100),
  ('coat',     'M',  168, 177, 66,  78,  99, 105),
  ('coat',     'L',  175, 184, 76,  90, 104, 110),
  ('coat',     'XL', 182, 195, 88, 105, 109, 118),
  ('jacket',   'S',  160, 170, 55,  68,  94, 100),
  ('jacket',   'M',  168, 177, 66,  78,  99, 105),
  ('jacket',   'L',  175, 184, 76,  90, 104, 110),
  ('jacket',   'XL', 182, 195, 88, 105, 109, 118),
  ('shirt',    'S',  160, 170, 55,  68,  92,  98),
  ('shirt',    'M',  168, 177, 66,  78,  97, 103),
  ('shirt',    'L',  175, 184, 76,  90, 102, 108),
  ('shirt',    'XL', 182, 195, 88, 105, 107, 116),
  ('knit',     'S',  160, 170, 55,  68,  92,  99),
  ('knit',     'M',  168, 177, 66,  78,  98, 104),
  ('knit',     'L',  175, 184, 76,  90, 103, 110),
  ('knit',     'XL', 182, 195, 88, 105, 108, 117),
  ('tee',      'S',  160, 170, 55,  68,  92,  98),
  ('tee',      'M',  168, 177, 66,  78,  97, 103),
  ('tee',      'L',  175, 184, 76,  90, 102, 108),
  ('tee',      'XL', 182, 195, 88, 105, 107, 116),
  ('trousers', 'S',  160, 170, 55,  68,  null, null),
  ('trousers', 'M',  168, 177, 66,  78,  null, null),
  ('trousers', 'L',  175, 184, 76,  90,  null, null),
  ('trousers', 'XL', 182, 195, 88, 105,  null, null)
on conflict do nothing;

-- Waist ranges for trousers (kept separate so the insert above stays short).
update public.size_charts set waist_min_cm = 74, waist_max_cm = 80
  where garment_type = 'trousers' and size_label = 'S' and waist_min_cm is null;
update public.size_charts set waist_min_cm = 79, waist_max_cm = 86
  where garment_type = 'trousers' and size_label = 'M' and waist_min_cm is null;
update public.size_charts set waist_min_cm = 85, waist_max_cm = 94
  where garment_type = 'trousers' and size_label = 'L' and waist_min_cm is null;
update public.size_charts set waist_min_cm = 93, waist_max_cm = 104
  where garment_type = 'trousers' and size_label = 'XL' and waist_min_cm is null;

-- Same recommendation as the site does, for the dashboard or a query:
--   select public.recommend_size('coat', 178, 80);
create or replace function public.recommend_size(
  p_garment text,
  p_height  integer,
  p_weight  integer
)
returns text
language sql
stable
as $$
  select sc.size_label
  from public.size_charts sc
  where sc.garment_type = p_garment
  order by
    (case when p_height between coalesce(sc.min_height_cm, 0) and coalesce(sc.max_height_cm, 999) then 0 else 1 end) +
    (case when p_weight between coalesce(sc.min_weight_kg, 0) and coalesce(sc.max_weight_kg, 999) then 0 else 1 end),
    abs(coalesce((sc.min_height_cm + sc.max_height_cm) / 2.0, p_height) - p_height) +
    abs(coalesce((sc.min_weight_kg + sc.max_weight_kg) / 2.0, p_weight) - p_weight) * 1.5
  limit 1;
$$;

grant execute on function public.recommend_size(text, integer, integer) to anon, authenticated;


-- ----------------------------------------------------------------------------
--  5. Orders
-- ----------------------------------------------------------------------------
create sequence if not exists public.order_ref_seq;

create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  reference     text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  customer_name text not null,
  phone         text not null,
  city          text,
  address       text,
  notes         text,
  items         jsonb not null default '[]'::jsonb,
  subtotal      numeric(10,2) not null default 0,
  shipping      numeric(10,2) not null default 0,
  total         numeric(10,2) not null default 0,
  currency      text not null default 'EGP',
  status        text not null default 'new',
  source        text
);

alter table public.orders add column if not exists reference text;
alter table public.orders add column if not exists subtotal  numeric(10,2) not null default 0;
alter table public.orders add column if not exists shipping  numeric(10,2) not null default 0;
alter table public.orders add column if not exists updated_at timestamptz not null default now();

create unique index if not exists orders_reference_key on public.orders (reference);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_status_idx  on public.orders (status);

alter table public.orders alter column reference
  set default ('AMA-' || lpad(nextval('public.order_ref_seq')::text, 4, '0'));

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'orders_status_check') then
    alter table public.orders add constraint orders_status_check
      check (status in ('new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'));
  end if;
end $$;

-- Totals are worked out here, not trusted from the browser: each line is
-- priced from the products table when the piece still exists, and the
-- submitted price is only a fallback.
create or replace function public.set_order_totals()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  s numeric := 0;
begin
  select coalesce(sum(
           coalesce(p.price, nullif(it ->> 'price', '')::numeric, 0) *
           greatest(coalesce(nullif(it ->> 'qty', '')::integer, 1), 1)
         ), 0)
    into s
  from jsonb_array_elements(coalesce(new.items, '[]'::jsonb)) as it
  left join public.products p
    on p.id = case
                when (it ->> 'product_id') ~ '^[0-9a-fA-F-]{36}$'
                then (it ->> 'product_id')::uuid
              end;

  new.subtotal := round(s, 2);
  new.total    := round(s + coalesce(new.shipping, 0), 2);
  if new.reference is null then
    new.reference := 'AMA-' || lpad(nextval('public.order_ref_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists orders_set_totals on public.orders;
create trigger orders_set_totals
before insert on public.orders
for each row execute function public.set_order_totals();

-- One call the site makes when a buyer sends an order. It returns the
-- reference and the total and nothing else — the buyer never sees other
-- people's orders.
create or replace function public.place_order(
  p_name     text,
  p_phone    text,
  p_address  text default null,
  p_city     text default null,
  p_notes    text default null,
  p_items    jsonb default '[]'::jsonb,
  p_shipping numeric default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders;
begin
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = '' then
    raise exception 'name and phone are required';
  end if;

  insert into public.orders
    (customer_name, phone, address, city, notes, items, shipping, currency, status, source)
  values
    (trim(p_name), trim(p_phone), p_address, p_city, p_notes,
     coalesce(p_items, '[]'::jsonb), coalesce(p_shipping, 0), 'EGP', 'new', 'site')
  returning * into o;

  return jsonb_build_object('reference', o.reference, 'total', o.total, 'currency', o.currency);
end;
$$;

grant execute on function public.place_order(text, text, text, text, text, jsonb, numeric)
  to anon, authenticated;


-- ----------------------------------------------------------------------------
--  6. What the site reads, and the profit numbers
-- ----------------------------------------------------------------------------
-- The public view: published pieces only, and never cost_price. What a piece
-- cost him is nobody else's business, so the site reads this view and the
-- anon key cannot read the products table at all (see section 7).
drop view if exists public.products_public;
create view public.products_public as
select
  id, slug, name, short_name, brand, category, garment_type,
  source_type, source_name, status, condition, condition_note,
  price, currency, size_label, sizes,
  chest_cm, length_cm, shoulder_cm, sleeve_cm, waist_cm, inseam_cm,
  colour, colour_hex, fabric, fit, care, description,
  images, stock, position, sold_at, created_at
from public.products
where published = true;

-- Profit on one piece: price - cost - shipping.
drop view if exists public.order_lines;
drop view if exists public.profit_summary;
drop view if exists public.product_profit;

create view public.product_profit as
select
  p.id,
  p.slug,
  p.name,
  p.status,
  p.source_type,
  p.condition,
  p.price,
  p.cost_price,
  p.shipping_cost,
  case
    when p.price is null then null
    else round(p.price - coalesce(p.cost_price, 0) - coalesce(p.shipping_cost, 0), 2)
  end as profit,
  case
    when p.price is null or p.cost_price is null or p.price = 0 then null
    else round((p.price - p.cost_price - coalesce(p.shipping_cost, 0)) / p.price * 100, 1)
  end as margin_pct,
  p.sold_at,
  p.created_at
from public.products p;

-- Profit in total. "sold" only: unsold pieces have not made money yet.
create view public.profit_summary as
select
  count(*) filter (where status = 'available')                        as available_count,
  count(*) filter (where status = 'reserved')                         as reserved_count,
  count(*) filter (where status = 'sold')                             as sold_count,
  count(*) filter (where status <> 'sold')                            as in_stock_count,
  coalesce(sum(cost_price) filter (where status <> 'sold'), 0)        as money_tied_in_stock,
  coalesce(sum(price) filter (where status = 'sold'), 0)              as revenue,
  coalesce(sum(cost_price) filter (where status = 'sold'), 0)         as cost_of_sold,
  coalesce(sum(shipping_cost) filter (where status = 'sold'), 0)      as shipping_on_sold,
  coalesce(sum(coalesce(price, 0) - coalesce(cost_price, 0) - coalesce(shipping_cost, 0))
           filter (where status = 'sold' and price is not null), 0)   as profit
from public.products;

-- Every line of every order, with what it actually made.
create view public.order_lines as
select
  o.id            as order_id,
  o.reference,
  o.created_at,
  o.status        as order_status,
  o.customer_name,
  o.phone,
  it ->> 'slug'   as slug,
  coalesce(it ->> 'name', p.name)                 as name,
  it ->> 'size'   as size,
  greatest(coalesce(nullif(it ->> 'qty', '')::integer, 1), 1) as qty,
  coalesce(p.price, nullif(it ->> 'price', '')::numeric, 0)   as unit_price,
  coalesce(p.price, nullif(it ->> 'price', '')::numeric, 0)
    * greatest(coalesce(nullif(it ->> 'qty', '')::integer, 1), 1) as line_total,
  coalesce(p.cost_price, 0)
    * greatest(coalesce(nullif(it ->> 'qty', '')::integer, 1), 1) as line_cost,
  (coalesce(p.price, nullif(it ->> 'price', '')::numeric, 0) - coalesce(p.cost_price, 0))
    * greatest(coalesce(nullif(it ->> 'qty', '')::integer, 1), 1) as line_profit
from public.orders o
cross join lateral jsonb_array_elements(coalesce(o.items, '[]'::jsonb)) as it
left join public.products p
  on p.id = case
              when (it ->> 'product_id') ~ '^[0-9a-fA-F-]{36}$'
              then (it ->> 'product_id')::uuid
            end;


-- ----------------------------------------------------------------------------
--  7. Row level security
--     anon          read published pieces (through the view), read size
--                   charts, place an order. Nothing else.
--     authenticated full access only if the email is in public.admins.
-- ----------------------------------------------------------------------------
alter table public.products    enable row level security;
alter table public.size_charts enable row level security;
alter table public.orders      enable row level security;
alter table public.admins      enable row level security;

-- products: the site reads products_public, never the table
revoke all on public.products from anon;
grant  select on public.products to authenticated;

-- orders: anyone may add one, only the admin may read or change them
revoke all on public.orders from anon;
grant  insert on public.orders to anon;
grant  select, insert, update, delete on public.orders to authenticated;

-- admins: nobody anonymous, admins only
revoke all on public.admins from anon;
grant  select on public.admins to authenticated;

-- size charts: readable by everyone, written by the admin
revoke all on public.size_charts from anon;
grant  select on public.size_charts to anon, authenticated;
grant  insert, update, delete on public.size_charts to authenticated;

grant usage on sequence public.order_ref_seq to anon, authenticated;

-- the public view is the only thing anon can read from products
grant select on public.products_public to anon, authenticated;

-- the money views: admin only. security_invoker makes them obey the same
-- policies as the tables underneath.
revoke all on public.product_profit from anon;
revoke all on public.profit_summary from anon;
revoke all on public.order_lines  from anon;
alter view public.product_profit  set (security_invoker = true);
alter view public.profit_summary  set (security_invoker = true);
alter view public.order_lines     set (security_invoker = true);
grant select on public.product_profit, public.profit_summary, public.order_lines
  to authenticated;

drop policy if exists "public reads published products" on public.products;
drop policy if exists "admin reads all products"        on public.products;
drop policy if exists "admin inserts products"          on public.products;
drop policy if exists "admin updates products"          on public.products;
drop policy if exists "admin deletes products"          on public.products;
drop policy if exists "admin all products"              on public.products;
create policy "admin all products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "everyone reads size charts" on public.size_charts;
create policy "everyone reads size charts"
  on public.size_charts for select
  to anon, authenticated
  using (true);

drop policy if exists "admin writes size charts" on public.size_charts;
create policy "admin writes size charts"
  on public.size_charts for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "anyone places an order" on public.orders;
create policy "anyone places an order"
  on public.orders for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "admin reads orders" on public.orders;
create policy "admin reads orders"
  on public.orders for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admin updates orders" on public.orders;
create policy "admin updates orders"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin deletes orders" on public.orders;
create policy "admin deletes orders"
  on public.orders for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "admin reads admins" on public.admins;
create policy "admin reads admins"
  on public.admins for select
  to authenticated
  using (public.is_admin());


-- ----------------------------------------------------------------------------
--  8. Photo storage
--     One public bucket: anyone can look at a photo, only the admin can
--     upload, replace or delete one.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "admin uploads product images" on storage.objects;
create policy "admin uploads product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin updates product images" on storage.objects;
create policy "admin updates product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admin deletes product images" on storage.objects;
create policy "admin deletes product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());


-- ----------------------------------------------------------------------------
--  9. Keep updated_at honest
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();


-- ----------------------------------------------------------------------------
--  10. Marking a piece sold, in one line
--      update public.products
--         set status = 'sold', sold_at = now(), published = true
--       where slug = 'peacoat';
--      (published stays true so the piece still shows, marked sold)
-- ----------------------------------------------------------------------------
