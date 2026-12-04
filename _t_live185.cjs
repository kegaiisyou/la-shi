const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.185.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:20,rawPoop:9000,items:{towerkey:6},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(400);
await p.screenshot({path:'_s185_live.png'});
console.log('tip',await p.evaluate(()=>document.querySelector('.tw-tip').textContent),'ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();
