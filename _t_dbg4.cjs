const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:3,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await c.newPage(); p.on('console',m=>console.log('LOG',m.text()));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(()=>{
 const e=document.querySelector('.live-seg'); const cs=getComputedStyle(e); const pa=getComputedStyle(e.parentElement);
 return {complete:e.complete, nw:e.naturalWidth, op:cs.opacity, disp:cs.display, vis:cs.visibility, clip:cs.clipPath, tf:cs.transform,
  pos:cs.position, w:cs.width,h:cs.height, fit:cs.objectFit,
  parent:{op:pa.opacity,disp:pa.display,ov:pa.overflow,pos:pa.position,z:pa.zIndex,mask:pa.maskImage||pa.webkitMaskImage,cls:pa.className,rect:e.parentElement.getBoundingClientRect().toJSON()}};
}),null,1));
await p.evaluate(()=>{const e=document.querySelector('.live-seg');e.style.clipPath='none';e.style.outline='3px solid red';});
await p.waitForTimeout(150); await p.screenshot({path:'_n_out.png', clip:{x:40,y:250,width:340,height:340}});
await b.close();})();
