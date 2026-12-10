-- ============================================================
-- 0010 队伍聊天系统事件
--   1. ls_chat 增加 kind 列：chat（玩家发言）/ system（系统事件）
--   2. ls_room 增加 pending 列：入队申请待审批列表
--   3. ls_chat_guard 放宽：系统消息固定身份、只允许队伍频道、
--      不受玩家 12 秒限频约束，但按房间做 10 秒 8 条的防洪
--
-- 兼容性：
--   - 老消息没有 kind，add column ... default 'chat' 自动补齐；
--   - 老客户端 select 不带 kind 仍可正常读写；
--   - 系统消息 body 仍写完整文本，老客户端按普通消息显示。
-- ============================================================

alter table public.ls_chat add column if not exists kind text not null default 'chat';
create index if not exists ls_chat_room_kind_ts on public.ls_chat(room, kind, created_at desc);

alter table public.ls_room add column if not exists pending jsonb not null default '[]'::jsonb;

-- 聊天守卫：body 截断 / 空消息拒绝 / room 白名单 / 12 秒限频
-- 系统消息（kind='system'）走独立分支：身份固定为「系统」、只允许队伍频道、
-- 长度放宽到 80、不占玩家 12 秒额度，但按房间 10 秒 8 条防洪。
create or replace function public.ls_chat_guard() returns trigger language plpgsql as $$
declare
  sys_cnt int;
begin
  new.body := trim(coalesce(new.body, ''));
  if new.body = '' then
    raise exception 'EMPTY';
  end if;

  new.kind := coalesce(nullif(trim(coalesce(new.kind, '')), ''), 'chat');
  if new.kind not in ('chat', 'system') then
    new.kind := 'chat';
  end if;

  if not coalesce(new.room, '') ~ '^(world|team|dm:.{1,120})$' then
    new.room := 'world';
  end if;

  if new.kind = 'system' then
    /* 系统事件只允许出现在队伍频道，且身份固定，避免冒充 */
    if new.room !~ '^dm:coop:[A-Z0-9]{4,8}$' then
      new.kind := 'chat';
    else
      new.uid := 'system';
      new.name := '系统';
      if length(new.body) > 80 then
        new.body := left(new.body, 80);
      end if;
      select count(*) into sys_cnt from public.ls_chat c
        where c.room = new.room and c.kind = 'system'
          and c.created_at > now() - interval '10 seconds';
      if sys_cnt >= 8 then
        raise exception 'SLOW_DOWN';
      end if;
      return new;
    end if;
  end if;

  if length(new.body) > 40 then
    new.body := left(new.body, 40);
  end if;
  if new.uid is not null and exists (
    select 1 from public.ls_chat c
    where c.uid = new.uid and c.created_at > now() - interval '12 seconds'
  ) then
    raise exception 'SLOW_DOWN';
  end if;
  return new;
end; $$;

-- 验证：
--   select column_name from information_schema.columns
--     where table_name = 'ls_chat' order by ordinal_position;   → 含 kind
--   select column_name from information_schema.columns
--     where table_name = 'ls_room' order by ordinal_position;   → 含 pending
