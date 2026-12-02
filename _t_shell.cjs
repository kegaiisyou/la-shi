const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
let f=await getF();
// 登录已有账号 带薪拉屎? 用新建账号
const name='shell'+Date.now().toString().slice(-5);
await f.click('#login'); await f.waitForTimeout(400);
await f.evaluate(()=>document.getElementById('tabReg').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2000);
await f.evaluate(()=>document.getElementById('tabLogin').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2200);
const s1=await f.evaluate(()=>({me:!!localStorage.getItem('ls_me'),cred:!!localStorage.getItem('ls_cred'),user:document.getElementById('userinfo').textContent.trim()}));
const shellCred=await p.evaluate(()=>localStorage.getItem('ls_cred'));
console.log('登录后',JSON.stringify({...s1,shellCred:!!shellCred}));
// 退出
await f.click('#logout');
await p.waitForTimeout(2500);
f=await getF();
const s2=await f.evaluate(()=>({me:!!localStorage.getItem('ls_me'),cred:!!localStorage.getItem('ls_cred'),save:!!localStorage.getItem('ls_save_v1'),user:document.getElementById('userinfo').textContent.trim()}));
const shellCred2=await p.evaluate(()=>localStorage.getItem('ls_cred'));
console.log('退出并reload后',JSON.stringify({...s2,shellCred:!!shellCred2}));
// 再等 5 秒看是否被自动重登
await p.waitForTimeout(5000);
f=await getF();
const s3=await f.evaluate(()=>({me:!!localStorage.getItem('ls_me'),user:document.getElementById('userinfo').textContent.trim(),hash:location.hash}));
console.log('再等5秒',JSON.stringify(s3));
console.log('errs',JSON.stringify(errs));
await b.close();})();
