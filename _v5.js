const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  const u = '豆豆' + (Date.now() % 10000);
  const r = await pg.evaluate(async (u) => {
    const out = {};
    out.reg = await CloudAuth.register(u, '123456');
    out.login = await CloudAuth.login(u, '123456');
    out.me = localStorage.getItem('ls_me');
    out.self = await CloudAuth.chatSelf();
    out.send = await CloudAuth.chatSend('登录后发的一条');
    out.list = (await CloudAuth.chatList(3)).map(m => m.name + ':' + m.body);
    out.user = u;
    return out;
  }, u);
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})();
