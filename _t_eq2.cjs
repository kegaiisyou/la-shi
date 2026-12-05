const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{
  const save={v:4,bag:12000,rawPoop:12000,toilet:0,vesselLevel:2,autoOn:true,lastAutoAt:Date.now(),
   items:{crown:1,hat:1,shades:1,goggles:1,spoon:1,sword:1,tee:1,plate:1,boots:1,amulet:1,compressed:120},
   equipped:{head:'hat',face:'goggles',weapon:'sword',body:'plate',feet:'boots',trinket:'amulet',hands:'gloves',legs:'pants'},
   spiritLv:{classic:12},constel:{classic:2},acquired:{classic:1,gold:1,mecha:1},brilliant:90,tutDone:1,wish:{pity:0,total:0},res:{}};
  localStorage.setItem('ls_save_v1',JSON.stringify(save)); localStorage.setItem('ls_skin','classic'); localStorage.setItem('ls_skin_on','1'); localStorage.setItem('ls_best','12000');
 });
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());}); await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="equip"]').click()); await p.waitForTimeout(600);
 console.log((await p.evaluate(()=>document.querySelector('.panel-pane.on').innerText)).replace(/\n/g,' | ').slice(0,200));
 await p.screenshot({path:'_s218_eq.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
