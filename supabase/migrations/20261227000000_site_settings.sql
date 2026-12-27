-- Both versions are optional: until published, the site keeps its existing defaults.
create table public.site_settings (
  id text primary key check (id in ('draft', 'published')),
  content jsonb not null check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 50000),
  updated_at timestamptz not null default now()
);

create trigger site_settings_set_updated_at before update on public.site_settings
for each row execute function public.set_updated_at();

alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;

create policy site_settings_public_read on public.site_settings
for select to anon, authenticated using (id = 'published');
create policy site_settings_admin on public.site_settings
for all to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

create function public.publish_site_settings(p_revision timestamptz)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  draft public.site_settings%rowtype;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  select * into draft from public.site_settings where id = 'draft' for update;
  if not found or draft.updated_at is distinct from p_revision then
    raise exception 'The draft has changed' using errcode = 'P0001';
  end if;
  insert into public.site_settings (id, content) values ('published', draft.content)
    on conflict (id) do update set content = excluded.content;
end;
$$;
revoke all on function public.publish_site_settings(timestamptz) from public, anon;
grant execute on function public.publish_site_settings(timestamptz) to authenticated;
