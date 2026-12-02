const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 700, height: 260 }, deviceScaleFactor: 2 });
  await p.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/_mood_demo.html');
  await p.waitForTimeout(300);
  console.log(await p.evaluate(() => {
    const s = document.querySelectorAll('.poop-svg')[0];
    const t = s.querySelector('.t4 ellipse');
    const r = t.getBoundingClientRect();
    return { svg: s.getBoundingClientRect(), tier: r, fill: getComputedStyle(t).fill, op: getComputedStyle(s).opacity, html: s.innerHTML.slice(0,80) };
  }));
  await b.close();
})();
