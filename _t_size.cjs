const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 } });
  const mk = async (u) => { const pg = await ctx.newPage(); await pg.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await pg.waitForTimeout(2000); await pg.evaluate(async x=>{await CloudAuth.login(x,'123456',true);},u); return pg; };
  // 单人预览脚本：构造一个假战斗状态渲染
  const p1 = await mk('cooptest1');
  await p1.click('#helper'); await p1.waitForTimeout(300); await p1.click('[data-panel="coop"]'); await p1.waitForTimeout(1500);
  await p1.click('#coopNew'); await p1.waitForTimeout(2200);
  console.log(await p1.evaluate(() => {
    const art = document.querySelector('.mb-art');
    if (!art) return 'no mb-art';
    const cs = getComputedStyle(art), svg = art.querySelector('img');
    return { stage: art.parentElement.className, art: [cs.width, cs.height], img: svg ? [svg.clientWidth, svg.clientHeight, getComputedStyle(svg).width] : 'none', styleTags: document.querySelectorAll('style').length };
  }));
  await b.close();
})();
