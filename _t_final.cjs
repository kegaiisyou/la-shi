const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,70)));
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
let f=await getF();
const src=await p.evaluate(()=>document.getElementById('gameFrame').getAttribute('src'));
// 登录
const name='f'+Date.now().toString().slice(-5);
await f.waitForFunction(()=>!!document.getElementById('login'),{timeout:15000});
await f.click('#login'); await p.waitForTimeout(500);
await f.evaluate(()=>document.getElementById('tabReg').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2200);
await f.evaluate(()=>document.getElementById('tabLogin').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2200);
// 刷新 + 立刻开榜
await f.evaluate(()=>location.reload());
await p.waitForTimeout(700); f=await getF();
await f.evaluate(()=>document.getElementById('menuBtn').click()); await p.waitForTimeout(300);
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-2].click();});
await p.waitForTimeout(2500);
const rank=await f.evaluate(()=>({tip:(document.querySelector('.rank-tip')||{}).textContent||'',me:!!document.querySelector('.rank-row.me')}));
// 设置页诊断
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(1600);
const set=await f.evaluate(()=>({diag:document.getElementById('diagNote').textContent,ver:document.getElementById('verNote').textContent}));
await p.screenshot({path:'final_set.png'});
// 退出
const box=await f.locator('#logout').boundingBox();
await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
await p.waitForTimeout(2600); f=await getF();
const out=await f.evaluate(()=>({me:localStorage.getItem('ls_me'),cred:localStorage.getItem('ls_cred'),save:localStorage.getItem('ls_save_v1'),ui:document.getElementById('userinfo').textContent.trim()}));
console.log(JSON.stringify({src:src.split('/').pop(),rank,set,out,errs},null,1));
await b.close();})();
