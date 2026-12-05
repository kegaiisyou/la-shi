const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html',{waitUntil:'load'});
 await p.waitForTimeout(2200);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); });
 await p.waitForTimeout(1000);
 console.log(await p.evaluate(async()=>{
   const o={me:CloudAuth.me()};
   try{ o.p=await CloudAuth.profileGet('u:cooptest1'); }catch(e){o.e=String(e);}
   try{ const db=CloudAuth.__db||null; }catch(e){}
   return o;
 }));
 await b.close();
})();
