const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.evaluate(()=>{document.getElementById('poop').style.visibility='hidden';});
await p.waitForTimeout(300);
await p.screenshot({path:'_dot_hidden.png', clip:{x:150,y:380,width:110,height:80}});
console.log(await p.evaluate(()=>{const s=document.querySelector('.char-wrap');return s?s.id+' '+s.className:'none';}));
await b.close();})();
