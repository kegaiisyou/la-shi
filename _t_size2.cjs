const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 // 造一个“老玩家”存档：大量地图进度、材料、装备、便灵
 await p.evaluate(()=>{
   const maps=['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10','tower'];
   const o={
     v:4, rev:1234, updatedAt:Date.now(), bag:123456789, toilet:3, vesselLevel:10,
     autoOn:true, lastAutoAt:Date.now(), autoOfflineMs:3600000, holdSince:0,
     jobs:Array.from({length:3},(_,i)=>({r:100+i,n:3,d:60000,t:Date.now()})),
     items:{tiny:10**9,compress:10**9,tissue:10**8,stone:10**8,coin:10**9,shard:10**7,core:10**5},
     equipped:{weapon:'compress_sword_lv5',armor:'tissue_robe_lv5',boots:'compress_boots_lv5',acc:'tower_badge'},
     equipLv:{compress_sword_lv5:5,tissue_robe_lv5:5,compress_boots_lv5:5,tower_badge:5},
     spiritLv:Object.fromEntries(['classic','lava','shades'].map(k=>[k,30])),
     constel:Object.fromEntries(['classic','lava','shades'].map(k=>[k,[1,2,3,4,5,6]])),
     unlockV2:true,tutDone:1,tutStep:8,rawPoop:123456789,tech:{t1:1,t2:1,t3:1,t4:1,t5:1,t6:1,qslot2:1,qslot3:1,off2:1,off3:1},
     daily:{day:'2026-12-05',done:{a:1,b:1,c:1}},
     brilliant:9999,acquired:['classic','lava','shades','gold','galaxy'],quests:{q1:1,q2:1,q3:1,q4:1,q5:1,q6:1},
     towerClimb:true,towerBest:120,towerStars:{1:3,2:3,3:3,4:2},towerCleared:{1:1,2:1},towerFight:null,
     explore:{pro:Object.fromEntries(maps.map(m=>[m,100])),kills:Object.fromEntries(maps.map(m=>[m,9999])),
       boss:Object.fromEntries(maps.map(m=>[m,1])),gather:Object.fromEntries(maps.map(m=>[m,5])),
       events:Object.fromEntries(maps.map(m=>[m,{a:1,b:1,c:1,d:1}])),region:'s5',queue:['s1','s2','s3']},
     npc:{shop:{a:1,b:1,c:1},tasks:{t1:1,t2:1}},
     wish:{pity:40,total:300},
     res:{earned:10**10,spent:9.9*10**9,itemEarned:{tiny:10**9,compress:10**8,tissue:10**7},itemSpent:{tiny:9*10**8,compress:9*10**7,tissue:9*10**6}}
   };
   localStorage.setItem('ls_save_v1', JSON.stringify(o));
   window.__o=o;
 });
 await p.reload({waitUntil:'load'}); await p.waitForTimeout(1500);
 console.log(await p.evaluate(()=>{
   const raw=localStorage.getItem('ls_save_v1'); const o=JSON.parse(raw);
   const parts=Object.keys(o).map(k=>({k,len:JSON.stringify(o[k]).length})).sort((a,b)=>b.len-a.len);
   return {bytes:raw.length, keys:Object.keys(o).length, top:parts.slice(0,10)};
 }));
 await b.close();
})();
