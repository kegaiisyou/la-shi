const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { wait_until: 'domcontentloaded' });
  try { await p.waitForFunction(() => !!window.CloudAuth, { timeout: 12000 }); } catch(e) {}
  await p.click('#menuBtn'); await p.waitForTimeout(300);
  await p.click('[data-panel="set"]'); await p.waitForTimeout(400);
  await p.click('#fbOpen'); await p.waitForTimeout(500);
  await p.screenshot({ path: 'fb_form2.png' });
  await b.close();
})();
