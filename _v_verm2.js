const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=null; for(const fr of p.frames()){ if(fr.url().indexOf('main.v5')>=0) f=fr; }
await f.click('#menuBtn'); await p.waitForTimeout(900);
await f.click('.panel-nav [data-panel="set"], #navSet, .nav-item:nth-child(6)').catch(async()=>{
  await f.evaluate(()=>{const els=[...document.querySelectorAll('.panel-nav *')];const t=els.find(e=>e.textContent.trim()==='设置');if(t)t.click();});
});
await p.waitForTimeout(600);
const note=await f.evaluate(()=>document.getElementById('verNote').textContent);
const btn=await f.evaluate(()=>document.getElementById('verBtn').textContent);
console.log(JSON.stringify({note,btn}));
await p.screenshot({path:'ver_set.png'});
await b.close();})();
