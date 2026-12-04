const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PE:' + e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push('CE:' + m.text()); });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(3000);
  await pg.click('#helper'); await pg.waitForTimeout(400); await pg.click('[data-panel="coop"]');
  await pg.waitForTimeout(800);
  console.log('PANEL:', await pg.evaluate(() => document.getElementById('menuTitle').textContent));
  console.log('TEXT:', (await pg.evaluate(() => document.getElementById('coopBody').innerText)).slice(0, 200));
  console.log('ERRS:', errs.slice(0, 5));
  await pg.screenshot({ path: '_s189_coop.png' });
  await b.close();
})();
