const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for(const vp of [{w:400,h:860},{w:360,h:640}]){
  const p=await b.newPage({viewport:{width:vp.w,height:vp.h}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1000);

  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
  await p.waitForTimeout(500);
  await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(300);
  await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(600);
  console.log(vp.w,'grid:', (await p.evaluate(()=>document.getElementById('spiritBody').innerText)).replace(/\n/g,' | ').slice(0,90));
  // 点第一只已解锁便灵
  await p.evaluate(()=>{ document.querySelector('.spirit-card:not(.locked)').click(); });
  await p.waitForTimeout(800);
  const detail=await p.evaluate(()=>document.getElementById('spiritBody').innerText.replace(/\n/g,' | '));
  console.log(vp.w,'backline:', /后勤技能/.test(detail), detail.slice(0,240));
  await p.screenshot({path:`_s200_spirit_${vp.w}.png`});
  console.log(vp.w,'ERRS:',errs.slice(0,3));
  await p.close();
 }
 await b.close();
})();
