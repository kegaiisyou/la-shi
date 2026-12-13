# 拉屎大作战 — AI 协作交接文档（历史版）

> ⚠️ **本文已过时，最后更新 2026-12-05，内容停在早期联调阶段。**
> 当前最新交接文档请看 [`docs/AI-交接文档.md`](../AI-交接文档.md)，对应版本以该文件顶部为准（本文归档时已到 `.120`）。
> 本文仅保留早期聊天、组队、CloudBase PG 迁移等历史背景，不要据此判断当前功能与接口。

> 面向接手的 AI：读完本文档即可独立改代码、验证、部署、推送、迭代。
> 面向用户的简介见 `README.md`。

---

## 0. 一句话现状

H5 长按憋屎小游戏，**纯静态**（无构建步骤）。**2026-11-27 新增便池存档**：便池最多 5 坨、有 1~5 坨即可点「🚽 冲马桶」转入背包（满池高亮）；`ls_save_v1` 持久化 `bag/toilet`，刷新后屎堆原样恢复，旧 `ls_best` 迁移为背包起始值，云端按 ≤50 分段同步。线上双地址：短地址 `github.io`（iframe 包装）→ 内嵌 CloudBase 静态托管的游戏本体。账号系统走 CloudBase PG 模式。最近提交见 git log（便池存档 + 冲马桶入袋已上线），玩法为「按住蓄力、捏满一坨即飞出落进地上的屎堆、计 1 分、松手退回」。飞出的屎是与角色完全相同的造型（带脸/皮肤/眨眼），走 JS 真抛物线 + 挤压弹射（duang）+ 粒子爆发，飞出瞬间带惊奇脸（charge 320ms），原坨立即清空回种子态。屎堆最多 20 坨，重置清空。变现：HUD 顶栏 💖「支持作者」打赏入口 + 三种内嵌广告位（底部 banner / 结算插屏 / 开屏·复活），均由 `config.js` 的 `SUPPORT` / `ADS` 驱动；当前线上为空配置降级态（不显示任何广告、不打断玩法），填配置后跑 `deploy.ps1` 生效（详见 §10）。

> **当前权威口径（2026.12.02.23）**：下面 §2～§22 多数是历史快照，存档字段、配置与发布方式以源码为准。当前存档 `ls_save_v1` 为 `v:4`，包含 `bag` / `toilet` / `vesselLevel` / `rawPoop` / `items` / `tech` / `equipped` / `daily` / `autoOn` / `lastAutoAt` / `autoOfflineMs` / `holdSince` / `rev` / `updatedAt` / `res`；配置在 `config.v3.js`，发布走 `release.sh <版本>` 生成版本化文件。自动冲水按更低概率触发堵点（`CLOG.AUTO_CHANCE` 8%、疏通后 2%），`unclog1` 对手动和自动都生效。

---

## 1. 必须遵守的约定

1. **改完必须验证**：用真机浏览器（Playwright）验证，不要只做静态检查。见 §4。
2. **改完必须部署**：改 `game.html`/`game.js`/`cloud.js`/`config.js` 后跑 `deploy.ps1`，否则线上不变。见 §5。
3. **改完必须推送**：用镜像推送（见 §5.2），本机直连 GitHub 不通。
4. **不要动的东西**：
   - `config.js` 的 `ENV`（环境 ID）——除非换环境。
   - `cloud.js` 的账号表逻辑与 `ls_users` 表结构——已跑通，改了要重配数据库。
   - `index.html`（根目录）——它是 iframe 包装页，短地址靠它；游戏本体是 `game.html`。
5. **文件命名**：临时脚本用 `_` 前缀（如 `_verify.js`），**迭代结束必须清理**，不要提交。
6. **不要主动改玩法门槛**：短按不计分、长按憋满才计分是当前产品决策（用户 2026-11-26 确认）。

---

## 2. 环境与工具

| 项 | 值 / 路径 |
|---|---|
| 工作区 | `c:/Users/Administrator/CodeBuddy/20261121180127`（临时脚本放这里） |
| 项目目录 | `c:/Users/Administrator/CodeBuddy/拉屎` |
| Node | `C:\Users\Administrator\.workbuddy\binaries\node\versions\22.22.2\node.exe`（无系统 node 命令；但 node 已在用户 PATH，直接用 `node` 通常可行） |
| Playwright | playwright-core 已装在 `C:\Users\Administrator\CodeBuddy\20260402085532\node_modules`，需设 `$env:NODE_PATH` 指向它 |
| 浏览器 | `C:\Users\Administrator\.cache\hyperframes\chrome\chrome-headless-shell\win64-152.0.7977.30\chrome-headless-shell-win64\chrome-headless-shell.exe` |
| 本地静态服务 | `python -m http.server 8130 --bind 127.0.0.1`，工作目录设为项目目录 |
| CloudBase CLI | `tcb` 已全局安装且**凭据已持久化登录**（`tcb env list` 可见 `la-shi-d9g35yrnaef3ef5b9`） |
| 环境 ID | `la-shi-d9g35yrnaef3ef5b9` |
| CloudBase 托管域名 | `https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/` |
| GitHub 仓库 | `https://github.com/kegaiisyou/la-shi` |
| Git remote | `https://gh-proxy.com/https://github.com/kegaiisyou/la-shi.git`（镜像，非直连） |

**关键环境坑（务必记住）**：
- `github.com:443` 直连不通，git push 必须走 `gh-proxy.com` 镜像。
- 本机 `replace_in_file` 对本项目文件曾出现"假成功"，**改文件一律用 Python 原生 IO 写回并核对**：`io.open(p,'w',encoding='utf-8',newline='')`。行尾用 `raw.replace('\r\n','\n')` 归一化，写回时按原风格还原。
- PowerShell `Get-Content` 读中文文件需指定编码，否则可能被守卫拦截或乱码。
- `delete_file` 工具只能删工作区内的文件；项目目录在外，删临时文件用 Python `os.remove`。
- 用户 API 密钥（SecretId/SecretKey）曾提供过，但**不要写进任何文件**；CLI 登录态已持久化，正常部署不需要密钥。若 CLI 凭据丢失，需向用户重新索取。

---

## 3. 架构与文件职责

```
拉屎/
├── index.html        # 短地址入口：iframe 包装，指向 CloudBase 托管域名（不要当游戏本体改）
├── docs/index.html   # 备用 iframe 包装页（Pages 曾切到 /docs，后切回 /，保留作备份）
├── game.html         # 游戏本体结构：CSS + SVG 角色模板 + DOM 骨架（无内联 JS）
├── game.js           # 全部游戏逻辑：弹簧物理/粒子/音效/皮肤/账号 UI/长按蓄力
├── cloud.js          # CloudBase 账号层：匿名登录 + rdb（Supabase 风格）读写 ls_users
├── config.js         # ENV / TABLE / SAVE_DEBOUNCE_MS / SUPPORT（打赏）/ ADS（广告位）
├── deploy.ps1        # 一键部署脚本：上传 4 文件到 CloudBase 静态托管
├── README.md         # 面向用户的说明
└── HANDOFF.md        # 本文档（面向 AI）
```

**线上链路**：
```
用户 → github.io/la-shi/ (iframe 包装)
     → CloudBase 托管域名 (game.html as index.html)
     → game.js 内 window.CloudAuth (cloud.js)
     → CloudBase rdb → ls_users 表
```

**为什么用 iframe**：CloudBase 免费版不能把 `github.io` 加进跨域白名单（跨域设置要付费版），直接在 GitHub Pages 调 API 会被 CORS 拦。iframe 让游戏跑在 CloudBase 自己域名下，跨域自动放行，用户仍看到短地址。

---

## 4. 标准迭代流程（每次改动都走一遍）

### 4.1 改代码
- 视觉/CSS/SVG 结构 → `game.html`
- 玩法/动画/粒子/音效/交互 → `game.js`
- 账号/数据库 → `cloud.js`（改前先读 §6 坑）
- 环境参数 → `config.js`
- 用 Python 原生 IO 写回，改完 `node --check game.js cloud.js config.js`（game.html 是 HTML 不用 check）

### 4.2 真机验证（必做）

起本地服务（若未运行）：
```powershell
Start-Process -FilePath "python" -ArgumentList "-m http.server 8130 --bind 127.0.0.1" -WorkingDirectory "c:/Users/Administrator/CodeBuddy/拉屎" -WindowStyle Hidden
```

写验证脚本到工作区（示例骨架）：
```js
const { chromium } = require('playwright-core');
(async () => {
  const exe = 'C:\\Users\\Administrator\\.cache\\hyperframes\\chrome\\chrome-headless-shell\\win64-152.0.7977.30\\chrome-headless-shell-win64\\chrome-headless-shell.exe';
  const browser = await chromium.launch({ executablePath: exe });
  const page = await browser.newPage({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  const errs = [], cerr = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') cerr.push(m.text()); });
  await page.goto('http://127.0.0.1:8130/game.html?t=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
  // ... 这里放针对本次改动的断言 ...
  console.log(JSON.stringify({ /* 结果 */, errs, cerr }, null, 2));
  await browser.close();
})();
```
运行：
```powershell
cd "c:/Users/Administrator/CodeBuddy/20261121180127"
$env:NODE_PATH = "C:\Users\Administrator\CodeBuddy\20260402085532\node_modules"
node _verify.js
```
要求：`errs` 和 `cerr` 都必须为空。

**当前玩法的验证要点**：
- 短按（pointerdown 立刻 pointerup）= **不计分**（产品决策）
- 长按约 0.87 秒憋满 = 计 1 分；按住 2 秒 ≈ 2 分
- 连击 15 解锁墨镜、连击 30 解锁超人（`window` 上无直接 API，靠 `localStorage.ls_combo_best` 和皮肤面板 `.locked` 判断）
- 皮肤切换后 `localStorage.ls_skin` 持久化
- 页面 `document.hidden=true` 时动画暂停
- 云端模式：短地址（iframe）内 frame 的 `#mode` 显示「云端」

**动画元素验证坑**：角色有 idle 摆动，`locator.click()` 会因元素"不稳定"超时——用 `page.evaluate` 派发 `PointerEvent` 或 `click({force:true})`。

### 4.3 部署到线上
```powershell
powershell -ExecutionPolicy Bypass -File "c:/Users/Administrator/CodeBuddy/拉屎/deploy.ps1"
```
脚本把 4 个文件传上去（本地 `game.html` → 云端 `/index.html`）。**Game.js 等改动必须跑这个，否则线上不变。**

线上验证（短地址 + iframe）：
```js
await page.goto('https://kegaiisyou.github.io/la-shi/?v=' + Date.now(), { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const frame = page.frames()[1]; // iframe 内的游戏页
// 在 frame 上做断言，如 frame.locator('#poop svg .tier').count()
```

### 4.4 推送 GitHub（镜像 + token）

`gh` CLI 未安装；git credential（Windows 凭据管理器）里有 `kegaiisyou` 的 token，但 `git credential fill` 在 PowerShell 直接管道会失败，需用 bat 文件：

创建临时 `_cred.bat`（工作区）：
```bat
@echo off
echo protocol=https> "%TEMP%\gitcred.txt"
echo host=github.com>> "%TEMP%\gitcred.txt"
echo.>> "%TEMP%\gitcred.txt"
git credential fill < "%TEMP%\gitcred.txt" > "%TEMP%\gitcredout.txt" 2>"%TEMP%\gitcrederr.txt"
del "%TEMP%\gitcred.txt"
```

创建临时 `_push.ps1`（工作区），读 token（不打印）、commit、走镜像 push、还原 remote：
```powershell
cmd /c "<工作区>/_cred.bat" 2>$null | Out-Null
$credPath = Join-Path $env:TEMP 'gitcredout.txt'
$lines = Get-Content $credPath
[System.IO.File]::Delete($credPath)
[System.IO.File]::Delete((Join-Path $env:TEMP 'gitcrederr.txt'))
$tok = ($lines | Where-Object { $_ -like 'password=*' }) -replace 'password=',''
$repo = "c:/Users/Administrator/CodeBuddy/拉屎"
& git -C $repo add -A 2>&1 | Out-Null
& git -C $repo commit -m "<描述>" 2>&1 | Out-Null
$url = "https://kegaiisyou:$tok@gh-proxy.com/https://github.com/kegaiisyou/la-shi.git"
$env:GIT_TERMINAL_PROMPT = '0'
& git -C $repo push $url main 2>&1 | Out-Null
& git -C $repo remote set-url origin "https://gh-proxy.com/https://github.com/kegaiisyou/la-shi.git"
```

> push 时 PowerShell 会把 git 的 stderr 进度包装成 NativeCommandError 红字，但只要输出有 `main -> main` 就是成功。

### 4.5 收尾
- 删除工作区所有 `_*.js`/`_*.ps1`/`_*.bat`/`_*.py` 临时脚本（用 `delete_file`）
- 更新 `README.md`（若玩法/地址/部署方式变化）
- 更新本文档 §0 现状与 §7 历史

---

## 5. 账号系统（CloudBase PG 模式）

- **环境**：PG 模式（新建环境默认），数据库是 PostgreSQL，**不是**旧版文档型集合。
- **初始化**：`app = cloudbase.init({ env })`；`db = app.rdb()`（Supabase 风格 `.from().select()/.eq()/.insert()/.update()`）。
- **认证**：`app.auth().signInAnonymously()`，JWT 角色是 **`anon`**（不是 `authenticated`）。
- **表**：`public.ls_users`，列：`id / username / nickname / salt / pass / best / created_at`。
  - 坑：`user` 是 PG 保留字，列名必须是 `username`。
  - 坑：必须给 `anon` 授予 INSERT/UPDATE 权限 + RLS policy，否则注册报 `permission denied`（详见 README）。
- **密码**：`salt + '|' + pass` 的 SHA-256，前端算，不明文存库。
- **登录态**：localStorage `ls_me`，刷新免登录。
- **分数**：`ls_best` 本地最高分；登录后 `pushBest` 防抖 1.5s 写云端；排行榜按 `best` 倒序 Top 20。
- **跨设备域名**：`github.io` 无法加白名单（要付费版），靠 iframe 绕过；本地 localhost 默认放行。

---

## 6. 历史坑与已修问题（别重复踩）

| 问题 | 根因 | 现状 |
|---|---|---|
| 点击/Q弹动画不生效 | `.idle` 动画定义在 `.pop` 之后，CSS 覆盖了点击动画 | 已修（`!important` + 弹簧物理驱动） |
| 注册报 `permission denied` | 匿名登录 JWT 角色是 `anon`，只给 `authenticated` 授了写权限 | 已补 `anon` 的 GRANT + POLICY |
| `user` 列报错 | PG 保留字 | 已改 `username` |
| 线上 CORS 拦截 | github.io 不在白名单且免费版不能加 | 已用 iframe 包装绕过 |
| GitHub Pages 换 source 后不刷新 | CDN 缓存顽固 | 已改回根目录 index.html 做包装，不用 /docs |
| 游戏大改后线上没变 | 忘了跑 deploy.ps1 | 每次改完必跑 |
| `game.js` 有 BOM | 编辑器保存带 `\ufeff` | 已去，注意别再加 |
| 皮肤面板关闭后提示消失 | `classList.add('gone')` 与 `style.display=''` 两套机制混用 | 已统一为只用 `gone` class |
| idle 动画导致 Playwright 点击超时 | 元素一直在动，被判"不稳定" | 用 `force:true` 或 `dispatchEvent` |
| 动画元素静止时仍每帧写 DOM | 4 段 tier 每帧 setAttribute | 已加活跃度判定，静止隔帧写 |
| 临时截图/脚本混入仓库 | 豆包改版时留下 `_*.png`/`_*.py` | 迭代结束必须清理 |
| 防刷榜不能靠 RLS 的 JWT sub | 实测 CloudBase PG 网关不把 JWT `sub` 注入 `request.jwt.claim.sub`（RLS 里为 NULL），云函数客户端调用默认 `EXCEED_AUTHORITY` | 改用 `anon_uid` 唯一索引 + 触发器增量上限；彻底防刷榜需控制台配置云函数权限后服务端写分 |

---

## 7. 迭代历史（git log）

```
a763c56 feat: 便池存档 + 冲马桶入袋（ls_save_v1，满 5 冲水，best 改累计入袋口径）
187f8a0 feat: 打赏入口 💖「支持作者」+ 三种内嵌广告位（config.js SUPPORT / ADS 驱动）
2b38e77 feat: 捏出即飞走的屎堆 + 抛物线弹射 + 惊奇表情 + 长按防选中
60585c3 feat: 长按蓄力憋屎玩法 + 压力仪表 + 修 hint 恢复 bug
834a72a feat: 四段软体角色 + 堆叠效果（豆包美术）+ 修 BOM 与静止隔帧写入
b9812da perf: 粒子空转跳过/30fps背景/页面隐藏暂停 + 连击解锁皮肤 + JS 拆分为 game.js
2c3c1c3 feat: 挤出拉长动画 + 拉丝效果 + 墨镜屎/超人屎皮肤
c5ea92e feat: Q弹点击动画 + 7 款皮肤（按最高分解锁）
db332e7 feat: 添加一键部署脚本 deploy.ps1 并更新文档
```

187f8a0 feat: 打赏入口 💖「支持作者」+ 三种内嵌广告位（config.js SUPPORT / ADS 驱动，含 outputs 测评报告存档）
更早：iframe 包装、CloudBase PG 适配、username 列名修复等（见 `git log`）。

**美术来源**：`game.html` 的 SVG 角色与多轮视觉迭代由「豆包」完成；接入/修复/部署由本 AI 完成。后续美术协作可继续让豆包改 `game.html` 的 SVG/CSS，但**改完必须走 §4 验证+部署+推送流程**。

---

## 8. 当前玩法速查（改玩法前先读）

- 交互：**pointerdown 开始按住**，持续约 0.87 秒憋满 → `burst()` 一坨飞出落地堆着、+1 坨进便池（满 5 才冲水入袋）；未满松手 → 憋回去（pq 回落）。飞出的屎 = 双层元素：外层 flyers 数组在 tick 里跑抛物线位移（vx 匀速 + vy0 向上 + g=2100），内层 CSS `poopLaunch` 负责压扁→弹射→落地回弹（时长 `--flydur` 与 JS 飞行时间同步）。`resetToSeed()` 必须**立即**调用（不能延迟，否则出现两坨），惊奇表情靠给飞出的 el 加 `charge` class 320ms 实现。
- 长按防选中：`*` 全局 `-webkit-user-select:none; user-select:none; -webkit-touch-callout:none;` + `selectstart` 拦截（INPUT/TEXTAREA 除外，登录框要能打字）。
- 连击：1.15 秒内连续爆出累计 combo；15 解锁墨镜、30 解锁超人（`unlockByCombo`）。
- 皮肤：9 款，按 `best`（= `bag` 累计入袋数）或 `comboBest`（`ls_combo_best`）解锁；彩虹有流光动画；墨镜/超人是 SVG 装饰。
- 升级：`need(n) = 10 * n²`；`lv` 由 `bag` 反算（`levelFrom()`），冲水后一次性升级，不再按单局分数。
- 存档：`ls_save_v1 = {v:1,bag,toilet}`；`bag` 同时镜像到 `ls_best` 与云端 `best`。满池拦截在 `pressOn()` 和 `burst()` 双保险；冲水函数 `flushToilet()`；刷新恢复用 `restorePile()` 的 `instant` 模式（不播飞行动画）。
- 音效：WebAudio 合成（无外部音频文件），有静音开关 `ls_mute`。
- 无障碍：尊重 `prefers-reduced-motion`；角色可键盘操作（Space/Enter）。

---

---

## 9. 刷榜漏洞根治（2026-11-26）

**问题**：旧 UPDATE policy 是 `USING(true) WITH CHECK(true)`，anon 可直接改任意用户 `best`，只受"单次增量 ≤50"触发器限制——攻击者反复调用即可把任何人刷上榜首。

**探索过的死路**：原计划开云函数权限走服务端写分。实测此 PG 环境 Web 匿名登录态 `callFunction` 在 `tcbopenapi` 链路下被平台默认拒绝（`EXCEED_AUTHORITY`）；OPA 策略（用 `tcb policy set`）无论 `allow if {true}` / `allow if {rt==functions, at==anon}` 都无法覆盖——deny 规则能回显生效、allow 不能翻盘。`DescribeResourcePermission`/`ModifyResourcePermission` 均报"当前 API 不支持 PostgreSQL 环境"。**结论：此环境 Web 匿名不能调云函数，别再走这条路。**

**关键突破**：数据库**有 `auth.uid()` 函数**（`auth` schema），Web 匿名登录态下它返回当前 JWT sub（实测与 `auth.getLoginState().user.sub` 完全一致）。此前误判"RLS 拿不到 uid"是因为查了 `current_setting('request.jwt.claim.sub')`（该键确为 NULL）——**正确姿势是用 `auth.uid()`**。

**最终方案**：RLS 行级隔离，无需云函数、无需改客户端代码：
```sql
DROP POLICY IF EXISTS ls_anon_update ON public.ls_users;
CREATE POLICY ls_anon_update ON public.ls_users FOR UPDATE TO anon
  USING (anon_uid = auth.uid()) WITH CHECK (anon_uid = auth.uid());
DROP POLICY IF EXISTS ls_update ON public.ls_users;
CREATE POLICY ls_update ON public.ls_users FOR UPDATE TO authenticated
  USING (anon_uid = auth.uid()) WITH CHECK (anon_uid = auth.uid());
```
- 玩家只能改自己 `anon_uid = auth.uid()` 那一行，改别人返回 0 行（RLS 静默过滤，不报错）。
- 配合既有触发器（增量 ≤50、anon_uid 不可变、best 非负）。
- **实测**：两个独立匿名身份 A/B，A 改自己 best→成功(30)，A 改 B→`data:[]`；线上全流程（注册/登录/pullBest/pushBest=42/排行榜命中）全绿、0 pageerror。

**副作用**：`anon_uid IS NULL` 的历史账号（早期测试号）不再能被任何人改分——预期行为，真实玩家注册时均绑定。

**环境残留状态**：
- OPA 策略当前为 `package authz.user / allow if { true }`（全放行，游戏不用云函数，无影响；无删除命令只能 set）。
- 探针云函数 `lsProbe` 已删除；诊断函数 `dbg_my_uid*` 已删除；测试账号已清空。
- 临时文件 `cloudbaserc.json` / `functions/` 及 `_*.py`/`_*.js` 探针在收尾时清理。

**最后更新**：2026-11-26（RLS 行级隔离根治刷榜）

---

## 10. 打赏 / 赞助入口 + 内嵌广告位（2026-11-26）

个人无执照方案，**不接广告联盟**（资质+备案+流量门槛高，单页 H5 收益低），走爱发电 / 微信 / 支付宝收款码。

- 入口：`game.html` HUD 顶栏 `.hud-acts` 内的 `#supportBtn`（💖）；面板 `#supportOverlay`。
- 配置：`config.js` 的 `SUPPORT = { ENABLED, AFDIAN, WECHAT_QR, ALIPAY_QR, NOTE }`。
  - `AFDIAN`：爱发电主页链接（个人可开，无需执照）。
  - `WECHAT_QR` / `ALIPAY_QR`：收款码图片，可填完整 URL 或 `data:image/png;base64,...`（**base64 写法无需额外传图**，改完跑 `deploy.ps1` 即可）。
  - `ENABLED: false` 完全隐藏入口；全部留空时面板显示「分享给朋友」降级文案，不报错。
- 逻辑：`game.js` 第 12.5 节读 `window.LS_CONFIG.SUPPORT` 动态渲染；`supEsc()` 做属性转义；关闭按钮 + 点遮罩均可用。
- 部署：改 `config.js` 后必须跑 `deploy.ps1`（它会上载 config.js 到云端）。
- 验证：`_verify_support.js`（已清理）真机覆盖空配置 / 有配置 / 两种关闭 / 皮肤面板回归，0 pageerror + 0 consoleError；线上 iframe 同样通过。

### 内嵌广告位（`config.js` 的 `ADS`）

同样走个人无执照方案：**不接广告联盟**（资质/备案/iframe/流量门槛），自建广告位，图片+链接配置化，留空完全不显示。

- 四种配置：`BANNER`（footer 底部常驻矮条）、`INTERSTITIAL.EVERY`（每 N 次爆屎弹一次插屏，0=关闭）、`OPEN`（开屏，`ONCE_PER_SESSION` 会话去重）、`REVIVE`（点「重新开始」时先弹，关掉才真正重置）。
- 每个位填 `IMAGE` 才生效；`LINK` 点击跳转、`TEXT` 文案、`TITLE` 标题、`CLOSE_TEXT` 关闭按钮文案。
- 插屏/开屏/复活共用 `#adOverlay` 动态渲染；`#adClose` 和点遮罩都可关闭。复活广告的关闭回调 `adAfterClose` 执行真正的 `doReset()`，所以分数在广告关掉前保持不变。
- `adBurstCount` 在 `burst()` 的 `toilet++` 后累加；`ADS.ENABLED:false` 或 `IMAGE` 留空时全部不生效，玩法零影响。
- 验证：`_verify_ads.js`（已清理）真机覆盖空配置降级 / banner 渲染 / 插屏触发与关闭 / 复活拦截与重置 / 开屏会话去重 / 皮肤与打赏回归，0 pageerror + 0 consoleError。

---

## 11. 便池存档 + 冲马桶入袋（2026-11-27）

**需求**：玩家每次重开网页便便归零；改成有上限的便池（5 坨），满 5 后点「冲马桶」才把 5 坨转入背包。

**口径变更（必须记住）**：`best` 不再是"单局最高分"（便池上限 5 会让皮肤/等级/榜单全废），而是**累计入袋数 `bag`**。页面大数字、`ls_best`、皮肤解锁、`levelFrom(bag)`、云端 `ls_users.best`、排行榜全部同口径。旧 `ls_best` 迁移为 `bag` 起始值，不丢老进度。

**实现要点**：
- `game.js` 状态：`TOILET_CAP=5`、`bag`、`toilet`、`SAVE_KEY='ls_save_v1'`；`loadSave()`/`persist()` 读写 `{v:1,bag,toilet}`，并镜像 `ls_best`。
- `burst()`：满池直接 return（`pressOn()` 也拦并 toast）；正常一坨只 `toilet++`，不升等级、不解锁皮肤。
- `flushToilet()`：`toilet<=0` 提示；1~5 坨均可冲（`render()` 里 `fb.disabled = !has`，不再等满池）；把 `landed` 元素加 `.flushed` 播冲走动画，460ms 后 `clearLanded()`；`bag += toilet`、`toilet=0`、`persist()`、`scheduleSave()`，再统一处理升级/解锁/音效/震动/飘字。
- 解锁判定改成 `oldBag < need && bag >= need`，避免冲水跨过整 5 时漏解锁。
- 「重新开始」`doReset()` 只清便池，不动背包。
- 刷新恢复：`spawnLandedPoop(..., instant=true)` 直接落位并加 `.instant` 关掉飞出动画；`restorePile()` 在启动 `loadSave()` 之后调用。
- 云端 `best` 有单次增量 ≤50 的触发器，`syncBagToCloud()` 用 `pullBest` + `pushBest` 每轮最多 +50 分段追平（老档 300 分也能上云）；`scheduleSave()` 防抖后调它。登录/启动时云端值更高则覆盖本地，更低则反向分段同步。

**验证**：`_verify_toilet.js`（临时脚本，验证后清理）真机 8 项全绿：初始态、5 坨入池、刷新保留 5 坨+落地堆、满池拦截、冲水后 bag=5/toilet=0、存档写入、再刷新保留、旧档 `ls_best=37` 迁移；0 pageerror + 0 consoleError。后续改为「有 1~5 坨即可冲」，`_verify_partial.js` 真机 3/3 通过（3 坨未满时按钮可用且显示 +3、冲水后 bag=3、刷新保留）。`_verify_online.js` 线上 iframe 验证新 UI 生效（0 pageerror）。**已部署上线**（2026-11-27）。
- **CLI 部署坑**：本机 PATH 没有 `tcb`，`deploy.ps1` 直接跑会报「无法识别 tcb」。可用 npm exec 调起 `@cloudbase/cli@3.9.5` 逐个执行 `hosting deploy`（需先把 Node 目录加入 PATH）；CLI 登录态有效，沙箱拦 `reg.exe` 不影响上传结果。

**排行榜"数值没更新"排查结论（2026-11-27）**：
1. 未登录：`scheduleSave()` / `syncBagToCloud()` 都要求 `CloudAuth.me()`，未登录玩家只存本地，不上榜。榜单面板现在会显示「未登录，你的背包不会上榜」提示。
2. 延迟：原来冲水走 1.5s 防抖，刚冲完就开榜单会看到旧值。已改为冲水直接调 `syncBagToCloud()`（正在同步时排一次补同步）。
3. 拉取时机：榜单只在点击时读一次。现在点击时若已登录且 `bag>0`，会补同步并 1.2s 后重拉一次。
4. 口径：榜单 `best` 已是累计入袋数；老账号云端旧值只有被本地 `bag` 超过才会覆盖。
5. 同步失败：`pushBest` 返回 false（换设备导致 `anon_uid` 与当前匿名身份不符，RLS 静默过滤；或网络错误）现在会 toast 提示，不再无声失败。
验证：`_verify_rank_sync.js` mock 真机 3/3 通过（冲水即时 push、榜单显示新值、未登录提示）。
- **测试号清理（2026-11-27）**：线上曾残留未绑定 `anon_uid` 的历史测试号 `id=8 / 带薪拉屎 / best=0`，RLS 导致它永远无法更新、却占着榜单。已用 `tcb db execute -e la-shi-d9g35yrnaef3ef5b9 --sql "DELETE FROM public.ls_users WHERE id = 8 AND anon_uid IS NULL"` 精确删除（AffectedRows=1）；现库仅剩 `id=7 / 拉屎大王`（已绑定，best=10）。CLI 用默认角色即可，`--role postgres` 会被拼成不存在的角色名而报错。


---

## 12. 容器阶级化（2026-11-27）

**需求**：后期容器容量涨到几千几万，格子显示和「冲马桶」文案都要跟着升级。

**实现**：
- `config.js` 新增 `VESSELS`（20 档），每档含 `name / short / cap / need / verb / label / icon / fx`。`need` 是累计入袋数里程碑，`cap` 是当前容量，约 4 倍递增：5 → 20 → 100 → … → 25 万亿。`game.js` 用 `vesselFor(bag)` 查当前档，`vesselIndex()` 取档位做特效分级。
- 存档结构不变：`ls_save_v1 = {v:1,bag,toilet}`，`toilet` 继续存当前容器坨数；`bag` 上限放宽到 1e15，`loadSave()` 会 clamp 到当前容量。
- UI：`capacity <= 8` 显示格子（`#toiletSlots`），否则隐藏格子改显示 `#toiletBar` 进度条 + `#pileCount` 待入袋数字。`fmt()` 做紧凑格式化（`123456 → 12.3万`、`2e8 → 2亿`）；大数字也用于 `#score` / `#barPct` / `#best`。
- 按钮/文案：`#vesselName` 显示 `icon + name`；按钮 `${icon} ${label} +${fmt(n)}`；满容器 banner/toast 与冲水 banner 都取 `label`；升级时额外播 `容器升级 · ${name}`。
- 特效：`sfxFlush(tier)` 频率随档位降低；ring 半径/颜色、confetti 数量按 `fx`（ripple/wave/surge/cosmic）分级。
- 视觉上限：`MAX_LANDED = 8`，大容量只画 8 坨代表；`restorePile()` 也只恢复 `visualCap()` 个。**坑**：`spawnLandedPoop(..., instant=true)` 必须直接把 transform 落到 `x1/y1`，否则没有 flyer 驱动会全部叠在角色脚下（已修）。
- 数据库：`public.ls_users.best` 从 `integer` 改为 `bigint`（`ALTER TABLE public.ls_users ALTER COLUMN best TYPE bigint`），否则后期大数 pushBest 会数值越界。触发器 ≤50 与 RLS 不受影响。

**验证**：`_verify_vessels.js` 真机 5/5 通过（默认蹲坑格子模式、bag=137 自动游泳池数字模式、bag=123456/toilet=2345 大数紧凑显示+8 坨、大数冲水后 12.6 万、bag=95→100 升级换名提示）；0 pageerror + 0 consoleError。截图确认手机端按钮/进度条无溢出。


---

## 13. 容器命名调整 + 手动升级（2026-11-27，覆盖 §12 的自动升级与旧命名）

**变更原因**：用户反馈后几档「星海/宇宙/太虚/归一」等过于虚无缥缈，且需要补早期档位；同时要求容器默认不自动升级，先用按钮测试。

**新 20 档（全部为具体容器/水体）**：蹲坑(5) → 便槽(12) → 夜壶(20) → 马桶(35) → 水箱(60) → 洗手池(100) → 浴缸(180) → 小水池(300) → 游泳池(500) → 池塘(800) → 湖泊(1500) → 水库(5000) → 江河(2万) → 大海(10万) → 海洋(50万) → 深海(200万) → 海沟(1000万) → 地下海(5000万) → 超级水库(2.5亿) → 全球水网(10亿)。

**手动升级**：
- 存档升级为 `v:2`，新增 `vesselLevel`（0 起，默认蹲坑）。`currentVessel()` 按 `vesselLevel` 取档，`bag` 增长不再触发容器升级；`VESSELS[i].need` 只是预留字段，条件以后再加。
- 底部新增 `#upgrade` 按钮，测试期免费点击推进一档，满级禁用。点击后 `persist()` + `render()` + banner「容器升级 · X」+ 音效/彩纸。
- 老 v1 存档迁移：无 `vesselLevel` 时从 0 开始，用 `while (currentVessel().cap < toilet) vesselLevel++` 选最小可容纳档，避免存量被 clamp 丢失（曾写成看下一档 cap 导致 15 坨被压成 12，已修）。
- 特效档位 `fx` 从 `cosmic` 改为 `abyss`；`sfxFlush(tier)` 按档位降频。
- 验证：`_verify_manual.js` 真机 8/8 通过（默认蹲坑、bag=137 不自动升级、点击三次到马桶并切数字模式、刷新持久化、大海档大数显示、旧档 15 坨迁移到夜壶、满级禁用）；0 pageerror + 0 consoleError。截图确认四按钮换行可用。


---

## 14. 容器顺序重排（2026-11-27，覆盖 §13 的旧名单）

**用户反馈**：名字仍有错误，要评估先后；夜壶到底能装多少要查资料；最高到银河/星海/宇宙即可。

**查到的容量依据**：夜壶旧时「每壶能承载 5 斤左右尿液」≈2.5L；现代马桶水箱 3～6L（双冲 3/6L，老式可达 12L）；家用浴缸满水 230～320L；家用蓄水池 2～50m³；标准比赛泳池约 1890～2500 吨；小型水库库容可达百万 m³。

**最终 20 档（按体积升序）**：夜壶 → 水箱 → 马桶 → 洗手池 → 便槽 → 蹲坑 → 浴缸 → 小水池 → 游泳池 → 池塘 → 湖泊 → 水库 → 江河 → 大海 → 海洋 → 海沟 → 地下海 → 银河 → 星海 → 宇宙。游戏容量仍按 5×4^i 递增（5 → 1.37 万亿），只用来表达相对量级，不等于真实升数。注意蹲坑从「起手最小」改成了第 6 档：它本质是坑，真实容量远大于夜壶/水箱。

**实现**：`config.js` 的 `VESSELS` 整体重排；`game.js` 兜底默认档与 `game.html` 初始文案同步改为夜壶；`fx` 重新启用 `cosmic`（银河/星海/宇宙的 ring 改回紫色）。手动免费升级机制不变，`vesselLevel` 存档兼容。

**验证**：`_verify_order.js` 真机 7/7 通过（名单顺序、默认夜壶不自动升级、点3次到洗手池、海洋档 13.42 亿大数、旧档 15 坨迁移到水箱、满级宇宙 1.37 万亿且按钮禁用）；0 pageerror + 0 consoleError。

## 15. 小屎崽助手：自动产出 + 离线补算（2026-11-27）

**需求**：自动装置/动物持续挤屎；容器满停产；玩家不在也继续挤，离线先限 10 分钟、后续可升级；先看视觉效果。

**方案选择**：复用现有四段软体屎 SVG 做「小屎崽」放在主角左侧，零新增美术。进度环用 CSS `conic-gradient(--p)`，挤压/吐屎用 class 动画，状态文案显示倒计时或「容器满了 / 已休息」。底部新增 `#autoToggle`。

**实现要点**：
- `config.js` 新增 `AUTO = { ENABLED, INTERVAL_MS:120000, OFFLINE_CAP_MS:600000 }`。
- `game.js` 存档升 `v:3`，加 `autoOn / lastAutoAt / autoOfflineMs`；老档缺字段时走配置默认值。`autoOfflineMs` 单独落档，将来做离线时长升级只需改它（不用迁移结构）。
- **墙钟结算**：`settleAuto()` 用 `Date.now() - lastAutoAt`，按 `elapsed % interval` 保留零散进度；超过 `autoOfflineMs` 就截断。满容器/关闭时把 `lastAutoAt` 直接推到 now，不攒进度。
- `setInterval(autoTick, 1000)` 独立于被暂停的 rAF；`visibilitychange` 回前台也主动结算一次。启动时在 `restorePile()` 之前结算，屎堆直接显示最终状态。冲水/升级/重置都会重置 `lastAutoAt`。
- `applySkin()` 必须给 `#helperBody` 同时写 `innerHTML` 和 `varsStyle(s)`，否则 SVG 缺 CSS 变量会渲染成纯黑剪影（已踩坑）。
- `window.LS_AUTO_DEBUG` 是原型验证钩子（get/simulate/setInterval/setOfflineCap），正式版可删。

**验证**：`_verify_auto.mjs` 真机 21/21 通过——默认开启、SVG 渲染、v3 存档、在线产出、满容器截断与停产、助手满状态、冲水恢复、离线 30 分钟只算 10 分钟（带上限提示）、刷新持久化、开关双向、0 pageerror / 0 consoleError。桌面 480×820 与手机 390×844 截图确认助手不遮挡主角和按钮。

## 16. 离线归来结算卡 + 离线上限升级入口（2026-11-27）

**需求**：离线归来给一张结算卡（离开多久 / 补了几坨 / 撞没撞上限），把「10 分钟上限」做成看得见的升级动机。

**实现**：
- `config.js` 加 `AUTO.OFFLINE_TIERS = [10分, 30分, 1小时, 4小时, 24小时]`，和容器升级一样测试期免费点。
- `settleAuto()` 返回值扩展出 `awayMs`（真实离开时长）、`countedMs`（截断后实际补算）、`capMs`（结算当时的上限，供文案用）、`clipped`（被容量截断）。注意 `autoTick` 会每秒结算，`awayMs` 只有回前台/刷新那一次才有意义。
- 新增 `#offlineOverlay` 结算卡：大号 `+N 坨`、离开/补算/上限三行、条件文案（撞上限 / 容量截断 / 容器满 / 正常）。卡内升级按钮直接改 `autoOfflineMs` 并 `persist()`，卡片原地刷新上限和下一档，不关闭。
- 触发条件：离开 ≥60 秒且（有产出 or 撞上限 or 容器满）。启动在 `restorePile()` 后调 `maybeShowOfflineCard()`；`setInterval(autoTick, 1000)` 不弹卡；`visibilitychange` 回前台用 `autoTick(true)`（quiet，避免和卡片重复 toast/banner）再弹卡。
- **踩坑**：`maybeShowOfflineCard()` 里必须 `render()`，否则补算后的 `toilet` 只写进存档，DOM 上冲水按钮还是旧的 `disabled` 状态（真机验证因此超时过一次）。

**验证**：`_verify_offcard.mjs` 真机 22/22 通过——首屏不弹、撞 10 分钟上限文案与升级动机、卡内升级到 30 分钟并落档、下一档 1 小时、关闭/保持、2 小时只算 30 分钟、未撞上限提示、满容器停工说明、0 pageerror / 0 consoleError。桌面与手机截图确认卡片完整可读。

## 17. 按钮文案精简 + 重置账号全量清零（2026-11-27）

**需求**：用户反馈按钮备注太多，参考一般游戏精简文案；「重新开始」改为重置账号所有数据（皮肤解锁、容器、背包、排行榜）。

**文案**：`🤖 小屎崽：开 → 🤖 自动：开`、`⬆️ 升级 → 水箱 → ⬆️ 升级：水箱`、`⬆️ 升级离线时长 → 30 分钟（测试期免费） → ⬆️ 离线升级 → 30 分钟`、`收下这些屎 → 收下`、`重新开始 → 重置账号`；自动开关 toast 也压成「自动产出已开/已关」。

**实现**：
- `cloud.js` 新增 `resetBest(username)`：查 `id` 后 `update({best:0}).eq('id')`，沿用 RLS 行级隔离（只能改自己）；失败返回 false，不抛错。导出到 `window.CloudAuth.resetBest`。
- `game.js` 的 `doReset()` 从「只清容器」升级为全量清零：`bag/toilet/lv/best/vesselLevel/combo/comboBest/curSkin` 归位，自动助手设置与 `lastAutoAt` 回配置默认，删除 `ls_save_v1 / ls_best / ls_combo_best / ls_skin`，重新 `applySkin()` + `renderSkins()`，**保留 `ls_me` 登录态**；再调 `resetBest` 清云端榜。
- 新增 `#resetOverlay` 确认卡（确认重置 / 取消），点遮罩等于取消；REVIVE 广告回调改成先弹确认卡。
- `doReset()` 定义在皮肤段之前，但 `comboBest / renderSkins / lastOfflineRes` 都是 `var` 或函数声明，靠提升可访问。

**验证**：`_verify_reset.mjs` 真机 21/21 通过——短文案、确认弹窗与取消不清档、确认后背包/容器/皮肤/连击/自动设置归零、夜壶与 0 分、云端 `resetBest` 收到正确用户名、登录态保留、黄金皮肤重新上锁、离线升级与收下按钮短文案、0 pageerror / 0 consoleError。

## 18. 修复离线弹窗 / 排行榜未清 / 冲水重置倒计时（2026-11-27）

**用户反馈**：①离线回来没弹结算卡；②重置账号后排行榜数据还在；③清空容器按钮把自动倒计时重置了。

**根因与修复**：
1. **弹窗**：`setInterval(autoTick,1000)` 在后台标签页仍被节流执行（约每分钟一次），每次都按墙钟结算并把 `lastAutoAt` 推进，导致回前台时 `awayMs` 只剩几十秒，达不到 60 秒门槛。改为 `autoTick()` 在 `document.hidden` 时直接返回，回到前台的 `visibilitychange` 再一次性结算 + 弹卡。真机用 `Object.defineProperty(document,'hidden',...)` 模拟后台 30 分钟验证通过。
2. **排行榜**：`resetBest()` 的 `update` 在 RLS 不放行时返回 0 行且不报错，旧实现直接 `return true`，玩家看到「已清零」但榜上还在。改为 update 后回读 `best` 确认；未登录提示「登录后才清排行榜」，跨设备提示「请用原设备登录清榜」。另用 `tcb db execute` 把两个测试账号（id 7 拉屎大王 / id 9 带薪拉屎）的 `best` 直接清零，线上榜单现在都是 0。触发器 `ls_users_guard()` 只限制单次**增加** ≤50，减到 0 不会被拦；RLS UPDATE 的 USING/WITH CHECK 都是 `anon_uid = auth.uid()`，所以跨设备无法改，这是既有设计。
3. **倒计时**：冲水和升级容器原本都写 `lastAutoAt = Date.now()`，把进度清零。新增 `holdSince`（容器满 / 助手关闭时记下暂停起点，落档到 v3）；暂停期间冻结 `lastAutoAt`，恢复时 `lastAutoAt += now - holdSince` 顺延。冲水 / 扩容 / 重新开启都走恢复逻辑，不再重置。

**验证**：`_verify_fixes.mjs` 真机 15/15 通过——后台 30 分钟不弹卡、回前台弹卡且显示 30 分/+5 坨、满容器记录 `holdSince` 并落档、冲水后 `holdSince=0` 且 `lastAutoAt` 顺延、重置仍全量清零、0 pageerror / 0 consoleError。

## 19. 榜单双向对齐 + 离线卡片极简化（2026-11-27）

**用户反馈**：①排行榜又和实际数据不同步；②离线弹窗标题改「欢迎回来」，只显示离线时长和收益。

**榜单不同步根因**：
- 触发器 `ls_users_guard()` 有「单次增量 ≤50」限制，而游戏容器早已到几百/几万容量，一次正常冲水入袋 >50 就被拒；旧 `game.js` 虽做了 50 一段的分批追平，但 `guard > 200` 最多追 1 万，且**云端高于本地时完全不处理**——本地重置成 0 后打开榜单，云端旧值会一直显示。
- 修复：`tcb db execute` 重建 `public.ls_users_guard()`，删掉增量上限，只保留 `anon_uid immutable` 和 `best >= 0`；`cloud.js` 新增 `setBest(username, value)`（可升可降，update 后回读确认，RLS 不放行返回 false），`pushBest` 成为它的别名，`resetBest = setBest(...,0)`；`game.js` 的 `syncBagToCloud()` 改成一次 `setBest(me.user, bag)`，冲水和打开榜单都触发，且打开榜单时 `me` 存在即同步（不再要求 `bag>0`）。
- 注意：RLS 仍是 `anon_uid = auth.uid()`，跨设备登录后只能看不能改，失败会提示「请用原设备登录」。

**卡片极简**：标题「欢迎回来」，去掉「实际补算 / 离线上限 / 上限提示文案」三块，只留「离开时长」和「+N 坨（这次离线收获）」；升级按钮 `display:none` 默认隐藏，**只有 `res.clamped` 撞上限时才露出**，兼顾之前要的升级动机。

**验证**：`_verify_sync_card.mjs` 真机 13/13 通过——标题/收益/时长/单行信息/无多余说明、未撞上限隐藏升级、撞上限显示升级、云端高于本地拉回 12、本地为 0 清零云端旧值、本地高于云端推到 25、0 pageerror / 0 consoleError。截图确认卡片清爽。

## 20. 跨设备账号：服务端校验密码重绑（2026-11-27）

**用户选择**：方案 2「跨设备账号」。原设计把 `anon_uid` 绑死在首次注册设备，换手机后只能本地玩。

**先排除的路**：
- SDK 3.11.2（`cloudbase.full.js`）有 `signInWithUsernameAndPassword` / `signUpWithEmailAndPassword`，但**没有** `signUpWithUsernameAndPassword`。
- 尝试用 `auth.currentUser.updateUsername()` 或 `updateEmail(email, pass)` 把匿名账号转正，均被拒：`PERMISSION_DENIED user scope want [user profile:w], but got [anonymous]` / `匿名用户不支持修改`。当前环境没开匿名升级和内建账号注册入口，无法从客户端安全迁移。
- 云函数旁已被平台拒权，不能做服务端注册代理。

**最终方案（等效于跨设备）**：保留自建账号表与用户名密码，新增服务端重绑函数。
- `CREATE EXTENSION IF NOT EXISTS pgcrypto;` 后用 `encode(digest(salt || '|' || password,'sha256'),'hex')` 在数据库里校验密码（客户端只传明文密码给 RPC，不传哈希，避免直接拿库里的哈希伪造）。
- `public.ls_claim_device(p_username,p_password) RETURNS bool SECURITY DEFINER`：校验 `auth.uid()` 非空 → 查用户 → 校验密码哈希 → `UPDATE anon_uid = auth.uid()`。只 GRANT 给 anon/authenticated。
- `ls_users_guard()` 删掉 `anon_uid immutable` 限制（正常 UPDATE 仍受 RLS `anon_uid=auth.uid()` 约束，不能改别人的 uid），保留非负校验。
- `cloud.js` 新增 `claimDevice()` 调 `db.rpc('ls_claim_device',...)`；`login()` 密码校验成功后自动重绑，返回 `bound` 字段。顺手修了 `setBest/pullBest` 没 `sanitize(username)` 导致超 20 字符用户名查不到行的 bug。
- `game.js` 登录后 toast 显示「设备绑定失败」（若失败），同步失败提示改成「退出后重新登录绑定设备」。

**用户操作**：新设备打开游戏 → 点「退出」（如果已登录旧态）→ 用原来的用户名密码登录一次 → 自动重绑，之后分数正常同步。

**验证**：`_verify_claim.mjs` 真机 9/9 通过——设备 A 注册并写 42、设备 B（全新匿名身份）登录自动重绑、B 读到 42 并写 77、A 读到 77、错误密码重绑失败、0 pageerror。验证后清理了测试账号行。

## 21. 挂机时长并入科技树 + 分类标题去计数（2026-12-01）

**用户要求**：小屎崽的挂机时长升级做成科技；科技树分类标签右边不要 `x / y`。

**实现**：
- `config.js` 的 `AUTO.OFFLINE_TECH` 与 `OFFLINE_TIERS.slice(1)` 对齐，四档门槛/花费为 `30/15`、`120/60`、`480/240`、`1440/720`（need/cost）。`game.js` 把 `AUTO` 与 `cfgNum` 提前到科技节点定义之前，让节点能直接复用档位配置。
- 新增 `IDLE_TECH_NODES`（`idle_1`~`idle_4`），`needTech` 串成垂直链；新增 `TECH_GROUPS` 的 `idle` 分组（排在挤压产出之后）。渲染复用容器扩容思路：`renderIdleChainCard()` 只显示「当前上限 → 下一档」一张卡，解锁后 `autoOfflineMs` 写回下一档并 `persist()`，卡片自动推进；满级显示「无需继续升级」。
- 删除离线卡 `#offUpgrade` 按钮与 `nextOfflineTier()`，卡片重新回到极简两行；`fmtCap()` 保留给链卡复用。
- 老档迁移：`loadSave()` 里按已有 `autoOfflineMs` 补齐 `idle_*` 科技，避免以前免费点过的上限在科技树里重复出现；反向也按科技标记补回上限，防止存档不一致。`doReset()` 已清空 `tech` 并把上限恢复为 `OFFLINE_CAP_MS`。
- `renderTechPanel()` 的 `title()` 不再接收 `countText`，容器组与常规组都不再拼接 `doneCount / all.length`；`game.html` 删除 `.tech-group-title > span:last-child` 和 `#offUpgrade` 样式。

**验证**：`_verify_idle_tech.mjs` Playwright 真机 13/13 通过——六个分类标题无计数、挂机分组只有一张链卡、初始 10→30 分钟、条件不足禁用、解锁扣 15 可用便便且 `bag` 不变、上限写 30 分钟、刷新后保留、老档 1 小时自动折算为 `idle_1/idle_2` 并露出 4 小时卡、重置清档、离线卡只剩「收下」且仍显示 11 分 0 秒/+5 坨、0 pageerror / 0 consoleError。

## 22. 科技解锁只保留花费（2026-12-01）

**用户反馈**：门槛太多会复杂，「去掉所有的门槛，有花费就够了」。

**改动**：科技节点不再有 `need`（累计便便）、`needTech`（前置科技）、`needItems`（材料）三个条件，只保留 `cost`；`techLockReason()` 只判断 `rawPoop < cost`。`techReqText()`、`isTechVisible()`、`techDef()` 及渲染里的前置徽标/材料文案全部删除，科技卡只显示「花费 X 可用便便」，可用便便不足时按钮禁用。容器扩容与挂机升级仍用单卡渐进推进，但同样只看花费。

**配置**：`AUTO.OFFLINE_TECH` 去掉 `need` 只留 `cost`；`VESSELS[].need` 保留为花费基数（实际 cost = need/2），不再作为累计门槛。`RECIPES` 的制作材料是配方本身，不属于科技解锁条件，保持不变。

**验证**：`_verify_cost_only.mjs` Playwright 本地与线上各 8/8 通过——分类标题无计数、11 张科技卡全显示且条件行只有「花费 X 可用便便」、`gold1` 在 `bag=0` 且无材料时仍能花 150 解锁、只扣 `rawPoop`、挂机/容器链卡只花 15/3 并推进档位、重置清档；本地与线上均 0 pageerror / 0 consoleError。已部署 `game.html → /index.html`、`game.js`、`config.js`。

## 23. 连击增益 + 自动冲水 + 每日任务（2026-12-01）

**用户确认要做**：连击短时加速、自动冲水科技、每日任务面板。

**实现**：
- `config.v3.js` 新增 `COMBO`（`BUFF_MS=5000`，`TIERS=3/8/18 → +10%/20%/30%`）与 `DAILY`；2026.12.02.24 起 DAILY 改为核心循环四项：`CRAFT` 1 次奖 20、`FULL_FLUSH` 1 次奖 30、`COMBO` 3 连击奖 40、`AUTO_FLUSH` 1 次奖 50。
- 连击：`comboBuffUntil/comboBuffLv` 控制 5 秒窗口；`squeezeRate()` 在节奏科技基础上再乘连击增益；`#comboBuff` 在连击 HUD 内显示 `⚡x.xs`，不新增界面。重置与刷新都清掉。
- 自动冲水：新增 `autoflush1`（cost 600，group `vessel`）。`maybeAutoFlush()` 在满桶时调用 `flushToilet(true)`，复用原来的入账、`persist()`、`syncBagToCloud()`、升级/皮肤播报链路；2026.12.02.23 起自动冲水不再跳过堵点，而是按 `CLOG.AUTO_CHANCE`（默认 8%）判定，`unclog1` 把它降到 `AUTO_CHANCE_UNCLOG`（2%）。`settleAuto()`、`burst()` 和解锁瞬间都会尝试自动冲水；`autoFlushing` 防递归。`#flush` 点击显式无参调用，避免把事件对象当成 `auto`。
- 每日任务：「📜 任务」面板与 `PANELS` 入口。`daily` 存档含本地日期、`craft/fullFlush/combo/autoFlush` 四项进度和领取标记；跨天自动重置，`doReset()` 清空。制作、满桶冲水、连击、自动冲水分别累计进度；`TECH_NODES` 全解锁不再自动达标。旧档当天 `flush` 折算到 `fullFlush`，`claimed.flush` 折算到 `claimed.fullFlush`。`renderTaskPanel()` 用进度条 + 领取按钮，奖励只加 `rawPoop`。
- 顺手把工作区里重新出现的科技计数收掉：分类标题只保留容器 `Lv.x` / 挂机上限，普通分组和顶部汇总都不再显示 `x / y`。

**验证**：`_verify_retention.mjs` 本地 7/7 通过；2026.12.02.24 起改为 `tests/conservation.test.mjs`（9/9）+ Playwright 真机验证——手动堵点 40%/疏通 12%，自动堵点 8%/疏通 2%，云合并旧档不回刷材料，四项任务达标后各有领取按钮、领取只加 `rawPoop`、旧档 `flush` 迁移为“满桶冲水”；0 pageerror / 0 consoleError。发布走 `release.sh`，不再直接部署裸 `game.js` / `cloud.js`。

## 聊天表 ls_chat 维护铁律（2026-12-01）

- **禁止 `DELETE FROM public.ls_chat` 全表清空**。曾两次为清理自测消息直接全表删除，把真实用户消息一起删了。
- 自测消息统一用 `[t]` 前缀（例：`[t] 刚上线，先占个楼`），清理时只按前缀删：
  `DELETE FROM public.ls_chat WHERE body LIKE '[t]%'`
- 聊天记录本身没有自动清理策略，会长期保留；前端 `chatList(30)` 只拉最近 30 条，更早的不显示但仍在库里。


## 2026-12-02 铁律：CDN 按路径缓存，`?v=` 不生效

CloudBase 静态托管 + CDN 是**按文件路径**缓存的，改 query（`game.js?v=xxx`）不会绕过去。
实测：部署新 game.js 后，带新 query 请求仍返回旧内容。

**发布规则**：每次改 game.js / cloud.js / config.js，必须换新文件名（递增版本），
index.html 里同步改引用，再部署新文件名 + index.html。
- 当前：config.v3.js / cloud.v3.js / game.v4.js
- 下次改：game.v5.js（或 cloud.v4.js）

## 版本化发布流程（2026.12.02 起）

**为什么要版本化**：CloudBase CDN 按**文件路径**缓存（max-age 300 / s-maxage 600），`?v=` 一律无效；发版必须换新文件名（`game.vN.js` + `main.vN.html`），入口拿到新路径才会真的加载新代码。

**发版四步**
1. 改 `game.js` / `game.html`，其中 `LS_VER` 与 `version.json.v` 必须一致（如 `2026.12.02.6`）。
2. 生成新文件：`cp game.js game.vN.js`；由 `game.html` 替换脚本引用的 `game.vX.js → game.vN.js` 生成 `main.vN.html`。
3. 写三个版本描述文件：
   - `version.json` → `{"v":"...","main":"/main.vN.html"}`（游戏内自检用，同源 fetch）
   - `version.js` → `window.__LS_VER={"v":"...","main":"/main.vN.html"};`（入口壳用）
4. 部署 `game.vN.js` / `main.vN.html` / `version.json` / `version.js`。

**入口壳（GitHub Pages 根 + `docs/` 两份，源是仓库根目录）**
- 壳里先加载 `version.js` 再设置 iframe src：
  - `version.js` 必须用 `<script src>` 加载，**不能用 fetch**：静态托管不返回 `Access-Control-Allow-Origin`，跨域 fetch 会被浏览器拦下。
  - 加载失败/超时 1.2 秒兜底到云端根 `/`（云端根 `index.html` 也要同步成 latest 游戏本体）。
- 壳必须保留原来的凭据桥接（`ls_cred` / `ls_cred_cleared` / `bridge=1`）逻辑，别把游戏本体直接放到 GitHub Pages 根：那样游戏会跑在 github.io 域，老玩家在 tcloudbase 域的本地档会“消失”。
- **铁律**：根目录 `index.html` 与 `docs/index.html` 必须是**同一份壳**，不要用游戏 HTML 覆盖。

**不做的事**：不做「打开就强刷」。入口自动指向新路径即可；游戏内设置面板有「版本 / 更新」行，发现云端更新会把按钮变成「⬆ 更新到 x」，由玩家自己点。代价是新版本最多滞后 5–10 分钟（`version.js` 本身也受路径缓存）。

## 账号态与“退出还留数据”的坑（2026.12.02 修复）

1. **脚本引用要跟着换名一起改**：改 `cloud.js` 后必须同步把页面引用的 `cloud.vN.js` 换成新文件并部署；否则前端跑的还是旧代码，账号/退出逻辑改了也等于没改（本轮就踩过，`main.v7` 引的是 v3）。
2. **身份不能只靠 localStorage**：手机端 iframe 的存储会被清空/隔离，`me()` / `savedCred()` 现在都有内存兜底（`memMe` / `memCred`），存储读不到也认本次会话的登录态。
3. **所有要身份的视图先过登录门**：`ensureLoggedIn(cb)` 会在打开聊天、排行榜、设置前等自动登录完成，避免“刚刷新就点开榜单显示未登录”。
4. **退出 = 无条件清本机**：先尽力推云（最多等 4 秒），无论推没推上都清 `ls_save_v1 / ls_best / ls_combo_best / ls_skin / ls_save_owner / ls_me / ls_cred` + sessionStorage + 桥页凭据，然后 reload。
5. **bfcache 自愈**：`pageshow` 的 `persisted` 为真（浏览器直接复用内存旧页）时重载一次。这是“打开瞬间强刷”的温和替代——正常打开不多付一次加载。
6. **设置页诊断行** `#diagNote`：版本 / 壳内还是直连 / 存储是否可用 / 当前账号，用来远程判断玩家到底跑在哪个版本。

## 管理猿 / 调试台（v11, 2026.12.02.11）

- **管理猿 = 反馈管理员**：`isAdmin()` 判定 `CloudAuth.me().user === '管理猿'`（大小写归一）。
  登录后顶部昵称后面出现「反馈管理员」标签；设置页自动显示「📮 反馈收件箱」并拉取列表；菜单按钮红点 = 未处理反馈条数。其他账号看不到收件箱、也看不到调试台。
- **调试台（`#panel-dev`，仅管理猿）**：`PANELS` 里 `need: function(){ return isAdmin(); }`，`panelAllowed()` 支持函数式 need；`refreshRail()` 在 `refreshUser()` 之后重建左侧导航，登录/退出即时生效。
  功能：加 1000 / 10000 便便、自定义发放、容器装满、立即冲水、科技全开、清空科技、模拟离线 30 分钟、连击三档、三档表情预览、推送云档、拉云档、清云端档、造测试反馈、复制存档 JSON（剪贴板）、检查新版本、重载页面、自动间隔直接改。
  `devGive()` 会同步 `bag/best/rawPoop/lv` 并 `persist()+render()+renderSkins()+renderBagPanel()`，等价于正常产出链路，不会造成存档不一致。
- **注意**：调试台改的是真实存档，会随云档同步；测试完记得用「还原/重置」或退出登录恢复。

## 稳定性加固（2026.12.02.13）

1. **多端同账号不再互相覆盖**：`cloudSaveNow()` 推送前先 `savePull()`，用 `mergeSave()` 做「只增不减」合并（bag/rawPoop/vesselLevel/toilet/lastAutoAt 取大，tech/items/equipped 并集取大，daily 取较新日期），有增量时回写本地并提示「已合并其他设备的进度」。合并最多每 3 分钟一次，避免频繁读。
2. **存储受限不再静默丢档**：`persist()` 写入后回读校验，失败即 toast 提示，并在设置页诊断行长期显示「存储受限」。
3. **回前台复查版本**：`visibilitychange` 每分钟最多一次 `checkUpdate(true)`，发版后玩家切回前台就能看到「有新版本」。
4. **云端组件不可用要说人话**：启动 8 秒 `cloudOn` 仍为 false 时提示「云端组件没加载出来 / 云端连不上」，而不是点了登录没反应。
5. **错误兜底不误伤**：只捕获开局 8 秒内的**致命**错误（`ev.message` 存在）才提示「点一下屏幕重开」，**绝不自动 reload**；单个资源 404（广告图等）不算致命。
6. **发版脚本 `release.sh`**：`./release.sh 2026.12.03.1` 自动做语法检查 → 换新文件名 → 写 version.json/version.js → 部署 → **校验线上脚本字节数一致** → commit+push。加字节校验是因为踩过一次事故：手工生成时把 `game.js` 写空，线上出现 3 字节脚本、玩家白屏。
7. 已知残留风险：`version.js` 本身受 CDN 路径缓存（最多 5–10 分钟），发版后有短暂「拿到旧路径」，游戏内「检查更新」与回前台复查可以补救；多端同时在线时，合并窗口内仍可能出现一台设备晚 3 分钟才看到另一台的进度。

## 版本通道改走数据库 + 全链路换名（2026.12.02.15~17）

1. **版本信息进数据库**：新建 `public.ls_meta(key text PK, value text, updated_at)`，唯一行 `key='version'`，`value` 是 JSON 文本。`release.sh` 发版时自动 `UPSERT`（用 `json_build_object()` 拼，避免 shell 吃引号）。游戏 `checkUpdate()` 先 `CloudAuth.metaGet('version')`，拿不到才退回静态 `version.json`。实测把库里版本改成 `2099.01.01`，游戏 4 秒内就显示「⬆ 更新到 2099.01.01」——**数据库请求不走 CDN，没有滞后窗口**。
   - 建表时要单独 `GRANT SELECT` + `CREATE POLICY ... FOR SELECT USING (true)`，否则 anon 读不到。
   - `tcb db execute` 传 SQL 时**不要在 SQL 里手写 JSON 双引号**（会被 shell/tcb 吃掉变非法 JSON），用 `json_build_object(...)::text`。
2. **cloud 层也按版本换名**：`cloud.v5.js` 是源码母版，`release.sh` 每次生成 `cloud.<VER>.js` 并改写 `main` 里的引用。之前只换 `game.js` 的名字，改账号层（`cloud.*.js`）仍会踩 CDN 缓存。`config.v3.js` 还是固定名（配置极少改，需要时同样处理）。
3. **排行榜只显示真玩过的人**：`renderRankRows()` 先 `filter(best > 0)`，避免 0 分新号占位。
4. **数据清理**：删掉 19 个自动化测试账号（`ns_t_* / lo_t_* / v6test* / shell* / v7t* / mem* / dev0* / on_t_* / f13488 / o42801 / lo84203`），排行榜恢复为「带薪拉屎 1899 / 拉屎大王 54 / 管理猿 10」；删掉 3 条自造测试反馈与云端 `probe.json`。
5. **已知未解**：`mergeSave()` 是「只增不减」，若 A 设备花掉便便、B 设备还留着旧值，合并会把花掉的数量补回来（理论可刷便便）。真要修需要给存档加 `bagAt` 时间戳、按较新一端取 bag，尚未做。

## 加载页（2026.12.02.19）

- **结构**：`game.html` 的 `<body>` 第一个元素 `#boot`，纯 HTML+SVG+CSS，无图片、无外部依赖，不占加载时间。米色渐变铺满整屏，中间是「跪在 WC 门口敲门的小人」：门随敲击轻微抖动、手臂 1.25s 一轮叩击三下、身体持续高频发抖、头侧一滴汗、腰侧两条抖动线、手旁敲击声波。
- **画法**：四肢用「先粗深色线、后细亮色线」的 `stroke-linecap:round` 叠出带描边的胶囊，比椭圆拼贴干净；唇色 `#F7D9B8`、衣服 `#E9A33C`、门 `#F4E2C4/#D9B48A`，全部沿用游戏配色。
- **退场**：`game.js` 尾部 `render(); renderSkins();` 之后调 `hideBoot()`，最短展示 700ms，淡出 420ms 后 `display:none`；另有 `window.load` 与 3 秒超时两重兜底。
- **纯 CSS 兜底**：`#boot` 同时挂了 `bootAutoOut .6s ease 7s forwards`，即使主脚本整体挂掉，加载页也会在 7 秒后自动淡出，不会永久挡屏。
- **注意**：本地 `file://` 打开 `game.html` 时不会退场（`game.html` 引用的是带版本号的 `game.<VER>.js`，本地只有 `game.js`），这是预期行为；线上正常。

### 排队进度（2026.12.02.20~22）

- 文案：主行「憋不住了，快开门」，副行「还有 N 人在排队」+ 三点；加载完成时主行切「轮到你啦」、副行整行淡出、最后一人同时淡出。
- 队列：门左侧 3 个远处排队的人（cx 22/44/66），各有发顶与捂肚子的小手，整体上下微浮 `bootQWiggle`。
- **进度由纯 CSS 驱动，不用 JS 计时**：`.qkid` 分别 `animation-delay: .64s / 1.28s` 淡出（离门最近的先走），最后一人的 `animation:none` 保持不动；数字 `3/2/1` 三层叠放，切换点对齐「小人淡出完成」的 0.98s / 1.62s（`bootNumFade` / `bootNumStay`）。
- 为什么不用 `setInterval`：脚本本身就在加载，等它跑起来才知道要加载多久；用 CSS 让动画在 HTML 一出现就自己走，脚本晚到也不会卡住进度。
- 加载极快（<0.7s）时只能看到 3→2 的过渡就退场，属于预期；加载 3s 时 1.6s 走完 3→1，最后剩 1 人静止等门开。

## 玩法调优（v24 · 2026.12.02.24）

三条一起改，叠加在「自动冲水保留堵点 + 存档经济守恒」（bcddec2）之上：

1. **皮肤门槛拉长**：`SKINS.need` 0/10/30/60/100/150/200/250/300 → 0/50/200/600/1500/4000/10000/25000/60000；
   连击捷径 `needC` 15/30 → 25/40（否则高门槛会被 15 连击直接绕过）。
2. **升级成本增速快于容量**：`VESSEL_TECH_NODES` 的 `cost = ceil(need*0.5)` → `cost = ceil(need*(0.6 + i*0.28))`
   （i 为第几档升级，系数 0.6→5.64）。容量仍按 ×4；第 20 档升级价 1.72e11 → 1.94e12。
3. **科技树 51 → 61 项**：新增 `EXTRA_TECH_NODES`（挂 `TECH_NODES` 末尾）
   - `multi4` 四份挤压（`holdMult` 返回 4，`burst` 已有 `min(holdMult(), cap - toilet)` 防溢出）
   - `comboext` 连击延时（`comboBuffUntil` 时长 ×1.8，5s→9s）
   - `unclog2` 高压疏通（`clogChance(auto)` 最前置判断：手动 5% / 自动 1%）
   - `goldboost` 黄金回炉（`squeezeRate()` 末位 ×1.12，给黄金便便工艺一个长期出口）
   - `PACE_COSTS` 8→12 级（追加 9000/22000/55000/140000）
   - `AUTO_SPEED_COSTS` 6→8 级（追加 5000/12000）

**踩坑**：远端并行提交了同名 v23（162276B，含经济守恒修复），我方 v23 先部署把云端覆盖成 157277B。
处理方式：`git reset --hard origin/main` → 在其上重跑三项 patch → 发 v24；随后把仓库里的 v23 两份文件重新部署回云端（现 162276B 与仓库一致）。
**教训**：发版前先 `git fetch` 看 origin/main 是否已前进，避免同版本号互相覆盖。

**注意**：`config.v3.js` 依旧是固定文件名，改 `VESSELS/PACE` 这类配置仍需靠版本号换名间接生效（game.js 内联了大部分数值，本次不受影响）。

## 挂机层扩量（v26 · 2026.12.02.26）

四条一起加，全部挂在「小屎崽」组，组内变成 4 张链式卡（数量 / 产量 / 铲屎 / 时长）：

1. **只数 5 → 8**：`HELPER_CNT_COSTS = [150,700,2600,9000,30000,100000,300000]`（tech id `team_1..7`）
2. **产量**：`HELPER_YIELD_COSTS=[400,1800,7000]`（`yield_1..3`），每只崽每次 1 → 4 坨；
   结算 `settleAuto` 的 `n` 改为 `floor(elapsed/step) * helperCount() * (1 + helperYieldLv())`
3. **铲屎效率**：`SCOOP_COSTS=[600,2500,10000]`（`scoop_1..3`），冲水入袋 +8%/级；
   `flushToilet` 里算 `bonus = floor(toilet*0.08*scoopLv())`，**同时加进 bag 与 rawPoop**（否则破坏守恒）
4. **离线时长 7 档**：`OFFLINE_TIERS` 追加 72h / 168h，花费 2400 / 6000；
   `OFFLINE_TECH_CFG` 与 `OFFLINE_TIERS` 都改成「config 不足条数就用内置默认」——config.v3.js 是固定文件名，
   被 CDN 缓存的旧 config 只有 5 档，不兜底会导致新档位一天内都不可见。

**并发冲突（第二次）**：远端并行提交 `2a9ab9d`（每日任务改核心循环，daily 结构从 flush/gain/tech 换成
craft/fullFlush/combo/autoFlush）与 `880f4b8`（同样发 2026.12.02.25）。
处理：`git reset --hard origin/main` → 重跑 patch（注意 `daily.gain` 已不存在，锚点必须改）→ 发 v26；
随后把仓库里的 v25 三件套重新部署回云端。
**流程已改**：发版前强制 `git fetch` + 比对 `origin/main` 与 `HEAD`，不一致就不发。

## 私聊 bug 修复：ls_chat 触发器 room 白名单（2026-12-03，仅数据库，无发版）

**现象**：私聊消息全部落到世界频道（`ls_chat` 里 `room LIKE 'dm:%'` 行数为 0）。
**根因**：`public.ls_chat_guard()` 触发器函数里的房间白名单是 `^(world|team|dm:[A-Za-z0-9:_|-]+)$`，而私聊房间键是 `dm:u:用户名|a:匿名ID`，登录用户名含中文 → 正则不匹配 → 触发器**静默改写 room='world'**。前端 `chatRoomKey()`（game.js 114~119 各版本）一直是对的。
**修复**：`CREATE OR REPLACE FUNCTION public.ls_chat_guard()`，白名单放宽为 `^(world|team|dm:.{1,120})$`（任意字符、限长 120），其余（body 截断 40 / EMPTY / 12 秒 SLOW_DOWN 限频）保持原样。
**验证**：修复前后各插一行含中文用户名的 dm 行，修复前落 world、修复后保留 dm（已按 `[t]` 前缀清理）；Playwright 真机走 UI（点头像开私聊 → 发消息）落库 room=`dm:a:...|a:...`，0 pageerror / 0 consoleError。
**⚠ 接手注意**：这是纯数据库侧修复，不涉及 game.js/cloud.js，不占版本号；**不要把白名单改回纯 ASCII**，否则中文用户名玩家的私聊会再次静默变成世界频道。修复前用户已发到世界频道的几条「私聊」消息无法追溯迁移。

## 联机组队（2026.12.5.1）

**定位**：真·多人房间，不是本地便灵编队（便灵编队仍保留）。

**数据表 `public.ls_room`**（PG，`tcb db execute` 已建好）
- 字段：`id uuid pk / code text unique / host_uid / host_name / mode / floor int / status(wait|fight|done) / members jsonb / state jsonb / updated_at / created_at`
- 权限：`GRANT SELECT,INSERT,UPDATE TO anon,authenticated`；RLS 三条策略 `ls_room_read/ins/upd` 全部放开（房间是临时数据，靠房主权威和前端校验，不做行级归属校验；有恶意改表风险，属已知取舍）。
- 房间不自动清理：列表只展示 `status='wait'` 且 8 分钟内有更新的房；旧行留着不影响。
- 自测清理：`DELETE FROM public.ls_room WHERE host_uid LIKE 'u:cooptest%'`。

**同步模型**：房主权威 + 1.2 秒轮询
- `cloud.v5.js` 新增 `roomCreate/roomGet/roomOpen/roomUpdate/roomSelf`（`db.from('ls_room')`）。
- 房主每 1.3 秒跑一回合（`coopHostTick`），把整份 `state` 写回行里；队友只读不写（除加入/准备/离开）。
- 战斗是自动回合：每回合按存活成员轮换出手，怪物随机打一个活人；全灭判负。房主本地状态不被云端旧快照回退（`coopPoll` 对 host 跳过 fight 状态覆盖）。
- 胜利奖励：关卡 `rr × 0.7`、材料 `× 0.7`（至少 1），每人一份，`coopGranted[code:startAt]` 防重复；不扣挑战塔门票。
- `status='done'` 后房主点「返回房间」写回 `wait` 并清 `state`，房间可继续开下一把。

**入口**：左栏新增「组队」面板（`panel-coop` / `renderCoop`）；未登录先提示去登录。大厅有创建房间、5 位房间码加入、公开房间列表；房内显示房间码/关卡/四格成员（空位虚线），房主选层、开局，队员点准备。

**已知边界**：无 websocket，1.2 秒粒度；成员栏位 4；加入只允许 `wait` 状态；房主退出即解散（`status='done'`）；不做掉线托管与防作弊（房主结算，队友信任结果）。

## 去掉本地便灵编队 + 队伍聊天（2026.12.5.3）

**编队下线**：`TEAM_MAX / team / teamPick / teamList / teamSetSlot / teamClearSlot / memberStat / teamHpPool / teamDef / teamBlockHtml / teamPickerHtml` 全部删除；战斗回到“当前出战便灵单人流”，`playerHp/Atk/Def/Crit/Spd` 直接用 `playerStat()`。存档不再写 `team`（旧档里的 `team` 读取时忽略，不影响启动）。便灵面板只剩“出战”标记，不再有副将格与选人弹层。

**队伍聊天**：复用了现有 `ls_chat`，房间键 `dm:coop:<房间码>`（命中触发器白名单 `dm:...`，不需要改表/策略）。
- `coopChatLoad()` 每 3.2 秒拉最近 10 条，`coopChatSend()` 发送，客户端 12 秒冷却；服务端原本就有 12 秒限频与 40 字上限。
- 聊天区出现在房间页与战斗页底部，轮询/回合重绘不会清空正在输入的 `#coopChatIn`（`renderCoop` 开头检测焦点）。
- 重绘改按签名去抖：`status|turn|members|floor` 变了才整页重建，避免每秒闪。

**本轮发现并修掉的坑**：`release.sh` 会把 `game.html` 里的脚本名改成带版本号，本地重建 `_prev.html` 的正则只匹配 `game.2026.12.04.*.js`，发版后会指到旧文件，改成 `game.2026.12.*.js` 才每次都命中。

**验证**：23 项单测通过；Playwright 双客户端（localStorage 假云端）跑通建房→加入→准备→开打→同步→双向聊天；单人挑战塔战斗回归正常。

## 撤掉自建队伍聊天（2026.12.5.4）

组队房里的聊天输入区已删除（`coopChat*` 函数与 `.coop-chat/.cc-*` 样式一并清掉），房间页不再自己维护聊天通道。组队交流统一用原来的聊天系统：聊天页的「世界」「组队大厅」「私聊」三套频道，`ls_chat` 的 `world / team / dm:` 房间键不变，服务端 12 秒限频与 40 字上限也不变。

房间页只保留：房间码、关卡选择、四个成员格、准备/开始/解散。大厅提示里加了一句“聊天用聊天页的「组队大厅」”，不再做重复入口。

## 聊天增加“队伍频道”（2026.12.5.5）

原有的「世界 / 私聊 / 大厅」不动，在聊天页新增第 4 个 tab「队伍」：
- 房间键 `dm:coop:<房间码>`，复用 `ls_chat`，命中触发器白名单 `dm:.{1,120}`，**不需要改表或策略**。
- 只有知道房间码的人能进来，消息与其他频道互不混；`ls_chat` 的 SELECT 是全开的，所以“私密”靠房间码本身（5 位随机码），不是行级权限。
- 标题显示「队伍频道 · CODE」，未在队伍里时列表显示“先去组队建房/加入”的提示；离开或解散房间自动切回世界频道。
- 入口：组队房间页房间码右侧新增「队内聊天」按钮，关掉菜单后直接打开聊天页并切到「队伍」tab。
- 原「组队」tab 文案改为「大厅」，仍是原来的全服组队大厅 `team` 房。
- 限频仍是服务端 12 秒/条、40 字上限，与私聊一致。

## 聊天点名字 → 玩家卡片（2026.12.5.6）

- 聊天气泡里的名字现在可点，弹「玩家卡片」：便灵 / Lv / 攻血防 / 最高分 / 爬塔层，外加「私聊」「邀请组队」。
- 头像点击仍是直接开 1v1 私聊，保持旧习惯；名字点开卡片。房间成员列表的名字也可点，直接看资料。
- 资料来自新表 `ls_profile`（uid 主键，只读别人、只写自己），客户端每 15 分钟随存档 push 一次。SQL 见 `sql/ls_profile.sql`。**PG 恢复后必须先执行这份 SQL，否则卡片只能显示同房间成员的临时数据。**
- 邀请组队：房主在卡片上点「邀请组队」，会给对方发一条私聊「邀请你组队，房间码 XXXX」；私聊气泡里出现「加入队伍」按钮，点了直接进房（已在别的队伍会先确认离开）。非房主/不在队伍会给出提示。
- 邀请走的是普通私聊通道，仍受 12 秒/条、40 字限制；不是推送，对方要打开和你的私聊才看得到。

## 后端迁移 CloudBase PG → Supabase（v12.5.9，2026.12.5，已完成上线）

**起因**：免费体验版 3000 资源点耗尽，CloudBase PG 实例被平台隔离（`DATABASE_RESOURCE_ISOLATED`，402）。静态托管不受影响。迁移后：数据库/认证走 Supabase 免费版（500MB/50K MAU，新加坡区域），静态托管与短地址照旧走 CloudBase。

**Supabase 项目**：`onzuouiehptrgpzsdsrt`（20 位，注意含 ds），URL `https://onzuouiehptrgpzsdsrt.supabase.co`。凭证记录在 Obsidian `MyVault/拉屎大作战-Supabase凭证.md`（数据库密码 / anon key / 管理 token，token 可吊销）。

**改动清单**
- `vendor/supabase.min.js`：@supabase/supabase-js@2 UMD（包进仓库，不走外部 CDN，国内访问稳）。
- `cloud.v5.js`：底层从 `window.cloudbase` rdb() 换成 `window.supabase.createClient(CFG.SUPABASE.URL, CFG.SUPABASE.ANON_KEY)`。API 形状不变（`db.from().select().eq().../rpc()` 两个库同名），业务函数全部没动。差异处理：`ensureAuth` 走 `app.auth.getSession()/signInAnonymously()`；`anonUid` 取 `session.user.id`（=JWT sub）；`send()` 报错从 `error.message||error.details` 取（PostgREST 触发器异常在 details 里，如 `SLOW_DOWN` 仍能被 chatSend 的关键字匹配命中）。
- `config.v3.js`：新增 `SUPABASE: {URL:'', ANON_KEY:''}` 占位。**两值为空时 `CloudAuth.isCloud()=false`，游戏静默降级纯本地模式（冒烟已验证 0 报错）**——所以现在可安全发版，等填上密钥+跑完 SQL 才真正联机。
- `game.html`：cloudbase SDK script 行换成 `vendor/supabase.min.js`（去掉 `async`，UMD 本地包需同步加载；onload 仍派发 `cloudbase-ready` 事件，game.js 启动链路不变）。
- `supabase/migrations/0001_init_ls.sql`：一次性建库脚本（7 张表 + RLS + `ls_users_guard`/`ls_chat_guard` 触发器 + `ls_set_best`/`ls_claim_device` 函数 + Realtime publication + ls_meta.version 初始行）。**在 Supabase SQL Editor 整段 Run 一次**。RLS 沿用 CloudBase 口径：`ls_users` 读/注册全开、UPDATE 限 `anon_uid = auth.uid()::text`（Supabase 里 auth.uid() 是 uuid，必须 `::text` 转换，这是与 CloudBase 版 SQL 唯一的策略差异）；ls_chat/ls_save/ls_room/ls_feedback 全开（已知取舍不变）；ls_meta 只读。
- `release.sh`：部署循环加 `vendor/supabase.min.js`；原 CloudBase `db execute` 写 ls_meta 那步改为提示手动在 Supabase SQL Editor UPSERT（脚本不再自动写数据库）。
- `game.js`：`LS_VER` 硬编码随发版更新（发版前手工改，与版本化副本保持一致）。

**落地过程（已全部完成，2026-12-05）**
1. Supabase Dashboard 建项目 ✅（密码 `kegaiisyoulashi`，记录在 Obsidian `MyVault/拉屎大作战-Supabase凭证.md`）
2. 开匿名登录 ✅——管理 API `PATCH /v1/projects/<ref>/config/auth` `{"external_anonymous_users_enabled":true}`（CLI/控制台入口都探不到，走管理 API 成功；实测 `POST /auth/v1/signup {"provider":"anonymous"}` 返回 200 拿到 JWT）
3. 建库 ✅——`supabase db push --remote --yes`（CLI 登录用 access token，关联 `supabase link --project-ref`；注意迁移事务性：首次失败整体回滚，修好重推即可。踩坑：GRANT 函数权限必须放在函数定义之后）
4. 填 URL + anon key 进 `config.v3.js` → 发 v12.5.9 ✅（**注意 ref 是 20 位 `onzuouiehptrgpzsdsrt`，v12.5.8 曾抄漏 `ds` 两位导致 URL 错，已随 12.5.9 修正**）
5. 全链路云端验收 ✅：无头浏览器线上版实测 匿名登录→注册→登录→pullBest/pushBest(123)→metaGet→建房→房间读/改/轮询→聊天→排行榜 全绿，0 pageerror/0 consoleError；测试账号/测试消息/测试房已按前缀清理（`sbtest%`/`[t]%`，遵守聊天表铁律不全表清）

**遗留/已知取舍**
- 旧 CloudBase 数据（ls_users/ls_chat/ls_save/ls_room 存量）未迁移，Supabase 是从零开的新库；历史排行榜分数不会带过来。
- `game.js:6444` 的 `CLOUD_HOST` 仍指向 CloudBase 静态托管做版本检查——静态托管还在用，暂时不用改；数据库版本文案由 Supabase ls_meta 提供（发版后记得手动 UPDATE，release.sh 已不再自动写）。
- Supabase 免费版项目 1 周不活跃会 pause，需要手动 restore；上线后如有玩家访问就不会触发。
- 本机 git push GitHub 常断（网络/沙箱），发版脚本 push 失败不影响部署；攒的提交等网络通时手动 `git push`。
- 管理 token 用完随时在 Supabase 账号页吊销；service_role key 只存在于临时文件 `C:/Users/Administrator/AppData/Local/Temp/sb_role.key`（不在仓库）。

## 2026.12.5.10：点名字卡片的真机联调修复

Supabase 迁移（v5.9）后实测，修了 5 个真问题：
1. **收到私聊看不到对方**：原私聊列表只读本地 `chatPeers`，别人主动私聊你（含组队邀请）不会出现。新增 `CloudAuth.chatInbox(uid)`，按 `room like dm:%uid%` 拉最近 20 条，自动把对端加进私聊列表。
2. **登录后没有公开资料**：`profileSoon()` 只在存档时 15 分钟节流触发。登录成功和自动登录成功后各补一次 `profileSoon(true)`。
3. **建房要等 2–3 秒才进房**：`coopCreate` 原先是 建好 → 再 roomGet → 再 roomUpdate。改成用返回值本地构造 `coopRoom` 直接进房，实测 1.6 秒可见。
4. **历史邀请堆一堆都能点**：私聊里一串老邀请点进去报“已开打”。改为只有最新一条邀请渲染「加入队伍」按钮，旧的只留文字。
5. **聊天页被新手引导条挡住**（360 高屏最明显）：`openChat` 时挂 `window.__gdHold(true)` 暂时隐藏引导卡，`closeChat` 恢复；`tutRender` 尊重该开关。

真机验证（线上 Supabase）：cooptest1 / cooptest2 双账号登录 → A 建房 → A 在聊天点 B 名字 → 卡片显示 B 的真实资料（经典屎 Lv.3 / 攻120 / 血900 / 1.2万 / 4 层）→ 邀请 → B 的私聊列表自动出现 cooptest1 → 点进去看到邀请 + 「加入队伍」→ 一键进房，房间成员 2 人。无 pageerror。

## 2026.12.5.12：新手阶段先不出现小屎崽

- 首页的小屎崽助手改为“完成新手引导 + 已登录”才显示；没登录、或还在引导里，助手不出现。
- 助手没露面时 `settleAuto` 也暂停产出（只把 `lastAutoAt` 跟到当前时间），避免引导期间容器被偷偷填满。
- 引导第一步文案改准：原来说“按住中间的小屎崽”，会被理解成按助手；现在改成“按住中间虚线圈里别松手”。
- 验证：全新档 400/360 两档助手都隐藏、无报错；跳过引导仍未登录 → 仍隐藏；跳过并登录 → 1 秒内出现。

## 2026.12.5.13：小屎崽并入便灵（C + 甲）

用户选择：C（所有便灵都能产出）+ 甲（四条小屎崽科技挪进便灵面板）。

- 科技页删掉「产屎速度」「小屎崽」两组，节点仍保留在 `TECH_NODES` 里（用于购买/存档兼容）。
- 便灵详情页新增「后勤技能」区块：协产数量、单次产量、铲屎效率、产出速度、离线上限、自动冲水；标注“全体便灵共享 · 出战哪只都生效”，并显示当前便灵天赋（挤压/挂机/采集系数，来自 `charProduction`）。
- 购买事件从 `#techBody` 专属监听抽成 `onTechClick`，同时挂到 `#spiritBody`，在便灵页也能直接解锁；买完会重渲染便灵详情。
- 首页助手改名「后勤便灵」，点击不再跳科技树，直接打开便灵面板并定位当前出战便灵。
- 文案统一：小屎崽代班→后勤便灵代班、小屎崽代冲→便灵代冲、设置里“小屎崽自动产出”→“便灵自动产出”。
- 新手引导第 4 步补充：便灵同时负责战斗与挂机产出，点进去能看属性和后勤技能。
