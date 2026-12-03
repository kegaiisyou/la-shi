const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.108.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.click('#menuBtn'); await p.waitForTimeout(400);
await p.click('.menu-rail button[data-panel="set"]'); await p.waitForTimeout(500);
await p.screenshot({path:'ui_v106_set.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
