-- ============================================================
-- 0002 安全收口 + 邮箱绑定
-- 在 Supabase Dashboard → SQL Editor 整段执行。
-- 目标：
--   1) anon/authenticated 不能再直接读 ls_users 的密码哈希；
--   2) 存档只能由当前匿名身份绑定的账号读写；
--   3) 账号登录/注册走 security definer RPC；
--   4) 为邮箱登录/绑定预留 email 字段与 RPC。
-- 执行前请先部署带 RPC 调用的客户端版本；执行后旧客户端会无法登录。
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- email 字段 ----------
alter table public.ls_users add column if not exists email text;
create unique index if not exists ls_users_email_uniq
  on public.ls_users (lower(email)) where email is not null;

-- ---------- 注册（服务端校验，不暴露密码哈希） ----------
create or replace function public.ls_register(
  p_username text,
  p_password text,
  p_email text default null
) returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  u text := lower(regexp_replace(coalesce(p_username, ''), '[^a-zA-Z0-9_一-龥]', '', 'g'));
  e text := nullif(lower(trim(coalesce(p_email, ''))), '');
  salt_val text;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'msg', '登录态失效，请刷新重试');
  end if;
  if length(u) < 2 then
    return jsonb_build_object('ok', false, 'msg', '用户名至少 2 个字符');
  end if;
  if length(u) > 20 then
    return jsonb_build_object('ok', false, 'msg', '用户名最多 20 个字符');
  end if;
  if length(coalesce(p_password, '')) < 6 or length(p_password) > 32 then
    return jsonb_build_object('ok', false, 'msg', '密码需要 6–32 位');
  end if;
  if exists (select 1 from public.ls_users where anon_uid = auth.uid()::text) then
    return jsonb_build_object('ok', false, 'msg', '当前设备已注册过账号，请勿重复注册');
  end if;
  if exists (select 1 from public.ls_users where username = u) then
    return jsonb_build_object('ok', false, 'msg', '用户名已被占用');
  end if;
  if e is not null and exists (select 1 from public.ls_users where lower(email) = e) then
    return jsonb_build_object('ok', false, 'msg', '这个邮箱已经绑定过其他账号');
  end if;

  salt_val := encode(gen_random_bytes(12), 'hex');
  insert into public.ls_users (username, nickname, salt, pass, best, created_at, anon_uid, email)
  values (u, u, salt_val,
          encode(digest(salt_val || '|' || p_password, 'sha256'), 'hex'),
          0, (extract(epoch from now()) * 1000)::bigint,
          auth.uid()::text, e);

  return jsonb_build_object('ok', true, 'msg', '注册成功，请登录', 'email', e);
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'msg', '账号或邮箱已被占用');
end;
$$;

-- ---------- 用户名登录 / 密码校验 + 设备重绑 ----------
create or replace function public.ls_login(
  p_username text,
  p_password text
) returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  u text := lower(regexp_replace(coalesce(p_username, ''), '[^a-zA-Z0-9_一-龥]', '', 'g'));
  rec public.ls_users%rowtype;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'msg', '登录态失效，请刷新重试');
  end if;
  select * into rec from public.ls_users where username = u limit 1;
  if rec.id is null then
    return jsonb_build_object('ok', false, 'msg', '用户不存在');
  end if;
  if encode(digest(coalesce(rec.salt, '') || '|' || coalesce(p_password, ''), 'sha256'), 'hex') <> rec.pass then
    return jsonb_build_object('ok', false, 'msg', '密码错误');
  end if;
  if exists (select 1 from public.ls_users where anon_uid = auth.uid()::text and username <> u) then
    return jsonb_build_object('ok', false, 'msg', '当前设备已绑定其他账号，请先退出登录');
  end if;

  update public.ls_users set anon_uid = auth.uid()::text where id = rec.id;
  return jsonb_build_object(
    'ok', true, 'msg', '登录成功', 'user', rec.username,
    'nickname', coalesce(rec.nickname, rec.username), 'best', rec.best,
    'email', rec.email
  );
end;
$$;

-- ---------- 邮箱登录：Supabase Auth 已校验邮箱，这里把账号绑回当前设备 ----------
create or replace function public.ls_email_login(p_email text)
returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  e text := lower(trim(coalesce(p_email, '')));
  rec public.ls_users%rowtype;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'msg', '登录态失效，请刷新重试');
  end if;
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> e then
    return jsonb_build_object('ok', false, 'msg', '邮箱验证未完成');
  end if;
  select * into rec from public.ls_users
    where lower(email) = e or anon_uid = auth.uid()::text
    order by (lower(email) = e) desc limit 1;
  if rec.id is null then
    return jsonb_build_object('ok', false, 'msg', '这个邮箱还没有绑定游戏账号');
  end if;
  if rec.email is null then
    update public.ls_users set email = e where id = rec.id;
  end if;
  if exists (select 1 from public.ls_users where anon_uid = auth.uid()::text and id <> rec.id) then
    return jsonb_build_object('ok', false, 'msg', '当前设备已绑定其他账号，请先退出登录');
  end if;

  update public.ls_users set anon_uid = auth.uid()::text where id = rec.id;
  return jsonb_build_object(
    'ok', true, 'msg', '邮箱登录成功', 'user', rec.username,
    'nickname', coalesce(rec.nickname, rec.username), 'best', rec.best,
    'email', rec.email
  );
end;
$$;

-- ---------- 邮箱绑定：必须和 Supabase Auth 当前已验证邮箱一致 ----------
create or replace function public.ls_bind_email(p_email text)
returns boolean
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  e text := lower(trim(coalesce(p_email, '')));
begin
  if auth.uid() is null or e = '' then return false; end if;
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> e then return false; end if;
  if exists (select 1 from public.ls_users where lower(email) = e and anon_uid <> auth.uid()::text) then
    return false;
  end if;
  update public.ls_users set email = e where anon_uid = auth.uid()::text;
  return true;
exception
  when unique_violation then return false;
end;
$$;

-- ---------- 当前账号资料 / 排行榜 / 最高分 ----------
create or replace function public.ls_me_uid()
returns jsonb
language sql security definer
set search_path = public
as $$
  select jsonb_build_object(
    'user', username, 'nickname', coalesce(nickname, username),
    'best', best, 'email', email
  ) from public.ls_users
  where anon_uid = auth.uid()::text
  limit 1;
$$;

create or replace function public.ls_get_best(p_username text)
returns bigint
language sql security definer
set search_path = public
as $$
  select coalesce(max(best), 0) from public.ls_users
  where username = lower(regexp_replace(coalesce(p_username, ''), '[^a-zA-Z0-9_一-龥]', '', 'g'));
$$;

create or replace view public.ls_rank as
  select username, nickname, best
  from public.ls_users
  order by best desc;

grant select on public.ls_rank to anon, authenticated;

-- ---------- 判断当前设备是否拥有某个存档 key ----------
create or replace function public.ls_owns_save(p_uid text)
returns boolean
language sql security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ls_users u
    where u.anon_uid = auth.uid()::text
      and (p_uid = 'u:' || u.username or p_uid = 'hist:u:' || u.username)
  );
$$;

create or replace function public.ls_owns_profile(p_uid text)
returns boolean
language sql security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ls_users u
    where u.anon_uid = auth.uid()::text
      and p_uid = 'u:' || u.username
  );
$$;

-- ---------- 锁 ls_users：客户端不能再直接读写 ----------
drop policy if exists ls_read_all on public.ls_users;
drop policy if exists ls_ins_all on public.ls_users;
drop policy if exists ls_upd_own on public.ls_users;
revoke all on table public.ls_users from anon, authenticated;

-- ---------- 锁 ls_save：只能读写自己账号的档与历史档 ----------
drop policy if exists ls_save_read on public.ls_save;
drop policy if exists ls_save_ins on public.ls_save;
drop policy if exists ls_save_upd on public.ls_save;
drop policy if exists ls_save_del on public.ls_save;
drop policy if exists ls_save_own on public.ls_save;
create policy ls_save_own on public.ls_save
  for all to anon, authenticated
  using (public.ls_owns_save(uid))
  with check (public.ls_owns_save(uid));

-- ---------- 锁 ls_profile 写：只能写自己的资料，读仍公开 ----------
drop policy if exists ls_profile_ins on public.ls_profile;
drop policy if exists ls_profile_upd on public.ls_profile;
drop policy if exists ls_profile_own on public.ls_profile;
drop policy if exists ls_profile_own_upd on public.ls_profile;
create policy ls_profile_own on public.ls_profile
  for insert to anon, authenticated
  with check (public.ls_owns_profile(uid));
create policy ls_profile_own_upd on public.ls_profile
  for update to anon, authenticated
  using (public.ls_owns_profile(uid))
  with check (public.ls_owns_profile(uid));

-- ---------- 授权 RPC ----------
revoke all on function public.ls_register(text, text, text) from public;
revoke all on function public.ls_login(text, text) from public;
revoke all on function public.ls_email_login(text) from public;
revoke all on function public.ls_bind_email(text) from public;
revoke all on function public.ls_me_uid() from public;
revoke all on function public.ls_get_best(text) from public;
revoke all on function public.ls_owns_save(text) from public;
revoke all on function public.ls_owns_profile(text) from public;
grant execute on function public.ls_register(text, text, text) to anon, authenticated;
grant execute on function public.ls_login(text, text) to anon, authenticated;
grant execute on function public.ls_email_login(text) to anon, authenticated;
grant execute on function public.ls_bind_email(text) to anon, authenticated;
grant execute on function public.ls_me_uid() to anon, authenticated;
grant execute on function public.ls_get_best(text) to anon, authenticated;
grant execute on function public.ls_owns_save(text), public.ls_owns_profile(text) to anon, authenticated;
grant execute on function public.ls_set_best(text, bigint), public.ls_claim_device(text, text) to anon, authenticated;
