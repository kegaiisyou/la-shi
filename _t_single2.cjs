const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.evaluate(() => { const cleared={}; for(let i=0;i<20;i++) cleared[i]=true; localStorage.setItem('ls_save_v1', JSON.stringify({bag:5000,best:5000,rawPoop:5000,items:{towerkey:9},tech:{},towerClimb:true,towerCleared:cleared,spiritLv:{},constel:{},equipped:{},tutDone:1})); });
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(2200);
  await pg.click('#helper'); await pg.waitForTimeout(300);
  await pg.click('[data-panel="tower"]'); await pg.waitForTimeout(1000);
  await pg.click('.tower-card'); await pg.waitForTimeout(1000);
  await pg.click('[data-tf="20"]'); await pg.waitForTimeout(700);
  // 可能弹确认
  const mb = await pg.$('.mb-stage');
  console.log('battle?', !!mb);
  await pg.waitForTimeout(4000);
  console.log('BODY:', (await pg.evaluate(()=>document.getElementById('towerBody').innerText)).replace(/\n/g,' | ').slice(0,200));
  console.log('ERRS:', errs.slice(0,3));
  await pg.screenshot({ path: '_s190_single.png' });
  await b.close();
})();
