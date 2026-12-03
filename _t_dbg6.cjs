const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:1});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.88.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2600);
const r=await p.evaluate(()=>{
 const q=document.getElementById('poop'); const cs=getComputedStyle(q);
 return {op:q.style.opacity, cssOp:cs.opacity, msk:cs.getPropertyValue('--msk'), mask:cs.webkitMaskImage||cs.maskImage,
   vis:cs.visibility, disp:cs.display, clip:cs.clipPath, tr:q.style.transform, bb:q.getBoundingClientRect().top};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
