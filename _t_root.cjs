const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(7000);
  console.log('最终地址:', p.url());
  console.log('主界面在:', await p.evaluate(() => !!document.getElementById('flush')), '| boot 隐藏:', await p.evaluate(() => { const b=document.getElementById('boot'); return b ? getComputedStyle(b).display : 'x'; }));
  console.log('报错:', errs[0] || '无');
  require('fs').writeFileSync('root_ok.png', await p.screenshot());
  await b.close();
})();
