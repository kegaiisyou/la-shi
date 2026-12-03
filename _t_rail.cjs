const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.112.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
const info = await p.evaluate(()=>{
  const btn=document.querySelector('.side-rail button[data-tab="tech"]');
  if(!btn) return {err:'no btn'};
  const r=btn.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const top=document.elementFromPoint(cx,cy);
  return {rect:[r.left|0,r.top|0,r.width|0,r.height|0],
    topEl: top? (top.tagName+'.'+(top.className||'')) : 'none',
    inRail: !!(top && top.closest && top.closest('.side-rail')),
    railZ: getComputedStyle(document.getElementById('tabbar')).zIndex,
    fxZ: getComputedStyle(document.getElementById('fx')).zIndex,
    fxPE: getComputedStyle(document.getElementById('fx')).pointerEvents};
});
console.log(JSON.stringify(info,null,1));
await p.evaluate(()=>{const b=document.querySelector('.side-rail button[data-tab="tech"]'); b.click();});
await p.waitForTimeout(600);
console.log('overlay show:', await p.evaluate(()=>document.getElementById('menuOverlay').classList.contains('show')));
// 真实鼠标点击测试
await p.evaluate(()=>{document.getElementById('menuClose')&&document.getElementById('menuClose').click();});
await p.waitForTimeout(500);
const r = await p.evaluate(()=>{const b=document.querySelector('.side-rail button[data-tab="skin"]');const x=b.getBoundingClientRect();return [x.left+x.width/2, x.top+x.height/2];});
await p.mouse.click(r[0], r[1]);
await p.waitForTimeout(700);
console.log('after real click overlay:', await p.evaluate(()=>document.getElementById('menuOverlay').classList.contains('show')),
  'panel:', await p.evaluate(()=>document.getElementById('menuTitle')&&document.getElementById('menuTitle').textContent));
console.log('errs', errs.length?errs:'none');
await b.close();})();
