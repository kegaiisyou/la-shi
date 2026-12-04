const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:860}});
await p.goto('http://localhost:8899/_prev.html'); await p.waitForTimeout(1800);
console.log(await p.evaluate(()=>{
  const r={};
  document.querySelectorAll('[title]').forEach(e=>{const t=e.getAttribute('title'); r[t]=(r[t]||0)+1;});
  return JSON.stringify({titles:r, rail:document.querySelector('.side-rail')?document.querySelector('.side-rail').outerHTML.slice(0,900):'none'});
}));
await b.close();})();
