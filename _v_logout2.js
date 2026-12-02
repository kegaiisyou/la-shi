const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  await p.evaluate(() => CloudAuth.login('管理猿','admin888',true));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  // 写入一份"有进度"的本地档，模拟玩过
  await p.evaluate(() => {
    localStorage.setItem('ls_save_v1', JSON.stringify({ v:4, bag: 999, toilet: 3, vesselLevel: 1, tech: { multi2: true, pace_1: true }, items:{}, equipped:{}, rawPoop: 999 }));
    localStorage.setItem('ls_best', '999');
    localStorage.setItem('ls_save_owner', '管理猿');
  });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2600);
  console.log('before:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, tech: s && Object.keys(s.tech||{}).length, owner: localStorage.getItem('ls_save_owner'), hasBtn: !!document.getElementById('logout') }; }));
  await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(()=>{}), p.click('#logout')]);
  await p.waitForTimeout(3000);
  try { await p.waitForFunction(() => !!window.CloudAuth, { timeout: 8000 }); } catch(e) {}
  console.log('after logout:', await p.evaluate(() => ({ save: localStorage.getItem('ls_save_v1'), best: localStorage.getItem('ls_best'), owner: localStorage.getItem('ls_save_owner'), me: CloudAuth.me() })));
  console.log('cloud:', await p.evaluate(async () => { try { const d = await CloudAuth.savePull(); return d ? { bag: d.bag, techN: Object.keys(d.tech||{}).length } : 'none'; } catch(e) { return 'err:' + e.message; } }));
  await b.close();
})();
