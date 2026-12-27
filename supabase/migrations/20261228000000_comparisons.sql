create table public.comparisons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  content jsonb,
  image text,
  image_alt text,
  meta_title text,
  meta_description text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.comparison_categories (
  comparison_id uuid not null references public.comparisons(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (comparison_id, category_id)
);
create index comparison_categories_category_id_idx on public.comparison_categories(category_id);

create table public.comparison_products (
  comparison_id uuid not null references public.comparisons(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  primary key (comparison_id, product_id)
);
create index comparison_products_product_id_idx on public.comparison_products(product_id);

create trigger comparisons_set_updated_at before update on public.comparisons
for each row execute function public.set_updated_at();

alter table public.comparisons enable row level security;
alter table public.comparison_categories enable row level security;
alter table public.comparison_products enable row level security;
revoke all on public.comparisons, public.comparison_categories, public.comparison_products from public, anon, authenticated;
grant select on public.comparisons, public.comparison_categories, public.comparison_products to anon;
grant select, insert, update, delete on public.comparisons, public.comparison_categories, public.comparison_products to authenticated;

create policy comparisons_public_read on public.comparisons
for select to anon, authenticated using (status = 'published');
create policy comparison_categories_public_read on public.comparison_categories
for select to anon, authenticated using (
  exists (select 1 from public.comparisons where id = comparison_id and status = 'published')
  and exists (select 1 from public.categories where id = category_id and active)
);
create policy comparison_products_public_read on public.comparison_products
for select to anon, authenticated using (
  exists (select 1 from public.comparisons where id = comparison_id and status = 'published')
  and exists (
    select 1 from public.products p join public.categories c on c.id = p.category_id
    where p.id = product_id and p.status = 'published' and c.active
  )
);

create policy comparisons_admin on public.comparisons
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy comparison_categories_admin on public.comparison_categories
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));
create policy comparison_products_admin on public.comparison_products
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Save the draft and its relations atomically, rejecting edits from stale tabs.
create function public.save_comparison_draft(
  p_id uuid, p_expected_updated_at timestamptz, p_values jsonb, p_categories uuid[], p_products uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_categories), 0) > 100 or coalesce(cardinality(p_products), 0) > 8 then
    raise exception 'Too many relations' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.comparisons (title, slug, description, content, image, image_alt, meta_title, meta_description)
    values (p_values->>'title', p_values->>'slug', p_values->>'description',
      nullif(p_values->'content', 'null'::jsonb), p_values->>'image', p_values->>'image_alt',
      p_values->>'meta_title', p_values->>'meta_description')
    returning id into saved_id;
  else
    update public.comparisons
    set title = p_values->>'title', slug = p_values->>'slug', description = p_values->>'description',
      content = nullif(p_values->'content', 'null'::jsonb), image = p_values->>'image',
      image_alt = p_values->>'image_alt', meta_title = p_values->>'meta_title',
      meta_description = p_values->>'meta_description'
    where id = p_id and status = 'draft' and updated_at = p_expected_updated_at
    returning id into saved_id;
    if saved_id is null then
      raise exception 'Comparison changed or is no longer a draft' using errcode = 'P0001';
    end if;
  end if;

  delete from public.comparison_categories where comparison_id = saved_id;
  insert into public.comparison_categories (comparison_id, category_id)
  select saved_id, category_id from unnest(coalesce(p_categories, '{}'::uuid[])) as category_id;
  delete from public.comparison_products where comparison_id = saved_id;
  insert into public.comparison_products (comparison_id, product_id)
  select saved_id, product_id from unnest(coalesce(p_products, '{}'::uuid[])) as product_id;
  return saved_id;
end;
$$;
revoke all on function public.save_comparison_draft(uuid, timestamptz, jsonb, uuid[], uuid[]) from public, anon;
grant execute on function public.save_comparison_draft(uuid, timestamptz, jsonb, uuid[], uuid[]) to authenticated;
