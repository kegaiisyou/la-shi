const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.180.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1800);
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{compress1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true,jobs:[{r:'c_sword',n:1,d:18,t:Date.now()}]}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.screenshot({path:'_s180_online.png'});
console.log('ver', await p.evaluate(()=>window.__LS_VER||'?'));
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();
