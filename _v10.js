const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  // 匿名先发一条（同机），再登录，看是否归到账号名下
  await pg.evaluate(() => CloudAuth.chatSend('[t2] 匿名时期的我'));
  await pg.waitForTimeout(800);
  await pg.evaluate(() => CloudAuth.login('带薪拉屎测试', '123456'));
  await pg.waitForTimeout(500);
  await pg.click('#chatPeek');
  await pg.waitForTimeout(1600);
  const list = await pg.$eval('#chatList', e => e.innerText.replace(/\n/g, ' | '));
  console.log('list>', list);
  await pg.screenshot({ path: 'x2.png' });
  await b.close();
})();
