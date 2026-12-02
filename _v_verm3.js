const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
let f=null; for(const fr of p.frames()){ if(fr.url().indexOf('main.v5')>=0) f=fr; }
await f.click('#menuBtn'); await p.waitForTimeout(700);
const railCount=await f.evaluate(()=>document.querySelectorAll('#menuRail button, #menuRail a, #menuRail div').length);
await f.evaluate(()=>{const r=document.querySelector('#menuRail');r.querySelectorAll('*').forEach(e=>{});});
// 点击第 8 个 rail 项（设置通常在末位）
const clicked=await f.evaluate(()=>{
  const r=document.querySelector('#menuRail');
  const items=[...r.querySelectorAll('button, a, div')].filter(e=>!e.children.length && e.textContent.trim());
  const target=items.find(e=>/设置/.test(e.textContent));
  if(target){target.click();return target.textContent.trim();}
  const kids=[...r.children];
  const last=kids[kids.length-1]; if(last){last.click();return 'LAST:'+last.textContent.trim();}
  return 'none';
});
await p.waitForTimeout(600);
const st=await f.evaluate(()=>({pane:[...document.querySelectorAll('.panel-pane.on')].map(p=>p.id), title:document.getElementById('menuTitle').textContent, note:document.getElementById('verNote').textContent}));
console.log(JSON.stringify({railCount,clicked,st},null,1));
await p.screenshot({path:'ver_set2.png'});
await b.close();})();
