const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.route('**/version.json*',r=>r.fulfill({status:200,contentType:'application/json',
  headers:{'access-control-allow-origin':'*'},body:JSON.stringify({v:'2026.12.02.9',main:'/main.v9.html'})}));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v5.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
const note=await p.evaluate(()=>document.getElementById('verNote').textContent);
const btn=await p.evaluate(()=>document.getElementById('verBtn').textContent);
console.log(JSON.stringify({note,btn},null,1));
await b.close();})();
