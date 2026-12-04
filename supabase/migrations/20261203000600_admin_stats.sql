-- Statistiques calculées en base, réservées à l'administration. Dates en UTC (heure du Burkina).
create function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if app.current_role() is distinct from 'admin' then
    raise exception 'NOT_ALLOWED' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total', (select count(*) from public.reports),
    'by_status', (select jsonb_object_agg(s.status, (select count(*) from public.reports r where r.status = s.status))
                  from unnest(array['pending', 'in_progress', 'resolved', 'rejected']) as s(status)),
    'by_category', (select coalesce(jsonb_agg(jsonb_build_object('label', name, 'count', n) order by n desc, name), '[]'::jsonb)
                    from (select c.name, count(r.id) as n from public.report_categories c
                          left join public.reports r on r.category_id = c.id group by c.id, c.name
                          having c.is_active or count(r.id) > 0) t),
    'by_campus', (select coalesce(jsonb_agg(jsonb_build_object('label', name, 'count', n) order by n desc, name), '[]'::jsonb)
                  from (select c.name, count(r.id) as n from public.campuses c
                        left join public.reports r on r.campus_id = c.id group by c.id, c.name
                        having c.is_active or count(r.id) > 0) t),
    'by_day', (select jsonb_agg(jsonb_build_object('label', to_char(d.day, 'YYYY-MM-DD'), 'count',
                        (select count(*) from public.reports r where (r.created_at at time zone 'UTC')::date = d.day)) order by d.day)
               from (select ((now() at time zone 'UTC')::date - i) as day from generate_series(0, 13) i) d)
  );
end $$;
revoke execute on function public.admin_stats() from public, anon, authenticated;
grant execute on function public.admin_stats() to authenticated;
