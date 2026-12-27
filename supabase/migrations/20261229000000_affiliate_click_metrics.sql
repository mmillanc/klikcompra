-- Store daily aggregates, not individual visits or visitor identifiers.
create table public.affiliate_click_daily (
  product_id uuid not null references public.products(id) on delete cascade,
  click_day date not null,
  clicks bigint not null default 0 check (clicks >= 0),
  primary key (product_id, click_day)
);

alter table public.affiliate_click_daily enable row level security;
revoke all on public.affiliate_click_daily from public, anon, authenticated;
grant select on public.affiliate_click_daily to authenticated;

create policy affiliate_click_daily_admin_read on public.affiliate_click_daily
for select to authenticated
using (exists (select 1 from public.admin_users where user_id = (select auth.uid())));

-- The public function accepts only a product slug; the date and increment are server controlled.
create function public.record_affiliate_click(p_slug text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_slug is null or length(p_slug) > 120 or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    return;
  end if;

  insert into public.affiliate_click_daily (product_id, click_day, clicks)
  select p.id, (now() at time zone 'UTC')::date, 1
  from public.products p
  join public.categories c on c.id = p.category_id
  where p.slug = p_slug and p.status = 'published' and c.active
    and p.affiliate_url ~* '^https://[^/?#@[:space:]]+([/?#]|$)'
  on conflict (product_id, click_day) do update
  set clicks = public.affiliate_click_daily.clicks + 1;
end;
$$;
revoke all on function public.record_affiliate_click(text) from public, anon, authenticated;
grant execute on function public.record_affiliate_click(text) to anon, authenticated;

create function public.affiliate_click_report()
returns table (product_id uuid, title text, status text, total_clicks numeric, recent_clicks numeric, last_click_day date)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.id, p.title, p.status, sum(d.clicks),
    coalesce(sum(d.clicks) filter (where d.click_day >= (now() at time zone 'UTC')::date - 29), 0),
    max(d.click_day)
  from public.affiliate_click_daily d
  join public.products p on p.id = d.product_id
  where exists (select 1 from public.admin_users where user_id = (select auth.uid()))
  group by p.id, p.title, p.status
  order by sum(d.clicks) desc, p.title, p.id
  limit 200;
$$;
revoke all on function public.affiliate_click_report() from public, anon, authenticated;
grant execute on function public.affiliate_click_report() to authenticated;
