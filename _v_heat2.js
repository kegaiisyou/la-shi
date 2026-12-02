const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 760, height: 330 }, deviceScaleFactor: 2 });
  await p.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/_heat_demo.html');
  await p.waitForTimeout(700);
  await p.screenshot({ path: 'heat_compare.png' });
  await b.close();
})();
