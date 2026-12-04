const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  pg.on('pageerror', e => console.log('PE:', e.message));
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2500);
  console.log(await pg.evaluate(() => ({
    hasPane: !!document.getElementById('panel-coop'),
    hasBody: !!document.getElementById('coopBody'),
    hasPanel: !!window.openMenu,
    body: document.getElementById('coopBody') ? document.getElementById('coopBody').innerHTML.slice(0,120) : 'none',
    panels: typeof PANELS !== 'undefined' ? PANELS.map(p=>p.id) : 'na'
  })));
  await b.close();
})();
