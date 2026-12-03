const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.69.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  await p.evaluate(() => { localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:0,toilet:9999,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  await p.evaluate(() => {
    window.__log = [];
    new MutationObserver(ms => ms.forEach(m => {
      if (m.attributeName === 'class' && m.target.classList.contains('of-poop'))
        window.__log.push({ t: Math.round(performance.now()), c: m.target.className });
    })).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class'] });
    window.__add = 0;
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.classList && n.classList.contains('of-poop')) window.__add++;
    }))).observe(document.body, { childList: true });
  });
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height*0.8}; });
  await p.mouse.move(box.x, box.y); await p.mouse.down();
  await p.waitForTimeout(2000); await p.mouse.up();
  const r = await p.evaluate(() => ({ log: window.__log, n: window.__add }));
  console.log('新增元素数', r.n);
  console.log(r.log.map(x => x.t + 'ms ' + x.c).join('\n'));
  await b.close();
})();
