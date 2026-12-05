const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.evaluate(()=>{
  const save={v:4,bag:8000,rawPoop:8000,toilet:0,vesselLevel:2,autoOn:true,lastAutoAt:Date.now(),items:{compressed:200,moss:50,ore:20,essence:4,gold:2},
   equipped:{},spiritLv:{classic:8},constel:{},acquired:{classic:1},brilliant:10,tutDone:1,tech:{},wish:{pity:0,total:0},explore:{pro:{},kills:{},boss:{},gather:{},events:{},queue:[]},res:{}};
  localStorage.setItem('ls_save_v1',JSON.stringify(save));localStorage.setItem('ls_skin','classic');localStorage.setItem('ls_skin_on','1');localStorage.setItem('ls_best','8000');
 });
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
 await p.evaluate(()=>{document.querySelectorAll('[data-gd-skip]').forEach(e=>e.click());}); await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="bag"]').click()); await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('[data-panel="craft"]')?.click()); await p.waitForTimeout(700);
 console.log((await p.evaluate(()=>document.querySelector('.panel-pane.on').innerText)).replace(/\n/g,' | ').slice(0,300));
 await p.screenshot({path:'_s221_craft.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
