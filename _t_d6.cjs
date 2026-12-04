const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:4,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
console.log(await p.evaluate(()=>{
 const svg=document.querySelector('.poop-svg');
 return [...svg.children].map(e=>({tag:e.tagName,cls:e.getAttribute('class'),tf:e.style.transform,op:e.style.opacity,cs:getComputedStyle(e).opacity,fill:e.querySelector('.p-t3')?getComputedStyle(e.querySelector('.p-t3')).fill:''}));
}));
console.log(await p.evaluate(()=>{const s=document.querySelector('.poop-svg');const cs=getComputedStyle(s);return {op:cs.opacity,mask:cs.maskImage||cs.webkitMaskImage, filter:cs.filter, display:cs.display, vis:cs.visibility};}));
await b.close();})();
