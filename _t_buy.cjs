const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(700);
 await p.evaluate(()=>{
   const o={v:4,rev:5,updatedAt:Date.now(),bag:500,toilet:0,vesselLevel:0,tutDone:1,tutStep:4,rawPoop:500,tech:{}};
   localStorage.setItem('ls_save_v1', JSON.stringify(o));
 });
 await p.reload({waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const t=document.querySelector('#tabbar [data-tab="skin"]'); t&&t.click(); });
 await p.waitForTimeout(500);
 await p.evaluate(()=>{ document.querySelector('.spirit-card:not(.locked)').click(); });
 await p.waitForTimeout(600);
 const before=await p.evaluate(()=>document.querySelectorAll('#spiritBody .tech-card').length);
 await p.evaluate(()=>{ const btns=[...document.querySelectorAll('#spiritBody [data-tech]')]; const b=btns.find(x=>x.getAttribute('data-tech')==='aspeed_1')||btns[0]; b.click(); });
 await p.waitForTimeout(800);
 console.log('cards before',before,'toast:',await p.evaluate(()=>document.getElementById('toast')?.textContent));
 // 科技页不再出现 小屎崽/产屎速度 组
 await p.evaluate(()=>{ document.querySelector('#tabbar [data-tab="tech"]').click(); });
 await p.waitForTimeout(600);
 console.log('tech page has idle?', await p.evaluate(()=>/小屎崽|产屎速度|挂机升级/.test(document.getElementById('techBody').innerText)));
 await p.evaluate(()=>document.querySelector('#panelScroll').scrollTop=0);
 await p.screenshot({path:'_s202_tech.png'});
 console.log('ERRS:',errs.slice(0,3));
 await b.close();
})();
