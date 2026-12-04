const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.142.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
await p.locator('#poop').screenshot({path:'shot_pop.png'}).catch(e=>console.log('shotsnap fail',e.message));
console.log(await p.evaluate(()=>{const svg=document.querySelector('#poop .poop-svg');return svg.outerHTML.slice(0,700);}));
await b.close();})();
