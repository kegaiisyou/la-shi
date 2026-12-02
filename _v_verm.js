const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=null;
for(const fr of p.frames()){ if(fr.url().indexOf('main.v5')>=0) f=fr; }
console.log('frame',!!f);
await f.click('#menuBtn');
await p.waitForTimeout(1200);
await p.screenshot({path:'ver_menu.png'});
const txt=await f.evaluate(()=>{const n=document.getElementById('verNote');return n?n.textContent:'';});
console.log('note:',txt);
await b.close();})();
