const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  console.log('login:', JSON.stringify(await p.evaluate(() => CloudAuth.login('管理猿','admin888',true))));
  await p.waitForTimeout(3500);
  console.log('local after login:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, tech: s && Object.keys(s.tech||{}).length, owner: localStorage.getItem('ls_save_owner') }; }));
  await b.close();
})();
