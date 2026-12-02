const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  await pg.click('#chatPeek'); await pg.waitForTimeout(1200);
  console.log('anon who>', await pg.$eval('#chatWho', e => e.textContent));
  await pg.screenshot({ path: 'w1.png' });
  // 登录后
  await pg.evaluate(() => CloudAuth.login('带薪拉屎测试', '123456'));
  await pg.waitForTimeout(500);
  await pg.click('#chatWho');
  await pg.waitForTimeout(1500);
  console.log('logged who>', await pg.$eval('#chatWho', e => e.textContent + ' | ' + e.className));
  await pg.screenshot({ path: 'w2.png' });
  await b.close();
})();
