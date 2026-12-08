# 账号安全与邮箱登录迁移

对应版本：`2026.12.8.63`
迁移脚本：`supabase/migrations/0002_lock_auth_email.sql`
执行状态：**已执行（2026-12-08）**

## 现在的问题

线上 `ls_users` / `ls_save` 的 RLS 策略对 `anon` 基本全开。任何拿到前端公开 anon key 的人都能：

- 读取 `ls_users` 里的 `salt` / `pass` 密码哈希；
- 读取、覆盖、删除任意 `ls_save` 存档；
- 直接读写 `ls_chat` / `ls_room` / `ls_feedback`。

必须在 Supabase 控制台执行 `0002` 才能关掉这些直连权限。

## 执行记录

1. 客户端 `.61` 先上线，`.62` 带邮箱绑定入口，`.63` 收口邮箱入口文案。
2. `0002` 已通过数据库连接执行，事务提交成功；修正了函数结束符和 `lower(trim(...))` 参数错误，脚本可重复执行。
3. 已验证：
   - 管理猿用户名登录；
   - 新账号注册；
   - 新账号可选邮箱注册（Supabase Auth 发验证邮件）；
   - 排行榜读取；
   - 云存档写入/拉取；
   - 旧客户端会被拒绝登录，这是预期行为。
4. 2026-12-08 已启用 QQ 邮箱自定义 SMTP（`smtp.qq.com:465`），并实测验证邮件发送成功；SMTP 授权码只保存在 Supabase 后台，不写入仓库。Site URL 与 Redirect URLs 已改为线上地址。
   - 如后续需要更高发信量，可再切 Brevo 免费 300 封/天或 Resend 免费约 3000 封/月；
   - 邮箱验证/绑定邮件现在走自定义 SMTP。

## 迁移后的权限模型

- `ls_users`：客户端不能再直接 `select/insert/update/delete`。注册、用户名登录、邮箱登录、邮箱绑定、改最高分全部走 `security definer` RPC。
- `ls_save`：RLS 改为 `ls_owns_save(uid)`，只允许当前匿名身份绑定的账号读写自己的 `u:用户名` 和 `hist:u:用户名`。
- `ls_profile`：读仍公开；写只允许自己的 `u:用户名`。
- `ls_rank`：公开视图只暴露 `username/nickname/best`，不暴露密码哈希。
- `ls_chat` / `ls_room` / `ls_feedback` 仍是公开读写；如果以后要防刷，需要再加限频/成员校验。

## 邮箱登录说明

- 新注册时邮箱是**可选**项；不填仍然是原来的用户名 + 密码。
- 填了邮箱后，客户端会调用 Supabase Auth `updateUser({ email, password })` 发验证邮件；验证完成后可用邮箱登录。
- 设置 → 账号已有「绑定邮箱」入口，复用 `CloudAuth.bindEmail`；需要当前密码验证身份。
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

## 2026-12-08 账号切换修复

- 问题：同一台设备只要绑定过一个账号，登录/注册另一个账号会被服务端拒绝（提示“当前设备已绑定其他账号”或“当前设备已注册过账号”）。
- 修复：`ls_login`、`ls_email_login`、`ls_register`、`ls_claim_device` 在校验通过后先释放当前 `anon_uid` 的旧绑定，再绑定目标账号；仍保证一台设备同一时间只绑定一个账号。新增 `ls_release_device()` 供退出登录时解绑。
- 迁移文件：`supabase/migrations/0003_allow_account_switch.sql`，已在线上 Supabase 执行。
- 管理员账号：`管理猿` 的密码已重置，原存档/最高分保留；新密码只在交付消息里给出，不写入仓库。
