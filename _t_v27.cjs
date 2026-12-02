const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.27.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,140)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);

// 注入科技：解锁到喷射战士（burst_4）
await p.evaluate(()=>{
  const k='ls_save_v1';
  let o={}; try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){o={}}
  o.v=o.v||4; o.tech=o.tech||{};
  ['burst_1','burst_2','burst_3','burst_4','pace_1','team_1','yield_1','scoop_1','multi2'].forEach(id=>o.tech[id]=true);
  localStorage.setItem(k,JSON.stringify(o));
});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);

const before=await p.evaluate(()=>{
  const b=document.getElementById('burstBtn');
  return {visible: b && !b.classList.contains('hide'), cls:b && b.className, txt:b && b.innerText};
});
console.log('按钮（未触发）:',JSON.stringify(before));
await p.screenshot({path:'v27_burst_ready.png'});

await p.click('#burstBtn');
await p.waitForTimeout(500);
const during=await p.evaluate(()=>{
  const b=document.getElementById('burstBtn');
  return {cls:b.className, txt:b.innerText.replace(/\n/g,' '), bursting:document.getElementById('game').classList.contains('bursting'),
          rate: typeof window.LS_AUTO_DEBUG!=='undefined' ? 'ok' : 'n/a'};
});
console.log('按钮（触发后）:',JSON.stringify(during));
await p.screenshot({path:'v27_burst_on.png'});

// 冷却状态
await p.evaluate(()=>{ window.__burstTest=1; });
await p.waitForTimeout(1100);
const txt2=await p.evaluate(()=>document.getElementById('burstBtn').innerText.replace(/\n/g,' '));
console.log('1.1 秒后:',txt2);

// 科技面板：药理冲刺组
await p.evaluate(()=>{const m=document.getElementById('menuBtn'); if(m) m.click();});
await p.waitForTimeout(600);
await p.evaluate(()=>{const bb=[...document.querySelectorAll('#menuRail button')].find(x=>x.textContent.includes('科技')); if(bb)bb.click();});
await p.waitForTimeout(700);
const tech=await p.evaluate(()=>document.getElementById('techBody').innerText);
console.log('有药理冲刺组:', tech.includes('药理冲刺'));
const groups=(tech.match(/[^\n]*Lv\.\d+\/\d+/g)||[]);
console.log('组标题:',groups.join(' | '));
await p.screenshot({path:'v27_tech.png'});
await b.close();
})();
