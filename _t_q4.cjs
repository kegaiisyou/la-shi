const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:600,lv:9,rawPoop:900,items:{compressed:6},acquired:{classic:true},tech:{compress1:true},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=document.querySelector('#menuRail button[data-panel="craft"]');if(b)b.click();});
await p.waitForTimeout(300);
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-craft="c_sword"][data-n="1"]')][0];if(b)b.click();});
await p.waitForTimeout(700);
console.log('inpanel', await p.evaluate(()=>{const el=document.getElementById('liveCard');return el?{cls:el.className,r:el.getBoundingClientRect().toJSON?1:0}:null;}));
await p.evaluate(()=>document.getElementById('menuClose').click());
await p.waitForTimeout(1500);
console.log('closed', await p.evaluate(()=>{const el=document.getElementById('liveCard');if(!el)return 'no el';const r=el.getBoundingClientRect();return {cls:el.className,x:r.x,y:r.y,w:r.width,h:r.height,html:el.innerHTML.slice(0,80)};}));
await b.close();})();
