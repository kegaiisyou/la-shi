const { chromium } = require('playwright-core');
const URL = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto(URL + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 });
  await p.evaluate(() => CloudAuth.login('管理猿', 'admin888', true));
  await p.waitForTimeout(800);
  // 造进度
  const box = await p.locator('#poop').boundingBox();
  const cx = box.x + box.width/2, cy = box.y + box.height/2;
  for (let i=0;i<3;i++){ await p.mouse.move(cx, cy+40); await p.mouse.down(); await p.waitForTimeout(1000); await p.mouse.up(); await p.waitForTimeout(80); }
  await p.waitForTimeout(2000);
  const s1 = await p.evaluate(() => JSON.parse(localStorage.getItem('ls_save_v1')||'null'));
  const ow1 = await p.evaluate(() => localStorage.getItem('ls_save_owner'));
  console.log('S1 local bag/toilet:', s1 && s1.bag, s1 && s1.toilet, 'owner:', ow1);

  // 模拟清缓存：只留登录态与 owner
  await p.evaluate(() => {
    const keep = {};
    for (const k of ['ls_me','ls_cred','ls_save_owner']) keep[k] = localStorage.getItem(k);
    localStorage.clear();
    Object.keys(keep).forEach(k => { if (keep[k] !== null) localStorage.setItem(k, keep[k]); });
  });
  await p.waitForTimeout(2600);  // 等 push
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3200);
  const s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('ls_save_v1')||'null'));
  console.log('S2 after wipe+reload:', s2 && s2.bag, s2 && s2.toilet, 'tech:', s2 && Object.keys(s2.tech||{}).length);

  // 换账号：注册 B
  const reg = await p.evaluate(() => CloudAuth.register('路人乙', 'test1234'));
  console.log('reg B:', JSON.stringify(reg));
  await p.evaluate(() => CloudAuth.logout());
  await p.waitForTimeout(1200);
  const lb = await p.evaluate(() => CloudAuth.login('路人乙', 'test1234', true));
  console.log('login B:', lb.ok);
  await p.waitForTimeout(3200);
  const s3 = await p.evaluate(() => ({ save: JSON.parse(localStorage.getItem('ls_save_v1')||'null'), owner: localStorage.getItem('ls_save_owner') }));
  console.log('S3 after switch:', s3.save && s3.save.bag, s3.owner);
  await b.close();
})();
