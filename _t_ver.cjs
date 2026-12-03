const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 } });
  p.on('response', r => { if (r.url().includes('version.js') || r.url().includes('main.')) console.log('RESP', r.status(), r.url().slice(0, 90)); });
  p.on('requestfailed', r => console.log('FAIL', r.url().slice(0, 90), r.failure() && r.failure().errorText));
  await p.goto('https://kegaiisyou.github.io/la-shi/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(6000);
  console.log('__LS_VER =', await p.evaluate(() => JSON.stringify(window.__LS_VER)));
  console.log('iframe src =', await p.evaluate(() => document.querySelector('iframe').src));
  await b.close();
})();
