const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{
  const save={v:4,bag:6000,rawPoop:6000,toilet:0,vesselLevel:3,autoOn:true,lastAutoAt:Date.now(),items:{compressed:50,towerkey:3,crown:1},
   equipped:{head:'crown'},spiritLv:{classic:5},constel:{classic:1},acquired:{classic:1,gold:1,mecha:1},brilliant:50,tutDone:1,
   tech:{},wish:{pity:5,total:3},explore:{pro:{},kills:{},boss:{},gather:{},events:{},queue:[]},towerBest:2,towerStars:2,towerCleared:{0:true},res:{}};
  localStorage.setItem('ls_save_v1',JSON.stringify(save)); localStorage.setItem('ls_skin','classic'); localStorage.setItem('ls_skin_on','1'); localStorage.setItem('ls_best','6000');
 });
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());}); await p.waitForTimeout(400);
 // 按住挤压
 const box=await p.locator('#poop').boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/3); await p.mouse.down(); await p.waitForTimeout(2000); await p.mouse.up();
 await p.waitForTimeout(600);
 console.log('afterHold toilet/bag',await p.evaluate(()=>[document.getElementById('toiletCount')?.textContent, localStorage.getItem('ls_save_v1')?.slice(0,40)]));
 // 冲水
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(700);
 // 结伴单抽
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="wish"]').click()); await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('[data-wish="1"]').click()); await p.waitForTimeout(900);
 console.log('wish log',await p.evaluate(()=>document.querySelector('.wish-grid,.wish-log,#wishBody')?.innerText.slice(0,120)||''));
 await p.screenshot({path:'_s219_afterwish.png'});
 // 探索 下水道
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="tower"]').click()); await p.waitForTimeout(500);
 const reg=await p.evaluate(()=>document.querySelector('[data-region]')?.getAttribute('data-region'));
 await p.evaluate(r=>document.querySelector(`[data-region="${r}"]`).click(),reg).catch(()=>{});
 await p.waitForTimeout(800);
 console.log('explore panel',await p.evaluate(()=>document.querySelector('.panel-pane.on').innerText.slice(0,120).replace(/\n/g,' | ')));
 await p.screenshot({path:'_s219_explore.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
