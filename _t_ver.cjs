const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.141.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();
await p.route('**/version.json*', r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:'2026.12.03.999',main:'/main.2026.12.03.999.html'})}));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(4800);
const html=await p.evaluate(()=>document.getElementById('verBtn').innerHTML);
console.log('verBtn innerHTML has svg:', /<svg/.test(html), '| visibleText:', await p.evaluate(()=>document.getElementById('verBtn').textContent.trim()));
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="set"]')?.click());
await p.waitForTimeout(900);
await p.screenshot({path:'ui_v141_ver.png'});
await b.close();})();
