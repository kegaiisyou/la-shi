const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html?v=' + Date.now(), { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => { localStorage.setItem('ls_save_v1', JSON.stringify({ v: 4, bag: 4000, toilet: 0, vesselLevel: 1, autoOn: true, lastAutoAt: Date.now(), autoOfflineMs: 600000, holdSince: 0, items: {}, equipped: {}, rawPoop: 4000, tech: { compress1: 1, flush1: 1, pace_1: 1, pace_2: 1, pace_3: 1 } })); });
  await pg.reload({ wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1500);
  await pg.click('#menuBtn');
  await pg.waitForTimeout(400);
  await pg.click('text=科技');
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: 'f1.png' });
  // 展开"已解锁"
  const fold = await pg.$('[data-fold="pace"]');
  if (fold) { await fold.click(); await pg.waitForTimeout(500); }
  await pg.screenshot({ path: 'f2.png' });
  console.log('fold exists:', !!fold);
  await b.close();
})();
