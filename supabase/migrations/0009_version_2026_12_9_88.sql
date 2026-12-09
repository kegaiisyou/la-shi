insert into public.ls_meta (key, value, updated_at)
values ('version', '{"v":"2026.12.9.88","main":"/main.2026.12.9.88.html"}', now())
on conflict (key) do update
set value = excluded.value, updated_at = now();
