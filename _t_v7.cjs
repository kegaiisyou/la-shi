const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=await getF();
const src=await p.evaluate(()=>document.getElementById('gameFrame').getAttribute('src'));
console.log('iframe:',src);

// 注册 + 登录
const name='v7t'+Date.now().toString().slice(-5);
await f.click('#login'); await f.waitForTimeout(400);
await f.evaluate(()=>document.getElementById('tabReg').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2200);
await f.evaluate(()=>document.getElementById('tabLogin').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2200);
console.log('登录:',await f.evaluate(()=>document.getElementById('userinfo').textContent.trim()));

// reload 后「立刻」打开排行榜（复现原来会显示未登录的时序）
await f.evaluate(()=>location.reload());
await p.waitForTimeout(600);
f=await getF();
await f.evaluate(()=>document.getElementById('menuBtn').click());
await p.waitForTimeout(400);
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[5].click();});
await p.waitForTimeout(2500);
const rank=await f.evaluate(()=>({tip:(document.querySelector('.rank-tip')||{}).textContent||'','me':!!document.querySelector('.rank-row.me'),list:document.getElementById('rankList').textContent.slice(0,60)}));
console.log('刷新后立刻开榜:',JSON.stringify(rank));

// 立刻开聊天
await f.evaluate(()=>document.getElementById('menuClose').click());
await f.evaluate(()=>document.getElementById('chatPeek').click());
await p.waitForTimeout(1800);
const who=await f.evaluate(()=>document.getElementById('chatWho').textContent);
console.log('聊天身份:',who);
await f.evaluate(()=>document.getElementById('chatClose').click());
await p.screenshot({path:'v7_ok.png'});

// 退出
await f.click('#logout');
await p.waitForTimeout(2500);
f=await getF();
const after=await f.evaluate(()=>({me:localStorage.getItem('ls_me'),cred:localStorage.getItem('ls_cred'),save:localStorage.getItem('ls_save_v1'),user:document.getElementById('userinfo').textContent.trim()}));
const shellCred=await p.evaluate(()=>localStorage.getItem('ls_cred'));
console.log('退出后:',JSON.stringify({...after,shellCred}));
await p.waitForTimeout(4000);
f=await getF();
console.log('再等4秒:',await f.evaluate(()=>document.getElementById('userinfo').textContent.trim()));
console.log('errs:',JSON.stringify(errs));
await b.close();})();
