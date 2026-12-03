const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.95.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctxA=await b.newContext({viewport:{width:800,height:1200}});
const pA=await ctxA.newPage(); const errsA=[]; pA.on('pageerror',e=>errsA.push(e.message));
await pA.goto(URL,{waitUntil:'domcontentloaded'}); await pA.waitForTimeout(2200);
await pA.evaluate(async()=>{try{await window.CloudAuth.register('lsmtest9','pass1234','lsmtest9')}catch(e){};await window.CloudAuth.login('lsmtest9','pass1234')});
await pA.waitForTimeout(1200);

// 残缺档 + 未知字段
const put=await pA.evaluate(async()=>{
  const d={v:3,bag:600,toilet:99,items:{'bad key':2,compressed:7},tech:{vessel_1:true},
    towerCleared:{'42':true,'1':true},foo:'keepme',res:{earned:120,spent:400}};
  return await window.CloudAuth.savePush(d,{force:true});
});
console.log('PUT',JSON.stringify(put));

// 自愈：清本机重开
await pA.evaluate(()=>{localStorage.removeItem('ls_save_v1');localStorage.removeItem('ls_cred');});
await pA.reload({waitUntil:'domcontentloaded'}); await pA.waitForTimeout(3600);
console.log('HEALED',JSON.stringify(await pA.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');
  return {bag:s.bag,toilet:s.toilet,v:s.v,healed:s.healed,items:s.items,
    towerCleared:Object.keys(s.towerCleared||{}),res:s.res,rev:s.rev};
})));

// 透传：正常推一次后云端应保留 foo
await pA.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1'));return window.CloudAuth.savePush(s,{force:true});});
await pA.waitForTimeout(600);
console.log('CLOUD',JSON.stringify(await pA.evaluate(async()=>{
  const s=await window.CloudAuth.savePull(); return {foo:s&&s.foo,rev:s&&s.rev,_dev:!!(s&&s._dev)};
})));

// CAS
console.log('CAS',JSON.stringify(await pA.evaluate(async()=>{
  const cur=await window.CloudAuth.savePull(); const d=JSON.parse(localStorage.getItem('ls_save_v1'));
  const bad=await window.CloudAuth.savePush(d,{baseRev:cur.rev-3});
  const good=await window.CloudAuth.savePush(d,{baseRev:cur.rev});
  return {badCode:bad&&bad.code,goodOk:good&&good.ok};
})));

// 双设备：B 打开应弹「另一台设备」确认
const ctxB=await b.newContext({viewport:{width:800,height:1200}});
const pB=await ctxB.newPage(); let dlgTxt='';
pB.on('dialog',async d=>{ dlgTxt=d.message(); await d.accept(); });
await pB.goto(URL,{waitUntil:'domcontentloaded'}); await pB.waitForTimeout(2500);
await pB.evaluate(async()=>{await window.CloudAuth.login('lsmtest9','pass1234')});
await pB.waitForTimeout(3000);
console.log('DEVICE_PROMPT',JSON.stringify({dlg:dlgTxt.slice(0,40),devA:await pA.evaluate(()=>window.CloudAuth.deviceId()),devB:await pB.evaluate(()=>window.CloudAuth.deviceId()),
  bSave:await pB.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return {bag:s.bag,_dev:s._dev};})}));
console.log('ERRS',errsA.slice(0,2).join('|'));
await b.close();})();
