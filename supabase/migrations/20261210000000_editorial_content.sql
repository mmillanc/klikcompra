alter table public.categories
  add column image_alt text,
  add column intro jsonb,
  add column meta_title text,
  add column meta_description text;

alter table public.guides
  add column image text,
  add column image_alt text;

create table public.guide_categories (
  guide_id uuid not null references public.guides(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (guide_id, category_id)
);
create index guide_categories_category_id_idx on public.guide_categories(category_id);
alter table public.guide_categories enable row level security;
revoke all on public.guide_categories from public, anon, authenticated;
grant select on public.guide_categories to anon;
grant select, insert, update, delete on public.guide_categories to authenticated;

create policy guide_categories_public_read on public.guide_categories
for select to anon, authenticated using (
  exists (select 1 from public.guides where id = guide_id and status = 'published')
  and exists (select 1 from public.categories where id = category_id and active)
);

create policy guide_categories_admin on public.guide_categories
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- Save the draft and both sets of relationships in one transaction.
create function public.save_guide_draft(p_id uuid, p_values jsonb, p_categories uuid[], p_products uuid[])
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

  if p_id is null then
    insert into public.guides (title, slug, description, content, image, image_alt, meta_title, meta_description, status)
    values (p_values->>'title', p_values->>'slug', p_values->>'description',
      nullif(p_values->'content', 'null'::jsonb), p_values->>'image', p_values->>'image_alt',
      p_values->>'meta_title', p_values->>'meta_description', 'draft')
    returning id into saved_id;
  else
    update public.guides
    set title = p_values->>'title', slug = p_values->>'slug', description = p_values->>'description',
      content = nullif(p_values->'content', 'null'::jsonb), image = p_values->>'image',
      image_alt = p_values->>'image_alt', meta_title = p_values->>'meta_title',
      meta_description = p_values->>'meta_description'
    where id = p_id and status = 'draft'
    returning id into saved_id;
    if saved_id is null then
      raise exception 'Guide is no longer a draft' using errcode = 'P0001';
    end if;
  end if;

  delete from public.guide_categories where guide_id = saved_id;
  insert into public.guide_categories (guide_id, category_id)
  select saved_id, category_id from unnest(coalesce(p_categories, '{}'::uuid[])) as category_id;
  delete from public.product_guides where guide_id = saved_id;
  insert into public.product_guides (guide_id, product_id)
  select saved_id, product_id from unnest(coalesce(p_products, '{}'::uuid[])) as product_id;
  return saved_id;
end;
$$;
revoke all on function public.save_guide_draft(uuid, jsonb, uuid[], uuid[]) from public, anon;
grant execute on function public.save_guide_draft(uuid, jsonb, uuid[], uuid[]) to authenticated;
