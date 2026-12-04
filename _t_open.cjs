const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2500);
  await pg.screenshot({ path: '_s189_home.png' });
  console.log(await pg.evaluate(() => Array.from(document.querySelectorAll('button[id]')).map(b=>b.id)));
  await b.close();
})();
