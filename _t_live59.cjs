const { chromium } = require('playwright');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html';
async function ctx(b){ return b.newContext({viewport:{width:400,height:860}}); }
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const out=[];
 async function mk(tag){
   const c=await ctx(b), p=await c.newPage();
   p.on('pageerror',e=>out.push(tag+' PE:'+e.message.slice(0,100)));
   await p.goto(URL,{waitUntil:'load'}); await p.waitForTimeout(2500);
   return p;
 }
 const A=await mk('A');
 let r=await A.evaluate(async()=>{
   let o={};
   try{ o.reg=await CloudAuth.register('cooptest1','123456'); }catch(e){o.e1=String(e).slice(0,150);}
   try{ o.me=await CloudAuth.me(); }catch(e){o.e2=String(e).slice(0,150);}
   if(!(o.me&&o.me.logged)){ try{ o.login=await CloudAuth.login('cooptest1','123456'); }catch(e){o.e3=String(e).slice(0,150);} try{o.me2=await CloudAuth.me();}catch(e){} }
   return o;
 });
 console.log('A AUTH:', JSON.stringify(r).slice(0,400));
 const B=await mk('B');
 console.log('B AUTH:', JSON.stringify(await B.evaluate(async()=>{ let o={}; try{o.reg=await CloudAuth.register('cooptest2','123456');}catch(e){o.e1=String(e).slice(0,120);} try{o.me=await CloudAuth.me();}catch(e){} if(!(o.me&&o.me.logged)){try{o.login=await CloudAuth.login('cooptest2','123456');}catch(e){o.e2=String(e).slice(0,120);} try{o.me2=await CloudAuth.me();}catch(e){}} return o; })).slice(0,300));
 // A push profile
 console.log('PUSH:', await A.evaluate(async()=>{
   try{ return await CloudAuth.profilePush({name:'cooptest1',skin:'lava',lv:5,atk:300,hp:2500,def:120,best:90000,tower:8}); }catch(e){ return 'ERR '+String(e).slice(0,120); }
 }));
 const aUid = await A.evaluate(()=>CloudAuth.me().then(m=>m&&m.uid));
 console.log('GET by B:', JSON.stringify(await B.evaluate(u=>CloudAuth.profileGet(u).catch(e=>'ERR'+e), aUid)));
 await b.close();
})();
