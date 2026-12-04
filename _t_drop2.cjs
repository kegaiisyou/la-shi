const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:3,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_skin','gold');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
const r=await p.evaluate(()=>{const b=document.getElementById('poopPile').getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};});
console.log('pile',r);
await p.mouse.move(200,430);await p.mouse.down();await p.waitForTimeout(900);await p.mouse.up();
const clip={x:Math.max(0,r.x-10),y:Math.max(0,r.y-10),width:Math.min(400,r.w+20),height:Math.min(280,r.h+20)};
for(let i=0;i<6;i++){await p.screenshot({path:'_dq_'+i+'.png',clip});await p.waitForTimeout(130);}
await p.waitForTimeout(800);await p.screenshot({path:'_dq_end.png',clip});
console.log('errs',errs);
await b.close();})();
