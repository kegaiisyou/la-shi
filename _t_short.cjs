const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push('ERR ' + e.message));
  p.on('requestfailed', r => errs.push('FAIL ' + r.url().slice(0,80)));
  await p.goto('https://kegaiisyou.github.io/la-shi/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(9000);
  console.log('iframe src:', await p.evaluate(() => document.querySelector('iframe').src));
  const fr = p.frames().length; console.log('frames', fr);
  const img = await p.screenshot();
  require('fs').writeFileSync('short_shot.png', img);
  console.log('报错:', errs.slice(0,6).join(' | ') || '无');
  await b.close();
})();
