const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html?v=' + Date.now(), { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1200);
  await pg.evaluate(() => { localStorage.setItem('ls_save_v1', JSON.stringify({ v: 4, bag: 500, toilet: 0, vesselLevel: 0, autoOn: true, lastAutoAt: Date.now() - 600000, autoOfflineMs: 600000, holdSince: 0, items: {}, equipped: {}, rawPoop: 500, tech: { team_1: 1, team_2: 1, aspeed_1: 1, aspeed_2: 1 } })); });
  await pg.reload({ wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(1800);
  console.log('name>', await pg.$eval('#helperName', e => e.textContent));
  console.log('time>', await pg.$eval('#helperTime', e => e.textContent));
  console.log('toilet>', await pg.$eval('#toiletPct', e => e.textContent));
  await pg.screenshot({ path: 'z3.png' });
  await b.close();
})();
