const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.77.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:0,toilet:9999,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.8}; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  await p.waitForTimeout(120);
  for (const T of [300, 620, 760, 1000]) {
    const info = await p.evaluate((T) => {
      const els = [...document.querySelectorAll('.of-poop')];
      els.forEach((e, i) => {
        const a = e.getAnimations()[0];
        if (a && a.animationName === undefined) { a.pause(); a.currentTime = Math.max(1, T - i * 130); }
        e.dataset.frozen = '1';
      });
      return els.map(e => ({ cls: e.className, tf: getComputedStyle(e).transform.slice(0, 40) }));
    }, T);
    console.log('T=' + T, info.map(x => x.cls.replace('of-poop','').trim() + ' ' + x.tf).join(' | '));
    await p.screenshot({ path: 'f' + T + '.png' });
  }
  await p.mouse.up(); await b.close();
})();
