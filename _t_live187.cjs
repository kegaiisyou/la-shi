const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.187.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:20,rawPoop:9000,items:{towerkey:4},acquired:{classic:true,gold:true,jade:true},tech:{},equipped:{},spiritLv:{gold:6,jade:4},team:['gold','jade'],quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="skin"]').click());
await p.waitForTimeout(500);
await p.screenshot({path:'_s187_live.png'});
console.log('cells',await p.evaluate(()=>[...document.querySelectorAll('[data-tslot]')].map(e=>e.textContent.replace(/\s+/g,'')).join('|')),'ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();
