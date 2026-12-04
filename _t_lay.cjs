const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath:'/opt/browser/chrome', args:['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport:{width:400,height:860}, deviceScaleFactor:2, hasTouch:true });
  await p.goto('http://localhost:8899/_prev.html');
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const pr = document.querySelector('#poop').getBoundingClientRect();
    const out = [];
    document.querySelectorAll('.ly').forEach((ly,i) => {
      const lr = ly.getBoundingClientRect(), ir = ly.querySelector('img').getBoundingClientRect();
      out.push({i, ly:[Math.round(lr.top-pr.top),Math.round(lr.height)], img:[Math.round(ir.top-pr.top),Math.round(ir.height)], tr: ly.querySelector('img').style.transform});
    });
    return {pr:[Math.round(pr.width),Math.round(pr.height)], out};
  });
  console.log(JSON.stringify(r,null,1));
  await b.close();
})();
