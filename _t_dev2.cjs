const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v11.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
await p.goto(URL,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(3500);
await p.evaluate(()=>document.getElementById('login').click()); await p.waitForTimeout(500);
await p.fill('#au','管理猿'); await p.fill('#ap','admin888'); await p.click('#authSubmit');
await p.waitForTimeout(2600);
await p.evaluate(()=>document.getElementById('menuBtn').click()); await p.waitForTimeout(500);
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(800);
// 造测试反馈
await p.evaluate(()=>{const x=[...document.querySelectorAll('#devBody [data-act]')].find(a=>a.dataset.act==='fbTest');x.click();});
await p.waitForTimeout(1800);
// 切到设置看收件箱
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];const t=k.find(b=>b.textContent.includes('设置'));t.click();});
await p.waitForTimeout(2200);
const inbox=await p.evaluate(()=>({display:getComputedStyle(document.getElementById('fbInbox')).display,list:document.getElementById('fbList').textContent.slice(0,80),badge:document.getElementById('menuBtn').classList.contains('dot')}));
console.log('收件箱:',JSON.stringify(inbox));
await p.screenshot({path:'dev_inbox.png'});
// 回调试台看新文案
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];const t=k.find(b=>b.textContent.includes('调试'));t.click();});
await p.waitForTimeout(600);
await p.screenshot({path:'dev_panel2.png'});
console.log('errs',JSON.stringify(errs));
await b.close();})();
