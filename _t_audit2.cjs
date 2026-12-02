const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.15.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
p.on('pageerror',e=>console.log('  PAGEERROR',String(e).slice(0,110)));
const t0=Date.now();
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>typeof window.LS_AUTO_DEBUG!=='undefined',{timeout:15000}).catch(()=>{});
console.log('可交互耗时:',Date.now()-t0+'ms');
await p.waitForTimeout(3000);
// 布局体检
const layout=await p.evaluate(()=>{
  const out={scrollW:document.documentElement.scrollWidth, clientW:document.documentElement.clientWidth, overflow:[], tiny:[]};
  document.querySelectorAll('*').forEach(e=>{
    const r=e.getBoundingClientRect();
    if(r.width>0 && (r.right>document.documentElement.clientWidth+2||r.left<-2)) out.overflow.push((e.id||e.className||e.tagName)+':'+Math.round(r.right));
    const fs=parseFloat(getComputedStyle(e).fontSize);
    if(e.children.length===0 && e.textContent.trim() && fs<10) out.tiny.push((e.id||e.className||e.tagName)+':'+fs);
  });
  out.overflow=out.overflow.slice(0,6); out.tiny=out.tiny.slice(0,6);
  return out;
});
console.log('布局:',JSON.stringify(layout));
// 登录
await p.waitForSelector('#login',{state:'visible',timeout:15000});
await p.evaluate(()=>document.getElementById('login').click());
await p.waitForSelector('#au',{state:'visible',timeout:10000});
await p.fill('#au','管理猿');await p.fill('#ap','admin888');await p.click('#authSubmit');
await p.waitForTimeout(2500);
// 设置面板诊断行
await p.evaluate(()=>{const r=document.getElementById('menuRail');r.children[r.children.length-2].click();});
await p.waitForTimeout(800);
const set=await p.evaluate(()=>({diag:(document.getElementById('diagNote')||{}).textContent,ver:(document.getElementById('verNote')||{}).textContent}));
console.log('设置面板:',JSON.stringify(set));
// 调试台
const dev=await p.evaluate(()=>{
  const r=document.getElementById('menuRail');
  const btn=Array.from(r.children).find(c=>(c.getAttribute('data-panel')||'')==='dev');
  if(!btn) return 'no dev btn';
  btn.click(); return 'clicked';
});
await p.waitForTimeout(700);
const devBody=await p.evaluate(()=>{
  const d=document.getElementById('devBody');
  return d?{btns:d.querySelectorAll('button').length, txt:d.textContent.replace(/\s+/g,' ').slice(0,120)}:'no body';
});
console.log('调试台:',dev,JSON.stringify(devBody));
// 排行榜 + 聊天
await p.evaluate(()=>{const r=document.getElementById('menuRail');const b=Array.from(r.children).find(c=>(c.getAttribute('data-panel')||'')==='rank');if(b)b.click();});
await p.waitForTimeout(1200);
const rank=await p.evaluate(()=>{const r=document.getElementById('rankList');return r?{rows:r.children.length,txt:r.textContent.replace(/\s+/g,' ').slice(0,130)}:'no list';});
console.log('排行榜:',JSON.stringify(rank));
await b.close();})();
