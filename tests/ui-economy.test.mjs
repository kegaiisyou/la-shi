import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('科技面板开局常驻，不等首次倒夜壶', () => {
  assert.match(code, /function techSystemVisible\(\)\s*\{\s*return true;/);
});

test('套装属性挂在装备详情上，不再有底部套装大卡', () => {
  assert.doesNotMatch(html, /class="eq-set"/);
  assert.match(code, /function equipSetDesc\(/);
  assert.match(code, /class="ei-set"/);
  assert.match(code, /class="bag-set"/);
});

test('登录奖励只有 50 便便币与门票，不送经典味便便', () => {
  const line = code.split('\n').find((x) => x.includes("id:'n_login'"));
  assert.ok(line, 'n_login missing');
  assert.match(line, /raw:50/);
  assert.match(line, /towerkey:1/);
  assert.doesNotMatch(line, /fp_classic|经典味便便/);
  assert.match(line, /50 便便币/);
});

test('背包不重复显示便便币与便便', () => {
  assert.match(code, /BAG_ITEMS\.filter\(function \(d\) \{ return d\.id !== 'poop'; \}\)/);
});

test('重置后存在旧云档/旧云榜回灌护栏', () => {
  assert.match(code, /RESET_GUARD_KEY/);
  assert.match(code, /RESET_CLOUD_GUARD_KEY/);
  assert.match(code, /var blank = buildSaveObj\(\);[\s\S]*?savePush\(blank, \{ force: true, replace: true \}\)/);
  assert.match(code, /resetAt/);
});

test('行动队列只保留右下悬浮窗，不再内联到制作/探索/研究面板', () => {
  assert.doesNotMatch(code, /craftQueueHtml\(/);
  assert.doesNotMatch(code, /class="rs-queue"/);
  assert.match(html, /\.qd-row \.cq-sub \{[^}]*font-size: 9px;/);
});

test('排队与队列满都有明确提示，不会点了没反应', () => {
  assert.match(code, /排队已满 · 等前面的做完再来/);
  assert.match(code, /已排队 · .{0,30}第 ' \+ queuePos\(\) \+ ' 位/);
  assert.match(code, /这项研究已在排队 · 不用重复点/);
});

test('重置账号清空全部进度并清云端，不只清便便', () => {
  assert.match(code, /bag = 0; toiletReset\(\); lv = 1; best = 0; vesselLevel = 0; bagItems = \{\}; equipped = \{\}/);
  assert.match(code, /tech = \{\}; recipeFlags = \{\}; techActive = 'squeeze';/);
  assert.match(code, /craftJobs = \[\]; actionQueue = \[\]; exploreQueue = \[\];/);
  assert.match(code, /exploreData = \{ region:'', progress:\{\}, kills:\{\}, boss:\{\}, gather:\{\}, enteredAt:0, events:\{\},\s*autoOn:false/);
  assert.match(code, /spiritLvMap = \{\}; constelMap = \{\}; equipLv = \{\};/);
  assert.match(code, /'ls_skin_on'/);
  assert.match(code, /resetCloudProgress\(/);
  assert.match(code, /replace: true/);
  assert.match(html, /将清空：便便\/容器、背包与装备、科技研究与配方材料/);
});

test('云端整档写入支持 replace，重置不会被旧字段回填', () => {
  const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');
  assert.match(cloud, /if \(rd && !opt\.replace\) for \(var k2 in rd\)/);
  assert.match(code, /重置后首次启动：再删一次旧云行/);
});

test('云存档按更新时间选较新一方，本机新则覆盖、云端新则载入', () => {
  assert.match(code, /var SAVE_TIME_TOLERANCE = 2000;/);
  assert.match(code, /function chooseNewerSave\(local, remote\)/);
  assert.match(code, /bootSaveAt = numOf\(o\.updatedAt\)/);
  assert.match(code, /var localTime = \{ rev: numOf\(lr && lr\.rev\), updatedAt: bootSaveAt/);
  assert.match(code, /choice === 'local'/);
  assert.match(code, /choice === 'remote'/);
  assert.match(code, /本机存档较新 · 已同步到云端/);
  assert.match(code, /已同步较新的云端存档/);
});

test('推送冲突也按时间裁决，云端写入时间更新时返回冲突', () => {
  const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');
  assert.match(cloud, /var timeAhead = !!rd && rTime > dTime \+ 2000;/);
  assert.match(cloud, /timeAhead\) && !opt\.force/);
  assert.match(code, /var choice = chooseNewerSave\(now, remote\);/);
});

test('云端榜同步失败会自动重绑设备并重试', () => {
  const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');
  assert.match(cloud, /function setBest\(username, value\)/);
  assert.match(cloud, /var cred = savedCred && savedCred\(\);/);
  assert.match(cloud, /return claimDevice\(u, cred\.p\).*then\(function \(bound\)/s);
});

test('重置期间不拿旧云榜写 0，云端榜更高时先补回本机', () => {
  assert.match(code, /RESET_GUARD_KEY\) \|\| localStorage\.getItem\(RESET_CLOUD_GUARD_KEY\)/);
  assert.match(code, /if \(cloudBest > bag\) \{/);
  assert.match(code, /var add = cloudBest - bag;/);
});

test('聊天面板大厅改名为招募', () => {
  assert.match(html, /data-ctab="team">招募<\/button>/);
  assert.match(code, /chatTab === 'team' \? '招募' :/);
});

test('排行榜门槛改为 Lv.14，低等级不写榜不拉榜', () => {
  assert.match(code, /var RANK_UNLOCK_LV = 14;/);
  assert.match(code, /lv: RANK_UNLOCK_LV, name: '排行榜'/);
  assert.match(code, /need: function \(\) \{ return lv >= RANK_UNLOCK_LV; \}/);
  assert.match(code, /if \(lv < RANK_UNLOCK_LV\) \{ syncing = false; return; \}/);
  assert.match(code, /if \(lv < RANK_UNLOCK_LV\) \{ return Promise\.resolve\(\); \}/);
});

test('背包物品改为就地操作卡，不再跳详情页', () => {
  assert.match(code, /function bagPopHtml\(/);
  assert.match(code, /data-bagpop-sell=/);
  assert.match(code, /data-bagpop-equip=/);
  assert.match(code, /bagPopId = id;\s*bagPopQty = 1;\s*renderBagPanel\(\);/);
  assert.match(html, /\.bag-pop-mask/);
});

test('行动队列空闲时也显示悬浮窗', () => {
  assert.match(code, /function queueStatusText\(\) \{\s*var rows = queueRows\(\);\s*if \(!rows\.length\) return '空闲';/);
  assert.match(code, /class="qd-empty"[\s\S]*队列空闲/);
  assert.doesNotMatch(code, /if \(!rows\.length \|\| queueDockBlocked\(\)\)/);
});

test('组队收进探索小面板，不再单独占导航', () => {
  assert.match(code, /function coopWidgetHtml\(/);
  assert.match(code, /data-coop-toggle/);
  assert.doesNotMatch(code, /{ id: 'coop',/);
  assert.doesNotMatch(html, /id="panel-coop"/);
  assert.match(html, /\.coop-widget/);
});

test('主界面侧栏改为图标加标签，入口不再需要先点一次', () => {
  assert.match(code, /var RAIL_IDS = \['bag', 'equip', 'skin', 'tech', 'queue', 'task', 'craft', 'tower', 'wish', 'rank'\]/);
  assert.match(code, /var bare = false;/);
  assert.match(html, /\.menu-rail button \{[^}]*height: 44px; min-height: 44px;/s);
});

test('面板顶部导航改成单行横向滑动，调试项再多也不换行', () => {
  assert.doesNotMatch(html, /grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
  assert.match(html, /\.menu-rail \{[^}]*display: flex; flex-wrap: nowrap;/s);
  assert.match(html, /\.menu-rail \{[^}]*overflow: auto hidden;/s);
});

test('浮窗避开底栏，引导期间收起', () => {
  assert.match(html, /\.queue-dock \{[^}]*top: 50%;/s);
  assert.match(html, /body\.tut-on \.queue-dock \{[^}]*pointer-events: none;/s);
  assert.match(code, /function queueDockSetOpen\(/);
});

test('检查更新不被旧的数据库版本回退', () => {
  assert.match(code, /function verCmp\(a, b\)/);
  assert.match(code, /if \(latestVer && verCmp\(v\.v, latestVer\) <= 0\) return;/);
  assert.match(code, /fromJson\(\);\s*fromDb\(\);/);
});

test('七日签到：7 天奖励，第 3 天送墨镜屎', () => {
  assert.match(code, /var SIGNIN_DAYS = \[/);
  const block = code.split('var SIGNIN_DAYS = [')[1].split('];')[0];
  assert.equal((block.match(/\{ title:/g) || []).length, 7);
  const day3 = block.split('{ title:')[3];
  assert.match(day3, /skin:'shades'/);
  assert.match(code, /function claimSignin\(/);
  assert.match(code, /signin\.last !== todayKey\(\)/);
});

test('五级奖励不再送墨镜屎，改成币与材料', () => {
  const line = code.split('\n').find((x) => x.includes("id:'n_lv5'"));
  assert.ok(line, 'n_lv5 missing');
  assert.doesNotMatch(line, /skin:'shades'/);
  assert.match(line, /raw:500/);
});

test('新手/主线任务覆盖战斗、探索、制作、科技、数量与种类', () => {
  const targets = ['login', 'craft', 'tech', 'battle', 'lv', 'explore', 'types', 'sewer', 'bag', 'tower'];
  targets.forEach((t) => assert.match(code, new RegExp("target:'" + t + "'")));
  assert.match(code, /var lifeCraft = 0, lifeBattle = 0, lifeExploreKills = 0, lifeBossRepeat = 0, lifeAutoMs = 0;/);
});

test('签到与生涯计数进存档、进云合并、进重置', () => {
  assert.match(code, /sg: \{ last: signin\.last, days: signin\.days \}/);
  assert.match(code, /life: \{ craft: lifeCraft, battle: lifeBattle, exploreKills: lifeExploreKills, bossRepeat: lifeBossRepeat, autoMs: lifeAutoMs \}/);
  assert.match(code, /out\.sg = \(dr > dl\)/);
  assert.match(code, /signin = \{ last: '', days: 0 \};/);
});

test('任务入口有可领红点与页签提示，签到仍在签到页领取', () => {
  assert.match(code, /function taskDotOn\(\)/);
  assert.match(code, /function taskReadyCount\(\)/);
  assert.match(code, /class="tb-dot"/);
  assert.match(code, /task-tab-dot/);
  assert.match(code, /data-signin="1"/);
  assert.doesNotMatch(code, /data-goto-signin="1"/);
  assert.match(html, /\.signin-grid \{ display: grid/);
});

test('七日签到每天至少 1 颗璀璨，七天共 36 颗', () => {
  const block = code.split('var SIGNIN_DAYS = [')[1].split('];')[0];
  const nums = [...block.matchAll(/brilliant:\s*(\d+)/g)].map((m) => Number(m[1]));
  assert.equal(nums.length, 7, '每天都应有璀璨奖励');
  assert.ok(nums.every((n) => n >= 1), '不能有低于 1 颗的日子');
  assert.equal(nums.reduce((a, b) => a + b, 0), 36);
});

test('新手任务璀璨合计 115 颗，七天签到加新手约 30 抽', () => {
  const lines = code.split('\n').filter((x) => /id:'n_/.test(x) && /brilliant:/.test(x));
  const nums = lines.map((x) => Number((x.match(/brilliant:\s*(\d+)/) || [0, 0])[1]));
  assert.equal(nums.length, 12);
  assert.equal(nums.reduce((a, b) => a + b, 0), 115);
  assert.equal((36 + 115) / 5, 30.2);
});

test('装备槽点开就地换装，不再跳整页列表', () => {
  assert.match(code, /equipPopSlot = sl\.getAttribute\('data-slot'\)/);
  assert.match(code, /function equipPopHtml\(/);
  assert.match(code, /data-eqp-remove/);
  assert.match(code, /data-eqp="' \+ it\.id/);
  assert.match(html, /\.equip-pop-mask/);
  assert.match(html, /\.ep-tile/);
});

test('成长装备箱按当前进度挑未拥有装备，签到第 4 / 6 天发放', () => {
  assert.match(code, /id: 'gearbox'/);
  assert.match(code, /use: 'gearbox'/);
  assert.match(code, /Math\.max\(120, Math\.min\(1000, Math\.round\(bag \* 0\.5\)\)\)/);
  assert.match(code, /!it\.craftOnly && \(it\.need \|\| 0\) <= cap && !owned\[it\.id\]/);
  const block = code.split('var SIGNIN_DAYS = [')[1].split('];')[0];
  assert.equal((block.match(/gearbox:1/g) || []).length, 2);
  assert.doesNotMatch(block, /glove:1|lid:1/);
});

test('新手套装配额不含武器，武器由引导与签到补齐', () => {
  assert.match(code, /var STARTER_SET = \['n_armor', 'n_head', 'n_shoes', 'n_amulet'\]/);
  assert.match(code, /var STARTER_WEAPON = 'n_weapon'/);
  assert.match(code, /function grantStarterSet\(quiet, autoEquip\)/);
  assert.match(code, /function grantStarterWeapon\(quiet, autoEquip\)/);
  assert.match(code, /if \(SIGNIN_DAYS\[i\]\.reward\.starter\) \{ grantStarterSet\(false\); grantStarterWeapon\(false\); \}/);
  const block = code.split("var EQUIP_SETS = [")[1].split('];')[0];
  assert.match(block, /id: 'starter', name: '新手套'/);
});

test('引导里有领武器步骤，跳过引导也补发武器', () => {
  assert.match(code, /id: 'weapon', title: '领第一件装备：实习便勺'/);
  assert.match(code, /data-gd-gift/);
  assert.match(code, /grantStarterWeapon\(false, true\)/);
  assert.match(code, /if \(bagCount\(STARTER_WEAPON\) <= 0\) addItem\(STARTER_WEAPON, 1\);/);
});

test('签到第 1 天送整套新手装备，且不会重复发', () => {
  const d1 = code.split('\n').find((x) => x.includes("title:'新手套装'"));
  assert.ok(d1, 'D1 missing');
  assert.match(d1, /starter:true/);
  assert.match(code, /if \(SIGNIN_DAYS\[i\]\.reward\.starter\) \{ grantStarterSet\(false\); grantStarterWeapon\(false\); \}/);
  assert.match(code, /if \(bagCount\(id\) <= 0\) \{ addItem\(id, 1\); got\+\+; \}/);
});

test('结伴符必出便灵且优先未拥有，面板有使用入口', () => {
  assert.match(code, /opts\.forceSpirit \|\| Math\.random\(\) \* 100/);
  assert.match(code, /var fresh = pool\.filter/);
  assert.match(code, /wishRollOne\(true, \{ forceSpirit: true, preferNew: true \}\)/);
  assert.match(code, /data-wishcoin-use/);
});

test('炼金：Lv.16 解锁，炼的是风味便便材料而不是便灵', () => {
  assert.match(code, /var ALCH_LV = 16;/);
  assert.match(code, /function alchOpen\(\) \{ return lv >= ALCH_LV; \}/);
  assert.match(code, /cats\.push\(\['alch','炼金'\]\)/);
  const block = code.split('/* ---- 炼金')[1].split('  ];')[0];
  const recipes = block.match(/alch: true/g) || [];
  assert.ok(recipes.length >= 8, '炼金配方应有 8 条以上');
  assert.match(block, /outItem: 'fp_candy'/);
  assert.match(block, /outItem: 'fp_void'/);
  assert.doesNotMatch(block, /skin: '/);
  assert.match(code, /炼的是便灵产出的「风味便便」/);
});

test('角色与便灵等级上限统一到 90，且便灵受角色等级限制', () => {
  assert.match(code, /var PLAYER_MAX_LV = 90;/);
  assert.match(code, /while \(l < PLAYER_MAX_LV && n >= need\(l\)\)/);
  assert.match(code, /var SPIRIT_MAX = 90;/);
  assert.match(code, /function spiritCap\(\) \{ return Math\.min\(SPIRIT_MAX, Math\.max\(1, lv\)\); \}/);
  assert.match(code, /便灵等级不能超过角色等级/);
});

test('新增六只特色便灵：图鉴、技能、后勤、素材别名都齐', () => {
  ['popcorn','bubble','clock','magnet','mirror','orb'].forEach(function (id) {
    assert.match(code, new RegExp("id:'" + id + "'"));
    assert.match(code, new RegExp(id + ":\\s*\\{ n:"));
  });
  assert.match(code, /popcorn:'burst', bubble:'balance', clock:'idle', magnet:'harvest', mirror:'lucky', orb:'auto'/);
  assert.match(code, /mirror:\s*\x7b n: '镜面反射', t: 'thorns'/);
  assert.match(code, /var FLAVOR_ALIAS = \x7b popcorn:'fp_super'/);
});

test('管理员调试台可以一键开全图鉴、全装备和满级', () => {
  assert.match(code, /case 'allSpirit':/);
  assert.match(code, /SKINS\.forEach\(function \(s\) \{ skinGranted\[s\.id\] = true; spiritLvMap\[s\.id\] = SPIRIT_MAX; constelMap\[s\.id\] = CONSTEL_MAX; \}\)/);
  assert.match(code, /case 'allEquip':/);
  assert.match(code, /case 'maxLevel':/);
  assert.match(code, /全图鉴 · 便灵 Lv\./);
});

test('任务中心支持一键领取，并同步顶部任务徽标', () => {
  assert.match(code, /function taskReadyCount\(\)/);
  assert.match(code, /function claimAllTasks\(cat\)/);
  assert.match(code, /data-claim-all=/);
  assert.match(code, /function updateRailTaskCount\(\)/);
  assert.match(code, /updateRailTaskCount\(\)/);
});

test('套装卡同时展示 2 件与 4 件效果', () => {
  assert.match(code, /function equipTierShort\(setId, t\)/);
  assert.match(code, /onSet\.tiers\.map/);
  assert.match(code, /eqi-tier/);
  assert.match(code, /攻\+15% 暴\+8%/);
});

test('制作台显示批量数量并在全部前二次确认', () => {
  assert.match(code, /var allLabel = '全部'/);
  assert.match(code, /data-n="all"/);
  assert.match(code, /window\.confirm\(/);
});

test('便灵图鉴有全部/已获得筛选', () => {
  assert.match(code, /var spiritFilter = 'all'/);
  assert.match(code, /data-spirit-filter="all"/);
  assert.match(code, /data-spirit-filter="owned"/);
});

test('面板返回支持浏览器返回键与下滑收起', () => {
  assert.match(code, /history\.pushState\(\{ lsMenu: 1 \}/);
  assert.match(code, /addEventListener\('popstate'/);
  assert.match(code, /closeMenuInternal\(true\)/);
  assert.match(code, /bindMenuSwipe/);
});

test('每日全勤奖励不再用大星撑高卡片', () => {
  assert.match(code, /<b>全勤奖励<\/b>/);
  assert.match(code, /每日全勤 · 额外 1 颗璀璨便便/);
  assert.doesNotMatch(code, /额外 ' \+ ICONS\.star \+ ' 1 璀璨便便/);
});

test('每日任务奖励图标被约束在行内尺寸', () => {
  assert.match(html, /\.task-head \.task-meta \{ display: flex/);
  assert.match(html, /\.task-meta \.fp-ico \{ width: 13px; height: 13px; flex: 0 0 13px; \}/);
});

test('顶部导航左右两侧都有可滑动提示', () => {
  assert.match(html, /id="railEdgeL"/);
  assert.match(html, /id="railEdge"/);
  assert.match(code, /railEdgeL/);
  assert.match(code, /rail\.scrollLeft > 12/);
});

test('首页保留常驻按住提示，研究效率不显示负零', () => {
  assert.match(html, /class="poop-hint" id="poopHint">按住 · 挤便便/);
  assert.match(code, /rspdLv\(\) > 0 \? '−'/);
});

test('璀璨奖励统一使用自身 Logo，不再用星星代用', () => {
  assert.match(code, /assets\/art\/brilliant\.webp/, '应引用璀璨便便素材');
  assert.match(code, /function brilliantIcon/, '应有璀璨图标 helper');
  assert.doesNotMatch(code, /if \(r\.brilliant\) return ICONS\.star/, '任务奖励不应再用星星');
  assert.doesNotMatch(code, /parts\.push\(ICONS\.star \+ '×' \+ r\.brilliant\)/, '签到奖励不应再用星星');
  assert.match(code, /uiBadge\(brilliantIcon\(\), 'gold', 'task-badge'\)/, '全勤徽章应使用璀璨图标');
});

test('云存档空档不覆盖本机进度，教程完成状态保持', () => {
  assert.match(code, /function saveHasProgress/);
  assert.match(code, /saveHasProgress\(lr\) && !saveHasProgress\(d\)/);
  assert.match(code, /local-protected/);
  assert.match(code, /bootMeUser/);
  assert.match(code, /if \(d\.tutDone\) markTutDone\(\)/);
  assert.match(code, /'tutDone','tutStep'/);
});

test('排行榜请求有超时重试，不会永远停在加载中', () => {
  assert.match(code, /排行榜加载超时/);
  assert.match(code, /data-rank-retry/);
  assert.match(code, /var slow = setTimeout/);
  assert.match(code, /6000/);
});

test('制作空态改用配方卷轴图标，不再用超大盒子图标', () => {
  assert.match(code, /recipe: ico/);
  assert.match(code, /ICONS\.recipe/);
  assert.match(html, /\.empty-state\.craft-empty \.recipe-em/);
  assert.match(html, /\.empty-state \.em svg/);
});

test('空档判定只看真实进度，不会被云端 rev 骗过', () => {
  const m = code.match(/function saveHasProgress\(o\) \{[\s\S]*?\n  \}/);
  assert.ok(m, 'saveHasProgress missing');
  const numOf = (v) => (typeof v === 'number' && isFinite(v)) ? v : (Number(v) || 0);
  const fn = new Function('numOf', 'return ' + m[0])(numOf);
  assert.equal(fn(null), false);
  assert.equal(fn({ v: 4, rev: 999, updatedAt: Date.now() }), false, '空档即使 rev 很高也算空');
  assert.equal(fn({ v: 4, bag: 50 }), true);
  assert.equal(fn({ v: 4, items: { shards: 1 } }), true);
  assert.equal(fn({ v: 4, tech: { compress1: true } }), true);
});

test('主动重置空档带 resetAt，跨设备可以识别并清旧档', () => {
  assert.match(code, /blank\.resetAt = resetMarkerAt \|\| Date\.now\(\)/);
  assert.match(code, /remoteResetAt > localResetAt \+ 2000/);
  assert.match(code, /return 'reset-pulled'/);
  assert.match(code, /clearTutDone\(\);\s*applyRemoteSave\(d, '账号已在另一台设备重置'\)/);
});

test('账号注册登录改为 RPC，且邮箱登录有独立入口', () => {
  const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');
  assert.match(cloud, /rpcCall\('ls_register'/);
  assert.match(cloud, /rpcCall\('ls_login'/);
  assert.match(cloud, /function emailLogin/);
  assert.match(cloud, /rpcCall\('ls_email_login'/);
  assert.match(cloud, /function bindEmail/);
});

test('安全迁移撤销 ls_users 直读并限制存档归属', () => {
  const sql = readFileSync(path.join(root, 'supabase/migrations/0002_lock_auth_email.sql'), 'utf8');
  assert.match(sql, /revoke all on table public\.ls_users from anon, authenticated/);
  assert.match(sql, /create policy ls_save_own/);
  assert.match(sql, /ls_owns_save\(uid\)/);
  assert.match(sql, /create or replace function public\.ls_register/);
});

test('账号设置提供邮箱绑定入口', () => {
  assert.match(html, /id="setEmail"/);
  assert.match(html, /id="setEmailBox"/);
  assert.match(code, /CloudAuth\.bindEmail\(email, pass\)/);
});

test('0002 迁移函数有完整 end 且可重复执行', () => {
  const sql = readFileSync('supabase/migrations/0002_lock_auth_email.sql', 'utf8');
  assert.match(sql, /'邮箱登录成功'[\s\S]*?end;\s*\$\$;/);
  assert.match(sql, /'登录成功'[\s\S]*?end;\s*\$\$;/);
  assert.match(sql, /drop policy if exists ls_profile_own_upd/);
  assert.match(sql, /nullif\(lower\(trim\(coalesce\(p_email, ''\)\)\), ''\)/);
});

test('挂机总循环新增字段进入存档与已知键', () => {
  assert.match(code, /craftPlan: \{ rid: craftPlan\.rid, left: craftPlan\.left, done: craftPlan\.done \}/);
  assert.match(code, /autoOn: !!exploreData\.autoOn, lastAt: clampInt\(numOf\(exploreData\.lastAt\)/);
  assert.match(code, /bossDaily: normalizeBossDaily\(exploreData\.bossDaily\)/);
  assert.match(code, /'food','consumables','autoPotion','craftPlan','eventLog','offlineReports'\]/);
});

test('挂机总循环新增字段有自愈兜底', () => {
  assert.match(code, /function normalizeBossDaily\(x\)/);
  assert.match(code, /function normalizeCraftPlan\(x\)/);
  assert.match(code, /function normalizeLife\(x\)/);
  assert.match(code, /d\.craftPlan = cp0; fixes\.push\('craftPlan'\)/);
  assert.match(code, /d\.explore\.bossDaily = normalizeBossDaily\(d\.explore\.bossDaily\)/);
});

test('挂机收益总览面板接线完整', () => {
  assert.match(code, /\{ id: 'idle',\s+icon: ICONS\.robot, label: '收益', title: '挂机收益总览', render: renderIdlePanel \}/);
  assert.match(html, /id="panel-idle"/);
  assert.match(html, /id="idleBody"/);
  assert.match(code, /function idleSummary\(\)/);
  assert.match(code, /var perMin = perTick \* 60000 \/ step;/);
  assert.match(code, /function renderIdlePanel\(\)/);
});

test('重置账号清空挂机总循环计划，面板随实时刷新更新', () => {
  assert.match(code, /craftJobs = \[\]; actionQueue = \[\]; exploreQueue = \[\]; craftPlan = freshCraftPlan\(\);/);
  assert.match(code, /lifeCraft = 0; lifeBattle = 0; lifeExploreKills = 0; lifeBossRepeat = 0; lifeAutoMs = 0;/);
  assert.match(code, /curPanel === 'idle'\) renderIdlePanel\(\)/);
});

test('探索离线补算与刷新续跑接线完整', () => {
  assert.match(code, /var EXPLORE_OFFLINE_MAX_EVENTS = 60;/);
  assert.match(code, /function exploreSettleOffline\(now, quiet\)/);
  assert.match(code, /function exploreResumeFromSave\(\)/);
  assert.match(code, /exploreData\.autoOn = true;/);
  assert.match(code, /exploreData\.autoOn = false;/);
  assert.match(code, /exploreSettleOffline\(Date\.now\(\), true\)/);
  assert.match(code, /exploreSettleOffline\(Date\.now\(\), false\)/);
  assert.match(code, /exploreResumeFromSave\(\)/);
});

test('Boss 重复挑战按区域每日三次，首杀与重复奖励分离', () => {
  assert.match(code, /var BOSS_REPEAT_DAILY = 3;/);
  assert.match(code, /function bossDailyLeft\(id\)/);
  assert.match(code, /function bossDailyUse\(id\)/);
  assert.match(code, /counts: \{\}/);
  assert.match(code, /function exploreBossWin\(regionId, repeat\)/);
  assert.match(code, /repeatBoss: isRepeatBoss/);
  assert.match(code, /exploreBossWin\(b\.region, !!b\.repeatBoss\)/);
  assert.match(code, /lifeBossRepeat = clampInt\(lifeBossRepeat \+ 1/);
  assert.match(code, /bossLeft: rg \? bossDailyLeft\(rg\.id\) : 0/);
});

test('自动制作计划有设置/取消/泵送并接入制作队列与收益面板', () => {
  assert.match(code, /var CRAFT_PLAN_MAX = 999;/);
  assert.match(code, /var CRAFT_PLAN_BATCH = 10;/);
  assert.match(code, /function setCraftPlan\(rid, n\)/);
  assert.match(code, /function cancelCraftPlan\(\)/);
  assert.match(code, /function pumpCraftPlan\(\)/);
  assert.match(code, /craftPlan\.left = clampInt\(craftPlan\.left - n, 0, CRAFT_PLAN_MAX\)/);
  assert.match(code, /actionQueue\.push\(\{ k: 'craft', rid: r\.id, n: n, dur: craftDur\(r, n\), plan: true \}\)/);
  assert.match(code, /craftJobs\.push\(\{ rid: a\.rid, n: a\.n, dur: a\.dur \|\| craftDur\(r, a\.n\), t0: Date\.now\(\), plan: !!a\.plan \}\)/);
  assert.match(code, /if \(j\.plan && craftPlan\.rid === j\.rid\) craftPlan\.done = clampInt\(craftPlan\.done \+ j\.n, 0, RES_MAX\)/);
  assert.match(code, /if \(!craftJobs\.length\) \{ pumpCraftPlan\(\); return; \}/);
  assert.match(code, /data-craft-plan/);
  assert.match(code, /data-plan-cancel/);
  assert.match(code, /craftPlanBatch/);
  assert.match(code, /var craftPlanUiBatch = CRAFT_PLAN_BATCH;/);
  assert.match(code, /e\.target\.id === 'craftPlanBatch'\) craftPlanUiBatch = clampInt\(numOf\(e\.target\.value\), 1, CRAFT_PLAN_MAX\)/);
  assert.match(code, /setCraftPlan\(planBtn\.getAttribute\('data-craft-plan'\), craftPlanUiBatch\)/);
  assert.match(code, /自动制作已接入/);
  assert.doesNotMatch(code, /批量制作待下一步/);
});

test('自动制作计划随存档保留，刷新与云档恢复后续跑', () => {
  assert.match(code, /craftPlan: \{ rid: craftPlan\.rid, left: craftPlan\.left, done: craftPlan\.done \}/);
  assert.match(code, /jobs: craftJobs\.map\(function \(j\) \{ return \{ r: j\.rid, n: j\.n, d: j\.dur, t: j\.t0, p: j\.plan \? 1 : 0 \}; \}\)/);
  assert.match(code, /plan: !!j\.p/);
  assert.match(code, /plan: a\.plan \? 1 : 0/);
  assert.match(code, /plan: !!a\.plan/);
  assert.match(code, /exploreResumeFromSave\(\);\s*pumpCraftPlan\(\);/);
});

test('组队挂机战斗有 tick、复活与全灭退出探索队列', () => {
  assert.match(code, /var COOP_FIGHT_TICK_INTERVAL = 3000;/);
  assert.match(code, /var COOP_REVIVE_SECONDS = 60;/);
  assert.match(code, /var coopTickTimer = null;/);
  assert.match(code, /function coopTickStart\(\)/);
  assert.match(code, /function coopTickStop\(\)/);
  assert.match(code, /function coopTick\(\)/);
  assert.match(code, /function coopCheckRevive\(\)/);
  assert.match(code, /function coopFighting\(\)/);
  assert.match(code, /maxHp: st\.hp, dead: false, reviveTime: 0/);
  assert.match(code, /mem\.hp = Math\.max\(0, numOf\(mem\.hp\) - 2\)/);
  assert.match(code, /mem\.reviveTime = now \+ COOP_REVIVE_SECONDS \* 1000/);
  assert.match(code, /var allDead = \(coopRoom\.members \|\| \[\]\)\.length > 0 && coopRoom\.members\.every\(function \(mem\) \{ return mem\.dead; \}\)/);
  assert.match(code, /coopRoom\.fightState = 'lose'/);
  assert.match(code, /coopRoom\.status = 'wait';   \/\* 退出探索队列，回到房间等待，队伍不解散 \*\//);
  assert.match(code, /coopTickStop\(\);  \/\/ 停止 tick，队伍保持不解散/);
  assert.match(code, /setInterval\(coopCheckRevive, 5000\)/);
});

test('组队战斗 tick 只在 lastTick 间隔后执行，且房主重连能同步状态', () => {
  assert.match(code, /if \(now - numOf\(coopRoom\.lastTick\) < COOP_FIGHT_TICK_INTERVAL\) return;/);
  assert.match(code, /function coopReconnect\(\)/);
  assert.match(code, /var mine = coopList\.filter\(function \(r\) \{ return r\.hostUid === coopUid && r\.status !== 'done'; \}\)\[0\]/);
  assert.match(code, /if \(mine\.status === 'fight'\) coopTickStart\(\);/);
  assert.match(code, /coopPollStop\(\); coopTickStop\(\); coopTimerStop\(\);/);
  assert.match(code, /renderCoop\(\); coopPollStart\(\); coopTickStart\(\);/);
});

test('组队成员卡片显示血条与复活倒计时', () => {
  assert.match(code, /var dead = m\.dead, reviveText = dead \? \('复活倒计时 ' \+ Math\.ceil\(\(m\.reviveTime - Date\.now\(\)\) \/ 1000\) \+ ' 秒'\)/);
  assert.match(code, /'<div class="cm-bar">' \+ coopBar\(m\.hp \/ m\.maxHp \* 100, 'linear-gradient\(90deg,#8FD08A,#2E9B55\)'\) \+ '<\/div>'/);
  assert.match(code, /\(dead \? ' dead' : ''\)/);
});

test('退出组队不再一律解散：队长移交、仅剩自己才解散，解散有独立入口', () => {
  assert.match(code, /\/\* 只退出自己：普通成员走了队伍继续；队长走了移交给下一位；只剩自己则解散 \*\//);
  assert.match(code, /function coopDisband\(\)/);
  assert.match(code, /if \(!mem\.length\) \{/);
  assert.match(code, /CloudAuth\.roomUpdate\(r\.id, \{ status: 'done', members: \[\], pending: \[\], state: null, fightState: null \}\)/);
  assert.match(code, /var patch = \{ members: mem, pending: pend, host_uid: next\.uid, host_name: next\.name \}/);
  assert.match(code, /toast\('已退出组队，队长已移交给 ' \+ next\.name\)/);
  assert.match(code, /askConfirm\('解散队伍'/);
  assert.match(code, /askConfirm\('退出队伍'/);
  assert.match(code, /askConfirm\('退出战斗'/);
  assert.doesNotMatch(code, /confirm\('退出会解散整支队伍/);
  assert.doesNotMatch(code, /confirm\('中途退出会解散整支队伍/);
  /* 满员判断在申请入口，不在退出流程里（残留判断会误阻止退出） */
  assert.match(code, /if \(\(r\.members \|\| \[\]\)\.length >= COOP_MAX\) \{ coopBusy = false; coopErr = '房间满了'/);
});
