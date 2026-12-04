const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();p.on('console',m=>console.log('PAGE',m.text()));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{compress1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true, jobs:[{r:'c_sword',n:1,d:18,t:Date.now()}]}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{
  var el=document.getElementById('liveCard');
  if(!el) return 'no el';
  var r=el.getBoundingClientRect();
  return {cls:el.className, html:el.innerHTML.slice(0,120), rect:[r.x,r.y,r.width,r.height], ov:document.getElementById('menuOverlay').className, dbg:typeof craftJobs!=='undefined'?('jobs '+craftJobs.length):'no'};
}));
console.log('ERRS',await p.evaluate(()=>window.__errs||''));
await p.screenshot({path:'_s180_live2.png'});
await b.close();})();
