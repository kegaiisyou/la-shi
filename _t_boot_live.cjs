const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.19.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const t0=Date.now();
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(120); await p.screenshot({path:'live_boot1.png'});
await p.waitForTimeout(260); await p.screenshot({path:'live_boot2.png'});
await p.waitForFunction(()=>{const e=document.getElementById('boot');return e&&e.getAttribute('data-gone');},{timeout:12000}).catch(()=>{});
const t=Date.now()-t0;
await p.waitForTimeout(900); await p.screenshot({path:'live_after.png'});
const st=await p.evaluate(()=>{const e=document.getElementById('boot');return e?{gone:e.getAttribute('data-gone'),disp:getComputedStyle(e).display}:null;});
console.log('加载页退场于',t+'ms','状态',JSON.stringify(st));
await b.close();})();
