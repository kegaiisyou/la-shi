const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
const box=await p.evaluate(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return {x:200,y:424};});
await p.mouse.move(box.x,box.y); await p.mouse.down();
await p.waitForTimeout(700); await p.screenshot({path:'_press_07.png'});
await p.waitForTimeout(1300); await p.screenshot({path:'_press_20.png'});
await p.mouse.up(); await p.waitForTimeout(600); await p.screenshot({path:'_press_after.png'});
await b.close();})();
