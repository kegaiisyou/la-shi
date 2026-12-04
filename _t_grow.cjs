const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.mouse.move(200,424); await p.mouse.down();
for(let i=0;i<5;i++){ await p.waitForTimeout(300); await p.screenshot({path:'_g'+i+'.png', clip:{x:50,y:330,width:300,height:340}}); }
await p.mouse.up();
await b.close();})();
