const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.142.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:400,height:860},hasTouch:true})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>{const el=document.getElementById('poop');return {len:el.innerHTML.length, kids:el.children.length, style:getComputedStyle(el).display, op:getComputedStyle(el).opacity, rect:JSON.stringify(el.getBoundingClientRect())};}));
await p.screenshot({path:'shot_boot.png'});
await b.close();})();
