const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{localStorage.setItem('ls_skin_on','0');localStorage.setItem('ls_skin','classic');localStorage.setItem('ls_best','5000');});
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());});
 await p.evaluate(()=>{document.querySelector('#tabbar [data-tab="tower"]').click();}); await p.waitForTimeout(500);
 const b1=await p.$('text=下一层'); await b1.click(); await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('[data-tf="0"]').click()); await p.waitForTimeout(600);
 console.log('toast',await p.evaluate(()=>document.querySelector('#toast')?.textContent||''));
 console.log('panel',await p.evaluate(()=>document.querySelector('.panel.show')?.innerText.slice(0,40)||''));
 console.log('errs',JSON.stringify(errs));
 await p.screenshot({path:'_s216_gate.png'}); await b.close();
})();
