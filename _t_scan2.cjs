const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(1000);
 // 造一份有存量、有装备、已解锁便灵的存档
 await p.evaluate(()=>{
   localStorage.setItem('ls_best','8500');
   localStorage.setItem('ls_skin','gold');
   localStorage.setItem('ls_skin_on','1');
   localStorage.setItem('ls_tut','1');
 });
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{ document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click()); });
 await p.waitForTimeout(500);
 const tabs=await p.evaluate(()=>Array.from(document.querySelectorAll('#tabbar [data-tab]')).map(e=>e.getAttribute('data-tab')));
 for (const id of tabs) {
   await p.evaluate(id=>{ const t=document.querySelector(`#tabbar [data-tab="${id}"]`); if(t) t.click(); }, id);
   await p.waitForTimeout(600);
   await p.screenshot({path:`_s214_${id}.png`});
 }
 console.log('errors',JSON.stringify(errs));
 await b.close();
})();
