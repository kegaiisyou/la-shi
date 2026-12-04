const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:90000000,toilet:0,vesselLevel:5,rawPoop:90000000,items:{brilliant:900,raw:1},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:90000000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(s=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));localStorage.setItem('ls_skin','lava');},SAVE);
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
const btns=await p.evaluate(()=>Array.from(document.querySelectorAll('.side-rail .rail-btn, .side-rail button, #railList button')).map(e=>({id:e.dataset.panel||e.dataset.id||'',t:e.getAttribute('title')||''})));
console.log('RAIL',JSON.stringify(btns));
const opener=await p.evaluate(()=>{const ids=['map','explore','tower'];for(const id of ids){const e=document.querySelector('[data-panel="'+id+'"]')||document.querySelector('#rail_'+id)||document.querySelector('[data-id="'+id+'"]');if(e){e.click();return id;}}return 'none';});
console.log('opened',opener);
await p.waitForTimeout(1400);
await p.screenshot({path:'_n_map.png'});
console.log('COVERS',await p.evaluate(()=>Array.from(document.querySelectorAll('.rc-art')).map(e=>e.getAttribute('style')).join(' | ')));
await b.close();
console.log('errs',errs.length?errs.join('\n'):'none');
})();
