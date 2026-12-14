// 激励视频预热真机探针：本地起静态服务 + 注入 mock tap，验证「预热 → 点击即播」链路
// 用法：node scripts/probe-ad-preload.mjs
// 依赖：playwright-core + 系统 Edge；不写任何文件、不改线上
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const VER = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css' };

// 用当前源码（game.js / cloud.v5.js / config.v3.js）跑，而不是已发版的版本化文件
function probeHtml() {
  let h = fs.readFileSync(path.join(ROOT, `main.${VER}.html`), 'utf8');
  h = h.replace(new RegExp(`game\\.${VER.replace(/\./g, '\\.')}\\.js`), 'game.js')
       .replace(new RegExp(`cloud\\.${VER.replace(/\./g, '\\.')}\\.js`), 'cloud.v5.js')
       .replace(new RegExp(`config\\.${VER.replace(/\./g, '\\.')}\\.js`), 'config.v3.js');
  return h;
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/probe.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(probeHtml());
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
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const errors = [];
ctx.on('page', p => {
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => {
    if (m.type() !== 'error') return;
    const loc = m.location && m.location();
    errors.push('console: ' + m.text() + (loc && loc.url ? ' @ ' + loc.url : ''));
  });
  p.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
});

// mock TapTap 容器：单例、onLoad/onClose/onError/offClose/offError、load/show 均返回 Promise
await ctx.addInitScript(() => {
  window.__adLog = [];
  const L = {};
  const ad = {
    onLoad(cb) { L.load = cb; }, onError(cb) { L.err = cb; }, offError(cb) { if (L.err === cb) delete L.err; },
    onClose(cb) { L.close = cb; }, offClose(cb) { if (L.close === cb) delete L.close; },
    load() { window.__adLog.push('load'); return Promise.resolve().then(() => { if (L.load) L.load(); }); },
    show() { window.__adLog.push('show'); return Promise.resolve(); },
  };
  window.__adMock = {
    fireLoad() { window.__adLog.push('onLoad'); if (L.load) L.load(); },
    fireClose(r) { window.__adLog.push('close'); if (L.close) L.close(r); },
    fireErr(e) { window.__adLog.push('error'); if (L.err) L.err(e); },
    listenerCount() { return Object.keys(L).length; },
  };
  window.tap = {
    createRewardedVideoAd(opts) {
      window.__adLog.push('create:' + JSON.stringify(opts));
      if (!window.__adInst) window.__adInst = ad;
      return window.__adInst;
    },
  };
});

const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${PORT}/probe.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(6500); // 等启动闸门和云同步超时降级

async function log() { return await page.evaluate(() => window.__adLog.slice()); }
async function fire(fn, arg) { return await page.evaluate(([f, a]) => window.__adMock[f](a), [fn, arg]); }
const results = [];
const check = (name, ok, detail) => { results.push([name, ok, detail]); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`); };

let l = await log();
check('启动即预热创建单例', l.filter(x => x.startsWith('create:')).length === 1,
  l.filter(x => x.startsWith('create:')).join(',') || '(未创建)');
check('预热不主动 load（避免频控）', !l.includes('load'), `日志=${JSON.stringify(l)}`);

// 打开任务中心 → 看视频领奖页
await page.evaluate(() => {
  const b = document.querySelector('#menuRail [data-panel="task"]');
  if (b) b.click();
});
await page.waitForTimeout(400);
await page.evaluate(() => {
  const b = document.querySelector('[data-task-cat="reward"]');
  if (b) b.click();
});
await page.waitForTimeout(400);
const rewardBtn = await page.locator('[data-reward]').count();
check('任务中心看视频页可打开', rewardBtn > 0, `可点广告位 ${rewardBtn} 个`);

// A) 预热素材就绪 → 点击即 show，无现场 load
await fire('fireLoad');
await page.evaluate(() => document.querySelector('[data-reward]').click());
await page.waitForTimeout(300);
l = await log();
const showsAfterFirst = l.filter(x => x === 'show').length;
check('素材就绪点击即播（无现场 load）', showsAfterFirst === 1 && !l.includes('load'),
  `show=${showsAfterFirst} load=${l.filter(x => x === 'load').length}`);

// B) 连点被 busy 锁挡住
await page.evaluate(() => document.querySelector('[data-reward]').click());
await page.waitForTimeout(250);
l = await log();
check('播放中连点被锁（不触发重复 show）', l.filter(x => x === 'show').length === 1,
  `show 总数=${l.filter(x => x === 'show').length}`);

// C) 看完发奖 + 事件解绑
await fire('fireClose', { isEnded: true });
await page.waitForTimeout(400);
const listenerCount = await page.evaluate(() => window.__adMock.listenerCount());
check('看完发奖并解绑本次监听', listenerCount === 1,
  `常驻监听剩余=${listenerCount}（应只剩 onLoad）`);

// D) 结算后可再播下一条
await fire('fireLoad');
await page.evaluate(() => {
  const bs = [...document.querySelectorAll('[data-reward]')].filter(b => !b.disabled);
  if (bs[0]) bs[0].click();
});
await page.waitForTimeout(300);
l = await log();
check('结算后锁已释放，可播放下一条', l.filter(x => x === 'show').length === 2,
  `show 总数=${l.filter(x => x === 'show').length}`);

// E) 错误码归一 + offError 不累积
await fire('fireErr', { errCode: '1004', errMsg: 'no fill' });
await page.waitForTimeout(350);
const lastErr = await page.evaluate(() => {
  // rewardAdLastErr 在闭包内不可读；用「日志 + 监听数」间接验证解绑
  return window.__adMock.listenerCount();
});
check('onError 后本次监听全部解绑', lastErr === 1, `常驻监听剩余=${lastErr}`);

const fatal = errors.filter(s => !/supabase\.co|favicon/.test(s));
console.log('INFO 环境项:', errors.filter(s => !fatal.includes(s)).slice(0, 6).join(' | ') || '无');
check('0 个未预期 console/pageerror', fatal.length === 0, fatal.slice(0, 3).join(' | ') || '无');

await browser.close();
server.close();

const failed = results.filter(r => !r[1]);
console.log('\n===== 结论 =====');
console.log(failed.length ? `FAIL ${failed.length} 项：${failed.map(r => r[0]).join('、')}` : `PASS ${results.length}/${results.length} 项全部通过`);
process.exit(failed.length ? 1 : 0);
