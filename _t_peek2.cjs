const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.135.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(7000);
const info=await p.evaluate(()=>{const e=document.getElementById('chatPeek');const r=e.getBoundingClientRect();return {cls:e.className,txt:e.textContent.trim(),y:r.y,h:r.height,w:r.width,disp:getComputedStyle(e).display,footH:document.querySelector('.foot').getBoundingClientRect().height,winH:innerHeight};});
console.log(JSON.stringify(info));
await b.close();})();
