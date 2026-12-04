const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.142.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:400,height:860},hasTouch:true})).newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const svg=document.querySelector('#poop .poop-svg');const e=svg&&svg.querySelector('.p-body');
return {styleAttr:svg&&svg.getAttribute('style'), cls:svg&&svg.getAttribute('class'), fill:e&&getComputedStyle(e).fill, tag:e&&e.tagName, cur:window.__skin};}));
await b.close();})();
