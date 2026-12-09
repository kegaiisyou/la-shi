-- ============================================================
-- 0005_version_2026_12_9_85.sql
-- 作用：把 ls_meta.version 同步到 2026.12.9.85。
-- 说明：ls_meta.value 是 text，不是 jsonb；不要写 ::jsonb。
-- ============================================================

insert into public.ls_meta (key, value, updated_at)
values (
  'version',
  '{"v":"2026.12.9.85","main":"/main.2026.12.9.85.html"}',
  now()
)
on conflict (key) do update
set value = excluded.value,
    updated_at = now();
