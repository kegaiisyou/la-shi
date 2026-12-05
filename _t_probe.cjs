const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const pg=await b.newPage();
 const bad=[];
 pg.on('response', r => { if (r.status()>=400) bad.push(r.status()+' '+r.url().slice(0,90)); });
 await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html',{waitUntil:'load'});
 await pg.waitForTimeout(3000);
 console.log('BAD:', bad.slice(0,8));
 console.log(await pg.evaluate(async()=>{
   const o={};
   try{ o.send=await CloudAuth.chatSend('probe','world'); }catch(e){o.e1=String(e).slice(0,120);}
   try{ o.room=await CloudAuth.roomCreate('tower',1,{uid:'u:p',name:'p',skin:'classic',lv:1,atk:1,hp:1,def:1,ready:false}); }catch(e){o.e2=String(e).slice(0,120);}
   return o;
 }));
 await b.close();
})();
