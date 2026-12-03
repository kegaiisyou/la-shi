const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.68.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:0,toilet:9999,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.8}; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  for (const ms of [150, 300, 450, 600, 750]) {
    await p.waitForTimeout(ms === 150 ? 150 : 150);
    const d = await p.evaluate(() => [...document.querySelectorAll('.of-poop')].map(e => {
      const a = e.getAnimations()[0];
      return { cls: e.className.replace('of-poop','').trim(), t: a ? Math.round(a.currentTime) : -1, tf: getComputedStyle(e).transform.slice(0,60) };
    }));
    console.log(ms, JSON.stringify(d));
  }
  await p.mouse.up(); await b.close();
})();
