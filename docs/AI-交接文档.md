# 《拉屎大作战》AI 交接文档

> 版本：`2026.12.9.126`（正式版号已冻结，日常改动走试玩通道）
> 更新时间：2026-12-16
> 文档状态：**本地 / 线上 / 数据库三方一致**（`ls_meta.version` 由 `release.sh` 用 service_role key 自动同步至 `.126`，`check-consistency.sh` 报 `PASS 三方一致`；`docs/release-log.md` 记录 `.89`~`.126` 的逐版改动）。⚠️ 当前**云端 `/version.js` 指向试玩入口** `/main.preview.html?t=<批次>`，所以短地址 `https://kegaiisyou.github.io/la-shi/` 打开的是试玩版；本地 `version.json` 仍指向正式 `main.2026.12.9.126.html`。`release.sh` 会重新生成正式 `version.js` **自动回切**，无需人工操作。工作区 `game.js` / `config.v3.js` 有 2 个尚未正式发版的源码改动（仅上了试玩通道），自检会输出预期 `INFO`。
> 适用对象：接手本项目开发的下一位 AI / 开发者
> 本文是当前最新交接入口。旧 `HANDOFF.md` 与 `docs/vault/` 六篇已于 2026-12-13 归档至 `docs/archive/`（停在 `.59~.84`），仅作历史追溯，不要直接当现状。

---

## 0. 交接状态看板

| 项目 | 状态 | 说明 |
|---|---|---|
| 游戏代码 | ✅ 一致 | `.126` 版本化文件与线上字节一致；`.126` 面板提示小卡片（13 面板、可跳过/可重开）+ 连挤掉帧治理 + 多坨错峰发射，`.125` 深度实测 3 修，`.124` 装备 HTML 逃逸/开局开放/入门科技/胶囊安全区等，`.123` TapTap 一键登录（B 方案）上线；更早版本见 `docs/release-log.md` |
| 美术资源 | ✅ 一致 | `assets/art` 全部一致（`.87` 新增 70 张已接入；`.107`~`.126` 均未改动美术） |
| 静态版本指针 | ✅ 一致 | 本地 `version.json` = `.126`；**云端 `version.js` 临时指向试玩入口**（发版自动回切） |
| 托管 / 后端 | ✅ 零费用 | 静态站在 **GitHub Pages 同源直出**（2026-12-16 起，CloudBase 已完全移除）；存档/账号/排行榜/`ls_meta` 在 **Supabase Free**，无超额/扣费风险 |
| 数据库版本元数据 | ✅ 一致 | `ls_meta.version` = `.126`，由 `release.sh` 用长期有效的 service_role key 自动同步；`check-consistency.sh` 报 `PASS 三方一致` |
| 本地 git | ✅ 干净 | 2026-12-16 托管迁移、试玩通道与文档收口均已推送，本地=远端 |
| 发版自动化 | ✅ 可用 | 去 `tcb` 改 `git push` + 等待 Pages 构建校验；push 断连有 3 次显式重试；`sync-version-meta.sh` 走 REST + anon 读回校验 |
| 试玩通道 | ✅ 在跑 | `./scripts/deploy-preview.sh` 生成 `main.preview.html` + 3 个 `*.preview.js` 到仓库根并 push，只切云端 `version.js`；**不改版本号 / `LS_VER` / `ls_meta.version` / 不出包 / 不写 release commit** |
| 内容接入 | ✅ 已全量接入 | 33 便灵 / 150 装备 / 86 配方（`.87` 完成；详见 10.1） |
| 旧设定文档 | ✅ 已归档 | `HANDOFF.md` 与 `vault/` 六篇已移至 `docs/archive/`（2026-12-13，git rename 可追溯），本文是唯一交接入口（详见 6.26） |
| P0 队列 UI | ✅ 已做 | `.85` 常驻胶囊 + 统一队列 + 入队高亮 |
| 抽卡仪式感 | ✅ 已做 | `.86` 加入蓄力前摇、全屏光效、跳过/立即揭晓 |
| 聊天头像 | ✅ 已做 | `.86` 读取 `ls_profile.skin`，失败降级首字/emoji |

**结论：代码 / 美术 / 静态版本 / 数据库四条线全部一致（`PASS 三方一致`）；剩下的问题是产品体验与技术债（见第 13 节）。**

### 0.0 近期变更（截至 `2026.12.9.126`）

- **托管迁移 + 试玩通道 + 文档收口（2026-12-16，无版本变动）**：用户决定不续费 CloudBase、并要求「不要更新太频繁，先在原短地址试玩」。静态站迁到 GitHub Pages 同源直出（`index.html` 同源常量、`game.js` 的 `CLOUD_HOST`、`release.sh`/`deploy-preview.sh`/`check-consistency.sh`/`fetch-generated-assets.sh` 全部去 `tcb`），Supabase 继续做后端；评估 Free 额度（500MB 库 / 5万 MAU / 5GB 出网 / 50万次云函数）后确认线上 7 用户**无超额、无扣费风险**。试玩通道改用**原短地址**：只把云端 `version.js` 指向 `/main.preview.html?t=<批次>`，正式版号冻结不动，发版自动回切。踩坑修复：Pages 发布 LF 而本地 CRLF → 自检比对前 `tr -d '\r'`；gh-proxy 520 断连 → push 显式重试。全量 **380/380**、浏览器探针 9/9、冒烟 0 致命错误。⚠️ 游戏改在 `github.io` 域，与旧 CloudBase 域 localStorage 是两份，登录同一账号即可从 Supabase 恢复云存档。

- **`.123`~`.126` 四版汇总**：`.123` TapTap 一键登录（用户凭证到位后由 AI 经 Management API 部署 `taptap-login` 云函数、修库权限、填 secrets 与 `ENDPOINT`）；`.124` 装备背包详情 HTML 代码泄露（根因 `esc(equipVerdict())`）、装备/便灵开局开放、入门科技 + 便灵首次引导、重要提示确认框、TapTap 胶囊安全区；`.125` 深度实测 3 修（warmup 文案、任务角标重叠、重置账号警告醒目化）；`.126` 面板提示小卡片（13 面板、可跳过/重开，替代旧 `SYS_TIPS` 长 toast）、连挤掉帧治理（非内存溢出，强制布局回流 −39%）、多坨错峰发射。详见 `docs/release-log.md`。**当前 `.126` 包体尚待用户在 TapTap 开发者中心重新上传并手机自测连挤手感。**

- **系统体检 + 工具链盲区修复（2026-12-14，未发版）**：用户问「先看看还有没有别的要优化」。线上 iPhone Safari 冒烟 `smoke-live.mjs` PASS（真实新档 0 错误、挤便便 3→7/1,280、冲水归零）；补上 `.117` 遗留的窄屏真机验证缺口（新增 `scripts/probe-narrow-ui.mjs`，320/340/375/390px 共 17/17 PASS）；扫描 `game.js` 的 `JSON.parse`/`setInterval`/监听器绑定，确认存档读取、时间礼包、待推队列均有 try/catch，账号监听有 `curSyncUser` 守卫，聊天轮询有 `clearInterval` 与 `document.hidden` 判断，**未发现新的致命 bug**。抓到一个真盲区：`check-consistency.sh` 只比「版本化文件 vs 线上」，源码已改但未发版时仍报 PASS → 新增「工作区源码 vs 版本化文件」段，输出 `INFO 工作区有 N 个源码文件尚未发版`（只提示不算 FAIL），新增 `tests/consistency-guard.test.mjs` 2 项，全量 **357/357** 绿。

- **TapTap 一键登录（B 方案）前端 + 云函数源码落地（工作区增量，未发版）**：用户在大白话版三方案里选了 **B**。官方 `code2Session` 硬约束（`GET https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session`，参数 `appid/secret/js_code/grant_type`，`session_key` 绝不下发前端）决定了必须有服务端。已实现：`config.v3.js` 增 `TAPTAP_LOGIN.ENDPOINT`（留空即按钮不显示，网页版零影响）、`game.html` 隐藏按钮、`game.js` 的 `tapLoginAvailable/tapLoginCode/tapLoginStart/tapLoginAfter`（只在 TapTap 容器显示、防连点锁、与账号密码登录同款收尾）、`cloud.v5.js` 的 `acceptExternalLogin`（复用 `finishLogin`，`remember=false` 不写 `ls_cred`）与 `anonToken`、`supabase/functions/taptap-login/index.ts`（零外部依赖，验 JWT 取 uid → 换 openid → sha256 推导账号名 → 建/绑 `anon_uid` → 返回现有 `me` 格式；不抢绑已有账号）。新增 `tests/taptap-login.test.mjs` 10 项、`scripts/probe-taptap-login.mjs` 真机探针 **8/8 PASS**，全量 **355/355** 绿。`docs/taptap/TapTap一键登录-部署清单.md` 给出用户需做的 4 步（拿 MiniApp ID/密钥 → 部署云函数 → 填 5 个环境变量 → 填 ENDPOINT 并发版重传包体）。**当时故意未发版**：等用户填 ENDPOINT 时一起发版，避免白传一次包体。**现状（2026-12-16）**：用户凭证到位后已由 AI 经 Supabase Management API 部署云函数、修库权限、填 secrets 与 `ENDPOINT`，`.123` 正式上线；网页版不显示该按钮、零影响。

- **激励视频启动预热 + 双端差异/登录方案评估（.122）**：用户上线后反馈「广告打开有点卡顿」，并追问服务器差异、能否用 TapTap 注册登录、还有哪些 bug。核对确认 TapTap 版与网页版**后端同一套**（同 Supabase 项目、同 `main.<VER>.html`），差异在 localStorage 按域隔离 / `tap` 全局注入 / 包体禁用凭据桥接 / iOS 内置网页存储受限。广告卡顿根因是「点击才创建单例、show 失败才 load」，改为启动预热 + `onLoad` 就绪态 + 防连点锁 + `offError` 解绑；新增 7 项契约测试与 9/9 真机探针，全量 **345/345** 绿。随发版修掉 `index.html` 线上 DIFF，`PASS 三方一致`。另新增 `docs/taptap/线上双端差异与登录方案评估.md`：官方 `tap.login()` 必须经开发者服务端 `code2Session`，故建议 **先做「注册后置」、再做「TapTap 一键登录作为第三种方式」，不推翻现有账号/存档链路**。详见 `docs/release-log.md`。

- **数据库版本指针补齐（2026-12-14，无版本变动）**：卡了 8 个版本（`.114`~`.121`）的遗留问题收口。用户在 Supabase Dashboard SQL Editor 执行第 1 节路径 A 的 UPSERT，`ls_meta.version` 从 `.113` 追平 `.121`；`./scripts/check-consistency.sh` 现报 **`PASS 本地 / 线上 / 数据库三方一致`**。本机 `sbp_` token 仍失效，后续发版补版本继续按第 1 节操作。文档状态看板、第 1 节、13 节待办对应更新，详见 `docs/release-log.md`。

- **节庆活动：月度轮换目标池（.121）**：留存第二曲线的最后一块（此前 `.119` 做了回归礼包 + 每日限时补给）。复用周常的 lifetime 指标差值（零埋点），但用独立 `fst` 存档与月度档期，与周常互不污染；顺手补修了 `mergeSave` 从未合并 `wk`/`ach` 的既有缺陷。全量 **337/337** 全绿，详见 6.27。

- **文档与技术债清理（.120 之后，无版本变动）**：旧 `HANDOFF.md` 与 `docs/vault/` 六篇归档到 `docs/archive/`（git rename 可追溯），`README.md` 的接手入口改指本文；清理 `.git/objects/pack/` 下 14 个 push 中断残留 `tmp_pack_*`，回收 **133MB**（1023MB → 890MB）。详见 6.26。**本轮纯维护，不改游戏代码、不发版、不动版本号。**

- **存档导出 / 导入码：玩家自主备份（.120）**：承接用户长期关心的「存档丢失」问题，`.115` 的 L0–L2 防住了静默归零，本轮补上玩家可自己掌控的一层（Cookie Clicker 式兜底）。零外部依赖、不动云协议：
  - **导出**：`exportSaveCode()` 把 `buildSaveObj()` 的完整存档转 UTF-8（先 `encodeURIComponent` 再 `btoa`，否则中文会抛错），生成 `LS1.<FNV 校验和>.<base64>`；一键复制到剪贴板，非安全上下文降级为弹出可复制文本。
  - **导入**：`importSaveCode()` 严格校验前缀、2MB 长度上限、校验和（防复制漏半截）、JSON 合法性、非空进度，再走 `migrateSave → selfHealSave` 自愈，不裸信存档码。确认用项目内的 `askConfirm`（不是原生 `window.confirm`，项目有测试约束）。
  - **防误覆盖**：导入前把当前完整档写到独立 key `ls_save_backup_v1`；导入成功显示「撤销上次导入」，确认后回到导入前进度、用完即焚（备份只保留一份，防无限反复回滚）。导入后**不主动推云**，避免把本地导入档误当成云端正式档。
  - 新增 `tests/save-code.test.mjs` 10 项（vm 真跑编解码往返含中文、各类损坏输入拒绝、自愈管线、确认框与备份约束），并把 `.119` 写死的版本号断言改成「不低于基线」。全量 **328/328** 全绿。**本轮无真机探针**，剪贴板权限与窄屏导入框需在交接后复核，详见 6.25。
  - 发版 `./release.sh 2026.12.9.120`：主体 6/6 成功并推送，线上 HTTP 200、脚本 893374 字节、`version.js` 返回 `.120`，本地=远端 `ab9707d`；数据库版本同步仍因失效 token 报 401、`ls_meta.version` 保持 `.113`。

- **留存第二曲线：回归礼包 + 每日限时补给（.119）**：接 `.118` 后的优先级第一项。纯前端增量，不改任何掉落/战力数值，也不新增页签或弹窗，复用「每日任务」页签顶部：
  - **回归礼包**：由 `settleOfflineAfterBoot()` 用 `settleAuto()` 返回的 `awayMs`（云档拉取后才算真实离开时长）判资格，≥2/7/14 天三档，只给最高一档、每天限领一次。`pending` 资格只升不降，玩家回来当天没点也保留；`rg` 字段进云存档并参与 `mergeSave`（领取日取更晚、资格档取更高），换设备不能重复领。
  - **每日限时补给**：11:00–14:00 午间、18:00–21:00 晚间两个窗，在线即可免费领，无需做任务。记录只存本地 `ls_time_gift_v1`（不进云档，避免跨设备各刷一份），跨天自动清零、改本地时间无效。
  - 两卡都计入 `taskReadyCountForCat('daily')` → 侧栏角标；「领取全部」同步一并领取，避免「角标显示 N 个、点了只领到日常」的落差。
  - 新增 `tests/retention-gift.test.mjs` 11 项（vm 真跑档位/资格/时间窗，静态核对云档合并与一键领取）；`conservation.test.mjs` 的 mergeSave 沙箱补了档位查询桩。全量 **318/318** 全绿。**本轮未做真机探针**（本机 browser-use CLI 未安装），时间窗跨点与回归资格在真实存档下的表现需在交接后复核，详见 6.24。
  - 发版 `./release.sh 2026.12.9.119`：主体 6/6 成功，线上 HTTP 200、脚本 887506 字节、`version.js` 返回 `.119`，本地=远端 `38a64fc`；数据库版本同步仍因失效 token 报 401，`ls_meta.version` 保持 `.113`。收尾 push 曾报 HTTP 520，但远端核对 HEAD 一致（响应回传断连，提交实际已上去）。

- **收集进度可视化：图鉴「下一件从哪来」（.118）**：用户在「接下来做什么」四个选项中选了这一项。取证发现两个图鉴**已有总数**（结伴卡「已收集 X/33」、套装图鉴「X/115 件」）却没有"下一件去哪拿"，而且 `115` 是硬编码、新增套装后会过时。本轮纯展示层增量，不改掉落率与解锁条件：
  - 便灵：新增 `SKIN_FREE_SOURCE` / `skinFreeHint()` / `nextSkinHint()`，结伴卡下增一行「还差 N 只 · 结伴优先抽未拥有的 · 可直送：墨镜屎 · 七日签到第 3 天 等 2 种」；依据是抽卡池 `fresh` 过滤会优先给未拥有，全集齐时改显「重复抽到转为共鸣」。
  - 套装：新增 `equipSourceText()` / `nextEquipGoal()`，每套显示「下一件 · XXX + 来源按钮」，`starter`→签到第 1 天、`craftOnly`→制作台（带 `need` 角色等级）、可掉落装按 `equipDropCap` 反推「挑战塔第 X 层起掉落」（100→0 层 / 800→100 层）。来源按钮复用已有 `data-panel-go` 委托直达制作台/挑战塔；新手套刻意不跳（避免被 `.117` 任务智能落地带偏）。
  - 顺手修两个过时点：套装图鉴总数分母改动态 `totalAll`，入口按钮「套装图鉴 · 23 套」改动态统计。
  - 新增 `tests/collection-progress.test.mjs` 6 项（用真实 `EQUIP_ITEMS` 定义 vm 取证，覆盖 100/800 档与 craftOnly 等级）；另把 `.117` 测试里写死的版本号断言改成「不低于基线」，避免每次发版改多个测试。全量 **307/307** 全绿。**仍未做真机探针**（本机 browser-use CLI 未安装），详见 6.23。
  - 发版 `./release.sh 2026.12.9.118` 主体 6/6 成功，线上 HTTP 200、脚本 878275 字节、本地=远端 `d7e6e91`；数据库版本同步仍因失效 token 报 401，`ls_meta.version` 保持 `.113`。

- **引导可见性：任务来源角标 + 智能落地 + 长线系统一次性提示（.117）**：用户要求「继续自我迭代和评价并优化」。自评发现第 12 节 P2 的第 14/15 条（周常/成就缺侧栏角标、长线系统缺引导）是**零外部依赖、纯前端可交付**的最高性价比项，本轮落地：
  - 新增 `taskReadySources()` / `taskReadyFocus()` / `taskReadyTitle()`：总数角标之外，把「藏在任务中心深处」的可领来源按 **周常 > 成就** 排序；**刻意排除签到与看视频**——它们是每日福利、天天可领，算进来会让角标永久常亮，反而把真正「达成未领」的提醒淹没。
  - 侧栏任务按钮新增 `.rail-src` 细分角标（周=橙 / 成=棕，窄屏右移 0 避让），`title` 写明「周常 X 个可领 / 成就 Y 个可领」；`updateRailTaskCount()` 在领奖后同步刷新，不会残留旧角标。
  - `openMenu()` 任务中心智能落地：**只在跨面板进入且新手引导已完成时**，自动切到有达成未领奖励的周常/成就页签并 toast 提示总数；`refreshRail()` 重开同一面板不会覆盖玩家手动切换，引导期间不插手（引导要求落到签到页）。
  - 新增 SYS_TIPS 一次性提示基建（`ls_sys_tip_v1` 存本机，不进云存档）：塔机制怪/自动用药、背包自动用药、装备分解、任务中心页签、组队队列各一条，**只在玩家首次主动打开对应面板时**弹出，不与引导、面板 toast 抢屏（延迟 1.1s）。
  - 自评中修正一处设计缺陷：初版把 `rewardReadyCount()`（恒为 4）算进来源，会让角标永不熄灭；已移除并用契约测试锁死（验证该函数未被调用）。
  - 新增 `tests/onboarding-visibility.test.mjs`（7 项，含 `taskReadySources` / `sysTipOnce` 的 vm 真实执行断言），全量 **301/301** 全绿。**本轮未做真机探针**（本机 browser-use CLI 未安装），仅静态一致性 8/8 OK。详见 **6.22**。
  - 发版 `./release.sh 2026.12.9.117` 主体 6/6 成功，线上 HTTP 200、脚本 875382 字节、本地=远端 `2509851`；数据库版本同步仍因失效 token 报 401，`ls_meta.version` 保持 `.113`。

- **装备链 + 制作链统筹修复（.116）**：用户反馈「探索掉的装备不如初始装、不能丢也不能卖」「制作几级才解锁但对应科技一开始就能升，升完发现用不了」。取证确认三条结构性错位，**零数据库改动、不改战力数值**：
  - 数值倒挂属实：150 件装备的数值由**所属套装** × `equipLevelCurve(强化等级)` 决定，`starter` 新手套（`atk160/hp1200/def130` 档）比 `need=100` 的 10 件专属套平均高 2.44 分；`need` 分档（100/300/500/800）在塔层掉落里**完全没参与筛选**，旧逻辑只按数组下标取模找第一件未拥有装。
  - 装备链：`equipDropCap()` / `equipDropPick()` 按层数开放档位、优先给「比当前同槽位穿戴更强」的；`equipSalvage()` 把多余装备分解成**所属套装的强化核心**（回流制作台强化页），保护新手套/穿戴中/唯一件；背包弹层新增 `equipPower` / `equipVerdict` / `equipDeltaText` 对比块，弱装明确提示「可分解换强化材料」；`grantEquip` 提示带档位。125 件可掉落装不再永久占格。
  - 制作链：科技树只有 `cost` + `req` 无等级门槛，配方却有 `lvNeed:16~41`；`recipeUnlocked()` 统一纳入 `lvNeed`，`recipeLockReason()` 补等级原因（写明当前 Lv.）并修 **真 bug**——原用 `recipeById(r.tech)` 查科技 id 恒为 undefined，会显示「需先研究「compress1」」，现改用 `techById` 显示「压缩成型技术」；`techAfterHint()` 在科技卡片提前写明「研究后 · 制作需 Lv.X」；制作卡片统一 `locked` 态（禁写/灰化/隐藏自动按钮/不再误报「缺 X · 可做 0 次」）。
  - 新增 `tests/equip-salvage-drop.test.mjs`（10 项，含真实装备定义 vm 取证）与 `tests/recipe-level-gate.test.mjs`（7 项），更新 2 条旧断言；全量 **294/294** 全绿。真机探针 0 pageerror，验证掉落档位 [100,170,450,800,800]、分解流程「装备 2→1、塔尘 0→2」、科技名与等级提示、after-tip 真实渲染。详见 **6.21**。
- **存档身份闸门 L0–L2 + 存档可见性加固（.115）**：用户追问"玩家刷新/重新登录/退出登录的路径"与"什么情况会没重置却归零"，取证后确认总根源是 `auth.uid() != ls_users.anon_uid` 时 `ls_save_own` RLS 把云档读成空、本机随后被 `cloudSwitchTo` 写空白档。参考 Melvor Idle（Force Save / 覆盖前写明 / 云档刷新）、AFK Arena（服务端权威）、Cookie Clicker（导出导入）后，按"L0 防写 + L1 权威校验 + L2 有限重试"+ 用户指定的第 1/2/4 条落地，**零数据库改动**：
  - **L1**：`cloud.v5.js` 新增 `identityCheck()`，调用**早已存在但前端从未用过**的 `ls_me_uid()` RPC，比对本地 `ls_me` 与服务端 `anon_uid` 绑定，导出到 `CloudAuth`。`doCloudPull` 读空档时不再靠猜，用 `matched` 区分"真的没档"与"身份失效"。
  - **L0**：`identityBroken` 为真时 `cloudPush` / `profileSoon(true)` 拒写，`syncAccount` 连删本地档都不允许且删前先备份到 `ls_save_backup`；`cloudSwitchTo` 只在玩家点「开新号 · 清空」或「用本机开始」后才执行。`identityBlocked()` 弹「账号需要验证」确认框（写明服务端绑定与本机档内容），重试后再失败不再反复弹框。
  - **L2**：`repairIdentity(3)` 退避重试替代单次重登，`savePull` 与 `tryAutoLogin` 均接入；`retryIdentity()` 提供显式恢复入口（复用 `repairIdentity` → `doCloudPull` → 解除身份锁），没记住密码时提示"退出后重新登录一次"。
  - **第 1 条**：设置面板新增 `syncState` / `syncNote` / `forceSave`（立即同步）/ `cloudRefresh`（刷新云端）+ `renderSyncState()`，推送成功记 `lastSyncAt`、失败记 `lastSyncErr`，10 秒定时刷新"X 秒前已同步"；身份失效时按钮点击先修身份。
  - **第 2 条**：新增 `saveBrief()` 展示累计/容器/科技/塔/rev/多久前，四处确认（存档冲突、账号在别处游玩、账号需要验证、云端还没有存档）都写明将被覆盖的是哪份档。
  - **第 4 条**：`chooseNewerSave()` 改为**优先比较单调 `rev`**（与 `savePush` 的 CAS 同一序列），墙钟仅作无 rev 时兜底；`doCloudPull` 的 `localTime` 与 `onSaveConflict` 的 `now` 都带上本地 rev，避免设备时钟漂移指错档。
  - 新增 `tests/save-identity-guard.test.mjs`（13 项，含 `chooseNewerSave` 真实执行断言），更新 2 条旧断言；全量 **277/277** 全绿。真机探针 0 pageerror，模拟「云端读空 + 服务端未绑定」得到 `identityBroken=true`、确认框「账号需要验证」、同步状态可见、**`cloudSwitchTo` 空白档未写入**。详见 **6.20**。

- **激励视频平台适配层双端化 + TapTap 包体构建（.114）**：用户问「B TapTap 小游戏 H5 激励视频会不会很复杂、能否代做」，先完成 **12.4.1 深入评估**（纠正"H5 无需 adUnitId 指的是平台内 H5 小游戏，不是任意网页"、`tap` 由容器注入、真实成本在包体工程化、无 UV 门槛），再把技术侧全部落地：
  - 适配层：`hasTapRewardAd()` / `hasRealRewardAd()` / `tapRewardAdFor()`（全局单例、`orientation:'portrait'`、不传广告位 ID）/ `rewardAdFor(slotId)` 统一工厂（**TapTap 优先**，避免审核看到演示层）；`rewardAdPlay` 加 `settled` 防重复结算、`onClose` 注销、`onError` 端侧错误码归一（`Number(err.errCode ?? err.errno)`）、`show/load` 链最终失败给「广告暂时不可用，请稍后再试」；任务中心文案改为平台无关。
  - 包体：`scripts/build-taptap-h5.sh` 从 `version.json` 取版本，用 `main.<VER>.html` **单页直出**为 `game/index.html`（不套 iframe 凭据桥，否则拿不到 `tap`），收集相对路径资源 + 整目录美术 + 版本指针，自校验「顶层仅 `game/` / 入口存在 / 无路径穿越 / ≤300MB」。实测 457 文件 / 20.4MB。
  - 新增 `tests/tap-reward-ad.test.mjs`（11 项）与 `tests/taptap-package.test.mjs`（8 项），更新 1 条旧断言；全量 **264/264** 全绿。**账号认证/财务主体/上传提审仍须用户本人操作**，技术侧已就绪、线上普通 H5 仍走演示模式，零风险。
  - **发版遗留**：`.114` 静态部分 6/6 成功，但 `[4/6]` 数据库版本同步因本机 `sbp_` Access Token 失效报 `Invalid access token`，`ls_meta.version` 仍 `.113`；修复 SQL 与新 token 更新方式见第 1 节，不影响玩法。

- **奖励数字链路统一取整 + 广告路径调研（.113）**：用户反馈"击败获得便便币出现好多小数点的数字"，确认 `.112` 未修。根因是**浮点倍率在源头没取整，而入账用 `clampInt` 截断、提示显示原值**：① 探索精英战 `rr: fl.rr * 1.4`（22×1.4 = 30.799999999999997）；② 挂机 `made` 是多个倍率连乘后的浮点。修复：精英 rr 改 `Math.round`、`made` 改 `Math.floor(Math.min(n, room))`，从源头保证"实际入袋 == 提示数字"；战斗日志 / 胜利 toast / 组队结算 4 处 / 离线弹窗与提示统一走 `fmt()`。新增 `tests/reward-number.test.mjs`（5 项，含浮点取证），全量 **245/245** 全绿。另按用户"帮我找广告"补 **12.4 广告位获取路径对比**：查证微信小游戏流量主 UV>500、资格次日刷新、首版审核期接不了真实广告，并对比 TapTap H5 激励视频（H5 无需 adUnitId）/ uni-ad 等路径，明确"ID 必须由用户后台创建，我可代做适配与验收"。
- **统一提示层修复乱码与闪退（.112）**：用户反馈领取任务奖励 / 击败怪物弹出"乱码"提示、"列表已满"等提示没看清就消失。根因有两条：① `taskRewardLabel()` 返回的是带 SVG 图标的 HTML，却被 `toast()` 用 `textContent` 当纯文本显示，出现源码样式的乱码；同类泄漏还有「制作完成」banner 直接拼 `outDef.icon`。② toast 是单条覆盖 + 1.7 秒定时，战斗胜利/发奖连续触发多条时后一条直接冲掉前一条。修复：新增 `taskRewardText()` 纯文本版只给 toast 用（面板继续用图标版），banner 改用 `outDef.name`；`plainNotifyText()` 在 toast/banner 入口兜底剥离 HTML；toast 改成分行队列（最多 3 行、3.4 秒、相同文案 800ms 内合并），`applyReward()` 多项奖励合并为一条；banner 时长 1.5s→2.2s。新增 `tests/toast-feedback.test.mjs`（6 项），全量 **240/240** 全绿。
- **进行中进度可视化 + 启动闪烁修复（.111）**：① 科技/制作卡片"研究中/制作中/排队中"不再误显示"便便不足/缺X/可做0次"（费用入队时已扣），抽出 `techProgressHtml()` 在卡片内渲染真实进度条 + 「去队列 ›」，点卡片经 `cardGotoQueue()` 直达队列面板；单链（容器/挂机）两处同步修。② 制作卡片制作中禁用按钮、隐藏自动按钮、显示"制作中·剩余"。③ **启动空数据闪烁根因**：`#boot` 的 CSS `bootAutoOut .6s ease 7s forwards` 会绕过 JS 闸门强制淡出，云档未到就露空数据——已移除该动画，加载页只由 `bootGate` 控制；兜底超时 4s→8s 且放行前 `refreshSaveView()`。新增 `tests/busy-progress-boot.test.mjs`（8 项），全量 **234/234** 全绿；真机验证科技/制作进度条+跳转+无锁定误报、启动仅 bootFadeIn、0 pageerror。

- **激励视频变现闭环（.110）**：从零搭平台适配层，无现成激励视频代码。①**统一激励位**：4 个配置化奖励（免费结伴×1/日3、挂机加成10分钟产出/日3、复活药水×1/日2、签到翻倍/日1），共用 `rewardGrant` 发奖、`rewardAdConsume` 计数，发奖与计数分离。②**平台适配**：检测 `wx.createRewardedVideoAd`（微信小游戏）走真实流量主，`onClose` 且 `res.isEnded` 才发奖，广告位 ID 从 `config.js 的 ADS.REWARD_UNITS` 读；H5 走演示模式 overlay（5 秒倒计时后才能领，防秒点）。未配广告位 ID 自动降级演示，账号到位填 ID 即切真实、不改代码。③**防刷**：每日上限 + 跨天自动清零 + 存档仅认当天 `rad.day=todayKey()` + 签到翻倍前置校验。④**接入**：任务中心新页签「看视频领奖」，复用页签/红点/点击委托；未计入顶部常亮红点（避免每日 9 次常亮打扰）。⑤**真机发现的层叠 bug 已修**：演示层与 menuOverlay 同为 z-index:200 被挡，给 `#rewardOverlay` 单独提到 260。新增 `tests/reward-ad.test.mjs`（12 项），全量 **226/226** 全绿；真机探针验证渲染/演示倒计时领取/药水到账/防重复/前置校验/跨天重置、0 pageerror。
- **成就墙 + 周常 + 配方梯度解锁（.109）**：按优先级矩阵落地留存第二曲线。①**成就墙**：19 个成就分成长/制作/战斗/探索/收集 5 类，一次性永久奖励，基于已有生涯计数（lifeCraft/lifeBattle/lifeExploreKills/towerBest/wishTotal 等），零新增埋点。②**周常活动**：按 ISO 自然周（周中为界）轮换 4/6 个目标，进度用「本周基线差值」算（`weekly.base` 记录入周时的 life 快照），跨周重置、全勤额外奖，零侵入动作代码。③**配方梯度解锁**：炼金/烹饪/装备按 tier 分 4 条链，每档前 2~3 个为敲门砖、后续需先做出前 stride 个（`recipeFlags` 存 `made_` 前缀前置完成态）；锁定配方**不再隐藏**而是显示「需先做出「XX」」原因 + 禁用；`rgmV` 版本号保证老档一次性补正（按当前等级点亮已达标前置），绝不锁回老玩家已能做的配方。三者都挂进任务中心新页签（不新增面板），双端存档兼容老档缺字段。新增 `tests/ach-weekly.test.mjs`（11 项）+ `tests/recipe-gate.test.mjs`（9 项），全量 **214/214** 全绿。真机探针验证 19 成就/6 分类、周常 `2026-W50` 4 目标全勤、76 配方中 33 锁定且原因正确、点亮前置后解锁、老档补正 33 个前置、0 pageerror。
- **科技锁定原因可见化（.108）**：真机遍历 13 面板两档屏宽零溢出，定位科技灰按钮「只写消耗X币、不显示为何锁定」的困惑点，抽 `techLockTip()` 三处卡片统一显示原因。194/194 全绿。
- **组队探索接入主队列（.107）**：修用户反馈的"组队探索不影响其他内容"——根因组队走独立 coopRoom/coopBattle 与主队列零交互。新增 `coopQueueRow()` 把组队等待/战斗态插入 `queueRows()`，胶囊与完整队列页都带内联准备/开战/查看按钮（复用原状态机、阻止冒泡），`queueGoto` 展开组队区，签名跟踪准备/回合状态、`coopPoll`/`coopTick` 实时刷队列。关键约束：组队不挤占单机队列上限、不进 busyNow。188 项回归 + 12 项真机探针全绿。
- **组队邀请主动通知（.106）**：补上组队闭环最后一个体验断点——过去邀请只是私聊文本，对方不主动翻聊天就看不到。新增 `pollInvites()` 每 15s 轮询私聊收件箱识别房间码邀请，聊天胶囊常驻显示「XXX 邀请你组队」+ 橙红脉冲强提醒，点击直达私聊会话并自动定位「加入队伍」按钮。纯前端，`ls_invite_seen`/`ls_invite_read` 两 key 去重防打扰，不碰数据库/云端/发送逻辑。181 项回归 + 11 项真机探针全绿。
- **科技滚动弹回 + UI 排查（.105）**：修用户反馈的「科技列表右滑后自动弹回最左挤压产出」——根因 `renderTechPanel()` 被 24 处高频调用、每次 innerHTML 重建 `.tech-map` 使 scrollLeft 归零；改为重绘前保存、重绘后恢复，分类重置时滚到激活节点。真机遍历 13 面板 × 两屏宽排查显示不全，定位 `.craft-head .craft-desc` 窄屏被省略号截断、配方材料说明看不全，改为完整换行显示；修复后两屏宽零溢出零截断。174 项回归 + 真机探针全绿。
- **机制怪对策提示（.104）**：`.102` 的 12 类机制怪标签里，超级肉盾/秒杀型/吸血三类原本没对策、其余只有方向词没具体手段。给 `FOE_TRAITS` 每类加 `hint`（可执行建议），并与现有系统联动——真伤/龙息/蓄力必暴对应套装 proc、毒免疫对应 `poisonImmune`、净化对应 `autoPotion` 预设、撑血/保命对应药水与 `lastStand`、塔冠指向轮回。`foeTraitBadge()` 统一渲染标签+建议，战斗 HUD 群怪/单体与塔层列表三处一处改全生效。170 项回归 + 18/18 真机探针全绿。
- **队列点击直达场景（.103）**：点胶囊/完整队列页的进行中或排队项，直接跳到对应场景并定位到具体对象——探索项设 `regionViewId=区域id` + `regionTab='over'` 直达该地图详情、关掉塔层表/战斗回看；研究项校验后切到对应科技分组；制作项校验后切到对应配方分类；战斗项回战斗视图。统一入口 `queueGoto(target, kind, focus)` 被胶囊、完整队列页、任务「去探索/去制作/去科技」三处复用；纯视图状态变更，不写进度/存档、不刷 toast。行尾加箭头提示可点。166 项回归 + 8/8 真机探针全绿。
- **战斗生态统筹（.102）**：按「总体系统统筹」一次摸清战斗/怪物/搭配维度/轮回/经济五条线并推演标定后落地。`FOE_TRAITS` 12 类机制怪物公共底座（超级肉盾/秒杀爆发/每回合护盾/吸血/回血/反伤/狂暴/中毒/守卫/塔冠），双战斗循环接入；护盾回血改以敌人 atk 为基准，避开三次方血量造成的无解墙。塔层曲线重构（前 30 层收紧、70 层起高压、100 层塔冠 ×1.35 血/×1.18 攻），标定结果：满配均衡/生存流约 99 层、100 层需轮回+自动用药+极限搭配才能破。`towerFloorRuntime` 让每次转生塔层额外 +10%。新增 `autoPotion` 自动用药预设（开关/回血线/净化/补蓝/开场增益）与全套存档云同步，`TRAIT_DROP` 补上消耗品产出通道闭合经济。160 项回归 + 20/20 真机探针全绿。
- **38 套独特机制 + 塔层实测（.101）**：`SET_PROC` 给全部 38 套各配 1 个触发型 proc（12 类：保1血/撒币/龙息/护盾/灼烧/冻结/追击/真伤/回血/必暴/掉落/毒免疫），满件激活、同类取最大值不叠加，双战斗循环接入，图鉴/装备面板展示。塔层平衡用权威战力+200次模拟实测，结论曲线合理不改（满配全通100层，Lv20/45/70中位37/56/81层）。147 项回归 + 12/12 proc 真机探针全绿。
- **前期节奏二次放缓（.100）**：升级曲线系数 10→14（`need(n)=14·n^1.7`，Lv20 门槛 1628→2280），解决 `.99` 反馈的"没体验完一样就解锁下一样"。三件套 3/5/7 保持低位，社交/深度系统后移为 10/12/14/16/18/20 每 2 级一个，消除 Lv9/10/11 三连扎堆；炼金/烹饪配方门槛 +3 对齐。135 项回归全绿。玩家均为测试账号，老档掉 0–2 级可接受。
- **新手 1–20 级节奏重排（.99）**：升级曲线改 1.7 次方（前期更快、老档不掉级），解锁改为每 2 级一个系统（炼金 13 / 烹饪 15 / 塔 17），配方门槛联动下调，升级跨线 toast 提示。135 项回归 + 6/6 真机通过。
- **窄屏队列浮窗收敛（.98）**：窄屏不再常驻 `z-index:10001` 的 fixed 队列胶囊，便灵独占右侧；入队反馈交给侧栏角标 + toast。双屏宽真机验收 9/9 通过。
- **组队审批与系统事件（.97）**：入队改为申请→队长审批；队长退出移交、末人退出才解散；`ls_chat.kind` 系统事件频道；修复 `ls_room` 缺列导致的开战/解散断链。

- **线上恢复补强（.88）**：`.87` 在真实线上仍会复现“登录成功但两次拉档为空”。根因是启动瞬间匿名会话尚未完整写入 JWT，`ls_login` 拿到 null uid，绑定没有刷新。`.88` 在 `savePull` 首次读空后等待 450ms 再静默重登，等会话稳定后刷新归属并重读。线上实测：自动登录成功 → 首个 pull 空 → 第 2 个 pull 返回 `bag=12345`，页面显示 Lv.36 / 1.2万坨，不再提示“新账号 · 从头开始”。
- **账号重置修复（.87 首次尝试）**：`CloudAuth.savePull()` 首次读到空档时，会用本机记住的用户名/密码静默重登，刷新 `ls_users.anon_uid` 后再读；`game.js` 在自动重登成功后补拉一次云存档。启动阶段若还有记住的账号、自动重登尚未完成，不再先写空白档，避免把 RLS 读空误判成“新账号 · 从头开始”。
- **内容接入**：便灵 `SKINS` 33 只（新增摩卡、红汤、冰冰、像素、墨墨、花花、音浪、齿轮、云云、月月）；装备 150 件（新增 10 件单件专属装）；套装图鉴 38 套（基础 5 + 旧便灵 23 + 新便灵 10）；配方 86 条（新增 20 药水、21 料理、10 专属装备配方）。50 个生成消耗品和 10 张便灵装备素材已全部接入。
- **美术**：新便灵立绘写入 `assets/art/s_<id>.webp` 与 `assets/art/lay2/<id>_0..3.webp`；药水/料理/装备图标写入 `assets/art/*.webp`；缺失素材可从 `assets/generated` 重新生成。
- **独特机制（`.101` 已落地）**：38 套装备全部配好触发型 proc（保1血/撒币/龙息/护盾/灼烧/冻结/追击/真伤/受击回血/蓄力必暴/额外掉落/免疫中毒），满件激活、同类取最大值不叠加，图鉴与装备面板均展示。
- **自动用药预设（`.102` 已落地）**：`autoPotion` + `autoPotionTick` 让快捷药水按战况自动生效，装备面板可开关与设回血线；存档/云同步/自愈全接线。至此交接文档标注的内容债（套装独特机制、自动用药预设、塔前 30 层偏松、塔层实测、经济闭环收口）已全部完成。

### 0.1 一句话说清项目

一个纯前端、单页、可离线运行的“便便主题”放置 + 点击 + 轻度 RPG 游戏。玩家点击 / 挂机产便便，升级容器与科技，解锁便灵、装备、制作、探索、挑战塔、炼金、烹饪、结伴抽卡与联机聊天。后端只负责账号、云存档、排行榜、聊天、组队房间和反馈，不参与战斗结算。

- 工作副本：`C:/Users/Administrator/CodeBuddy/拉屎`

- 线上根入口：`https://kegaiisyou.github.io/la-shi/main.<VER>.html`（GitHub Pages 同源直出）
- 短地址：`https://kegaiisyou.github.io/la-shi/`
- 代码仓库：`https://github.com/kegaiisyou/la-shi`
- 公开发版记录：`https://kegaiisyou.github.io/la-shi/docs/release-log.md`

### 0.2 五分钟跑起来

```bash
cd C:/Users/Administrator/CodeBuddy/拉屎
python3 -m http.server 8080
# 打开 http://localhost:8080/index.html （跳板页，按 version.json 加载 main.<VER>.html）
```

首次进入后：

1. 点“跳过引导”（如果出现）。
2. 打开底部“科技”，确认能看到 9 组科技。
3. 打开“装备”，确认底部有“套装图鉴 · 38 套”。
4. 打开“队列”，确认当前只有 1 格。
5. 打开“制作”，确认能看到压缩、炼金、烹饪分栏。
6. 用调试台把等级拉到 20，进入“探索”和“挑战塔”确认解锁。
7. 开一项研究或制作，确认右侧队列胶囊亮起；宽屏会自动展开 1.8 秒，窄屏只闪胶囊。
8. 打开任意面板，确认队列胶囊仍在原位置，没有压住面板内容。
9. 打开「任务中心」逐个切换页签（签到/日常/周常/成就墙/主线/看视频领奖），确认成就墙与周常有进度、激励位能打开演示层且倒计时后才可领取。

如果某一步与本文不符，先查 `version.json` 是否指向当前版本（`.126`），再看控制台报错。

### 0.3 一键体检

```bash
./scripts/check-consistency.sh   # 本地 / 线上 / 数据库三方一致
./scripts/audit-content.sh       # 盘点当前可玩内容口径（33/150/38/86）
./scripts/sync-version-meta.sh   # 只检查/同步 ls_meta.version
```

三条都应为 `OK` 或明确列出待接入数量；有 `DIFF` 先修环境，再看功能。

---

## 1. 当前一致性结论（`2026.12.9.116`）

> **现状更新（2026-12-14）**：下方是 `.116` 当时的历史快照，表中「数据库项 FAIL」**已修复**。`2026-12-14` 经 Supabase Dashboard SQL Editor 执行 UPSERT，`ls_meta.version` 从 `.113` 追平 `.121`，`./scripts/check-consistency.sh` 现报 **`PASS 本地 / 线上 / 数据库三方一致`**。同日写入凭证换成长期有效的 service_role key，旧 `sbp_` token 的 401 已根治；下方凭证路径保留作参考。

`2026-12-12` 发 `.116` 后用 `./scripts/check-consistency.sh` 复核：**静态文件 8/8 全 OK，数据库项 FAIL**（`ls_meta.version=.113` ≠ `version.json .116`，自 `.114` 起 Access Token 失效未补）：

| 对象 | 结果 |
|---|---|
| `game.2026.12.9.116.js` | 一致 |
| `main.2026.12.9.116.html` | 一致 |
| `cloud.2026.12.9.116.js` | 一致 |
| `config.2026.12.9.116.js` | 一致 |
| `version.json` / `version.js` / `index.html` | 一致 |
| `vendor/supabase.min.js` | 一致 |
| `assets/art` 下美术文件 | 全部一致；`.107`~`.116` 均未改动美术 |
| 本地 git | 干净，本地 = 远端 `2db4798`（`.116` 发版提交） |
| 数据库版本指针 | ⚠️ 待补 | `ls_meta.version=.113`，见下方修复方式 |

**修复方式**：`2026-12-14` 已根治——本机凭证文件改存 **service_role key**（`sb_secret_...`，长期有效、不会过期），`sync-version-meta.sh` 自动读取并写入，发版 `[4/6]` 不再报 401。详见下方「如何获取写入凭证」。

已排除的无效路径：anon/publishable key 写 `ls_meta` 返回 `42501 permission denied`（RLS 正常）；`db.<ref>.supabase.co:5432` 直连 DNS 解析失败。

### 如何获取写入凭证（当前方案 + 兜底）

> 背景：`ls_meta` 的 RLS 只给客户端 `select`，写入必须走「数据库 SQL Editor」或「带写权限的 key」。**前提都是：登录的 Supabase 账号必须是项目 `onzuouiehptrgpzsdsrt` 的成员 / 所有者。**

**✅ 当前方案（已配置，不用再动）— service_role key**

1. 控制台 → 项目 → **Settings → API → Project API keys** → `service_role` 行的 **secret**（新版是 `sb_secret_...`，旧版是 `eyJ...`）。
2. 本机 `~/Documents/MyVault/拉屎大作战-Supabase凭证.md` 里已存该 key。`sync-version-meta.sh` 会自动读取（正则 `sb_secret_[...]`，读不到才退回旧 `sbp_` token），走 REST `/rest/v1/ls_meta` 写入 + anon key 读回校验。
3. `2026-12-14` 实测：`./scripts/sync-version-meta.sh` 输出「已从本机凭证文件读取 service_role key → service_role 写入成功 → OK 已写入并与 version.json 一致」，退出码 0。**以后发版全自动，无需再管 token。**
4. 旧 `sbp_` Access Token 已失效（实测 401 `Invalid access token`），保留在凭证文件里仅作历史记录，**勿再使用**；脚本已改为优先用 service_role key，不再依赖它。
5. 只要不手动吊销/轮换，service_role key 不会过期；万一失效，重新生成后替换凭证文件里那一行即可。

**路径 A — 只补这一次版本（兜底，不用任何 key）**

1. 浏览器打开 `https://supabase.com/dashboard`，登录 → 左侧选项目 `la-shi-d9g35yrnaef3ef5b9`（ref `onzuouiehptrgpzsdsrt`）。
2. 左侧 **SQL Editor** → **+ New query**。
3. 粘贴下面 SQL（版本号取当前 `version.json`，本例 `.121`；`value` 是 **text** 字段，**不要**写 `::jsonb`）：
   ```sql
   insert into public.ls_meta (key, value, updated_at)
   values ('version', '{"v":"2026.12.9.121","main":"/main.2026.12.9.121.html"}', now())
   on conflict (key) do update set value = excluded.value, updated_at = now();
   ```
4. 点 **Run**，看到 `Success. No rows returned` 即写入成功。
5. 回来跑 `./scripts/check-consistency.sh`，数据库项应从 `FAIL` 变 `PASS`。

> 更保险：直接复制 `./scripts/sync-version-meta.sh` 在无密钥时打印的那段 SQL——它永远按当前 `version.json` 生成，不会过时。

**如何判断走哪条**：正常发版 → 当前方案（已配置好，什么都不用做）；`sync-version-meta.sh` 意外报 401 / 想手动补一次版本 → 路径 A（SQL Editor 粘贴 SQL）。

> 密钥写入优先级（脚本内）：`SUPABASE_SERVICE_ROLE_KEY` 环境变量 → `SUPABASE_ACCESS_TOKEN` 环境变量 → 凭证文件里的 `sb_secret_` / `service_role` → 凭证文件里的 `sbp_`（已失效，兜底）。任何密钥都**绝不写进仓库、`config.v3.js` 或前端**。

### 数据库版本元数据

> **现状（2026-12-14）**：`ls_meta.version` 已追平 `.121`，`check-consistency.sh` 报 `PASS 三方一致`，写入凭证换成长期有效的 service_role key。下方「仍停在 `.113`」是 `.116` 当时的历史快照，保留原文。

历史记录：`ls_meta.version` 曾在 `2026-12-09T01:34:18Z` 从 `2026.12.8.65` 修正为 `2026.12.9.84`；`.86` 那轮通过浏览器已登录的 Supabase 控制台 SQL Editor UPSERT 补写，留迁移 `0007_version_2026_12_9_86.sql`，并用 `0006_grant_ls_meta_service_role.sql` 补上 `service_role` 的 `select/insert/update` 权限。

（历史快照）当时状态：数据库版本元数据仍停在 `.113`，待补到 `.116`（`.107`~`.116` 均为纯前端改动，未新增表/列，仅版本元数据同步）。静态版本指针已是 `.116`：

```json
{"v":"2026.12.9.116","main":"/main.2026.12.9.116.html"}
```

`2026-12-12` 发 `.116` 后复核：静态版本指针与线上一致；数据库 `ls_meta.version` 因 Access Token 失效仍停在 `.113`，按第 1 节任一方式补齐后 `./scripts/check-consistency.sh` 即可恢复 `PASS 三方一致`。

> **已解决（2026-12-14）**：本段所述「仍停在 `.113`」是 `.116` 当时的状态。`2026-12-14` 用户在 Supabase Dashboard SQL Editor 执行 UPSERT（见第 1 节路径 A），`ls_meta.version` 已追平 `.121`，`check-consistency.sh` 报 `PASS 三方一致`。同日旧 `sbp_` token 的 401 问题也已根治：写入凭证换成长期有效的 service_role key（见第 1 节当前方案），发版同步全自动。

现在 `release.sh` 的 `[4/6]` 会自动调 `scripts/sync-version-meta.sh` 写 `ls_meta.version` 并读回校验；无密钥时打印 SQL 并 `WARN`，不能忽略。CLI 若已有登录态，也可执行：

```bash
npx supabase link --project-ref onzuouiehptrgpzsdsrt --yes
npx supabase db push --remote onzuouiehptrgpzsdsrt --yes
```

这是一次性补历史版本的路径；正常发版优先用 `release.sh` 自动同步。

### 为什么之前会落后

`release.sh` 以前只部署静态站和 git，不会自动写 Supabase 的 `ls_meta`；而 `ls_meta` 的 RLS 只给客户端 `select`，写需要 `service_role` 或 SQL Editor。所以旧流程必须人工补一次，漏一次就回退。

**v2026.12.9.84 起已接入脚本**：`scripts/sync-version-meta.sh` 会读 `version.json`，优先用 `SUPABASE_SERVICE_ROLE_KEY` 调 REST 写入，其次用 `SUPABASE_ACCESS_TOKEN` 调 Management API；两者都没有时打印可直接粘贴的 SQL 并以退出码 2 提示，最后统一用匿名 key 读回校验。

### 正确的 UPSERT（注意 `value` 是 text，不是 jsonb）

```sql
insert into public.ls_meta (key, value, updated_at)
values (
  'version',
  '{"v":"2026.12.9.110","main":"/main.2026.12.9.110.html"}',
  now()
)
on conflict (key) do update
set value = excluded.value, updated_at = now();
```

> 不要写成 `::jsonb`：`ls_meta.value` 字段类型是 `text`，强转会报类型错误。

同一段 SQL 已落到 `supabase/migrations/0004_sync_version_meta.sql`（`.84` 示例）；`.85` 落在 `0005_version_2026_12_9_85.sql`，`0006_grant_ls_meta_service_role.sql` 补齐 service_role 写权限；`.86` 落在 `0007_version_2026_12_9_86.sql`；脚本在无密钥时打印的也是这类 UPSERT。

**当前状态**：这段 SQL 是历史补写（`.84`~`.86`）的示例；当前版本由 `release.sh` 的 `[4/6]` 自动同步 `ls_meta.version`（见第 1 节），无需手工执行。SQL 保留作为无密钥时的兜底，粘贴时把版本号换成当版。

### 一次性配置（让发版全自动）

在本机 shell 里放 service_role key，**不要写进仓库、不要写进 `config.v3.js`、不要发给前端**：

```bash
export SUPABASE_SERVICE_ROLE_KEY='<service_role key>'
```

之后每次发版 `release.sh` 会自动写数据库并读回校验；没有配置时脚本会明确打印 SQL，不会静默跳过。

### 每次发版的固定动作

1. 跑 `./release.sh <新版本>`。
2. 看第 `[4/6]` 步：`[sync-meta] OK` 表示数据库已对齐；若是 `WARN`，按打印的 SQL 手工执行。
3. 跑 `./scripts/check-consistency.sh` 做三方复核（核心文件 + 数据库版本）。
4. 再更新本文顶部的版本号与一致性表。

> `META_STRICT=1 ./release.sh <版本>` 可让数据库未同步时直接中止，适合 CI 或正式发版。

---

## 2. 目录与文件职责

```
la-shi/
├── index.html                 入口，跳转到 version.json 指定的 main
├── version.json               静态版本指针（当前 `.110`）
├── version.js                 兼容旧入口的版本脚本
├── main.2026.12.9.110.html    当版主页面（由 game.html 生成）
├── game.html                  页面源文件：布局、面板骨架、CSS、图标 sprite
├── game.js                    游戏源文件，约 682KB，几乎所有玩法逻辑
├── game.2026.12.9.110.js      发版生成的当版游戏脚本
├── config.v3.js               前端配置源：容器、离线上限、经济参数、赞助/广告
├── config.2026.12.9.110.js    发版生成的当版配置
├── cloud.v5.js                后端适配层源（Supabase Auth + PostgREST + RPC）
├── cloud.2026.12.9.110.js     发版生成的当版后端层
├── release.sh                 发版脚本（部署、校验、提交、同步数据库版本）
├── scripts/
│   ├── sync-version-meta.sh   写并复核 Supabase ls_meta.version
│   ├── check-consistency.sh   本地 / 线上 / 数据库三方一致性自检
│   ├── audit-content.sh       当前可玩内容口径盘点
│   └── fetch-generated-assets.sh 从线上拉回被 gitignore 的生成素材
├── supabase/migrations/       数据库迁移 SQL
├── assets/
│   ├── art/                   游戏实际引用的美术资源，450 个文件
│   └── generated/             设计源图、套装总览、资产包（已 gitignore）
└── docs/
    ├── release-log.md         版本流水（最新、最可信）
    ├── security-auth.md       账号与安全说明
    ├── 科技与制作扩展设计.md   科技/制作扩展设计稿
    ├── archive/               归档旧文档（HANDOFF.md + vault/，仅历史追溯）
    └── AI-交接文档.md         本文
```

> 上述 4 个版本化文件名中的版本号随每次发版递增，此处以当前 `.110` 为例；历史版本文件都会保留，便于回滚。

### 运行方式（本地）

```bash
cd C:/Users/Administrator/CodeBuddy/拉屎
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080/index.html
```

不能直接 `file://` 打开：Supabase Auth、fetch、部分资源需要 HTTP/HTTPS。

---

## 3. 技术栈与架构

- 纯前端：HTML + CSS + 原生 JS，无构建工具、无框架、无 npm 依赖。
- 单页多面板：`PANELS` 定义 13 个面板，底部导航 + 全屏面板覆盖。
- 渲染：字符串模板 + `innerHTML`，局部重绘；大量 `data-*` 属性做事件委托。
- 存档：`localStorage` 为主，登录后 Supabase 云存档双向同步。
- 后端：Supabase（Auth + Postgres + PostgREST + RPC），前端通过 `@supabase/supabase-js` 访问。
- 部署：GitHub Pages（静态站，从 `main` 分支自动发布）+ Supabase（数据库/认证）；**2026-12-16 起不再使用 CloudBase 静态托管**（续费收费）。
- 无服务端游戏逻辑：战斗、掉落、抽卡、科技全部在客户端计算；服务端只存结果与社交数据。

### 关键前端对象

| 名称 | 作用 |
|---|---|
| `window.LS_CONFIG` | 由 `config.*.js` 注入的全局配置 |
| `CloudAuth` | 由 `cloud.*.js` 暴露的账号/云存档/聊天/房间 API |
| `state` | 当前运行时状态（资源、等级、科技、装备、便灵、队列等） |
| `save()` / `load()` | 本地存档读写，键 `ls_save_v1` |
| `renderAll()` / `renderPanel()` | 全局与单面板重绘 |
| `checkUpdate()` | 版本检查，比较静态 `version.json` 与 `ls_meta.version` |

---

## 4. 核心玩法与数值骨架

### 4.1 主循环

1. 点击 / 按住蓄力 → 产便便，进入容器。
2. 容器满 → 冲水 / 倒掉 → 获得“可用便便”，容器容量升级。
3. 可用便便用于：科技、制作、装备强化、炼金、烹饪、抽卡、门票等。
4. 挂机按时间产便便，受容器容量、离线上限、便灵后勤、料理增益影响。
5. 战力来自等级、装备、便灵、科技、套装效果；用于探索与挑战塔。
6. 探索产材料；挑战塔产专属材料与装备；炼金/烹饪产消耗品。
7. 转生（轮回）重置进度换永久加成，是长线循环。

### 4.2 容器（`config.VESSELS`）

共 20 档，容量从 5 到 1,374,389,534,720（约 1.37 万亿），每档有独立名称、动词、图标和冲水特效。

夜壶 → 水箱 → 马桶 → 洗手池 → 便槽 → 蹲坑 → 浴缸 → 小水池 → 游泳池 → 池塘 → 湖泊 → 水库 → 江河 → 大海 → 海洋 → 海沟 → 地下海 → 银河 → 星海 → 宇宙。

设计意图：容器是长线成长主轴，后期数值极大，因此科技、挂机、炼金/烹饪都必须围绕“容量与产出效率”扩展，而不是只加点击伤害。

### 4.3 点击与多份挤压

- 初始一次 1 坨；科技可解锁一次 2 / 3 / 4 坨，再到更高倍率档。
- 多份挤压科技分三段：基础多份、`MULTI_MORE` 扩展、`MULTI_HIGH` 高阶（20 / 40 / 80 / 160 / 320 / 640 / 1024）。
- 连击系统：连击段位 + 连击加成 + 连击延时，提升蓄力速度；无“连击送璀璨便便”，该机制已按用户要求移除。

### 4.4 挂机与离线

- `OFFLINE_TIERS` 7 档：10 分钟 → 30 分钟 → 1 小时 → 4 小时 → 24 小时 → 72 小时 → 7 天。
- `OFFLINE_TECH` 6 个科技逐级解锁后续档位。
- 挂机收益还受：容器容量、便灵后勤技能、料理 buff、`IDLE_BOOST` 科技影响。
- 离线结算有上限，避免无限膨胀；上限由科技与容器共同决定。

### 4.5 冲水堵点

- 仅满容器冲水可能堵；手动满冲基础 40%，学疏通后 12%。
- 自动冲水基础 8%，学疏通后 2%。
- 堵点会打断自动节奏，是“手动参与”的轻量压力点。

---

## 5. 渐进解锁（避免新手被系统淹没）

`SYSTEM_LV` 当前值：

| 系统 | 解锁等级 |
|---|---|
| 装备 | Lv.3 |
| 制作 | Lv.5 |
| 便灵 | Lv.7 |
| 结伴抽卡 | Lv.10 |
| 联机入口 | Lv.12 |
| 排行榜 | Lv.14 |
| 炼金 | Lv.16 |
| 烹饪 | Lv.18 |
| 挑战塔 | Lv.20 |

`.100` 起升级曲线为 `need(n)=round(14·n^1.7)`（Lv.20 累计门槛 1628 → 2280，整体放缓约 40%）。三件套（3/5/7）保持低位兼容新手引导，从 Lv10 起每 2 级一个新系统，彻底消除 `.99` 的 Lv9/10/11 三连扎堆。炼金/烹饪配方的 `lvNeed` 整体 +3 对齐新解锁级（16/18）；升级跨过解锁线 toast 提示按等级排序。因玩家均为测试账号，老档按 bag 换算掉 0–2 级可接受。

设计原则：前期只暴露“点击 → 容器 → 科技 → 制作 → 便灵”；中后期再逐层开放探索、塔、炼金、烹饪、排行、转生。新系统不要一次性全放出来，否则新手认知过载。

---

## 6. 系统清单（当前已实现）

### 6.1 便灵（`SKINS`）

- 当前 `SKINS` 共 **33 只**便灵（代码内实测 33 个 `id`；含 `.87` 新增 10 只）。
- 每只便灵有形象、稀有度、产出/战斗被动、后勤技能等。
- 便灵可装备 5 个槽位；战斗中锁定装备与便灵，避免中途换装。
- 已装备道具不留在背包（用户明确要求）。
- 不做本地便灵编队/副将，只做真人联机。

**已接入**：`.87` 把 10 只新便灵（摩卡、红汤、冰冰、像素、墨墨、花花、音浪、齿轮、云云、月月）写入 `SKINS`，并接入抽取池、图鉴与后勤；立绘在 `assets/art/s_<id>.webp` 与 `assets/art/lay2/<id>_0..3.webp`。

### 6.2 装备

- 槽位：`weapon / armor / head / shoes / amulet`（武器 / 防具 / 头饰 / 鞋子 / 护符）。
- 套装：基础 5 套（`starter`、`compress`、`gold`、`leech`、`tissue`）+ 23 套 `os_*` + 10 套新便灵专属，合计 **38 套**。
- 物品：基础 25 件 + 专属 10 件 + 套装 115 件 = **150 件**。
- 23 套 `os_*`：每套 5 件，共 115 件；命名 `assets/art/os_<set>_<slot>.webp`，384×384 RGBA WebP。
- 套装品质：普通 / 稀有 / 史诗 / 传说。
- 强化核心按品质：普通=塔尘 `towerdust`、稀有=塔纹 `towerrune`、史诗=塔烬 `towerember`、传说=塔核 `towercore`。
- 2/4/5 件套效果：当前统一收敛为战斗系统可稳定结算的属性/乘区（生命、攻击、防御、暴击、速度、减伤、吸血、法强、法伤、半血攻击等）。
- **独特机制（`.101` 已实现）**：`SET_PROC` 映射给 38 套各配 1 个触发型 proc，满件激活，`equipBonus()` 收集（同类取最大值）。12 类：`lastStand` 保1血 / `coinRain` 撒币 / `dragonBreath` 龙息 / `shield` 护盾吸收 / `burn` 灼烧 / `freeze` 冻结 / `chain` 每3击追击 / `trueDmg` 真伤 / `regen` 受击回血 / `critNext` 蓄力必暴 / `loot` 额外掉落 / `poisonImmune` 免疫中毒。`battleTick`/`battleGroupTick` 双循环接入；数值保守（保命≤25%血、真伤1–2%血），塔层平衡实测不受影响。图鉴/装备面板显示「✦ 独特机制」。

23 套 id 与中文名：

| id | 名称 | id | 名称 |
|---|---|---|---|
| `classic` | 旧时光 | `gold` | 黄金王庭 |
| `jade` | 青玉庭 | `ice` | 冰霜薄荷 |
| `grape` | 紫晶葡萄 | `lava` | 熔岩 |
| `rainbow` | 七色虹 | `shades` | 黑镜 |
| `super` | 星徽英雄 | `candy` | 糖果罐 |
| `neon` | 霓虹街区 | `galaxy` | 银河航路 |
| `diamond` | 钻石心 | `mecha` | 铁甲机库 |
| `dragon` | 龙王宝库 | `ghost` | 幽夜灯笼 |
| `popcorn` | 爆米花影院 | `bubble` | 泡泡糖 |
| `clock` | 发条钟楼 | `magnet` | 磁极 |
| `mirror` | 镜厅 | `orb` | 星尘 |
| `void` | 虚空 |  |  |

套装图鉴：装备栏底部 `data-eq-book` 入口，`equipBook` 状态 + `equipBookHtml()` 渲染；可浏览全部 38 套五件图标、拥有进度、2/4/5 件效果，未拥有也可看；图鉴行按品质着色，已拥有高亮。

装备掉落：挑战塔 `EQUIP_DROPS` 已从固定下标改为“从当前层位置向后扫描第一件未拥有”，修复了后 35 件永远轮不到的问题（`.84`）。

### 6.3 科技树

`TECH_GROUPS` 共 **9 组**，当前可见科技节点 **122 个**（不含 9 个已迁移到便灵后勤、仅兼容旧存档的 `LEGACY_TECH_NODES`）。

| 子系统 | 节点数 | 内容 |
|---|---:|---|
| 挤压产出 | 22 | 2/3/4 份挤压、6 档挤压倍率、6 档更多份数、7 档高阶倍率、高阶多份 |
| 连击 | 14 | 4 段连击 + 5 档连击加成 + 4 档连击宽度 + 连击延时 |
| 挤压节奏 | 12 | 12 档蓄力/挤压速度 |
| 容器与冲水 | 21 | 19 档容器升级 + 疏通 + 高压疏通 |
| 制作与稀有 | 7 | 压缩、烘干、回收、发酵、黄金、面巾纸、黄金回炉 |
| 工作队列 | 8 | 初始 1 格 + 6 档扩容 + 基础 2/3 格节点；最终 7 格 |
| 研究效率 | 5 | 5 档研究速度 |
| 挂机产出 | 12 | 6 档离线上限 + 6 档挂机收益 |
| 自动与帮手 | 21 | 8 档自动冲水速度 + 7 档帮手数量 + 3 档帮手产出 + 3 档勺子 |

> 科技总节点 = `BASE 11 + IDLE 6 + VESSEL 19 + PACE 12 + AUTO 8 + HELPER_CNT 7 + HELPER_YIELD 3 + SCOOP 3 + COMBO 13 + SQUEEZE 6 + MULTI_MORE 6 + MULTI_HIGH 7 + EXTRA 4 + QUEUE 6 + IDLE_BOOST 6 + RESEARCH 5 = 122`。

> 当前“双份/三份/四份挤压”已实现；“一次挤 10k”属于后期数值方向，尚未做成独立节点。若要做，建议放在 `MULTI_HIGH` 之后，并配合容器容量与挂机收益同步上调，避免点击产出压过挂机。

### 6.4 制作（`RECIPES`）

共 **86 条输出配方**（`.87` 全量接入），分为：
- 基础材料：压缩便便、高压压缩、干粪砖、有机肥、黄金便便、残渣回收、挑战塔门票。
- 基础装备：压缩系 5 件、面巾纸系 5 件。
- 炼金：9 种风味便便 + 25 种药水（原 5 + 新增 20）。
- 烹饪：25 道料理（原 4 + 新增 21）。
- 专属装备：10 件新便灵单件装备配方。

制作有耗时队列，和行动队列共用“工作队列”概念；`.85` 已统一为单一 `actionQueue` 入口，不存在重复队列。

**配方梯度解锁（`.109`）**：`RECIPE_TIERS` 定义风味 / 药水 / 料理 / 专属装备 4 条链，`RECIPE_GATE` 给高阶配方挂 `pre` 前置；`recipeUnlocked(r)` 综合科技 / 开放等级 / 前置，`gateFlag()` 用 `made_` 前缀写入既有 `recipeFlags`（存档 `rf`），与科技 id 隔离。
- 未解锁配方**不再被 filter 隐藏**，而是渲染锁定卡（`.craft-card.locked`）+ `recipeLockReason()` 原因行 + 禁用按钮 + 隐藏自动按钮；手动制作 / `setCraftPlan` / `pumpCraftPlan` 三处入口都做校验，防改 DOM 绕过。
- `craftJobDone()` 记录 `made_<rid>` 作为前置完成态。
- **老档保护**：存档字段 `rgmV` 控制 `migrateRecipeGates()` 只在版本切换时跑一次，按当前等级把已达标档位的前置一次性点亮，**绝不把老玩家已能做的配方锁回去**；本地 `loadSave` 与云端 pull 两处恢复都接了（带空值保护）。

### 6.5 炼金

- Lv.16 开放。
- 产出两类：
  1. **风味便便**：糖果、霓虹、彩虹、银河、钻石、机甲、龙王、幽灵、虚空；用于便灵升阶/稀有材料替代。
  2. **战斗药水**：回复、法力、狂暴、铁壁等；即时性，可在装备栏预约 2 个药水槽，战斗中手动使用。
- 炼金配方有等级门槛、材料、耗时。

### 6.6 烹饪

- Lv.18 开放。
- **25 道料理**（`.87` 全量接入，原 4 道 + 新增 21 道）：代表为热便便茶、发酵浓汤、便便盛宴、虚空甜点。
- 料理是**延时性** buff：喝下后一段时间内挂机产率提升（低阶 +20% 起，高阶最高 +75%）。
- 可提前放入装备栏/快捷槽，非战斗即时结算。

### 6.7 探索

- `REGIONS` 共 **10 个区域**：下水道、便便草原、宇宙厕所、卫生纸神殿、火山口、深渊地带、遗忘神殿、骷髅排水渠、云端马桶、虚空尽头。
- 每个区域有推荐等级、怪物池、Boss、采集权重、专属材料、背景 art。
- 探索可组队（真人联机），有房间码/房间列表。
- 探索队列支持多格（科技解锁 2/3 格）。

### 6.8 挑战塔

- **10 个区域 × 10 层 = 100 层**。
- 入口 Lv.20；严格单人，不允许组队。
- 每层有不同怪物/Boss、技能、掉落；每 10 层换区域背景与专属材料。
- 塔区材料：`towerdust` → `towerrune` → `towerember` → `towercore` → `towercrown`（按区段递进）。
- 装备掉落从当前层向后找第一件未拥有。
- 设计方向：前期不展示塔，20 级才解锁；第一层建议 20 级可过，后续逐渐加压；100 层作为长线目标。
- **`.102` 机制怪物（公共底座）**：`FOE_TRAITS` 12 类（含 `none`），挑战塔 / 地图野怪 / 守卫共用 `trait` 字段；`traitForFloor` 前 9 层纯数值教学、第 10 层起才有机制、每 10 层守卫、100 层 `crown` 多机制合一。类型：超级肉盾 / 每 4 回合秒杀爆发 / 每回合护盾 / 吸血 / 每回合回血 / 反伤 / 半血狂暴 / 附带中毒 / 守卫 / 塔冠。
  - **关键约束**：护盾与回血按**敌人 atk** 结算（`foeTraitInit`），绝不能按敌人最大生命百分比——后者随三次方血量曲线爆炸，约 80 层即成无解墙（推演已证伪并修正）。
  - `battleTick` / `battleGroupTick` 双循环接入 `foeShieldRefresh/foeShieldAbsorb/foeRegenTick/foeThornsTick/foeDrainTick/foeEnrageAtk`；战斗面板、塔层列表、图鉴均显示机制标签（`foeTraitBadge`）。
- **`.102` 难度曲线**：起点 `hp=120+0.075i³`、`atk=8+0.08i²`（收紧前 30 层偏松）；70 层起高压（`TOWER_HI_HP=0.2`/`TOWER_HI_ATK=0.1`，按 t² 渐进）；100 层塔冠 ×1.35 血 / ×1.18 攻。数值标定：Lv20/45/70 中位 36/56/83 层，满配均衡/生存流约 99 层，100 层需轮回 + 自动用药 + 极限搭配才能破（非无解墙）。
- **`.102` 轮回联动**：`towerFloorRuntime(i)` 运行时副本，每次转生塔层额外 +10%（`TOWER_RB_PER=0.10`），略低于轮回给玩家的增强；`baseHp/baseAtk` 供狂暴/回血判定。`TOWER_CLIMB` 本身是静态基准，不加轮回系数。
- **`.102` 消耗品产出**：`TRAIT_DROP` + `battleConsumableDrop`，机制怪首通必掉「克制型药水」、分段守卫掉料理、重复刷仅 25% 概率防通胀；与自动用药预设（`autoPotion`）形成闭环，详见 6.14。

10 个塔区：潮湿暗渠、发酵沼泽、轨道瓷塔、卷纸神殿、熔岩井、无光深渊、遗忘回廊、锈骨管道、云上瓷宫、虚空尽头。

### 6.9 结伴 / 抽卡

- Lv.10 开放。
- `WISH_POOL` 抽卡池；`.86` 已加入“星辉汇聚 → 揭晓”的两段式演出。
- 单抽蓄力 820ms，十连 1050ms，传说 1500ms；蓄力阶段显示旋转法阵与“星辉汇聚”，传说额外金色 seal 与 stage shake。
- 揭晓阶段逐张显示卡片、最高稀有度、伙伴/新伙伴数量、距传说保底抽数；`#wrSkip` 可在蓄力中立即揭晓，`#wrTake` 收下结果。
- 尊重系统“减少动态效果”：`prefers-reduced-motion` 时蓄力压缩到 30ms。
- 不做本地便灵编队/副将；联机只做真人。

### 6.10 行动队列（v2026.12.9.85 已重构）

已在 `.85` 落地的结果：
- **只剩一套数据**：`actionQueue` 是唯一待执行队列；研究、制作、探索、挑战都往里排。
- **旧的 `techQueue` 已删除**：科技页现在直接读 `actionQueue` 里的研究项，不再有“第二套研究队列”。
- **常驻胶囊**：`#queueDock` 固定在游戏框右侧留白区；面板打开/关闭都保留，不占面板内容区。
- **展开面板**：点胶囊在右侧展开，显示进行中/排队、剩余时间、单项删除；底部按钮跳完整队列页。
- **入队反馈**：新增排队项时胶囊高亮，宽屏自动展开 1.8 秒再收回；导航队列标签同步闪一下。
- **完整队列页**：`panel-queue` 保留排序（↑/↓）、置顶打断、单项删除、清空排队；探索轮换项也可单独删。
- **不做信息堆叠**：队列里不放血量/蓝量/完整便灵挂机，只在完整队列页底部显示一行便灵与马桶摘要。

已确认的产品边界：
1. 去掉“连击送璀璨便便”（已执行）。
2. 初始队列 **1 格**，靠科技升级扩容（`QUEUE_SLOT_COSTS` 6 档，最终 7 格）。
3. 置顶可打断研究/制作，剩余进度回到队列；探索/战斗进行中不打断。
4. 清空只清“排队”，当前进行中的任务保留。

#### 6.10.1 队列实现位置（.85）

**DOM**

- `#queueDock`：常驻胶囊，位于 `#game` 外部，`z-index:10001`，高于菜单遮罩。
- `#qdPill`：收起态按钮；显示当前任务时间/进度与排队数量徽标。
- `#qdPanel`：展开面板；`#qdList` 渲染 `queueRows()`，`#qdOpenPage` 打开完整队列页。
- `#queueBody`：完整队列页；`renderQueuePanel()` 渲染 `qp-row` 与操作按钮。

**JS**

- `renderQueueDock()`：每次 `renderLive()` 刷新胶囊、徽标、展开列表；`queuePrevPending` 检测新增并触发 `queuePulse()`。
- `queuePulse()`：闪导航标签 + 胶囊 `qd-hit`；宽屏 `queueDockSetOpen(true,true)` 自动展开 1.8 秒。
- `bindQueueDock()`：胶囊开关、点击外部关闭、Esc 关闭、列表内删除/跳转。
- `renderQueuePanel()`：完整队列页；`moveQueueItem()` 上下移，`pinQueueItem()` 置顶并暂停当前，`data-qclear` 清空。
- `queueRows()`：把 `craftJobs` / `techResearch` / `exploreView` / `towerBattle` / `actionQueue` 合成一份渲染数据。

**布局**

- ≥1100px：胶囊在游戏框右侧留白区，面板向右展开，不覆盖 480px 主框。
- <1100px：胶囊贴屏幕右缘；展开时居中卡片 + 半透明遮罩，收起后回到小胶囊。
- 引导期间 `body.tut-on` 暂时隐藏胶囊，引导结束后出现。

**信息边界**

- 队列里**不放**血量/蓝量/完整便灵挂机面板。只放：任务名、进度、剩余时间、数量、状态图标。
- 便灵挂机用一个小图标 + “挂机产出中”文字，点击跳转到便灵面板。
- 血量/蓝量放到战斗 HUD 或便灵详情，不进入队列抽屉。

**参考游戏**

- 《Melvor Idle》：左侧常驻“当前动作”面板，训练/战斗/制作都汇总到同一处。
- 《Legion TD / Auto Chess》类：底部准备区 + 拖拽排序，队列与场上状态分离。
- 《AFK Arena》：底部快捷条常驻，详情才展开，避免遮挡主画面。

> 核心不是“把更多信息塞进队列”，而是“让玩家永远知道现在在做什么、接下来做什么”。

#### 6.10.2 抽卡仪式感（`.86` 已实现）

- 入口在 `panel-wish`，`#wishBody` 渲染卡池与 `data-wish="1"` / `data-wish="10"` 按钮。
- `playWishReveal()` 进入 `charging` 状态，显示 `#wrCharge` 法阵、`#wrChargeTitle`、`#wrChargeSub`；单抽 820ms、十连 1050ms、传说 1500ms。
- `wishRevealNow()` 揭晓：渲染 `#wrCards`、`#wrTitle`、`#wrSub`、`#wrTake`，并统计 C/R/E/L 数量。
- 传说演出：`#wishReveal` 加 `legend`，`#wrFlash` 全屏闪金、stage shake，`sfxFlush(2)`。
- 跳过：`#wrSkip` 在蓄力态立即揭晓；`#wrTake` 与遮罩点击在蓄力态也会立即揭晓，揭晓态才关闭。
- 性能兜底：`wishFxReduce` 读取 `prefers-reduced-motion`，开启时前摇压到 30ms。
- 关键 DOM：`#wishReveal`、`#wrCards`、`#wrTitle`、`#wrSub`、`#wrTake`、`#wrKicker`、`#wrSkip`、`#wrCharge`、`#wrChargeTitle`、`#wrChargeSub`、`#wrFlash`。
- 关键 JS：`playWishReveal`、`wishRevealNow`、`closeWishReveal`、`wishDraw`、`wishRevealCards`、`wishBestRarity`、`wishRarityCounts`。

#### 6.10.3 聊天头像（`.86` 已实现）

- 数据源：公开资料 `ls_profile.skin`（便灵皮肤 id）。
- `primeChatAvatars()` 通过 `CloudAuth.profileGet(uid)` 预取最多 8 个 uid 的 `skin`，缓存到 `CHAT_AV_CACHE`；返回后 debounce 140ms 刷新聊天。
- `chatAv()` 对非自己用户优先渲染 `skinIcon(skinById(skinId))`；没有资料时回退到 deterministic emoji + 背景色，不出现空白方块。
- 世界/房间消息 `chatBubbles()`、私聊列表 `renderDmList()`、玩家卡片 `renderPlayerCard()` 共用同一套头像。
- CSS：`.cav.cav-sk img`、`.dm-item .cav.cav-sk img`、`.pc-ava.pc-ava-sk img` 让皮肤图填满圆形头像。

### 6.11 聊天 / 联机

- 后端表 `ls_chat`、`ls_room`；支持世界/房间聊天、私聊收件箱、组队房间（最多 4 人）。
- 用户要求“聊天只有一套”，不要多套重复入口。
- 房间为房主权威，成员轮询同步。

### 6.12 任务 / 日常 / 成就

- `DAILY_DEFS` 日常定义、`QUEST_DEFS` 任务定义、`NPC_TASKS` NPC 任务、`TOWER_NPC_QUESTS` 塔 NPC 任务。
- 任务中心面板 `task`，`TASK_CATS` 共 7 个页签：签到 / 新手 / 主线 / 每日 / **周常活动** / **成就墙** / **看视频领奖**。三者均复用现有 `task-tabs`、页签红点、点击委托，**没有新建面板或导航入口**。
- 设计上应作为引导玩家接触新系统的轻量入口，不要变成第二套经济。

**成就墙（`.109`）**：`ACH_DEFS` 19 个成就分 5 类，`achValue(m)` 全部映射到既有生涯计数（`life.*` / `towerBest` / `wishTotal` / `lv` / 科技数 / 便灵数），**零新增埋点**；`achClaimed` 一次性永久领取、防重复，存档字段 `ach`。

**周常活动（`.109`）**：`weekKey()` 按 ISO 自然周产出 `YYYY-Www`，`WEEK_POOL` 6 个目标用周种子轮换 4 个，`weekPlan()` 组本周计划。进度用「入周基线差值」——`weekly.base` 快照 life 各计数，`当前 - 基线` 即本周进度，**不侵入任何动作代码**，跨周自动重置；全勤额外奖 2 璀璨 + 500 币；存档字段 `wk`。

**看视频领奖（`.110`）**详见 6.15。

### 6.13 转生 / 排行榜 / 设置

- 转生 `rb`：`RB_GROUPS` 分组加成，重置换永久收益。
- 排行榜 `rank`：Lv.14 开放，读 `ls_best` / `ls_profile`。
- 设置 `set`：账号、邮箱绑定、云存档、音效、赞助入口、诊断。
- 调试 `dev`：仅管理员可见。
- 转生同时使挑战塔每层额外 +10%（`towerFloorRuntime`），详见 6.8。

### 6.14 自动用药预设（`.102`）

- 状态：`autoPotion = { on, hpAt, cleanse, mana, buff }`，归一化函数 `autoPotionFrom`（`hpAt` 钳制 0.15~0.95）。
- 触发：`autoPotionTick(b)` 在 `battleTick` / `battleGroupTick` 每回合开始前执行，遍历 `potion1`/`potion2` 快捷槽，按 `potion.kind` 判定：净化（中毒时）、补蓝（爆发技且蓝低）、回血（HP 低于回血线）、开场增益（第 1 回合的 atk/guard 药）。走 `usePotionItem(id, true, b)` 的 silent 分支，不刷 toast、不重复渲染面板。
- `usePotionItem(id, silent, battle)` 第三参数为**可选战场**：自动用药传入当前 `b`，手动使用（`useBattlePotion`）仍走全局 `towerBattle`。
- 持久化：本地读档 `o.autoPotion`、云合并跟随较新主档整体继承、云加载 `d.autoPotion`、`SAVE_KNOWN_KEYS` 白名单、自愈兜底、账号重置均已接线。
- UI：装备面板快捷栏下方 `.arx` 预设区（开关 / 回血线 35-55-75% / 净化 / 补蓝 / 开场增益），事件委托 `data-auto-toggle`、`data-auto-hp`、`data-auto-flag`。
- 产出端：`TRAIT_DROP` + `battleConsumableDrop`（见 6.8），保证自动用药的持续消耗有稳定来源。

### 6.15 激励视频变现闭环（`.110`）

- **背景**：原代码只有 `config.v3.js` 的 `ADS` 图片广告位（`BANNER` / `INTERSTITIAL` / `OPEN` / `REVIVE`，`IMAGE`/`LINK` 均为空），无真实广告 SDK、无激励回调、无发奖、无防刷。本版从零搭**平台适配层**，一次实现双环境通吃。
- **入口**：`rewardAdPlay(slotId, onDone)`。检测到 `wx.createRewardedVideoAd` 且 `ADS.REWARD_UNITS[slot]` 有 ID → 微信小游戏真实流量主（`onClose` 且 `res.isEnded` 才发奖，`show()` 失败自动 `load()` 重试）；否则 → H5 演示 overlay（5 秒倒计时后领取按钮才可用，防秒点）。填 ID 即切真实，**不改 `game.js`**。
- **4 个统一激励位** `REWARD_SLOTS`（配置化奖励，各有每日上限）：

  | 激励位 | 奖励 | 每日上限 |
  |---|---|---|
  | 免费结伴 | 免费抽 1 次（复用 `wishRollOne`，不扣璀璨） | 3 |
  | 挂机加成 | 领 10 分钟挂机产出（`idleSummary().perMin * 10`，走 `addToilet` 受容器上限截断） | 3 |
  | 战斗复活 | 复活药水 ×1（`addItem`，战斗内自动复活，不动战斗状态机） | 2 |
  | 签到翻倍 | 今日签到资源奖励再领一份（只发资源字段，不重复发皮肤/新手套） | 1 |

- **发奖与计数分离**：`rewardGrant(slotId)` 统一发奖（复用 `wishRollOne` / `addToilet` / `addItem` / `applyReward`）；`rewardAdConsume(slotId)` 只在确认看完后计一次数。
- **防刷**：每日上限 + 跨天自动清零 + 存档 `rad:{day,used}` 两处恢复仅认 `rad.day === todayKey()` + 签到翻倍前置（今日必须已签到）+ 播放前剩余次数校验。**故意不计入顶部常亮红点**（否则每天 9 次一直亮，打扰玩家），页签内小圆点提示。
- **UI**：任务中心「看视频领奖」页签（4 卡 + 每日进度点）+ 演示层 `rewardOverlay`。真机发现所有 `.overlay` 同为 `z-index:200` 靠 DOM 顺序，演示层会被 `menuOverlay` 挡住导致领取按钮点不了 → 已给 `#rewardOverlay` 单独提到 `260`，并补契约测试。底部文案「游戏免费、无广告」已改为「无强制广告」。
- **待外部条件**：`ADS.REWARD_UNITS` 4 个 ID 与微信小游戏运行环境；验收步骤见 **12.3**。

### 6.16 进行中卡片进度可视化（`.111`）

- **痛点**：科技/制作"进行中"的卡片沿用锁定态渲染，费用在入队时已扣，余额变 0 后仍显示「🔒 可用便便不足 / 缺X / 可做0次」，让玩家误以为没开始；且卡片无进度、不知道去哪看。
- **修复**：`techCardHtml` / `renderVesselChainCard` / `renderChainCard` 计算 `busy = 研究中 || 排队中`，busy 时 `reason` 强制为空、按钮换成状态标签；抽出 `techProgressHtml()` 在卡片内渲染真实进度条 + 「研究中 XX · 去队列 ›」/「排队中·第N位」，整卡带 `data-qgo`。制作卡片同理（`makingJob`），制作中禁用按钮、隐藏自动按钮、显示「制作中·剩余」。
- **跳转**：`cardGotoQueue()` 打开队列面板（`openMenu('queue')`），科技/制作面板的 click 委托拦截 `.tech-card.running[data-qgo]` / `.craft-card.making[data-qgo]`，按钮操作优先不误触。`paintQueueVisuals()` 每秒同步卡片内嵌进度条。
- **启动空数据闪烁**：根因是 `#boot` 的 CSS `bootAutoOut .6s ease 7s forwards` 会绕过 `hideBoot()` 内的 `bootGateDone` 判断强制淡出，云档没到就露「累计便便 0」。已移除该动画（加载页只由 JS 闸门控制），兜底 4s→8s 且放行前 `refreshSaveView()` 重绘。正常路径 `applyRemoteSave` → `refreshSaveView()` 已含全套 `render()`。

### 6.17 统一提示层：纯文本奖励 + 分行队列（`.112`）

- **乱码根因**：`taskRewardLabel()` 给任务面板用的是 `brilliantIcon()` / `coinIcon()` / `bagItemDef().icon` 拼出的 **SVG HTML**；`claimDailyTask()` 把它塞进 `toast('领取 · ' + ...)`，而 `toast()` 用 `textContent` 渲染，结果是源码样式的乱码。同类问题：「制作完成」banner 直接拼 `outDef.icon`。
- **修复**：新增 `taskRewardText()`，只输出「璀璨便便 ×2 · 便便币 ×150 · 挑战塔门票 ×1」这类纯文本给 toast；任务面板的 `taskRewardLabel()` 保留图标版不变。banner 的制作完成文案改用 `outDef.name`。`plainNotifyText()` 在 toast / banner 入口兜底剥掉 HTML 与常见实体，防止以后再把图标拼进纯文本提示。
- **闪退根因**：toast 是单一 DOM + `clearTimeout` 覆盖式计时，1.7 秒就淡出；战斗胜利先弹「打赢了！+X 便便」，紧接着 Boss 掉落再弹一条，前一条瞬间被冲掉；`applyReward()` 每项奖励还各发一条，进一步刷屏。
- **修复**：toast 改成 `toastLines` 队列，最多同时 3 行、每行 3.4 秒、相同文案 800ms 内合并续时；`applyReward()` 把皮肤/璀璨/便便币/材料合并成一条「获得 · ...」；banner 动画与 JS 计时同步延长到 2.2 秒。CSS 加 `.toast-line + .toast-line` 分隔线。契约测试 `tests/toast-feedback.test.mjs` 6 项，全量 240/240 绿。

### 6.18 奖励数字链路：源头取整 + 统一 fmt（`.113`）

- **痛点**：用户反馈"击败获得便便币出现好多小数点的数字"。取证 `22 * 1.4 === 30.799999999999997`（22 是 `TOWER_FLOORS` 里真实存在的 rr）。
- **根因（账实不符）**：`addRaw()` / `addToilet()` 都用 `clampInt`（`parseInt` 截断），但**提示与日志显示的是未经取整的原始浮点**。两处浮点来源：① 探索精英战构造 `rr: fl.rr * (opts.elite ? 1.4 : 1)`；② 挂机 `made` 由 `Math.floor(elapsed/step) * helperCount() * 多个倍率` 连乘得出。结果：实际入账 30，提示显示 `30.799999999999997`。
- **修复（从源头而非只改显示）**：`rr` 改 `Math.round(...)`，`made` 改 `Math.floor(Math.min(n, room))`，保证"实际入袋 == 提示数字"；显示层统一走已有 `fmt()`（`Math.floor` + 千分位 / 万亿），覆盖战斗胜利日志与 toast、组队结果卡/日志/事件/toast 4 处、离线弹窗 `offMade`、`autoMsg()` 与代班 banner。
- **经验**：凡是"入账走 clampInt 截断、显示直接拼原值"的链路，倍率一多必然出现长小数且账实不符；应在产出计算处取整，显示统一走格式化函数，而不是在 toast 里单独打补丁。契约测试 `tests/reward-number.test.mjs` 5 项（含浮点取证与 `fmt` 行为），全量 245/245 绿。

### 6.19 激励视频平台适配层双端化 + TapTap 包体（`.114`）

- **背景**：12.4.1 评估确认 B 路径「API 几乎同构、无 UV 门槛」，用户问复杂度与能否代做；技术侧全部落地，账号侧仍归主体。
- **适配层**（`game.js` 广告区，约 14500 附近）：`hasTapRewardAd()` 探测容器注入的 `tap.createRewardedVideoAd`；`hasRealRewardAd()` 统一判定（TapTap 免 ID / 微信需配 ID）；`tapRewardAdFor()` 全局单例、`orientation:'portrait'`、**不传广告位 ID**；`rewardAdFor(slotId)` = `tapRewardAdFor() || wxRewardAdFor(slotId)`，**TapTap 优先**避免审核看到演示层。
- **健壮性**：`rewardAdPlay` 加 `settled` 防 close/fail 重复结算、`offClose` 注销避免跨次累积；`onError` 把端侧错误码归一为数字（iOS 字符串 / Android·PC 数字且 `errno=-1`），仅记录到 `rewardAdLastErr`，由 `show()`/`load()` Promise 链决定重试或失败；最终失败给「广告暂时不可用，请稍后再试」，不再误报「未看完视频」。任务中心文案改 `isReal` 平台无关。
- **包体**：`scripts/build-taptap-h5.sh` 用 `main.<VER>.html` 单页直出 `game/index.html`（**不套 iframe 凭据桥**，iframe 独立 window 拿不到 `tap`），自动收集相对路径资源 + 整目录美术 + 版本指针，自校验顶层仅 `game/`、入口存在、无路径穿越、≤300MB。实测 457 文件 / 20.4MB；产物加进 `.gitignore`。
- **经验**：跨平台激励视频不要把平台判断散在 UI 与播放两处，用「能力探测 + 统一工厂 + 一个 finish/fail 收敛点」；单例语义差异（微信按广告位多实例 / TapTap 全局单例）必须在工厂里吸收。`main.<VER>.html` 全相对路径引用是能低成本出包的关键前提。
- 契约测试 `tests/tap-reward-ad.test.mjs` 11 项 + `tests/taptap-package.test.mjs` 8 项，全量 **264/264** 绿。详见 **12.4.1** 的账号侧清单。

### 6.20 存档身份闸门与可见性加固（`.115`）

- **问题模型**：三条路径（刷新 / 重新登录 / 退出登录）共用判定点 `auth.uid() == ls_users.anon_uid`（0002 的 `ls_save_own` RLS 用 `ls_owns_save()` 校验）。uid 换绑后 `savePull()` 读空、`doCloudPull` 末尾落 `cloudSwitchTo(u)` 写空白档 → 玩家看到「没重置却归零」，**云档其实还在**。详见第 12/13 节排查记录。
- **L1 权威校验**（`cloud.v5.js`）：`identityCheck()` 调 `ls_me_uid()`（该 RPC 自 0002 起已授权给 anon，但前端从未调用），返回 `{ok,user,bound,local,matched,reason}`；`doCloudPull` 只在拉档为空时调用，避免与静默重登的时序冲突。
- **L0 禁写**（`game.js`）：`identityBroken` 为真时 `cloudPush()` / `profileSoon(true)` 直接拒写；`syncAccount()` 不删 `ls_save_v1`，且删档前先备份到 `ls_save_backup`；`cloudSwitchTo()` 从自动调用改为**仅玩家确认后**调用。`identityBlocked()` 弹「账号需要验证」，写明服务端绑定情况与 `saveBrief(本机)`，`identityRetrying` 避免重试后再失败反复弹框。
- **L2 有限自愈**：`repairIdentity(3)`（退避 500/1000/1500ms）替代单次 `repairSaveOwnership()`，`savePull()` 与 `tryAutoLogin()` 均接入；`tryAutoLogin` 遇「密码错误/用户不存在」不重试。`retryIdentity()` 提供显式入口：修身份 → `doCloudPull` → 解除 `identityBroken`；无凭据时提示退出重登，不改任何数据。
- **第 1 条 可见性**：设置面板 `setPane-game` 新增 `syncState` / `syncNote` / `forceSave` / `cloudRefresh`；`renderSyncState()` 由 `refreshSaveView()` 与 10 秒定时器驱动；`cloudPush` 成功记 `lastSyncAt`、失败记 `lastSyncErr`，统一 `done()` 收尾并解除身份锁。「刷新云端」走完整 `doCloudPull`（含冲突判定），不是裸 `savePull`。
- **第 2 条 写明覆盖对象**：`saveBrief(o,label)` 输出 `累计 / 容器 / 科技数 / 塔层 / rev / 多久前`，用于存档冲突、账号在别处游玩、账号需要验证、云端还没有存档四处确认。
- **第 4 条 rev 优先**：`chooseNewerSave()` 先比单调 `rev`（与 `savePush` 的 `baseRev` CAS 同序列），无 rev 才用 `SAVE_TIME_TOLERANCE=2000` 的墙钟兜底；`localTime`、`now` 都补上本地 rev。设备时钟漂移不再能把"较新时间"指错档。
- **参考来源**：Melvor Idle（`Force Save`、覆盖前写明、云档刷新、存档损坏可见错误）、AFK Arena（服务端权威 = 架构层面消灭冲突，对应未做的 L4）、Cookie Clicker（导出/导入兜底）、Egg, Inc.（上限资产化，本项目不适用）。**不抄** Melvor 的"本地/云端双列表由玩家自己选"——官方 2022 年承认这是覆盖事故重灾区。
- **未做（2026-12-14 用户决定暂缓）**：L3 密码恢复 RPC（需新建数据库函数）、L4 服务端权威（需重写认证并迁移账号）。原写作「受 token 约束」，但 token 已于 2026-12-14 根治（改用长期有效的 service_role key），现约束是改动本身的风险与收益：`.115` L0–L2 + `.120` 导出码已覆盖大多数丢档场景，L3/L4 属增强而非救火，用户评估后先不做。玩家可见的导出/导入字符串已于 `.120` 完成（见 6.25）。
- 契约测试 `tests/save-identity-guard.test.mjs` 13 项（含 `chooseNewerSave` 真实执行断言），更新 2 条旧断言；全量 **277/277** 绿；真机探针 0 pageerror，身份失效场景确认 `cloudSwitchTo` 空白档未写入。

### 6.21 装备链与制作链解锁对齐（`.116`）

- **取证结论（用真实定义 vm 求值，非目测）**：`EQUIP_ITEMS` 150 件、可掉落 125 件、`EQUIP_SETS` 38 套；单件数值 = `equipSetById(it.set).slots[it.slot]` × `equipLevelCurve(装备强化等级)`，`equipLvOf` 默认 1。以综合强度分（生命×0.02 + 攻击 + 防御/法强×0.8 + 暴击×8 + 速度×2）比较同槽位 Lv.1：`need=100` 的 10 件平均比 `starter` 新手套低 **2.44** 分、`need=300` 低 0.42、`need=500` 高 1.14、`need=800` 高 3.30。**新手套数值高于一整档掉落装，是设计倒挂**；同时 `towerBattleWin` 的 `EQUIP_DROPS` 只过滤 `craftOnly`，`need` 完全不参与筛选，旧取模起点让玩家前期连掉弱装。
- **不掉垃圾**（`equipDropCap` / `equipDropPick`）：档位 `100 + floor(层号×7)` 封顶 800，与 `gearbox` 的 `need` 语义对齐；候选只取「未拥有 + 当前档位内」，排序优先 `gain > 0`（比当前同槽位穿戴更强）、再高档位、再高强度。**不动任何套装基础数值**，避免影响已上线战力与塔层平衡。
- **给装备一个去处**（`equipSalvageInfo` / `equipSalvage`）：多余装备可分解为**所属套装的强化核心**（`EQUIP_SETS[].core`），回报随 `need` 档位递增（100→2 … 800→16），回流制作台「强化」页形成循环。二次确认写明将失去什么/得到什么；新手套、穿戴中的、唯一一件、无核心套装一律不可分解；分解后清掉 `equipLv` 残留。背包弹层加 `bag-pop-btn.salvage` 与 `bag-pop-cmp` 对比块，用 `equipVerdict` / `equipDeltaText` / `equipSetDesc` 直接给「比当前更强 / 比当前稍弱 · 可分解换强化材料 / 换上后 攻击 -1」。
- **制作链错位根因**：`TECH_NODES` 只有 `cost` + `req`（`techLockReason` 也只查前置与余额），**没有等级门槛**；而 `RECIPES` 40+ 条带 `lvNeed:16~41`，`.109` 又加了梯度锁。旧 `recipeUnlocked()` 不查 `lvNeed`，只靠 `craftTimes()` 返回 0 隐式禁用，导致自动制作计划静默挂着、锁定卡还显示「缺 X · 可做 0 次」，玩家「升完科技发现用不了」且不知为何。
- **统一到一处**：`recipeUnlocked` / `recipeLockReason` 同时纳入 `lvNeed`（原因写明当前 Lv.）；`recipeLockReason` 改用 `techById(r.tech)` 取科技名（原 `recipeById` 查的是配方表，恒返回 undefined，提示显示内部 id）；`techAfterHint()` 在科技卡片提前写「研究后 · 制作需 Lv.X」（取该科技解锁配方的最低 `lvNeed`，已解锁/进行中不显示）；`renderCraftPanel` 用统一 `locked` 态替代 `gLocked`，禁写/灰化/隐藏自动按钮/锁定态不误报缺料，改显「尚未解锁」。
- **未做**：没有削弱新手套、没有提升低档套装数值、没有让掉落装备继承强化等级（追赶机制），这三项都会动战力平衡，留作后续数值评估；`need` 与 `lvNeed` 命名相近但语义不同（装备档位 vs 配方等级），重构时勿混。
- 契约测试 `tests/equip-salvage-drop.test.mjs` 10 项 + `tests/recipe-level-gate.test.mjs` 7 项，更新 `busy-progress-boot` / `recipe-gate` 各 1 条旧断言；全量 **294/294** 绿。真机探针 0 pageerror：档位 [100,170,450,800,800]、第 0 层掉 `need=100` / 第 100 层掉 `need=800`、分解流程「装备 2→1、塔尘 0→2」、科技名「压缩成型技术」、等级原因「需角色 Lv.22（当前 Lv.5）」、after-tip「研究后 · 制作需 Lv.3」真实渲染。

### 6.22 引导可见性：来源角标 + 任务智能落地 + 长线一次性提示（`.117`）

- **选题依据**：用户「继续自我迭代和评价并优化」。对照第 12 节 P2 清单，第 14/15 条（周常/成就缺侧栏角标、长线系统缺引导）是仅剩的**零外部依赖、纯前端可交付**项；变现与数据库均卡外部条件，先做这个。
- **取证结论**：任务入口原有的 `.rail-count` 总数是 `taskReadyCount()`，已含 `achReadyCount()` + `weeklyReadyCount()`，但**不含 `rewardReadyCount()`**；玩家看到的只是「任务 9+」，默认落在「新手任务」页签，成就/周常的页签内小圆点 `.task-tab-dot` 藏在深处，等于没提示。而 `rewardReadyCount()` 恒等于 4（4 个每日激励位），若纳入侧栏来源会导致角标永久常亮——初版确实这么写，自评时发现并修掉，契约测试用 `rewardCalls === 0` 锁死。
- **来源识别（`game.js`）**：`taskReadySources()` 只返回 `{id:'weekly'|'ach', name, short:'周'|'成', cls, n}`，按周常优先（会过期）排序；`taskReadyFocus()` 取首个，`taskReadyTitle()` 生成完整 title。明确不纳入签到与看视频的理由写进代码注释，重构时别"顺手补上"。
- **侧栏角标**：`buildRail()` 的 task 按钮输出 `<i class="rail-src k-weekly|k-ach">周|成</i>` + `title="任务 · 周常 N 个可领 / 成就 M 个可领"`；`railSourceBadge()` 抽成独立函数，`updateRailTaskCount()` 末尾调用，领奖后刷新时不会残留旧角标。`game.html` 加 `.rail-src` 两种配色与 340px 窄屏 `right:0` 避让。
- **智能落地**：`openMenu()` 记录 `prevPanel`，仅当 `p.id === 'task' && prevPanel !== 'task' && (tutDone || tutReplay)` 时用 `taskReadyFocus().id` 覆盖 `taskCat`，并延迟 380ms toast「周常活动 · 2 个奖励可领」。三个约束缺一不可：引导期间必须落到签到页；`refreshRail()` 在 overlay 打开时反复调 `openMenu(curPanel)`，若不查 `prevPanel` 会把玩家手动切换的页签拽回去；toast 错开面板渲染。
- **长线一次性提示**：新增 `LS_SYS_TIP='ls_sys_tip_v1'`（本机 localStorage，**不进云存档**，因为它只是 UI 引导不是游戏进度）、`sysTipOnce(id,text)`（seen 判定 + 写盘 + 延迟 1100ms toast）、`SYS_TIPS` 五条：tower 机制怪与克制药水、bag 自动用药、equip 多余装备分解、task 三个页签入口、queue 组队行可跳回房间。`openMenu()` 末尾只在 `tutDone && !tutReplay` 时调用 `sysTipFor(p.id)`，避免与新手引导和面板自身 toast 叠屏。
- **验证边界**：`tests/onboarding-visibility.test.mjs` 7 项，其中 `taskReadySources` 与 `sysTipOnce` 用 `vm` 真实执行（不是只查源码字符串），其余查渲染分支与样式；全量 **301/301** 绿。`check-consistency.sh` 静态 8/8 OK，数据库项仍因 token 失效 FAIL。**本轮没有真机探针**：本机 `browser-use` CLI 未安装（已试 `browser-use doctor` → command not found），所以角标的实际排布与 toast 时序未做真机确认；接手者若有浏览器环境，重点看窄屏 320/340px 下 `.rail-src` 是否与 `.rail-count` 重叠、以及进入任务中心时两条 toast 是否叠屏。**已于 2026-12-14 补验**：`scripts/probe-narrow-ui.mjs`（Playwright + 系统 Edge）在 320/340/375/390px 四档打开真实面板后实测，角标互不重叠且不越按钮右边界、toast 三行不叠屏且在视口内、关键元素无横向溢出，17/17 PASS。注意 `#menuRail` 在 `#menuOverlay` 内，未打开面板时整层 `display:none`、`getBoundingClientRect()` 全 0 是正常态，探针必须先点开面板再测几何。
- **未做**：没有给「看视频领奖」加侧栏常亮角标（刻意）；没有把长线提示写进云存档（跨设备会各提示一次，可接受）；没有做限时/节庆活动、回归奖励、收集进度可视化（第 13 节第 3/4/5 条，仍为可选增强）。

### 6.23 收集进度可视化：图鉴「下一件从哪来」（`.118`）

- **选题**：用户问「接下来做什么」，给出四个选项后选了「收集进度可视化」。变现与数据库仍卡外部条件，这条是纯展示层、零数值风险。
- **取证结论**：`renderGachaBox()` 已有「已收集 X/33」，`equipBookHtml()` 已有「X/115 件」且每行 `have/5`；但玩家只知道"差几件"，不知道去哪拿。两个硬编码还埋了雷：标题 `/115`、入口按钮「套装图鉴 · 23 套」，新增套装后都会过时。`EQUIP_ITEMS` 先声明 25 件再用 `push()` 追加 `os_`/`uni_`，取证测试必须整段执行才拿得到全量（只截数组会得到 25 件）。
- **便灵（`game.js` / `game.html`）**：`SKIN_FREE_SOURCE` 显式列出三种可直送来源（classic 初始 / shades 签到第 3 天 / lava 新手任务 Lv.10）；`skinFreeHint()` 过滤出仍未拥有的，`nextSkinHint()` 组合成「还差 N 只 · 结伴优先抽未拥有的 · 可直送：X 等 N 种」。准确性依据：`drawSpirit` 的 `fresh = pool.filter(未拥有)` 会让抽卡优先给新便灵，所以这条提示是真能执行的，不是空话。文案只取第一个可直送目标，避免窄屏挤成三行。
- **套装（`game.js` / `game.html`）**：`equipSourceText()` 按 `it.set` / `it.craftOnly` / `it.need` 推导来源——`starter` 是签到第 1 天；`craftOnly` 是制作台且 `need>0` 时写明角色等级（**这里的 `need` 是 Lv.，不是档位**）；可掉落装按 `equipDropCap(f) = 100 + floor(f×7)` 反推 `ceil((need-100)/7)` 层。全部按槽位顺序（武器/头/甲/鞋/符）取第一件未拥有，集齐显示「这套已集齐 N 件」。
- **串成主线**：来源按钮复用 `#equipBody` 已有的 `[data-panel-go]` 事件委托（`openMenu()` 直达 craft / tower），不新增绑定、不改事件结构。新手套刻意不给按钮：它要走签到页签，而 `.117` 的任务智能落地可能把玩家带到周常/成就，纯文本更稳。
- **验证边界**：`tests/collection-progress.test.mjs` 6 项，其中 `equipSourceText` 用真实装备定义 vm 执行并断言 need=100→第 0 层、need=800→第 100 层、craftOnly→需 Lv.N；`nextSkinHint` 用注入的 4 只便灵验证集齐前后文案。全量 **307/307** 绿。`check-consistency.sh` 静态 8/8 OK，数据库项仍因 token 失效 FAIL。**本轮没有真机探针**：本机 `browser-use` CLI 未安装；接手者若有浏览器环境，重点看窄屏 320px 下 `.gacha-next` 两行文案与 `.setbook-next` 来源按钮是否溢出，以及点击来源按钮后是否正确落到制作台/挑战塔。
- **未做**：没有把便灵来源按钮接到签到/任务页签（同上，怕被智能落地带偏）；没有给图鉴加筛选后的进度分母（当前是全量 X/Y）；限时/节庆活动与回归奖励已在 `.119` 完成（第 13 节第 3/4 条，见 6.24）。

### 6.24 留存第二曲线：回归礼包 + 每日限时补给（`.119`）

- **选题**：`.118` 交付后按交接文档全局判断继续推「留存第二曲线」。零外部依赖、纯前端，不改任何掉落率与战力数值，也不新增页签/弹窗——都挂在「每日任务」页签顶部。
- **回归礼包（`game.js`）**：`RETURN_TIERS` 三档（≥2 天 raw400+1 璀璨 / ≥7 天 raw1200+3 璀璨+成长箱 / ≥14 天 raw3000+6 璀璨+结伴符+结晶）。资格由 `returnGiftOnBoot(awayMs)` 写入：必须用 `settleOfflineAfterBoot()` 里 `settleAuto()` 返回的 `awayMs`，不能用墙钟重算——云档拉取会改写 `lastAutoAt`，重算会把真实离开时长算丢。判定必须在 `applyAuto()` 之前。
  - `pending` 资格**只升不降**：回来当天没领，隔天短暂上线不会把 7 天档冲成 2 天档；领取后 `last=todayKey()`，当天不再触发。
  - **进云存档**：`rg:{last,tier,pending}` 写进 `serialize`，`mergeSave` 领取日取更晚、资格取更高档（`tierMin`），`applySaveToMemory` 也保留本机更高档资格——防换设备重复领同一档。老档无 `rg` 时不补发资格。
- **每日限时补给（`game.js`）**：`TIME_WINDOWS` 两个窗（11–14 午间 raw200+冲剂 / 18–21 晚间 raw300+碎片×2），`timeWindowState()` 返回 `open/wait/got`，在线即可领、不做任务。记录只在本地 `ls_time_gift_v1`，**不进云存档**（跨设备各刷一份没有意义），跨天 `timeGiftEnsureDay()` 清零，改本地时间不能重复领。
- **角标一致性（自评修掉）**：第一版把两张卡计入 `taskReadyCountForCat('daily')` 让侧栏角标亮起，但「领取全部」只领日常任务，会出现「角标 3 个、点了只领 1 个」。改为 `claimAllTasks('daily')` 里把回归与开放中的限时补给一起领，文案从「N 个每日任务奖励」改为「N 项每日奖励」，并有契约测试锁定。
- **验证边界**：`tests/retention-gift.test.mjs` 11 项（vm 真跑分档、资格只升不降、时间窗三态；静态核对云档合并与一键领取）；`conservation.test.mjs` 的 `mergeSave` 沙箱补了 `returnTierById` 桩。全量 **318/318** 绿。**本轮没做真机探针**：本机 browser-use CLI 未安装。接手者重点看两处——① 把系统时间调到 12:00 / 19:00 后限时卡是否变绿且按钮出现；② 用离线模拟接口制造 ≥2 天离线，回到游戏后回归卡是否出现、点领取后只弹一次奖励；③ 领完后刷新，角标不应残留。

### 6.25 存档导出 / 导入码与撤销（`.120`）

- **定位**：`.115` L0–L2 解决「身份失效导致静默归零」，本轮解决「玩家想自己留一份、换设备/清缓存后能拿回来」。不是云存档的替代，而是最后一道玩家自控兜底。
- **编码格式**：`LS1.<FNV1a 校验和 36 进制>.<base64>`。JSON 先 `unescape(encodeURIComponent(json))` 转 UTF-8 字节再 `btoa`——直接 `btoa` 中文会抛 `InvalidCharacterError`。校验和用 FNV-1a 32 位，仅防「复制漏一半」，不是防篡改（存档本就在本机）。
- **导出**：`exportSaveCode()` 直接序列化 `buildSaveObj()`，不另造字段结构，因此新增系统自动纳入。优先 `navigator.clipboard.writeText`（需安全上下文），失败降级为 `prompt` 展示可复制文本，不让玩家对着按钮干瞪。
- **导入（`game.js`）**：`importSaveCode()` 依次校验前缀 / 2MB 上限 / 校验和 / base64 解码 / JSON / 非空进度，再 `migrateSave → selfHealSave` 自愈，不裸信外部字符串。确认走项目内 `askConfirm()`（`cloud-conflict.test.mjs` 有硬约束：存档相关禁止原生 `window.confirm`，只允许制作确认那一处）。
- **撤销（自评补强）**：单份备份写独立 key `ls_save_backup_v1`，导入成功后显示「撤销上次导入」；撤销确认后 `applyRemoteSave(bak)` 回到导入前进度，随后删备份（只保留一份，防无限反复回滚）。备份按钮 `hidden` 状态随备份是否存在刷新，重开设置也能看到。
- **不主动推云**：导入后**不调用** `cloudSaveNow/cloudPush`。这是刻意选择——本地导入档可能比云端旧，自动推会把旧档灌进正式存档。玩家确认无误后自行点「立即同步」。
- **验证边界**：`tests/save-code.test.mjs` 10 项，用 Node 全局 `btoa/atob` 在 vm 里真跑往返（含中文字段），并覆盖截断 / 错前缀 / 错校验和 / 超长 / null / 数组 / 空进度等各类损坏输入。全量 **328/328** 绿。**本轮无真机探针**：剪贴板在非 HTTPS 环境的降级、`askConfirm` 弹层与导入框在窄屏的排布需交接后复核。

### 6.26 文档与技术债清理（`.120` 之后，纯维护）

- **选题**：`.120` 交付后按第 13 节优先级推「文档与技术债清理」。**不改游戏代码、不发版、不动版本号**（仍 `.120`）。
- **git 垃圾清理（回收 133MB）**：`git count-objects -vH` 显示 `.git` 1023MB，其中 `size-garbage 132.79 MiB`——14 个 `.git/objects/pack/tmp_pack_*` 是历次 push 超时 / 断连留下的临时 pack（只读、git 明确标记为 garbage，非有效对象）。删除后 `garbage=0`、`.git` 降至 **890MB**，`size-pack` 保持 874.67 MiB 不变，证明没有误删有效对象。**零风险，不需要重写历史。**
- **剩余 875MB 为何不继续压**：有效 pack 是每版提交整份版本化快照累积的历史（`.89`~`.120`）。进一步压缩只能 `git filter-repo` / `filter-branch` 重写历史，会改写全部 commit hash 并需强推远端；本项目 push 本就不稳定，强推风险远大于收益，暂不处理。日常用 `git -c http.version=HTTP/1.1 push` 兜底即可。
- **旧文档归档**：`git mv HANDOFF.md docs/archive/HANDOFF.md`、`git mv docs/vault docs/archive/vault/`。git 记为 rename，历史完整可追溯，内容未删改；新增 `docs/archive/README.md` 写明归档范围与「唯一权威入口」。
- **断链修复**：`README.md` 原指向根目录 `HANDOFF.md`，改指 `docs/AI-交接文档.md` + `docs/release-log.md`；归档后的 HANDOFF 内部相对链接改 `../AI-交接文档.md`；交接文档 5 处旧路径 / 状态同步更新。`release-log.md` 里的旧路径是当时的事实，保留原文不改。
- **验证**：`git status` 全程按 rename 识别；无游戏代码改动，仍跑了一次全量 **328/328** 绿、静态一致性不变（本地 / 线上均 `.120`）。

### 6.27 节庆活动：月度轮换目标池（`.121`）

- **选题**：交接文档第 13 节留存线最后一项「节庆目标池」。此前 `.119` 已做每日时间窗 + 回归礼包，本轮补一个月度长周期的目标池，撑第二周留存。纯前端增量，不改掉落率、战力或已上线数值。
- **档期与轮换（`game.js`）**：`festKey()` 用 `YYYY-MM`，每月 1 号自动换主题（`FEST_THEMES` 12 个月名）；`festPlan()` 用月份字符串做种子，从 `FEST_POOL`（6 个目标）轮换 4 个。奖励比周常高一档（月周期长），全勤 4 璀璨 + 2000 便便币。
- **零埋点进度**：完全复用 `weekNow()` 的 6 个 lifetime 指标（craft / battle / exploreKills / bossRepeat / towerBest / wish），`fest.base` 在档期开始时锁快照，进度 = max(0, 当前 - 基线)，封顶到 goal。**与周常 `weekly.base` 相互独立**，同一份行为同时给两套系统计进度，互不污染。
- **存档（`fst`）**：`{ key, base, claimed }` 进 `buildSaveObj`；本地加载与云档落地都校验 `fst.key === festKey()`，跨月旧档直接重开基线并清空领取，防拿上月进度刷本月奖；重置路径同步清空。
- **顺手补修既有缺陷（自评发现）**：`mergeSave` 此前**从未合并 `wk`（周常）与 `ach`（成就）**，云档冲突时这两类领取记录会丢，可能导致跨设备重复领。本轮抽出 `mergeSched()` 统一处理：`ach` 取并集；周常 / 节庆同档期 `claimed` 取并集、`base` 取更小（进度算多的那份），跨档期整份取新期、旧记录不带入。真值验证两条路径均正确。
- **UI 与可见性**：任务中心新增「节庆活动」页签（复用 `task-card` 样式，暖金红 hero 区分周常绿）；领取 / 全勤按钮走既有委托；角标计数 `festReadyCount()` 接入总数与细分来源（优先级 周常 > 节庆 > 成就），任务引导文案补「节庆」。
- **验证边界**：新增 `tests/festival-events.test.mjs` 9 项，其中领取用例在 vm 里真跑 `claimFestival` / `claimFestBonus`（未达标拒绝、达标发一次、二次拒绝、全勤门槛、幂等），档期合并用真值验证同档期 / 跨档期两条路径；`conservation.test.mjs` 的 mergeSave 沙箱补 `WEEK_BASE_KEYS` / `FEST_BASE_KEYS` 桩。全量 **337/337** 绿。**本轮无真机探针**：本机 browser-use CLI 未安装；接手者重点看窄屏 320px 下 8 个任务页签的横向滚动、节庆 hero 文案是否溢出、以及角标「周/庆/成」三色在同屏时的辨识度。

---

## 7. 页面与 UI 结构

`PANELS` 13 个：

| id | 标签 | 说明 |
|---|---|---|
| `bag` | 背包 | 材料、消耗品、装备 |
| `equip` | 装备 | 五槽装备、强化、套装图鉴 |
| `skin` | 便灵 | 便灵列表、后勤、装备 |
| `tech` | 科技 | 科技树 9 组 |
| `queue` | 队列 | 行动队列 |
| `task` | 任务 | 任务中心 |
| `craft` | 制作 | 86 条配方、炼金、烹饪 |
| `tower` | 探索 | 10 区域地图 |
| `rb` | 转生 | 轮回转生 |
| `wish` | 结伴 | 抽卡 |
| `rank` | 排行 | 排行榜 |
| `set` | 设置 | 账号/存档/音效/赞助 |
| `dev` | 调试 | 仅管理员 |

UI 约定（来自用户偏好）：
- 全中文、极简、不要重复系统。
- 卡片只留“状态 / 数量 / 消耗 / 下一步入口”，不堆说明文字。
- 排版、画风、圆角、描边、色板统一。
- 面板打开不应遮挡关键常驻信息（队列是重点）。
- 抽卡、掉落、升阶等关键节点要有明确反馈与仪式感。

---

## 8. 存档与云同步

### 8.1 本地键

| 键 | 用途 |
|---|---|
| `ls_save_v1` | 主存档 JSON |
| `ls_best` | 本机最高分缓存 |
| `ls_combo_best` | 最高连击缓存 |
| `ls_skin` | 当前便灵外观 |
| `ls_save_owner` | 存档归属账号 |
| `ls_me` | 当前登录用户缓存 |
| `ls_tut_done` | 新手引导完成标记 |

### 8.2 云存档

- 表 `ls_save`，按 `uid` 一条记录，`data` 为整档 JSON。
- `data.rev` 单调递增修订号；`data._dev` 设备 id；`data._at` 写入时间。
- 冲突策略：云端 `rev` 大于客户端基线 → 返回 `conflict`，交玩家选择，不静默覆盖。
- 旧客户端不带基线时，用本地 `rev` 比较，绝不让旧档盖新档。
- 云端已有、本次未带的字段默认保留；重置/清档传 `replace:true` 才真正清空。
- 每 10 分钟写一次历史快照到 `ls_save` 的 `hist:<uid>` 记录，保留最近 3 份。

### 8.3 账号

- Supabase Auth 匿名登录 + 用户名/邮箱绑定。
- RPC：`ls_register`、`ls_login`、`ls_email_login`、`ls_bind_email`、`ls_claim_device`、`ls_get_best`、`ls_set_best`。
- 用户名密码在前端 SHA-256 + salt 后写入；邮箱走 Supabase Auth。
- 迁移 `0001_init_ls.sql`；`0002` 已执行（`ls_users` 直读关闭、`ls_save` 按账号隔离、设置页邮箱绑定）。

### 8.4 数据表

| 表 | 用途 |
|---|---|
| `ls_users` | 账号、密码哈希、邮箱、绑定设备 |
| `ls_meta` | 键值元数据（版本、公告等） |
| `ls_chat` | 世界/房间/私聊消息 |
| `ls_room` | 组队房间 |
| `ls_save` | 云存档与历史快照 |
| `ls_feedback` | 反馈/工单 |
| `ls_profile` | 公开资料（名字、便灵、等级、战力、塔层） |

---

## 9. 后端接口（`window.CloudAuth`）

> 源文件 `cloud.v5.js`，发版生成 `cloud.<VER>.js`。所有方法均返回 Promise；失败多数返回 `false` / `null` / `[]`，不抛异常到 UI。

### 9.1 账号

| 方法 | 作用 |
|---|---|
| `init()` | 初始化 Supabase 客户端 |
| `isCloud()` | 是否启用云 |
| `register(username, password, email?)` | 注册 |
| `login(identifier, password, remember)` | 用户名/邮箱登录 |
| `emailLogin(email, password, remember)` | 邮箱登录 |
| `bindEmail(email, password)` | 绑定邮箱 |
| `logout()` | 退出 |
| `me()` / `setMe(m)` | 当前用户 |
| `storageOk()` | 本地存储可用性 |
| `savedCred()` / `clearCred()` | 记住的凭据 |
| `autoLoginAllowed()` | 是否允许自动登录 |
| `claimDevice(username, password)` | 绑定设备 |

### 9.2 排行与元数据

| 方法 | 作用 |
|---|---|
| `pullBest(username)` | 拉最高分 |
| `pushBest(username, best)` | 推最高分 |
| `setBest(username, value)` | 设置最高分 |
| `resetBest(username)` | 清零 |
| `ranking(limit)` | 排行榜 |
| `metaGet(key)` | 读 `ls_meta` |

### 9.3 聊天与社交

| 方法 | 作用 |
|---|---|
| `chatList(limit, room)` | 拉消息 |
| `chatSend(text, room)` | 发消息 |
| `chatSelf()` | 当前聊天身份 |
| `chatInbox(uid)` | 私聊收件箱 |
| `fbSend(kind, body, contact)` | 发反馈 |
| `fbList(limit)` | 反馈列表 |
| `fbHandle(id, on)` | 处理反馈 |
| `profileGet(uid)` | 读公开资料 |
| `profilePush(data)` | 写公开资料 |

### 9.4 云存档

| 方法 | 作用 |
|---|---|
| `savePush(data, opt)` | 推存档；`opt.baseRev` 冲突基线，`opt.force` 强制，`opt.replace` 清档替换 |
| `savePull()` | 拉存档 |
| `saveClear()` | 删除云存档 |
| `deviceId()` | 设备 id |

### 9.5 组队房间

| 方法 | 作用 |
|---|---|
| `roomCreate(mode, floor, member)` | 建房 |
| `roomGet(code)` | 按码查房 |
| `roomOpen()` | 可加入房间列表 |
| `roomUpdate(id, patch)` | 更新房间 |
| `roomSelf()` | 当前身份 |

### 9.6 直接 PostgREST 约定

前端通过 `db.from(table).select/insert/update/delete` 访问；复杂逻辑走 `db.rpc(name, args)`。若新增服务端函数，必须同时：
1. 在 `supabase/migrations/` 加 SQL；
2. 在 `cloud.v5.js` 加封装；
3. 在 `release.sh` 发版前确认远端已执行迁移；
4. 更新本文接口表。

---

## 10. 美术资源

- 游戏实际引用目录：`assets/art`，450 个文件（`.87` 接入新素材后由 340 增至 450）。
- 新增 23 套装备图标：`assets/art/os_<set>_<slot>.webp`，115 张，384×384 RGBA。
- 命名规则：`os_` 前缀 = original spirit set；`<set>` 为套装 id；`<slot>` 为 `weapon/armor/head/shoes/amulet`。
- 其他资源按功能前缀：`item_*`、`skin_*`、`rg_*`（区域背景）、`mon_*`（怪物）、`ui_*` 等。
- `assets/generated/` 存设计源图、套装总览、`catalog_sets.json`、`sets_flat.csv`、`SETS_README.md`、资产 zip；已加入 `.gitignore`，不进仓库，但线上部署 `assets` 时会带上（游戏不引用）。
- 图标规范：透明背景、主体居中、留边一致、统一描边与高光；避免文字入图。

### 10.1 美术资产接入状态（截至 v2026.12.9.98 已全部接入，`.99`~`.110` 未再改美术）

旧版本曾记录“10 便灵 + 10 专属装备 + 50 消耗品有图无功能”，**该状态已在 `.87` 全部结清**，不要再当内容债处理。

| 资产 | 数量 | 现位置 | 代码状态 |
|---|---|---|---|
| 新便灵立绘 | 10 只 | `assets/art/s_<id>.webp`、`assets/art/lay2/<id>_0..3.webp` | 已写入 `SKINS`，接入抽取池/图鉴/后勤 |
| 新便灵专属装备 | 10 件 | `assets/art/u_<id>.webp` | 已写入 `EQUIP_ITEMS`，单件即成型 |
| 药水图标 | 25 个 | `assets/art/potion_*.webp` | `RECIPES` 已含 25 条药水配方 |
| 料理图标 | 25 个 | `assets/art/dish_*.webp` | `RECIPES` 已含 25 条料理配方 |
| 消耗品目录 | 50 条 | 配方数据已落 `RECIPES` | 不再是“仅目录未生成” |

`assets/generated/` 是设计源图目录，已 gitignore、本机可能不存在；游戏不引用它，缺素材时可用 `./scripts/fetch-generated-assets.sh` 从线上取回做参考，但功能不依赖它。

代码实测口径（可直接复核）：

```bash
./scripts/audit-content.sh
```

当前实测：**33 便灵 / 150 件装备（25 基础 + 10 专属 + 115 套装）/ 38 套（5 基础 + 23 `os_*` + 10 专属）/ 86 条配方**。`assets/art` 实存 450 个文件（旧记录的 340 已过时）。

接手后核对口径一律以 `audit-content.sh` 实测为准，不要再引用“23/140/28/35”这组旧数字。

---

## 11. 发版流程

> **先试玩，别频繁发版（2026-12-16 约定）**：日常改动一律先执行 `./scripts/deploy-preview.sh` 更新试玩通道，玩家直接打开原来的短地址 `https://kegaiisyou.github.io/la-shi/` 试手感（**不另配新地址**）；攒够一批、用户确认后再跑一次 `release.sh` 正式发版并出 TapTap 包。
> 试玩通道生成到仓库根 `main.preview.html`、`game.preview.js`、`cloud.preview.js`、`config.preview.js`（带批次时间戳绕缓存），git push 后由 GitHub Pages 发布，并把 `version.js` 临时指向 `/main.preview.html`；短地址外壳 `index.html` 原样不动，读 `version.js` 后加载试玩版。
> **不改** `version.json`、`LS_VER`、`ls_meta.version`；不出包、不写 release commit。发版自动回切：`release.sh` 会重新生成并 push 正式 `version.js`（指向 `main.<VER>.html`），无需人工切换。
> 凭据与存档同域互通；设置页有「试玩版」红字标识。契约测试 `tests/preview-channel.test.mjs` 锁定上述约束。

```bash
cd C:/Users/Administrator/CodeBuddy/拉屎
./release.sh 2026.12.9.110   # 版本号按 version.json 递增
```

`release.sh` 当前做的事（编号与脚本输出一致）：

1. `[1/6]` 语法检查 `game.js` / `cloud.v5.js`。
2. `[2/6]` 写入 `LS_VER`，并生成当版 `game.<VER>.js`、`main.<VER>.html`、`cloud.<VER>.js`、`config.<VER>.js`、`version.json`、`version.js`。
3. `[3/6]` 静态托管无需命令：版本化文件、`assets`、`vendor` 均在仓库内，push 后 GitHub Pages 自动发布（不再用 `tcb` CLI）。
4. `[4/6]` 调 `scripts/sync-version-meta.sh` 写 `ls_meta.version` 并读回校验；无密钥则打印 SQL 并 `WARN`。
5. `[5/6]` `git commit` + `git push`（Pages 发布入口）。
6. `[6/6]` 等待 Pages 构建（最多 120s）后校验 `main.<VER>.html` HTTP 200、`game.<VER>.js` 字节数、`version.js` 版本。

> **push 超时处理**：`.git` 已约 1GB（每版提交整份版本化快照），走 gh-proxy 时 HTTP/2 大包可能报 `HTTP 408` / `unexpected disconnect`。
> 用 `git -c http.version=HTTP/1.1 -c http.postBuffer=104857600 push origin main` 重试即可成功。
> 注意：普通 `git push` 回显的 `Everything up-to-date` 可能只是本地 `origin/main` 引用未更新，**必须用 `git ls-remote origin main` 核对真实远端 HEAD**。

全自动写入需要先在当前 shell 配一次：

```bash
export SUPABASE_SERVICE_ROLE_KEY='<service_role key>'   # 不要提交、不要放前端
```

没有密钥时的兜底 SQL（脚本会原样打印）：

```sql
insert into public.ls_meta (key, value, updated_at)
values (
  'version',
  '{"v":"2026.12.9.110","main":"/main.2026.12.9.110.html"}',
  now()
)
on conflict (key) do update
set value = excluded.value, updated_at = now();
```

手工执行后务必再跑一次 `./scripts/sync-version-meta.sh` 或 `./scripts/check-consistency.sh`，确认读回是当版。

> 数据库未同步、但静态已部署时，`META_STRICT=1` 会让发版直接失败，避免“静态新、数据库旧”的半成品状态。

### 回滚

- 静态站保留历史 `main.<VER>.html` 与 `game.<VER>.js`；把 `version.json` 指回旧版即可回滚。
- 回滚后同样要 UPSERT `ls_meta.version` 到旧版本，否则静态与数据库又不一致。
- 云存档有 `rev` 与历史快照，但游戏内没有一键回档 UI；需要人工从 `ls_save` 的 `hist:<uid>` 取。

---

## 12. 已知问题 / 技术债

### 托管迁移到 GitHub Pages 与 Supabase 免费额度评估（2026-12-16，已完成）

用户决定**不续费 CloudBase**。静态站已迁到 GitHub Pages 同源直出，Supabase 继续做后端（存档/账号/排行榜/`ls_meta.version`）。

改动：`index.html`（`SITE`/`ORIGIN` 常量、同源 `postMessage` 与来源校验、去掉递归 guard）、`game.js`（`CLOUD_HOST` 改 Pages 站点）、`release.sh`（去掉 `tcb` 部署，改 push 后等待 Pages 构建再校验）、`deploy-preview.sh`（生成到仓库根 + push）、`check-consistency.sh` / `fetch-generated-assets.sh`（BASE 改 Pages）、`config.v3.js` 注释、`tests/preview-channel.test.mjs` 与 `tests/release-ui.test.mjs` 契约锁定。

**Supabase Free 官方额度（2026-12-16 定价页）**：$0/月；500MB 数据库、无限 API 请求、50,000 MAU、5GB egress、5GB cached egress、1GB 文件存储、Edge Functions 50 万次调用/月、Realtime 200 万消息/月；免费项目 1 周不活跃自动暂停；最多 2 个活跃免费项目。

- **不能用 Supabase 托管网页**：官方 Edge Functions 限制明确写「Serving of HTML content is only supported with custom domains」且「Static files cannot be deployed using the API flag」；Storage 还会吃 5GB cached egress，不适合放 31MB 静态站。所以网页放 GitHub Pages，Supabase 只扛数据。
- **用量评估**：线上仅 7 个测试用户；存档/榜单/meta 每次几 KB JSON；`taptap-login` 只在 TapTap 一键登录时调用；未使用 Storage。**离各项额度差几个数量级，无超额风险**。
- **扣费风险**：Free 计划不会自动扣费；只有主动升级 Pro（$25/月起）或关闭 spend cap 才产生费用，Pro 默认开启 spend cap。真正的注意点是「1 周无活动自动暂停」——长期无人玩时需在 Dashboard 手动恢复（免费）。
- ⚠️ **存档域变化**：切换后游戏在 `github.io` 域，与旧 CloudBase 域的 localStorage 是两份；登录同一账号即可从 Supabase 恢复云存档。
- 迁移前探活：短地址、CloudBase 各静态资源、Pages 各资源全部 HTTP 200；Pages 同源直出实测不白屏、可挤压、版本栏经 Supabase 正常显示。

按优先级：

**P0**
1. ~~行动队列入口重复、被面板遮挡、无点击反馈、无变化提示~~ **已在 `.85` 完成**：常驻胶囊 + 统一 `actionQueue` + 入队高亮 + 自动展开；旧 `techQueue` 已删除。
2. ~~抽卡无动画/无仪式感~~ **已在 `.86` 完成**：星辉蓄力前摇、传说闪金、跳过/立即揭晓、保底抽数展示。
3. ~~聊天列表玩家无头像~~ **已在 `.86` 完成**：读取 `ls_profile.skin`，缺资料时降级 emoji/首字。
4. ~~Supabase `ls_meta.version` 落后~~ **已同步 `.86`**：SQL Editor UPSERT + `0007_version_2026_12_9_86.sql`，三方自检 `PASS`。`release.sh` 仍保留自动同步 + 读回校验。

**P1**
5. ~~38 套装备的触发型独特机制未实现~~ **`.101` 已完成**：12 种 proc 引擎覆盖全部 38 套（保1血/撒币/龙息/护盾/灼烧/冻结/追击/真伤/回血/必暴/掉落/毒免疫），真机逐项验证通过（见 6.2）。
6. ~~10 位新便灵、10 件新装备、50 个药水/料理图标只在素材库、代码未引用~~ **已在 `.87` 完成**：`SKINS` 33、`EQUIP_ITEMS` 150、`RECIPES` 86 是当前可玩口径。
7. 队列是否显示血量/蓝量/便灵挂机未定；当前建议不做全量集成，避免遮挡。
8. ~~炼金/烹饪面板与装备栏快捷槽的交互还未形成完整闭环~~ **`.102` 已收口**：自动用药预设（`autoPotion`）打通快捷药水→战斗自动生效，机制怪首通掉克制药水/守卫掉料理（`TRAIT_DROP`）补上产出端，形成「打塔→补消耗→打更高层」闭环。

**P2**
9. ~~旧 `HANDOFF.md`（80K）与 `docs/vault/`（40K）内容过时，容易误导接手者~~ **2026-12-13 已归档**至 `docs/archive/`（git rename，历史可追溯）；本文是**唯一交接入口**。
10. ~~`assets/generated/` 线上存在但游戏不引用，增加部署体积~~ **已消除**：本地与线上均已无该目录，早期素材已并入 `assets/art`。
11. ~~挑战塔 100 层的怪物/掉落/专属材料平衡仍需实测~~ **`.101` 实测 + `.102` 重构完成**：权威战力对撞 + 200 次取样确认原曲线合理；`.102` 按目标重构为前 30 层收紧/70 层起高压/100 层塔冠门槛，并加入 12 类机制怪物与轮回联动，再次用真机探针验证（20/20 PASS）。
12. ~~转生、排行、任务、日常之间的经济闭环需要防止“多套货币”~~ **`.102` 已核对**：73 个 BAG_ITEMS 产消扫描无死货币/卡死缺口，`res` 守恒 + `itemEarned/itemSpent` 已有覆盖；补上消耗品产出通道闭合自动用药的持续消耗。

13. **微信流量主 4 个真实广告位 ID 未填**：`config.v3.js` 的 `ADS.REWARD_UNITS` 4 个值为空，需 UV>500 后按 **12.3 验收清单**接入，不改 `game.js`。**注意区分**：TapTap 端的真实激励视频已随包体上线（容器注入 `tap` 即走真实广告），只有微信端仍卡 ID；普通浏览器走演示模式是设计内降级。
14. ~~**周常 / 成就缺侧栏角标**~~ **已在 `.117` 完成**：总数角标之外新增 `.rail-src` 来源角标（周/成）+ 完整 title + 任务中心智能落地，且刻意排除每日福利避免常亮（详见 6.22）。
15. ~~**长线系统缺新手引导**~~ **已在 `.117` 完成**：新增 `SYS_TIPS` 五条一次性提示，首次打开对应面板时才弹，不进云存档（详见 6.22）。
16. **好友系统暂缓**：唯一需动数据库的功能缺口（`ls_friend` + RLS + 云接口 + 前端面板）；线上仅 7 个测试用户，网络效应不足，等用户量起来再做（详见第 13 节）。
17. **`.git` 体积约 1GB**：每版提交整份版本化快照，push 超时见第 11 节 HTTP/1.1 说明；长期可考虑清理历史大对象。

### 12.1 常见故障排查

| 现象 | 最可能原因 | 处理 |
|---|---|---|
| 页面空白 / 一直转圈 | 直接 `file://` 打开，Supabase Auth 或 fetch 被拦 | 用 `python3 -m http.server` 走 HTTP |
| 提示“更新到旧版本”/版本不刷新 | `ls_meta.version` 被写回旧值，或 `version.json` 未部署 | 检查两者，执行本文第 1 节 UPSERT |
| 登录成功但云存档不同步 | 匿名登录未开、`ls_save` RLS 异常、`savePush` 返回 `conflict` | 看 `savePush` 返回码；检查 Auth → Anonymous Sign Ins |
| 存档冲突反复弹 | 两台设备同时写，`rev` 基线不一致 | 选“保留云端/保留本地”，确认后只让一台设备继续写 |
| 排行榜为空 | `ls_best` 没数据、RLS 或 RPC 缺失 | 先看 `ranking()` 返回；再查 `ls_best` 与 `ls_set_best` |
| 聊天发不出 | `ls_chat` 插入策略被改、房间码无效 | 检查 `ls_chat` policy 与 `room` 字段 |
| 聊天没头像 | `ls_profile` 无记录或 `skin` 为空 | `.86` 已做 emoji/首字降级；仍无头像时查 `profileGet` 与 `CHAT_AV_CACHE` |
| 装备图标 404 | `assets/art/os_*` 未部署或命名大小写不一致 | 核对 `assets/art` 与 `EQUIP_ITEMS.icon` 路径 |
| 挑战塔掉落不更新 | `EQUIP_DROPS` 下标逻辑回退 | 确认 `battleWin()` 用“向后找第一件未拥有” |
| 窄屏队列胶囊挡住便灵 | `#queueDock` 在窄屏仍常驻 | `.98` 已让窄屏浮窗不常驻（`display:none`），状态走侧栏角标 + toast；宽屏仍常驻 |
| 点击研究没反应 | 队列满 / 材料不足 / 科技未解锁 / 事件未绑定 | 依次看 toast、`canResearch`、`data-*` 委托 |
| 发版后线上仍旧版 | CloudBase 部署未完成或 CDN 缓存 | 查 `version.json` 与 `main.<VER>.html` 是否 200；必要时刷新 CDN |
| 进游戏先闪「累计 0」再刷新 | 启动闸门被绕过（旧版 CSS 7s 强制淡出）；云档拉取晚于放行 | `.111` 已移除 `bootAutoOut`、兜底延到 8s；确认 `#boot` 只由 JS 闸门控制 |
| 研究中科技显示「便便不足」 | busy 态仍按锁定态渲染（`.108` 遗留） | `.111` 已让 busy 态 reason 为空并显示进度条 |
| 领奖/掉落提示出现乱码 | 把 SVG 图标 HTML 塞进 `textContent` 的 toast/banner | `.112` 已拆纯文本奖励标签 + 入口兜底剥离 HTML |
| 队列已满等提示一闪而过 | toast 单条覆盖 + 1.7s 定时，连续提示互相冲掉 | `.112` 已改 3 行队列 / 3.4s / 同文案合并，发奖合并为一条 |
| 击败/挂机奖励出现一长串小数 | 倍率连乘出浮点，入账 `clampInt` 截断但提示裸拼原值 | `.113` 已在源头 `Math.round`/`Math.floor` 并统一走 `fmt()` |

### 12.2 一致性自检

```bash
cd C:/Users/Administrator/CodeBuddy/拉屎

# 核心文件 + 数据库版本（秒级）
./scripts/check-consistency.sh

# 额外逐张校验 assets/art（约 450 个请求，较慢）
./scripts/check-consistency.sh --assets
```

判定标准：
- 任一核心文件打印 `DIFF` / `MISSING LOCAL` → 静态站没部署全或本地缺文件。
- `ls_meta` 打印的 `v` / `main` 与 `version.json` 不一致 → 数据库没同步，跑 `./scripts/sync-version-meta.sh`。
- 末尾 `PASS` 才是三方一致。

`scripts/check-consistency.sh` 已替代早先文档里的复制版命令，以后改校验逻辑只改脚本，不要再手抄。

### 12.3 广告位 ID 填入后的验收清单（`.110` 遗留待办）

账号与广告位到位后按序执行；**不需要改 `game.js`**。

**A. 前置（开通资格与顺序，2026-12-12 查证）**

流量主不是"想开就开"，广告位 ID 只能在**用户自己的微信公众平台后台**创建，任何外部工具/AI 都无法代生成。官方文档（developers.weixin.qq.com/minigame/dev/guide/open-ability/ad/）给出的开通条件是满足**任一**：
- 小游戏累计独立访客 **UV > 500**，无刷粉行为、无严重违规记录（部分渠道材料写 >100，以后台实际显示为准）；
- 开通内置游戏圈并产生有效活跃 + 发布官方帖 5 篇；
- 同公司主体名下已有小程序已开通流量主、持续 1 个季度有变现、无违规记录。

关键顺序（实测经验，别跳步）：**小游戏上架 → 补充主体/财务资料 → 累积真实用户达标 → 资格次日刷新 → 开通流量主 → 广告位管理新建激励视频广告位 → 拿 ID → 填进游戏 → 再发一版**。因此**首版审核期间接不了真实广告**，先跑演示模式是必然阶段。
> 当前项目是 CloudBase 托管的 H5 静态站，还不是微信小游戏；走这条路需先把 H5 适配并上架为微信小游戏（小游戏账号、wx API 适配、域名/备案等）。

1. 拿到微信小游戏流量主资质与 4 个激励视频广告位 ID（`wish` / `idle` / `revive` / `signin`）；在「功能 → 流量主 → 广告位管理」新建，选广告类型=激励视频、填名称即可获得广告位代码/ID。
2. 确认目标运行环境是**微信小游戏**（存在 `wx.createRewardedVideoAd`）；纯 H5 浏览器即使填了 ID 也只会走演示模式。
3. 备份 `config.v3.js`，确认 `ADS.REWARD_UNITS` 当前 4 个值均为空字符串。

**B. 配置与发版**
4. 在 `config.v3.js` 的 `ADS.REWARD_UNITS` 填入 4 个 ID，**键名保持不变**；不要动 `game.js` 的 `REWARD_SLOTS`。
5. `node -e "new Function(require('fs').readFileSync('config.v3.js','utf8'))"` 确认语法 OK。
6. 按第 11 节走一次发版（版本号递增），确认线上 `config.<VER>.js` HTTP 200 且内容与本地一致。

**C. 功能验收（真机 · 微信小游戏环境）**
7. 打开任务中心「看视频领奖」，4 张卡按钮可用，且**不再显示演示模式说明**。
8. 点任一激励位 → 拉起真实激励视频；**中途关闭 / 跳过 → 不发奖、不扣次数**（`onClose` 的 `res.isEnded` 必须为 false）。
9. 完整看完 → 发奖且只发一次，`rad.used[slot]` +1；奖励内容与 6.15 表格逐项一致。
10. 同一激励位当日达到上限后按钮置灰并提示上限，不再拉起广告。
11. 跨天后 4 项次数清零、可重新领取。
12. 广告加载失败（`show()` reject）→ 自动 `load()` 重试后能正常播放；仍失败时给明确提示，**不静默吞掉、不误发奖**。
13. 签到翻倍：未签到时点不动（不弹广告、不扣次数）；已签到后看完再领一份，且不重复发皮肤 / 新手套。

**D. 回归与回滚**
14. `node --test tests/*.test.mjs` 全绿（基线 **380/380**，2026-12-16 实测）；`./scripts/check-consistency.sh` 报 `PASS 三方一致`（比对前 `tr -d '\r'` 消除 Pages LF / 本地 CRLF 差异；试玩态 `version.js` 有预期 INFO 例外）。
15. 确认 H5 浏览器下仍走演示模式（无 `wx` 对象时不受填 ID 影响），老玩家存档 `rad` 正常读取。
16. **回滚**：把 `ADS.REWARD_UNITS` 4 个值改回空字符串并重新发版，即降级回演示模式；已发放奖励与次数按存档保留，**不回滚玩家数据**。

### 12.4 广告位获取路径对比（回答「帮我找广告」）

**能代做 / 不能代做的边界**：A 路径的广告位 ID 属于账号资产，必须由主体认证过的开发者在自己后台创建，还要绑财务收款信息；我无法凭空生成 ID、也无法代替主体认证与提审。**B 路径例外：H5 小游戏无需 adUnitId**，但 `tap` 全局由 TapTap 小游戏容器注入，仍需开发者认证、财务主体信息、包体上传与提审（这些同样只能由账号主体操作）。我能做的是：查清规则与门槛、把适配层和验收清单准备好、在能力开通后完成接入验证（当前 `.110` 已做到"填 ID 不改 `game.js` 即切真实广告"）。

| 路径 | 与当前项目的距离 | 门槛 | 是否要 adUnitId | 结论 |
|---|---|---|---|---|
| **A. 微信小游戏流量主**（原计划） | 远：需把 H5 适配/上架为微信小游戏 | UV > 500（或游戏圈活跃+5 帖 / 同主体已有流量主）、次日刷新、财务资料、组件审核 | 要，4 个 | 生态最匹配微信，但前置最长；按 12.3 验收 |
| **B. TapTap 小游戏 H5 激励视频** | 代码形态近、发行形态远：须把项目打成 H5 zip 上架 TapTap，不是给现有 CloudBase 站点挂 SDK | 个人主体认证（2 工作日内）+ 财务主体信息 + 开放能力申请「广告变现」+ 自测/提审；**不涉及内购无需版号**；正式上架需「小游戏前置备案」；隐私政策/防沉迷声明须勾选 | **H5 无需传 adUnitId** | **绕开 A 的 UV>500 卡点**，是三条里最快开通真实广告的一条；但需新增一个发行端，且 `rewardAdPlay` 目前只认 `wx`，需平台适配 + 包体工程化，详见 12.4.1 |
| **C. uni-ad / 穿山甲 / 优量汇** | 远：需迁到 uni-app 或对应平台 SDK | 各自媒体/广告位审核，聚合平台账号 | 要 | 适合多端发行，当前不必迁 |

**建议**：若目标是"尽快开通真实广告、绕开流量主 UV 门槛"，选 B；若确定走微信生态（用户已在微信里传播），按 A 的顺序推进，期间保持演示模式不影响体验。无论哪条，`.110` 的 4 个激励位、每日上限、`isEnded` 才发奖、防刷与存档都已就绪，接真实广告只是补适配层 + 填配置，不需要重做变现系统。

### 12.4.1 B 路径深入评估（2026-12-12 查证）

**一句话结论**：技术适配成本最低（约 30–50 行），且是唯一不需要先攒 UV 的路径；但**它不是"给现有 H5 挂广告"，而是新增一个 TapTap 发行端**，真正的成本在包体工程化与上架合规，不在广告 API。

**① 必须先纠正的认知**
- 文档所说「H5 无需 adUnitId」指的是**TapTap 平台上的 H5 引擎小游戏**，不是任意 H5 网页。`tap` 全局由 TapTap 小游戏容器注入，普通浏览器打开 `main.<VER>.html` 永远没有 `tap`，填不了 ID 也接不上。
- 上架要求：整个游戏目录压成单个 zip（≤300MB），**解压后仅一个文件夹且含入口 `index.html`**，上传时选竖屏（`orientation: 'portrait'`），自测扫码 → 开发者中心「开放能力 → 广告变现 → 申请开通」（需先完善财务主体信息）→ 提审。
- 因此 `ADS.REWARD_UNITS` 4 个 ID 在 B 路径下**完全不用填**；`config.v3.js` 可保持不变，或只加一个平台开关。

**② API 与现有代码几乎同构（低风险）**

| 项 | TapTap H5 | 现有微信分支 | 差异 |
|---|---|---|---|
| 创建 | `tap.createRewardedVideoAd({})` | `wx.createRewardedVideoAd({ adUnitId })` | 少一个参数 |
| 实例 | **全局单例**，多次 create 返回同一实例 | 按广告位可多实例 | 需把 `wxRewardAds[slotId]` 改为单实例 |
| 发奖判据 | `onClose(res)` 的 `res.isEnded === true` | 同 | 完全一致 |
| 展示 / 重试 | `show(): Promise`，失败 `load().then(show)` | 同 | 现有兜底可直接复用 |
| 错误码 | `onError`，iOS `errCode` 为字符串、Android/PC 数字且 `errno=-1`；建议 `Number(err.errCode ?? err.errno)` | 不解析 | 只需加友好失败文案 |

现有 `finish(credited)` / `rewardAdConsume` / `rewardGrant` / 每日上限 / 防刷 / 存档 / UI **全部不用动**。

**③ 与广告审核规范的契合度（已基本合规）**
- 「激励视频须用户主动选择观看」→ 4 个激励位均为玩家点「看视频」按钮，✅
- 「展示广告前必须说明激励规则、明确告知看完能获得什么奖励」→ `REWARD_SLOTS[].desc` 与面板说明「未看完不计奖励」已覆盖，✅
- 「首次启动 60 秒内 / 1 关卡内不设任何广告」「120 秒内不设 1 条以上强制中断全屏广告」→ 无自动弹广告，✅
- 广告边框/留白/不遮挡由平台全屏渲染负责，我方无需处理。
- **提审风险**：TapTap 容器内若 `tap` 探测未优先命中而落到演示 overlay，审核会看到"假广告"。必须保证 `tap` 分支优先、演示层仅作无 `tap` 时的降级。

**④ 真实成本在包体工程化（中）**
- 现有 `index.html` 是**凭据桥接 iframe 包装页**，硬编码 `CLOUD` 指向 tcloudbaseapp.com 去拉远端 `main.<VER>.html`。TapTap 包应改为**单页直出**（`main.<VER>.html` 内容作为 `index.html` + 相对路径引版本化 js），否则 iframe 是独立 window，很可能拿不到容器注入的 `tap`。
- 云存档走 Supabase（`onzuouiehptrgpzsdsrt.supabase.co`），从 TapTap 平台域名跨域请求需复核 CORS 与平台域名/隐私合规；`cloud.v5.js` 的 `PAGES_ORIGIN = 'https://kegaiisyou.github.io'` 桥页逻辑在平台域名下会失效或误判。
- 静态资源（`vendor/supabase.min.js` + `assets/art` 等）远小于 300MB 上限，体积不是问题；但需一个可重复执行的「TapTap 包体构建脚本」，避免每版手工挑文件。

**⑤ 门槛与风险（账号侧，我不能代做）**
- 个人主体认证可过（人工审核 2 工作日内）；**不涉及内购的小游戏无需版号**，但正式上架前需完成「小游戏前置备案」；游玩方式仅「小游戏」时防沉迷依托平台开启，开发者无需额外接入。
- **高频驳回点**：「有广告却没勾选隐私政策和防沉迷声明」；首次收集数据前需弹窗明示同意、禁止默认勾选。
- **快速上架（创意工坊）限制**：仅支持 H5 包体，需完整填写游戏资料与合规认证，但**游戏仅能在个人主页曝光、暂不支持各项生态能力**；2026-11 新规下 `is_level:true` 建的关卡身份需先在「创意工坊升级」升为独立游戏（不可逆）才能发布。要商店流量得走常规发布，资质要求更完整（版号/软著/ICP/实名等按实际形态判定）。
- 收益口径：官方 IAA 文档与 TapADN 站宣称「零分成、广告收益 100% 归开发者」，并有**每 1 元广告变现折算约 4–6 个首页推荐曝光、D+1 结算**的流量扶持；但《TapTap 平台小游戏开发者协议》只对内购计费约定了费用，广告分成比例未在协议写死，**以后台公示的结算规则为准，不要把社区教程数字当政策**。
- 非技术风险：题材为「便便」，TapTap 内容规范有「引人不适内容」条款，且 TapTap 是核心玩家社区，受众与微信社交传播不同；素材原创性证明也需准备。

**⑥ 与 A 的取舍**
| | A 微信小游戏流量主 | B TapTap H5 激励视频 |
|---|---|---|
| 最大卡点 | **UV > 500** 才能开流量主（首版审核期接不了） | 无 UV 门槛，认证 + 财务信息 + 申请开通即可 |
| 发行形态 | 把现有 H5 适配成微信小游戏 | 新增 TapTap 发行端 + H5 zip 包体 |
| 代码改动 | 填 4 个 ID，**不改 `game.js`** | 适配层 30–50 行 + 包体构建脚本 |
| 合规 | 小游戏上架常规资质 | 备案 + 隐私/防沉迷声明 + 快速上架曝光受限 |
| 受众 | 对齐现有微信传播 | 新增渠道，需重新获客 |

**⑦ 落地顺序与当前进度（`.114` 已把代码侧做完）**
1. 账号侧（**仅用户本人可操作**）：注册/认证开发者 → 完善财务主体信息 → 创建游戏（先确认「常规发布」还是「快速上架」）→ 上传 H5 包自测 → 开放能力申请「广告变现」→ 提审。
2. 代码侧（**已完成，`.114`**）：`rewardAdFor(slotId)` 统一工厂（tap 单例 + `onError` 归一 + 失败文案）、`tests/tap-reward-ad.test.mjs`、`scripts/build-taptap-h5.sh` + `tests/taptap-package.test.mjs`、发版与一致性校验。
3. 当前可直接执行：`./scripts/build-taptap-h5.sh` 产出 `taptap-h5-<VER>.zip`（实测 457 文件 / 20.4MB，顶层仅 `game/`，入口 `game/index.html`），上传时屏幕适配选**竖屏**。
4. 待账号侧确认后再定的只有：`orientation` 是否需调整（现按 `portrait`）、上架方式、是否额外要求 TapTap 登录。普通浏览器无 `tap`，线上仍走演示模式，本次改动对现有用户零影响。
广告场景设计口径可沿用业界经验：激励视频放在"卡住的点"（复活 / 翻倍 / 加速 / 免费道具），人均日观看 3–5 条为健康；插屏间隔 ≥ 2 分钟、局间不超过总场次三成，别为收益赶人。

---

## 13. 下一步建议（接手路线）

> 本节只记 **当前（`.126`）仍未做的方向**，不是排期表。已完成项一律见 `docs/release-log.md` 与第 0.0 节，不要照旧版路线重做。
> **2026-12-16 用户约定**：不频繁发版；日常改动先 `./scripts/deploy-preview.sh` 更到原短地址试玩，攒够一批经用户确认再跑 `release.sh` 正式发版。

### 接手第一天：先建立事实
1. 本地起 HTTP 服务进游戏，跑 `./scripts/check-consistency.sh` 与 `node --test tests/*.test.mjs`（当前基线 **380/380**，2026-12-16 实测）。
2. 读 `docs/release-log.md` 最近 10 条，确认版本节奏与事实来源。
3. 用调试台把等级拉到 40+，实际走一遍：点击 → 冲水 → 科技 → 制作（含梯度锁定卡）→ 装备 → 探索 → 塔 → 抽卡 → 队列 → 任务中心 7 个页签 → 组队。
4. 核对 `version.json` 指向的版本与线上 `main.<VER>.html` 一致。

### 等外部条件 / 等用户决策的功能
- **广告变现已上线**：TapTap H5 包体已上传并对外可玩（iOS 可进），容器注入 `tap` 后走真实激励视频，`.122` 修掉首播卡顿；A 微信流量主仍卡 `config.v3.js` 的 `ADS.REWARD_UNITS` 4 个 ID（UV>500 后按 **12.3 验收清单**验收）。仍需用户在开发者中心确认「商店 → 小游戏广告」开通状态与正式广告位提审结果；若首播无填充（`errCode=1004`）是平台侧配置，非前端实现。`.126` 包体仍待重新上传，审核中旧版不含 `.124`~`.126` 优化。
- **TapTap 一键登录（B 方案）已完成上线**：`.123` 起云函数 `taptap-login` 已部署、`TAPTAP_LOGIN.ENDPOINT` 已填、包体含绿色「用 TapTap 一键登录」按钮；官方 `tap.login()` 的 code 经服务端 `code2Session` 换 openid，`session_key` 不下发前端，现有账号/存档链路一行未动。不再列为待办。
- **本轮（2026-12-16）用户选择「先真机试玩再定」**：待确认三件事 —— 手机连挤 3 坨是否还掉帧（headless 桌面测不出 GPU 真机手感）、多坨错峰掉落观感、面板提示小卡片是否碍事；并确认托管迁到 `github.io` 域后登录同一账号能正常恢复云存档。反馈回来再决定下一批优化，不提前动数值/存档。

### 可选增强（按价值 × 成本排序，均非必须）
1. ~~**周常 / 成就接入侧栏角标**~~ **已在 `.117` 完成**：`.rail-src` 来源角标 + 智能落地 + title 细分。
2. ~~**长线系统新手引导**~~ **已在 `.117` 完成**：`SYS_TIPS` 五条一次性面板提示。
3. ~~**限时 / 节庆活动**~~ **已全部完成**：`.119` 每日限时补给（11–14 / 18–21 两个窗在线免费领）+ `.121` 节庆目标池（月度轮换 4 目标、独立基线，见 6.27）。
4. ~~**回归奖励**~~ **已在 `.119` 完成**：按 `awayMs` 分 2/7/14 天三档，`rg` 进云档防重复（详见 6.24）。
5. ~~**收集进度可视化**~~ **已在 `.118` 完成**：图鉴已有总数，本轮补「下一件从哪来」并给来源按钮直达制作台/挑战塔（详见 6.23）。
6. **好友系统（暂缓）**：唯一需动数据库的功能缺口（`ls_friend` + RLS + 云接口 + 前端面板）；线上仅 7 个测试用户，网络效应不足，等用户量起来再做。之上的战队 / 赛季榜 / 组队匹配都依赖好友基数，顺序不能颠倒。
7. **装备数值倒挂根治（需数值评估）**：`.116` 只让掉落按档位给「当前最优」并给弱装分解出口，**没有动战力数值**。若想让新手套真的最弱，可评估削弱 `starter` 套基础值或上调 `need=100/300` 档 `os_*` 套装；也可考虑掉落装备继承当前平均强化等级（追赶机制）。三者都会影响已上线玩家与塔层平衡，须先做数值推演再改。
8. **存档根治 L3 / L4（2026-12-14 用户决定暂缓）**：L3 密码恢复 RPC（读 `hist:` 快照，绕开 uid 绑定）、L4 服务端权威（对齐 AFK Arena，架构层面消灭冲突）。原写作「要先换新 Supabase Access Token」，但 token 已根治（service_role key），真正约束是改动风险/收益：`.115` L0–L2 已让"静默归零"不再发生，`.120` 导出码覆盖换设备自控兜底，L3/L4 属增强而非救火。注：数据库侧 `ls_login` 已能凭密码重绑并读主档 + `hist:u:` 快照，前端补入口即可，未必要新建 RPC（若做优先走轻量版）。

### 文档 / 部署卫生（P2，不影响玩法）
- ~~旧 `HANDOFF.md`（80K）与 `docs/vault/`（40K）内容过时~~ **已归档**至 `docs/archive/`（2026-12-13），本文是唯一交接入口。
- `assets/generated/` 已不存在，该条技术债已消除。
- `.git` 从 1023MB 降至 **890MB**（2026-12-13 清理 14 个 push 中断残留 `tmp_pack_*`，回收 133MB）；剩余 875MB 是每版完整快照的历史 pack，重写历史风险高、暂不处理，push 超时用 HTTP/1.1 兜底见第 11 节。
- ~~`ls_meta.version` 仍停在 `.113`（静态指针已是 `.121`）~~ **已随发版自动同步至 `.126`，三方一致**；~~本机 `sbp_` token 失效、发版 `[4/6]` 报 401~~ **同日已根治**：写入凭证换成长期有效的 service_role key，`sync-version-meta.sh` 自动读取，实测退出码 0。若将来仍报 401（如 key 被轮换），重新生成 service_role key 替换凭证文件那行，或按第 1 节 SQL Editor 兜底。

### 全局判断
功能密度已高（33 便灵 / 150 装备 / 86 配方 / 38 套 proc / 12 类机制怪 / 塔 100 层 / 轮回 / 签到 / 周常 / 成就墙 / 组队 / 聊天 / 激励视频闭环）。**继续堆内容或造新战斗系统，边际收益低于「留存第二曲线 + 变现落地 + 引导可见性」**。

---

## 14. 设计约束（不要违反）

来自用户多轮确认：

- 全中文；UI 极简；排版、画风、描边、圆角统一。
- 不要重复系统：聊天只有一套；队列只保留一个主入口；不要本地便灵编队/副将。
- 卡片只留状态、数量、消耗、下一步入口，不写长篇说明。
- 战斗中锁定装备与便灵。
- 已装备道具不留在背包。
- 压缩装备科技无需额外解锁。
- 初始队列 1 格，靠科技扩容；不要一上来给多格。
- 新系统渐进解锁，不要一开始全部展示。
- 关键操作必须有明确反馈：点击高亮、成功提示、队列变化提示。
- 抽卡、掉落、升阶要有仪式感，但不能遮挡主要 UI。
- 队列不能盖住面板信息；展开/收起都要有固定位置。

---

## 15. 快速定位索引（代码）

| 想改什么 | 去哪里找 |
|---|---|
| 容器档位/经济参数 | `config.v3.js` 的 `VESSELS`、`OFFLINE_TIERS`、`CLOG` |
| 页面布局/面板骨架/CSS | `game.html` |
| 面板注册 | `game.js` 的 `PANELS` |
| 解锁等级 | `game.js` 的 `SYSTEM_LV` |
| 便灵 | `game.js` 的 `SKINS` |
| 科技树 | `BASE_TECH_NODES`、`COMBO_TECH_NODES`、`SQUEEZE_TECH_NODES`、`QUEUE_TECH_NODES`、`IDLE_*`、`RESEARCH_*`、`TECH_GROUPS` |
| 配方/炼金/烹饪 | `game.js` 的 `RECIPES` |
| 装备套装 | `game.js` 的 `EQUIP_SETS`、`EQUIP_ITEMS`、`EQUIP_SLOTS` |
| 套装图鉴 | `equipBook`、`equipBookHtml()` |
| 塔与区域 | `TOWER_ZONES`、`TOWER_FLOORS`、`REGIONS` |
| 怪物/Boss 技能 | `MON_SKILLS`、`BOSS_SKILLS`、`MON_IMG` |
| 抽卡池 | `WISH_POOL` |
| 任务/日常 | `QUEST_DEFS`、`DAILY_DEFS`、`NPC_TASKS`、`TOWER_NPC_QUESTS` |
| 成就 / 周常（`.109`） | `ACH_DEFS`、`achValue()`、`WEEK_POOL`、`weekKey()`、`weekPlan()`、`achReadyCount()` / `weeklyReadyCount()` |
| 配方梯度（`.109`） | `RECIPE_TIERS`、`RECIPE_GATE`、`recipeGate()`、`recipeUnlocked()`、`recipeLockReason()`、`migrateRecipeGates()`、`rgmV` |
| 激励视频（`.110`） | `REWARD_SLOTS`、`rewardDaily`、`rewardAdPlay()`、`rewardGrant()`、`rewardAdConsume()`、存档 `rad`、`config.v3.js` 的 `ADS.REWARD_UNITS` |
| 统一提示层（`.112`） | `toast()` / `banner()`、`plainNotifyText()`、`toastLines` / `TOAST_TTL` / `TOAST_MAX`、`taskRewardText()`（面板图标版仍是 `taskRewardLabel()`）、`applyReward()` 合并发奖提示 |
| 激励视频平台适配（`.114`） | `hasTapRewardAd()` / `hasRealRewardAd()` / `tapRewardAdFor()` / `rewardAdFor()`、`rewardAdFor` 优先序、`settled` / `rewardAdLastErr`、`scripts/build-taptap-h5.sh`、12.4.1 |
| 奖励数字链路（`.113`） | `fmt()` / `clampInt()`、`addRaw()` / `addToilet()`、`settleAuto()` 的 `made`、`towerBattle.rr`、`battleWin()`、组队 `s.reward.rr` 显示点、12.4 广告位路径 |
| 装备链 / 制作链对齐（`.116`） | `equipDropCap()` / `equipDropPick()`、`equipPower()` / `equipVerdict()`、`equipSalvageInfo()` / `equipSalvage()`、`EQUIP_DROPS` / `EQUIP_SETS[].core`、`recipeUnlocked()` / `recipeLockReason()` 的 `lvNeed` 与 `techById`、`techAfterHint()`、`renderCraftPanel` 的 `locked`、`bag-pop-cmp` |
| 存档身份闸门（`.115`） | `cloud.v5.js` 的 `identityCheck()` / `repairIdentity()`；`game.js` 的 `identityBroken` / `identityBlocked()` / `retryIdentity()` / `saveBrief()` / `renderSyncState()` / `syncStateText()` / `chooseNewerSave()` rev 优先、`cloudSwitchTo()` 确认制、`ls_save_backup`；`game.html` 的 `syncState` / `syncNote` / `forceSave` / `cloudRefresh` |
| 转生 | `RB_GROUPS` |
| 云存档 | `cloud.v5.js` 的 `savePush` / `savePull` / `pushHist` |
| 账号 | `cloud.v5.js` 的 `register` / `login` / `bindEmail` |
| 聊天/房间 | `cloud.v5.js` 的 `chatList` / `chatSend` / `roomCreate` / `roomGet` |
| 发版 | `release.sh` |
| 版本流水 | `docs/release-log.md` |

---

## 16. 交接验收清单

接手者完成以下检查，才算真正接住：

- [ ] 本地能起服务并进入游戏，无控制台报错。
- [ ] 能读懂 `state` 结构与 `save/load`。
- [ ] 能在调试台给自己加资源、改等级、跳塔层。
- [ ] 能完整走一遍“点击 → 冲水 → 科技 → 制作 → 装备 → 探索 → 塔”。
- [ ] 能找到并修改：容器容量、科技花费、配方产出、装备属性、塔层怪物。
- [ ] 能发一次版，并知道 `release.sh` 会自动同步 `ls_meta.version`；无密钥时会打印 SQL，不能忽略。
- [ ] 能登录账号、推/拉云存档、看到排行榜与聊天。
- [ ] 知道 P0 队列 UI、抽卡反馈、聊天头像均已完成（`.85`/`.86`）；当前正式版本 `.126`（云端 `version.js` 可能临时指向试玩入口），`./scripts/check-consistency.sh` 报 `PASS 三方一致`。
- [ ] 知道静态站在 GitHub Pages 同源直出、数据在 Supabase Free（零费用，1 周无活动会暂停需后台恢复）；`./scripts/deploy-preview.sh` 只更试玩通道、不涨版本号，`release.sh` 会自动回切正式入口。
- [ ] 跑 `./scripts/audit-content.sh` 核对口径：33 便灵 / 150 装备 / 38 套 / 86 配方；知道套装独特机制（`.101`）、战斗生态统筹（`.102`）、科技锁定原因可见（`.108`）、成就墙/周常/配方梯度（`.109`）、激励视频闭环（`.110`）均已落地，内容债已清空。
- [ ] 能在任务中心逐个打开 7 个页签，确认成就墙进度、周常轮换目标、配方梯度锁定卡原因、激励位演示层倒计时后才可领取。
- [ ] 知道真实广告尚未接入（`ADS.REWARD_UNITS` 为空），账号到位后按 **12.3** 验收；知道好友系统暂缓的原因。

---

## 17. 文档维护规则

这份文档是“接手入口”，不是发版日志。每次改动后按下面规则更新：

1. **改版本**：更新顶部版本号、第 0 节看板、第 1 节一致性结论。
2. **改系统**：更新第 6 节对应子系统、第 15 节快速索引。
3. **改接口**：更新第 9 节表格，并在 `supabase/migrations/` 留 SQL。
4. **改发版**：更新第 11 节流程；自动同步逻辑在 `scripts/sync-version-meta.sh`，改写入方式时同步改脚本与第 1 节。
5. **修 P0**：更新第 12 节优先级与第 13 节路线，不要让已完成项继续挂在 P0。
6. **每次发版**：在 `docs/release-log.md` 追加一条，本文只保留“当前状态”。

> 原则：`docs/release-log.md` 记录“什么时候改了什么”；本文记录“现在是什么、怎么接手”。两者不要混写。

---

## 18. 一句话交接

**代码已到 `.126`，正式版号已冻结；网页版（GitHub Pages 同源直出）与 TapTap H5 均可玩，数据统一在 Supabase Free，零费用、无超额/扣费风险。最近四版：`.126` 面板提示小卡片 + 连挤掉帧治理 + 多坨错峰发射、`.125` 深度实测 3 修、`.124` 装备 HTML 逃逸/开局开放/入门科技/胶囊安全区等、`.123` TapTap 一键登录（B 方案）上线。380 项回归全绿，`check-consistency.sh` 报 `PASS 三方一致`（静态 8/8 + 数据库 `.126`）。按 2026-12-16 用户约定：日常改动先跑 `./scripts/deploy-preview.sh` 更到原短地址试玩，攒够一批经确认再 `release.sh` 正式发版；当前云端 `version.js` 指向试玩入口，发版自动回切。**

**当前待办不在代码侧，而在真机确认与账号侧**：① 用户手机实玩确认连挤掉帧、掉落错峰、面板卡片，并登录同一账号验证迁到 `github.io` 域后云存档可恢复（headless 桌面测不出 GPU 手感）；② 在 TapTap 开发者中心重新上传 `taptap-h5-2026.12.9.126.zip`（审核中旧版不含 `.124`~`.126` 优化）；③ 微信流量主 4 个广告位 ID 卡 UV>500；④ 好友系统暂缓（线上仅 7 用户），存档根治 L3/L4 用户已决定暂缓。可选零风险增强：便灵面板顶部说明小字偏密、队列是否显示血量/蓝量/便灵挂机未定；装备数值倒挂需先做数值推演再决定。功能密度已高，继续堆内容的边际收益低于「真机手感确认 + 变现落地 + 引导可见性」。`docs/release-log.md` 是逐版事实来源，本文只记当前状态、接手路径与待办。
