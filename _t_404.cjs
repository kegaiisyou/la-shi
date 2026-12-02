const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.32.html?t='+Date.now();
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('response',r=>{ if(r.status()>=400) console.log('HTTP',r.status(),r.url().slice(0,110)); });
p.on('requestfailed',r=>console.log('FAILED',r.url().slice(0,110),r.failure()&&r.failure().errorText));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await b.close();})();
