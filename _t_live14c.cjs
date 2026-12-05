const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 try{ await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html',{waitUntil:'domcontentloaded',timeout:45000}); }catch(e){console.log('goto:',e.message.slice(0,60));}
 for(let i=0;i<12;i++){ await p.waitForTimeout(1000); const ok=await p.evaluate(()=>!!window.__LS_VER); if(ok) break; }
 console.log('ver',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
 console.log('has',await p.evaluate(()=>!!document.querySelector('[data-tab="skin"]')));
 await p.screenshot({path:'_s208_live_raw.png'});
 await b.close();
})();
