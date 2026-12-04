const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:3,vesselLevel:5,rawPoop:9000,items:{brilliant:2},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
for (const [id,tag] of [['classic','c']]) {
  const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
  const p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{localStorage.clear();});
  await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
  await p.mouse.move(200,424); await p.mouse.down();
  const marks=[130,150,190,260,700];
  for(let k=0;k<marks.length;k++){ await p.waitForTimeout(marks[k]); await p.screenshot({path:'_q_'+tag+k+'.png', clip:{x:70,y:410,width:260,height:280}}); }
  await p.mouse.up(); await ctx.close();
}
await b.close();})();
