const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.42.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push('ERR:'+e.message)); p.on('console',m=>errs.push('LOG:'+m.text().slice(0,120)));
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(6000);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.tech=o.tech||{}; o.tech.tower1=true; o.items=o.items||{}; o.items.compressed=200;
  o.bag=0; o.rawPoop=0; o.best=0; localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(8000);
await p.evaluate(()=>document.getElementById('menuBtn').dispatchEvent(new MouseEvent('click',{bubbles:true})));
await p.waitForTimeout(500);
await p.evaluate(()=>{const btn=[...document.querySelectorAll('#menuRail button')].find(b=>b.getAttribute('data-panel')==='tower'); if(btn)btn.click();});
await p.waitForTimeout(600);
await p.evaluate(()=>{const _st=window.setTimeout; window.setTimeout=function(fn,ms){ if(ms===1800){ window.__tr=(window.__tr||0)+1; return _st.call(window,function(){ window.__called=1; try{fn()}catch(e){window.__err=String(e&&e.stack||e)} },ms); } return _st.apply(window,arguments); }; });

for (let f=0; f<5; f++){
  const ok=await p.evaluate(i=>{const btn=document.querySelector('[data-tower="'+i+'"]'); if(!btn){return false;} btn.click(); return true;}, f).catch(()=>false);
  if(!ok){ console.log('第'+(f+1)+'层: 无挑战按钮（未解锁或已通过）'); continue; }
  let done=false, verdict='', t0=Date.now();
  while(Date.now()-t0<16000){
    await p.waitForTimeout(1000);
    const txt=await p.evaluate(()=>document.getElementById('towerBody').innerText);
    if(txt.includes('楼层列表')){ done=true;
      verdict = txt.includes('✅')?'胜利':'?';
      break; }
    if(txt.includes('❌')) { verdict='失败'; }
  }
  const list=await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,110));
  console.log('第'+(f+1)+'层:', verdict||'超时/未结束', '|', done?'已回列表':'仍在战斗', '|', verdict==='失败'?'':list);
  if(!done) { const d=await p.evaluate(()=>new Promise(r=>{const t0=Date.now(); setTimeout(()=>r(Date.now()-t0),2000);}));
    console.log('  →普通2秒计时器实际延迟:', d,'ms; 可见性:', await p.evaluate(()=>document.visibilityState));
    console.log('  →debug:', await p.evaluate(()=>({tr:window.__tr,called:window.__called,err:window.__err||''})));
    console.log('  →战败后3秒文本:', await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,70))); await p.screenshot({path:'tower_stuck.png'}); break; }
  // 失败层之后不再继续
  if(verdict==='失败'){ console.log('（战败，停止）'); break; }
}
await p.screenshot({path:'tower_after.png'});
console.log('报错:',errs.length?errs.join('|'):'无');
await b.close();})();
