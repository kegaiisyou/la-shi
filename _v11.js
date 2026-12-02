const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3200);
  await pg.click('#chatPeek');
  await pg.waitForTimeout(1600);
  await pg.screenshot({ path: 'chat_final.png' });
  await b.close();
})();
