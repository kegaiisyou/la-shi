const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.143.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
await p.screenshot({path:'live_143_main.png'});
const v=await p.evaluate(()=>window.LS_VER||(window.__LS_VER&&window.__LS_VER.v));
console.log('ver',v,'errs',errs.length?errs:'none');
await b.close();})();
