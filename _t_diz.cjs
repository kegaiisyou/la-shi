const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.65.html';
  await p.goto(U, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
  await p.evaluate(() => { localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:0,toilet:9999,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  // 卡顿采样
  await p.evaluate(() => { window.__gap = 0; window.__n = 0; let last = performance.now(); (function tick(){ const n = performance.now(); if (n - last > window.__gap) window.__gap = n - last; window.__n++; last = n; if (window.__n < 600) requestAnimationFrame(tick); })(); });
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.8}; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  await p.waitForTimeout(1300);
  const s = await p.evaluate(() => { const els=[...document.querySelectorAll('.of-poop')]; return { n: els.length, cls: els.map(e=>e.className), dizzy: document.querySelectorAll('.of-poop.dizzy').length }; });
  console.log('元素', s.n, '| dizzy', s.dizzy);
  console.log('样例类:', s.cls.slice(0,3).join(' / '));
  await p.waitForTimeout(2000); await p.mouse.up();
  const g = await p.evaluate(() => ({ gap: Math.round(window.__gap), frames: window.__n }));
  console.log('最大帧间隔', g.gap, 'ms | 帧数', g.frames, '| 报错', errs.length ? errs[0] : '无');
  await b.close();
})();
