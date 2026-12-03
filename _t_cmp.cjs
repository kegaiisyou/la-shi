const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:760,height:1000},deviceScaleFactor:2});
await p.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/cloud_compare.html');
await p.waitForTimeout(400);
await p.screenshot({path:'cloud_compare.png',fullPage:true});
await b.close();})();
