const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.139.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:2600,toilet:3,vesselLevel:5,rawPoop:9000,items:{compressed:8},tech:{},equipped:{head:'crown'},autoOn:true,lastAutoAt:Date.now(),res:{earned:2600,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:1,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tower"]')?.click());
await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('[data-region="sewer"]')?.click());
await p.waitForTimeout(20000);
console.log('battle?', await p.evaluate(()=>!!(window.__x)));
await p.screenshot({path:'ui_v139_fight.png'});
await p.waitForTimeout(1000);
// equip 面板
await p.evaluate(()=>document.querySelector('.menu-close')?.click()); await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="equip"]')?.click());
await p.waitForTimeout(800); await p.screenshot({path:'ui_v139_equip.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
