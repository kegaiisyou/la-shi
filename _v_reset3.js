const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  await p.evaluate(() => CloudAuth.login('管理猿','admin888',true));
  await p.waitForTimeout(2600);
  await p.evaluate(() => {
    document.getElementById('menuBtn').click();
    document.querySelector('[data-panel="set"]').click();
    document.getElementById('reset').click();
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('resetConfirm').onclick());
  await p.waitForTimeout(4500);   // 等 reload 完成
  console.log('state1:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, tech: s && Object.keys(s.tech||{}).length, owner: localStorage.getItem('ls_save_owner'), me: (CloudAuth.me()||{}).user }; }));
  // 再次刷新，确认不会复活
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3500);
  console.log('state2 after reload:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, tech: s && Object.keys(s.tech||{}).length }; }));
  await b.close();
})();
