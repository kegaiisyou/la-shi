const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const pg=await b.newPage({viewport:{width:400,height:860}});
 pg.on('console',m=>{ if(m.type()==='error') console.log('CE:',m.text().slice(0,150)); });
 await pg.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.6.html',{waitUntil:'load'});
 await pg.waitForTimeout(2000);
 console.log(await pg.evaluate(async()=>{
   const out={};
   try{ out.send=await CloudAuth.chatSend('联机自检'+Date.now()%10000,'world'); }catch(e){out.sendErr=String(e).slice(0,160);}
   try{ out.list=await CloudAuth.chatList(5,'world'); }catch(e){out.listErr=String(e).slice(0,160);}
   try{ out.create=await CloudAuth.roomCreate('tower',5,{uid:'u:probe',name:'probe',skin:'classic',lv:1,atk:10,hp:100,def:1,ready:false}); }catch(e){out.createErr=String(e).slice(0,160);}
   return out;
 }));
 await b.close();
})();
