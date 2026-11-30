-- Kan'bulo Fehun — initial schema, RLS and storage buckets.

create extension if not exists "pgcrypto";

-- Roles ----------------------------------------------------------------------
do $$ begin
  create type public.admin_role as enum ('owner', 'manager', 'staff');
exception when duplicate_object then null;
end $$;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.admin_role not null default 'staff',
  created_at timestamptz not null default now()
);

create or replace function public.is_admin(min_role public.admin_role default 'staff')
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
      and case min_role
        when 'staff' then true
        when 'manager' then role in ('manager', 'owner')
        when 'owner' then role = 'owner'
      end
  );
$$;

-- Catalogue ------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  division text not null check (division in ('school', 'corporate', 'hospitality')),
  sort_order int not null default 0
);

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  name_dv text,
  island text,
  colours text,
  logo_path text,
  is_active boolean not null default true
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  name_dv text,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  base_price numeric(10,2) not null check (base_price >= 0),
  image_paths text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  colour text not null,
  price numeric(10,2),
  stock int not null default 0 check (stock >= 0),
  unique (product_id, size, colour)
);

create table if not exists public.school_products (
  school_id uuid references public.schools(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  primary key (school_id, product_id)
);

-- Orders (retail) ------------------------------------------------------------
do $$ begin
  create type public.order_status as enum ('pending_payment', 'payment_submitted', 'verified', 'ready', 'completed', 'cancelled');
exception when duplicate_object then null;
end $$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  customer_name text not null,
  phone text not null,
  email text,
  fulfilment text not null check (fulfilment in ('pickup', 'delivery')),
  total numeric(10,2) not null,
  status public.order_status not null default 'pending_payment',
  payment_method text not null default 'bank_transfer', -- future: 'bml_gateway'
  payment_slip_path text,
  payment_gateway_ref text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size text not null,
  colour text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity between 1 and 20)
);

-- Quotes (corporate) ---------------------------------------------------------
do $$ begin
  create type public.quote_status as enum ('new', 'in_review', 'quoted', 'won', 'closed');
exception when duplicate_object then null;
end $$;

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  organisation text not null,
  contact_name text not null,
  phone text not null,
  email text,
  category text not null,
  quantity int not null check (quantity > 0),
  delivery_date date,
  specifications text,
  attachment_paths text[] not null default '{}',
  status public.quote_status not null default 'new',
  created_at timestamptz not null default now()
);

-- Content --------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  summary text,
  body text,
  photo_paths text[] not null default '{}',
  is_published boolean not null default false,
  completed_on date
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  island text not null,
  address text,
  phone text,
  hours text,
  lat double precision,
  lng double precision,
  sort_order int not null default 0
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  excerpt text,
  body text,
  cover_path text,
  locale text not null default 'en' check (locale in ('en', 'dv')),
  published_at timestamptz
);

create table if not exists public.site_content (
  key text not null,
  locale text not null default 'en' check (locale in ('en', 'dv')),
  value jsonb not null,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (key, locale)
);

-- API role grants ------------------------------------------------------------
-- PostgreSQL privileges allow the API roles to reach these tables; RLS below
-- still decides which rows each request is allowed to read or change.
grant usage on schema public to anon, authenticated, service_role;
grant usage on type public.admin_role, public.order_status, public.quote_status to authenticated, service_role;
grant execute on function public.is_admin(public.admin_role) to authenticated, service_role;

grant select on table
  public.categories,
  public.schools,
  public.products,
  public.product_variants,
  public.school_products,
  public.projects,
  public.locations,
  public.posts,
  public.site_content
to anon, authenticated;

grant select, insert, update, delete on table
  public.admin_users,
  public.categories,
  public.schools,
  public.products,
  public.product_variants,
  public.school_products,
  public.orders,
  public.order_items,
  public.quote_requests,
  public.projects,
  public.locations,
  public.posts,
  public.site_content
to authenticated, service_role;

-- RLS ------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.schools enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.school_products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.quote_requests enable row level security;
alter table public.projects enable row level security;
alter table public.locations enable row level security;
alter table public.posts enable row level security;
alter table public.site_content enable row level security;

-- Public read for published catalogue/content
drop policy if exists "public read categories" on public.categories;
drop policy if exists "public read schools" on public.schools;
drop policy if exists "public read products" on public.products;
drop policy if exists "public read variants" on public.product_variants;
drop policy if exists "public read school_products" on public.school_products;
drop policy if exists "public read projects" on public.projects;
drop policy if exists "public read locations" on public.locations;
drop policy if exists "public read posts" on public.posts;
drop policy if exists "public read site_content" on public.site_content;
create policy "public read categories" on public.categories for select using (true);
create policy "public read schools" on public.schools for select using (is_active);
create policy "public read products" on public.products for select using (is_active);
create policy "public read variants" on public.product_variants for select using (true);
create policy "public read school_products" on public.school_products for select using (true);
create policy "public read projects" on public.projects for select using (is_published);
create policy "public read locations" on public.locations for select using (true);
create policy "public read posts" on public.posts for select using (published_at is not null and published_at <= now());
create policy "public read site_content" on public.site_content for select using (is_visible);

-- Orders and quotes are inserted server-side with the service role (validated prices).
-- No anon insert/select policies: customers cannot read other people's data.

-- Admin access
drop policy if exists "admins manage categories" on public.categories;
drop policy if exists "admins manage schools" on public.schools;
drop policy if exists "admins manage products" on public.products;
drop policy if exists "admins manage variants" on public.product_variants;
drop policy if exists "admins manage school_products" on public.school_products;
drop policy if exists "admins manage orders" on public.orders;
drop policy if exists "admins manage order_items" on public.order_items;
drop policy if exists "admins manage quotes" on public.quote_requests;
drop policy if exists "admins manage projects" on public.projects;
drop policy if exists "admins manage locations" on public.locations;
drop policy if exists "admins manage posts" on public.posts;
drop policy if exists "admins manage site_content" on public.site_content;
drop policy if exists "admins read admin_users" on public.admin_users;
drop policy if exists "owners manage admin_users" on public.admin_users;
create policy "admins manage categories" on public.categories for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage schools" on public.schools for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage products" on public.products for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage variants" on public.product_variants for all using (public.is_admin('staff')) with check (public.is_admin('staff'));
create policy "admins manage school_products" on public.school_products for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage orders" on public.orders for all using (public.is_admin('staff')) with check (public.is_admin('staff'));
create policy "admins manage order_items" on public.order_items for all using (public.is_admin('staff')) with check (public.is_admin('staff'));
create policy "admins manage quotes" on public.quote_requests for all using (public.is_admin('staff')) with check (public.is_admin('staff'));
create policy "admins manage projects" on public.projects for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage locations" on public.locations for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage posts" on public.posts for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins manage site_content" on public.site_content for all using (public.is_admin('manager')) with check (public.is_admin('manager'));
create policy "admins read admin_users" on public.admin_users for select using (public.is_admin('staff'));
create policy "owners manage admin_users" on public.admin_users for all using (public.is_admin('owner')) with check (public.is_admin('owner'));

-- Storage --------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('product-images', 'product-images', true),
  ('project-photos', 'project-photos', true),
  ('site-media', 'site-media', true),
  ('payment-slips', 'payment-slips', false),
  ('quote-attachments', 'quote-attachments', false)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
drop policy if exists "admins manage media" on storage.objects;
drop policy if exists "admins read private uploads" on storage.objects;
create policy "public read media" on storage.objects for select
  using (bucket_id in ('product-images', 'project-photos', 'site-media'));
create policy "admins manage media" on storage.objects for all
  using (bucket_id in ('product-images', 'project-photos', 'site-media') and public.is_admin('manager'))
  with check (bucket_id in ('product-images', 'project-photos', 'site-media') and public.is_admin('manager'));
create policy "admins read private uploads" on storage.objects for select
  using (bucket_id in ('payment-slips', 'quote-attachments') and public.is_admin('staff'));
