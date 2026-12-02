const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v6.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900}});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
// 注册
const name='v6test'+Date.now().toString().slice(-5);
await p.click('#login').catch(()=>{});
await p.waitForTimeout(500);
await p.evaluate(()=>document.getElementById('tabReg').click());
await p.fill('#au', name); await p.fill('#ap','pass1234');
await p.click('#authSubmit');
await p.waitForTimeout(2500);
const regMsg=await p.evaluate(()=>document.getElementById('authMsg').textContent);
await p.evaluate(()=>{document.getElementById('tabLogin').click();});
await p.fill('#au', name); await p.fill('#ap','pass1234');
await p.click('#authSubmit');
await p.waitForTimeout(2500);
const afterLogin=await p.evaluate(()=>({me:localStorage.getItem('ls_me'),cred:!!localStorage.getItem('ls_cred'),user:document.getElementById('userinfo').textContent.trim()}));
// 打开聊天
await p.evaluate(()=>document.getElementById('chatPeek').click());
await p.waitForTimeout(1800);
const who=await p.evaluate(()=>document.getElementById('chatWho').textContent);
// 排行榜
await p.evaluate(()=>document.getElementById('chatClose').click());
await p.evaluate(()=>document.getElementById('menuBtn').click());
await p.waitForTimeout(600);
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[5].click();});
await p.waitForTimeout(1500);
const rank=await p.evaluate(()=>document.getElementById('rankList').textContent.slice(0,120));
console.log(JSON.stringify({name,regMsg,afterLogin,chatWho:who,rank,errs},null,1));
await p.screenshot({path:'t_rank.png'});
await b.close();})();
