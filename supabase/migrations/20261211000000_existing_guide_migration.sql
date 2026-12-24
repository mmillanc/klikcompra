-- A published replacement remains withdrawn when its database guide is withdrawn.
create table public.legacy_guide_migrations (
  slug text primary key check (slug = 'como-elegir-un-curso-online'),
  guide_id uuid unique references public.guides(id) on delete set null,
  replaced_at timestamptz
);
alter table public.legacy_guide_migrations enable row level security;
revoke all on public.legacy_guide_migrations from public, anon, authenticated;
grant select (slug, replaced_at) on public.legacy_guide_migrations to anon;
grant select, insert, update on public.legacy_guide_migrations to authenticated;

create policy legacy_guide_public_read on public.legacy_guide_migrations
for select to anon, authenticated using (replaced_at is not null);
create policy legacy_guide_admin on public.legacy_guide_migrations
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create function public.import_existing_guide(p_guide jsonb, p_categories jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  legacy public.legacy_guide_migrations%rowtype;
  item jsonb;
  category_id uuid;
  saved_id uuid;
  guide_slug text := p_guide->>'slug';
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if guide_slug is distinct from 'como-elegir-un-curso-online'
    or jsonb_typeof(p_guide->'content') is distinct from 'object'
    or jsonb_typeof(p_categories) is distinct from 'array'
    or jsonb_array_length(p_categories) <> 4
    or (select count(distinct value->>'slug') from jsonb_array_elements(p_categories)
        where value->>'slug' in ('negocios', 'bienestar', 'creatividad', 'desarrollo-personal')) <> 4 then
    raise exception 'Invalid existing guide' using errcode = '22023';
  end if;

  insert into public.legacy_guide_migrations (slug) values (guide_slug)
    on conflict (slug) do nothing;
  select * into legacy from public.legacy_guide_migrations
    where slug = guide_slug for update;
  if legacy.guide_id is not null then
    return legacy.guide_id;
  end if;
  if legacy.replaced_at is not null then
    raise exception 'Previously migrated guide no longer exists' using errcode = 'P0001';
  end if;

  insert into public.guides (slug, title, description, content, status)
    values (guide_slug, p_guide->>'title', p_guide->>'description', p_guide->'content', 'draft')
    returning id into saved_id;
  update public.legacy_guide_migrations set guide_id = saved_id where slug = guide_slug;

  for item in select value from jsonb_array_elements(p_categories) loop
    insert into public.categories (slug, name, description, topics, active)
    values (item->>'slug', item->>'name', item->>'description',
      array(select jsonb_array_elements_text(item->'topics')), false)
    on conflict (slug) do nothing;
    select id into category_id from public.categories where slug = item->>'slug';
    insert into public.guide_categories (guide_id, category_id) values (saved_id, category_id);
  end loop;
  return saved_id;
end;
$$;
revoke all on function public.import_existing_guide(jsonb, jsonb) from public, anon;
grant execute on function public.import_existing_guide(jsonb, jsonb) to authenticated;

create function public.protect_existing_guide()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if exists (select 1 from public.legacy_guide_migrations where guide_id = old.id and slug <> new.slug) then
    raise exception 'The existing guide URL must be preserved' using errcode = '23514';
  end if;
  if new.status = 'published' then
    if exists (select 1 from public.legacy_guide_migrations where guide_id = new.id and replaced_at is null)
      and (select count(distinct c.slug) from public.guide_categories gc
        join public.categories c on c.id = gc.category_id
        where gc.guide_id = new.id and c.active
          and c.slug in ('negocios', 'bienestar', 'creatividad', 'desarrollo-personal')) <> 4 then
      raise exception 'The original categories must be active for the first publication' using errcode = '23514';
    end if;
    update public.legacy_guide_migrations set replaced_at = coalesce(replaced_at, now())
      where guide_id = new.id and slug = new.slug;
  end if;
  return new;
end;
$$;
revoke all on function public.protect_existing_guide() from public, anon, authenticated;
create trigger guides_protect_existing_guide before update of status, slug on public.guides
for each row execute function public.protect_existing_guide();
