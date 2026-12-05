const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  pg.on('pageerror', e => console.log('PE:', e.message));
  pg.on('console', m => { if (m.type()==='error') console.log('CE:', m.text()); });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2000);
  await pg.evaluate(async () => { await CloudAuth.login('cooptest1','123456',true); });
  await pg.click('#helper'); await pg.waitForTimeout(300);
  await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500);
  await pg.click('#coopNew');
  for (let i=0;i<6;i++){
    await pg.waitForTimeout(500);
    console.log(i, (await pg.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,120));
  }
  await b.close();
})();
