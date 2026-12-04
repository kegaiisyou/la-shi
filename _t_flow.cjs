const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:60,lv:2,rawPoop:300,items:{},acquired:{classic:true},tech:{},equipped:{},quests:{},tutStep:2,tutDone:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>{const b=document.querySelector('[data-gd-go]');if(b)b.click();});
await p.waitForTimeout(500);
// 点亮压缩科技
await p.evaluate(()=>{const el=[...document.querySelectorAll('[data-tech="compress1"], .tech-card')].find(x=>x.textContent.includes('初级大便压缩技术'));if(el){const btn=el.querySelector('button');if(btn)btn.click();}});
await p.waitForTimeout(1500);
console.log('after tech step, save', await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return {step:s.tutStep,tech:s.tech};}));
await p.screenshot({path:'_s179_f2.png'});
// 去制作
await p.evaluate(()=>{const b=document.querySelector('[data-gd-go]');if(b)b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{const el=[...document.querySelectorAll('[data-craft="compressed"]')][0];if(el)el.click();});
await p.waitForTimeout(1800);
console.log('after craft', await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return {step:s.tutStep,items:s.items};}));
await p.screenshot({path:'_s179_f3.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();
