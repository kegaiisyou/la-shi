const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
const info=await p.evaluate(()=>{
  const el=document.elementFromPoint(200,424);
  const chain=[]; let n=el; while(n&&chain.length<5){chain.push(n.tagName+'#'+n.id+'.'+n.className); n=n.parentElement;}
  return chain;
});
console.log(info);
await b.close();})();
