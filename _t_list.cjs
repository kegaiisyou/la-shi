const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const mk = async (u) => { const ctx = await b.newContext({viewport:{width:400,height:860}}); const pg = await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); await pg.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await pg.waitForTimeout(1800); await pg.evaluate(async x=>{await CloudAuth.login(x,'123456',true);},u); await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(2500); return pg; };
  const p1 = await mk('cooptest1');
  await p1.click('#coopNew'); await p1.waitForTimeout(2300);
  const code = await p1.evaluate(()=>document.querySelector('.coop-code b').textContent);
  const p3 = await mk('cooptest2');
  console.log('LIST:', (await p3.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,160));
  await p3.screenshot({ path: '_s189_list.png' });
  await p1.click('#coopLeave'); await p1.waitForTimeout(1200);
  console.log('CODE', code, 'closed');
  await b.close();
})();
