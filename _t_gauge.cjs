const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.73.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(7000);
  await p.evaluate(() => { window.__r = 0; (function loop(){ window.__r++; if (window.__r < 120) requestAnimationFrame(loop); })(); });
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return { x: Math.round(r.left+r.width/2), y: Math.round(r.top+r.height*0.82) }; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  for (const t of [300, 600, 900, 1300, 2000]) {
    await p.waitForTimeout(t === 300 ? 300 : 0);
    if (t > 300) await p.waitForTimeout(t - [0,300,600,900,1300][[300,600,900,1300,2000].indexOf(t) - 1] > 0 ? t - [300,600,900,1300,2000][[300,600,900,1300,2000].indexOf(t)-1] : 0);
    const d = await p.evaluate(() => {
      const g = document.querySelector('#gaugeFill') || [...document.querySelectorAll('[class*=gauge]')][0];
      return { r: window.__r, gauge: g ? g.getAttribute('style') : 'none', best: document.querySelector('#toiletPct').textContent, poopTf: document.querySelector('#poop').style.transform };
    });
    console.log(t + 'ms', JSON.stringify(d));
  }
  await p.mouse.up();
  await p.waitForTimeout(400);
  console.log('final best:', await p.evaluate(() => document.querySelector('#toiletPct').textContent));
  await b.close();
})();
