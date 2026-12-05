const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 p.on('console',m=>{if(m.type()==='error')console.log('CE:',m.text().slice(0,120));});
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html',{waitUntil:'load',timeout:60000});
 await p.waitForTimeout(4000);
 console.log('ver',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
 console.log('verjs',await p.evaluate(()=>{var s=document.querySelector('script[src*="version"]');return s?s.src:'no'}));
 await p.screenshot({path:'_s208_live_raw.png'});
 await b.close();
})();
