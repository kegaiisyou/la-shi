const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.142.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();
await p.route('**/version.json*', r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:'2026.12.03.999',main:'/main.2026.12.03.999.html'})}));
await p.addInitScript(()=>{const hook=()=>{if(window.CloudAuth){window.CloudAuth.metaGet=()=>Promise.reject(new Error('x'));}else setTimeout(hook,10);};hook();});
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="set"]')?.click());
await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-stab="ver"]')?.click());
await p.waitForTimeout(600); await p.screenshot({path:'ui_v141_ver.png'});
await b.close();})();
