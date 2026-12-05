const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()); await p.waitForTimeout(400);
 await p.evaluate(()=>window.__openBattle()); await p.waitForTimeout(500);
 await p.screenshot({path:'_s247_start.png'});
 const st=await p.locator('#bStage').boundingBox();
 // 连点 8 次
 for(let i=0;i<8;i++){ await p.mouse.click(st.x+st.width/2, st.y+st.height*0.55); await p.waitForTimeout(120); }
 await p.waitForTimeout(300);
 await p.screenshot({path:'_s248_mid.png'});
 console.log('pct',await p.evaluate(()=>document.getElementById('bPct').textContent));
 for(let i=0;i<12;i++){ await p.mouse.click(st.x+st.width/2, st.y+st.height*0.55); await p.waitForTimeout(120); }
 await p.waitForTimeout(700);
 console.log('result',await p.evaluate(()=>document.getElementById('bResult').classList.contains('show')));
 await p.screenshot({path:'_s249_win.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
