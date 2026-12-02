const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html?v=' + Date.now(), { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1400);
  // 给足便便看全部科技
  await pg.evaluate(() => { window.LS_AUTO_DEBUG && null; });
  await pg.click('#menuBtn');
  await pg.waitForTimeout(500);
  // 点科技 tab
  const tabs = await pg.$$('.tab, .menu-tab, [data-panel]');
  console.log('tabs', tabs.length);
  await pg.screenshot({ path: 'y0.png' });
  await b.close();
})();
