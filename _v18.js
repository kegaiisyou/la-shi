const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3500);
  await pg.click('#helper');
  await pg.waitForTimeout(1200);
  console.log('groups>', await pg.$$eval('.tech-group-title .group-name', els => els.map(e => e.textContent.replace(/[▶▼]/g, '').trim())));
  console.log('fold count>', await pg.$$eval('.tech-fold', els => els.length));
  await pg.screenshot({ path: 'f3.png' });
  await b.close();
})();
