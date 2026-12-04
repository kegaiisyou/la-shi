const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath:'/opt/browser/chrome', args:['--no-sandbox','--disable-gpu'] });
  const p = await b.newPage({ viewport:{width:400,height:860}, deviceScaleFactor:2, hasTouch:true });
  await p.goto('http://localhost:8899/_prev.html');
  await p.waitForTimeout(500);
  const box = await p.locator('#poop').boundingBox();
  await p.mouse.move(box.x+box.width/2, box.y+box.height/2);
  await p.mouse.down();
  await p.waitForTimeout(1600);
  const r = await p.evaluate(() => {
    const pr = document.querySelector('#poop').getBoundingClientRect();
    const out = [];
    document.querySelectorAll('.ly-img').forEach((im,i) => {
      const ir = im.getBoundingClientRect();
      out.push({i, top:Math.round(ir.top-pr.top), h:Math.round(ir.height), tr:im.style.transform, op:im.parentNode.style.opacity});
    });
    return {pr:[Math.round(pr.height)], out};
  });
  console.log(JSON.stringify(r));
  await b.close();
})();
