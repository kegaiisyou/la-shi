const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?x=' + Date.now(), { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const svg = await p.evaluate(() => document.getElementById('poop').innerHTML);
  const vars = await p.evaluate(() => document.getElementById('poop').getAttribute('style') || '');
  fs.writeFileSync('/tmp/poop.svg', svg);
  console.log('svg len', svg.length, 'style', vars);
  await b.close();
})();
