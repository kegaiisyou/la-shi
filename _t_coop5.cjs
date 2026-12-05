const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 } });
  const pg = await ctx.newPage();
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2000);
  await pg.evaluate(async () => { await CloudAuth.login('cooptest1','123456',true); });
  await pg.click('#helper'); await pg.waitForTimeout(300);
  await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1800);
  await pg.click('#coopNew'); await pg.waitForTimeout(2500);
  console.log((await pg.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,160));
  await pg.screenshot({ path: '_s189_room.png' });
  await b.close();
})();
