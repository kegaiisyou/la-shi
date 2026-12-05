const { chromium } = require('playwright');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 async function mk(u,tag){
   const c=await b.newContext({viewport:{width:400,height:860}}), p=await c.newPage();
   p.on('pageerror',e=>console.log(tag+'PE:',e.message.slice(0,90)));
   await p.goto(URL,{waitUntil:'load'}); await p.waitForTimeout(2200);
   await p.evaluate(async(u)=>{ await CloudAuth.login(u,'123456'); await CloudAuth.ensureAuth?.(); }, u);
   await p.waitForTimeout(1200);
   const me=await p.evaluate(()=>CloudAuth.me());
   console.log(tag,'me=',JSON.stringify(me));
   return {p,me};
 }
 const A=await mk('cooptest1','A'), B=await mk('cooptest2','B');
 await A.p.evaluate(async()=>{ await CloudAuth.profilePush({name:'cooptest1',skin:'lava',lv:5,atk:300,hp:2500,def:120,best:90000,tower:8}); });
 console.log('B sees A profile:', JSON.stringify(await B.p.evaluate(u=>CloudAuth.profileGet(u), A.me.uid)));
 // A 建房
 const room=await A.p.evaluate(async()=>{
   const self=await CloudAuth.roomSelf();
   const r=await CloudAuth.roomCreate('tower',3,{uid:self.uid,name:self.name,skin:'lava',lv:5,atk:300,hp:2500,def:120,crit:8,spd:0,ready:false});
   window.__room=r; return r;
 });
 console.log('ROOM:', JSON.stringify(room));
 // B 加入
 console.log('B join:', JSON.stringify(await B.p.evaluate(async(code)=>{
   const self=await CloudAuth.roomSelf(); const r=await CloudAuth.roomGet(code);
   if(!r) return {err:'no room'};
   const mem=(r.members||[]).filter(m=>m.uid!==self.uid); mem.push({uid:self.uid,name:self.name,skin:'classic',lv:3,atk:120,hp:900,def:40,crit:5,spd:0,ready:true});
   await CloudAuth.roomUpdate(r.id,{members:mem}); return {ok:true,n:mem.length};
 }, room.code)));
 // 队伍频道聊天（A 发，B 读）
 const rk='dm:coop:'+room.code;
 console.log('A send room:', JSON.stringify(await A.p.evaluate(([k,t])=>CloudAuth.chatSend(t,k),[rk,'队内你好'+Date.now()%1000])));
 console.log('B list room:', JSON.stringify(await B.p.evaluate(k=>CloudAuth.chatList(10,k), rk)));
 console.log('B list world(should not include):', JSON.stringify(await B.p.evaluate(()=>CloudAuth.chatList(10,'world'))));
 // 私聊邀请
 console.log('A dm invite:', JSON.stringify(await A.p.evaluate(([k,t])=>CloudAuth.chatSend(t,k),['dm:'+[A.me.uid,B.me.uid].sort().join('|'),'邀请你组队，房间码 '+room.code])));
 console.log('B dm:', JSON.stringify(await B.p.evaluate(([k])=>CloudAuth.chatList(10,k),['dm:'+[A.me.uid,B.me.uid].sort().join('|')])));
 await b.close();
})();
