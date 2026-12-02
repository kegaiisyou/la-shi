const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
let f=null; for(const fr of p.frames()){ if(fr.url().indexOf('tcloudbaseapp')>=0) f=fr; }
const url=f?f.url():'none';
const src=await p.evaluate(()=>{const el=document.getElementById('gameFrame');return el?el.getAttribute('src'):'none';});
await f.click('#menuBtn'); await p.waitForTimeout(500);
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(500);
const note=await f.evaluate(()=>document.getElementById('verNote').textContent);
await p.screenshot({path:'ver_v6.png'});
console.log(JSON.stringify({src:src.slice(-30),url:url.slice(-30),note,errs},null,1));
await b.close();})();
