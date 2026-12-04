const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:90000000,toilet:0,vesselLevel:5,rawPoop:90000000,items:{brilliant:900,compressed:9000000,raw:1},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:90000000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(s=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},SAVE);
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2200);
for(const t of ['背包','便便','科技','任务','探索','结伴','更多','装备']){
  await p.evaluate(x=>{const e=document.querySelector('[title="'+x+'"]'); e&&e.click();},t);
  await p.waitForTimeout(800);
  await p.screenshot({path:'_p_'+t+'.png'});
}
await b.close(); console.log(errs.length?errs.join('\n'):'no errs');
})();
