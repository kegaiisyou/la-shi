const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
await p.evaluate(()=>{document.getElementById('poop').style.display='none';});
await p.waitForTimeout(400);
await p.screenshot({path:'_dot_hidden.png', clip:{x:150,y:390,width:100,height:70}});
await p.evaluate(()=>{document.getElementById('poop').style.display='';document.getElementById('charWrap').style.visibility='hidden';});
await p.waitForTimeout(300);
await p.screenshot({path:'_dot_hidden2.png', clip:{x:150,y:390,width:100,height:70}});
await b.close();})();
