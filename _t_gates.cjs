const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{localStorage.setItem('ls_skin_on','0');localStorage.setItem('ls_best','5000');});
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1000);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());});
 console.log('globals',await p.evaluate(()=>['openBattle','towerEnter','exploreEnter','settleAuto','syncHelperVisible'].map(k=>k+':'+(typeof window[k]))));
 // 进探索地图
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="tower"]').click()); await p.waitForTimeout(500);
 const reg=await p.evaluate(()=>{const r=document.querySelector('[data-region]');return r&&r.getAttribute('data-region');});
 console.log('region',reg);
 if(reg){ await p.evaluate(r=>document.querySelector(`[data-region="${r}"]`).click(),reg); await p.waitForTimeout(500); console.log('toast',await p.evaluate(()=>document.querySelector('#toast')?.textContent)); }
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
