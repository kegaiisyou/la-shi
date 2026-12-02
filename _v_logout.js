const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  await p.evaluate(() => CloudAuth.login('管理猿','admin888',true));
  await p.waitForTimeout(2400);
  await p.evaluate(() => localStorage.setItem('ls_save_owner','管理猿'));
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2200);
  const box = await p.locator('#poop').boundingBox();
  const cx = box.x + box.width/2, cy = box.y + box.height/2;
  for (let i=0;i<3;i++){ await p.mouse.move(cx, cy+40); await p.mouse.down(); await p.waitForTimeout(950); await p.mouse.up(); await p.waitForTimeout(90); }
  await p.waitForTimeout(2600);
  console.log('before logout:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, toilet: s && s.toilet, owner: localStorage.getItem('ls_save_owner') }; }));
  await p.click('#logout');
  await p.waitForTimeout(4000);
  console.log('after logout:', await p.evaluate(() => ({ save: localStorage.getItem('ls_save_v1'), best: localStorage.getItem('ls_best'), owner: localStorage.getItem('ls_save_owner'), me: CloudAuth.me() })));
  // 重新登录，应恢复云端档
  await p.evaluate(() => CloudAuth.login('管理猿','admin888',true));
  await p.waitForTimeout(3800);
  console.log('after relogin:', await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('ls_save_v1')||'null'); return { bag: s && s.bag, tech: s && Object.keys(s.tech||{}).length }; }));
  await b.close();
})();
