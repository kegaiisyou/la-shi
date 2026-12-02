const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v10.html';
async function login(p,user,pass){
  await p.evaluate(()=>document.getElementById('login').click());
  await p.waitForTimeout(500);
  await p.fill('#au',user); await p.fill('#ap',pass);
  await p.click('#authSubmit'); await p.waitForTimeout(2600);
  return p.evaluate(()=>document.getElementById('userinfo').textContent.trim());
}
async function openPanel(p,label){
  await p.evaluate(()=>document.getElementById('menuBtn').click());
  await p.waitForTimeout(500);
  const ok=await p.evaluate((label)=>{
    const k=[...document.querySelector('#menuRail').children];
    const t=k.find(b=>b.textContent.indexOf(label)>=0);
    if(t){t.click();return true;} return false;
  },label);
  await p.waitForTimeout(700);
  return ok;
}
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
// 1) 普通账号
const c1=await b.newContext({viewport:{width:430,height:900,deviceScaleFactor:2}});
const p1=await c1.newPage();
const e1=[];p1.on('pageerror',e=>e1.push(String(e).slice(0,80)));
await p1.goto(URL,{waitUntil:'domcontentloaded'}); await p1.waitForTimeout(3500);
const reg='dev'+Date.now().toString().slice(-5);
await p1.evaluate(()=>document.getElementById('login').click()); await p1.waitForTimeout(400);
await p1.evaluate(()=>document.getElementById('tabReg').click());
await p1.fill('#au',reg); await p1.fill('#ap','pass1234'); await p1.click('#authSubmit'); await p1.waitForTimeout(2000);
await p1.evaluate(()=>document.getElementById('tabLogin').click());
await p1.fill('#au',reg); await p1.fill('#ap','pass1234'); await p1.click('#authSubmit'); await p1.waitForTimeout(2400);
await p1.evaluate(()=>document.getElementById('menuBtn').click()); await p1.waitForTimeout(500);
const rail1=await p1.evaluate(()=>[...document.querySelector('#menuRail').children].map(b=>b.textContent.trim()));
console.log('普通账号rail:',JSON.stringify(rail1));
// 2) 管理猿
const c2=await b.newContext({viewport:{width:430,height:900,deviceScaleFactor:2}});
const p2=await c2.newPage();
const e2=[];p2.on('pageerror',e=>e2.push(String(e).slice(0,80)));
await p2.goto(URL,{waitUntil:'domcontentloaded'}); await p2.waitForTimeout(3500);
const u=await login(p2,'管理猿','admin888');
console.log('管理猿登录:',u);
await p2.evaluate(()=>document.getElementById('menuBtn').click()); await p2.waitForTimeout(500);
const rail2=await p2.evaluate(()=>[...document.querySelector('#menuRail').children].map(b=>b.textContent.trim()));
console.log('管理猿rail:',JSON.stringify(rail2));
const ok=await openPanel(p2,'调试');
console.log('调试台可开:',ok);
const dev=await p2.evaluate(()=>document.getElementById('devBody').textContent.slice(0,120));
console.log('内容:',dev);
await p2.screenshot({path:'dev_panel.png'});
// 点 +1000 与 解锁科技
await p2.evaluate(()=>{const b=[...document.querySelectorAll('#devBody [data-act]')].find(x=>x.dataset.act==='add1000');b.click();});
await p2.waitForTimeout(800);
await p2.evaluate(()=>{const b=[...document.querySelectorAll('#devBody [data-act]')].find(x=>x.dataset.act==='techAll');b.click();});
await p2.waitForTimeout(1200);
const after=await p2.evaluate(()=>({bag:document.getElementById('best').textContent,dev:document.getElementById('devBody').textContent.slice(0,80)}));
console.log('加完后:',JSON.stringify(after));
await p2.screenshot({path:'dev_after.png'});
console.log('errs1',JSON.stringify(e1),'errs2',JSON.stringify(e2));
await b.close();})();
