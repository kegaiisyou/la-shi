const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:400,height:860}});
await p.goto('http://localhost:8899/_prev.html'); await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{
 const els=[...document.querySelectorAll('style')].map(s=>s.id||'(noid)');
 const mon=document.querySelector('.ex-mon');
 return JSON.stringify({styles:els, hasV143:!!document.getElementById('v143'), v143len:(document.getElementById('v143')||{textContent:''}).textContent.length, monClass:mon&&mon.className, monH:mon&&getComputedStyle(mon).height});
}));
await b.close();})();
