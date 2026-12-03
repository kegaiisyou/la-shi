const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.69.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:0,toilet:9999,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.8}; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  const t0 = Date.now();
  for (const target of [180, 350, 560, 620, 900, 1300]) {
    const wait = target - (Date.now() - t0);
    if (wait > 0) await p.waitForTimeout(wait);
    const real = Date.now() - t0;
    await p.screenshot({ path: 'k' + target + '.png' });
    const st = await p.evaluate(() => [...document.querySelectorAll('.of-poop')].map(e => e.className.replace('of-poop','').trim() + ' ' + getComputedStyle(e).transform.slice(0,28)));
    console.log('目标', target, '实际', real, '|', st.join(' || '));
  }
  await p.mouse.up();
  console.log('报错', errs[0] || '无');
  await b.close();
})();
