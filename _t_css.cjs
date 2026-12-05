const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 360, height: 640 } });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2000);
  console.log(await pg.evaluate(() => {
    const d = document.createElement('div');
    d.className = 'mb-stage coop-stage';
    d.innerHTML = '<div class="mb-art"></div>';
    document.body.appendChild(d);
    const art = d.querySelector('.mb-art');
    const cs = getComputedStyle(art);
    const out = { w: cs.width, h: cs.height, css: !!document.getElementById('v189') };
    d.remove(); return out;
  }));
  await b.close();
})();
