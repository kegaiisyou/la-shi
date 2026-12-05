const { chromium } = require('playwright');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 async function mk(u){
   const c=await b.newContext({viewport:{width:400,height:860}}), p=await c.newPage();
   p.on('pageerror',e=>console.log(u,'PE:',e.message.slice(0,90)));
   await p.goto(URL,{waitUntil:'load'}); await p.waitForTimeout(2200);
   await p.evaluate(async(u)=>{ await CloudAuth.login(u,'123456'); }, u);
   await p.waitForTimeout(1500);
   return p;
 }
 const A=await mk('cooptest1'), B=await mk('cooptest2');
 // A 建房（UI）
 await A.click('#helper'); await A.waitForTimeout(300);
 await A.click('[data-panel="coop"]'); await A.waitForTimeout(800);
 await A.click('#coopNew'); await A.waitForTimeout(1800);
 const code=await A.evaluate(()=>{ const m=/([A-Z0-9]{5})/.exec(document.getElementById('coopBody').innerText); return m&&m[1]; });
 console.log('CODE:', code);
 await A.screenshot({path:'_s193_room.png'});
 // B 世界频道发言
 await B.evaluate(()=>document.querySelector('#chatPeek').click()); await B.waitForTimeout(1200);
 await B.fill('#chatInput','我是B，在线'); await B.click('#chatBtn'); await B.waitForTimeout(1500);
 console.log('B world sent:', await B.evaluate(()=>document.querySelector('#chatList')?.innerText.replace(/\n/g,' | ').slice(0,100)));
 // A 打开聊天，点 B 名字
 await A.mouse.click(6,6); await A.waitForTimeout(400);
 await A.evaluate(()=>document.querySelector('#chatPeek').click()); await A.waitForTimeout(1500);
 const names=await A.evaluate(()=>[...document.querySelectorAll('.cnm-btn')].map(x=>x.textContent));
 console.log('A sees names:', names);
 await A.evaluate(()=>{ const el=[...document.querySelectorAll('.cnm-btn')].find(x=>x.textContent.includes('cooptest2')); if(el) el.click(); });
 await A.waitForTimeout(1200);
 console.log('CARD:', await A.evaluate(()=>document.getElementById('pcBody')?.innerText.replace(/\n/g,' | ')));
 await A.screenshot({path:'_s193_card_real.png'});
 await A.click('#pcInvite'); await A.waitForTimeout(1500);
 console.log('INVITE toast:', await A.evaluate(()=>document.getElementById('toast')?.textContent));
 // B 看私聊
 await B.evaluate(()=>{ const t=[...document.querySelectorAll('#chatTabs [data-ctab]')].find(x=>x.getAttribute('data-ctab')==='dm'); t&&t.click(); });
 await B.waitForTimeout(1500);
 console.log('B dm list:', await B.evaluate(()=>document.getElementById('chatList')?.innerText.replace(/\n/g,' | ').slice(0,160)));
 await B.screenshot({path:'_s193_dmlist.png'});
 // B 点进与 A 的私聊
 await B.evaluate(()=>{ const el=document.querySelector('.dmi, .dm-item, [data-peer]'); if(el) el.click(); });
 await B.waitForTimeout(1500);
 console.log('B peer msgs:', await B.evaluate(()=>document.getElementById('chatList')?.innerText.replace(/\n/g,' | ').slice(0,200)));
 const hasJoin=await B.evaluate(()=>!!document.querySelector('[data-joinroom]'));
 console.log('JOIN BTN:', hasJoin);
 await B.screenshot({path:'_s193_dm.png'});
 if(hasJoin){
   await B.click('[data-joinroom]'); await B.waitForTimeout(2500);
   console.log('B after join:', await B.evaluate(()=>document.getElementById('coopBody')?.innerText.replace(/\n/g,' | ').slice(0,140)));
   await B.screenshot({path:'_s193_joined.png'});
 }
 await b.close();
})();
