const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.evaluate(() => {
    const cleared = {}; for (let i=0;i<20;i++) cleared[i]=true;
    localStorage.setItem('ls_save_v1', JSON.stringify({ bag: 5000, best: 5000, rawPoop: 5000, items:{ towerkey: 9 }, tech:{}, towerClimb:true, towerCleared:cleared, spiritLv:{}, constel:{}, equipped:{}, tutDone:1 }));
  });
  await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(2200);
  await pg.click('#helper'); await pg.waitForTimeout(300);
  await pg.click('[data-panel="tower"]'); await pg.waitForTimeout(1200);
  console.log((await pg.evaluate(()=>document.getElementById('towerBody').innerText)).replace(/\n/g,' | ').slice(0,120));
  // 进入挑战塔
  const t = await pg.$('.tower-card');
  if (t) { await t.click(); await pg.waitForTimeout(1000); }
  const enter = await pg.$('[data-tower-floor], [data-tw], [data-floor]');
  console.log('enterBtn', enter ? await enter.getAttribute('data-tower-floor') : 'none');
  if (enter) { await enter.click(); await pg.waitForTimeout(2500); }
  console.log('BODY:', (await pg.evaluate(()=>document.getElementById('towerBody').innerText)).replace(/\n/g,' | ').slice(0,180));
  console.log('ERRS:', errs.slice(0,3));
  await pg.screenshot({ path: '_s190_single.png' });
  await b.close();
})();
