const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs=[]; pg.on('pageerror', e=>errs.push(e.message));
  await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.1.html', { waitUntil: 'load' });
  await pg.waitForTimeout(5000);
  console.log(await pg.evaluate(async () => {
    const s = { ver: typeof LS_VER!=='undefined'?LS_VER:'?', cloud: window.CloudAuth && CloudAuth.isCloud() };
    try { s.meta = await CloudAuth.metaGet('version'); } catch(e){ s.metaErr = String(e); }
    return s;
  }));
  console.log('errs', errs.slice(0,4));
  await b.close();
})();
