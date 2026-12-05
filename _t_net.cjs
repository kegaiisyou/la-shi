const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('response',r=>{const u=r.url(); if(/main\.|game\.|version|cloud\./.test(u)) console.log(r.status(),u.slice(-45));});
 p.on('requestfailed',r=>console.log('FAIL',r.url().slice(-45),r.failure()&&r.failure().errorText));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?zz='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(5000);
 console.log('title-html', (await p.content()).match(/main\.[0-9.]+\.html/));
 await b.close();
})();
