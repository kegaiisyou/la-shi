# TapTap 一键登录：部署清单（大白话版）

> 方案 B：登录框里**多一个「用 TapTap 一键登录」按钮**，现有账号密码、云存档、排行榜、聊天、组队**一行都不动**。
> 前端、云函数源码、测试都写好了；只差**一把只有你能拿的钥匙**和一次上传。

---

## 1. 一句话说清为什么要你出手

TapTap 规定：玩家点登录时给的「临时条子」必须**在你的服务器上**换成玩家身份，换身份用的**密钥不能放进游戏里**（放在网页里等于公开）。
所以我的游戏里不能写这把钥匙，得由你去开发者中心拿，放进一个只有服务器能看的地方。

**你把钥匙插上，我做的按钮就能亮。**

---

## 2. 你要做的 4 步（照着点）

### 第 1 步：拿两串字符

TapTap 开发者中心 → 你的游戏 → **游戏服务 / 小游戏配置**（找不到就搜「MiniApp ID」）：

- `MiniApp ID`（官方叫 appid）
- `小游戏密钥`（官方叫 secret）

> 如果这里显示「未开通」，先开通游戏服务。这步和以前 Supabase SQL Editor 一样，只能你本人登录操作。

### 第 2 步：把云函数放到服务器上

源码已经写好：`supabase/functions/taptap-login/index.ts`（一个文件，没有额外依赖）。

**首选（Supabase 后台）**：Supabase Dashboard → Edge Functions → 新建 `taptap-login` → 把文件内容贴进去 → 部署。
命令行方式：`supabase functions deploy taptap-login`

> 如果 Supabase CLI 登录不上（以前那个 `sbp_` 凭证失效过），**换个能跑 JS 的地方也行**：任意云函数 / Node 服务器，把这段逻辑贴上去、暴露成一个 HTTPS 地址即可。它只做三件事：收条子 → 问 TapTap 换身份 → 在账号表里建/绑账号。

### 第 3 步：填 5 个环境变量（只在服务器上填）

| 变量名 | 填什么 |
| --- | --- |
| `TAPTAP_MINIAPP_ID` | 第 1 步的 MiniApp ID |
| `TAPTAP_MINIAPP_SECRET` | 第 1 步的小游戏密钥 |
| `SUPABASE_URL` | `https://onzuouiehptrgpzsdsrt.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → 项目设置 → API → service_role（**不是** anon key） |
| `SUPABASE_ANON_KEY` | 同一个页面里的 anon / publishable key |

> ⚠️ 这 5 个**一个都不能**写进 `config.v3.js` 或任何网页文件。前两个是钥匙，后三个是数据库权限。

### 第 4 步：把地址填进来，重新打包上传

把云函数的公网地址填到 `config.v3.js`：

```js
TAPTAP_LOGIN: { ENDPOINT: 'https://你的云函数地址/taptap-login' }
```

然后执行（或让我执行）：

```bash
./release.sh <新版本号>          # 生成版本化 config 并部署网页版
./scripts/build-taptap-h5.sh     # 重出 TapTap H5 包体
```

最后去 TapTap 开发者中心**重新上传 H5 包体**，按钮才会出现。

---

## 3. 我已经做完的部分

| 文件 | 做了什么 |
| --- | --- |
| `config.v3.js` | 新增 `TAPTAP_LOGIN.ENDPOINT`，**留空**（不填就不显示按钮，网页版零影响） |
| `game.html` | 登录框加「用 TapTap 一键登录」按钮，默认隐藏 |
| `game.js` | 只在 TapTap 容器里显示按钮；点后拿 code + 当前匿名会话凭证发给云函数；拿到结果走**和账号密码登录完全一样**的收尾；带防连点锁和明确报错 |
| `cloud.v5.js` | 新增 `acceptExternalLogin`（复用现有 `finishLogin`，不写密码凭据）和 `anonToken`（给服务端验身份） |
| `supabase/functions/taptap-login/index.ts` | 云函数：验身份 → 换 openid → 建/绑账号 → 返回现有 `me` 格式 |
| `tests/taptap-login.test.mjs` | 契约测试；全量回归仍全绿 |

---

## 4. 怎么算成功

1. iPhone 上从 **TapTap 里**打开游戏 → 点右上角「登录 / 注册」
2. 弹窗里出现绿色的「**用 TapTap 一键登录**」和上面的「或」
3. 点一下 → 弹窗关掉、提示「欢迎回来」
4. 设置面板里显示「**存档已同步**」，换设备进同一个 TapTap 账号能看到进度

> 普通 Safari / 网页版**不会**出现这个按钮，这是故意的：那儿没有 TapTap 容器。

---

## 5. 出问题对照表

| 现象 | 原因 / 怎么办 |
| --- | --- |
| 按钮不出现 | ① 不是从 TapTap 里打开的；② `ENDPOINT` 还是空的；③ 包体没重新上传 |
| 「TapTap 凭证无效或已过期」 | code 只能用一次、5 分钟有效；重试一次即可（官方错误码 `1040029`） |
| 「当前设备已有账号，请先用账号密码登录」 | 这台设备之前注册过账号。云函数**故意不抢绑**，避免把老存档挤掉（沿用 `.115` 防丢档口径） |
| 「服务端凭证未配置完整」 | 第 3 步 5 个环境变量没填全 |
| 「登录态已过期，请刷新游戏重试」 | Supabase 匿名会话失效，刷新游戏再点 |

---

## 6. 给接手的人：几条不能破的约束

- `session_key` 只在云函数内存里，**不返回、不落库**；前端只拿 `{user, nickname, email}`。
- 前端传的是**匿名会话 JWT**，云函数向 `/auth/v1/user` 校验后取 uid，不信任明文 `anon_uid`（否则能把别人身份绑到自己设备）。
- `ls_save` 的 RLS 只认 `ls_users.anon_uid = auth.uid()`，所以云函数必须把账号绑到当前 uid，`.115` 的 `identityCheck()` 才会放行、云档才读得到。
- 账号名 = `'tap_' + sha256(openid).hex.slice(0,12)`，稳定且不暴露 openid；`salt/pass` 置空，该账号不能被密码撞库。
- 平台云存档（`tap.getCloudSaveManager()`）与 Supabase 云存档**二选一**，不要双写，否则 `.115` 的 rev 单调判定会乱。
- `tap.checkSession()` 暂未接（每次点按钮重新 `tap.login()` 拿新 code，够用）；后续要做登录态保活再补。
