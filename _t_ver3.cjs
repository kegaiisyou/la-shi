const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.141.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();
p.on('response', async r=>{ if(r.url().includes('version.json')){ try{console.log('version.json ->',(await r.text()).slice(0,120));}catch(e){} } });
await p.route('**/version.json*', r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({v:'2026.12.03.999',main:'/main.2026.12.03.999.html'})}));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
console.log('note:', await p.evaluate(()=>document.getElementById('verNote')?.textContent));
await b.close();})();
