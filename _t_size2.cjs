const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const mk = async (u) => { const ctx = await b.newContext({viewport:{width:360,height:640}}); const pg = await ctx.newPage(); await pg.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await pg.waitForTimeout(1800); await pg.evaluate(async x=>{await CloudAuth.login(x,'123456',true);},u); await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500); return pg; };
  const p1 = await mk('cooptest1'), p2 = await mk('cooptest2');
  await p1.click('#coopNew'); await p1.waitForTimeout(2300);
  const code = await p1.evaluate(()=>document.querySelector('.coop-code b').textContent);
  await p2.fill('#coopCodeIn', code); await p2.click('#coopCodeGo'); await p2.waitForTimeout(2000);
  await p2.click('#coopReady'); await p1.waitForTimeout(800);
  await p1.click('#coopStart'); await p1.waitForTimeout(1200);
  console.log(await p1.evaluate(() => {
    const art = document.querySelector('.mb-art');
    const cs = getComputedStyle(art), img = art.querySelector('img');
    return { cls: art.parentElement.className, art: [cs.width, cs.height], img: img ? [img.clientWidth, img.clientHeight] : 'none' };
  }));
  await b.close();
})();
