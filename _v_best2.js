const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  for (let i = 0; i < 2; i++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
    const li = await p.evaluate(() => CloudAuth.login('管理猿','admin888',true));
    const anon = await p.evaluate(async () => (await CloudAuth.chatSelf()).anonId);
    const ok = await p.evaluate((v) => CloudAuth.setBest('管理猿', v), 800 + i);
    console.log('dev' + i, 'bound:', li.bound, 'anon:', anon.slice(0,10), 'setBest:', ok, 'pull:', await p.evaluate(() => CloudAuth.pullBest('管理猿')));
    await ctx.close();
  }
  await b.close();
})();
