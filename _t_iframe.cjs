const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(8000);
  console.log('地址栏:', p.url());
  const f = p.frames().find(x => x.url().includes('main.2026'));
  console.log('iframe:', f ? f.url().split('/').pop() : '无');
  if (f) {
    const st = await f.evaluate(() => ({ boot: document.getElementById('boot') ? getComputedStyle(document.getElementById('boot')).display : 'x', main: !!document.getElementById('flush'), ls: !!localStorage.getItem('ls_save_v1') }));
    console.log('游戏状态:', JSON.stringify(st));
    await f.evaluate(() => { localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:1,updatedAt:Date.now(),bag:123,toilet:5,vesselLevel:0,autoOn:false,lastAutoAt:0,autoOfflineMs:0,holdSince:0,items:{},equipped:{},rawPoop:0,tech:{},daily:{},towerBest:0,towerStars:0,towerCleared:0,res:{}})); localStorage.removeItem('ls_cred'); });
  }
  // 顶层能否读到同一份存档（同域共享验证）
  console.log('顶层可见存档:', await p.evaluate(() => !!localStorage.getItem('ls_save_v1')));
  console.log('报错:', errs[0] || '无');
  await b.close();
})();
