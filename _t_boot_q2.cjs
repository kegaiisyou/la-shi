const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.20.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
// 故意拖慢主脚本，模拟慢网络，让加载页停久一点
await p.route('**/game.2026.12.02.20.js', async r=>{await new Promise(s=>setTimeout(s,4200)); await r.continue();});
await p.goto(URL,{waitUntil:'domcontentloaded'});
const seen=[];
await p.waitForTimeout(400); await p.screenshot({path:'qq1.png'});
seen.push(await p.evaluate(()=>document.getElementById('bootQn').textContent));
await p.waitForTimeout(700); await p.screenshot({path:'qq2.png'});
seen.push(await p.evaluate(()=>document.getElementById('bootQn').textContent));
await p.waitForTimeout(1400); await p.screenshot({path:'qq3.png'});
seen.push(await p.evaluate(()=>document.getElementById('bootQn').textContent));
await p.waitForTimeout(2200);
const tip=await p.evaluate(()=>{const e=document.querySelector('#boot .boot-tip');return e?e.textContent:'gone';});
console.log('排队读数:',seen.join(' → '),'| 文案:',tip);
await b.close();})();
