// 窄屏 UI 真机探针：补 .117 留下的验证缺口（320/340px 角标重叠 + toast 叠屏）
// 用法：node scripts/probe-narrow-ui.mjs（playwright-core + 系统 Edge，不写任何文件）
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const VER = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css' };

function probeHtml() {
  let h = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
  const v = VER.replace(/\./g, '\\.');
  return h.replace(new RegExp(`game\\.${v}\\.js`), 'game.js')
          .replace(new RegExp(`cloud\\.${v}\\.js`), 'cloud.v5.js')
          .replace(new RegExp(`config\\.${v}\\.js`), 'config.v3.js');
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

const results = [];
const check = (name, ok, detail) => { results.push([name, ok]); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`); };
const VIEWPORTS = [[320, 568], [340, 640], [375, 667], [390, 844]];
const errors = [];

for (const [w, h] of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
  ctx.on('page', p => p.on('pageerror', e => errors.push(`${w}px pageerror: ` + e.message)));
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${PORT}/probe.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(6200);
  // #menuRail 在 #menuOverlay 内，未打开面板时整层 display:none（rect 全 0 是正常态）
  await page.evaluate(() => { const b = document.querySelector('#menuRail [data-panel="task"]'); if (b) b.click(); });
  await page.waitForTimeout(400);

  const r = await page.evaluate(() => {
    const rect = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
    const hit = (a, b) => !!(a && b && a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y);
    const btn = document.querySelector('.menu-rail button[data-panel="task"]') || document.querySelector('.menu-rail button');
    if (btn) {
      if (!btn.querySelector('.rail-count')) {
        const c = document.createElement('i'); c.className = 'rail-count'; c.textContent = '9+'; btn.appendChild(c);
      }
      if (!btn.querySelector('.rail-src')) {
        const s = document.createElement('i'); s.className = 'rail-src k-ach'; s.textContent = '周'; btn.appendChild(s);
      }
    }
    const t = document.querySelector('#toast');
    if (t) {
      t.innerHTML = '<div class="toast-line">第 1 条提示：领取成功</div><div class="toast-line">第 2 条提示：周常奖励已到账</div><div class="toast-line">第 3 条提示：成就达成</div>';
      t.classList.add('show');
    }
    const lines = [...document.querySelectorAll('.toast-line')].map(rect);
    const overflow = [...document.querySelectorAll('#userinfo, #poop, .flush-btn, .menu-rail, #toast, .rail-count, .rail-src')]
      .map(el => ({ el: (el.id || el.className || '').toString().slice(0, 24), ...rect(el) }))
      .filter(o => o && (o.x < -1 || o.r > window.innerWidth + 1));
    return {
      btn: rect(btn), count: rect(btn && btn.querySelector('.rail-count')),
      src: rect(btn && btn.querySelector('.rail-src')),
      badgeHit: hit(btn && btn.querySelector('.rail-count') && rect(btn.querySelector('.rail-count')),
                    btn && btn.querySelector('.rail-src') && rect(btn.querySelector('.rail-src'))),
      countInBtn: !!(rect(btn) && rect(btn.querySelector('.rail-count')) && rect(btn.querySelector('.rail-count')).r <= rect(btn).r + 1),
      srcInBtn: !!(rect(btn) && rect(btn.querySelector('.rail-src')) && rect(btn.querySelector('.rail-src')).r <= rect(btn).r + 1),
      toast: rect(t), lines,
      linesHit: lines.some((a, i) => lines.slice(i + 1).some(b => hit(a, b))),
      toastInView: !!(rect(t) && rect(t).y >= 0 && rect(t).b <= window.innerHeight + 1 && rect(t).x >= -1 && rect(t).r <= window.innerWidth + 1),
      overflow, vw: window.innerWidth, vh: window.innerHeight,
      diag: {
        railChildren: (document.querySelector('#menuRail') || {}).children ? document.querySelector('#menuRail').children.length : -1,
        btnDisplay: btn ? getComputedStyle(btn).display : 'no-btn',
        railDisplay: getComputedStyle(document.querySelector('#menuRail') || document.body).display,
        parentDisplay: btn && btn.parentElement ? getComputedStyle(btn.parentElement).display : '-',
        rawBtn: btn ? JSON.stringify(btn.getBoundingClientRect()) : '-',
        rawCount: btn && btn.querySelector('.rail-count') ? JSON.stringify(btn.querySelector('.rail-count').getBoundingClientRect()) : '-',
        chain: (() => { const out = []; let n = btn; while (n && out.length < 8) { out.push((n.id || n.className || n.tagName).toString().slice(0, 30) + ':' + getComputedStyle(n).display); n = n.parentElement; } return out; })(),
      },
    };
  });
  if (w === 320) console.log('DIAG 320px:', JSON.stringify(r.diag));

  check(`${w}px 角标互不重叠`, r.badgeHit === false, `count=${JSON.stringify(r.count)} src=${JSON.stringify(r.src)}`);
  check(`${w}px 角标不越出按钮右边界`, r.countInBtn && r.srcInBtn, `btnRight=${r.btn && r.btn.r}`);
  check(`${w}px toast 三行不重叠且在视口内`, !r.linesHit && r.toastInView && r.lines.length === 3,
    `行数=${r.lines.length} 重叠=${r.linesHit} 在视口=${r.toastInView}`);
  check(`${w}px 关键元素无横向溢出`, r.overflow.length === 0, r.overflow.map(o => o.el + '@' + o.r).join(',') || '无');
  await ctx.close();
}
check('0 个 pageerror', errors.length === 0, errors.slice(0, 3).join(' | ') || '无');

await browser.close();
server.close();
const failed = results.filter(r => !r[1]);
console.log('\n===== 结论 =====');
console.log(failed.length ? `FAIL ${failed.length} 项：${failed.map(r => r[0]).join('、')}` : `PASS ${results.length}/${results.length} 项全部通过`);
process.exit(failed.length ? 1 : 0);
