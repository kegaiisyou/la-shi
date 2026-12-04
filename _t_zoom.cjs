const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:3,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.mouse.move(200,424); await p.mouse.down();
await p.waitForTimeout(600);
await p.screenshot({path:'_zoom_a.png', clip:{x:110,y:360,width:180,height:180}});
await p.waitForTimeout(900);
await p.screenshot({path:'_zoom_b.png', clip:{x:90,y:320,width:220,height:220}});
await p.mouse.up();
await p.waitForTimeout(800);
await p.screenshot({path:'_zoom_c.png', clip:{x:80,y:280,width:240,height:260}});
await b.close();})();
