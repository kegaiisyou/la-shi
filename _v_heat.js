const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2000);
  const box = await p.locator('#poop').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  for (let i = 0; i < 4; i++) {
    await p.mouse.move(cx, cy + 40);
    await p.mouse.down();
    await p.waitForTimeout(1000);
    await p.mouse.up();
    await p.waitForTimeout(60);
    const st = await p.evaluate(() => ({
      cls: document.getElementById('poop').className,
      stage: document.getElementById('stage').className,
      combo: document.getElementById('comboNum').textContent,
      buff: document.getElementById('comboBuff').textContent
    }));
    console.log(i, JSON.stringify(st));
    if (st.combo >= 3) break;
  }
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'heat_live.png' });
  // 强行拉满三档做视觉对比
  for (const lv of ['heat-1','heat-2','heat-3']) {
    await p.evaluate((k) => {
      const st = document.getElementById('stage');
      st.classList.remove('heat-1','heat-2','heat-3'); st.classList.add(k);
      const el = document.getElementById('poop');
      el.classList.remove('mood-shy','mood-angry','mood-fire');
      el.classList.add(k === 'heat-3' ? 'mood-fire' : k === 'heat-2' ? 'mood-angry' : 'mood-shy');
    }, lv);
    await p.waitForTimeout(700);
    await p.screenshot({ path: 'heat_' + lv + '.png' });
  }
  await b.close();
})();
