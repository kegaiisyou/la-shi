const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('response', r => { const u = r.url(); if (u.indexOf('ls_users') >= 0) console.log('HTTP', r.status(), r.request().method(), u.split('?')[0].slice(-40)); });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  console.log('login:', JSON.stringify(await p.evaluate(() => CloudAuth.login('管理猿','admin888',true))));
  await p.waitForTimeout(800);
  console.log('pullBest:', await p.evaluate(() => CloudAuth.pullBest('管理猿')));
  console.log('setBest:', await p.evaluate(() => CloudAuth.setBest('管理猿', 777)));
  console.log('pullBest2:', await p.evaluate(() => CloudAuth.pullBest('管理猿')));
  await b.close();
})();
