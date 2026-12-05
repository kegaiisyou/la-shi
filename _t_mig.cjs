const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
// 老档：靠累计便便/连击拿到 shades(25000/连击25) 与 rainbow(worth10 需要?) 这里 best=30000, comboBest=30
await p.evaluate(()=>{localStorage.clear();
localStorage.setItem('ls_combo_best','30');
localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,best:30000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20,brilliant:500},equipped:{head:'hat',weapon:'sword'},quests:{},
  spiritLv:{classic:12},equipLv:{hat:3},explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
const s1=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return {acq:s.acquired,unlockV2:s.unlockV2};});
console.log('MIG',JSON.stringify(s1));
// 打开便灵看收集数
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('便灵'));if(b)b.click();});
await p.waitForTimeout(500);
const cnt=await p.evaluate(()=>{const e=document.querySelector('.gacha-cur');const h=[...document.querySelectorAll('.gacha-card *')].map(x=>x.textContent).join('|');return h.slice(0,200);});
console.log('CARD',cnt);
await b.close();})();
