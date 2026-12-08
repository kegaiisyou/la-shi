-- 0003：允许同一设备切换账号/连续注册
-- 旧逻辑只要当前 anon_uid 已绑定一个账号，就拒绝登录/注册其他账号，
-- 导致退出后仍无法换号。现在先释放旧绑定，再绑定目标账号；仍保证一个设备同时只绑定一个账号。
-- 管理员账号密码重置属于一次性运维操作，不写入迁移文件。

create or replace function public.ls_login(p_username text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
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
  update public.ls_users set anon_uid = null
    where anon_uid = auth.uid()::text and id <> rec.id;
  update public.ls_users set anon_uid = auth.uid()::text where id = rec.id;
  return jsonb_build_object(
    'ok', true, 'msg', '登录成功', 'user', rec.username,
    'nickname', coalesce(rec.nickname, rec.username), 'best', rec.best,
    'email', rec.email
  );
end;
$function$;

create or replace function public.ls_email_login(p_email text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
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
  update public.ls_users set anon_uid = null
    where anon_uid = auth.uid()::text and id <> rec.id;
  update public.ls_users set anon_uid = auth.uid()::text where id = rec.id;
  return jsonb_build_object(
    'ok', true, 'msg', '邮箱登录成功', 'user', rec.username,
    'nickname', coalesce(rec.nickname, rec.username), 'best', rec.best,
    'email', rec.email
  );
end;
$function$;

create or replace function public.ls_register(p_username text, p_password text, p_email text default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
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
  if exists (select 1 from public.ls_users where username = u) then
    return jsonb_build_object('ok', false, 'msg', '用户名已被占用');
  end if;
  if e is not null and exists (select 1 from public.ls_users where lower(email) = e) then
    return jsonb_build_object('ok', false, 'msg', '这个邮箱已经绑定过其他账号');
  end if;
  update public.ls_users set anon_uid = null
    where anon_uid = auth.uid()::text;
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
$function$;

create or replace function public.ls_claim_device(p_username text, p_password text)
returns boolean
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare
  rec public.ls_users%rowtype;
begin
  if auth.uid() is null then return false; end if;
  select * into rec from public.ls_users where username = p_username limit 1;
  if rec.id is null then return false; end if;
  if encode(digest(coalesce(rec.salt, '') || '|' || coalesce(p_password, ''), 'sha256'), 'hex') <> rec.pass then
    return false;
  end if;
  update public.ls_users set anon_uid = null
    where anon_uid = auth.uid()::text and id <> rec.id;
  update public.ls_users set anon_uid = auth.uid()::text where id = rec.id;
  return true;
end;
$function$;

create or replace function public.ls_release_device()
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if auth.uid() is null then return false; end if;
  update public.ls_users set anon_uid = null where anon_uid = auth.uid()::text;
  return true;
end;
$function$;

grant execute on function public.ls_login(text, text) to anon, authenticated;
grant execute on function public.ls_email_login(text) to anon, authenticated;
grant execute on function public.ls_register(text, text, text) to anon, authenticated;
grant execute on function public.ls_claim_device(text, text) to anon, authenticated;
grant execute on function public.ls_release_device() to anon, authenticated;
