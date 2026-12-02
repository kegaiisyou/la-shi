const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1800);
  const box = await p.locator('#poop').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  for (let i = 0; i < 5; i++) {
    await p.mouse.move(cx, cy + 60);
    await p.mouse.down();
    await p.waitForTimeout(420);
    await p.mouse.up();
    await p.waitForTimeout(90);
    const st = await p.evaluate(() => ({
      cls: document.getElementById('poop').className,
      combo: document.getElementById('comboNum').textContent,
      buff: document.getElementById('comboBuff').textContent
    }));
    console.log(i, JSON.stringify(st));
    if (st.cls.indexOf('mood-') >= 0) break;
  }
  await p.evaluate(() => { document.getElementById('poop').style.opacity = '1'; });
  await p.waitForTimeout(200);
  await p.screenshot({ path: 'live_mood.png' });
  await b.close();
})();
