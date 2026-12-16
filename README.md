# 拉屎大作战

H5 长按憋屎小游戏。按住 💩 蓄力、憋满一格掉一坨；便池最多存 5 坨，点「冲马桶」后这 5 坨一起进背包（永久累计），刷新或关页都不丢。带账号系统，可跨设备登录、云端同步背包数、排行榜。

> **AI 协作接手**：请读 [`docs/AI-交接文档.md`](docs/AI-交接文档.md)——含环境、验证、部署、推送、坑与迭代历史的完整工作流；版本流水见 [`docs/release-log.md`](docs/release-log.md)。旧 `HANDOFF.md` 已归档至 `docs/archive/`，不再代表现状。

## 访问地址

**https://kegaiisyou.github.io/la-shi/** （短地址，推荐）

该页是 iframe 包装，内嵌**同源**由 GitHub Pages 发布的游戏本体（`main.<VER>.html`）：外壳读 `version.js` 决定加载哪一版，并通过 `postMessage` 同步账号凭据。

> 2026-12-16 起不再使用 CloudBase 静态托管（续费要收费）。游戏文件、美术、供应商脚本全部入库，由 GitHub Pages 从 `main` 分支自动发布；后端（存档/账号/排行榜/版本元数据）继续走 Supabase。iframe 保留是为了外壳做版本路由与凭据同步，不再是跨域 workaround。
> ⚠️ 切换后游戏运行在 `github.io` 域，浏览器本地存档与旧 CloudBase 域是**两份**；登录同一账号即可从 Supabase 恢复云存档。

### 试玩通道（改动先试，不正式发版）

**https://kegaiisyou.github.io/la-shi/** —— 就是原来的短地址，不另配新地址。

- 执行 `./scripts/deploy-preview.sh`：把工作区代码生成到仓库根（`main.preview.html` + 3 个 `*.preview.js`），git push 后由 GitHub Pages 发布，并把 `version.js` 临时指向试玩入口；短地址外壳 `index.html` 原样不动，读 `version.js` 后自然加载试玩版。
- 账号凭据与游戏存档**同源**；设置页有「试玩版」红字标识。托管切换后浏览器本地存档是新的一份，登录同一账号即可从 Supabase 恢复云存档。
- **不改** `version.json`、`LS_VER`、数据库 `ls_meta.version`；不出 TapTap 包、不写 release commit，正式版号冻结不动。
- 发版自动回切：`release.sh` 会重新生成并 push 正式 `version.js`（指向 `main.<VER>.html`），短地址自动回到正式版，无需人工切换。
- 约定：日常改动一律先上试玩通道，攒够一批、确认后再执行 `./release.sh <新版本号>` 发一版，避免频繁发版。

## 容器与背包（存档）

- **容器**：`localStorage.ls_save_v1` 存 `bag`（累计入袋数）、`toilet`（当前容器里的坨数）和 `vesselLevel`（科技树升级的档位）；刷新后屎堆原样恢复。
- **科技升级**：默认从「夜壶」起步，容器升级在科技树「🚽 容器与冲水」分组里按档位渐进解锁；`VESSELS[i].need` 只作为科技花费基数（实际花费为 `need/2`），不再是累计门槛。
- **20 档容器（按真实容量从小到大）**：夜壶 → 水箱 → 马桶 → 洗手池 → 便槽 → 蹲坑 → 浴缸 → 小水池 → 游泳池 → 池塘 → 湖泊 → 水库 → 江河 → 大海 → 海洋 → 海沟 → 地下海 → 银河 → 星海 → 宇宙。容量 5 → 20 → 80 → … → 1.37 万亿。
- **容量依据**：夜壶约 2.5 升（旧时「每壶能承载 5 斤左右尿液」）；马桶水箱常见 3～6 升、老式 12 升；浴缸满水 230～320 升；家用蓄水池 2～50 立方米；标准泳池约 1890～2500 吨。最高三档收在银河 → 星海 → 宇宙。
- **显示**：容量 ≤8 画格子；>8 只显示数字 + 进度条，超过 1 万用「万 / 亿 / 万亿」紧凑格式；画面最多显示 8 坨，旁边数字标签提示待入袋数量。
- **冲水**：容器里有 1~cap 坨都能冲，满容器按钮高亮；文案和特效按档位变化（冲蹲坑 / 倒夜壶 / 放水箱 / 开水闸 / 倾海 / 调水…）。
- **背包**：页面大数字、`ls_best`、皮肤、等级和云端排行榜统一按累计入袋数计算；「重置账号」经确认后清空背包、容器、皮肤解锁、连击成就、自动助手设置和云端排行榜（`best` 清零），登录态保留；未登录或跨设备无法改云端时会有明确提示。
- **榜单同步**：`CloudAuth.setBest()` 把云端 `best` 直接对齐本地背包，可升可降；冲水和打开榜单都会对齐，本地为 0 时也会把云端旧值清零。数据库触发器已去掉「单次增量 ≤50」限制（它挡住了正常大额冲水），但保留 anon_uid 不可变与非负校验。
- **旧档兼容**：老 `ls_best` 自动迁移；老存档没有 `vesselLevel` 时默认夜壶，但会选一个装得下当前存量的最小档，避免刷新丢屎。云端 `ls_users.best` 已扩为 `bigint`。

## 小屎崽助手（自动产出 · 原型）

- 主角左边的小屎崽会按墙钟自动挤屎：默认每 2 分钟一坨，进度环 + 「下坨 mm:ss」倒计时显示状态；产出时挤压、吐出 💩，屎照样飞出落地。
- **容器满了就停产**，不攒零散进度；冲水或升级容器后重新计时。底部「🤖 小屎崽：开/关」可随时切换。
- **离线补算**：玩家离开（关页面/切后台）后按真实时间补产，当前上限 10 分钟；超过上限只算 10 分钟，回到前台/刷新时一次性入容器。用 `setInterval` 墙钟轮询而非 `requestAnimationFrame`（后台会暂停）。
- **离线归来结算卡**：离开 ≥1 分钟且有产出/撞上限/容器满时弹出，标题「欢迎回来」，只显示「离开时长」和「+N 坨」收益，没有额外升级按钮。后台标签页不逐次结算，回到前台才一次性补算并弹卡。
- **挂机升级科技**：科技树「🤖 挂机升级」分组用一张渐进链卡显示当前上限 → 下一档，只花可用便便解锁，离线上限按 10 分钟 → 30 分钟 → 1 小时 → 4 小时 → 24 小时推进；老档点过的免费升级会自动折算成已解锁科技。
- **暂停不清零**：容器满或助手关闭时用 `holdSince` 冻结倒计时；冲水 / 扩容 / 重新开启时把暂停时长顺延回计时基线，进度接着走，不从头开始。
- **自动冲水科技**：花 600 可用便便解锁后，容器满了会自动转入背包，复用冲水的入账与云端同步链路；自动冲水仍可能堵，但概率更低（默认 8%，学疏通后 2%），疏通科技对手动和自动都生效。
- **连击短时增益**：连到 3 / 8 / 18 时分别获得 5 秒的 +10% / +20% / +30% 蓄力加速，连击 HUD 直接显示剩余秒数。
- **每日任务面板**：「📜 任务」每天四个核心循环目标（制作一次 / 满桶冲水一次 / 连击达到 3 / 小屎崽代冲一次），完成可领取少量可用便便；跨天自动刷新，不影响累计分和排行榜。全科技解锁不再自动达标。
- 配置在 `config.v3.js` 的 `AUTO`（`INTERVAL_MS` / `OFFLINE_CAP_MS` / `OFFLINE_TIERS` / `OFFLINE_TECH`）、`COMBO`、`DAILY` 和 `CLOG`（含 `AUTO_CHANCE` / `AUTO_CHANCE_UNCLOG`）；存档 `ls_save_v1` 为 `v:4`，包含 `bag`、`toilet`、`vesselLevel`、`rawPoop`、`items`、`tech`、`equipped`、`daily`、`autoOn`、`lastAutoAt`、`autoOfflineMs`、`holdSince`、`rev`、`updatedAt` 和 `res`（累计产出/消耗，用于云合并守恒）。科技树分类标题只显示分组名，不再显示 `x / y`。

## 账号系统

- 环境：Supabase（PostgreSQL + Auth，项目 `onzuouiehptrgpzsdsrt`）；旧 CloudBase 环境已弃用
- 认证：匿名登录 + 自建账号表（`ls_users`）
- 密码：SHA-256 + 随机盐哈希，不明文存库
- 登录态：localStorage，刷新免登录
- 排行榜：按 `best`（累计入袋数）倒序 Top 20；未登录不会上榜，冲水后即时同步，打开榜单时还会补同步一次
- 防批量注册：注册时把当前匿名登录 uid（JWT `sub`）写入 `anon_uid` 列，唯一索引保证**一个设备身份只能注册一个账号**
- **换设备**：在新设备登录时调用服务端函数 `ls_claim_device(用户名, 密码)`，用 pgcrypto SHA256 校验密码后把 `anon_uid` 改绑到当前设备，用户名/密码/分数都不变。新设备操作：先点「退出」，再用用户名密码登录一次即可。密码错误则拒绝重绑。
- 分数保护：RLS 行级隔离（anon 只能更新自己 `anon_uid = auth.uid()` 的那一行）+ 触发器禁止负分；原先「单次增量 ≤50」限制已删除，避免正常大额冲水被误拒。
- 说明：曾尝试用 CloudBase 内建邮箱/用户名账号做跨设备 uid，但当前环境的匿名账号不允许 `updateUsername/updateEmail` 转正，且无法从客户端安全创建内建账号，因此采用上面的服务端密码校验重绑方案。

## 支持作者（打赏入口）

游戏内 HUD 右上角 💖 可打开支持面板。个人无执照方案，不接广告联盟，走爱发电 / 微信 / 支付宝收款码。

在 `config.js` 的 `SUPPORT` 中填写：

- `AFDIAN`：爱发电主页链接（个人可开，无需执照）
- `WECHAT_QR` / `ALIPAY_QR`：收款码图片，可填完整 URL 或 `data:image/png;base64,...`（后者改完跑 `deploy.ps1` 即可，无需单独传图）
- `ENABLED: false` 可隐藏入口

填完跑一次 `powershell -ExecutionPolicy Bypass -File deploy.ps1` 上线。留空时面板显示「把游戏分享给朋友」的降级文案，不会报错。

## 内嵌广告位

游戏内预留三种自建广告位，全部在 `config.js` 的 `ADS` 里配「图片 + 链接 + 文案」，留空就不显示，不影响玩法：

- `BANNER`：footer 底部常驻 banner
- `INTERSTITIAL.EVERY`：每 N 次爆屎弹一次插屏（0=关闭）
- `OPEN`：开屏广告，`ONCE_PER_SESSION` 控制同一会话只弹一次
- `REVIVE`：点「重新开始」时先弹广告，关掉后才真正重置

每个位填 `IMAGE`（URL 或 base64）才生效，`LINK` 是点击跳转，`CLOSE_TEXT` 是关闭按钮文案。个人无执照不接广告联盟，这些位可用来推自己的产品或接商单。

## 文件结构

| 文件 | 作用 |
|------|------|
| `index.html` | 短地址入口（iframe 包装页） |
| `game.html` | 游戏本体结构（UI + SVG 角色模板） |
| `game.js` | 游戏逻辑（渲染/动画/粒子/音效/皮肤/账号 UI） |
| `cloud.js` | CloudBase 账号层（匿名登录 + rdb 读写） |
| `config.js` | 环境 ID 与参数配置 |
| `docs/index.html` | 备用 iframe 包装页 |
| `README.md` | 本文档 |

## 部署说明

### 游戏本体改了之后

- 试玩：`./scripts/deploy-preview.sh`（生成试玩文件 + git push，Pages 1-2 分钟自动发布）
- 正式发版：`./release.sh <新版本号>`（生成版本化文件 + 同步 Supabase 版本 + git push + 线上校验）

静态文件全部入库，不再需要 `tcb` CLI 或 CloudBase 凭据；`index.html` 外壳仅在改版本路由/凭据桥接时才需动。

### 数据库权限（已配置）

```
GRANT SELECT, INSERT, UPDATE ON public.ls_users TO anon;
GRANT USAGE, SELECT ON SEQUENCE public.ls_users_id_seq TO anon;
CREATE POLICY ls_anon_read ON public.ls_users FOR SELECT TO anon USING (true);
CREATE POLICY ls_anon_insert ON public.ls_users FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY ls_anon_update ON public.ls_users FOR UPDATE TO anon USING (anon_uid = auth.uid()) WITH CHECK (anon_uid = auth.uid());
CREATE POLICY ls_update ON public.ls_users FOR UPDATE TO authenticated USING (anon_uid = auth.uid()) WITH CHECK (anon_uid = auth.uid());

-- 防批量注册：一个匿名身份只能注册一个账号
ALTER TABLE public.ls_users ADD COLUMN IF NOT EXISTS anon_uid text;
CREATE UNIQUE INDEX IF NOT EXISTS ls_users_anon_uid_uniq ON public.ls_users(anon_uid) WHERE anon_uid IS NOT NULL;

-- 分数保护：单次增量 ≤50、anon_uid 不可改
CREATE OR REPLACE FUNCTION public.ls_users_guard() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.anon_uid IS DISTINCT FROM NEW.anon_uid THEN
    RAISE EXCEPTION 'anon_uid immutable';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.best > OLD.best AND NEW.best - OLD.best > 50 THEN
    RAISE EXCEPTION 'score jump too large';
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.best < 0 THEN
    RAISE EXCEPTION 'negative score';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_ls_users_guard ON public.ls_users;
CREATE TRIGGER trg_ls_users_guard BEFORE UPDATE ON public.ls_users FOR EACH ROW EXECUTE FUNCTION public.ls_users_guard();
```

> 关键坑：匿名登录的 JWT 角色是 `anon` 不是 `authenticated`，必须给 `anon` 授予读写权限，否则注册报 `permission denied for table ls_users`。

> 刷榜防护（2026-11-26 已根治）：`auth.uid()` 在 Web 匿名登录态下**确实返回当前用户 JWT sub**（实测与 `auth.getLoginState().user.sub` 一致），只是此前查错了 setting 键 `request.jwt.claim.sub`（该键确为 NULL）。因此 UPDATE 策略收紧为 `anon_uid = auth.uid()`：任一玩家**只能改自己账号那一行**，无法改别人分数。实测：A 改自己 best 成功、改 B 的 best 返回 0 行。配合增量 ≤50 触发器，既防篡改他人，也防单次暴涨。
>
> 说明：无需云函数服务端写分。此前尝试 OPA 放通 Web 匿名 `callFunction` 失败（此 PG 环境 `tcbopenapi` 链路下 `anon` 身份调用云函数被平台默认拒绝，OPA 用户 allow 无法覆盖），行级隔离是更简洁可靠的方案。
>
> 旧账号兼容：`anon_uid` 为 NULL 的历史账号（如早期测试号）不再能被任何人更新分数——这是预期行为，真实玩家账号注册时均已绑定。

## GitHub

仓库：https://github.com/kegaiisyou/la-shi
本机 `github.com:443` 直连不通，remote 已设为镜像 `https://gh-proxy.com/https://github.com/kegaiisyou/la-shi.git`。

### v24（2026.12.02.24）
- 皮肤门槛拉长为 50 → 60000（连击捷径 25 / 40）
- 容器升级价系数 0.6 → 5.64 递增（成本增速快于容量）
- 科技树 51 → 61 项：四份挤压 / 连击延时 / 高压疏通 / 黄金回炉 + 挤压节奏 12 级 + 产速 8 级

### v26（2026.12.02.26）
- 小屎崽 5 → 8 只；新增产量（每只每次最多 4 坨）、铲屎效率（入袋 +24%）、离线时长 24h → 7 天
