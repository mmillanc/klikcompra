-- The first administrator must be inserted separately by a privileged operator.
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index admin_users_single_account on public.admin_users ((true));

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  image text,
  active boolean not null default true,
  sort_order integer not null default 0,
  topics text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  slug text not null unique,
  title text not null,
  description text not null default '',
  image text,
  image_alt text,
  format text not null default '',
  overview text,
  content jsonb,
  highlights text[] not null default '{}',
  benefits text[] not null default '{}',
  audience text,
  access_details text,
  producer text,
  price_label text,
  price_amount numeric(12, 2) check (price_amount >= 0),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  price_verified_on date,
  payment_details text,
  conditions text,
  affiliate_url text,
  sales_platform text,
  evaluation jsonb,
  meta_title text,
  meta_description text,
  social_image text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Internal review notes must never be readable through the public products API.
create table public.product_editorial_reviews (
  product_id uuid primary key references public.products(id) on delete cascade,
  review_notes text,
  reviewed_at timestamptz
);

create table public.guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  content jsonb,
  meta_title text,
  meta_description text,
  social_image text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.product_guides (
  product_id uuid not null references public.products(id) on delete cascade,
  guide_id uuid not null references public.guides(id) on delete cascade,
  primary key (product_id, guide_id)
);
create index product_guides_guide_id_idx on public.product_guides (guide_id);

-- No public insert policy: click tracking is not enabled by this migration.
create table public.affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  clicked_at timestamptz not null default now(),
  source text
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
create trigger guides_set_updated_at before update on public.guides
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_editorial_reviews enable row level security;
alter table public.guides enable row level security;
alter table public.product_guides enable row level security;
alter table public.affiliate_clicks enable row level security;

revoke all on public.admin_users, public.categories, public.products, public.product_editorial_reviews,
  public.guides, public.product_guides, public.affiliate_clicks from public, anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.categories, public.products, public.guides, public.product_guides to anon;
grant select, insert, update, delete on public.categories, public.products, public.product_editorial_reviews,
  public.guides, public.product_guides, public.affiliate_clicks to authenticated;

create policy admin_users_read_self on public.admin_users
for select to authenticated using (user_id = (select auth.uid()));

create policy categories_public_read on public.categories
for select to anon, authenticated using (active);
create policy products_public_read on public.products
for select to anon, authenticated using (status = 'published');
create policy guides_public_read on public.guides
for select to anon, authenticated using (status = 'published');
create policy product_guides_public_read on public.product_guides
for select to anon, authenticated using (
  exists (select 1 from public.products where id = product_id and status = 'published')
  and exists (select 1 from public.guides where id = guide_id and status = 'published')
);

create policy categories_admin on public.categories
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy products_admin on public.products
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy product_editorial_reviews_admin on public.product_editorial_reviews
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy guides_admin on public.guides
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy product_guides_admin on public.product_guides
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy affiliate_clicks_admin on public.affiliate_clicks
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Published images use public URLs. Do not upload private or confidential files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images', 'catalog-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy catalog_images_admin_select on storage.objects
for select to authenticated using (
  bucket_id = 'catalog-images' and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);
create policy catalog_images_admin_insert on storage.objects
for insert to authenticated with check (
  bucket_id = 'catalog-images' and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);
create policy catalog_images_admin_update on storage.objects
for update to authenticated
using (bucket_id = 'catalog-images' and exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (bucket_id = 'catalog-images' and exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy catalog_images_admin_delete on storage.objects
for delete to authenticated using (
  bucket_id = 'catalog-images' and exists (select 1 from public.admin_users where user_id = (select auth.uid()))
);
