const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  for (const m of ['mood-shy','mood-angry','mood-fire']) {
    await p.evaluate((k) => {
      const el = document.getElementById('poop');
      el.classList.remove('mood-shy','mood-angry','mood-fire');
      el.classList.add(k);
      el.style.opacity = '1';
    }, m);
    await p.waitForTimeout(350);
    await p.locator('#poop').screenshot({ path: m + '.png' });
  }
  await b.close();
})();
