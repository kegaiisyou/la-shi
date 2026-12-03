const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  console.log('地址栏:', p.url());
  console.log('游戏在:', await p.evaluate(() => !!document.getElementById('flush')), '| 版本:', await p.evaluate(() => document.querySelector('#boot') ? 'boot' : 'x'));
  // 挤压验证
  const box = await p.evaluate(() => { const r = document.querySelector('#poop').getBoundingClientRect(); return { x: Math.round(r.left+r.width/2), y: Math.round(r.top+r.height*0.82) }; });
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.waitForTimeout(2600); await p.mouse.up();
  await p.waitForTimeout(400);
  console.log('挤压后累计:', await p.evaluate(() => document.querySelector('#best').textContent));
  // 刷新后是否仍走入口拿最新
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(7000);
  console.log('刷新后地址栏:', p.url());
  console.log('报错:', errs[0] || '无');
  await b.close();
})();
