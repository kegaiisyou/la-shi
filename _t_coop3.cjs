const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const mk = async (user) => {
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 } });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => console.log(user, 'PE:', e.message));
    await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
    await pg.waitForTimeout(2500);
    const r = await pg.evaluate(async (u) => {
      const reg = await CloudAuth.register(u, '123456');
      const lo = await CloudAuth.login(u, '123456', true);
      return { reg, lo: { ok: lo.ok, msg: lo.msg } };
    }, user);
    console.log(user, JSON.stringify(r));
    return pg;
  };
  const p1 = await mk('cooptest1');
  const p2 = await mk('cooptest2');
  await p1.evaluate(() => CloudAuth.login('cooptest1','123456',true));
  await p2.evaluate(() => CloudAuth.login('cooptest2','123456',true));
  await p1.waitForTimeout(500); await p2.waitForTimeout(500);
  const openCoop = async (pg) => { await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(800); };
  await openCoop(p1);
  console.log('P1:', (await p1.evaluate(()=>document.getElementById('coopBody').innerText)).slice(0,100));
  // 创建
  await p1.click('#coopNew');
  await p1.waitForTimeout(1500);
  const code = await p1.evaluate(() => { const b=document.querySelector('.coop-code b'); return b?b.textContent:''; });
  console.log('CODE:', code);
  console.log('P1 room:', (await p1.evaluate(()=>document.getElementById('coopBody').innerText)).slice(0,160));
  await openCoop(p2);
  await p2.fill('#coopCodeIn', code);
  await p2.click('#coopCodeGo');
  await p2.waitForTimeout(1500);
  console.log('P2 room:', (await p2.evaluate(()=>document.getElementById('coopBody').innerText)).slice(0,160));
  await b.close();
})();
