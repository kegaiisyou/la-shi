const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for(const [w,h] of [[360,640],[400,860]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
  await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()); await p.waitForTimeout(300);
  await p.evaluate(()=>window.__openBattle()); await p.waitForTimeout(400);
  await p.screenshot({path:`_s250_bt_${w}.png`});
  const st=await p.locator('#bStage').boundingBox();
  for(let i=0;i<6;i++){await p.mouse.click(st.x+st.width/2,st.y+st.height*0.5);await p.waitForTimeout(100);}
  await p.waitForTimeout(200); await p.screenshot({path:`_s251_bt_mid_${w}.png`});
  console.log(w,'pct',await p.evaluate(()=>document.getElementById('bPct').textContent),'errs',JSON.stringify(errs));
  await p.close();
 }
 await b.close();
})();
