const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2200);
let f=null; for(const fr of p.frames()){ if(fr.url().indexOf('main.v5')>=0) f=fr; }
await f.click('#menuBtn'); await p.waitForTimeout(800);
const html=await f.evaluate(()=>{
  const el=document.querySelector('#panel-set').parentElement.parentElement;
  return el.querySelector('.panel-nav, .pn, nav')?.outerHTML?.slice(0,900) || 'none';
});
console.log(html);
await b.close();})();
