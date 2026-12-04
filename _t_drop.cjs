const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_skin','gold');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.mouse.move(200,430);await p.mouse.down();await p.waitForTimeout(900);await p.mouse.up();
const shot=async n=>{await p.screenshot({path:'_dp_'+n+'.png',clip:{x:20,y:520,width:360,height:280}});};
for(let i=0;i<8;i++){await shot(String(i).padStart(2,'0'));await p.waitForTimeout(110);}
await p.waitForTimeout(900);await shot('end');
console.log('errs',errs);
await b.close();})();
