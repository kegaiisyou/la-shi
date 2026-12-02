const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.15.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
const errs=[],reqfail=[],bad=[];
p.on('pageerror',e=>errs.push(String(e).slice(0,110)));
p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url().split('/').pop());});
p.on('requestfailed',r=>reqfail.push(r.url().split('/').pop()+' '+(r.failure()&&r.failure().errorText)));
const t0=Date.now();
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
const base=await p.evaluate(()=>({
  debug:typeof window.LS_AUTO_DEBUG,
  ver:(document.getElementById('verNote')||{}).textContent||'',
  diag:(document.getElementById('diagNote')||{}).textContent||'',
  cloud:!!(window.CloudAuth&&CloudAuth.isCloud&&CloudAuth.isCloud()),
  hasMeta:!!(window.CloudAuth&&CloudAuth.metaGet),
  save:!!localStorage.getItem('ls_save_v1'),
  rail:(document.getElementById('menuRail')||{children:[]}).children.length
}));
console.log('基础:',JSON.stringify(base),'首屏',Date.now()-t0+'ms');

// 登录
await p.waitForSelector('#login',{state:'visible',timeout:15000});
await p.evaluate(()=>document.getElementById('login').click());
await p.waitForSelector('#au',{state:'visible',timeout:10000});
await p.fill('#au','管理猿');await p.fill('#ap','admin888');
await p.click('#authSubmit');
await p.waitForTimeout(3000);
const who=await p.evaluate(()=>({
  info:(document.getElementById('userinfo')||{}).textContent||'',
  rail:(document.getElementById('menuRail')||{children:[]}).children.length
}));
console.log('登录后:',JSON.stringify(who));

// 逐个面板
async function open(idx,label){
  try{
    await p.evaluate(i=>{const r=document.getElementById('menuRail');if(r&&r.children[i])r.children[i].click();},idx);
    await p.waitForTimeout(900);
    const vis=await p.evaluate(()=>Array.from(document.querySelectorAll('.panel,[class*=panel]')).filter(e=>e.offsetParent&&e.id!=='panel-dev').map(e=>e.id).filter(Boolean));
    console.log('  面板',label,'→',JSON.stringify(vis));
  }catch(e){console.log('  面板',label,'异常',String(e).slice(0,60));}
}
const n=who.rail;
for(let i=0;i<n-1;i++) await open(i,'#'+i);
console.log('errs:',JSON.stringify(errs));
console.log('4xx/5xx:',JSON.stringify(bad.slice(0,8)));
console.log('请求失败:',JSON.stringify(reqfail.slice(0,6)));
await b.close();})();
