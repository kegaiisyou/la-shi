const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
console.log(await p.evaluate(()=>{
  const el=document.getElementById('poop');
  const svg=el.querySelector('svg');
  const r=svg.getBoundingClientRect();
  return {tr:el.style.transform, op:el.style.opacity, rect:[r.x,r.y,r.width,r.height],
    svgHTML:svg.innerHTML.slice(0,200), vb:svg.getAttribute('viewBox'),
    shadow:document.getElementById('charShadow')?.style.opacity};
}));
await b.close();})();
