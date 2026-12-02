const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=await getF();
const name='lo'+Date.now().toString().slice(-5);
await f.click('#login'); await p.waitForTimeout(400);
await f.evaluate(()=>document.getElementById('tabReg').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2000);
await f.evaluate(()=>document.getElementById('tabLogin').click());
await f.fill('#au',name); await f.fill('#ap','pass1234'); await f.click('#authSubmit');
await p.waitForTimeout(2000);
// 命中测试：退出按钮上方的实际元素
const hit=await f.evaluate(()=>{
  const el=document.getElementById('logout'); const r=el.getBoundingClientRect();
  const top=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2);
  return {rect:[r.left|0,r.top|0,r.width|0,r.height|0], topEl:top?top.tagName+'.'+top.className+'#'+top.id:'none'};
});
console.log('命中测试',JSON.stringify(hit));
const box=await f.locator('#logout').boundingBox();
await p.mouse.click(box.x+box.width/2, box.y+box.height/2);
await p.waitForTimeout(2600);
f=await getF();
const after=await f.evaluate(()=>({me:localStorage.getItem('ls_me'),cred:localStorage.getItem('ls_cred'),save:localStorage.getItem('ls_save_v1'),user:document.getElementById('userinfo').textContent.trim()}));
const shellCred=await p.evaluate(()=>localStorage.getItem('ls_cred'));
console.log('真实点击退出后:',JSON.stringify({...after,shellCred}));
await p.waitForTimeout(4500);
f=await getF();
console.log('再等4.5秒:',await f.evaluate(()=>document.getElementById('userinfo').textContent.trim()),'me=',await f.evaluate(()=>localStorage.getItem('ls_me')));
await b.close();})();
