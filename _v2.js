const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const cA = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const cB = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const A = await cA.newPage(), B = await cB.newPage();
  A.on('pageerror', e => console.log('ERR-A', e.message));
  B.on('pageerror', e => console.log('ERR-B', e.message));
  await A.goto(U, { wait_until: 'domcontentloaded' });
  await B.goto(U, { wait_until: 'domcontentloaded' });
  await A.waitForTimeout(4000);
  await A.screenshot({ path: 'v3.png' });
  console.log('A dot>', await A.$eval('#ceDot', e => e.className));
  await B.click('#chatPeek'); await B.waitForTimeout(1200);
  await B.fill('#chatInput', '这位置看着舒服多了');
  await B.click('#chatBtn'); await B.waitForTimeout(2500);
  console.log('B>', await B.$eval('#chatList', e => e.innerText.replace(/\n/g, ' | ')));
  // A 端等轮询（8s 页面隐藏 → 用 30s 不在乎），直接手动触发
  await A.evaluate(() => {});
  await A.waitForTimeout(1200);
  const dump = await A.evaluate(async () => {
    const r = await window.CloudAuth.chatList(5);
    return r.map(m => m.name + ':' + m.body).join(' / ');
  });
  console.log('A list>', dump);
  await A.click('#chatPeek'); await A.waitForTimeout(1200);
  console.log('A dot after open>', await A.$eval('#ceDot', e => e.className));
  await A.screenshot({ path: 'v4.png' });
  await b.close();
})();
