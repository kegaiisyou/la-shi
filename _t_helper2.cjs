const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 async function run(tag, login){
  const c=await b.newContext({viewport:{width:400,height:860}}); const p=await c.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,70)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
  await p.click('[data-gd-skip]');
  await p.waitForTimeout(600);
  console.log(tag,'after skip guide:', (await p.evaluate(()=>document.getElementById('guideCard').innerText)).slice(0,30));
  if(login){ await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(1200); await p.waitForTimeout(1500); }
  console.log(tag, await p.evaluate(()=>{ const h=document.getElementById('helper'); return {hide:h.classList.contains('hide'), name:document.getElementById('helperName')?.textContent}; }), errs.slice(0,2));
  await p.screenshot({path:`_s198_${tag}.png`});
  await c.close();
 }
 await run('skip_anon', false);
 await run('skip_login', true);
 await b.close();
})();
