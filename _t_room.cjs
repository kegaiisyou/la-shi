const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  pg.on('pageerror', e => console.log('PE:', e.message));
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2000);
  console.log(await pg.evaluate(async () => {
    await CloudAuth.login('cooptest1','123456',true);
    const w = await CloudAuth.roomSelf();
    const r = await CloudAuth.roomCreate('tower', 0, { uid: w.uid, name: w.name, skin:'classic', lv:1, atk:90, hp:900, def:40, crit:5, spd:0, skill:{n:'x',t:'none',v:1}, ready:true });
    const g = r.ok ? await CloudAuth.roomGet(r.code) : null;
    return { w, r, g };
  }));
  await b.close();
})();
