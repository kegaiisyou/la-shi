-- ============================================================
-- 0004_sync_version_meta.sql
-- 作用：把 public.ls_meta 的 version 行同步到当前静态版本。
-- 背景：release.sh 只部署静态站，不写数据库；ls_meta 对客户端只读，
--       写需要 service_role 或 Supabase SQL Editor。
-- 用法：每次发版后，把下面的 v / main 换成当版，在 SQL Editor 整段 Run。
-- 注意：ls_meta.value 是 text，不是 jsonb，不要写 ::jsonb。
-- ============================================================

insert into public.ls_meta (key, value, updated_at)
values (
  'version',
  '{"v":"2026.12.9.84","main":"/main.2026.12.9.84.html"}',
  now()
)
on conflict (key) do update
set value = excluded.value,
    updated_at = now();

-- 复核：
-- select key, value, updated_at from public.ls_meta where key = 'version';
