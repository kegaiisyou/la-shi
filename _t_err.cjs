const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.29.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('ERR:',String(e.stack||e).split('\n').slice(0,4).join(' | ')));
await p.goto(URL,{waitUntil:'commit'});
await p.waitForTimeout(8000);
await b.close();
})();
