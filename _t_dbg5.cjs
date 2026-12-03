const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:1});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.87.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{
  const q=document.getElementById('poop'); const svg=q.querySelector('.poop-svg');
  const qb=q.getBoundingClientRect(), sb=svg.getBoundingClientRect();
  return {
    qClass:q.className, qOp:getComputedStyle(q).opacity, qVis:getComputedStyle(q).visibility,
    svgW:sb.width, svgH:sb.height, qw:qb.width, qh:qh(qb),
    kids:Array.from(svg.children).map(c=>c.tagName+':'+(c.getAttribute('opacity')||'1')),
    fillT3:getComputedStyle(svg.querySelector('.p-t3')||svg).fill,
    svgStyle:svg.getAttribute('style')
  };
  function qh(b){return b.height;}
});
console.log(JSON.stringify(r,null,1).slice(0,900));
await b.close();})();
