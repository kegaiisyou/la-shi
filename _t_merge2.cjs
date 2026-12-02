const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.13.html';
async function login(p,u,pw){
  await p.waitForSelector('#login',{state:'visible',timeout:20000});
  await p.evaluate(()=>document.getElementById('login').click());
  await p.waitForSelector('#au',{state:'visible',timeout:10000});
  await p.fill('#au',u); await p.fill('#ap',pw);
  await p.click('#authSubmit'); await p.waitForTimeout(2600);
}
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctxA=await b.newContext({viewport:{width:430,height:900}});
const A=await ctxA.newPage();
const eA=[];A.on('pageerror',e=>eA.push(String(e).slice(0,90)));
await A.goto(URL,{waitUntil:'domcontentloaded'}); await A.waitForTimeout(5000);
await login(A,'管理猿','admin888');
// A 用调试台加 1000
await A.evaluate(()=>document.getElementById('menuBtn').click()); await A.waitForTimeout(400);
await A.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await A.waitForTimeout(600);
await A.evaluate(()=>{const x=[...document.querySelectorAll('#devBody [data-act]')].find(a=>a.dataset.act==='add1000');x.click();});
await A.waitForTimeout(4000);   // 等 2.5s 防抖推送
const bagA=await A.evaluate(()=>document.getElementById('best').textContent);
console.log('A设备 bag =',bagA);

// B 设备（另一个浏览器上下文，同账号，本地全新）
const ctxB=await b.newContext({viewport:{width:430,height:900}});
const B=await ctxB.newPage();
const eB=[];B.on('pageerror',e=>eB.push(String(e).slice(0,90)));
await B.goto(URL,{waitUntil:'domcontentloaded'}); await B.waitForTimeout(5000);
await login(B,'管理猿','admin888');
const bagB0=await B.evaluate(()=>document.getElementById('best').textContent);
// B 触发一次 persist（切自动开关），走合并推送
await B.evaluate(()=>document.getElementById('menuBtn').click()); await B.waitForTimeout(400);
await B.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];const t=k.find(x=>x.textContent.includes('设置'));t.click();});
await B.waitForTimeout(500);
await B.evaluate(()=>document.getElementById('autoToggle').click());
await B.waitForTimeout(3500);
const bagB1=await B.evaluate(()=>document.getElementById('best').textContent);
console.log('B设备 合并前 =',bagB0,' 合并后 =',bagB1);
await B.screenshot({path:'merge_test.png'});
// 校验云端最终档
const cloud=await B.evaluate(async()=>{const d=await CloudAuth.savePull();return d?{bag:d.bag,tech:Object.keys(d.tech||{}).length}:null;});
console.log('云端档 =',JSON.stringify(cloud));
console.log('errsA',JSON.stringify(eA),'errsB',JSON.stringify(eB));
await b.close();})();
