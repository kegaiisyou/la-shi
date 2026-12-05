const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{const el=document.querySelector('[data-gd-skip]');if(el)el.click();}); await p.waitForTimeout(400);
 const tabs=await p.evaluate(()=>Array.from(document.querySelectorAll('#tabbar [data-tab]')).map(e=>[e.getAttribute('data-tab'),e.textContent.trim()]));
 console.log(tabs);
 for (const [id,name] of tabs) {
  await p.click(`#tabbar [data-tab="${id}"]`).catch(e=>console.log('tabfail',id,e.message.slice(0,40)));
  await p.waitForTimeout(700);
  const txt=await p.evaluate(()=>{ const v=document.querySelector('.panel.show, #panelWrap .panel'); return document.body.innerText.slice(0,0); });
  await p.screenshot({path:`_s213_${id}.png`});
 }
 console.log('errors',JSON.stringify(errs));
 await b.close();
})();
