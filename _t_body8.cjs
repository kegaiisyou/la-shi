const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:0,vesselLevel:5,rawPoop:9000,items:{brilliant:2},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ids=['classic','lava','dragon','ice','neon','super','diamond','void'];
for(const id of ids){
 const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
 const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(({s,id})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));localStorage.setItem('ls_skin',id);},{s:SAVE,id});
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
 await p.mouse.move(200,430); await p.mouse.down(); await p.waitForTimeout(1500);
 await p.screenshot({path:'_rl_'+id+'.png', clip:{x:20,y:240,width:360,height:360}});
 await p.mouse.up(); await c.close();
}
await b.close();})();
