import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const read = (p) => readFileSync(path.join(root, p), 'utf8');
const game = read('game.js');
const cloud = read('cloud.v5.js');
const cfg = read('config.v3.js');
const html = read('game.html');
const fn = read('supabase/functions/taptap-login/index.ts');
const doc = read('docs/taptap/TapTap一键登录-部署清单.md');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 5000);
}

/* ---------- 前端零密钥 ---------- */

test('config 只放 ENDPOINT 地址(或留空占位)，前端不出现任何 TapTap 密钥字段', () => {
  // 部署前可留空占位；部署后填合法的 https 云函数地址。两种情况都允许。
  const m = cfg.match(/TAPTAP_LOGIN:\s*\{\s*ENDPOINT:\s*'([^']*)'\s*\}/);
  assert.ok(m, '缺 TAPTAP_LOGIN.ENDPOINT 配置');
  assert.ok(m[1] === '' || /^https:\/\/[^\s]+\/functions\/v1\/taptap-login$/.test(m[1]),
    'ENDPOINT 应留空或为合法的 taptap-login 云函数地址，实际=' + m[1]);
  assert.ok(!/TAPTAP_MINIAPP_SECRET|MINIAPP_ID|appid\s*:/.test(cfg), '密钥不能进前端配置');
  for (const p of ['game.js', 'cloud.v5.js', 'game.html', 'config.v3.js']) {
    assert.ok(!read(p).includes('TAPTAP_MINIAPP_SECRET'), p + ' 不应出现服务端密钥名');
  }
});

test('按钮默认隐藏，只有 TapTap 容器 + 配了 ENDPOINT 才显示', () => {
  assert.ok(/<button type="button" id="authTapLogin" class="tap-login" hidden>/.test(html), '按钮应默认 hidden');
  assert.ok(/<div class="auth-or" id="authTapWrap" hidden>/.test(html), '分隔文案应默认 hidden');
  const avail = sliceFn(game, 'tapLoginAvailable', 'function tapLoginCode');
  assert.ok(avail.includes('window.tap.login'), '未检测 tap 容器');
  assert.ok(avail.includes('tapLoginEndpoint()'), '未检测 ENDPOINT');
  assert.ok(avail.includes('CloudAuth.acceptExternalLogin'), '未检测云层接入点');
  const open = sliceFn(game, 'openAuth', "$('authForget').onclick");
  assert.ok(open.includes('tapBtn.hidden = !showTap') && open.includes('tapWrap.hidden = !showTap'), 'openAuth 未控制显隐');
});

test('tap.login 走回调风格，不按 Promise 调用', () => {
  const f = sliceFn(game, 'tapLoginCode', 'function tapLoginAfter');
  assert.ok(f.includes('window.tap.login({'), '应调 tap.login(object)');
  assert.ok(f.includes('success:') && f.includes('fail:') && f.includes('res && res.code'), '应读 success 回调的 res.code');
  assert.ok(!/tap\.login\(\)\s*\.then/.test(f), '官方明确 tap.login 不支持 Promise 风格');
});

/* ---------- 服务端验身份，不信任前端明文 uid ---------- */

test('前端只发送 code 与匿名会话 JWT，不发送明文 anon_uid', () => {
  const f = sliceFn(game, 'tapLoginStart', 'var tapLoginBtn');
  assert.ok(f.includes('CloudAuth.anonToken'), '应取匿名会话 JWT');
  assert.ok(/JSON\.stringify\(\{\s*code:\s*code,\s*token:\s*tok\s*\}\)/.test(f), 'POST 体应只有 code + token');
  assert.ok(!f.includes('anon_uid'), '前端不能明文传 uid');
  assert.ok(f.includes('tapLoginBusy'), '缺防连点锁');
  assert.ok(f.includes('CloudAuth.acceptExternalLogin(r.me)'), '未走云层统一落地');
});

test('请求同时带 Authorization / apikey 头，兼容 Edge Function 的 Verify JWT', () => {
  const f = sliceFn(game, 'tapLoginStart', 'var tapLoginBtn');
  assert.ok(/'Authorization':\s*'Bearer '\s*\+\s*tok/.test(f), '缺 Authorization 头，Verify JWT 开启会被网关 401');
  assert.ok(f.includes('LS_CONFIG.ANON_KEY'), '缺 apikey 头');
});

test('云函数用 /auth/v1/user 校验 JWT 后取 uid', () => {
  assert.ok(fn.includes("'/auth/v1/user'"), '未调 Supabase Auth 校验');
  assert.ok(/Authorization:\s*'Bearer '\s*\+\s*token/.test(fn), '未用玩家 token 校验');
  assert.ok(fn.includes('anonUid = u && u.id'), 'uid 应来自校验结果');
  assert.ok(!/input\?\.anon_uid|input\.anon_uid/.test(fn), '不能信任前端明文 uid');
});

/* ---------- 官方 code2Session 口径 ---------- */

test('云函数按官方文档拼 jscode2session 并校验 errcode', () => {
  assert.ok(fn.includes('https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session'), '接口地址不对');
  for (const k of ['appid', 'secret', 'js_code', 'grant_type']) {
    assert.ok(fn.includes("url.searchParams.set('" + k + "'"), '缺参数 ' + k);
  }
  assert.ok(fn.includes("grant_type', 'authorization_code"), 'grant_type 固定值不对');
  assert.ok(/session\?\.errcode\s*!==\s*0\s*\|\|\s*!session\?\.openid/.test(fn), '未校验 errcode/openid');
});

test('session_key 绝不返回前端，账号名由 openid 哈希推导', () => {
  assert.ok(!/json\(\{[^}]*session_key/.test(fn), '响应体不能带 session_key');
  assert.ok(fn.includes("crypto.subtle.digest('SHA-256'"), '账号名应哈希 openid');
  assert.ok(fn.includes("'tap_' + hex.slice(0, 12)"), '账号名格式不符');
  assert.ok(fn.includes('salt: null') && fn.includes('pass: null'), 'TapTap 账号应不可密码登录');
});

test('云函数把账号绑到当前 anon_uid，且不抢绑已有账号', () => {
  assert.ok(fn.includes('anon_uid: anonUid'), '建账号未绑定 anon_uid');
  assert.ok(fn.includes("'PATCH', { anon_uid: anonUid }"), '换设备未重绑');
  assert.ok(fn.includes('conflictRows[0].username !== username'), '缺冲突检测');
  assert.ok(fn.includes('409'), '冲突应返回明确状态码');
});

test('返回 me 沿用现有格式，登录收尾复用账号密码链路', () => {
  assert.ok(/me:\s*\{\s*user:\s*username,\s*nickname:/.test(fn), 'me 格式不符');
  assert.ok(cloud.includes('acceptExternalLogin: function (m)'), '云层缺接入点');
  assert.ok(cloud.includes('finishLogin({ user: m.user'), '未复用 finishLogin');
  assert.ok(/finishLogin\([^)]*null,\s*null,\s*false,\s*true\)/.test(cloud), 'remember 应为 false（不写 ls_cred）');
  assert.ok(cloud.includes('anonToken: anonToken'), '未导出 anonToken');
  const after = sliceFn(game, 'tapLoginAfter', 'function tapLoginStart');
  assert.ok(after.includes('refreshUser(); renderTaskPanel();') && after.includes('profileSoon(true)'), '收尾口径不一致');
});

test('部署清单覆盖用户需做的 4 步与安全约束', () => {
  for (const s of ['MiniApp ID', '小游戏密钥', 'SUPABASE_SERVICE_ROLE_KEY', 'ENDPOINT', '重新上传', '二选一']) {
    assert.ok(doc.includes(s), '清单缺 ' + s);
  }
});
