-- Keep the public category and its relations unchanged while an edit is prepared.
create table public.category_drafts (
  category_id uuid primary key references public.categories(id) on delete cascade,
  content jsonb not null check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 600000),
  base_updated_at timestamptz not null,
  dirty boolean not null default true,
  updated_at timestamptz not null default now()
);

create trigger category_drafts_set_updated_at before update on public.category_drafts
for each row execute function public.set_updated_at();

alter table public.category_drafts enable row level security;
revoke all on public.category_drafts from public, anon, authenticated;
grant select, insert, update on public.category_drafts to authenticated;
create policy category_drafts_admin on public.category_drafts
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create function public.save_category_draft(
  p_category_id uuid, p_category_revision timestamptz, p_draft_revision timestamptz, p_content jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  category_revision timestamptz;
  draft_revision timestamptz;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  select updated_at into category_revision from public.categories where id = p_category_id for update;
  if not found or category_revision is distinct from p_category_revision then
    raise exception 'Category changed' using errcode = 'P0001';
  end if;
  select updated_at into draft_revision from public.category_drafts where category_id = p_category_id for update;
  if found then
    if draft_revision is distinct from p_draft_revision then
      raise exception 'Draft changed' using errcode = 'P0001';
    end if;
    update public.category_drafts set content = p_content, base_updated_at = category_revision, dirty = true
    where category_id = p_category_id;
  else
    if p_draft_revision is not null then
      raise exception 'Draft changed' using errcode = 'P0001';
    end if;
    insert into public.category_drafts (category_id, content, base_updated_at)
    values (p_category_id, p_content, category_revision);
  end if;
end;
$$;
revoke all on function public.save_category_draft(uuid, timestamptz, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.save_category_draft(uuid, timestamptz, timestamptz, jsonb) to authenticated;

create function public.publish_category_draft(
  p_category_id uuid, p_category_revision timestamptz, p_draft_revision timestamptz
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  category_revision timestamptz;
  draft public.category_drafts%rowtype;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  select updated_at into category_revision from public.categories where id = p_category_id for update;
  if not found or category_revision is distinct from p_category_revision then
    raise exception 'Category changed' using errcode = 'P0001';
  end if;
  select * into draft from public.category_drafts where category_id = p_category_id for update;
  if not found or draft.updated_at is distinct from p_draft_revision
    or draft.base_updated_at is distinct from category_revision or not draft.dirty then
    raise exception 'Draft changed' using errcode = 'P0001';
  end if;

  update public.categories set
    name = draft.content->>'name', slug = draft.content->>'slug',
    description = draft.content->>'description', active = (draft.content->>'active')::boolean,
    image = draft.content->>'image', image_alt = draft.content->>'image_alt',
    intro = nullif(draft.content->'intro', 'null'::jsonb),
    meta_title = draft.content->>'meta_title', meta_description = draft.content->>'meta_description'
  where id = p_category_id returning updated_at into category_revision;
  update public.category_drafts set base_updated_at = category_revision, dirty = false
  where category_id = p_category_id;
end;
$$;
revoke all on function public.publish_category_draft(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.publish_category_draft(uuid, timestamptz, timestamptz) to authenticated;
