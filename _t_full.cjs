const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{
  const items={compressed:120,moss:40,dry:20,fertilizer:10,ore:30,shards:50,gold:3,essence:5,diamond:2,towerkey:4,
   e_cloth:1,e_plate:1,e_boots:1,e_hat:1,e_amulet:1,poop:0};
  const acquired={}; ['classic','gold','jade','ice','grape','lava','rainbow','shades','super','candy','neon','galaxy','diamond','mecha','dragon','ghost','void'].forEach(k=>acquired[k]=true);
  const tech={}; 
  const save={v:4,bag:12000,rawPoop:12000,toilet:0,vesselLevel:2,autoOn:true,lastAutoAt:Date.now(),
   items:items,equipped:{head:'e_hat',body:'e_plate',feet:'e_boots',trinket:'e_amulet'},equipLv:{},spiritLv:{classic:12,mecha:20},
   constel:{classic:2},acquired:acquired,quests:{},brilliant:90,tutDone:1,tutStep:9,towerBest:4,towerStars:3,
   explore:{pro:{},kills:{},boss:{},gather:{},events:{},queue:[]},npc:{},wish:{pity:10,total:30},res:{earned:0,spent:0,itemEarned:{},itemSpent:{}}};
  localStorage.setItem('ls_save_v1',JSON.stringify(save));
  localStorage.setItem('ls_skin','mecha'); localStorage.setItem('ls_skin_on','1'); localStorage.setItem('ls_best','12000');
 });
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());}); await p.waitForTimeout(500);
 const tabs=['bag','equip','skin','tech','tower','wish','more'];
 for(const id of tabs){
  await p.evaluate(id=>document.querySelector(`#tabbar [data-tab="${id}"]`)?.click(),id); await p.waitForTimeout(500);
  const t=await p.evaluate(()=>{const el=document.querySelector('.panel-pane.on');return el?el.innerText:'';});
  console.log('----',id, t.replace(/\n/g,' | ').slice(0,260));
  await p.screenshot({path:`_s217_${id}.png`});
 }
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
