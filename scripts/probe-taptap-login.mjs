// TapTap 一键登录真机探针：本地静态服务 + mock tap.login + 拦截云函数端点
// 验证「容器显示按钮 → 点按钮拿 code → 只发 code+JWT → 落 me → 与账号密码登录同款收尾」
// 用法：node scripts/probe-taptap-login.mjs（依赖 playwright-core + 系统 Edge，不写任何文件）
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const VER = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
const ENDPOINT = 'https://mock-taptap-login.test/taptap-login';
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css' };

function probeHtml() {
  // 用当前 game.html（含最新 DOM/按钮），只把版本化脚本名换成工作区源码
  let h = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
  const v = VER.replace(/\./g, '\\.');
  return h.replace(new RegExp(`game\\.${v}\\.js`), 'game.js')
          .replace(new RegExp(`cloud\\.${v}\\.js`), 'cloud.v5.js')
          .replace(new RegExp(`config\\.${v}\\.js`), 'config.v3.js');
}
function probeConfig() {
  const s = fs.readFileSync(path.join(ROOT, 'config.v3.js'), 'utf8');
  if (!s.includes("ENDPOINT: ''")) throw new Error('config 的 ENDPOINT 占位变了，探针需同步');
  return s.replace("ENDPOINT: ''", `ENDPOINT: '${ENDPOINT}'`);
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/probe.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(probeHtml());
  }
  if (url === '/config.v3.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    return res.end(probeConfig());
  }
  const p = path.join(ROOT, url.replace(/^\//, ''));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404); return res.end();
  }
  res.writeHead(200, { 'Content-Type': (MIME[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const PORT = server.address().port;

const browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const errors = [];
const posts = [];
let reply = { ok: true, me: { user: 'tap_abcdef123456', nickname: 'TapTap玩家ABCD', email: null } };
let delayMs = 0;

async function newProbe() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  ctx.on('page', p => {
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    p.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  });
  await ctx.addInitScript(() => {
    window.__loginLog = [];
    window.tap = {
      login(o) {
        window.__loginLog.push('tap.login');
        (o.success || (() => {}))({ code: 'MOCK_CODE_ONCE' });
      },
    };
  });
  await ctx.route(ENDPOINT, async (route) => {
    const body = JSON.parse(route.request().postData() || '{}');
    posts.push(body);
    if (delayMs) await new Promise(r => setTimeout(r, delayMs));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reply) });
  });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${PORT}/probe.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(6500);
  // 不依赖真实 Supabase 匿名会话：覆盖为可控 JWT，验证前端发送口径
  await page.evaluate(() => { window.CloudAuth.anonToken = () => Promise.resolve('MOCK_ANON_JWT'); });
  return { ctx, page };
}

const results = [];
const check = (name, ok, detail) => { results.push([name, ok]); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`); };

/* ---- A. 正常登录 ---- */
{
  const { ctx, page } = await newProbe();
  const shown = await page.evaluate(() => {
    const b = document.querySelector('#login') || document.querySelector('#setLogin');
    if (b) b.click();
    const t = document.querySelector('#authTapLogin'), w = document.querySelector('#authTapWrap');
    return { hidden: t ? t.hidden : null, wrapHidden: w ? w.hidden : null, text: t ? t.textContent.trim() : '' };
  });
  check('TapTap 容器里显示一键登录按钮', shown.hidden === false && shown.wrapHidden === false,
    `按钮="${shown.text}" hidden=${shown.hidden}`);

  await page.evaluate(() => document.querySelector('#authTapLogin').click());
  await page.waitForTimeout(700);
  const body = posts[0] || {};
  check('只发送 code + 匿名会话 JWT，无明文 uid',
    body.code === 'MOCK_CODE_ONCE' && body.token === 'MOCK_ANON_JWT' && !('anon_uid' in body),
    `POST=${JSON.stringify(body)}`);
  const tapLog = await page.evaluate(() => window.__loginLog.slice());
  check('走官方 tap.login 回调拿 code', tapLog.includes('tap.login'), `日志=${JSON.stringify(tapLog)}`);

  const state = await page.evaluate(() => {
    let me = null, cred = null;
    try { me = JSON.parse(localStorage.getItem('ls_me') || 'null'); } catch (e) {}
    try { cred = localStorage.getItem('ls_cred'); } catch (e) {}
    return {
      overlay: document.querySelector('#authOverlay').classList.contains('show'),
      who: (document.querySelector('#whoTxt') || {}).textContent,
      me: me && me.user, cred,
    };
  });
  check('落入现有 me 格式并关闭弹层', state.me === 'tap_abcdef123456' && state.overlay === false,
    `me=${state.me} overlayShow=${state.overlay} who=${state.who}`);
  check('不写密码凭据（remember=false）', state.cred === null, `ls_cred=${state.cred}`);

  // 连点频控：延迟响应后再连点两次
  delayMs = 900;
  await page.evaluate(() => { window.CloudAuth.acceptExternalLogin = window.CloudAuth.acceptExternalLogin; });
  await ctx.close();
}

/* ---- B. 防连点锁 ---- */
{
  delayMs = 900;
  reply = { ok: true, me: { user: 'tap_abcdef123456', nickname: 'TapTap玩家ABCD', email: null } };
  const before = posts.length;
  const { ctx, page } = await newProbe();
  await page.evaluate(() => {
    const b = document.querySelector('#login') || document.querySelector('#setLogin');
    if (b) b.click();
    const t = document.querySelector('#authTapLogin');
    t.click(); t.click(); t.click();
  });
  await page.waitForTimeout(1600);
  check('连点被 busy 锁挡住，只发一次请求', posts.length - before === 1,
    `请求数=${posts.length - before}`);
  delayMs = 0;
  await ctx.close();
}

/* ---- C. 云函数返回冲突时给明确提示，不抢绑 ---- */
{
  reply = { ok: false, msg: '当前设备已有账号，请先用账号密码登录，再在设置里绑定' };
  const { ctx, page } = await newProbe();
  await page.evaluate(() => {
    const b = document.querySelector('#login') || document.querySelector('#setLogin');
    if (b) b.click();
    document.querySelector('#authTapLogin').click();
  });
  await page.waitForTimeout(700);
  const st = await page.evaluate(() => ({
    msg: (document.querySelector('#authMsg') || {}).textContent,
    overlay: document.querySelector('#authOverlay').classList.contains('show'),
    me: (() => { try { return JSON.parse(localStorage.getItem('ls_me') || 'null'); } catch (e) { return null; } })(),
  }));
  check('冲突提示可见且弹层不关、不写 me',
    st.msg.includes('当前设备已有账号') && st.overlay === true && !st.me,
    `msg="${st.msg}" overlay=${st.overlay} me=${st.me}`);
  await ctx.close();
}

const fatal = errors.filter(s => !/supabase\.co|favicon/.test(s));
console.log('INFO 环境项:', errors.filter(s => !fatal.includes(s)).slice(0, 5).join(' | ') || '无');
check('0 个未预期 console/pageerror', fatal.length === 0, fatal.slice(0, 3).join(' | ') || '无');

await browser.close();
server.close();
const failed = results.filter(r => !r[1]);
console.log('\n===== 结论 =====');
console.log(failed.length ? `FAIL ${failed.length} 项：${failed.map(r => r[0]).join('、')}` : `PASS ${results.length}/${results.length} 项全部通过`);
process.exit(failed.length ? 1 : 0);
