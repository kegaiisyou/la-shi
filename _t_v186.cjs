const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:60000,lv:20,rawPoop:9000,items:{glove:1,tee:1,shards:4,diamond:2},acquired:{classic:true},tech:{},equipped:{hands:'glove'},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="bag"]').click());
await p.waitForTimeout(500);
const res=await p.evaluate(()=>({items:[...document.querySelectorAll('.bag-slot[data-item]')].map(e=>e.getAttribute('data-item')),
 worn:document.querySelector('.bag-worn')?.textContent}));
console.log(JSON.stringify(res));
await p.screenshot({path:'_s186_bag.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,3)));
await b.close();})();
