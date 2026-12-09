-- ============================================================
-- 0006_grant_ls_meta_service_role.sql
-- 作用：给 service_role 补齐 ls_meta 的读写权限。
-- 背景：0005 之前 service_role 写 ls_meta 会报
--       permission denied for table ls_meta（42501）。
--       补上后 release.sh 的 sync-version-meta.sh 才能自动 UPSERT。
-- ============================================================

grant select, insert, update on public.ls_meta to service_role;
