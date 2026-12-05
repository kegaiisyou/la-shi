const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20,brilliant:400},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12,gold:8},
  constel:{classic:3,gold:6},equipLv:{hat:3},explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
const rail=async n=>{await p.evaluate(t=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes(t));if(b)b.click();},n);await p.waitForTimeout(400);};
await rail('便灵');await p.screenshot({path:'_s174_list.png'});
await p.evaluate(()=>{const el=document.querySelector('[data-spd="classic"]');if(el)el.click();});await p.waitForTimeout(350);
await p.screenshot({path:'_s174_detail.png'});
await rail('结伴');await p.waitForTimeout(300);
// 连抽 10 次，看便灵条目
await p.evaluate(()=>{const b=document.querySelector('[data-wish="10"]');if(b)b.click();});await p.waitForTimeout(600);
await p.screenshot({path:'_s174_wish.png'});
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-wish]')].find(x=>x.getAttribute('data-wish')==='10');if(b)b.click();});await p.waitForTimeout(600);
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-wish]')].find(x=>x.getAttribute('data-wish')==='10');if(b)b.click();});await p.waitForTimeout(700);
await p.screenshot({path:'_s174_wish2.png'});
const st=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return {constel:s.constel,unlockV2:s.unlockV2,granted:Object.keys(s.skinGranted||{})};});
console.log(JSON.stringify(st));console.log('ERRS',JSON.stringify(errs.slice(0,8)));
await b.close();})();
