-- Public, read-only capability check so clients do not send measurement requests before setup.
create function public.affiliate_click_tracking_enabled()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select to_regprocedure('public.record_affiliate_click(text)') is not null
    and to_regclass('public.affiliate_click_daily') is not null;
$$;
revoke all on function public.affiliate_click_tracking_enabled() from public, anon, authenticated;
grant execute on function public.affiliate_click_tracking_enabled() to anon, authenticated;
