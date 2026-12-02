const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const ts = Date.now();
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + ts, { wait_until: 'domcontentloaded' });
  try { await p.waitForFunction(() => !!window.CloudAuth, { timeout: 15000 }); } catch(e) { console.log('no CloudAuth', await p.evaluate(()=>typeof window.CloudAuth)); }

  // 注册管理员账号（可能已存在）
  const reg = await p.evaluate(async () => {
    const r = await CloudAuth.register('管理猿', 'admin888');
    if (!r || !r.ok) {
      const l = await CloudAuth.login('管理猿', 'admin888', true);
      return { reg: r, login: l };
    }
    return { reg: r };
  });
  console.log('admin:', JSON.stringify(reg));
  console.log('me:', JSON.stringify(await p.evaluate(() => CloudAuth.me())));

  // 以当前身份提交一条反馈（模拟玩家路径）
  await p.evaluate(() => { document.getElementById('fbBody').value = '[t] 玩到第 3 关时放洗手池按钮有时点不动，要连点两下'; document.getElementById('fbContact').value = 'QQ 12345678'; });
  const sendRes = await p.evaluate(() => CloudAuth.fbSend('bug', '[t] 玩到第 3 关时放洗手池按钮有时点不动', 'QQ 12345678'));
  console.log('fbSend:', JSON.stringify(sendRes));
  const sendRes2 = await p.evaluate(() => CloudAuth.fbSend('idea', '[t] 想要一键把待入袋全冲掉的功能', ''));
  console.log('fbSend2:', JSON.stringify(sendRes2));

  // 登录管理员后打开设置面板看收件箱
  console.log('login:', JSON.stringify(await p.evaluate(() => CloudAuth.login('管理猿', 'admin888', true))));
  await p.waitForTimeout(800);
  console.log('me2:', JSON.stringify(await p.evaluate(() => CloudAuth.me())));
  await p.click('#menuBtn');
  await p.waitForTimeout(400);
  await p.click('[data-panel="set"]');
  await p.waitForTimeout(1200);
  console.log('inboxVisible:', await p.evaluate(() => document.getElementById('fbInbox').style.display !== 'none'));
  console.log('items:', await p.evaluate(() => document.getElementById('fbList').children.length));
  await p.screenshot({ path: 'fb_set.png' });

  // 反馈弹层
  await p.click('#fbOpen');
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'fb_form.png' });
  await b.close();
})();
