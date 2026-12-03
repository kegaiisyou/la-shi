const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://kegaiisyou.github.io/la-shi/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(14000);
  console.log('地址栏:', p.url());
  console.log('iframe src:', await p.evaluate(() => { const f = document.querySelector('iframe'); return f ? f.src : 'no iframe'; }));
  console.log('frames:', p.frames().map(x => x.url().split('/').pop().slice(0,40)));
  const f = p.frames().find(x => x.url().includes('main.2026'));
  console.log('游戏页:', f ? f.url().split('/').pop() : '无');
  if (f) {
    const st = await f.evaluate(() => ({ main: !!document.getElementById('flush'), boot: document.getElementById('boot') ? getComputedStyle(document.getElementById('boot')).display : 'x', toilet: document.querySelector('#toiletPct') ? document.querySelector('#toiletPct').textContent : '' }));
    console.log('状态:', JSON.stringify(st));
    const box = await f.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return { x: Math.round(r.left+r.width/2), y: Math.round(r.top+r.height*0.82) }; });
    await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.waitForTimeout(2400); await p.mouse.up();
    await p.waitForTimeout(300);
    console.log('挤压后容器:', await f.evaluate(() => document.querySelector('#toiletPct').textContent));
  }
  await p.screenshot({ path: 'gh_ok.png' });
  console.log('报错:', errs[0] || '无');
  await b.close();
})();
