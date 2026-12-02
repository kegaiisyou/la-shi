const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900}});
const p=await ctx.newPage();
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://la-gaiisyou.github.io/la-shi/?_='+Date.now()).catch(()=>{});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=await getF();
const name='mem'+Date.now().toString().slice(-5);
await f.click('#login'); await p.waitForTimeout(400);
await f.evaluate(()=>document.getElementById('tabReg').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2000);
await f.evaluate(()=>document.getElementById('tabLogin').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2000);
// 模拟“存储被系统清掉”但本次会话内存还在
await f.evaluate(()=>{localStorage.removeItem('ls_me');localStorage.removeItem('ls_cred');});
const memUser=await f.evaluate(()=>CloudAuth.me()?CloudAuth.me().user:'null');
await f.evaluate(()=>document.getElementById('menuBtn').click()); await p.waitForTimeout(300);
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[5].click();});
await p.waitForTimeout(2000);
const r=await f.evaluate(()=>({tip:(document.querySelector('.rank-tip')||{}).textContent||'','me':!!document.querySelector('.rank-row.me'),diag:(document.getElementById('diagNote')||{}).textContent||''}));
console.log(JSON.stringify({memUser,r},null,1));
await p.screenshot({path:'v7_diag.png'});
await b.close();})();
