const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2200);
let f=null; for(const fr of p.frames()){ if(fr.url().indexOf('main.v5')>=0) f=fr; }
await f.click('#menuBtn'); await p.waitForTimeout(800);
const info=await f.evaluate(()=>{
  const els=[...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /设置/.test(e.textContent||''));
  return els.map(e=>({tag:e.tagName,cls:e.className,pcls:e.parentElement.className,txt:e.textContent.trim(),attrs:[...e.attributes].map(a=>a.name+'='+a.value).join(' ')}));
});
console.log(JSON.stringify(info,null,1));
await b.close();})();
