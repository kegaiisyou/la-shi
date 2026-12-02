const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  console.log('loginA:', JSON.stringify(await p.evaluate(() => CloudAuth.login('管理猿','admin888',true))));
  await p.waitForTimeout(2400);
  console.log('A owner:', await p.evaluate(() => localStorage.getItem('ls_save_owner')));
  await p.evaluate(() => CloudAuth.logout());
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => CloudAuth.login('带薪拉屎测试','123456',true));
  console.log('loginB:', JSON.stringify(r));
  await p.waitForTimeout(3200);
  const st = await p.evaluate(() => ({ owner: localStorage.getItem('ls_save_owner'), save: JSON.parse(localStorage.getItem('ls_save_v1')||'null'), me: CloudAuth.me() }));
  console.log('after switch:', JSON.stringify({ owner: st.owner, bag: st.save && st.save.bag, tech: st.save && Object.keys(st.save.tech||{}).length, me: st.me && st.me.user }));
  await b.close();
})();
