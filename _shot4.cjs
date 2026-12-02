const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:1160,height:900},deviceScaleFactor:2});
await p.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/_burst_plan.html');
await p.waitForTimeout(400);
await p.screenshot({path:'burst_plan.png',fullPage:true});
await b.close();
})();
