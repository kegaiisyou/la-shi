const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3200);
  await pg.evaluate(async () => { await CloudAuth.login('带薪拉屎测试', '123456'); });
  await pg.click('#chatPeek');
  await pg.waitForTimeout(1600);
  console.log('who>', await pg.$eval('#chatWho', e => e.textContent));
  console.log('list>', (await pg.$eval('#chatList', e => e.innerText)).replace(/\n/g, ' | '));
  await pg.screenshot({ path: 'x1.png' });
  await b.close();
})();
