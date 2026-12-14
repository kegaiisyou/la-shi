// 用 playwright-core 驱动系统 Edge，对本地 taptap-build 游戏截取竖屏玩法截图
// 用途：TapTap 提交审核所需的真实游戏画面（非 AI 生成）
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('taptap-build');
const OUT = path.resolve('assets/taptap-shots');
const PORT = 8971;
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/game/index.html';
  const file = path.join(ROOT, p.replace(/^\/+/, ''));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404).end('404'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
});
await new Promise(r => server.listen(PORT, '127.0.0.1', r));
console.log('[server] http://127.0.0.1:' + PORT);

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN',
});
// 注入一份「玩了一阵」的演示存档，让审核截图有数值、非空白
const DEMO_SAVE = {
  v: 4, rev: 12, bag: 12840, toilet: 3, rawPoop: 8600, vesselLevel: 4,
  tutDone: 1, tutStep: 8, unlockV2: true, autoOn: 1,
  skin: 'classic', skinOn: 1,
  life: { craft: 42, battle: 18, exploreKills: 137, bossRepeat: 0, autoMs: 3600000 },
  towerBest: 12, towerStars: 8,
  explore: { pro: 26, kills: 137, boss: 2, gather: 40, events: {}, region: 1, queue: [], autoOn: 1, lastAt: 0, bossDaily: {} },
  wish: { pity: 3, total: 24 },
  counts: {}, items: {}, equipped: {}, consumables: {}, tech: {},
};
await ctx.addInitScript((save) => {
  try {
    localStorage.setItem('ls_save_v1', JSON.stringify(save));
    localStorage.setItem('ls_tut_done', '1');
    localStorage.setItem('ls_me', JSON.stringify({ nickname: '可盖测试员', user: '可盖测试员', uid: 'demo' }));
    // 关掉一次性系统提示条，保持截图干净
    localStorage.setItem('ls_sys_tip_v1', JSON.stringify({
      'tip-bag': 1, 'tip-task': 1, 'tip-queue': 1, 'tip-tech': 1,
      'tip-equip': 1, 'tip-craft': 1, 'tip-spirit': 1, 'tip-explore': 1,
    }));
  } catch (e) {}
}, DEMO_SAVE);

const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

// 截图前临时隐藏浮层 toast / banner，避免遮挡审核画面（仅影响截图，不修改游戏）
const cleanOverlay = async () => {
  await page.evaluate(() => {
    ['toast', 'banner'].forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; });
  });
};
const snap = async (name) => {
  await cleanOverlay();
  await page.screenshot({ path: path.join(OUT, name) });
  console.log('[shot]', name);
  await page.evaluate(() => {
    ['toast', 'banner'].forEach(id => { const e = document.getElementById(id); if (e) e.style.visibility = ''; });
  });
};
const clickByText = async (t, exact = true) => {
  try {
    const loc = page.getByText(t, { exact }).first();
    if (await loc.count() && await loc.isVisible()) { await loc.click({ timeout: 1500 }); await page.waitForTimeout(700); return true; }
  } catch (e) {}
  return false;
};

try {
  await page.goto('http://127.0.0.1:' + PORT + '/game/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2500);

  // 1) 跳过新手引导（可能有多步，连点几次「跳过」）
  for (let i = 0; i < 4; i++) { if (!(await clickByText('跳过'))) break; }
  await page.waitForTimeout(500);

  // 2) 模拟长按中间的便便区域攒数值（屏幕中心附近）
  const cx = 390 / 2, cy = 430;
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.waitForTimeout(280);
    await page.mouse.up();
    await page.waitForTimeout(120);
    // 引导可能又弹出，继续跳过
    await clickByText('跳过');
  }
  await page.waitForTimeout(600);
  await snap('shot-01-main.png');

  // 3) 主界面带数值（关掉可能的引导后）
  await clickByText('×');
  await clickByText('关闭');
  await page.waitForTimeout(400);
  await snap('shot-02-main-clean.png');

  // 4) 打开功能面板，用面板顶部 tab 切换截图
  const clickTab = async (label) => {
    const ok = await page.evaluate((t) => {
      const els = Array.from(document.querySelectorAll('div,span,button,a'));
      const hit = els.find(e => (e.innerText || '').trim() === t && e.getClientRects().length);
      if (hit) { hit.click(); return true; }
      return false;
    }, label);
    await page.waitForTimeout(600);
    return ok;
  };

  // 打开背包面板（侧栏入口）
  await clickByText('背包');
  await page.waitForTimeout(600);
  await snap('shot-03-bag.png');

  // 面板内切换到其他 tab
  for (const [label, file] of [['科技', 'shot-04-tech.png'], ['任务', 'shot-05-task.png'], ['队列', 'shot-06-queue.png'], ['装备', 'shot-07-equip.png']]) {
    const ok = await clickTab(label);
    console.log('[tab]', label, ok ? 'OK' : '未找到');
    await page.waitForTimeout(2200); // 等 toast 淡出
    await snap(file);
  }
  await clickByText('×');

} catch (e) {
  console.error('[fatal]', e.message);
} finally {
  if (errors.length) console.log('[errors]\n' + [...new Set(errors)].slice(0, 8).join('\n'));
  await browser.close();
  server.close();
}
console.log('[done] 输出目录:', OUT);
