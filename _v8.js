const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  await pg.evaluate(async () => { const r = await CloudAuth.login('带薪拉屎测试', '123456'); return r; });
  console.log('ls_me>', await pg.evaluate(() => localStorage.getItem('ls_me')));
  await pg.click('#chatPeek'); await pg.waitForTimeout(1500);
  console.log('who>', await pg.$eval('#chatWho', e => e.textContent + ' | ' + e.className));
  console.log('mine>', await pg.evaluate(() => window.chatMine));
  await pg.screenshot({ path: 'w3.png' });
  await b.close();
})();
