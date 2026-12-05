const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,70)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.12.html',{waitUntil:'load'});
 await p.waitForTimeout(2200);
 console.log(await p.evaluate(()=>{
   const h=document.getElementById('helper'), g=document.getElementById('guideCard');
   return {helperHidden:h.classList.contains('hide'), helperShown:!!h.offsetParent, guide:g.innerText.replace(/\n/g,' | ').slice(0,90)};
 }), errs.slice(0,2));
 await p.screenshot({path:'_s199_live.png'});
 await b.close();
})();
