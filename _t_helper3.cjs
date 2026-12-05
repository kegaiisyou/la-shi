const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(700);
 await p.evaluate(()=>{ localStorage.setItem('ls_save_v1', JSON.stringify({v:4,rev:9,updatedAt:Date.now(),bag:100,toilet:0,tutDone:1,tutStep:4,rawPoop:100})); });
 await p.reload({waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(2200);
 console.log(await p.evaluate(()=>({hide:document.getElementById('helper').classList.contains('hide'),name:document.getElementById('helperName').textContent,shown:!!document.getElementById('helper').offsetParent})));
 await p.screenshot({path:'_s204_helper.png'});
 await b.close();
})();
