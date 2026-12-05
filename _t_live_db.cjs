const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const pg=await b.newPage({viewport:{width:400,height:860}});
 await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.6.html',{waitUntil:'load'});
 await pg.waitForTimeout(2500);
 console.log(await pg.evaluate(async()=>{
   const out={ver:window.__LS_VER};
   try{ out.meta=await CloudAuth.metaGet(); }catch(e){out.metaErr=String(e).slice(0,120);}
   try{ out.chat=await CloudAuth.chatSelf(); }catch(e){out.chatErr=String(e).slice(0,120);}
   try{ out.room=await CloudAuth.roomOpen(); }catch(e){out.roomErr=String(e).slice(0,120);}
   return out;
 }));
 await b.close();
})();
