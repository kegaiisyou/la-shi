const {chromium}=require('playwright-core');
const BASE='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.15.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await p.goto(BASE,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1200);
const direct=await p.evaluate(()=>window.CloudAuth&&CloudAuth.metaGet?CloudAuth.metaGet('version'):'no api');
console.log('DB直读:',JSON.stringify(direct));
await p.waitForTimeout(5000);
console.log('设置版本行:',await p.evaluate(()=>(document.getElementById('verNote')||{}).textContent));
console.log('errs:',JSON.stringify(errs));
await b.close();})();
