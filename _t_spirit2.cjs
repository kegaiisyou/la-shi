const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(900);
 await p.evaluate(()=>{ const t=document.querySelector('#tabbar [data-tab="skin"]'); t&&t.click(); });
 await p.waitForTimeout(500);
 await p.evaluate(()=>{ document.querySelector('.spirit-card:not(.locked)').click(); });
 await p.waitForTimeout(600);
 await p.evaluate(()=>{ const s=document.getElementById('panelScroll'); s.scrollTop=s.scrollHeight; });
 await p.waitForTimeout(400);
 console.log(await p.evaluate(()=>{
   const cards=[...document.querySelectorAll('#spiritBody .tech-card')];
   return {n:cards.length, texts:cards.map(c=>c.innerText.replace(/\n/g,'/').slice(0,40)), scroll:document.getElementById('panelScroll').scrollTop};
 }));
 await p.screenshot({path:'_s201_back_360.png'});
 await b.close();
})();
