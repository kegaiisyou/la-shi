const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:200000,lv:30,rawPoop:90000,items:{compressed:40},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(400);
await p.screenshot({path:'_s184_small.png'});
// 统计
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="set"]').click());
await p.waitForTimeout(400);
console.log('stat',await p.evaluate(()=>{const t=document.body.innerText;const i=t.indexOf('挑战塔');return t.slice(i,i+20);}));
console.log('ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();
