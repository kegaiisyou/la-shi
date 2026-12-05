const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 async function mk(u){
   const c=await b.newContext({viewport:{width:400,height:860}}), p=await c.newPage();
   p.on('pageerror',e=>console.log(u,'PE:',e.message.slice(0,90)));
   await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.11.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
   await p.evaluate(async(u)=>{ await CloudAuth.login(u,'123456');  }, u);
   await p.waitForTimeout(1200);
   return p;
 }
 const A=await mk('cooptest1'), B=await mk('cooptest2');
 console.log('A me:',await A.evaluate(()=>JSON.stringify(CloudAuth.me())), 'B me:',await B.evaluate(()=>JSON.stringify(CloudAuth.me())));
 await A.evaluate(async()=>{ await CloudAuth.profilePush({name:'cooptest1',skin:'lava',lv:5,atk:300,hp:2500,def:120,best:90000,tower:8}); });
 await B.evaluate(async()=>{ await CloudAuth.profilePush({name:'cooptest2',skin:'classic',lv:3,atk:120,hp:900,def:40,best:12000,tower:4}); });
 // A 建房（UI）
 await A.click('#helper'); await A.waitForTimeout(300);
 await A.click('[data-panel="coop"]'); await A.waitForTimeout(700);
 await A.click('#coopNew'); await A.waitForTimeout(2000);
 const body=await A.evaluate(()=>document.getElementById('coopBody').innerText.replace(/\n/g,' | '));
 console.log('A room:', body.slice(0,120));
 const code=(/([A-Z0-9]{5})/.exec(body)||[])[1];
 await A.screenshot({path:'_s194_room.png'});
 // A 在聊天里点 B 名字 → 邀请
 await A.mouse.click(6,6); await A.waitForTimeout(400);
 await A.evaluate(()=>document.querySelector('#chatPeek').click()); await A.waitForTimeout(1500);
 await A.evaluate(()=>{ const el=[...document.querySelectorAll('.cnm-btn')].find(x=>x.textContent.includes('cooptest2')); if(el) el.click(); });
 await A.waitForTimeout(1200);
 console.log('CARD:', await A.evaluate(()=>document.getElementById('pcBody')?.innerText.replace(/\n/g,' | ')));
 await A.screenshot({path:'_s194_card.png'});
 await A.click('#pcInvite'); await A.waitForTimeout(1200);
 console.log('toast:', await A.evaluate(()=>document.getElementById('toast')?.textContent));
 // B 私聊 tab
 await B.evaluate(()=>document.querySelector('#chatPeek').click()); await B.waitForTimeout(1000);
 await B.evaluate(()=>{ const t=[...document.querySelectorAll('#chatTabs [data-ctab]')].find(x=>x.getAttribute('data-ctab')==='dm'); t&&t.click(); });
 await B.waitForTimeout(2500);
 console.log('B dm list:', await B.evaluate(()=>document.getElementById('chatList')?.innerText.replace(/\n/g,' | ').slice(0,120)));
 await B.screenshot({path:'_s194_dmlist.png'});
 await B.evaluate(()=>{ const el=document.querySelector('.dm-item'); if(el) el.click(); });
 await B.waitForTimeout(1800);
 console.log('B msgs:', await B.evaluate(()=>document.getElementById('chatList')?.innerText.replace(/\n/g,' | ').slice(0,140)));
 console.log('JOIN:', await B.evaluate(()=>!!document.querySelector('[data-joinroom]')));
 await B.screenshot({path:'_s194_dm.png'});
 if(true){
   await B.evaluate(()=>{const a=[...document.querySelectorAll('[data-joinroom]')]; a[a.length-1].click();}); await B.waitForTimeout(3000);
   console.log('after join:', await B.evaluate(()=>document.getElementById('coopBody')?.innerText.replace(/\n/g,' | ').slice(0,120)));
   await B.screenshot({path:'_s194_joined.png'});
 }
 await b.close();
})();
