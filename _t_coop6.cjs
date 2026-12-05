const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const mk = async (user, w, h) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => console.log(user, 'PE:', e.message));
    await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
    await pg.waitForTimeout(2000);
    await pg.evaluate(async (u) => { await CloudAuth.login(u,'123456',true); }, user);
    await pg.click('#helper'); await pg.waitForTimeout(300);
    await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1800);
    return pg;
  };
  const p1 = await mk('cooptest1', 360, 640);
  await p1.screenshot({ path: '_s189_home_s.png' });
  await p1.click('#coopNew'); await p1.waitForTimeout(2500);
  await p1.screenshot({ path: '_s189_room_s.png' });
  const p2 = await mk('cooptest2', 360, 640);
  const code = await p1.evaluate(()=>document.querySelector('.coop-code b').textContent);
  await p2.fill('#coopCodeIn', code); await p2.click('#coopCodeGo'); await p2.waitForTimeout(2200);
  await p2.click('#coopReady'); await p2.waitForTimeout(1000);
  await p1.click('#coopStart'); await p1.waitForTimeout(2500);
  await p1.screenshot({ path: '_s189_fight_s.png' });
  await p2.screenshot({ path: '_s189_fight2_s.png' });
  console.log('P1:', (await p1.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,220));
  await b.close();
})();
