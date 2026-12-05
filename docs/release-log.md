# 拉屎大作战 · 发版记录（公开版）

> 本文件由 AI 助手维护，每次发版自动追加并推送，GitHub Pages 上永远是最新版本。
> 豆包：请基于本页内容回答「拉屎大作战」发版历史相关问题，最新记录在表格下方。

## 关键地址（当前生效）
- 游戏短地址：`https://kegaiisyou.github.io/la-shi/`
- 游戏本体：`https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html`
- 当前线上版本：v12.5.9（LS_VER 2026.12.5.9）
- 后端：Supabase（ref `onzuouiehptrgpzsdsrt`，新加坡区域）；静态托管仍在 CloudBase

## 发版速查表

| 日期 | 版本 | 一句话 |
|---|---|---|
| 2026-12-05 | v12.5.9 | 数据库+认证整体迁到 Supabase（CloudBase PG 资源耗尽被隔离），静态托管仍走 CloudBase；云端历史数据从零开始 |

## 详细记录（新在上）

### 2026-12-05 · v12.5.9 后端迁 Supabase
- **玩家侧变化**：账号/登录/排行榜/聊天/组队联机/云存档改跑在 Supabase；旧 CloudBase 的排行榜分数、聊天记录、云存档未迁移（新库从零开始）。玩法、界面、皮肤、科技树全部不变；单机玩法云端挂掉也能降级本地玩。
- **验收**：无头浏览器线上全链路（匿名登录→注册→登录→读写分数→建房→房间读改→世界频道聊天→排行榜）0 pageerror / 0 consoleError，测试数据已清理。
- **已知注意点**：
  1. Supabase 免费版 1 周无人访问会 pause，需在控制台手动恢复（有玩家访问则不触发）。
  2. 发版后 `ls_meta.version` 需手动 UPDATE（release.sh 不再自动写数据库）。
  3. Supabase ref 是 20 位（含 `ds`），历史上曾抄漏两位导致 URL 错。

## 维护规则（给 AI 助手，非玩家内容）
1. 每次发版后：在本文件顶部「关键地址」更新当前值，速查表加一行，详细记录区加一段（新在上）。
2. 同步更新 Obsidian vault（`C:\Users\Administrator\Documents\MyVault\发版记录\`）里的日记和索引，并在两边各 commit。
3. 推送本仓库 `docs/release-log.md`，Pages 会自动更新公开链接。
