const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.40.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,120));});
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(7000);

const st=async()=>p.evaluate(()=>({
  show:document.getElementById('battle').classList.contains('show'),
  fin:document.getElementById('battle').classList.contains('fin'),
  pct:document.getElementById('bPct').textContent,
  bar:document.getElementById('bProg').style.width,
  hold:document.getElementById('bHold').textContent,
  gain:document.getElementById('bGain').textContent,
  time:document.getElementById('bTime').textContent,
  best:document.getElementById('best').textContent,
  result:document.getElementById('bResult').classList.contains('show')
}));

// 1 开战
await p.evaluate(()=>window.__openBattle());
await p.waitForTimeout(400);
console.log('开战:', JSON.stringify(await st()));

// 2 按住 800ms
const box=await p.locator('#bHold').boundingBox();
await p.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);
  el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true}));},
  [box.x+box.width/2, box.y+box.height/2]);
await p.waitForTimeout(600);
await p.screenshot({path:'battle_mid.png'});
await p.waitForTimeout(200);
const holdSt=await st();
console.log('按住 0.8s:', JSON.stringify(holdSt));

// 3 松手 600ms 看回落
await p.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);
  el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true}));
  el.dispatchEvent(new PointerEvent('pointerleave',{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true}));},
  [box.x+box.width/2, box.y+box.height/2]);
await p.waitForTimeout(600);
console.log('松手 0.6s:', JSON.stringify(await st()));

// 4 再按住到顶
await p.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);
  el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true}));},
  [box.x+box.width/2, box.y+box.height/2]);
await p.waitForTimeout(1600);
console.log('顶满:', JSON.stringify(await st()));
await p.screenshot({path:'battle_win.png'});

// 5 收下
await p.evaluate(()=>document.getElementById('bTake').click());
await p.waitForTimeout(300);
console.log('收下:', JSON.stringify(await st()));
console.log('页面报错:', errs.length?errs.join(' | '):'无');
await b.close();})();
