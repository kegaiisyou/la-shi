const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.95.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctxA=await b.newContext({viewport:{width:800,height:1200}});
const pA=await ctxA.newPage(); const errsA=[]; pA.on('pageerror',e=>errsA.push(e.message));
await pA.goto(URL,{waitUntil:'domcontentloaded'}); await pA.waitForTimeout(2200);
let r=await pA.evaluate(async()=>{
  const U='lsmtest9',P='pass1234';let o={};
  try{ await window.CloudAuth.register(U,P,U); }catch(e){}
  try{ o.lg=!!(await window.CloudAuth.login(U,P)); }catch(e){ o.err=String(e); }
  o.me=window.CloudAuth.me&&window.CloudAuth.me();
  return o;
});
console.log('LOGIN',JSON.stringify(r));
await pA.waitForTimeout(1500);

// 1) 灌一个残缺 + 带未知字段的云端档
const put=await pA.evaluate(async()=>{
  const d={v:3,bag:500,toilet:99,items:{'bad key':2,compressed:5},tech:{vessel_1:true},
    towerCleared:{'99':true,'0':true},foo:'keepme',
    res:{earned:100,spent:300},autoOn:true,lastAutoAt:Date.now()};
  const res=await window.CloudAuth.savePush(d,{force:true});
  return res;
});
console.log('PUT_BAD',JSON.stringify(put));

// 2) 清本机档，重开 → 应自动 pull + 自愈
await pA.evaluate(()=>{ localStorage.removeItem('ls_save_v1'); localStorage.removeItem('ls_cred'); });
await pA.reload({waitUntil:'domcontentloaded'}); await pA.waitForTimeout(3600);
const healed=await pA.evaluate(()=>{
  const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');
  return {bag:s.bag,toilet:s.toilet,rawPoop:s.rawPoop,res:s.res,items:s.items,
    towerCleared:Object.keys(s.towerCleared||{}),healed:s.healed,rev:s.rev,v:s.v};
});
console.log('HEALED',JSON.stringify(healed));

// 3) 推一次，验证未知字段 foo 是否被透传回云端
await pA.evaluate(()=>window.CloudAuth.savePush(
  JSON.parse(localStorage.getItem('ls_save_v1')),{force:true}));
await pA.waitForTimeout(800);
const cloud=await pA.evaluate(async()=>{
  const s=await window.CloudAuth.savePull();
  return {foo:s&&s.foo, rev:s&&s.rev, toilet:s&&s.toilet, healed:s&&s.healed};
});
console.log('CLOUD_AFTER',JSON.stringify(cloud));

// 4) CAS：用过期 baseRev 推，应 conflict
const cas=await pA.evaluate(async()=>{
  const cur=await window.CloudAuth.savePull();
  const d=JSON.parse(localStorage.getItem('ls_save_v1'));
  const bad=await window.CloudAuth.savePush(d,{baseRev:(cur.rev-3)});
  const good=await window.CloudAuth.savePush(d,{baseRev:cur.rev});
  return {bad, goodCode:good&&good.code, goodOk:good&&good.ok};
});
console.log('CAS',JSON.stringify(cas));

// 5) 设备锁：另一台设备登录同一账号 → 应 locked
const ctxB=await b.newContext({viewport:{width:800,height:1200}});
const pB=await ctxB.newPage();
await pB.goto(URL,{waitUntil:'domcontentloaded'}); await pB.waitForTimeout(2200);
await pB.evaluate(async()=>{ try{await window.CloudAuth.login('lsmtest9','pass1234');}catch(e){} });
await pB.waitForTimeout(800);
const lockA=await pA.evaluate(async()=>await window.CloudAuth.lockClaim());
const lockB=await pB.evaluate(async()=>await window.CloudAuth.lockClaim());
const lockB2=await pB.evaluate(async()=>await window.CloudAuth.lockClaim(true));
console.log('LOCK',JSON.stringify({lockA,lockB,lockB2}));
console.log('ERRS',errsA.slice(0,2).join('|'));
await b.close();})();
