const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{localStorage.setItem('ls_skin_on','0');localStorage.setItem('ls_skin','classic');localStorage.setItem('ls_best','5000');});
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());}); await p.waitForTimeout(400);
 await p.evaluate(()=>{document.querySelector('#tabbar [data-tab="tower"]').click();}); await p.waitForTimeout(600);
 console.log('towerbody',(await p.evaluate(()=>document.querySelector('#towerBody, #panel .body, .panel-body')?.innerText||'' )).slice(0,80));
 // 点挑战塔“下一层”
 const btn=await p.$('text=下一层');
 if(btn){ await btn.click(); await p.waitForTimeout(500); }
 console.log('toast',await p.evaluate(()=>document.querySelector('#toast')?.textContent||''));
 await p.screenshot({path:'_s215_offtower.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
