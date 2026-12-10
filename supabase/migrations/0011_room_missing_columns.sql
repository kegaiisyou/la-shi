-- ============================================================
-- 0011 补齐 ls_room 缺失列（修复既有断链）
--
-- 背景：前端 coopWrite() 一直在 patch 里带 fightState / lastTick /
--   turn / startAt / reward，但 ls_room 从 0001 起就没有这些列。
--   PostgREST 遇到未知列直接 400（PGRST204），send() 抛错、
--   roomUpdate() 静默返回 false —— 整批 patch 全部落空，连同批的
--   status / members 也没写进去。后果：开战、退出解散、全灭结算
--   在云端都不生效。
--
-- 处理：按前端现有 patch 键名补列（保留 camelCase，避免改动调用点），
--   并在 roomRow() 里映射回来，让状态能跨轮询存活。
-- ============================================================

alter table public.ls_room add column if not exists "fightState" text;
alter table public.ls_room add column if not exists "lastTick" bigint;
alter table public.ls_room add column if not exists "turn" integer;
alter table public.ls_room add column if not exists "startAt" bigint;
alter table public.ls_room add column if not exists "reward" jsonb;

-- 验证：
--   select column_name from information_schema.columns
--     where table_name = 'ls_room' order by ordinal_position;
--   → 含 fightState / lastTick / turn / startAt / reward / pending
