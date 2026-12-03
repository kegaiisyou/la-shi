const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  const f = p.frames().find(x => x.url().includes('main.2026'));
  await f.evaluate(() => {
    window.__ev = { down: 0, up: 0, touch: 0, pdown: 0 };
    ['pointerdown','mousedown','touchstart','pointerup'].forEach(k => document.addEventListener(k, () => { window.__ev[k === 'pointerdown' ? 'pdown' : k === 'mousedown' ? 'down' : k === 'touchstart' ? 'touch' : 'up']++; }, true));
  });
  const r = await f.evaluate(() => { const el = document.elementFromPoint(195, 430); return { tag: el && el.tagName, id: el && el.id, cls: el && el.className }; });
  console.log('该点命中元素:', JSON.stringify(r));
  const box = await f.evaluate(() => { const b = document.querySelector('#poop').getBoundingClientRect(); return { x: Math.round(b.left+b.width/2), y: Math.round(b.top+b.height*0.82), w: Math.round(b.width), h: Math.round(b.height) }; });
  console.log('poop rect 中心:', JSON.stringify(box));
  await p.mouse.move(box.x, box.y);
  await p.mouse.down(); await p.waitForTimeout(600);
  const mid = await f.evaluate(() => ({ ev: window.__ev, best: document.querySelector('#best') ? document.querySelector('#best').textContent : 'x', pq: window.pq }));
  console.log('按着时:', JSON.stringify(mid));
  await p.mouse.up(); await p.waitForTimeout(300);
  console.log('松开后 best:', await f.evaluate(() => document.querySelector('#best').textContent));
  // 直接派发事件进 iframe
  await f.evaluate(() => {
    const el = document.querySelector('#stage') || document.body;
    const ev = new PointerEvent('pointerdown', { bubbles: true, clientX: 195, clientY: 430, pointerId: 1 });
    el.dispatchEvent(ev);
  });
  await p.waitForTimeout(600);
  console.log('派发后 best:', await f.evaluate(() => document.querySelector('#best').textContent));
  await b.close();
})();
