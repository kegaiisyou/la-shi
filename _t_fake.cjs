const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.15.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(7000);
console.log('版本行:',await p.evaluate(()=>(document.getElementById('verNote')||{}).textContent));
console.log('更新按钮:',await p.evaluate(()=>(document.getElementById('verBtn')||{}).textContent));
await b.close();})();
