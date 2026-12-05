const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1000);
 await p.evaluate(()=>{ const el=document.querySelector('[data-gd-skip]'); if(el) el.click(); });
 await p.evaluate(()=>{ try{ tutDone=true; syncGuidBar && syncGuidBar(); localStorage.setItem('ls_tut','1'); }catch(e){} });
 await p.waitForTimeout(500);
 await p.evaluate(()=>{ try{ openMenu('skin'); }catch(e){} });
 await p.waitForTimeout(500);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(400);
 await p.evaluate(()=>{ const d=document.querySelector('#spiritBody'); d.scrollTop=9999; });
 await p.waitForTimeout(300);
 await p.screenshot({path:'_s207_bl.png'});
 await b.close();
})();
