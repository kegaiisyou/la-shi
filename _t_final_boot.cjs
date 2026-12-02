const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.22.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.route('**/*game.*.js', async r=>{await new Promise(s=>setTimeout(s,2600)); await r.continue();});
await p.goto(URL,{waitUntil:'commit'});
await p.waitForTimeout(220); await p.screenshot({path:'fin1.png'});
await p.waitForTimeout(900); await p.screenshot({path:'fin2.png'});
await p.waitForFunction(()=>{const e=document.getElementById('boot');return e&&e.getAttribute('data-gone');},{timeout:15000}).catch(()=>{});
await p.waitForTimeout(400);
const tip=await p.evaluate(()=>document.querySelector('#boot .boot-tip').textContent);
console.log('退场文案:',tip);
await b.close();})();
