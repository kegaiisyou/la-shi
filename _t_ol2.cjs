const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860}});
p.on('pageerror',e=>console.log('PAGEERR', e.message, '\nSTACK', (e.stack||'').split('\n').slice(0,6).join('\n')));
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
p.on('requestfailed',r=>console.log('REQFAIL',r.url(),r.failure()&&r.failure().errorText));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.159.html',{waitUntil:'load'});
await p.waitForTimeout(3500);
await b.close();})();
