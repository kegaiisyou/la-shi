const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { wait_until: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  await p.evaluate(() => CloudAuth.login('管理猿', 'admin888', true));
  await p.waitForTimeout(500);
  const r = await p.evaluate(async () => {
    const out = {};
    out.self = await CloudAuth.chatSelf();
    try {
      const app = window.__app;
      out.hasApp = !!app;
    } catch(e) {}
    // 复刻 savePush 内部，逐步记录错误
    const res = {};
    try {
      const w = await CloudAuth.chatSelf();
      res.w = w;
    } catch (e) { res.selfErr = String(e && e.message || e); }
    return res;
  });
  console.log(JSON.stringify(r));
  // 直接调用 savePush 但捕获内部：用 monkey patch 不行，用 fb 表同样 upsert 试
  const r2 = await p.evaluate(async () => {
    const r = await CloudAuth.savePush({ test: 1, bag: 12, tech: { a: true } });
    return r;
  });
  console.log('savePush:', r2);
  const r3 = await p.evaluate(async () => JSON.stringify(await CloudAuth.savePull()));
  console.log('pull:', r3);
  await b.close();
})();
