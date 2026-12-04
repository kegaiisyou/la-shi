const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:0,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await ctx.newPage();
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(900);
console.log(await p.evaluate(()=>{const l=document.getElementById('skinLive'),pp=document.querySelector('.poop'),st=document.querySelector('.stage')||document.body;
return {live:l?l.tagName+' '+l.className+' tf='+l.style.transform+' w='+l.clientWidth:'none', poop:pp?getComputedStyle(pp).transform+' '+JSON.stringify(pp.getBoundingClientRect()):'no', stage:st.className};}));
await p.mouse.move(200,430); await p.mouse.down(); await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const l=document.getElementById('skinLive');return 'after '+l.style.transform+' '+JSON.stringify(l.getBoundingClientRect());}));
await b.close();})();
