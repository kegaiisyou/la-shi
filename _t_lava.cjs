const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_skin','lava');localStorage.setItem('bag', '9000');});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2600);
await p.screenshot({path:'_lava_idle.png'});
await p.mouse.move(200,424); await p.mouse.down(); await p.waitForTimeout(900);
await p.screenshot({path:'_lava_press.png'});
await p.mouse.up(); await p.waitForTimeout(600);
console.log('errs',errs.length?errs:'none');
await b.close();})();
