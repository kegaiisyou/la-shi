const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.3.html', { waitUntil:'load' });
  await pg.waitForTimeout(4500);
  await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1200);
  console.log(await pg.evaluate(()=>({title:document.getElementById('menuTitle').textContent, body:document.getElementById('coopBody').innerText.slice(0,60), ver: document.querySelector('script[src*=game]')?.src})));
  console.log('errs', errs.slice(0,3));
  await pg.screenshot({ path:'_s190_live.png' });
  await b.close();
})();
