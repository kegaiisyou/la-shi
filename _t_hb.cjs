const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,90)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 console.log(await p.evaluate(()=>{ window.CloudAuth={me:()=>({uid:'x'})}; tutDone=true; syncHelperVisible(); const h=document.getElementById('helper'); return JSON.stringify({show:getComputedStyle(h).display, txt:document.getElementById('helperName').textContent, img:document.querySelector('#helperBody img').getAttribute('src')}); }));
 await b.close();
})();
