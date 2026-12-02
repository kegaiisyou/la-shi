const {chromium}=require('playwright-core');
const path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.goto('file://'+path.resolve('game.html'),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(150);
await p.screenshot({path:'boot_a.png'});
await p.waitForTimeout(90);
await p.screenshot({path:'boot_b.png'});
await p.waitForTimeout(90);
await p.screenshot({path:'boot_c.png'});
await p.waitForTimeout(1600);
const gone=await p.evaluate(()=>{const e=document.getElementById('boot');return e?{gone:e.getAttribute('data-gone'),disp:getComputedStyle(e).display,op:getComputedStyle(e).opacity}:'none';});
console.log('退场状态:',JSON.stringify(gone));
await p.screenshot({path:'boot_after.png'});
await b.close();})();
