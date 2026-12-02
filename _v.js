const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html?v=' + Date.now(), { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1600);
  await pg.screenshot({ path: 'v1.png' });
  await pg.screenshot({ path: 'v1_foot.png', clip: { x: 0, y: 700, width: 390, height: 144 } });
  // 模拟有未读
  await pg.evaluate(() => document.getElementById('ceDot').classList.add('on'));
  await pg.screenshot({ path: 'v2_foot.png', clip: { x: 0, y: 700, width: 390, height: 144 } });
  await pg.click('#chatPeek');
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: 'v2.png' });
  await b.close();
})();
