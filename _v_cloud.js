const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const logs = [];
  p.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { wait_until: 'domcontentloaded' });
  try { await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 }); } catch(e) { console.log('no auth'); }
  await p.evaluate(() => CloudAuth.login('管理猿', 'admin888', true));
  await p.waitForTimeout(600);

  // 造一点进度：按几下挤屎
  for (let i = 0; i < 4; i++) {
    await p.mouse.move(195, 500);
    await p.mouse.down();
    await p.waitForTimeout(700);
    await p.mouse.up();
    await p.waitForTimeout(400);
  }
  // 表情视觉：直接上 class 三个状态各截一张
  for (const m of ['mood-shy', 'mood-angry', 'mood-fire']) {
    await p.evaluate((k) => {
      const el = document.getElementById('poop');
      el.classList.remove('mood-shy','mood-angry','mood-fire');
      el.classList.add(k);
    }, m);
    await p.waitForTimeout(350);
    await p.screenshot({ path: 'mood_' + m + '.png', clip: { x: 20, y: 300, width: 350, height: 380 } });
  }
  await p.evaluate(() => document.getElementById('poop').classList.remove('mood-shy','mood-angry','mood-fire'));

  console.log('savePush:', JSON.stringify(await p.evaluate(async () => {
    const raw = localStorage.getItem('ls_save_v1');
    return await CloudAuth.savePush(JSON.parse(raw || '{}'));
  })));
  console.log('pull:', JSON.stringify(await p.evaluate(async () => {
    const d = await CloudAuth.savePull();
    return d ? { bag: d.bag, tech: Object.keys(d.tech || {}).length } : null;
  })));
  console.log('errors:', logs.slice(0, 5));
  await b.close();
})();
