# 账号安全与邮箱登录迁移

对应版本：`2026.12.8.61`
迁移脚本：`supabase/migrations/0002_lock_auth_email.sql`

## 现在的问题

线上 `ls_users` / `ls_save` 的 RLS 策略对 `anon` 基本全开。任何拿到前端公开 anon key 的人都能：

- 读取 `ls_users` 里的 `salt` / `pass` 密码哈希；
- 读取、覆盖、删除任意 `ls_save` 存档；
- 直接读写 `ls_chat` / `ls_room` / `ls_feedback`。

必须在 Supabase 控制台执行 `0002` 才能关掉这些直连权限。

## 执行顺序（重要）

1. **先发新版客户端 `.61`**：它已经改为优先走 RPC，旧库缺少函数时会自动回退到旧的直连逻辑，不会立刻把现有玩家挡在门外。
2. 打开 Supabase Dashboard → SQL Editor，整段执行 `supabase/migrations/0002_lock_auth_email.sql`。
3. 执行后再用新版客户端验证：
   - 管理猿用户名登录；
   - 新账号注册；
   - 新账号可选邮箱注册（Supabase Auth 发验证邮件）；
   - 排行榜读取；
   - 云存档写入/拉取；
   - 旧客户端会被拒绝登录，这是预期行为。
4. 如果邮箱注册要真正发信，需要在 Supabase → Authentication → Emails → SMTP 配置里接免费 SMTP：
   - Brevo 免费 300 封/天；
   - Resend 免费约 3000 封/月；
   - Supabase 自带 SMTP 只有 2 封/小时，不能直接上线用。

## 迁移后的权限模型

- `ls_users`：客户端不能再直接 `select/insert/update/delete`。注册、用户名登录、邮箱登录、邮箱绑定、改最高分全部走 `security definer` RPC。
- `ls_save`：RLS 改为 `ls_owns_save(uid)`，只允许当前匿名身份绑定的账号读写自己的 `u:用户名` 和 `hist:u:用户名`。
- `ls_profile`：读仍公开；写只允许自己的 `u:用户名`。
- `ls_rank`：公开视图只暴露 `username/nickname/best`，不暴露密码哈希。
- `ls_chat` / `ls_room` / `ls_feedback` 仍是公开读写；如果以后要防刷，需要再加限频/成员校验。

## 邮箱登录说明

- 新注册时邮箱是**可选**项；不填仍然是原来的用户名 + 密码。
- 填了邮箱后，客户端会调用 Supabase Auth `updateUser({ email, password })` 发验证邮件；验证完成后可用邮箱登录。
- 老账号暂时没有单独的“绑定邮箱”入口，下一步可以在设置页补一个按钮，复用 `CloudAuth.bindEmail`。
- 邮箱登录和用户名登录最终都会落到同一个 `ls_users.username`，存档不会分裂。

## 验证 SQL 是否生效（只读）

```sql
-- 应该返回 0 行或权限不足
select username, salt, pass from public.ls_users limit 1;
-- 应该只能看到 username/nickname/best
select * from public.ls_rank limit 3;
-- 应该能调用
select public.ls_get_best('管理猿');
```
