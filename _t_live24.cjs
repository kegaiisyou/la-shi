const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,90)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(6000); const f=p.frameLocator('iframe');
 console.log('src',(await p.evaluate(()=>document.querySelector('iframe').src)).slice(-26));
 await f.locator('[data-gd-skip]').click().catch(()=>{}); await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__openBattle());
 await p.waitForTimeout(400);
 const st=await f.locator('#bStage').boundingBox();
 for(let i=0;i<5;i++){await p.mouse.click(st.x+st.width/2,st.y+st.height*0.5);await p.waitForTimeout(100);}
 await p.waitForTimeout(300);
 await p.screenshot({path:'_s252_live24.png'});
 console.log('pct',await f.locator('#bPct').innerText(),'errs',JSON.stringify(errs));
 await b.close();
})();
