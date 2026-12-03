const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  const f = p.frames().find(x => x.url().includes('main.2026'));
  const box = await f.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.82}; });
  const before = await f.evaluate(() => (typeof bag !== 'undefined' ? bag : null));
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  await p.waitForTimeout(300);
  const after = await f.evaluate(() => ({ bag: typeof bag !== 'undefined' ? bag : null, txt: document.querySelector('#best') ? document.querySelector('#best').textContent : '' }));
  console.log('点击前:', before, '点击后:', JSON.stringify(after));
  for (let i=0;i<3;i++){ await p.mouse.down(); await p.waitForTimeout(350); await p.mouse.up(); await p.waitForTimeout(200); }
  console.log('三次后累计:', await f.evaluate(() => document.querySelector('#best') ? document.querySelector('#best').textContent : ''));
  await p.screenshot({ path: 'iframe_ok.png' });
  console.log('报错:', errs[0] || '无');
  await b.close();
})();
