const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.3.html', { waitUntil:'load' });
  await pg.waitForTimeout(4000);
  console.log(await pg.evaluate(async () => {
    const reg = await CloudAuth.register('probe_room_test','123456');
    return reg;
  }));
  await b.close();
})();
