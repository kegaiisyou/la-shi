const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.20.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const t0=Date.now();
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(160); await p.screenshot({path:'q1.png'});
const n1=await p.evaluate(()=>{const e=document.getElementById('bootQn');return e?e.textContent:'gone';});
await p.waitForTimeout(700); await p.screenshot({path:'q2.png'});
const n2=await p.evaluate(()=>{const e=document.getElementById('bootQn');return e?e.textContent:'gone';});
await p.waitForFunction(()=>{const e=document.getElementById('boot');return e&&e.getAttribute('data-gone');},{timeout:12000}).catch(()=>{});
const t=Date.now()-t0;
await p.waitForTimeout(500); await p.screenshot({path:'q3.png'});
const st=await p.evaluate(()=>({disp:getComputedStyle(document.getElementById('boot')).display}));
console.log('排队人数:',n1,'→',n2,'| 退场',t+'ms','| 容器',JSON.stringify(st));
await b.close();})();
