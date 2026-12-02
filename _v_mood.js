const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 12000 }).catch(()=>{});
  await p.waitForTimeout(1200);
  for (const m of ['mood-shy', 'mood-angry', 'mood-fire']) {
    await p.evaluate((k) => {
      const el = document.getElementById('poop');
      el.classList.remove('mood-shy','mood-angry','mood-fire','charge');
      el.classList.add(k);
    }, m);
    await p.waitForTimeout(400);
    const el = await p.locator('#poop');
    const box = await el.boundingBox();
    console.log(m, JSON.stringify(box));
    await p.screenshot({ path: m + '.png', clip: { x: box.x - 20, y: box.y - 30, width: box.width + 40, height: box.height + 50 } });
  }
  await b.close();
})();
