const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.95.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:800,height:1200}});const errs=[];const dlgs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('dialog',async d=>{dlgs.push(d.message().slice(0,20));await d.accept();});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(async()=>{await window.CloudAuth.login('lsmtest9','pass1234')});
await p.waitForTimeout(1500);
const before=await p.evaluate(()=>({bag:JSON.parse(localStorage.getItem('ls_save_v1')||'{}').bag,rev:JSON.parse(localStorage.getItem('ls_save_v1')||'{}').rev}));
// 玩一下：直接改本机档再触发一次推送
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1'));s.bag=(s.bag||0)+50;s.rev=(s.rev||0)+1;localStorage.setItem('ls_save_v1',JSON.stringify(s));});
await p.evaluate(()=>new Promise(r=>{const t=setInterval(()=>{if(window.CloudAuth)r()},100);setTimeout(r,1000)}));
await p.evaluate(async()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1'));await window.CloudAuth.savePush(s,{baseRev:s.rev-1});});
await p.waitForTimeout(500);
const cloud=await p.evaluate(async()=>{const s=await window.CloudAuth.savePull();return {bag:s.bag,rev:s.rev,dev:!!s._dev};});
console.log('SMOKE',JSON.stringify({before,cloud,dlgs,errs:errs.slice(0,2)}));
await b.close();})();
