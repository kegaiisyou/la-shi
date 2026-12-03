const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push('ERR ' + e.message));
  await p.goto('https://kegaiisyou.github.io/la-shi/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(12000);
  const f = p.frames().find(x => x.url().includes('main.2026'));
  if (!f) { console.log('无游戏 frame'); await b.close(); return; }
  const s = await f.evaluate(() => {
    const boot = document.getElementById('boot');
    return {
      bootGone: boot && boot.getAttribute('data-gone'),
      bootWaiting: boot && boot.getAttribute('data-waiting'),
      bootDisplay: boot && getComputedStyle(boot).display,
      bootOpacity: boot && getComputedStyle(boot).opacity,
      tip: boot && boot.querySelector('.boot-tip') && boot.querySelector('.boot-tip').textContent,
      cloudOn: window.cloudOn, sdkReady: !!window.__sdkReady, sdkFailed: !!window.__sdkFailed,
      bag: typeof bag !== 'undefined' ? bag : 'x',
      hasMain: !!document.getElementById('flush'),
    };
  });
  console.log(JSON.stringify(s, null, 1));
  console.log('报错:', errs.slice(0,5).join(' | ') || '无');
  await b.close();
})();
