(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* TapTap 小游戏容器右上角有固定胶囊按钮（关闭/菜单），给页面打标以便 CSS 留出安全区 */
  try {
    if ((typeof tap !== 'undefined' && tap && (typeof tap.login === 'function' || typeof tap.createRewardedVideoAd === 'function'))) {
      document.documentElement.classList.add('taptap-env');
    }
  } catch (e) {}

  /* 全站统一线条图标（同一套笔画/圆角/尺寸） */
  var ico = function (d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  };
  var ICONS = {
    bag:   ico('<path d="M6.5 9h11l-1 11H7.5l-1-11Z"/><path d="M9.2 9V7.2a2.8 2.8 0 0 1 5.6 0V9"/>'),
    equip: ico('<path d="M12 3.2l6.8 2.8v5.6c0 4.6-3.2 7.6-6.8 8.6-3.6-1-6.8-4-6.8-8.6V6L12 3.2Z"/>'),
    skin:  ico('<path d="M6.4 19.2V9.6c0-2.8 2.2-5 5-5h1.2c2.8 0 5 2.2 5 5v9.6l-2.4-1.6-2.4 1.6-2.4-1.6-2.4 1.6Z"/><circle cx="9.8" cy="10.2" r="1"/><circle cx="14.2" cy="10.2" r="1"/>'),
    tech:  ico('<circle cx="12" cy="12" r="3.1"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>'),
    task:  ico('<path d="M6.6 4.4h10.8v15.2H6.6z"/><path d="M9.4 8.4h5.2M9.4 12h5.2M9.4 15.6h3.2"/>'),
    craft: ico('<path d="M4 8.4l8-4 8 4v7.2l-8 4-8-4V8.4Z"/><path d="M4 8.4l8 4 8-4M12 12.4v7.2"/>'),
    recipe: ico('<path d="M7.4 5.2h9.2v13.6H7.4z"/><path d="M7.4 5.2c-1.4 0-2.2.8-2.2 2v9.6c0 1.2.8 2 2.2 2"/><path d="M16.6 5.2c1.4 0 2.2.8 2.2 2v9.6c0 1.2-.8 2-2.2 2"/><path d="M9.8 9.4h4.4M9.8 12.2h3.2"/><circle cx="16.4" cy="16.4" r="2.4"/><path d="M16.4 15.2v2.4M15.2 16.4h2.4"/>'),
    tower: ico('<path d="M4.4 6.6l5-2 5.2 2 5-2v12.8l-5 2-5.2-2-5 2V6.6Z"/><path d="M9.4 4.6v12.8M14.6 6.6v12.8"/>'),
    rank:  ico('<path d="M8.2 4h7.6v4.8a3.8 3.8 0 0 1-7.6 0V4Z"/><path d="M8.2 5H5.2v1.6a3 3 0 0 0 3 3M15.8 5h3v1.6a3 3 0 0 1-3 3"/><path d="M12 12.8v3.4M9.2 18.4h5.6"/>'),
    set:   ico('<circle cx="12" cy="12" r="3.4"/><path d="M12 3.4v2.6M12 18v2.6M3.4 12h2.6M18 12h2.6"/>'),
    dev:   ico('<path d="M4 20l6.6-6.6"/><circle cx="16" cy="8" r="3.4"/><path d="M13.6 10.4L9 15"/>'),
    menu:  ico('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    heart: ico('<path d="M12 20.2C12 20.2 4.2 15.4 4.2 10.2A3.9 3.9 0 0 1 12 8.6 3.9 3.9 0 0 1 19.8 10.2C19.8 15.4 12 20.2 12 20.2Z"/>'),
    friend: ico('<circle cx="9" cy="8.2" r="3"/><path d="M3.6 19c0-3 2.4-5 5.4-5s5.4 2 5.4 5"/><path d="M16 5.6a3 3 0 0 1 0 5.2M17 14.4c2.1.6 3.4 2.4 3.4 4.6"/>'),
    sound: ico('<path d="M4.6 9.4h2.8l3.6-3.4v11.2l-3.6-3.4H4.6z"/><path d="M15.4 8.6a4.6 4.6 0 0 1 0 6.8"/>'),
    heap:  ico('<circle cx="12" cy="16.2" r="4.3"/><circle cx="12" cy="11.4" r="3.2"/><circle cx="12" cy="7.6" r="2.2"/><path d="M12 3.4l1.6 2.4h-3.2l1.6-2.4Z"/>'),
    pot:   ico('<path d="M7.4 8.4h9.2l1.4 9.8a1.8 1.8 0 0 1-1.8 2.1H7.8a1.8 1.8 0 0 1-1.8-2.1L7.4 8.4Z"/><path d="M9.6 8.4c0-2 1.1-3.4 2.4-3.4s2.4 1.4 2.4 3.4"/><path d="M5.4 6.6c-1.7.3-2.6 1.4-2.6 2.9"/>'),
    mute:  ico('<path d="M4.6 9.4h2.8l3.6-3.4v11.2l-3.6-3.4H4.6z"/><path d="M15 9.4l4 5M19 9.4l-4 5"/>'),
    lock:  ico('<rect x="5.2" y="10.4" width="13.6" height="9.6" rx="2.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/><path d="M12 14v2.4"/>'),
    check: ico('<path d="M4.8 12.6l4.4 4.4L19.2 6.8"/>'),
    cloud: ico('<path d="M7.4 16.6a4 4 0 0 1-.6-8 5.2 5.2 0 0 1 10-1.2 3.6 3.6 0 0 1 .4 9.2H7.4Z"/><path d="M12 13.4v5.4M9.8 16.6l2.2 2.2 2.2-2.2"/>'),
    robot: ico('<rect x="4.6" y="8.4" width="14.8" height="10.4" rx="3.4"/><path d="M12 4.6v3.8M9 12.6v1.6M15 12.6v1.6"/><path d="M9 19v1.6M15 19v1.6"/>'),
    bug:   ico('<rect x="7.4" y="8.2" width="9.2" height="11.4" rx="4.4"/><path d="M7.6 11.4H4.4M7.6 15.4H4.4M16.4 11.4h3.2M16.4 15.4h3.2M9 8l-1.6-2.4M15 8l1.6-2.4"/>'),
    mail:  ico('<rect x="3.6" y="6.2" width="16.8" height="11.6" rx="2.2"/><path d="M4.6 7.4l7.4 5.4 7.4-5.4"/>'),
    rocket:ico('<path d="M12 3.6c3.2 1.6 4.4 5 3.6 8.4l-1.6 3.6h-4L8.4 12C7.6 8.6 8.8 5.2 12 3.6Z"/><path d="M9.4 16.2l-1.4 3.2 3-1M14.6 16.2l1.4 3.2-3-1"/><circle cx="12" cy="9.6" r="1.6"/>'),
    broom: ico('<path d="M17 4.6l-6.4 6.4"/><path d="M10.6 11l2.4 2.4-6 6-3.4 1 1-3.4 6-6Z"/>'),
    idea:  ico('<path d="M12 3.6a5.4 5.4 0 0 1 3 9.9v2.1H9v-2.1a5.4 5.4 0 0 1 3-9.9Z"/><path d="M9.6 18h4.8M10.4 20.4h3.2"/>'),
    star:  ico('<path d="M12 3.6l2.5 5.2 5.5.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.5-.8L12 3.6Z"/>'),
    map:   ico('<path d="M4.4 6.6l5-2 5.2 2 5-2v12.8l-5 2-5.2-2-5 2V6.6Z"/><path d="M9.4 4.6v12.8M14.6 6.6v12.8"/>'),
    coop:  ico('<circle cx="8.6" cy="8" r="3"/><circle cx="15.8" cy="9.4" r="2.6"/><path d="M3.6 18.4c0-3 2.4-5 5-5s5 2 5 5"/><path d="M13.4 14.6c2.4-.5 5 1 5 3.8"/>'),
    wish:  ico('<path d="M9 4.6h6l3.4 5-6.4 10-6.4-10 3.4-5Z"/><path d="M5.6 9.6h12.8M12 9.6v10"/>'),
    rb:    ico('<path d="M4.8 12a7.2 7.2 0 1 1 2.4 5.4"/><path d="M3.4 9.4l1.4 2.8 2.8-1.2"/><circle cx="12" cy="12" r="2.2"/>'),
    upd:   ico('<path d="M12 19V5.4"/><path d="M6.6 10.8L12 5.4l5.4 5.4"/>'),
    /* ---- 科技/道具统一图标：替换原 emoji，同一套笔画与圆角 ---- */
    bolt:  ico('<path d="M13.4 3.4L6 13.6h4.6L10 20.6 18 10.2h-4.6l.6-6.8Z"/>'),
    whirl: ico('<path d="M12 3.6c3.8 0 6.6 2.2 6.6 5.2s-3 4.6-6.6 4.6c-2.4 0-3.6.8-3.6 2 0 1.4 1.8 2.4 4 2.4"/>' +
               '<path d="M12 20.4c-3.8 0-6.6-2.2-6.6-5.2"/>'),
    plunger: ico('<path d="M8 11.6c0-2.4 1.8-4 4-4s4 1.6 4 4v1.2H8v-1.2Z"/><path d="M12 8.6V4.4"/>' +
               '<rect x="11.2" y="2.6" width="1.6" height="2.2" rx=".8"/>'),
    sun:   ico('<circle cx="12" cy="12" r="4.2"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>'),
    flask: ico('<path d="M9.6 3.8h4.8v4.4l4.2 9.4a2 2 0 0 1-1.8 2.8H7.2a2 2 0 0 1-1.8-2.8l4.2-9.4V3.8Z"/><path d="M7.6 14.4h8.8"/>'),
    faucet: ico('<path d="M4.4 12.6h6.2a3 3 0 0 0 3-3V7.4"/><path d="M13.6 7.4h5.2"/><path d="M8.4 12.6v6"/>'),
    pill:  ico('<rect x="3.2" y="8.6" width="17.6" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="M8.4 8.4l7.2 7.2"/>'),
    bottle:ico('<path d="M10 3.6h4v2.8l1.8 2.4v10.2a1.8 1.8 0 0 1-1.8 1.8H10a1.8 1.8 0 0 1-1.8-1.8V8.8L10 6.4V3.6Z"/><path d="M8.2 13h7.6"/>'),
    honey: ico('<path d="M7.6 9h8.8l1 9.2a1.8 1.8 0 0 1-1.8 2H8.4a1.8 1.8 0 0 1-1.8-2L7.6 9Z"/><path d="M9.2 9V6.4c0-1.6 1.2-2.8 2.8-2.8s2.8 1.2 2.8 2.8V9"/>'),
    box:   ico('<path d="M3.8 8.2l8.2-4 8.2 4v8.4l-8.2 4-8.2-4V8.2Z"/><path d="M3.8 8.2l8.2 4 8.2-4M12 12.2v8.4"/>'),
    boom:  ico('<path d="M12 3.2l1.8 4 4-1.4-1.4 4 4 1.8-4 1.8 1.4 4-4-1.4-1.8 4-1.8-4-4 1.4 1.4-4-4-1.8 4-1.8-1.4-4 4 1.4L12 3.2Z"/>'),
    anger: ico('<path d="M6.4 6.4l3.2 3.2M6.4 6.4v2.6M6.4 6.4h2.6"/><path d="M17.6 6.4l-3.2 3.2M17.6 6.4v2.6M17.6 6.4h-2.6"/>' +
               '<path d="M6.4 17.6l3.2-3.2M6.4 17.6h2.6M6.4 17.6v-2.6"/><path d="M17.6 17.6l-3.2-3.2M17.6 17.6h-2.6M17.6 17.6v-2.6"/>'),
    gem:   ico('<path d="M8.4 4.2h7.2l3.4 5.2-7 10.4-7-10.4 3.4-5.2Z"/><path d="M5 9.4h14M12 9.4l3.2-5.2M12 9.4l-3.2-5.2"/>'),
    chick: ico('<circle cx="12" cy="13.4" r="6"/><path d="M9.6 7.6l1.6-2.6 1.2 2.2 1.8-2.2-.4 3"/><circle cx="10.2" cy="12.6" r="1"/>'),
    timer: ico('<circle cx="12" cy="13.4" r="6.6"/><path d="M12 10v3.6l2.4 1.6"/><path d="M9.4 3.4h5.2"/><path d="M12 3.4v1.8"/>'),
    clock: ico('<circle cx="12" cy="12" r="7.8"/><path d="M12 7.4v5l3.2 1.9"/>'),
    fire:  ico('<path d="M12 3.4c3.2 3 4.6 5.4 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-1.4.6-2.6 1.6-3.8.2 1.2.8 2 1.6 2.4.6-2.4.6-4.4 1.4-6.8Z"/>' +
               '<path d="M12 20.4a3 3 0 0 0 3-3c0-1.4-.8-2.6-2-4-.4 1.2-1 1.8-1.6 2.2-.4-1.2-.6-2-.6-3-1.2 1.4-1.8 3-1.8 4.8a3 3 0 0 0 3 3Z" opacity=".55"/>'),
    volcano: ico('<path d="M3.4 20.2l4.6-7.4h8l4.6 7.4H3.4Z"/><path d="M9.6 8.6l1.4-2.6 1 1.8 1.4-2.2"/>' +
               '<path d="M12 6V3"/>'),
    water: ico('<path d="M12 3.6c3.2 4.2 5 7 5 9.4a5 5 0 0 1-10 0c0-2.4 1.8-5.2 5-9.4Z"/>'),
    link:  ico('<path d="M9.6 14.4l4.8-4.8"/><path d="M13 7.6l1.6-1.6a3.4 3.4 0 0 1 4.8 4.8L17.8 12.4"/>' +
               '<path d="M11 16.4l-1.6 1.6a3.4 3.4 0 0 1-4.8-4.8L6.2 11.6"/>'),
    sword: ico('<path d="M14.8 4.6l4.6 4.6-8.4 8.4-4.6-4.6 8.4-8.4Z"/><path d="M6.4 17.6l-2 2M4.4 19.6l1.8-1.8M16.6 7.2l-1.8 1.8"/>'),
    arrowDown: ico('<path d="M12 4.2v15.6"/><path d="M6.8 14.2L12 19.4l5.2-5.2"/>'),
    spark: ico('<path d="M12 3.4l1.5 5.1 5.1 1.5-5.1 1.5-1.5 5.1-1.5-5.1-5.1-1.5 5.1-1.5L12 3.4Z"/><path d="M18.4 16.4l.7 2.3 2.3.7-2.3.7-.7 2.3-2.3-.7Z"/>'),
    helmet: ico('<path d="M4.8 12.2a7.2 7.2 0 0 1 14.4 0v4.2H4.8v-4.2Z"/><path d="M4.8 12.2h14.4M8.2 12.2v4.2M15.8 12.2v4.2"/><path d="M6 16.4v2.8M18 16.4v2.8"/>'),
    boot: ico('<path d="M8.2 4.8v8.6l-3.2 3.6a2.4 2.4 0 0 0 1.8 4h8.4a2.2 2.2 0 0 0 2.2-2.2v-2.8l-3-1.8-1.2-3.4V4.8H8.2Z"/><path d="M8.2 8.2h5"/>'),
    amulet: ico('<path d="M7.2 4.4c1.6 2.4 3.2 3.6 4.8 3.6s3.2-1.2 4.8-3.6"/><path d="M12 8v3.2"/><circle cx="12" cy="15.2" r="3.9"/><path d="M12 13.6v1.4l1.2.8"/>')
  };


  /* ===================== 统一图形徽章：技能 / 任务 / 后勤 =====================
     所有图形都套同一个圆角方底，避免有的图标大、有的图标小、有的干脆只有文字。 */
  var SKILL_STYLE = {
    burst:  { i: 'bolt',      tone: 'atk' },
    magic:  { i: 'spark',     tone: 'magic' },
    def:    { i: 'equip',     tone: 'def' },
    guard:  { i: 'equip',     tone: 'def' },
    leech:  { i: 'water',     tone: 'leech' },
    atkdn:  { i: 'arrowDown', tone: 'ice' },
    crit:   { i: 'star',      tone: 'gold' },
    hp:     { i: 'heart',     tone: 'hp' },
    thorns: { i: 'link',      tone: 'violet' },
    poison: { i: 'flask',     tone: 'poison' },
    double: { i: 'sword',     tone: 'atk' },
    splash: { i: 'boom',      tone: 'atk' }
  };
  var BACKLINE_STYLE = {
    squeeze: { i: 'bolt', tone: 'atk' }, idle: { i: 'clock', tone: 'gold' },
    harvest: { i: 'broom', tone: 'leech' }, offline: { i: 'timer', tone: 'ice' },
    autoflush: { i: 'faucet', tone: 'def' }, steal: { i: 'wish', tone: 'violet' },
    assimilate: { i: 'whirl', tone: 'magic' }, variety: { i: 'star', tone: 'gold' }
  };
  var TASK_STYLE = {
    login: { i: 'cloud', tone: 'blue' }, craft: { i: 'craft', tone: 'amber' },
    tech: { i: 'tech', tone: 'violet' }, battle: { i: 'sword', tone: 'red' },
    lv: { i: 'heap', tone: 'gold' }, explore: { i: 'map', tone: 'green' },
    types: { i: 'skin', tone: 'pink' }, sewer: { i: 'map', tone: 'green' },
    bag: { i: 'bag', tone: 'brown' }, tower: { i: 'tower', tone: 'slate' }
  };
  function uiBadge(glyph, tone, cls) {
    return '<span class="ui-badge tone-' + (tone || 'brown') + (cls ? ' ' + cls : '') + '">' + glyph + '</span>';
  }
  function skillBadge(sk, cls) {
    var st = SKILL_STYLE[(sk && sk.magic) ? 'magic' : (sk && sk.t)] || SKILL_STYLE.burst;
    return uiBadge(ICONS[st.i] || ICONS.spark, st.tone, (cls || '') + ' skill-badge');
  }
  function backlineBadge(k, cls) {
    var st = BACKLINE_STYLE[k] || BACKLINE_STYLE.squeeze;
    return uiBadge(ICONS[st.i] || ICONS.bolt, st.tone, (cls || '') + ' skill-badge');
  }
  function taskBadge(t, daily, cls) {
    var key = daily ? ({ craft:'craft', fullFlush:'def', combo:'battle', autoFlush:'tech',
                         flavor:'types', variety:'bag' }[t.id] || 'bag') : (t.target || 'bag');
    var st = TASK_STYLE[key] || TASK_STYLE.bag;
    return uiBadge(ICONS[st.i] || ICONS.task, st.tone, (cls || '') + ' task-badge');
  }
  /* 任务 8 分类图标：每类一个专属图标 + 不同剪影，避免「看不出区别 / 全是同一个」。
     按图标家族规则：同一套 ico() 描边、24 画布、圆角端点，只换主体；
     剪影测试——星/小鸡/剑/清单/火箭/宝石/奖杯/水晶，两两不同。 */
  var TASK_TAB_ICONS = {
    signin: { i: 'star',  tone: 'gold'   },  /* 七日签到：星标打卡 */
    novice: { i: 'chick', tone: 'green'  },  /* 新手任务：小鸡=新手 */
    main:   { i: 'sword', tone: 'red'    },  /* 主线任务：剑（避开探索的塔图标） */
    daily:  { i: 'task',  tone: 'amber'  },  /* 每日任务：清单 */
    weekly: { i: 'rocket',tone: 'green'  },  /* 周常活动：火箭 */
    fest:   { i: 'gem',   tone: 'violet' },  /* 节庆活动：宝石礼物 —— 原来漏了图标 */
    ach:    { i: 'rank',  tone: 'gold'   },  /* 成就墙：奖杯（原来是星，与签到重复） */
    reward: { i: 'wish',  tone: 'pink'   }   /* 看视频领奖：水晶 */
  };
  function taskTabBadge(id) {
    var st = TASK_TAB_ICONS[id] || { i: 'task', tone: 'amber' };
    /* 红点统一走 taskReadyCountForCat：它已覆盖 signin/ach/weekly/fest/reward/daily/主线，
       避免像旧版那样漏掉节庆。数量 >1 时直接显示数字，玩家一眼看出「有几个能领」。 */
    var n = taskReadyCountForCat(id);
    return uiBadge(ICONS[st.i], st.tone, 'tab-badge') +
      (n > 0 ? '<i class="task-tab-dot">' + (n > 1 ? n : '') + '</i>' : '');
  }

  /* ============================================================
     1. 皮肤：手工调色板（同一个矢量角色，换配色而不是滤镜）
     ============================================================ */
  var SKINS = [
    { id:'classic', name:'经典屎',  need:0,   body:'#A9713C', dark:'#6E421F', light:'#C78B51', blush:'#E98B7A', worth:1 },
    { id:'gold',    name:'黄金屎',  need:50,    body:'#E5B945', dark:'#9E7414', light:'#FFE59A', blush:'#FFB987', worth:1.3 },
    { id:'jade',    name:'翡翠屎',  need:200,   body:'#5CB48A', dark:'#2E7A56', light:'#A5E3C1', blush:'#F2A3A3', worth:1.6 },
    { id:'ice',     name:'冰爽屎',  need:600,   body:'#8CCDEC', dark:'#447796', light:'#DCF2FF', blush:'#A8D8F5', worth:2 },
    { id:'grape',   name:'紫晶屎',  need:1500,  body:'#A88BD8', dark:'#5E4A93', light:'#D8C7F2', blush:'#EAA0D2', worth:2.5 },
    { id:'lava',    name:'岩浆屎',  need:4000,  body:'#C74E2B', dark:'#78220F', light:'#FF9B4A', blush:'#FF7A45', glow:'rgba(255,120,40,.55)', worth:3.2 },
    { id:'rainbow', name:'彩虹屎',  need:10000, body:'#D06ABA', dark:'#7A3A78', light:'#FFC7EF', blush:'#FF8FD2', rainbow:true, worth:10 },
    { id:'shades',  name:'墨镜屎',  need:25000, needC:25, body:'#A9713C', dark:'#6E421F', light:'#C78B51', blush:'#E98B7A', deco:'shades', worth:12 },
    { id:'super',   name:'超人屎',  need:60000, needC:40, body:'#A9713C', dark:'#6E421F', light:'#C78B51', blush:'#E98B7A', deco:'super', worth:15 },
    { id:'candy',   name:'糖果屎',  need:9000,   body:'#F58BB0', dark:'#B0577F', light:'#FFD3E4', blush:'#FFB3C8', deco:'dots',  worth:5 },
    { id:'neon',    name:'霓虹屎',  need:18000,  body:'#6FF5B0', dark:'#1E8C58', light:'#C9FFE2', blush:'#7CFFC4', glow:'#2BF59B', worth:7 },
    { id:'galaxy',  name:'银河屎',  need:42000,  body:'#3E3A78', dark:'#171436', light:'#8F86E0', blush:'#C6A8FF', deco:'star', glow:'#7C6BFF', worth:20 },
    { id:'diamond', name:'钻石屎',  need:85000,  body:'#BFE7F7', dark:'#5C93B0', light:'#FFFFFF', blush:'#FFC6DA', deco:'star', glow:'#9FE4FF', worth:26 },
    { id:'mecha',   name:'机甲屎',  need:150000, body:'#7E8B98', dark:'#3C4650', light:'#C8D4DE', blush:'#FF9B8A', deco:'bolt', glow:'#FF5A5A', worth:34 },
    { id:'dragon',  name:'龙王屎',  need:260000, body:'#C9A227', dark:'#6B4A05', light:'#FFE27A', blush:'#FF8B72', deco:'scale', glow:'#FFC23C', worth:44 },
    { id:'ghost',   name:'幽灵屎',  need:420000, body:'#E8EEF5', dark:'#8C9AAE', light:'#FFFFFF', blush:'#A9D8FF', glow:'#9AD6FF', worth:56 },
    { id:'popcorn', name:'爆米花屎', need:12000, needC:18, body:'#F3C05B', dark:'#A57A1C', light:'#FFF2B8', blush:'#FF9C86', deco:'dots', glow:'#FFC44A', worth:6,  art:'super',   hue:'-18deg' },
    { id:'bubble',  name:'泡泡糖屎', need:22000, needC:30, body:'#F58BB0', dark:'#B0577F', light:'#FFD3E4', blush:'#FFB3C8', deco:'dots', glow:'#FF8FD2', worth:8,  art:'candy',   hue:'165deg' },
    { id:'clock',   name:'发条屎',   need:45000, needC:45, body:'#7E8B98', dark:'#3C4650', light:'#C8D4DE', blush:'#FF9B8A', deco:'bolt', glow:'#FF5A5A', worth:14, art:'mecha',   hue:'115deg' },
    { id:'magnet',  name:'磁铁屎',   need:95000, needC:55, body:'#6FF5B0', dark:'#1E8C58', light:'#C9FFE2', blush:'#7CFFC4', deco:'star', glow:'#2BF59B', worth:22, art:'neon',    hue:'280deg' },
    { id:'mirror',  name:'镜面屎',   need:180000, needC:60, body:'#BFE7F7', dark:'#5C93B0', light:'#FFFFFF', blush:'#FFC6DA', deco:'star', glow:'#9FE4FF', worth:32, art:'diamond', hue:'155deg' },
    { id:'orb',     name:'星尘屎',   need:350000, needC:70, body:'#3E3A78', dark:'#171436', light:'#8F86E0', blush:'#C6A8FF', deco:'star', glow:'#7C6BFF', worth:48, art:'galaxy',  hue:'-35deg' },
    { id:'void',    name:'虚空屎',  need:700000, body:'#14121F', dark:'#000000', light:'#6B5BC7', blush:'#B14BFF', deco:'star', glow:'#B14BFF', worth:78 },
    /* 2026.12.9.87 接入：10 只新便灵（结伴/活动获取，不参与旧档 need 自动解锁） */
    { id:'mocha',   name:'摩卡', need:0, body:'#7A4A2E', dark:'#3F2415', light:'#C58D63', blush:'#E8A184', worth:3.2,  glow:'#FFB46B' },
    { id:'hotpot',  name:'红汤', need:0, body:'#B8462F', dark:'#651B12', light:'#F07A52', blush:'#FFB09A', worth:3.2,  glow:'#FF6B3A' },
    { id:'icecream',name:'冰冰', need:0, body:'#8CCDEC', dark:'#447796', light:'#E4F7FF', blush:'#B7DDF5', worth:3.2,  glow:'#9FE4FF' },
    { id:'gamer',   name:'像素', need:0, body:'#5B6BD6', dark:'#2A327A', light:'#A6B2FF', blush:'#FFB3C8', worth:8.5,  glow:'#7C8BFF' },
    { id:'bookworm',name:'墨墨', need:0, body:'#6A4A8E', dark:'#33204F', light:'#B895D8', blush:'#E2A9D0', worth:3.2,  glow:'#B68CFF' },
    { id:'flower',  name:'花花', need:0, body:'#5CB48A', dark:'#2E7A56', light:'#B3F0CE', blush:'#FFB6C9', worth:8.5,  glow:'#8CFFC2' },
    { id:'music',   name:'音浪', need:0, body:'#D07A3A', dark:'#7A3A12', light:'#FFC47A', blush:'#FFB0A0', worth:8.5,  glow:'#FFB347' },
    { id:'bee',     name:'齿轮', need:0, body:'#D6A72E', dark:'#79540A', light:'#FFE08A', blush:'#FFC08A', worth:28,   glow:'#FFD24A' },
    { id:'cloud',   name:'云云', need:0, body:'#8FA6C7', dark:'#4C5E7A', light:'#DEE8F5', blush:'#FFC2D2', worth:3.2,  glow:'#B9D8FF' },
    { id:'moon',    name:'月月', need:0, body:'#3E3A78', dark:'#171436', light:'#B9A8FF', blush:'#E0B6FF', worth:28,   glow:'#A78BFF' }
  ];
  /* 每种便便的专属氛围特效：站在那儿就有动静，挤的时候会崩火星 */
  var SKIN_FX = {
    classic: { signature:'mote', type:'mote',  rate: 3,  cols:['rgba(255,244,220,1)'], spd:[6,16],  size:[1.4,2.6], rise:1 },
    gold:    { signature:'star', type:'star',  rate: 7,  cols:['#FFE9A6','#FFF6D8','#FFC74A'], spd:[8,26],  size:[2.2,4.2], rise:1 },
    jade:    { signature:'star', type:'mote',  rate: 6,  cols:['rgba(190,255,225,1)','rgba(120,225,180,1)'], spd:[8,22], size:[1.6,3.2], rise:1 },
    ice:     { signature:'frost', type:'mote',  rate: 8,  cols:['rgba(226,246,255,1)','rgba(168,216,245,1)'], spd:[4,14], size:[1.6,3.4], rise:0 },
    grape:   { signature:'star', type:'star',  rate: 6,  cols:['#D8C7F2','#B79BEB','#FFFFFF'], spd:[8,24], size:[2,3.8], rise:1 },
    lava:    { type:'ember', rate: 13, signature:'ember', cols:['#FFD98A','#FF9A45','#FF5A1E'], spd:[8,26], size:[1.7,3.6], rise:1 },
    rainbow: { signature:'star', type:'star',  rate: 9,  cols:['#FF8FD2','#FFE08A','#8CCDEC','#7BE0A8','#C3A6FF'], spd:[10,30], size:[2,4], rise:1 },
    shades:  { signature:'mote', type:'mote',  rate: 4,  cols:['rgba(255,240,205,1)'], spd:[6,18], size:[1.4,2.6], rise:1 },
    super:   { signature:'star', type:'star',  rate: 6,  cols:['#FFE08A','#FF6B5A','#7EC8FF'], spd:[14,34], size:[2,3.8], rise:1 },
    candy:   { signature:'star', type:'mote',  rate: 7,  cols:['#FFD3E4','#FFB3C8','#FFF3B0'], spd:[8,24], size:[1.8,3.4], rise:1 },
    neon:    { signature:'star', type:'star',  rate: 10, cols:['#6FF5B0','#C9FFE2','#9BFFD8'], spd:[12,34], size:[2,4], rise:1 },
    galaxy:  { signature:'star', type:'star',  rate: 11, cols:['#B9A8FF','#8F86E0','#FFFFFF','#6B5BC7'], spd:[6,22], size:[1.6,3.6], rise:1 },
    diamond: { signature:'star', type:'star',  rate: 12, cols:['#FFFFFF','#DFF6FF','#9FE4FF'], spd:[10,30], size:[2,4.2], rise:1 },
    mecha:   { signature:'star', type:'mote',  rate: 9,  cols:['#FF7A5A','#FFC59B','#C8D4DE'], spd:[16,40], size:[1.4,2.6], rise:0 },
    dragon:  { type:'ember', rate: 9, signature:'ember',  cols:['#FFE27A','#FFC23C','#FF8A3C'], spd:[8,24], size:[1.6,3.2], rise:1 },
    ghost:   { signature:'mote', type:'mote',  rate: 7,  cols:['rgba(226,240,255,1)','rgba(154,214,255,1)'], spd:[4,14], size:[2,4.2], rise:1 },
    popcorn: { signature:'star', type:'star',  rate: 12, cols:['#FFF2B8','#F3C05B','#FF9C86'], spd:[16,38], size:[2.4,4.6], rise:1 },
    bubble:  { signature:'circle', type:'mote', rate: 9, cols:['#FFD3E4','#FFB3C8','#FFFFFF'], spd:[4,16], size:[2,4], rise:1 },
    clock:   { signature:'star', type:'mote',  rate: 8,  cols:['#C8D4DE','#FF5A5A','#FFFFFF'], spd:[16,34], size:[1.6,3.2], rise:0 },
    magnet:  { signature:'star', type:'star',  rate: 12, cols:['#6FF5B0','#2BF59B','#FFFFFF'], spd:[8,24], size:[2,4], rise:1 },
    mirror:  { signature:'star', type:'star',  rate: 14, cols:['#FFFFFF','#9FE4FF','#DFF6FF'], spd:[10,30], size:[2,4.4], rise:1 },
    orb:     { signature:'star', type:'star',  rate: 14, cols:['#B9A8FF','#7C6BFF','#FFFFFF'], spd:[8,26], size:[2,4.6], rise:1 },
    void:    { signature:'star', type:'star',  rate: 12, cols:['#B14BFF','#6B5BC7','#FFFFFF'], spd:[6,20], size:[1.4,3.2], rise:1 },
    mocha:   { signature:'mote', type:'mote',  rate: 6,  cols:['rgba(255,214,170,1)','rgba(197,141,99,1)'], spd:[6,18], size:[1.6,3.0], rise:1 },
    hotpot:  { type:'ember', rate: 10, signature:'ember', cols:['#FFD98A','#FF7A45','#FF4A1E'], spd:[8,26], size:[1.8,3.6], rise:1 },
    icecream:{ signature:'frost', type:'mote', rate: 8, cols:['rgba(226,246,255,1)','rgba(159,228,255,1)'], spd:[4,14], size:[1.8,3.6], rise:0 },
    gamer:   { signature:'star', type:'star',  rate: 10, cols:['#A6B2FF','#7C8BFF','#FFFFFF'], spd:[12,34], size:[2,4], rise:1 },
    bookworm:{ signature:'mote', type:'mote',  rate: 7,  cols:['rgba(226,200,255,1)','rgba(184,149,216,1)'], spd:[6,20], size:[1.6,3.2], rise:1 },
    flower:  { signature:'star', type:'mote',  rate: 8,  cols:['#B3F0CE','#FFB6C9','#FFFFFF'], spd:[8,22], size:[1.8,3.4], rise:1 },
    music:   { signature:'star', type:'star',  rate: 10, cols:['#FFC47A','#FFB347','#FFFFFF'], spd:[14,38], size:[2,4], rise:1 },
    bee:     { signature:'star', type:'star',  rate: 13, cols:['#FFE08A','#FFD24A','#FFFFFF'], spd:[16,40], size:[2.2,4.2], rise:1 },
    cloud:   { signature:'circle', type:'mote', rate: 7, cols:['#DEE8F5','#B9D8FF','#FFFFFF'], spd:[4,16], size:[2,4], rise:1 },
    moon:    { type:'ember', rate: 12, signature:'ember', cols:['#B9A8FF','#A78BFF','#FFFFFF'], spd:[6,20], size:[1.8,3.8], rise:1 }
  };
  var curSkin = 'classic';
  try { curSkin = localStorage.getItem('ls_skin') || 'classic'; } catch (e) {}
  /* 便灵是否已装备：和装备栏一样能卸下，卸下后不产出、不上场 */
  var spiritOn = true;
  try { spiritOn = localStorage.getItem('ls_skin_on') !== '0'; } catch (e) {}
  function skinById(id) { for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i]; return SKINS[0]; }
  /* 新便灵复用已有立绘素材，用色相偏移做出区分，避免每只都重新切四段图 */
  function skinArt(s) { s = s || skinById(curSkin); return s.art || s.id; }
  function skinHue(s) { s = s || skinById(curSkin); return s.hue || ''; }
  function skinFilter(s) { var h = skinHue(s); return h ? 'hue-rotate(' + h + ')' : ''; }
  function skinWorth(id) {
    var s = skinById(id || curSkin);
    return Math.max(1, numOf(s.worth) || 1);
  }
  /* 稀有度分级：按产出倍率划四档，特效随之加码 */
  function skinRarity(id) {
    var w = skinWorth(id);
    if (w < 1.6) return 1;      /* 普通：只有氛围粒子 */
    if (w < 5)   return 2;      /* 稀有：脚下柔光 */
    if (w < 20)  return 3;      /* 史诗：地面光环 */
    return 4;                   /* 传说：双环反向 + 环绕粒子 */
  }
  function rarName(r) { return ['', '普通', '稀有', '史诗', '传说'][r] || '普通'; }
  function burstScale() { return 1 + (skinRarity(curSkin) - 1) * 0.35; }

  /* 图鉴增量：沿用 v165 的四档 skinRarity 与 worth，不另建稀有度体系 */
  function charStats(id) {
    var s = skinById(id || curSkin), r = skinRarity(s.id), w = Math.max(1, numOf(s.worth) || 1);
    var k = (w - 1) * 0.32;
    return {
      atk: Math.round(1 + r * 0.9 + k * 0.1),
      def: Math.round(r * 0.4 + k * 0.05),
      hp: Math.round(2 + r * 1.2 + k * 0.5),
      spd: Math.round(1 + r * 2 + k * 0.35),
      crit: +((0.5 + r * 0.9 + k * 0.12).toFixed(1))
    };
  }
  /* ===================== 便灵后勤原型 =====================
     每只便灵固定 3 个后勤技能，稀有度越高槽位越多（稀有 4、史诗 4、传说 5）。
     技能是天生被动，随便灵等级放大；不再单独花便便升级。 */
  var SPIRIT_ARCH = {
    classic:'balance', gold:'balance', jade:'idle', ice:'burst', grape:'idle', lava:'burst',
    rainbow:'balance', shades:'harvest', super:'burst', candy:'balance', neon:'burst',
    mecha:'auto', galaxy:'auto', diamond:'auto', dragon:'burst', ghost:'gourmet', void:'legend',
    popcorn:'burst', bubble:'balance', clock:'idle', magnet:'harvest', mirror:'lucky', orb:'auto',
    mocha:'gourmet', hotpot:'burst', icecream:'burst', gamer:'auto', bookworm:'harvest',
    flower:'gourmet', music:'lucky', bee:'auto', cloud:'balance', moon:'legend'
  };
  var ARCH_SKILLS = {
    balance: [{ n:'均衡挤压', d:'挤压速度 +8%', k:'squeeze', v:0.08 },
              { n:'稳定挂机', d:'挂机产出 +8%', k:'idle', v:0.08 },
              { n:'顺手采集', d:'采集效率 +10%', k:'harvest', v:0.10 }],
    burst:   [{ n:'爆发挤压', d:'挤压速度 +45%，挂机 −35%', k:'squeeze', v:0.45, k2:'idle', v2:-0.35 },
              { n:'憋太久会累', d:'离线补算上限 −20%', k:'offline', v:-0.2 },
              { n:'余劲', d:'采集效率 +5%', k:'harvest', v:0.05 }],
    idle:    [{ n:'慢性子', d:'挂机产出 +55%', k:'idle', v:0.55 },
              { n:'手速一般', d:'挤压速度 −20%', k:'squeeze', v:-0.20 },
              { n:'耐放', d:'离线补算上限 +30%', k:'offline', v:0.30 }],
    auto:    [{ n:'自动冲水', d:'容器满了自动冲，入袋打七折，每分钟一次', k:'autoflush', v:0.7 },
              { n:'产线协同', d:'挂机产出 +25%', k:'idle', v:0.25 },
              { n:'零件回收', d:'采集效率 +15%', k:'harvest', v:0.15 }],
    harvest: [{ n:'拾荒者', d:'采集效率 +45%', k:'harvest', v:0.45 },
              { n:'轻装上阵', d:'挤压速度 +10%', k:'squeeze', v:0.10 },
              { n:'走得多', d:'挂机产出 +5%', k:'idle', v:0.05 }],
    gourmet: [{ n:'偷吃一口', d:'每次产出有 6% 概率吐出塔碎片', k:'steal', v:0.06 },
              { n:'吃饱了才干活', d:'挂机产出 +20%', k:'idle', v:0.20 },
              { n:'嘴刁', d:'挤压速度 −10%', k:'squeeze', v:-0.10 }],
    lucky:   [{ n:'意外之财', d:'每次产出有 10% 概率额外吐出塔碎片', k:'steal', v:0.10 },
              { n:'好运连连', d:'采集效率 +25%', k:'harvest', v:0.25 },
              { n:'锦上添花', d:'挂机产出 +10%', k:'idle', v:0.10 }],
    legend:  [{ n:'全能后勤', d:'挤压 +25% · 挂机 +25%', k:'squeeze', v:0.25, k2:'idle', v2:0.25 },
              { n:'深渊仓储', d:'离线补算上限 +50%', k:'offline', v:0.5 },
              { n:'自动冲水', d:'容器满了自动冲，入袋打七折，每分钟一次', k:'autoflush', v:0.7 }]
  };
  function backlineOf(id) {
    id = id || curSkin;
    var r = skinRarity(id), arch = SPIRIT_ARCH[id] || 'balance';
    var base = ARCH_SKILLS[arch] || ARCH_SKILLS.balance;
    var list = base.slice();
    /* 稀有度补槽：稀有 +1，史诗 +1，传说 +2 */
    if (r === 2) list.push({ n:'熟练工', d:'挂机产出 +6%', k:'idle', v:0.06 });
    if (r === 3) list.push({ n:'老练', d:'挤压速度 +8% · 挂机 +8%', k:'squeeze', v:0.08, k2:'idle', v2:0.08 });
    if (r === 4) list.push({ n:'传说体格', d:'挤压 +12% · 挂机 +12%', k:'squeeze', v:0.12, k2:'idle', v2:0.12 },
                           { n:'深渊亲和', d:'采集 +20%', k:'harvest', v:0.20 });
    /* 容器专属后勤：自动化系同化、贪吃系杂食、传说系两者兼有 */
    var arch = SPIRIT_ARCH[id] || 'balance';
    if (arch === 'auto') list.push({ n:'污染同化', d:'每分钟把 1 坨异种便便同化成当前便灵的价值，越高阶越快', k:'assimilate', v:1 });
    if (arch === 'gourmet') list.push({ n:'杂食胃', d:'容器里每多一种便便，冲水收益 +6%（最多 +18%）', k:'variety', v:0.06 });
    if (id === 'void') list.push({ n:'虚空同化', d:'同化更快，且杂食加成 +4%', k:'assimilate', v:2, k2:'variety', v2:0.04 });
    var lv = spiritLv(id), k = 1 + Math.max(0, lv - 1) * 0.01;   /* 每级 +1% 技能强度 */
    var eff = { squeeze:0, idle:0, harvest:0, offline:0, autoflush:0, steal:0, assimilate:0, variety:0 };
    list.forEach(function (sk) {
      if (eff[sk.k] !== undefined) eff[sk.k] += sk.v * k;
      if (sk.k2 && eff[sk.k2] !== undefined) eff[sk.k2] += sk.v2 * k;
    });
    return { arch: arch, skills: list, eff: eff };
  }

  function charProduction(id) {
    var s = skinById(id || curSkin), r = skinRarity(s.id), w = Math.max(1, numOf(s.worth) || 1);
    /* 产量与价值解耦：稀有度只给很小的底子，速度主要靠技能与科技。
       高价值便灵不再同时高产，才有「快产低值 / 慢产高值」的分工。 */
    var out = {
      squeeze: +(1 + r * 0.04).toFixed(3),
      harvest: +(1 + (w - 1) * 0.08).toFixed(3),
      idle: +(1 + r * 0.05).toFixed(3)
    };
    var bl = backlineOf(id).eff;
    out.squeeze = +(out.squeeze * (1 + bl.squeeze)).toFixed(3);
    out.idle = +(out.idle * (1 + bl.idle)).toFixed(3);
    out.harvest = +(out.harvest * (1 + bl.harvest)).toFixed(3);
    return out;
  }

  /* ---- 角色：四段软体（底层 / 中层带脸 / 上层 / 卷尖），各自独立形变 ---- */
  function tierShade(rx, ry, cy, noDark) {
    var dark = noDark ? '' :
      /* 落在下一层上的接触阴影：只画在"压在别人身上"的那几段，画在底座上会变成一块脏污 */
      '<ellipse class="p-dark" cx="105" cy="' + (cy + ry * 0.72) + '" rx="' + (rx * 0.6) + '" ry="' + (ry * 0.10) +
        '" opacity=".12" style="filter:blur(5px)"/>';
    return dark +
           /* 本层顶部的受光边 */ '<ellipse class="p-light" cx="105" cy="' + (cy - ry * 0.56) + '" rx="' + (rx * 0.7) + '" ry="' + (ry * 0.15) +
             '" opacity=".18" style="filter:blur(6px)"/>';
  }
  function tiers() {
    /* 披风跟在 t4 这一层里：待机缩小、生长放大、消失，都和角色同一个形变 */
    return '<g class="tier t4">' + capeMarkup() + '<ellipse class="p-t4" cx="105" cy="164" rx="68" ry="38"/>' + tierShade(68, 38, 164, true) + '</g>' +
      '<g class="tier t3"><ellipse class="p-t3" cx="105" cy="126" rx="46" ry="30"/>' + tierShade(46, 30, 126) +
        face() + decoShades() + decoSuper() + decoDots() + decoStar() + decoBolt() + decoScale() +
        skinBodyDetail() + '</g>' +
      '<g class="tier t2"><ellipse class="p-t2" cx="105" cy="98" rx="29" ry="20"/>' + tierShade(29, 20, 98) + '</g>' +
      '<g class="tier t1"><path class="p-t1" d="M98 88 C92 70 100 54 114 49 C126 45 135 54 129 63 C123 72 114 77 112 89 Z"/>' +
        '<ellipse class="p-light" cx="120" cy="56" rx="8" ry="5" opacity=".22" transform="rotate(14 120 56)" style="filter:blur(4px)"/>' +
      '</g>' +
      '<g class="top-deco">' + skinTopDetail() + '</g>';
  }

  /* ---- 每个皮肤自己的细节层：同一套矢量造型，加身份特征 ---- */
  /* 细节包在 <g class="sd" data-skin="id"> 里，applySkin 只显示当前皮肤那一组 */
  /* 皮肤的身份特征不再画在身上：改成「挤压迸发」+「氛围粒子」，见 SKIN_FX / skinBurstFx */
  function skinBodyDetail() { return ''; }
  function skinTopDetail() { return ''; }

  function face() {
    return '<g class="face">' +
      '<ellipse class="p-blush" cx="72" cy="136" rx="9" ry="5.2" opacity=".4"/>' +
      '<ellipse class="p-blush" cx="138" cy="136" rx="9" ry="5.2" opacity=".4"/>' +
      '<g class="eyes">' +
        '<g class="eye"><ellipse class="eye-w" cx="89" cy="120" rx="7" ry="8.6"/>' +
          '<ellipse class="eye-p" cx="89.6" cy="121" rx="5" ry="6.1"/>' +
          '<ellipse class="eye-g" cx="87" cy="117.5" rx="2" ry="2"/></g>' +
        '<g class="eye"><ellipse class="eye-w" cx="121" cy="120" rx="7" ry="8.6"/>' +
          '<ellipse class="eye-p" cx="120.4" cy="121" rx="5" ry="6.1"/>' +
          '<ellipse class="eye-g" cx="118" cy="117.5" rx="2" ry="2"/></g>' +
      '</g>' +
      '<g class="mouth-smile"><path d="M97 141.5 Q105 150.5 113 141.5" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/></g>' +
      '<g class="mouth-open">' +
        '<ellipse cx="105" cy="146" rx="9" ry="10.5" fill="#3B2213"/>' +
        '<ellipse cx="105" cy="151.5" rx="5.2" ry="4.2" fill="#E2797A" opacity=".9"/>' +
      '</g>' +
      '<g class="mood mood-shy">' +
        '<path d="M82 121 Q89 112 96 121" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M114 121 Q121 112 128 121" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="71" cy="136" rx="11" ry="6" fill="#F2808C" opacity=".6"/>' +
        '<ellipse cx="139" cy="136" rx="11" ry="6" fill="#F2808C" opacity=".6"/>' +
        '<path class="m-shy-heart2" d="M146 114 c1.5-3.6 6-3.6 6 .3 0 2.9-3.2 5.7-6 7.8-2.8-2.1-6-4.9-6-7.8 0-3.9 4.5-3.9 6-.3z" fill="#F7A6BE" opacity=".82"/>' +
        '<path class="m-shy-heart" d="M148 92 c2.4-5.6 9.6-5.6 9.6 .6 0 4.4-5.2 8.8-9.6 12.2-4.4-3.4-9.6-7.8-9.6-12.2 0-6.2 7.2-6.2 9.6-.6z" fill="#F07A9A" opacity=".92"/>' +
      '</g>' +
      '<g class="mood mood-angry">' +
        '<path d="M78 111 L96 118" stroke="#4A2312" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M132 111 L114 118" stroke="#4A2312" stroke-width="4.2" stroke-linecap="round"/>' +
        '<g transform="translate(147,94)" stroke="#D93A2E" stroke-width="2.8" fill="none" stroke-linecap="round">' +
          '<path d="M0 7 q4 -7 9 -1"/><path d="M11 3 q7 3 3 9"/><path d="M9 13 q-4 7 -9 1"/><path d="M-1 11 q-7 -3 -3 -9"/>' +
        '</g>' +
        '<ellipse cx="89" cy="123" rx="4.6" ry="5.4" fill="#C2392E"/>' +
        '<ellipse cx="121" cy="123" rx="4.6" ry="5.4" fill="#C2392E"/>' +
        '<path d="M96 147 Q105 139 114 147" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M71 106 q6 -8 1 -15" fill="none" stroke="#FFF6E6" stroke-width="3.2" opacity=".95" stroke-linecap="round"/>' +
        '<path d="M139 106 q-6 -8 -1 -15" fill="none" stroke="#FFF6E6" stroke-width="3.2" opacity=".95" stroke-linecap="round"/>' +
        '<path d="M66 118 q4 -5 0 -10" fill="none" stroke="#FFF6E6" stroke-width="2.4" opacity=".8" stroke-linecap="round"/>' +
        '<path d="M144 118 q-4 -5 0 -10" fill="none" stroke="#FFF6E6" stroke-width="2.4" opacity=".8" stroke-linecap="round"/>' +
        '<path d="M95 103 q7 -11 14 -4" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".8"/>' +
        '<path d="M125 103 q-7 -11 -14 -4" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".8"/>' +
      '</g>' +
      '<g class="mood mood-fly">' +
        '<ellipse cx="89" cy="119" rx="8.4" ry="9.6" fill="#FFF6E6" stroke="#2E1C0F" stroke-width="1.6"/>' +
        '<ellipse cx="121" cy="119" rx="8.4" ry="9.6" fill="#FFF6E6" stroke="#2E1C0F" stroke-width="1.6"/>' +
        '<ellipse class="f-pupil" cx="89" cy="122" rx="2.7" ry="3.3" fill="#2E1C0F"/>' +
        '<ellipse class="f-pupil" cx="121" cy="122" rx="2.7" ry="3.3" fill="#2E1C0F"/>' +
        '<ellipse cx="105" cy="148" rx="9.6" ry="11" fill="#3B2213"/>' +
        '<ellipse cx="71" cy="136" rx="10" ry="5.4" fill="#F2808C" opacity=".66"/>' +
        '<ellipse cx="139" cy="136" rx="10" ry="5.4" fill="#F2808C" opacity=".66"/>' +
        '<path class="m-fly-sweat" d="M152 96 q4 8 0 11 -4 -3 0 -11z" fill="#9FD8F0" opacity=".92"/>' +
      '</g>' +
      '<g class="mood mood-dizzy">' +
        '<g stroke="#2E1C0F" stroke-width="2.6" fill="none" stroke-linecap="round">' +
          '<path d="M86 122 a5.2 5.2 0 1 1 5 -5.2"/><path d="M91 119 a3 3 0 1 0 -3 3"/>' +
          '<path d="M124 122 a5.2 5.2 0 1 0 -5 -5.2"/><path d="M119 119 a3 3 0 1 1 3 3"/>' +
        '</g>' +
        '<ellipse cx="105" cy="146" rx="8.4" ry="9.4" fill="#3B2213"/>' +
        '<path d="M99 152 q6 3.5 12 -1" stroke="#E2797A" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="71" cy="136" rx="10" ry="5.4" fill="#F2808C" opacity=".62"/>' +
        '<ellipse cx="139" cy="136" rx="10" ry="5.4" fill="#F2808C" opacity=".62"/>' +
      '</g>' +
      '<g class="mood mood-bust">' +
        '<g stroke="#2E1C0F" stroke-width="3.6" stroke-linecap="round" fill="none">' +
          '<path d="M83 114 L95 126"/><path d="M95 114 L83 126"/>' +
          '<path d="M115 114 L127 126"/><path d="M127 114 L115 126"/>' +
        '</g>' +
        '<ellipse cx="105" cy="147" rx="10.5" ry="12" fill="#3B2213"/>' +
        '<path d="M99 153 Q105 164 111 153 Q105 158 99 153" fill="#E2797A"/>' +
        '<ellipse cx="70" cy="137" rx="11" ry="6" fill="#F2808C" opacity=".72"/>' +
        '<ellipse cx="140" cy="137" rx="11" ry="6" fill="#F2808C" opacity=".72"/>' +
        '<path class="m-bust-sweat" d="M151 99 q4 8 0 11 -4 -3 0 -11z" fill="#9FD8F0" opacity=".92"/>' +
        '<path class="m-bust-sweat2" d="M56 95 q3 6 0 9 -3 -2 0 -9z" fill="#9FD8F0" opacity=".85"/>' +
        '<g transform="translate(141,54)"><rect width="5" height="15" rx="2.5" fill="#E4593C"/>' +
          '<circle cy="21" r="2.9" fill="#E4593C"/></g>' +
      '</g>' +
      '<g class="mood mood-fire">' +
        '<g transform="translate(104,2)"><g class="m-fire-flame">' +
          '<path d="M0 48 c4-15 13-19 17-9 3-9 13-10 15 0 1 7-4 12-9 15z" fill="#FF9A3C" opacity=".92"/>' +
          '<path d="M4 48 c3-9 9-12 11-5 2-5 8-4 9 2 -1 5-5 8-9 9z" fill="#FFD46B" opacity=".95"/>' +
        '</g></g>' +
        '<ellipse cx="89" cy="121" rx="5.2" ry="6.2" fill="#FF8A3C"/>' +
        '<ellipse cx="121" cy="121" rx="5.2" ry="6.2" fill="#FF8A3C"/>' +
        '<ellipse cx="89" cy="120" rx="1.8" ry="2.2" fill="#FFF3D0"/>' +
        '<ellipse cx="121" cy="120" rx="1.8" ry="2.2" fill="#FFF3D0"/>' +
        '<ellipse cx="105" cy="146" rx="9" ry="10.5" fill="#3B2213"/>' +
        '<ellipse cx="105" cy="151.5" rx="5.2" ry="4.2" fill="#E2797A" opacity=".9"/>' +
      '</g>' +
    '</g>';
  }
  function decoShades() {
    return '<g class="deco deco-shades">' +
      '<rect x="72" y="111" width="30" height="18" rx="8" fill="#241611"/>' +
      '<rect x="108" y="111" width="30" height="18" rx="8" fill="#241611"/>' +
      '<rect x="99" y="117" width="12" height="5" fill="#241611"/>' +
      '<rect x="56" y="114" width="17" height="5" rx="2.5" fill="#241611"/>' +
      '<rect x="137" y="114" width="17" height="5" rx="2.5" fill="#241611"/>' +
      '<path d="M77 114 L83 116" stroke="#7C6A5E" stroke-width="2.4" opacity=".9"/>' +
      '<path d="M113 114 L119 116" stroke="#7C6A5E" stroke-width="2.4" opacity=".9"/>' +
    '</g>';
  }
  function decoDots() {
    var d = '', pts = [[78,168],[104,176],[132,166],[90,148],[122,150],[148,174],[66,150],[112,190]];
    for (var i = 0; i < pts.length; i++) d += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + (5 + (i % 3) * 1.1) + '" fill="#FFFFFF" opacity=".72"/>';
    return '<g class="deco deco-dots">' + d + '</g>';
  }
  function starPath(cx, cy, r) {
    return '<path d="M' + cx + ' ' + (cy - r) + ' L' + (cx + r * .32) + ' ' + (cy - r * .32) + ' L' + (cx + r) + ' ' + cy +
      ' L' + (cx + r * .32) + ' ' + (cy + r * .32) + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - r * .32) + ' ' + (cy + r * .32) +
      ' L' + (cx - r) + ' ' + cy + ' L' + (cx - r * .32) + ' ' + (cy - r * .32) + ' Z" fill="#FFE9A8"/>';
  }
  function decoStar() {
    var pts = [[68,158,7],[98,182,5.2],[128,166,8],[148,142,5.6],[80,134,4.2],[110,152,4],[140,192,6]];
    var d = '';
    for (var i = 0; i < pts.length; i++) d += starPath(pts[i][0], pts[i][1], pts[i][2]);
    return '<g class="deco deco-star">' + d + '</g>';
  }
  function decoBolt() {
    return '<g class="deco deco-bolt">' +
      '<path d="M46 150 C70 160 96 164 105 164 C114 164 140 160 164 150" fill="none" stroke="#3C4650" stroke-width="3" opacity=".55"/>' +
      '<circle cx="60" cy="140" r="4.6" fill="#C8D4DE"/><circle cx="60" cy="140" r="2.2" fill="#3C4650"/>' +
      '<circle cx="150" cy="140" r="4.6" fill="#C8D4DE"/><circle cx="150" cy="140" r="2.2" fill="#3C4650"/>' +
      '<circle cx="105" cy="186" r="4" fill="#C8D4DE"/><circle cx="105" cy="186" r="1.9" fill="#3C4650"/>' +
      '<path d="M88 108 L96 116 M122 108 L114 116" stroke="#FF5A5A" stroke-width="2.6" opacity=".85"/>' +
    '</g>';
  }
  function decoScale() {
    var d = '';
    for (var row = 0; row < 2; row++) {
      for (var i = 0; i < 4; i++) {
        var x = 74 + i * 20 + (row ? 10 : 0), y = 172 + row * 16;
        d += '<path d="M' + x + ' ' + y + ' q10 9 0 18" fill="none" stroke="#8A6A10" stroke-width="2.2" opacity=".45"/>';
      }
    }
    return '<g class="deco deco-scale">' + d + '</g>';
  }
  function decoSuper() {
    /* 红色眼罩：包住两只眼睛但把眼白露出来，比整块红布盖脸可爱得多 */
    return '<g class="deco deco-super">' +
      '<path d="M70 116 C72 105 80 101 89 101 C99 101 104 107 105 115 C106 107 111 101 121 101 ' +
        'C130 101 138 105 140 116 C142 128 134 133 122 133 C111 133 106 128 105 125 ' +
        'C104 128 99 133 88 133 C76 133 68 128 70 116 Z" fill="#D9433F"/>' +
      '<path d="M74 112 C79 105 85 103 92 103" fill="none" stroke="#F58C7C" stroke-width="2.2" opacity=".8"/>' +
      '<path d="M118 103 C125 103 131 105 136 112" fill="none" stroke="#F58C7C" stroke-width="2.2" opacity=".8"/>' +
      '<ellipse cx="89" cy="119" rx="6.2" ry="7.4" fill="#FFF6E8"/>' +
      '<ellipse cx="121" cy="119" rx="6.2" ry="7.4" fill="#FFF6E8"/>' +
      '<ellipse cx="89.7" cy="120" rx="4.2" ry="5.2" fill="#2E1C0F"/>' +
      '<ellipse cx="120.3" cy="120" rx="4.2" ry="5.2" fill="#2E1C0F"/>' +
      '<ellipse cx="87.8" cy="117.2" rx="1.8" ry="2" fill="#FFFFFF"/>' +
      '<ellipse cx="118.4" cy="117.2" rx="1.8" ry="2" fill="#FFFFFF"/>' +
    '</g>';
  }
  /* 披风：单独一层，只在超人皮肤显示 */
  function capeMarkup() {
    /* 两条贴身小披风，从肩后垂到地，不超出角色轮廓 */
    return '<g class="capeSlot">' +
      '<path d="M76 132 C52 134 28 143 24 160 C30 173 50 177 66 171 C60 158 62 142 76 132 Z" fill="#D9433F" opacity=".95"/>' +
      '<path d="M134 132 C158 134 182 143 186 160 C180 173 160 177 144 171 C150 158 148 142 134 132 Z" fill="#C13A36" opacity=".95"/>' +
      '<path d="M68 140 C46 147 32 158 30 168" fill="none" stroke="#F0776A" stroke-width="2.2" opacity=".8"/>' +
      '<path d="M142 140 C164 147 178 158 180 168" fill="none" stroke="#E8635C" stroke-width="2.2" opacity=".8"/>' +
    '</g>';
  }

  function charMarkup() {
    /* 全画面共用一套固定光源的渐变（userSpaceOnUse）：四层共用一个光心，
       不会像 objectBoundingBox 那样每层各自重算导致色斑拼接、高光乱跑 */
    var defs = '<defs><radialGradient id="gBody" cx="34%" cy="24%" r="86%">' +
      '<stop offset="0" style="stop-color:var(--light)"/>' +
      '<stop offset="46%" style="stop-color:var(--body)"/>' +
      '<stop offset="100%" style="stop-color:var(--dark)"/>' +
      '</radialGradient></defs>';
    return '<svg class="poop-svg" viewBox="0 0 210 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      defs + tiers() +
    '</svg>';
  }
  /* 色板：从 body 向 light / dark 混出四层，保证换皮肤时层次依旧成立 */
  function hexA(hex, a) {
    if (!hex || hex.charAt(0) !== '#') return hex || 'rgba(120,78,38,' + a + ')';
    var v = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((v >> 16) & 255) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',' + a + ')';
  }
  function mixHex(a, b, t) {
    var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    var r = Math.round(((A >> 16) & 255) * (1 - t) + ((B >> 16) & 255) * t);
    var g = Math.round(((A >> 8) & 255) * (1 - t) + ((B >> 8) & 255) * t);
    var bl = Math.round((A & 255) * (1 - t) + (B & 255) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function varsStyle(s) {
    return '--body:' + s.body + ';--dark:' + s.dark + ';--light:' + s.light + ';--blush:' + s.blush +
      ';--t1:' + mixHex(s.body, s.light, .5) + ';--t2:' + mixHex(s.body, s.light, .22) +
      ';--t3:' + s.body + ';--t4:' + mixHex(s.body, s.dark, .18) +
      ';--core:' + mixHex(s.body, s.dark, .34) + ';--glow:' + (s.glow || 'rgba(0,0,0,0)');
  }
  /* 舞台主体直接用皮肤立绘（和便便图鉴里同一张图），做到「挤的就是你选的那坨」 */
  /* 立绘从地面一点点堆上来：腿 → 身子 → 头 → 帽顶，四段各有停顿与落定感 */
  var SEG_CURVE = [[0, 0], [0.16, 30], [0.30, 30], [0.44, 47], [0.57, 47], [0.71, 78], [0.83, 78], [0.95, 104]];
  function segCl(g) {
    if (g <= 0) return 0;
    for (var i = 1; i < SEG_CURVE.length; i++) {
      if (g <= SEG_CURVE[i][0]) {
        var a = SEG_CURVE[i - 1], b2 = SEG_CURVE[i];
        var k = (g - a[0]) / (b2[0] - a[0]);
        k = 1 - Math.pow(1 - k, 2);
        return a[1] + (b2[1] - a[1]) * k;
      }
    }
    return 104;
  }
  /* 立绘按真实结构分成四段：底座/脚 → 身子 → 头 → 帽顶
     各段是整张画布大小的透明图，相邻两段在图像上重叠 12%，所以静止时像素完全重合、看不出任何接缝 */
  var LIVE_SEG = 4;
  var LIVE_BOX = {"candy":[[0.4792,0.9941],[0.2416,0.6773],[0.0237,0.4396],[0.0039,0.2218]],"classic":[[0.4802,0.9434],[0.2665,0.6584],[0.0705,0.4446],[0.0527,0.2487]],"diamond":[[0.4784,0.9902],[0.2421,0.6752],[0.0255,0.439],[0.0059,0.2224]],"dragon":[[0.4804,0.9395],[0.2685,0.657],[0.0743,0.4451],[0.0566,0.2509]],"galaxy":[[0.4812,0.9941],[0.2445,0.6785],[0.0275,0.4418],[0.0078,0.2248]],"ghost":[[0.4792,0.9941],[0.2416,0.6773],[0.0237,0.4396],[0.0039,0.2218]],"gold":[[0.4792,0.9941],[0.2416,0.6773],[0.0237,0.4396],[0.0039,0.2218]],"grape":[[0.4812,0.918],[0.2797,0.6492],[0.0949,0.4477],[0.0781,0.2629]],"ice":[[0.4788,0.9785],[0.2482,0.671],[0.0368,0.4404],[0.0176,0.229]],"jade":[[0.4791,0.9961],[0.2405,0.678],[0.0218,0.4394],[0.002,0.2207]],"lava":[[0.4802,0.9453],[0.2655,0.6591],[0.0687,0.4444],[0.0508,0.2476]],"mecha":[[0.4791,0.9961],[0.2405,0.678],[0.0218,0.4394],[0.002,0.2207]],"neon":[[0.4795,0.9863],[0.2456,0.6745],[0.0312,0.4405],[0.0117,0.2261]],"rainbow":[[0.4782,0.9941],[0.2401,0.6766],[0.0218,0.4385],[0.002,0.2202]],"shades":[[0.4802,0.9961],[0.242,0.6786],[0.0237,0.4405],[0.0039,0.2222]],"super":[[0.4791,0.9961],[0.2405,0.678],[0.0218,0.4394],[0.002,0.2207]],"void":[[0.4838,0.8789],[0.3015,0.6358],[0.1343,0.4534],[0.1191,0.2863]]};

  var LIVE_AT  = [0.00, 0.20, 0.42, 0.62];   /* 每段开始升起的成长节点 */
  var LIVE_SPAN = 0.26;                      /* 每段升起用的成长跨度 */
  function liveMarkup(s) {
    var out = '<div id="skinLive" class="skin-live" aria-hidden="true">';
    for (var k = 0; k < LIVE_SEG; k++) {
      out += '<img class="live-seg" data-ly="' + k + '" alt="" draggable="false" style="z-index:' + k +
        '" src="assets/art/lay2/' + skinArt(s) + '_' + k + '.webp">';
    }
    return out + '</div>';
  }
  function skinPreview(s) {
    var f = skinFilter(s);
    return '<img class="skin-pv" src="assets/art/s_' + skinArt(s) + '.webp"' +
      (f ? ' style="filter:' + f + '"' : '') + ' alt="" draggable="false" loading="lazy">';
  }

  /* ---- 落地屎：和玩家捏的完全同一坨（四段软体 + 脸 + 皮肤），飞出后堆在地上 ---- */
  /* 飞向镜头的那一坨：单颗圆润的立体屎球，脸放大、有高光，比落地那串更好看 */
  function flyMarkup(skin) {
    return '<svg class="poop-svg skin-' + skin.id + (skin.rainbow ? ' rainbow' : '') + '" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      '<g class="f-body">' +
        '<path d="M57 50 q-1 -16 10 -20 q9 -3 11 6" fill="none" stroke="var(--ink)" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M57 50 q-1 -16 10 -20 q9 -3 11 6" fill="none" stroke="var(--t2)" stroke-width="10.5" stroke-linecap="round"/>' +
        '<ellipse cx="60" cy="76" rx="40" ry="35" fill="var(--t3)" stroke="var(--ink)" stroke-width="1.9"/>' +
        '<ellipse cx="60" cy="71" rx="32" ry="27" fill="var(--t2)"/>' +
        '<ellipse cx="45" cy="55" rx="13" ry="8.6" fill="#FFFFFF" opacity=".4"/>' +
      '</g>' +
      '<g class="f-norm">' +
        '<ellipse cx="48" cy="67" rx="8.6" ry="9.2" fill="#FFF6E6" stroke="#2E1C0F" stroke-width="1.6"/>' +
        '<ellipse cx="72" cy="67" rx="8.6" ry="9.2" fill="#FFF6E6" stroke="#2E1C0F" stroke-width="1.6"/>' +
        '<ellipse cx="49" cy="69.4" rx="3.3" ry="3.7" fill="#2E1C0F"/>' +
        '<ellipse cx="73" cy="69.4" rx="3.3" ry="3.7" fill="#2E1C0F"/>' +
        '<circle cx="50.4" cy="67.2" r="1.3" fill="#fff"/><circle cx="74.4" cy="67.2" r="1.3" fill="#fff"/>' +
        '<ellipse cx="60" cy="88" rx="6.2" ry="7.4" fill="#3B2213"/>' +
        '<ellipse cx="30" cy="79" rx="8.2" ry="4.8" fill="var(--blush)" opacity=".6"/>' +
        '<ellipse cx="90" cy="79" rx="8.2" ry="4.8" fill="var(--blush)" opacity=".6"/>' +
        '<path d="M92 42 q3.6 7 0 9.8 -3.6-2.8 0-9.8z" fill="#9FD8F0" opacity=".92"/>' +
      '</g>' +
      '<g class="f-pain">' +
        '<path d="M38 62 l10 10 M48 62 l-10 10" stroke="#2E1C0F" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M72 62 l10 10 M82 62 l-10 10" stroke="#2E1C0F" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M52 86 q8 9 16 0 q-2 10 -16 0z" fill="#C4555A"/>' +
        '<ellipse cx="60" cy="95" rx="5" ry="4" fill="#E2797A"/>' +
        '<ellipse cx="30" cy="79" rx="9" ry="5.4" fill="var(--blush)" opacity=".72"/>' +
        '<ellipse cx="90" cy="79" rx="9" ry="5.4" fill="var(--blush)" opacity=".72"/>' +
      '</g>' +
      '<g class="f-dizzy">' +
        '<path d="M42 66 a5.4 5.4 0 1 1 5 -5.4 M47 63 a3 3 0 1 0 -3 3" fill="none" stroke="#2E1C0F" stroke-width="2.7" stroke-linecap="round"/>' +
        '<path d="M78 66 a5.4 5.4 0 1 0 -5 -5.4 M73 63 a3 3 0 1 1 3 3" fill="none" stroke="#2E1C0F" stroke-width="2.7" stroke-linecap="round"/>' +
        '<ellipse cx="60" cy="89" rx="7" ry="6" fill="#3B2213"/>' +
        '<path d="M52 97 q8 4 16 -1" fill="none" stroke="#E2797A" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      '</svg>';
  }

  function landedMarkup(skin) {
    return '<svg class="poop-svg skin-' + skin.id + (skin.rainbow ? ' rainbow' : '') + '" viewBox="0 0 210 210" xmlns="http://www.w3.org/2000/svg">' +
      capeMarkup() + tiers() + '</svg>';
  }
  /* 飞行体的 SVG 按皮肤缓存：一次挤多坨时不重复拼接几十个 SVG 节点 */
  var LM_CACHE = {};
  function cachedLandedMarkup(skin) {
    var k = skin.id + (skin.rainbow ? '|r' : '');
    return LM_CACHE[k] || (LM_CACHE[k] = landedMarkup(skin));
  }
  /* 一次挤压只量一次几何：getBoundingClientRect 会强制同步布局，连挤时是最贵的一步 */
  function pileGeo() {
    var pileEl = $('poopPile');
    if (!pileEl) return null;
    var pr = poop.getBoundingClientRect(), plr = pileEl.getBoundingClientRect();
    return { el: pileEl, pw: pileEl.clientWidth || 340, ph: pileEl.clientHeight || 300,
      x0: pr.left + pr.width / 2 - plr.left, y0: pr.top + pr.height * 0.5 - plr.top };
  }
  /* 堆形：平顶容器装满感（用户要求，别再堆成中间高的山挡住挤便便区）。
     6 层 × 10 坨 = 60 = PILE_MAX，顶面一样平、高度压低；
     列距 / 层距都小于坨尺寸，互相压叠看不到后面的缝；上层错开半格咬住下层。 */
  var PILE_COLS = 10, PILE_ROWS = 6;
  function pileSlot(i) {
    return { layer: Math.floor(i / PILE_COLS), col: i % PILE_COLS, n: PILE_COLS };
  }
  /* 落点洗牌：每层内列顺序打乱，但层仍自下而上填（不会凭空浮在半空）。
     每坨占唯一槽、铺满不留缝，冲水后重洗，避免「从左到右排队」的机械感。 */
  var PILE_ORDER = null;
  function pileOrder() {
    if (!PILE_ORDER) {
      PILE_ORDER = [];
      for (var L = 0; L < PILE_ROWS; L++) {
        var row = [];
        for (var c = 0; c < PILE_COLS; c++) row.push(L * PILE_COLS + c);
        for (var k = row.length - 1; k > 0; k--) {
          var j = Math.floor(Math.random() * (k + 1)), t = row[k]; row[k] = row[j]; row[j] = t;
        }
        PILE_ORDER = PILE_ORDER.concat(row);
      }
    }
    return PILE_ORDER;
  }
  var MERGE_CAP = 5, mergingCount = 0;   /* 同时在飞的「落进堆里被盖住」坨上限 */
  function spawnLandedPoop(skin, combo, dir, instant, geo, order) {
    /* 堆满后仍放几坨飞出来：保持挤压的飞出反馈，但落地就沉进堆里被盖住、立即消失，
       不进 landed、不淘汰老坨、也不会无限膨胀（用户要的「自然一点」）。 */
    var merged = !instant && landed.length >= PILE_MAX;
    if (merged && mergingCount >= MERGE_CAP) return null;
    var g = geo || pileGeo();
    if (!g) return;
    var pile = g.el, pw = g.pw, ph = g.ph, x0 = g.x0, y0 = g.y0;
    var ord = merged ? (order || 0) % MERGE_CAP : (order || 0);
    /* 满堆飞出的坨落在堆体任意位置（会被前排盖住）；普通坨按洗牌后的槽序落点，左右不再排队 */
    var i = merged ? Math.floor(Math.random() * PILE_MAX) : pileOrder()[landed.length];
    var slot = pileSlot(i), layer = slot.layer, col = slot.col, n = slot.n;
    /* 上层错开半格咬住下层，列距小于坨宽 → 互相压叠看不到后面的缝 */
    var stagger = layer % 2 ? 0.5 : 0;
    var step = pw * 0.78 / PILE_COLS;
    var sz = Math.max(20, 46 - layer + (Math.random() - .5) * 6);
    var x1 = Math.max(sz / 2, Math.min(pw - sz / 2,
      pw * 0.5 + (col - (n - 1) / 2 + stagger) * step + (Math.random() - .5) * 7));
    /* 层距压低（ph*0.06）、只 6 层：堆顶不再耸到角色面前挡操作区 */
    var y1 = Math.max(6, ph - 26 - layer * (ph * 0.06) + (Math.random() - .5) * 6);
    var rot = (Math.random() - .5) * 22 + (dir || 0) * 8;
    /* 真抛物线：每坨起跳高度略有差异，落地时间自然错开 */
    var g0 = 2100, rise = 62 + Math.random() * 46 + ord * 6;
    var vy0 = -Math.sqrt(2 * g0 * rise);
    var disc = vy0 * vy0 - 2 * g0 * (y0 - y1);
    var T = (-vy0 + Math.sqrt(disc)) / g0;
    if (!(T > .2 && T < 1.4)) T = .7;
    var vx = (x1 - x0) / T;
    /* 一次多坨：约 90ms 一坨依次发射；满堆的吞没坨节奏更紧一点 */
    var delay = instant ? 0 : ord * (merged ? 0.06 : 0.09);
    var el = document.createElement('div');
    el.className = 'landed-poop' + (combo >= 8 ? ' hot' : '') + (instant ? ' instant' : '') +
      (delay > 0 ? ' waiting' : '');
    el.style.cssText = varsStyle(skin) +
      /* 前排（下层）盖住后排（上层）底部：i 越小越靠前排，z 越高，看不到后面的缝 */
      ';width:' + sz + 'px;height:' + sz + 'px;z-index:' + (10 + (PILE_MAX - i)) +
      ';--rot:' + rot.toFixed(1) + 'deg;--flydur:' + T.toFixed(3) + 's;';
    /* 空中是「和挤压时同一个 SVG 形象」，落地才换成便便皮肤插画。
       instant（读档/挂机补坨）直接是落地态，不用生成那棵大 SVG，省下常驻节点。 */
    el.innerHTML = '<div class="poop-inner">' + (instant ? '' : cachedLandedMarkup(skin)) +
      '<img class="landed-img" alt="" draggable="false" src="assets/art/s_' + skinArt(skin) + '.webp"' +
        (skinFilter(skin) ? ' style="filter:' + skinFilter(skin) + '"' : '') + '></div>';
    if (instant) el.classList.add('landed');
    /* 恢复存档时没有 flyer 驱动，直接落到目标点，否则全部叠在角色脚下 */
    el.style.transform = 'translate(' + ((instant ? x1 : x0) - sz / 2).toFixed(1) + 'px,' +
      ((instant ? y1 : y0) - sz / 2).toFixed(1) + 'px)';
    pile.appendChild(el);
    if (merged) {
      /* 不进 landed：落地就被堆吞掉，整堆数量不变 */
      mergingCount++;
      flyers.push({ el: el, x0: x0, y0: y0, vx: vx, vy0: vy0, g: g0,
        t: 0, T: T, sz: sz, delay: delay, merged: true });
    } else {
      landed.push(el);
      if (!instant) flyers.push({ el: el, x0: x0, y0: y0, vx: vx, vy0: vy0, g: g0,
        t: 0, T: T, sz: sz, delay: delay });
    }
    return el;
  }
  function clearLanded() {
    var pile = $('poopPile');
    if (pile) pile.innerHTML = '';
    landed.length = 0; flyers.length = 0; mergingCount = 0;
    PILE_ORDER = null;   /* 每冲一次水重新洗牌，下一堆落点又不一样 */
  }
  /* 把便池补到应有坨数（读档 / 便灵挂机结算都用）：只增量追加，不清空重摆。
     旧版 applyAuto 会 clearLanded + restorePile，整堆闪一下重出现，也是「诡异消失」来源。 */
  function syncPile() {
    var pile = $('poopPile');
    if (pile && pile.classList.contains('flushing')) return;  /* 冲水动画期间别往里补 */
    var skin = skinById(curSkin);
    var target = Math.min(toilet, visualCap());
    if (landed.length >= target) return;
    var geo = pileGeo();
    for (var i = landed.length; i < target; i++) spawnLandedPoop(skin, 0, 0, true, geo, 0);
  }
  /* 刷新后把存档里的便池坨数原样摆回去，不播飞出动画 */
  function restorePile() { syncPile(); }

  /* ============================================================
     小屎崽助手：墙钟结算 + 离线补算 + 视觉状态
     ============================================================ */
  var helperEl = $('helper'), helperRing = $('helperRing'), helperTime = $('helperTime'), helperBubble = $('helperBubble');
  var helperPopTimer = null;
  function fmtDur(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60);
    s = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function helperPop(text) {
    if (!helperEl) return;
    helperBubble.textContent = text || '';
    helperEl.classList.remove('pop'); void helperEl.offsetWidth; helperEl.classList.add('pop');
    helperEl.classList.remove('squeeze'); void helperEl.offsetWidth; helperEl.classList.add('squeeze');
    clearTimeout(helperPopTimer);
    helperPopTimer = setTimeout(function () { helperEl.classList.remove('pop', 'squeeze'); }, 900);
  }
  function helperShouldShow() {
    /* 只展示当前装备的那只便灵；没装备/未获得就不出现 */
    if (!spiritOn || !curSkin || !unlocked(skinById(curSkin))) return false;
    /* 刚进来（引导没做完）或没登录时也不展示，避免和「按住中间」混淆 */
    return !!tutDone && !!(window.CloudAuth && CloudAuth.me && CloudAuth.me());
  }
  function syncHelperVisible() {
    if (!helperEl) return;
    helperEl.classList.toggle('hide', !helperShouldShow());
  }
  function updateHelper() {
    if (!helperEl) return;
    syncHelperVisible();
    var hName = $('helperName');
    if (hName) {
      var cnt = helperCount();
      var txt = charName(curSkin) + (cnt > 1 ? ' ×' + cnt : '');
      if (hName.textContent !== txt) hName.textContent = txt;
    }
    var full = toilet >= vesselCap();
    helperEl.classList.toggle('off', !autoOn);
    helperEl.classList.toggle('full', autoOn && full);
    if (!autoOn) { helperTime.textContent = '已休息'; helperRing.style.setProperty('--p', '0deg'); return; }
    if (full) { helperTime.textContent = '容器满了'; helperRing.style.setProperty('--p', '360deg'); return; }
    var elapsed = Math.max(0, Date.now() - lastAutoAt);
    var p = ((elapsed % autoIntervalMs) / autoIntervalMs) * 360;
    helperRing.style.setProperty('--p', p.toFixed(1) + 'deg');
    var step = autoStep();
    helperTime.textContent = '下坨 ' + fmtDur(step - (elapsed % step));
  }
  /* 启动阶段：云登录/云存档还没就绪，登录态、背包都可能是「假空」。
     此时绝不结算离线、更不许把 lastAutoAt 刷成 now（会把离线收益永久吃掉），
     等 bootGate 打开（云拉取完成）后再补算并弹卡。 */
  var bootSyncing = true;

  /* ============================================================
     运行记录 / 离线纪事：所有自动推进都写同一份结构化档案。
     老档没有这些字段时只补默认值，不碰原有存档主体。
     ============================================================ */
  var EVENT_LOG_MAX = 200, OFFLINE_REPORT_MAX = 20, OFFLINE_GROUP_MAX = 50;
  var eventLog = [], offlineReports = [], pendingOfflineReport = null;
  function normalizeEventLog(arr) {
    if (!Array.isArray(arr)) return [];
    var seen = {}, out = [];
    arr.forEach(function (e) {
      if (!e || typeof e !== 'object' || Array.isArray(e)) return;
      var kind = String(e.kind || 'system').slice(0, 24);
      var title = String(e.title || '').slice(0, 80);
      var detail = String(e.detail || '').slice(0, 240);
      var t = clampInt(numOf(e.t), 0, RES_MAX);
      var id = String(e.id || ('evt-' + t + '-' + kind + '-' + out.length)).slice(0, 120);
      if (seen[id]) return;
      seen[id] = 1;
      out.push({ id: id, t: t, kind: kind, title: title, detail: detail, data: (e.data && typeof e.data === 'object' && !Array.isArray(e.data)) ? e.data : {} });
    });
    out.sort(function (a, b) { return a.t - b.t; });
    return out.slice(-EVENT_LOG_MAX);
  }
  function normalizeOfflineReports(arr) {
    if (!Array.isArray(arr)) return [];
    var seen = {}, out = [];
    arr.forEach(function (r) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) return;
      var id = String(r.id || ('off-' + numOf(r.to))).slice(0, 120);
      if (seen[id]) return;
      seen[id] = 1;
      var groups = {};
      ['auto', 'explore', 'craft', 'coop'].forEach(function (g) {
        var list = (r.groups && Array.isArray(r.groups[g])) ? r.groups[g] : [];
        groups[g] = list.filter(function (x) { return x && typeof x === 'object'; }).slice(0, OFFLINE_GROUP_MAX).map(function (x) {
          return { t: clampInt(numOf(x.t), 0, RES_MAX), title: String(x.title || '').slice(0, 80), detail: String(x.detail || '').slice(0, 240) };
        });
      });
      var from = clampInt(numOf(r.from), 0, RES_MAX), to = clampInt(numOf(r.to), 0, RES_MAX);
      out.push({ id: id, from: from, to: to, awayMs: clampInt(numOf(r.awayMs), 0, RES_MAX),
        countedMs: clampInt(numOf(r.countedMs), 0, RES_MAX),
        summary: String(r.summary || '离线期间自动推进完成').slice(0, 120), groups: groups });
    });
    out.sort(function (a, b) { return a.to - b.to; });
    return out.slice(-OFFLINE_REPORT_MAX);
  }
  function mergeRecordLists(a, b, max) {
    var seen = {}, out = [];
    [].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []).forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var key = String(e.id || JSON.stringify(e));
      if (seen[key]) return;
      seen[key] = 1; out.push(e);
    });
    out.sort(function (x, y) { return numOf(x.t || x.from) - numOf(y.t || y.from); });
    return out.slice(-max);
  }
  function eventPush(kind, title, detail, data, dedupe) {
    var t = Date.now();
    var id = dedupe ? ('evt-' + String(dedupe).replace(/[^a-zA-Z0-9:_-]/g, '') + '-' + t) :
      ('evt-' + t + '-' + Math.random().toString(36).slice(2, 8));
    for (var i = 0; i < eventLog.length; i++) if (eventLog[i].id === id) return eventLog[i];
    var e = { id: id, t: t, kind: String(kind || 'system').slice(0, 24), title: String(title || '').slice(0, 80),
      detail: String(detail || '').slice(0, 240), data: (data && typeof data === 'object' && !Array.isArray(data)) ? data : {} };
    eventLog.push(e);
    if (eventLog.length > EVENT_LOG_MAX) eventLog.splice(0, eventLog.length - EVENT_LOG_MAX);
    return e;
  }
  function eventRecordEntry(e) { return e ? { t: e.t, title: e.title, detail: e.detail } : null; }
  function offlineReportBegin() {
    var now = Date.now();
    var from = Math.min(numOf(lastAutoAt) || now, numOf(exploreData && exploreData.lastAt) || now, now);
    pendingOfflineReport = { id: 'off-' + now + '-' + Math.random().toString(36).slice(2, 6),
      from: from, to: now, awayMs: 0, countedMs: 0, summary: '离线期间自动推进完成',
      groups: { auto: [], explore: [], craft: [], coop: [] } };
  }
  function offlineReportDelay(ms) {
    if (!pendingOfflineReport) return;
    var t = clampInt(numOf(ms), 0, Date.now());
    if (t > 0 && t < pendingOfflineReport.from) pendingOfflineReport.from = t;
  }
  function offlineReportAdd(group, entry) {
    if (!pendingOfflineReport || !entry || ['auto', 'explore', 'craft', 'coop'].indexOf(group) < 0) return;
    var list = pendingOfflineReport.groups[group];
    if (!list) return;
    list.push(entry);
    if (list.length > OFFLINE_GROUP_MAX) list.splice(0, list.length - OFFLINE_GROUP_MAX);
  }
  function offlineReportFinish(res) {
    var rep = pendingOfflineReport;
    if (!rep) return null;
    rep.to = Date.now();
    rep.awayMs = Math.max(0, rep.to - rep.from);
    rep.countedMs = clampInt(numOf(res && res.countedMs), 0, RES_MAX);
    var count = rep.groups.auto.length + rep.groups.explore.length + rep.groups.craft.length + rep.groups.coop.length;
    if (rep.awayMs < 60000 && !(res && res.made) && !count) { pendingOfflineReport = null; return null; }
    offlineReports.push(rep);
    if (offlineReports.length > OFFLINE_REPORT_MAX) offlineReports.splice(0, offlineReports.length - OFFLINE_REPORT_MAX);
    var ev = eventPush('offline', '离线纪事已归档',
      '离线 ' + fmtAway(rep.awayMs) + ' · 记录 ' + count + ' 条自动推进', { id: rep.id }, 'offline:' + rep.id);
    pendingOfflineReport = null;
    persist();
    return ev;
  }
  function fmtLogTime(t) {
    var d = new Date(clampInt(numOf(t), 0, RES_MAX));
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  /* made = 本次补出的坨数；clamped = 离线时长撞到上限 */
  function settleAuto() {
    var now = Date.now();
    if (bootSyncing) return { made: 0, clamped: false, full: false, clipped: false, awayMs: now - lastAutoAt, countedMs: 0, capMs: autoOfflineMs, deferred: true };
    /* 小屎崽没露面时不产出，免得引导期间容器被偷偷填满 */
    if (!helperShouldShow()) {
      var away = Math.max(0, now - lastAutoAt);
      lastAutoAt = now;
      return { made: 0, clamped: false, full: false, clipped: false, awayMs: away, countedMs: 0, capMs: autoOfflineMs, paused: true };
    }
    var elapsed = now - lastAutoAt;
    if (!isFinite(elapsed) || elapsed < 0) { elapsed = 0; lastAutoAt = now; }  /* 用户改过系统时间 */
    var awayMs = elapsed;                 /* 真实离开时长，结算卡要用 */
    var clamped = elapsed > autoOfflineMs;
    if (clamped) elapsed = autoOfflineMs;
    if (spiritAutoFlushLv() && toilet >= vesselCap()) maybeAutoFlush();
    var room = Math.max(0, vesselCap() - toilet);
    if (!autoOn || room === 0) {
      if (!holdSince) { holdSince = now; persist(); }   /* 暂停期间冻结进度，不清零 */
      return { made: 0, clamped: false, full: true, clipped: false, awayMs: awayMs, countedMs: 0, capMs: autoOfflineMs };
    }
    if (holdSince) {                       /* 恢复时把暂停时长补回基线，倒计时接着走 */
      lastAutoAt += Math.max(0, now - holdSince);
      holdSince = 0;
      persist();
    }
    lifeAutoMs = clampInt(lifeAutoMs + elapsed, 0, RES_MAX);
    /* .113 倍率连乘会出浮点；入账走 clampInt 截断，提示却显示原值，会出现长小数且账实不符。
       从源头把 made 取整，保证「实际入袋 == 提示数字」。 */
    var step = autoStep(), n = Math.floor(elapsed / step) * helperCount() * (1 + helperYieldLv()) * rbYieldMul() * idleTechMul() * foodWindowMul(lastAutoAt, now), made = Math.floor(Math.min(n, room));
    if (made > 0) {
      var steal = backlineOf(curSkin).eff.steal;
      if (steal > 0 && Math.random() < steal) {
        addItem('shards', 1);
        helperPop('偷偷吃掉一口，吐出 1 枚塔碎片');
      }
      addToilet(made, curSkin);
      /* 被容量截断：不保留零散进度，冲水/扩容后重新计时 */
      lastAutoAt = made < n ? now : now - (elapsed % step);
      persist();
      maybeAutoFlush();
    } else if (clamped) {
      lastAutoAt = now - (elapsed % step);
    }
    return { made: made, clamped: clamped, full: false, clipped: made < n, awayMs: awayMs, countedMs: elapsed, capMs: autoOfflineMs };
  }
  function autoMsg(res) {
    return '便灵' + (helperCount() > 1 ? '×' + helperCount() : '') + '趁你不在挤了 ' + fmt(res.made) + ' 坨' +
      (res.clamped ? '（离线最多 ' + Math.round(autoOfflineMs / 60000) + ' 分钟）' : '');
  }
  function applyAuto(res, quiet) {
    if (!res.made) { updateHelper(); return; }
    helperPop(res.made > 1 ? '咔嚓' : '噗');
    if (res.made > 1) {
      syncPile();   /* 增量补坨，不再整堆清空重摆 */
      if (!quiet) {
        toast(autoMsg(res));
        banner('后勤便灵代班 · +' + fmt(res.made));
        var rc = anchor(); ring(rc.x, rc.y + 10, 20, 'rgba(255,205,120,.95)', 6, 420, 1);
      }
    } else {
      setTimeout(function () { spawnLandedPoop(skinById(curSkin), 0, 0, false); render(); }, 300);
      if (!quiet) toast('便灵帮你挤了 1 坨');
    }
    render();
  }
  function autoTick(quiet) {
    if (document.hidden) return null;   /* 后台不逐次结算，否则节流轮询会把离开时间吃掉、弹不出卡 */
    var res = settleAuto(); applyAuto(res, quiet); return res;
  }

  /* ---- 离线归来结算卡：极简，只显示离开时长和收益 ---- */
  var lastOfflineRes = null;
  function fmtAway(ms) {
    var s = Math.floor(Math.max(0, ms) / 1000), h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (h > 0) return h + ' 小时 ' + m + ' 分';
    if (m > 0) return m + ' 分 ' + sec + ' 秒';
    return sec + ' 秒';
  }
  function fmtCap(ms) {
    var m = Math.round(ms / 60000);
    if (m >= 60) return (Math.round(m / 6) / 10) + ' 小时';
    return m + ' 分钟';
  }
  function renderOfflineCard() {
    var res = lastOfflineRes; if (!res) return;
    $('offMade').innerHTML = '+' + fmt(res.made) + ' 坨<small>这次离线收获</small>';
    $('offAway').textContent = fmtAway(res.awayMs);
    var rec = $('offRecord');
    if (rec) rec.textContent = offlineReports.length ? (offlineReports.length + ' 次') : '本次未归档';
  }
  function chronicleGroupHtml(groups) {
    var labels = { auto: '自动产出', explore: '自动探索', craft: '自动制作', coop: '组队探索' };
    var html = '';
    ['auto', 'explore', 'craft', 'coop'].forEach(function (g) {
      var list = groups[g] || [];
      if (!list.length) return;
      html += '<div class="chronicle-group"><h3>' + labels[g] + ' · ' + list.length + '</h3>';
      list.forEach(function (x) {
        html += '<div class="chronicle-item"><span class="chronicle-time">' + esc(fmtLogTime(x.t)) + '</span>' +
          '<b>' + esc(x.title || labels[g]) + '</b><span>' + esc(x.detail || '') + '</span></div>';
      });
      html += '</div>';
    });
    return html;
  }
  function renderChronicle() {
    var box = $('chronicleList'); if (!box) return;
    if (!offlineReports.length && !eventLog.length) {
      box.innerHTML = '<div class="chronicle-empty">还没有运行记录。离线一会儿或开启自动探索后再回来看看。</div>';
      return;
    }
    var html = '';
    offlineReports.slice().reverse().forEach(function (r, i) {
      html += '<section class="chronicle-report"><div class="chronicle-head"><b>' +
        (i === 0 ? '最近一次离线' : '离线 ' + fmtLogTime(r.to)) + '</b><span>' + esc(fmtAway(r.awayMs)) + '</span></div>' +
        '<p class="chronicle-summary">' + esc(r.summary || '离线期间自动推进完成') + '</p>' +
        chronicleGroupHtml(r.groups || {}) + '</section>';
    });
    var recent = eventLog.slice(-20).reverse().filter(function (e) { return e.kind !== 'offline'; });
    if (recent.length) {
      html += '<section class="chronicle-report"><div class="chronicle-head"><b>最近运行记录</b><span>' + recent.length + ' 条</span></div>';
      recent.forEach(function (e) {
        html += '<div class="chronicle-item"><span class="chronicle-time">' + esc(fmtLogTime(e.t)) + '</span>' +
          '<b>' + esc(e.title || e.kind) + '</b><span>' + esc(e.detail || '') + '</span></div>';
      });
      html += '</section>';
    }
    box.innerHTML = html;
  }
  function openChronicle() {
    renderChronicle();
    if ($('chronicleOverlay')) $('chronicleOverlay').classList.add('show');
  }
  function maybeShowOfflineCard(res) {
    if (!res || !autoOn) return;
    var away = res.awayMs || 0;
    if (away < 60000 || !(res.made > 0 || res.clamped || res.full)) return;
    lastOfflineRes = res;
    render(); renderOfflineCard();   /* 补算后的容器数字要先刷 */
    setTimeout(function () { $('offlineOverlay').classList.add('show'); }, 460);
  }
  $('offClose').onclick = function () { $('offlineOverlay').classList.remove('show'); };
  if ($('offChronicle')) $('offChronicle').onclick = function () { openChronicle(); };
  if ($('chronicleClose')) $('chronicleClose').onclick = function () { $('chronicleOverlay').classList.remove('show'); };
  if ($('chronicleOverlay')) $('chronicleOverlay').addEventListener('click', function (e) { if (e.target === this) $('chronicleClose').click(); });
  $('offlineOverlay').addEventListener('click', function (e) { if (e.target === this) $('offClose').click(); });

  /* 一坨飞走后，原地回到初始种子状态，等待玩家重新捏下一坨 */
  function resetToSeed() {
    pile = 0; pq = 0; drop = 0; lastPile = -1; lastGrow = -1;
    for (var i = 0; i < T.length; i++) {
      var t = T[i]; t.oy = 0; t.vo = 0; t.sq = 1; t.vs = 0; t.lx = 0; t.vl = 0; t.rot = 0; t.vr = 0;
    }
    waveQ.length = 0;
    ch.sx = 1; ch.sy = 1; ch.vx = 0; ch.vy = 0; ch.rot = 0; ch.vr = 0;
  }

  function applySkin(flash) {
    var s = skinById(curSkin);
    var svg = $('poop').querySelector('.poop-svg');
    svg.setAttribute('style', varsStyle(s));
    svg.setAttribute('class', 'poop-svg skin-' + s.id + (s.rainbow ? ' rainbow' : ''));
    Array.prototype.forEach.call(svg.querySelectorAll('.sd'), function (nd) {
      nd.style.display = nd.getAttribute('data-skin') === s.id ? 'inline' : 'none';
    });
    var holder = $('poop');
    /* 只补一个发光变量，别用 cssText 覆盖：会冲掉水线遮罩用的 --msk/--mend */
    holder.style.setProperty('--glow', s.glow || s.light || s.body);
    if (s.glow) holder.classList.add('glow-on'); else holder.classList.remove('glow-on');
    /* 稀有度特效：普通不加、稀有光晕、史诗光环、传说双环+环绕粒子 */
    var rfx = $('rarFx');
    if (rfx) {
      var rar = skinRarity(s.id);
      rfx.className = 'rar rar-' + rar + (rar >= 2 ? ' on' : '');
      rfx.style.setProperty('--glow', s.glow || s.light || s.body);
      rfx.style.setProperty('--body', s.body);
      /* 传说再多一层上浮光粒 */
      if (rar >= 4 && !rfx.querySelector('.rar-rise')) {
        var rise = document.createElement('div');
        rise.className = 'rar-rise';
        for (var ri = 0; ri < 9; ri++) {
          var m = document.createElement('i');
          m.style.left = (8 + ri * 10.5 + (ri % 2 ? 4 : 0)) + '%';
          m.style.animationDelay = (-0.42 * ri) + 's';
          m.style.animationDuration = (3.0 + (ri % 3) * 0.55) + 's';
          rise.appendChild(m);
        }
        rfx.appendChild(rise);
      } else if (rar < 4) {
        var oldRise = rfx.querySelector('.rar-rise');
        if (oldRise) oldRise.remove();
      }
    }
    var live = $('skinLive');
    if (live) {
      live.style.filter = skinFilter(s);
      var segs = live.querySelectorAll('.live-seg');
      for (var si2 = 0; si2 < segs.length; si2++) segs[si2].src = 'assets/art/lay2/' + skinArt(s) + '_' + si2 + '.webp';
    }
    var hot = s.glow && (s.id === 'lava' || s.id === 'dragon' || s.id === 'void' || s.id === 'neon' || s.id === 'galaxy' || s.id === 'mecha');
    holder.classList.toggle('heat-on', !!hot);
    var ggl = $('groundGlow');
    if (ggl) {
      ggl.style.setProperty('--gglow', s.glow || hexA(s.light, .62));
      /* 不再给每只便便都垫一块棕色圆斑（静止时看着像个地洞），只有发光皮肤才有 */
      ggl.classList.toggle('on', !!s.glow);
    }
    if (chargeFill) chargeFill.style.background =
      'linear-gradient(90deg,' + s.light + ' 0%,' + s.body + ' 58%,' + s.dark + ' 100%)';
    holder.classList.add('art');
    var helperBody = $('helperBody');
    if (helperBody) {
      helperBody.innerHTML = '<img class="helper-img" alt="" draggable="false" src="assets/art/s_' + skinArt(s) + '.webp"' +
        (skinFilter(s) ? ' style="filter:' + skinFilter(s) + '"' : '') + '>';
      helperBody.setAttribute('style', varsStyle(s));
    }
    if (flash) {
      var c = anchor();
      ring(c.x, c.y, 26, 'rgba(255,255,255,.95)', 5);
      pulse();
    }
  }

  /* ============================================================
     2. 状态
     ============================================================ */
  var SAVE_KEY = 'ls_save_v1';
  var TECH_COLLAPSE_KEY = 'ls_tech_collapsed';
  /* 重置后的护栏：跳过旧云档/旧云榜回灌，直到空档/清榜真正成功 */
  var RESET_GUARD_KEY = 'ls_reset_best_guard';
  var RESET_CLOUD_GUARD_KEY = 'ls_reset_cloud_guard';
  var VESSELS = (window.LS_CONFIG && window.LS_CONFIG.VESSELS) || [];
  if (!VESSELS.length) VESSELS = [{ name:'夜壶', short:'夜壶', cap:5, need:0, verb:'倒', label:'倒夜壶', icon:'🏺', fx:'ripple' }];
  var CLOG = (window.LS_CONFIG && window.LS_CONFIG.CLOG) || {};
  var techActive = 'squeeze', techCollapsed = {}, techOpen = {};
  try { techCollapsed = JSON.parse(localStorage.getItem(TECH_COLLAPSE_KEY) || '{}') || {}; } catch (e) { techCollapsed = {}; }
  function persistTechCollapsed() {
    try { localStorage.setItem(TECH_COLLAPSE_KEY, JSON.stringify(techCollapsed)); } catch (e) {}
  }
  var bag = 0, toilet = 0, lv = 1, best = 0, cloudOn = false, saveTimer = null;
  /* 生涯计数：任务用，只增不减 */
  var lifeCraft = 0, lifeBattle = 0, lifeExploreKills = 0, lifeBossRepeat = 0, lifeAutoMs = 0;
  var craftPlan = { rid: null, left: 0, done: 0 };
  /* 七日签到：累计签到（不要求连续），每天一次 */
  var signin = { last: '', days: 0 };

  /* ===== .119 留存第二曲线：回归礼包 + 每日限时补给 ===== */
  /* 回归礼包按「真实离开天数」分三档，只取最高一档、不叠加，避免长时间流失后一次灌满背包。
     pending 让资格在玩家回来后一直保留到领取，防止「回来当天没点、第二天就没了」。 */
  var RETURN_TIERS = [
    { id:'r14', min:14, title:'久别重逢', reward:{ brilliant:6, raw:3000, items:{ gearbox:1, wishcoin:1, crystal:1 } } },
    { id:'r7',  min:7,  title:'欢迎回来', reward:{ brilliant:3, raw:1200, items:{ gearbox:1, towerkey:2 } } },
    { id:'r2',  min:2,  title:'回来就好', reward:{ brilliant:1, raw:400,  items:{ shards:2 } } }
  ];
  var returnGift = { last:'', tier:'', pending:'' };
  var lastOfflineAwayMs = 0;
  function returnTierFor(awayMs) {
    var days = Math.floor(clampInt(numOf(awayMs), 0, RES_MAX) / 86400000);
    for (var i = 0; i < RETURN_TIERS.length; i++) if (days >= RETURN_TIERS[i].min) return RETURN_TIERS[i];
    return null;
  }
  function returnTierById(id) {
    var t = null;
    RETURN_TIERS.forEach(function (x) { if (x.id === id) t = x; });
    return t;
  }
  /* 由启动结算写入资格：必须真的离线 ≥2 天，且今天没领过 */
  function returnGiftOnBoot(awayMs) {
    lastOfflineAwayMs = clampInt(numOf(awayMs), 0, RES_MAX);
    var t = returnTierFor(lastOfflineAwayMs);
    if (t && returnGift.last !== todayKey()) {
      /* 只升不降：7 天档资格不会被随后的 1 天离线冲掉 */
      var old = returnTierById(returnGift.pending);
      if (!old || t.min > old.min) returnGift.pending = t.id;
    }
    return returnGift.pending || '';
  }
  function returnReady() { return !!(returnGift.pending && returnGift.last !== todayKey()); }
  function claimReturnGift() {
    if (!returnReady()) return false;
    var t = returnTierById(returnGift.pending);
    if (!t) { returnGift.pending = ''; return false; }
    applyReward(t.reward);
    returnGift.last = todayKey();
    returnGift.tier = t.id;
    returnGift.pending = '';
    banner('欢迎回来 · ' + t.title);
    sfxUnlock();
    toast('回归礼包已到账 · ' + taskRewardText({ reward: t.reward }));
    persist(); renderTaskPanel(); renderBagPanel(); renderSkins(); updateRailTaskCount(); renderLive();
    return true;
  }

  /* 每日限时补给：两个固定时间窗，无需做任务，在线即可领；跨天/改本地时间都不能重复 */
  var TIME_GIFT_KEY = 'ls_time_gift_v1';
  var TIME_WINDOWS = [
    { id:'noon', name:'午间补给', from:11, to:14, reward:{ raw:200, items:{ flush:1 } } },
    { id:'eve',  name:'晚间补给', from:18, to:21, reward:{ raw:300, items:{ shards:2 } } }
  ];
  var timeGift = { day:'', got:{} };
  /* 只在本地存「哪天领过哪一段」，跨天由 timeGiftEnsureDay 清零；不进云档，避免跨设备各自刷一份 */
  try {
    var _tg = JSON.parse(localStorage.getItem(TIME_GIFT_KEY) || 'null');
    if (_tg && typeof _tg === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(_tg.day || '')) {
      timeGift.day = _tg.day;
      if (_tg.got && typeof _tg.got === 'object') {
        TIME_WINDOWS.forEach(function (w) { if (_tg.got[w.id]) timeGift.got[w.id] = 1; });
      }
    }
  } catch (e) {}
  function saveTimeGift() { try { localStorage.setItem(TIME_GIFT_KEY, JSON.stringify(timeGift)); } catch (e) {} }
  function timeGiftEnsureDay() {
    var k = todayKey();
    if (timeGift.day !== k) { timeGift.day = k; timeGift.got = {}; saveTimeGift(); }
  }
  function timeWindowState(w) {
    timeGiftEnsureDay();
    if (timeGift.got[w.id]) return 'got';
    var h = new Date().getHours();
    return (h >= w.from && h < w.to) ? 'open' : 'wait';
  }
  function claimTimeGift(id) {
    var w = null;
    TIME_WINDOWS.forEach(function (x) { if (x.id === id) w = x; });
    if (!w || timeWindowState(w) !== 'open') return false;
    timeGift.got[w.id] = 1;
    saveTimeGift();
    applyReward(w.reward);
    sfxUnlock();
    toast(w.name + '已到账 · ' + taskRewardText({ reward: w.reward }));
    renderTaskPanel(); renderBagPanel(); updateRailTaskCount(); renderLive();
    return true;
  }

  /* .110 激励视频变现：统一激励位 + 每日防刷（平台适配层在广告区） */
  var REWARD_SLOTS = [
    { id:'wish',   icon:'wish',  name:'免费结伴',  desc:'看一段视频，免费结伴 1 次（不花璀璨）', limit:3 },
    { id:'idle',   icon:'heap',  name:'挂机加成',  desc:'看一段视频，领取 10 分钟挂机产出',      limit:3 },
    { id:'revive', icon:'flask', name:'战斗复活',  desc:'看一段视频，领取复活药水 ×1',           limit:2 },
    { id:'signin', icon:'star',  name:'签到翻倍',  desc:'今日已签到时，看一段视频再领一份奖励',  limit:1 }
  ];
  var rewardDaily = { day:'', used:{} };  /* { day:YYYY-MM-DD, used:{ slot:n } } 跨天自动清零 */
  function rewardSlot(id) { var s = null; REWARD_SLOTS.forEach(function (x) { if (x.id === id) s = x; }); return s; }
  function rewardAdEnsureDay() {
    var k = todayKey();
    if (rewardDaily.day !== k) { rewardDaily.day = k; rewardDaily.used = {}; }
  }
  function rewardAdLeft(id) {
    rewardAdEnsureDay();
    var s = rewardSlot(id), lim = s ? s.limit : 0;
    return Math.max(0, lim - clampInt(rewardDaily.used[id] || 0, 0, lim));
  }
  function rewardReadyCount() {
    rewardAdEnsureDay();
    var n = 0;
    REWARD_SLOTS.forEach(function (s) { if (rewardAdLeft(s.id) > 0) n++; });
    return n;
  }

  /* .109 成就墙：永久成就领取记录；周常：按自然周重置，进度用「本周基线差值」算，零埋点 */
  var achClaimed = {};
  var WEEK_BASE_KEYS = ['craft', 'battle', 'exploreKills', 'bossRepeat', 'towerBest', 'wish'];
  function freshWeekly() {
    var base = {};
    WEEK_BASE_KEYS.forEach(function (k) { base[k] = 0; });
    return { wk: weekKey(), base: base, claimed: {} };
  }
  var weekly = freshWeekly();
  function weekKey() {
    var d = new Date(), th = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = th.getUTCDay() || 7;                       /* 周一=1，周日=7 */
    th.setUTCDate(th.getUTCDate() + 4 - day);            /* 移到本周四 */
    var y = th.getUTCFullYear(), y0 = new Date(Date.UTC(y, 0, 1));
    var w = Math.ceil((((th - y0) / 86400000) + 1) / 7);
    return y + '-W' + (w < 10 ? '0' : '') + w;
  }
  function weekNow(k) {
    if (k === 'craft') return lifeCraft;
    if (k === 'battle') return lifeBattle;
    if (k === 'exploreKills') return lifeExploreKills;
    if (k === 'bossRepeat') return lifeBossRepeat;
    if (k === 'towerBest') return towerBest;
    if (k === 'wish') return wishTotal;
    return 0;
  }
  function ensureWeek() {
    var wk = weekKey();
    if (weekly && weekly.wk === wk) return;
    var base = {};
    WEEK_BASE_KEYS.forEach(function (k) { base[k] = weekNow(k); });
    weekly = { wk: wk, base: base, claimed: {} };
    persist();
  }
  function weekProgress(k) { return Math.max(0, weekNow(k) - (weekly.base[k] || 0)); }
  var RANK_UNLOCK_LV = 14;   /* 排行榜 Lv.14 开放，与解锁表对齐，低等级不写榜 */
  /* 系统渐进解锁：先只给核心三件事，等级到了再逐块开，别一开局把十个入口全摊开 */
  /* 渐进解锁：装备/便灵开局就开（新手引导第4步就要装备、签到送便灵，卡等级会让新手懵），制作 Lv5；社交/深度系统从 Lv10 起每 2 级一个。 */
  var SYSTEM_LV = { equip: 1, craft: 5, spirit: 1, wish: 10, coop: 12, rank: 14, alch: 16, cook: 18, tower: 20 };
  /* 升级跨越的解锁线 → 中文提示。一次升多级（离线补算/老档补正）会全部列出。 */
  var UNLOCK_LABELS = [
    /* 装备/便灵开局就开，不算升级解锁 */
    { lv: SYSTEM_LV.craft, name: '制作' }, { lv: SYSTEM_LV.wish, name: '结伴抽卡' },
    { lv: SYSTEM_LV.coop, name: '联机' }, { lv: RANK_UNLOCK_LV, name: '排行榜' },
    { lv: SYSTEM_LV.alch, name: '炼金' }, { lv: SYSTEM_LV.cook, name: '烹饪' },
    { lv: SYSTEM_LV.tower, name: '挑战塔' }
  ];
  function unlockNotices(oldLv, newLv) {
    var out = [];
    for (var i = 0; i < UNLOCK_LABELS.length; i++) {
      var u = UNLOCK_LABELS[i];
      if (oldLv < u.lv && newLv >= u.lv) out.push(u.name + ' Lv.' + u.lv);
    }
    return out;
  }
  /* 容器批次：每批记录产出时的便灵与单坨价值，换灵不会改写旧批 */
  var toiletBatches = [];
  var vesselLevel = 0;   /* 手动升级的容器档位，默认蹲坑 */
  /* rawPoop = 背包里可用于制作的便便；bag 是累计入袋数（分数/皮肤/等级依据），两者分开，压缩不扣分数 */
  var rawPoop = 0;
  /* 资源守恒：余额 = 累计产出 - 累计消耗。两个计数只增不减，云合并时分别取大，避免旧档回刷材料 */
  var RES_MAX = 1000000000000000;
  var resEarned = 0, resSpent = 0, itemEarned = {}, itemSpent = {};
  var saveRev = 0, saveAt = 0, bootSaveAt = 0;   /* bootSaveAt：本次启动时本地档的原始更新时间 */
  var resetMarkerAt = 0;   /* 账号重置时间戳：空档也必须带这个标记，跨设备才认得出是“主动归零” */
  /* 结伴系统：璀璨是唯一抽卡货币；便灵只能从结伴抽到（任务另有直送），累计便便/连击不再解锁 */
  var brilliant = 0;
  var skinGranted = null;                  /* 已获得的便灵：结伴抽到或任务直送 */
  var GACHA_COST = 5;
  var CHAR_ALIAS = { shades: '墨镜屎', lava: '岩浆屎' };
  function charName(id) { return CHAR_ALIAS[id] || skinById(id).name; }

  function toiletMix() { return toiletBatches; }
  function toiletReset() { toiletBatches = []; toilet = 0; }
  function addToilet(n, skinId) {
    n = clampInt(n, 0, RES_MAX); if (n <= 0) return;
    var sid = skinId || curSkin, w = 1;
    var last = toiletBatches[toiletBatches.length - 1];
    if (last && last.s === sid && Math.abs(last.w - w) < 1e-9) last.n += n;
    else toiletBatches.push({ s: sid, n: n, w: w });
    if (toiletBatches.length > 8) {
      /* 超过 8 批就把最旧的同值批合并，保持存档短小 */
      var a = toiletBatches.shift(), b = toiletBatches.find(function (x) { return Math.abs(x.w - a.w) < 1e-9; });
      if (b) b.n += a.n; else toiletBatches.unshift(a);
    }
    toilet += n;
    ensureDaily();
    daily.variety = Math.max(daily.variety || 0, toiletTypes());
  }
  function toiletWorth() {
    return 1;
  }
  function toiletMixText() {
    if (!toiletBatches.length) return '';
    var names = [];
    toiletBatches.forEach(function (b) {
      var nm = skinById(b.s).name;
      var hit = names.filter(function (x) { return x.s === b.s; })[0];
      if (hit) hit.n += b.n;
      else names.push({ s: b.s, n: b.n, name: nm });
    });
    if (names.length <= 1) return '';
    return names.map(function (x) { return x.name + ' ' + x.n; }).join(' · ');
  }
  function trimToiletBatches() {
    var sum = 0;
    toiletBatches.forEach(function (b) { sum += b.n; });
    while (sum > toilet && toiletBatches.length) {
      var last = toiletBatches[toiletBatches.length - 1];
      var cut = Math.min(last.n, sum - toilet);
      last.n -= cut; sum -= cut;
      if (last.n <= 0) toiletBatches.pop();
    }
    if (toiletBatches.length === 0 && toilet > 0) toiletBatches.push({ s: curSkin, n: toilet, w: 1 });
  }
  function toiletTypes() {
    var set = {};
    toiletBatches.forEach(function (b) { if (b.n > 0) set[b.s] = 1; });
    return Object.keys(set).length;
  }

  function addRaw(n) {
    n = clampInt(n, 0, RES_MAX);
    rawPoop = clampInt(rawPoop + n, 0, RES_MAX);
    resEarned = clampInt(resEarned + n, 0, RES_MAX);
  }
  function takeRaw(n) {
    n = clampInt(n, 0, RES_MAX);
    rawPoop = clampInt(rawPoop - n, 0, RES_MAX);
    resSpent = clampInt(resSpent + n, 0, RES_MAX);
  }
  function addItem(id, n) {
    n = clampInt(n, 0, RES_MAX);
    if (id === 'brilliant') {
      brilliant = clampInt(brilliant + n, 0, RES_MAX);
      itemEarned[id] = clampInt((itemEarned[id] || 0) + n, 0, RES_MAX);
      return;
    }
    bagItems[id] = clampInt((bagItems[id] || 0) + n, 0, RES_MAX);
    itemEarned[id] = clampInt((itemEarned[id] || 0) + n, 0, RES_MAX);
  }
  function takeItem(id, n) {
    n = clampInt(n, 0, RES_MAX);
    if (id === 'brilliant') {
      brilliant = clampInt(brilliant - n, 0, RES_MAX);
      itemSpent[id] = clampInt((itemSpent[id] || 0) + n, 0, RES_MAX);
      return;
    }
    bagItems[id] = clampInt((bagItems[id] || 0) - n, 0, RES_MAX);
    itemSpent[id] = clampInt((itemSpent[id] || 0) + n, 0, RES_MAX);
    if (!bagItems[id]) delete bagItems[id];
  }
  var FLAVOR_ALIAS = { popcorn:'fp_super', bubble:'fp_candy', clock:'fp_mecha', magnet:'fp_neon', mirror:'fp_diamond', orb:'fp_galaxy' };
  function flavorIdOf(id) { return FLAVOR_ALIAS[id] || 'fp_' + id; }
  function flavorOwnedSkins() {
    return SKINS.filter(function (sk) { return bagCount(flavorIdOf(sk.id)) > 0; });
  }
  /* 按冲水批次分给对应便灵；本次产出的全部便便直接落入对应风味 */
  function grantFlavorPoop(batches, paid) {
    var total = 0;
    batches.forEach(function (b) { total += b.n * b.w; });
    if (!total) return;
    var pool = Math.max(1, Math.floor(paid)), given = 0;
    batches.forEach(function (b, i) {
      if (!b.s) return;
      var n = i === batches.length - 1 ? pool - given : Math.floor(pool * (b.n * b.w) / total);
      if (n > 0) {
        addItem(flavorIdOf(b.s), n);
        ensureDaily();
        daily.flavor = (daily.flavor || 0) + n;
        daily.flavorBy = daily.flavorBy || {};
        daily.flavorBy[b.s] = (daily.flavorBy[b.s] || 0) + n;
        given += n;
      }
    });
  }
  /* 只许卖不许买；经典便便 1 币，其余按稀有度折算固定回收价 */
  function flavorPrice(id) {
    if (id === 'classic') return 1;
    return Math.max(2, Math.round(skinWorth(id)));
  }
  function flavorSell(id, n) {
    var fid = flavorIdOf(id), have = bagCount(fid);
    if (have <= 0) return toast('这种风味便便还没攒到');
    n = Math.min(n === 'all' ? have : n, have);
    var price = flavorPrice(id);
    takeItem(fid, n); addRaw(n * price);
    persist(); renderBagPanel(); renderCraftPanel(); renderStatPanel();
    toast('卖出 ' + itemName(fid) + ' ×' + fmt(n) + ' · 得 ' + fmt(n * price) + ' 便便币');
  }
  function marketValue() {
    var v = rawPoop;
    SKINS.forEach(function (sk) { v += bagCount(flavorIdOf(sk.id)) * flavorPrice(sk.id); });
    return v;
  }
  function loadResCounters(o) {
    resEarned = 0; resSpent = 0; itemEarned = {}; itemSpent = {};
    var r = (o && o.res && typeof o.res === 'object') ? o.res : {};
    resEarned = (typeof r.earned === 'number') ? clampInt(r.earned, 0, RES_MAX) : rawPoop;
    resSpent = (typeof r.spent === 'number') ? clampInt(r.spent, 0, RES_MAX) : 0;
    ['itemEarned', 'itemSpent'].forEach(function (key) {
      var src = r[key];
      var dst = key === 'itemEarned' ? itemEarned : itemSpent;
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) {
        if (k !== 'poop' && /^[a-z0-9_-]+$/i.test(k)) dst[k] = clampInt(src[k], 0, RES_MAX);
      });
    });
    Object.keys(bagItems).forEach(function (k) {
      if (typeof itemEarned[k] !== 'number') itemEarned[k] = bagItems[k];
      if (typeof itemSpent[k] !== 'number') itemSpent[k] = 0;
    });
    saveRev = (o && typeof o.rev === 'number') ? clampInt(o.rev, 0, RES_MAX) : 0;
    saveAt = (o && typeof o.updatedAt === 'number' && isFinite(o.updatedAt) && o.updatedAt > 0) ? o.updatedAt : 0;
  }

  /* ---- 小屎崽助手：墙钟计时，不依赖 rAF（后台标签页 rAF 会暂停） ----
     计时变量提前到科技节点之前，让挂机升级科技能直接复用同一份档位配置。 */
  var AUTO = (window.LS_CONFIG && window.LS_CONFIG.AUTO) || {};
  function cfgNum(v, d, lo, hi) { v = Number(v); if (!isFinite(v)) return d; return Math.max(lo, Math.min(hi, v)); }
  var autoIntervalMs = cfgNum(AUTO.INTERVAL_MS, 120000, 1000, 86400000);
  var autoOfflineMs  = cfgNum(AUTO.OFFLINE_CAP_MS, 600000, 0, 604800000);
  /* config 若仍是被 CDN 缓存的旧版本（只有 5 档），用内置 7 档兜底，保证新档位立刻可用 */
  var OFFLINE_TIERS_DEFAULT = [600000, 1800000, 3600000, 14400000, 86400000, 259200000, 604800000];
  var OFFLINE_TIERS = (AUTO.OFFLINE_TIERS && AUTO.OFFLINE_TIERS.length >= OFFLINE_TIERS_DEFAULT.length)
    ? AUTO.OFFLINE_TIERS : OFFLINE_TIERS_DEFAULT
    .map(function (v) { return cfgNum(v, 600000, 0, 604800000); }).sort(function (a, b) { return a - b; });
  var autoOn = AUTO.ENABLED !== false;
  var lastAutoAt = Date.now();          /* 上次结算的墙钟时刻 */
  var holdSince = 0;                    /* 容器满/助手关闭而暂停的起点，冲水后顺延而不是重置倒计时 */
  var autoFlushing = false;             /* 防止自动冲水在 settleAuto 里递归 */
  /* 料理加成：同一时间只保留一份，可续时长；只影响挂机产量，不碰点击/战斗 */
  var foodBuff = { name: '', mult: 1, start: 0, until: 0 };
  function foodBuffAt(now) { return (foodBuff.until > now && foodBuff.mult > 1) ? foodBuff : null; }
  function foodWindowMul(from, to) {
    if (!foodBuff.until || foodBuff.mult <= 1) return 1;
    var a = Math.max(from, foodBuff.start || 0), b = Math.min(to, foodBuff.until);
    if (b <= a) return 1;
    var frac = (b - a) / Math.max(1, to - from);
    return 1 + (foodBuff.mult - 1) * Math.max(0, Math.min(1, frac));
  }
  function foodBuffText() {
    var b = foodBuffAt(Date.now());
    if (!b) return '';
    return (b.name || '料理') + ' · 挂机 ×' + b.mult.toFixed(2) + ' · 剩 ' + Math.max(1, Math.ceil((b.until - Date.now()) / 60000)) + ' 分';
  }

  /* 连击增益：达到档位后给一段短时蓄力加速，只影响节奏，不碰累计分 */
  var COMBO_CFG = (window.LS_CONFIG && window.LS_CONFIG.COMBO) || {};
  var COMBO_BUFF_MS = cfgNum(COMBO_CFG.BUFF_MS, 5000, 1000, 60000);
  var COMBO_TIERS = (COMBO_CFG.TIERS && COMBO_CFG.TIERS.length >= 4 ? COMBO_CFG.TIERS : [
    { combo: 3, bonus: 0.10 }, { combo: 8, bonus: 0.20 }, { combo: 18, bonus: 0.30 }, { combo: 28, bonus: 0.42 }
  ]);
  var comboBuffUntil = 0, comboBuffLv = 0;

  /* 每日小目标：纯本地日期与进度，奖励只给可用便便 */
  var DAILY_CFG = (window.LS_CONFIG && window.LS_CONFIG.DAILY) || {};
  var DAILY_DEFS = [
    { id: 'craft',     icon: itemPic('t_craft'), name: '今日制作',   goal: cfgNum(DAILY_CFG.CRAFT && DAILY_CFG.CRAFT.goal, 1, 1, 1000000), reward: cfgNum(DAILY_CFG.CRAFT && DAILY_CFG.CRAFT.reward, 20, 1, 1000000) },
    { id: 'fullFlush', icon: itemPic('t_vessel'), name: '满桶冲水',   goal: cfgNum(DAILY_CFG.FULL_FLUSH && DAILY_CFG.FULL_FLUSH.goal, 1, 1, 1000000), reward: cfgNum(DAILY_CFG.FULL_FLUSH && DAILY_CFG.FULL_FLUSH.reward, 30, 1, 1000000) },
    { id: 'combo',     icon: itemPic('t_combo'), name: '连击手感',   goal: cfgNum(DAILY_CFG.COMBO && DAILY_CFG.COMBO.goal, 3, 1, 1000000), reward: cfgNum(DAILY_CFG.COMBO && DAILY_CFG.COMBO.reward, 40, 1, 1000000) },
    { id: 'autoFlush', icon: itemPic('t_idle'), name: '便灵代冲', goal: cfgNum(DAILY_CFG.AUTO_FLUSH && DAILY_CFG.AUTO_FLUSH.goal, 1, 1, 1000000), reward: cfgNum(DAILY_CFG.AUTO_FLUSH && DAILY_CFG.AUTO_FLUSH.reward, 50, 1, 1000000) }
  ];
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function freshDaily() {
    return { date: todayKey(), craft: 0, fullFlush: 0, combo: 0, autoFlush: 0,
      flavor: 0, flavorBy: {}, variety: 0, sell: 0,
      plan: null, bonusClaimed: false, claimed: {} };
  }
  function freshBossDaily() { return { date: todayKey(), count: 0, counts: {} }; }
  function normalizeBossDaily(x) {
    var o = (x && typeof x === 'object' && !Array.isArray(x)) ? x : freshBossDaily();
    if (o.date !== todayKey()) { o = { date: todayKey(), count: 0, counts: {} }; }
    o.counts = (o.counts && typeof o.counts === 'object' && !Array.isArray(o.counts)) ? o.counts : {};
    Object.keys(o.counts).forEach(function (k) { o.counts[k] = clampInt(numOf(o.counts[k]), 0, 1000000); });
    var sum = 0;
    Object.keys(o.counts).forEach(function (k) { sum += numOf(o.counts[k]); });
    o.count = clampInt(Math.max(numOf(o.count), sum), 0, 1000000);
    return o;
  }
  var CRAFT_PLAN_MAX = 999;
  var CRAFT_PLAN_BATCH = 10;
  function freshCraftPlan() { return { rid: null, left: 0, done: 0 }; }
  function normalizeCraftPlan(x) {
    var o = (x && typeof x === 'object' && !Array.isArray(x)) ? x : freshCraftPlan();
    o.rid = (typeof o.rid === 'string' && recipeById(o.rid)) ? o.rid : null;
    o.left = o.rid ? clampInt(numOf(o.left), 0, CRAFT_PLAN_MAX) : 0;
    o.done = clampInt(numOf(o.done), 0, RES_MAX);
    return o;
  }
  function normalizeLife(x) {
    var o = (x && typeof x === 'object' && !Array.isArray(x)) ? x : {};
    o.craft = clampInt(numOf(o.craft), 0, RES_MAX);
    o.battle = clampInt(numOf(o.battle), 0, RES_MAX);
    o.exploreKills = clampInt(numOf(o.exploreKills), 0, RES_MAX);
    o.bossRepeat = clampInt(numOf(o.bossRepeat), 0, RES_MAX);
    o.autoMs = clampInt(numOf(o.autoMs), 0, RES_MAX);
    return o;
  }
  var daily = freshDaily();
  /* 每日任务按等级 + 当前便灵构成生成；当天不再重抽，避免反复刷新换任务 */
  function dailyTier() {
    if (lv < 10) return 0;
    if (lv < 30) return 1;
    if (lv < 60) return 2;
    return 3;
  }
  function dailyOwnedSkins() {
    return SKINS.filter(function (sk) { return sk.id === 'classic' || unlocked(sk); });
  }
  function buildDailyPlan() {
    var tier = dailyTier(), owned = dailyOwnedSkins();
    if (!owned.length) owned = [skinById('classic')];
    var equipped = owned.filter(function (sk) { return sk.id === curSkin; })[0] || owned[owned.length - 1];
    var flavorId = flavorIdOf(equipped.id);
    var flavorName = equipped.name.replace(/屎$/, '') + '味便便';
    var coins = [20, 35, 55, 80][tier];
    var qty = [2, 3, 5, 8][tier];
    var mats = [{ shards: 2 }, { ore: 2 }, { essence: 1 }, { crystal: 1 }][tier];
    var plan = [];
    plan.push({ id: 'fullFlush', kind: 'fullFlush', icon: itemPic('t_vessel'), name: '满桶冲水',
      goal: [1, 1, 2, 2][tier], reward: { raw: coins + 5, items: mats } });
    plan.push({ id: 'combo', kind: 'combo', icon: itemPic('t_combo'), name: '连击手感',
      goal: [3, 5, 8, 12][tier], reward: { raw: coins, items: (function () { var o = {}; o[flavorId] = qty; return o; })() } });
    plan.push({ id: 'flavor', kind: 'flavor', icon: itemPic('poop'), name: '收取 ' + flavorName,
      goal: [5, 10, 18, 30][tier], skin: equipped.id,
      reward: { raw: coins, items: (function () { var o = {}; o[flavorId] = qty; return o; })() } });
    if (owned.length >= 3) {
      var vGoal = Math.min(owned.length, [2, 3, 4, 5][tier]);
      plan.push({ id: 'variety', kind: 'variety', icon: itemPic('t_combo'), name: '今日杂食',
        goal: Math.max(2, vGoal), reward: { raw: coins + 15, items: mats } });
    } else {
      plan.push({ id: 'craft', kind: 'craft', icon: itemPic('t_craft'), name: '今日制作',
        goal: [1, 2, 3, 4][tier], reward: { raw: coins + 10, items: mats } });
    }
    return plan;
  }
  function dailyPlan() {
    ensureDaily();
    if (!daily.plan || !Array.isArray(daily.plan) || !daily.plan.length) {
      daily.plan = buildDailyPlan();
      /* 旧版每日任务没有 plan 字段但会留下 claimed；新计划和旧任务 id 有重叠，
         不能把旧领取记录直接套到新任务上，否则新任务一开局就是「已领取」。 */
      daily.claimed = {};
      daily.bonusClaimed = false;
    }
    return daily.plan;
  }
  function dailyProgress(t) {
    if (!t) return 0;
    if (t.kind === 'flavor') return (daily.flavorBy && daily.flavorBy[t.skin]) || 0;
    if (t.kind === 'variety') return daily.variety || 0;
    return daily[t.id] || 0;
  }
  function grantDailyReward(r) {
    if (typeof r === 'number') { addRaw(r); return; }
    if (!r) return;
    if (r.raw) addRaw(r.raw);
    if (r.items) Object.keys(r.items).forEach(function (id) { addItem(id, r.items[id]); });
    if (r.brilliant) addItem('brilliant', r.brilliant);
  }
  function claimDailyTask(id) {
    ensureDaily();
    var plan = dailyPlan(), t = null;
    plan.forEach(function (x) { if (x.id === id) t = x; });
    ensureDaily();
    if (!t || daily.claimed[t.id] || dailyProgress(t) < t.goal) return;
    daily.claimed[t.id] = true;
    grantDailyReward(t.reward);
    persist(); renderTaskPanel(); renderBagPanel(); renderTechPanel(); updateRailTaskCount();
    sfxUnlock(); toast('领取 · ' + taskRewardText(t));
    if (plan.every(function (x) { return daily.claimed[x.id]; })) toast('每日全清 · 记得领额外璀璨便便');
  }
  function claimDailyBonus() {
    ensureDaily();
    var plan = dailyPlan();
    if (daily.bonusClaimed) return;
    if (!plan.every(function (t) { return daily.claimed[t.id]; })) return toast('还有每日任务没领');
    daily.bonusClaimed = true;
    addItem('brilliant', 1);
    persist(); renderTaskPanel(); renderBagPanel(); renderTechPanel(); sfxUnlock();
    toast('每日全清 · 获得 1 颗璀璨便便');
  }
  function ensureDaily() {
    if (daily && daily.date === todayKey()) return;
    daily = freshDaily();
    persist();
  }

  /* 任务中心：新手/主线自动发奖；每日沿用协作者现有循环目标 */
  var QUEST_DEFS = [
    /* ---- 新手链：从第一次冲水一路带到探索、制作、科技、战斗、收集 ---- */
    { id:'n_login',   cat:'novice', icon:ICONS.cloud,       name:'新手 · 绑定账号',   desc:'登录或注册，账号能跨设备存档', goal:1,  target:'login',  reward:{ brilliant:2, raw:50, items:{ towerkey:1 } }, tip:'2 璀璨 + 50 便便币 + 门票 1' },
    { id:'n_craft1',  cat:'novice', icon:itemPic('t_craft'), name:'新手 · 第一次制作', desc:'在制作台完成任意 1 次制作',   goal:1,  target:'craft',  reward:{ brilliant:2, raw:150, items:{ shards:2 } }, tip:'2 璀璨 + 150 便便币 + 2 碎片' },
    { id:'n_tech3',   cat:'novice', icon:ICONS.tech,       name:'新手 · 科技入门',   desc:'解锁任意 3 个科技',           goal:3,  target:'tech',   reward:{ brilliant:5, items:{ ore:3 } }, tip:'5 璀璨 + 3 流光矿' },
    { id:'n_battle1', cat:'novice', icon:itemPic('e_sword'),      name:'新手 · 初次上阵',   desc:'赢下任意 1 场战斗（塔或探索）', goal:1, target:'battle', reward:{ brilliant:5, raw:200, items:{ towerkey:1 } }, tip:'5 璀璨 + 200 便便币 + 门票 1' },
    { id:'n_lv5',     cat:'novice', icon:itemPic('poop'),       name:'新手 · 五级大便侠', desc:'累计便便达到 5 级',           goal:5,  target:'lv',     reward:{ brilliant:5, raw:500, items:{ shards:3 } }, tip:'5 璀璨 + 500 便便币 + 3 碎片' },
    { id:'n_craft5',  cat:'novice', icon:itemPic('compressed'), name:'新手 · 手工达人', desc:'累计完成 5 次制作',        goal:5,  target:'craft',  reward:{ brilliant:6, items:{ essence:1 } }, tip:'6 璀璨 + 1 精华' },
    { id:'n_explore1',cat:'novice', icon:ICONS.map,        name:'新手 · 出门探索',   desc:'清掉任意 1 个探索区域的 Boss', goal:1, target:'explore', reward:{ brilliant:8 }, tip:'8 璀璨便便' },
    { id:'n_battle10',cat:'novice', icon:itemPic('e_sword'),      name:'新手 · 越打越顺',   desc:'累计赢下 10 场战斗',          goal:10, target:'battle', reward:{ brilliant:10, items:{ shards:5 } }, tip:'10 璀璨 + 5 塔碎片' },
    { id:'n_types3',  cat:'novice', icon:ICONS.skin,     name:'新手 · 便灵收集',   desc:'收齐 3 种便灵（签到第 3 天送墨镜屎）', goal:3, target:'types', reward:{ brilliant:12, items:{ wishcoin:1 } }, tip:'12 璀璨 + 1 结伴符' },
    { id:'n_lv10',    cat:'novice', icon:ICONS.skin,       name:'新手 · 十级厕所达人', desc:'累计便便达到 10 级',        goal:10, target:'lv',     reward:{ skin:'lava', brilliant:15 }, tip:'15 璀璨 + 赠送 岩浆屎' },
    { id:'n_sewer',   cat:'novice', icon:ICONS.map,        name:'新手 · 清空下水道', desc:'击败探索地图「下水道」Boss',  goal:1,  target:'sewer',  reward:{ brilliant:15 }, tip:'15 璀璨便便' },
    { id:'n_bag1k',   cat:'novice', icon:itemPic('poop'),  name:'新手 · 千坨起步',   desc:'累计便便达到 1,000',          goal:1000, target:'bag',  reward:{ brilliant:30, items:{ towerkey:2 } }, tip:'30 璀璨 + 2 张门票' },
    /* ---- 主线：中期目标，继续往数量、科技、爬塔、探索、收集推 ---- */
    { id:'m_bag10k',  cat:'main',   icon:itemPic('poop'),  name:'主线 · 万吨便便',   desc:'累计便便达到 10,000',         goal:10000, target:'bag',   reward:{ brilliant:20 }, tip:'20 璀璨便便' },
    { id:'m_tech10',  cat:'main',   icon:ICONS.bolt,       name:'主线 · 科技小成',   desc:'解锁任意 10 个科技',          goal:10,    target:'tech',  reward:{ brilliant:15 }, tip:'15 璀璨便便' },
    { id:'m_tower3',  cat:'main',   icon:ICONS.tower,      name:'主线 · 初闯挑战塔', desc:'通关挑战塔任意 3 层',         goal:3,     target:'tower', reward:{ brilliant:20 }, tip:'20 璀璨便便' },
    { id:'m_explore3',cat:'main',   icon:ICONS.map,        name:'主线 · 跑遍地图',   desc:'清掉 3 个区域的 Boss',        goal:3,     target:'explore', reward:{ brilliant:20 }, tip:'20 璀璨便便' },
    { id:'m_battle30',cat:'main',   icon:itemPic('e_sword'),      name:'主线 · 三十连胜',   desc:'累计赢下 30 场战斗',          goal:30,    target:'battle', reward:{ brilliant:20 }, tip:'20 璀璨便便' },
    { id:'m_types8',  cat:'main',   icon:ICONS.skin,     name:'主线 · 便灵图鉴',   desc:'收齐 8 种便灵',               goal:8,     target:'types',  reward:{ brilliant:30 }, tip:'30 璀璨便便' },
    { id:'m_tower10', cat:'main',   icon:ICONS.tower,      name:'主线 · 十层登高',   desc:'通关挑战塔任意 10 层',        goal:10,    target:'tower',  reward:{ brilliant:30 }, tip:'30 璀璨便便' },
    { id:'m_bag100k', cat:'main',   icon:itemPic('goldpoop'), name:'主线 · 十万吨',  desc:'累计便便达到 100,000',        goal:100000, target:'bag',  reward:{ brilliant:40 }, tip:'40 璀璨便便' }
  ];
  var questClaimed = {};
  var questsChecking = false;
  function questProgress(t) {
    if (t.target === 'login') return (window.CloudAuth && CloudAuth.me && CloudAuth.me()) ? 1 : 0;
    if (t.target === 'lv') return lv;
    if (t.target === 'bag') return bag;
    if (t.target === 'tech') return TECH_NODES.filter(function (n) { return tech[n.id]; }).length;
    if (t.target === 'tower') return Object.keys(towerCleared).length;
    if (t.target === 'sewer') return regionBossDone('sewer') ? 1 : 0;
    if (t.target === 'craft') return lifeCraft;
    if (t.target === 'battle') return lifeBattle;
    if (t.target === 'types') return SKINS.filter(unlocked).length;
    if (t.target === 'explore') return (exploreData && exploreData.boss) ? Object.keys(exploreData.boss).length : 0;
    return 0;
  }
  /* 统一发奖：任务、签到、邮件共用同一套字段。
     奖励合并成一条提示，避免连续 toast 互相覆盖（原来每项发一条，玩家只看到最后一条）。 */
  function applyReward(r) {
    if (!r) return;
    var parts = [];
    if (r.skin) {
      if (!skinGranted) skinGranted = {};
      skinGranted[r.skin] = true;
      if (!sysSeen.spirit) { sysSeen.spirit = 1; setTimeout(refreshRail, 0); }
      parts.push('便灵 · ' + charName(r.skin));
      spiritFirstGuide();
    }
    if (r.brilliant) { addItem('brilliant', r.brilliant); parts.push('璀璨便便 ×' + r.brilliant); }
    if (r.raw) { addRaw(r.raw); parts.push('便便币 ×' + fmt(r.raw)); }
    if (r.items) Object.keys(r.items).forEach(function (k) {
      addItem(k, r.items[k]);
      var d = bagItemDef(k); parts.push((d ? d.name : k) + ' ×' + r.items[k]);
    });
    if (parts.length) toast('获得 · ' + parts.join(' · '));
  }

  /* .110 激励视频发奖：只发放，不计数（计数在播放完成回调里 rewardAdConsume）；返回实际发放描述 */
  function rewardGrant(slotId) {
    rewardAdEnsureDay();
    if (rewardAdLeft(slotId) <= 0) return null;   /* 当日次数已用完，防刷 */
    if (slotId === 'wish') {
      var res = wishRollOne(false);
      if (!playWishReveal([res], 1, 0)) {
        renderWishPanel(); renderBagPanel(); renderSkins(); renderEquipPanel();
        toast('免费结伴 · 最高 ' + wishPoolOf(wishBestRarity([res])).name);
      }
      return '结伴 ×1';
    }
    if (slotId === 'idle') {
      var perMin = Math.max(0, numOf(idleSummary().perMin));
      var made = Math.max(1, Math.round(perMin * 10));     /* 10 分钟挂机产出 */
      var before = toilet; addToilet(made, curSkin);
      var actual = toilet - before;
      render(); renderBagPanel(); renderLive();
      return '挂机产出 +' + fmt(actual) + ' 坨' + (actual < made ? '（容器已满，部分未计）' : '');
    }
    if (slotId === 'revive') {
      addItem('potion_revive', 1);
      renderBagPanel(); renderEquipPanel();
      return '复活药水 ×1';
    }
    if (slotId === 'signin') {
      if (signin.last !== todayKey() || signin.days < 1) return '__NEED_SIGNIN__';
      var i = Math.min(7, Math.max(1, signin.days)) - 1;
      var rw = SIGNIN_DAYS[i] && SIGNIN_DAYS[i].reward;
      if (!rw) return null;
      /* 翻倍只发资源类奖励，不重复发皮肤/新手套（避免破坏收集进度） */
      applyReward({ brilliant: rw.brilliant || 0, raw: rw.raw || 0, items: rw.items || null });
      return '签到奖励 ×2';
    }
    return null;
  }
  /* 播放完成后调用：扣当日次数 + 落盘。与发奖分离，方便真机探针与防刷 */
  function rewardAdConsume(slotId) {
    rewardAdEnsureDay();
    var s = rewardSlot(slotId);
    if (!s || rewardAdLeft(slotId) <= 0) return false;
    rewardDaily.used[slotId] = clampInt((rewardDaily.used[slotId] || 0) + 1, 0, s.limit);
    persist();
    return true;
  }
  function grantQuest(t) {
    if (questClaimed[t.id] || questProgress(t) < t.goal) return false;
    questClaimed[t.id] = true;
    applyReward(t.reward);
    persist(); renderSkins(); renderBagPanel(); renderTaskPanel(); renderStatPanel(); updateRailTaskCount();
    return true;
  }
  /* 新手/主线改为手动领取：达到条件只标「可领取」，必须到任务中心点一下才发奖 */
  function questReady(t) { return !questClaimed[t.id] && questProgress(t) >= t.goal; }
  function checkQuests() { return false; }

  /* ============================================================
     .109 成就墙 + 周常活动（任务中心内两个新页签）
     成就：一次性永久奖励，达成即可领；周常：按自然周用基线差值算进度
     ============================================================ */
  var ACH_DEFS = [
    /* 成长 */
    { id:'a_lv10',  cat:'grow',  icon:ICONS.heap,  name:'小有成就',   desc:'角色达到 Lv.10',        goal:10,   metric:'lv',      reward:{ raw:200, items:{ shards:3 } } },
    { id:'a_lv30',  cat:'grow',  icon:ICONS.heap,  name:'大便侠',     desc:'角色达到 Lv.30',        goal:30,   metric:'lv',      reward:{ brilliant:3, raw:800 } },
    { id:'a_lv60',  cat:'grow',  icon:ICONS.rocket||ICONS.heap, name:'便便大亨', desc:'角色达到 Lv.60',  goal:60,   metric:'lv',      reward:{ brilliant:6, raw:2000 } },
    { id:'a_tech10',cat:'grow',  icon:ICONS.tech,  name:'技术宅',     desc:'解锁 10 个科技',        goal:10,   metric:'tech',    reward:{ brilliant:2, items:{ ore:5 } } },
    /* 制作 */
    { id:'a_craft1',  cat:'craft', icon:ICONS.craft, name:'第一锤',   desc:'累计制作 1 次',         goal:1,   metric:'craft',   reward:{ raw:100 } },
    { id:'a_craft50', cat:'craft', icon:ICONS.craft, name:'熟练工',   desc:'累计制作 50 次',        goal:50,  metric:'craft',   reward:{ brilliant:2, items:{ shards:5 } } },
    { id:'a_craft500',cat:'craft', icon:ICONS.craft, name:'流水线',   desc:'累计制作 500 次',       goal:500, metric:'craft',   reward:{ brilliant:5, raw:1500 } },
    /* 战斗 */
    { id:'a_bat1',   cat:'battle', icon:ICONS.sword, name:'初出茅庐', desc:'赢下 1 场战斗',         goal:1,   metric:'battle',  reward:{ raw:150 } },
    { id:'a_bat50',  cat:'battle', icon:ICONS.sword, name:'身经百战', desc:'累计赢下 50 场战斗',    goal:50,  metric:'battle',  reward:{ brilliant:3, items:{ essence:2 } } },
    { id:'a_bat500', cat:'battle', icon:ICONS.sword, name:'战神',     desc:'累计赢下 500 场战斗',   goal:500, metric:'battle',  reward:{ brilliant:8, raw:3000 } },
    /* 探索 */
    { id:'a_exp100', cat:'explore',icon:ICONS.tower, name:'扫荡者',   desc:'累计击败 100 只怪',     goal:100, metric:'explore', reward:{ items:{ shards:5 } } },
    { id:'a_exp1k',  cat:'explore',icon:ICONS.tower, name:'清道夫',   desc:'累计击败 1000 只怪',    goal:1000,metric:'explore', reward:{ brilliant:4, items:{ essence:3 } } },
    { id:'a_tower10',cat:'explore',icon:ICONS.tower, name:'登塔者',   desc:'挑战塔到达第 10 层',    goal:10,  metric:'tower',   reward:{ brilliant:2, items:{ shards:5 } } },
    { id:'a_tower50',cat:'explore',icon:ICONS.tower, name:'塔顶相见', desc:'挑战塔到达第 50 层',    goal:50,  metric:'tower',   reward:{ brilliant:6, raw:2000 } },
    { id:'a_boss10', cat:'explore',icon:ICONS.tower, name:'Boss 猎手',desc:'重复挑战 Boss 10 次',   goal:10,  metric:'boss',    reward:{ items:{ essence:2 } } },
    /* 收集 */
    { id:'a_spirit5',cat:'collect',icon:ICONS.skin,  name:'动物园',   desc:'拥有 5 只便灵',         goal:5,   metric:'spirit',  reward:{ brilliant:2, items:{ moss:10 } } },
    { id:'a_spirit15',cat:'collect',icon:ICONS.skin, name:'收藏家',   desc:'拥有 15 只便灵',        goal:15,  metric:'spirit',  reward:{ brilliant:5, raw:1500 } },
    { id:'a_wish50', cat:'collect',icon:ICONS.wish,  name:'缘分',     desc:'累计结伴 50 次',        goal:50,  metric:'wish',    reward:{ brilliant:3 } },
    { id:'a_best1w', cat:'collect',icon:ICONS.heap,  name:'一坨万金', desc:'单局最高分达到 1 万',   goal:10000,metric:'best',   reward:{ brilliant:2, raw:800 } }
  ];
  var ACH_CATS = [
    { id:'all', name:'全部' }, { id:'grow', name:'成长' }, { id:'craft', name:'制作' },
    { id:'battle', name:'战斗' }, { id:'explore', name:'探索' }, { id:'collect', name:'收集' }
  ];
  var achCat = 'all';
  function achValue(m) {
    if (m === 'lv') return lv;
    if (m === 'tech') return TECH_NODES.filter(function (n) { return tech[n.id]; }).length;
    if (m === 'craft') return lifeCraft;
    if (m === 'battle') return lifeBattle;
    if (m === 'explore') return lifeExploreKills;
    if (m === 'tower') return towerBest;
    if (m === 'boss') return lifeBossRepeat;
    if (m === 'spirit') return SKINS.filter(unlocked).length;
    if (m === 'wish') return wishTotal;
    if (m === 'best') return best;
    return 0;
  }
  function achProgress(a) { return Math.min(a.goal, achValue(a.metric)); }
  function achReady(a) { return !achClaimed[a.id] && achProgress(a) >= a.goal; }
  function claimAch(id) {
    var a = null; ACH_DEFS.forEach(function (x) { if (x.id === id) a = x; });
    if (!a || achClaimed[id] || achProgress(a) < a.goal) return false;
    achClaimed[id] = true;
    applyReward(a.reward);
    persist(); renderTaskPanel(); renderBagPanel(); renderStatPanel(); updateRailTaskCount();
    return true;
  }

  /* 周常：每周从 8 个目标里轮换 4 个；进度走 weekProgress（本周基线差值） */
  var WEEK_POOL = [
    { id:'w_craft',  icon:ICONS.craft, name:'本周工匠',   desc:'本周完成 3 次制作',       goal:3,   metric:'craft',   reward:{ raw:300, items:{ shards:3 } } },
    { id:'w_battle', icon:ICONS.sword, name:'本周演练',   desc:'本周赢下 3 场战斗',       goal:3,   metric:'battle',  reward:{ raw:300, items:{ essence:1 } } },
    { id:'w_explore',icon:ICONS.tower, name:'本周清剿',   desc:'本周击败 20 只怪',        goal:20,  metric:'exploreKills', reward:{ raw:400, items:{ moss:8 } } },
    { id:'w_tower',  icon:ICONS.tower, name:'本周登塔',   desc:'本周爬塔提升 2 层',       goal:2,   metric:'towerBest', reward:{ brilliant:1, items:{ shards:3 } } },
    { id:'w_boss',   icon:ICONS.tower, name:'本周猎首',   desc:'本周重复挑战 Boss 2 次',  goal:2,   metric:'bossRepeat', reward:{ raw:500, items:{ essence:2 } } },
    { id:'w_wish',   icon:ICONS.wish,  name:'本周结伴',   desc:'本周结伴 3 次',           goal:3,   metric:'wish',    reward:{ brilliant:1 } }
  ];
  function weekPlan() {
    ensureWeek();
    var seed = 0, k = weekly.wk;
    for (var i = 0; i < k.length; i++) seed = (seed * 31 + k.charCodeAt(i)) % 100000;
    var out = [], n = WEEK_POOL.length, start = seed % n;
    for (var j = 0; j < Math.min(4, n); j++) out.push(WEEK_POOL[(start + j) % n]);
    return out;
  }
  function weekGoalProgress(t) { return Math.min(t.goal, weekProgress(t.metric)); }
  function weekReady(t) { return !weekly.claimed[t.id] && weekGoalProgress(t) >= t.goal; }
  function claimWeekly(id) {
    ensureWeek();
    var t = null; weekPlan().forEach(function (x) { if (x.id === id) t = x; });
    if (!t || weekly.claimed[id] || weekGoalProgress(t) < t.goal) return false;
    weekly.claimed[id] = true;
    applyReward(t.reward);
    persist(); renderTaskPanel(); renderBagPanel(); updateRailTaskCount();
    return true;
  }
  function claimWeeklyBonus() {
    ensureWeek();
    var plan = weekPlan();
    if (weekly.claimed.__bonus) return false;
    if (!plan.every(function (t) { return weekly.claimed[t.id]; })) return false;
    weekly.claimed.__bonus = true;
    applyReward({ brilliant:2, raw:500 });
    persist(); renderTaskPanel(); renderBagPanel(); sfxUnlock();
    return true;
  }

  /* .121 节庆活动：按自然月换主题 + 轮换 4 个目标。复用 weekNow 的 lifetime 指标做「本月新增」差值（零埋点），
     与周常共用指标但**独立基线与领取记录**，互不污染。进度跨设备取并集防刷，领取取并集防重复领。 */
  var FEST_THEMES = ['元旦庆典', '新春庆典', '踏青庆典', '劳动庆典', '端午庆典', '儿童庆典',
    '七夕庆典', '中秋庆典', '国庆庆典', '重阳庆典', '初冬庆典', '暖冬庆典'];
  var FEST_BASE_KEYS = WEEK_BASE_KEYS.slice();
  var FEST_POOL = [
    { id:'f_craft',  icon:ICONS.craft, name:'节庆匠人', desc:'本月完成 12 次制作',     goal:12, metric:'craft',       reward:{ raw:900,  items:{ shards:6 } } },
    { id:'f_battle', icon:ICONS.sword, name:'节庆武者', desc:'本月赢下 12 场战斗',     goal:12, metric:'battle',      reward:{ raw:900,  items:{ essence:2 } } },
    { id:'f_explore',icon:ICONS.tower, name:'节庆清剿', desc:'本月击败 80 只怪',       goal:80, metric:'exploreKills',reward:{ raw:1200, items:{ moss:20 } } },
    { id:'f_tower',  icon:ICONS.tower, name:'节庆登塔', desc:'本月爬塔提升 6 层',      goal:6,  metric:'towerBest',  reward:{ brilliant:2, items:{ shards:6 } } },
    { id:'f_boss',   icon:ICONS.tower, name:'节庆猎首', desc:'本月重复挑战 Boss 8 次', goal:8,  metric:'bossRepeat', reward:{ raw:1500, items:{ essence:4 } } },
    { id:'f_wish',   icon:ICONS.wish,  name:'节庆结伴', desc:'本月结伴 10 次',         goal:10, metric:'wish',       reward:{ brilliant:3 } }
  ];
  function festKey() {
    var d = new Date(), m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m;
  }
  function festThemeName() { return FEST_THEMES[new Date().getMonth()] || '节庆活动'; }
  function freshFestBase() {
    var base = {};
    FEST_BASE_KEYS.forEach(function (k) { base[k] = weekNow(k); });
    return base;
  }
  var fest = { key: festKey(), base: freshFestBase(), claimed: {} };
  function ensureFest() {
    var key = festKey();
    if (fest && fest.key === key) return;
    fest = { key: key, base: freshFestBase(), claimed: {} };
    persist();
  }
  function festProgress(k) { return Math.max(0, weekNow(k) - (fest.base[k] || 0)); }
  function festPlan() {
    ensureFest();
    var seed = 0, k = fest.key;
    for (var i = 0; i < k.length; i++) seed = (seed * 31 + k.charCodeAt(i)) % 100000;
    var out = [], n = FEST_POOL.length, start = seed % n;
    for (var j = 0; j < 4; j++) out.push(FEST_POOL[(start + j) % n]);
    return out;
  }
  function festGoalProgress(t) { return Math.min(t.goal, festProgress(t.metric)); }
  function festReady(t) { return !fest.claimed[t.id] && festGoalProgress(t) >= t.goal; }
  function claimFestival(id) {
    ensureFest();
    var t = null; festPlan().forEach(function (x) { if (x.id === id) t = x; });
    if (!t || fest.claimed[id] || festGoalProgress(t) < t.goal) return false;
    fest.claimed[id] = true;
    applyReward(t.reward);
    persist(); renderTaskPanel(); renderBagPanel(); updateRailTaskCount();
    return true;
  }
  function claimFestBonus() {
    ensureFest();
    var plan = festPlan();
    if (fest.claimed.__bonus) return false;
    if (!plan.every(function (t) { return fest.claimed[t.id]; })) return false;
    fest.claimed.__bonus = true;
    applyReward({ brilliant:4, raw:2000 });
    persist(); renderTaskPanel(); renderBagPanel(); sfxUnlock();
    return true;
  }

  /* 科技树：只花可用便便解锁；容器/挂机仍用单卡渐进展示，普通科技全部显示 */
  var BASE_TECH_NODES = [
    { id: 'warmup', name: '入门研究 · 开窍', icon: ICONS.spark, desc: '新手第一课：几秒完成，容器永久多装 2 坨，并展开科技树全部分类', cost: 1, dur: 2, group: 'squeeze' },
    { id: 'multi2', name: '双份挤压技术', icon: ICONS.bolt, desc: '肠腔分道：按住一次蓄满，同时挤出 2 坨便便', cost: 20, group: 'squeeze' },
    { id: 'multi3', name: '三份挤压技术', icon: ICONS.whirl, desc: '肠腔三分：一次蓄满同时挤出 3 坨便便', cost: 80, group: 'squeeze' },

    { id: 'unclog1', name: '疏通技术', icon: ICONS.plunger, desc: '冲水更顺：堵点概率 手动 ' + Math.round(cfgNum(CLOG.FULL_CHANCE, 0.4, 0, 1) * 100) + '%→' + Math.round(cfgNum(CLOG.FULL_CHANCE_UNCLOG, 0.12, 0, 1) * 100) + '% / 自动 ' + Math.round(cfgNum(CLOG.AUTO_CHANCE, 0.08, 0, 1) * 100) + '%→' + Math.round(cfgNum(CLOG.AUTO_CHANCE_UNCLOG, 0.02, 0, 1) * 100) + '%', cost: 30, group: 'vessel' },

    { id: 'compress1', name: '压缩成型技术', icon: itemPic('compressed'), desc: '解锁压缩便便、高压压缩和整套压缩系装备', cost: 45, group: 'craft' },
    { id: 'dry1', name: '余热烘干技术', icon: ICONS.sun, desc: '把压缩便便烘干成耐储存的干粪砖', cost: 50, group: 'craft' },
    { id: 'recycle1', name: '残渣回收技术', icon: itemPic('poop'), desc: '多余压缩便便可回收成可用便便（有损耗）', cost: 80, group: 'craft' },
    { id: 'ferment1', name: '腐熟发酵技术', icon: ICONS.flask, desc: '干粪砖发酵成有机肥，是高级制作材料', cost: 100, group: 'craft' },
    { id: 'gold1', name: '黄金固化技术', icon: itemPic('goldpoop'), desc: '有机肥固化成稀有的黄金便便', cost: 150, group: 'craft' },
    { id: 'tissue1', name: '面巾纸编织', icon: itemPic('tissue'), desc: '把神殿的面巾纸编成轻甲与典籍', cost: 60, group: 'craft' },
    { id: 'qslot2', name: '探索队列 · 2 格', icon: ICONS.map, desc: '探索队列多一格，可以排两张图轮着跑', cost: 90, group: 'craft' },
    { id: 'qslot3', name: '探索队列 · 3 格', icon: ICONS.box, desc: '探索队列再 +1 格，三张图轮着跑', cost: 300, group: 'craft' }
  ];
  /* 旧版科技：已移到便灵后勤，保留定义只为兼容老存档，不再出现在科技树 */
  var LEGACY_AUTOFLUSH_TECH = { id: 'autoflush1', name: '自动冲水', icon: ICONS.faucet, desc: '容器满了自动转入背包，后勤便灵不再停工', cost: 600, group: 'flush', autoFlush: true };
  /* 挂机升级：第 1 档初始就有，后面每级只露下一张卡；解锁后写回 autoOfflineMs */
  var OFFLINE_TECH_DEFAULT = [{cost:15},{cost:60},{cost:240},{cost:720},{cost:2400},{cost:6000}];
  var OFFLINE_TECH_CFG = (AUTO.OFFLINE_TECH && AUTO.OFFLINE_TECH.length >= OFFLINE_TECH_DEFAULT.length)
    ? AUTO.OFFLINE_TECH : OFFLINE_TECH_DEFAULT;
  var IDLE_TECH_NODES = OFFLINE_TIERS.slice(1).map(function (ms, i) {
    var c = OFFLINE_TECH_CFG[i] || {};
    return {
      id: 'idle_' + (i + 1), name: '挂机升级 · ' + fmtCap(ms), icon: ICONS.robot,
      desc: '便灵离线补算上限 ' + fmtCap(ms),
      cost: cfgNum(c.cost, Math.max(1, Math.round(ms / 120000)), 1, 1000000000000000),
      group: 'idle', offlineMs: ms
    };
  });
  /* 容器升级并入科技树：cost 是解锁时消耗的可用便便，VESSELS.need 只作为花费基数 */
  var VESSEL_TECH_NODES = VESSELS.slice(1).map(function (v, i) {
    var lv = i + 1;
    return {
      id: 'vessel_' + lv, name: v.name + '扩容', icon: v.icon,
      desc: '容器容量提升到 ' + fmt(v.cap) + ' 坨',
      /* 容量每档 ×4，价格系数逐档走高（0.6 → 5.6）：后期要装满好几桶上一档才升得动 */
      cost: Math.max(1, Math.ceil(v.need * (0.6 + i * 0.28))),
      group: 'vessel', vesselLevel: lv
    };
  });
  /* 挤压节奏：把小屎崽「憋得更快」做成科技，每级 +8% 蓄满速度 */
  function sqTime(n) { return (1 / (1.15 * (1 + 0.08 * n))).toFixed(2); }
  var PACE_COSTS = [12, 30, 70, 160, 360, 800, 1800, 4000, 9000, 22000, 55000, 140000];
  var PACE_TECH_NODES = PACE_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'pace_' + lv, name: '挤压节奏 · Lv.' + lv, icon: ICONS.bolt,
      desc: '憋满一坨 ' + sqTime(lv - 1) + 's → ' + sqTime(lv) + 's',
      cost: c, group: 'pace', paceLv: lv };
  });
  function paceLv() {
    var n = 0;
    for (var i = 1; i <= PACE_COSTS.length; i++) if (tech['pace_' + i]) n = i;
    return n;
  }
  function comboBuffBonus() {
    if (!comboUnlockLv()) return 0;                 /* 没解锁：连击只是数字，不加速 */
    if (Date.now() >= comboBuffUntil) return 0;
    var bonus = 0, cap = comboUnlockLv();
    for (var i = 0; i < COMBO_TIERS.length; i++) {
      if (i >= cap) break;                          /* 只结算已解锁的档位 */
      if (comboBuffLv >= COMBO_TIERS[i].combo) bonus = Math.max(bonus, cfgNum(COMBO_TIERS[i].bonus, 0, 0, 1));
    }
    return bonus + 0.04 * comboBonusLv();           /* 连击加成科技独立叠加 */
  }
  function squeezeRate() {
    return 1.15 * (1 + 0.08 * paceLv()) * (1 + comboBuffBonus()) * (1 + 0.05 * sqLv()) *
      (techUnlocked('goldboost') ? 1.12 : 1) * (burstActive() ? burstMult() : 1) * charProduction().squeeze;
  }

  /* 挂机产屎速度：每档间隔 -12%，越往后越贵 */
  var AUTO_SPEED_COSTS = [25, 60, 150, 380, 900, 2200, 5000, 12000];
  var AUTO_SPEED_TECH_NODES = AUTO_SPEED_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'aspeed_' + lv, name: '产屎速度 · Lv.' + lv, icon: ICONS.clock,
      desc: '每坨 ' + fmtDur(Math.round(autoIntervalMs / (1 + 0.12 * (lv - 1)))) +
            ' → ' + fmtDur(Math.round(autoIntervalMs / (1 + 0.12 * lv))),
      cost: c, group: 'auto', speedLv: lv };
  });
  function autoSpeedLv() {
    var n = 0;
    for (var i = 1; i <= AUTO_SPEED_COSTS.length; i++) if (tech['aspeed_' + i]) n = i;
    return n;
  }
  /* 实际挂机间隔（受速度科技影响）；autoIntervalMs 保留为基准值 */
  function autoStep() {
    return Math.max(800, autoIntervalMs / ((1 + 0.12 * autoSpeedLv()) * charProduction().idle));
  }

  /* 小屎崽数量：最多 5 只，每只都独立产，离线结算按只数乘 */
  var HELPER_CNT_COSTS = [150, 700, 2600, 9000, 30000, 100000, 300000];
  var HELPER_CNT_TECH_NODES = HELPER_CNT_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'team_' + lv, name: '协产便灵 · ' + (lv + 1) + ' 只', icon: ICONS.chick,
      desc: '一起挂机 ' + lv + ' 只 → ' + (lv + 1) + ' 只，产出翻倍快',
      cost: c, group: 'idle', teamLv: lv };
  });
  function helperCount() {
    var n = 1;
    for (var i = 1; i <= HELPER_CNT_COSTS.length; i++) if (tech['team_' + i]) n = i + 1;
    return n;
  }

  /* 挂机产量：每只崽每次多挤 1 坨 */
  var HELPER_YIELD_COSTS = [400, 1800, 7000];
  var HELPER_YIELD_TECH_NODES = HELPER_YIELD_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'yield_' + lv, name: '便灵产量 · +' + lv, icon: ICONS.box,
      desc: '每只每次产 1 → ' + (lv + 1) + ' 坨',
      cost: c, group: 'idle', yieldLv: lv };
  });
  function helperYieldLv() {
    var n = 0;
    for (var i = 1; i <= HELPER_YIELD_COSTS.length; i++) if (tech['yield_' + i]) n = i;
    return n;
  }

  /* 铲屎效率：冲水入袋时多铲出一部分（同时进 bag 与可用便便，保持经济守恒） */
  var SCOOP_COSTS = [600, 2500, 10000];
  var SCOOP_TECH_NODES = SCOOP_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'scoop_' + lv, name: '铲屎效率 · Lv.' + lv, icon: ICONS.broom,
      desc: '冲水入袋 +' + (lv * 8) + '%（每坨都不浪费）',
      cost: c, group: 'idle', scoopLv: lv };
  });
  function scoopLv() {
    var n = 0;
    for (var i = 1; i <= SCOOP_COSTS.length; i++) if (tech['scoop_' + i]) n = i;
    return n;
  }

  /* ===================== 药理冲刺：解锁后主动触发一段超快产出 =====================
     不是被动 +X%，而是「按一下，接下来十几秒疯狂出屎」，用一次少一次机会（有冷却） */
  var BURST_TECH_NODES = [
    { id: 'burst_1', name: '顺畅配方',   icon: ICONS.honey, desc: '冲刺 ×2 · 10 秒 · 冷却 90 秒', cost: 300,   group: 'burst', burstLv: 1 },
    { id: 'burst_2', name: '泻药加强',   icon: ICONS.pill, desc: '冲刺 ×2.5 · 15 秒 · 冷却 90 秒', cost: 1200,  group: 'burst', burstLv: 2 },
    { id: 'burst_3', name: '开塞露冲刺', icon: ICONS.bottle, desc: '冲刺 ×3 · 20 秒 · 冷却 90 秒', cost: 4500,  group: 'burst', burstLv: 3 },
    { id: 'burst_4', name: '喷射战士',   icon: ICONS.rocket, desc: '冲刺 ×4 · 25 秒 · 冷却 90 秒', cost: 16000, group: 'burst', burstLv: 4 },
    { id: 'burst_5', name: '火箭推进',   icon: ICONS.fire, desc: '冲刺 ×6 · 30 秒 · 冷却 90 秒', cost: 60000, group: 'burst', burstLv: 5 }
  ];
  var BURST_MULT = [0, 2, 2.5, 3, 4, 6];
  var BURST_MS = [0, 10000, 15000, 20000, 25000, 30000];
  var BURST_CD = 90000;
  var burstUntil = 0, burstReadyAt = 0, lastBurstUi = 0;
  function burstLv() {
    var n = 0;
    for (var i = 1; i <= BURST_TECH_NODES.length; i++) if (tech['burst_' + i]) n = i;
    return n;
  }
  function burstActive() { return Date.now() < burstUntil; }
  function burstMult() { var l = burstLv(); return l ? BURST_MULT[l] : 1; }
  function doBurst() {
    var lv = burstLv();
    if (!lv) { toast('药理冲刺未解锁'); return; }
    var now = Date.now();
    if (now < burstReadyAt) {
      toast('还在冷却，' + Math.ceil((burstReadyAt - now) / 1000) + ' 秒后再来');
      return;
    }
    burstUntil = now + BURST_MS[lv];
    burstReadyAt = burstUntil + BURST_CD;
    if (gameEl) gameEl.classList.add('bursting');
    helperPop('🚀');
    banner('冲刺 ' + BURST_TECH_NODES[lv - 1].name + ' · ×' + BURST_MULT[lv] + ' · ' + (BURST_MS[lv] / 1000) + ' 秒');
    var rc = anchor();
    pulse(14); confetti(rc.x, rc.y, 30); ring(rc.x, rc.y + 10, 26, 'rgba(255,205,120,.95)', 7, 520, 1.1);
    updateBurst();
  }
  function updateBurst() {
    var btn = $('burstBtn');
    if (!btn) return;
    var lv = burstLv();
    if (!lv) { btn.classList.add('hide'); return; }
    btn.classList.remove('hide');
    var now = Date.now(), txt = $('burstTxt'), cd = $('burstCd');
    if (now < burstUntil) {
      btn.classList.remove('ready', 'cool'); btn.classList.add('on');
      txt.textContent = '喷射中 ×' + BURST_MULT[lv];
      cd.textContent = Math.ceil((burstUntil - now) / 1000) + 's';
    } else {
      if (burstActive() === false) { if (gameEl) gameEl.classList.remove('bursting'); }
      if (now < burstReadyAt) {
        btn.classList.remove('ready', 'on'); btn.classList.add('cool');
        txt.textContent = '冷却';
        cd.textContent = Math.ceil((burstReadyAt - now) / 1000) + 's';
      } else {
        btn.classList.remove('cool', 'on'); btn.classList.add('ready');
        txt.textContent = '喷射冲刺';
        cd.textContent = '×' + BURST_MULT[lv];
      }
    }
  }

  /* ===== 连击科技：三轴 =====
     ① combo_1..4  解锁多段（3 / 8 / 18 / 28 连击各一段）
     ② cb_1..5     连击加成：每级额外 +4%（叠在段位加成上）
     ③ cw_1..4     连击窗口：判定间隔每级 +0.15 秒，更容易连上
     comboext 仍是延时，但只对已解锁的档位生效 */
  var CB_COSTS = [300, 1200, 4500, 16000, 55000];
  var CW_COSTS = [500, 2000, 7000, 20000];
  var COMBO_TECH_NODES = [
    { id: 'combo_1', name: '解锁第 1 段连击', icon: ICONS.fire, desc: '连 3 下 → 蓄力 +10% · 5 秒', cost: 120,  group: 'combo' },
    { id: 'combo_2', name: '解锁第 2 段连击', icon: ICONS.boom, desc: '连 8 下 → 蓄力 +20% · 5 秒',                 cost: 600,  group: 'combo' },
    { id: 'combo_3', name: '解锁第 3 段连击', icon: ICONS.anger, desc: '连 18 下 → 蓄力 +30% · 5 秒',                cost: 2600, group: 'combo' },
    { id: 'combo_4', name: '解锁第 4 段连击', icon: ICONS.volcano, desc: '连 28 下 → 蓄力 +42% · 5 秒',                cost: 9000, group: 'combo' }
  ].concat(CB_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'cb_' + lv, name: '连击加成 · Lv.' + lv, icon: ICONS.anger,
      desc: '连击加速额外 +' + (4 * lv) + '%（叠加在段位加成上）',
      cost: c, group: 'combo', comboBonus: lv };
  })).concat(CW_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'cw_' + lv, name: '连击判定 · Lv.' + lv, icon: ICONS.timer,
      desc: '两次挤压的连击窗口 ' + ((1150 + 150 * (lv - 1)) / 1000).toFixed(2) + ' 秒 → ' + ((1150 + 150 * lv) / 1000).toFixed(2) + ' 秒',
      cost: c, group: 'combo', comboWin: lv };
  }));
  function comboUnlockLv() {
    var n = 0;
    for (var i = 1; i <= COMBO_TIERS.length; i++) if (techUnlocked('combo_' + i)) n = i;
    return n;
  }
  function comboBonusLv() {
    var n = 0;
    for (var i = 1; i <= CB_COSTS.length; i++) if (techUnlocked('cb_' + i)) n = i;
    return n;
  }
  function comboWinLv() {
    var n = 0;
    for (var i = 1; i <= CW_COSTS.length; i++) if (techUnlocked('cw_' + i)) n = i;
    return n;
  }
  function comboWindow() { return 1150 + 150 * comboWinLv(); }

  /* 挤压微调：细水长流型，一级 +5%，六段磨到 +30% */
  var SQ_COSTS = [60, 300, 1200, 4500, 16000, 60000];
  var SQUEEZE_TECH_NODES = SQ_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'sq_' + lv, name: '挤压微调 · Lv.' + lv, icon: ICONS.boom,
      desc: '蓄力产出 +5%（累计 +' + (5 * lv) + '%）', cost: c, group: 'squeeze', sqLv: lv };
  });
  function sqLv() {
    var n = 0;
    for (var i = 1; i <= SQ_COSTS.length; i++) if (techUnlocked('sq_' + i)) n = i;
    return n;
  }

  /* 多份挤压：从 5 坨一直开到一次 10 坨，是纯产量台阶 */
  var MULTI_MORE_COSTS = [9000, 22000, 55000, 130000, 320000, 800000];
  /* 阶梯节点用交替图标：相邻档一眼能分清，又不破坏同系列的家族感 */
  var MULTI_STEP_ICONS = ['gem', 'star', 'spark'];
  var MULTI_MORE_TECH_NODES = MULTI_MORE_COSTS.map(function (c, i) {
    var n = i + 5;
    return { id: 'multi' + n, name: n + ' 份挤压技术', icon: ICONS[MULTI_STEP_ICONS[i % 3]],
      desc: '一次蓄满同时挤出 ' + n + ' 坨便便', cost: c, group: 'squeeze', multiN: n };
  });

  /* 后期挤压阶梯：从 10 坨继续向上，最终约 1,024 坨；点击只做辅助，不追 10k */
  var MULTI_HIGH_TIERS = [20, 40, 80, 160, 320, 640, 1024];
  var MULTI_HIGH_COSTS = [2200000, 5500000, 14000000, 36000000, 90000000, 230000000, 600000000];
  var MULTI_HIGH_TECH_NODES = MULTI_HIGH_TIERS.map(function (n, i) {
    return {
      id: 'multi' + n,
      name: n + ' 份挤压技术',
      icon: ICONS[MULTI_STEP_ICONS[(i + 1) % 3]],
      desc: '肠腔扩容：一次蓄满同时挤出 ' + n + ' 坨便便',
      cost: MULTI_HIGH_COSTS[i],
      group: 'squeeze',
      multiN: n,
      req: i === 0 ? 'multi10' : ('multi' + MULTI_HIGH_TIERS[i - 1])
    };
  });

  /* 扩展科技：补足中后期可选项，其中 4 项是机制型（不是纯 +X%） */
  var EXTRA_TECH_NODES = [
    { id: 'multi4',    name: '四份挤压技术', icon: ICONS.fire, desc: '肠腔四分流：一次蓄满同时挤出 4 坨便便', cost: 2600, group: 'squeeze' },
    { id: 'comboext',  name: '连击延时',     icon: ICONS.link, desc: '连击加速时长 5 秒 → 9 秒（需先解锁连击）', cost: 900,  group: 'combo' },
    { id: 'unclog2',   name: '高压疏通',     icon: ICONS.water, desc: '满容器冲水的堵点概率再降到 5%', cost: 1200, group: 'vessel' },
    { id: 'goldboost', name: '黄金回炉',     icon: ICONS.rank, desc: '把黄金工艺回炉进产线：永久 +12% 挤压速度', cost: 8000, group: 'craft' },
  ];
  /* 工作队列扩容：初始只能排 1 项，靠科技逐步加到 7 项 */
  var QUEUE_SLOT_COSTS = [60, 250, 1200, 5000, 20000, 80000];
  var QUEUE_TECH_NODES = QUEUE_SLOT_COSTS.map(function (c, i) {
    var cap = i + 2;
    return { id: 'wq_' + cap, name: '工作队列 · ' + cap, icon: ICONS.clock,
      desc: '工作队列可多排 1 项（共 ' + cap + ' 项）',
      cost: c, group: 'queue', queueCap: cap };
  });
  /* 通用挂机产出：便灵后勤之外的一条很短的通用线，避免和便灵技能重复 */
  var IDLE_BOOST_COSTS = [500, 2000, 8000, 32000, 130000, 500000];
  var IDLE_BOOST_TECH_NODES = IDLE_BOOST_COSTS.map(function (c, i) {
    var lv = i + 1;
    return {
      id: 'idleb_' + lv,
      name: '挂机产出 · Lv.' + lv,
      icon: ICONS.robot,
      desc: '便灵每次挂机结算额外 +25%（累计 +' + (lv * 25) + '%）',
      cost: c,
      group: 'idleboost',
      idleBoostLv: lv,
      req: i === 0 ? '' : ('idleb_' + (i))
    };
  });
  function idleBoostLv() {
    var n = 0;
    for (var i = 1; i <= IDLE_BOOST_TECH_NODES.length; i++) if (techUnlocked('idleb_' + i)) n = i;
    return n;
  }
  function idleTechMul() { return 1 + 0.25 * idleBoostLv(); }

  /* 研究速度：缩短科技研究时间，最高 −50% */
  var RESEARCH_SPEED_COSTS = [150, 600, 2000, 8000, 30000];
  var RESEARCH_SPEED_TECH_NODES = RESEARCH_SPEED_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'rspd_' + lv, name: '研究效率 · Lv.' + lv, icon: ICONS.clock,
      desc: '科技研究时间 −10%（累计 −' + (lv * 10) + '%）',
      cost: c, group: 'research', rspdLv: lv };
  });
  /* 旧挂机四线已迁到便灵后勤：不再进入可见科技树，只保留老档兼容 */
  var LEGACY_TECH_NODES = [LEGACY_AUTOFLUSH_TECH].concat(
    AUTO_SPEED_TECH_NODES, HELPER_CNT_TECH_NODES, HELPER_YIELD_TECH_NODES,
    SCOOP_TECH_NODES, IDLE_TECH_NODES
  );
  var TECH_NODES = BASE_TECH_NODES.concat(
    SQUEEZE_TECH_NODES, MULTI_MORE_TECH_NODES, MULTI_HIGH_TECH_NODES,
    PACE_TECH_NODES, COMBO_TECH_NODES, BURST_TECH_NODES,
    IDLE_BOOST_TECH_NODES, VESSEL_TECH_NODES, EXTRA_TECH_NODES,
    RESEARCH_SPEED_TECH_NODES, QUEUE_TECH_NODES
  );
  /* 科技树前置：不满足就只能看到锁，不能越级研究 */
  var TECH_REQ = {
    multi2:'warmup', multi3:'multi2', multi4:'multi3',
    dry1:'compress1', recycle1:'compress1',
    ferment1:'dry1', gold1:'ferment1', goldboost:'gold1',
    unclog2:'unclog1',
    qslot3:'qslot2',
    'rspd_2':'rspd_1', 'rspd_3':'rspd_2', 'rspd_4':'rspd_3', 'rspd_5':'rspd_4'
  };
  for (var pri = 1; pri < VESSEL_TECH_NODES.length; pri++) TECH_REQ['vessel_' + (pri + 1)] = 'vessel_' + pri;
  for (var pj = 1; pj < PACE_COSTS.length; pj++) TECH_REQ['pace_' + (pj + 1)] = 'pace_' + pj;
  for (var pk = 1; pk < AUTO_SPEED_COSTS.length; pk++) TECH_REQ['aspeed_' + (pk + 1)] = 'aspeed_' + pk;
  for (var pq = 2; pq < QUEUE_TECH_NODES.length + 1; pq++) TECH_REQ['wq_' + (pq + 1)] = 'wq_' + pq;
  TECH_NODES.forEach(function (n) { if (TECH_REQ[n.id]) n.req = TECH_REQ[n.id]; });

  var TECH_GROUPS = [
    { id: 'squeeze', name: '<img class="ii" src="assets/art/t_squeeze.webp" alt=""> 💥 挤压产出' },
    { id: 'combo', name: '<img class="ii" src="assets/art/t_combo.webp" alt=""> 🔥 连击' },
    { id: 'pace', name: '<img class="ii" src="assets/art/t_pace.webp" alt=""> ⚡ 挤压节奏' },
    { id: 'burst', name: '<img class="ii" src="assets/art/t_burst.webp" alt=""> 药理冲刺' },
    { id: 'vessel', name: '<img class="ii" src="assets/art/t_vessel.webp" alt=""> 容器与冲水' },
    { id: 'craft', name: '<img class="ii" src="assets/art/t_craft.webp" alt=""> 制作与稀有' },
    { id: 'queue', name: '<img class="ii" src="assets/art/t_auto.webp" alt=""> 工作队列' },
    { id: 'research', name: '<img class="ii" src="assets/art/t_idle.webp" alt=""> 研究效率' },
    { id: 'idleboost', name: '🌙 挂机产出' },
  ];

  var TECH_PIC = {};
  TECH_GROUPS.forEach(function (g) {
    var mm = /assets\/art\/(t_[a-z_]+)\.webp/.exec(g.name);
    if (mm) TECH_PIC[g.id] = itemPic(mm[1]);
    g.head = g.name.replace(/^<img[^>]*>\s*/, '').replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '');
  });
  /* 分组图只做兜底：节点已有专属图标就保留，避免同组十几项全刷成同一张、玩家分不清。
     只有极少数没写 icon 的节点才继承分组图。 */
  TECH_NODES.forEach(function (n) { if (!n.icon && TECH_PIC[n.group]) n.icon = TECH_PIC[n.group]; });

  /* ===== 科技研究：不再点一下就解锁，要占研究台跑进度 ===== */

  var assimNextAt = 0;
  function assimInterval() {
    var lv = spiritLv(curSkin);
    return Math.max(18, 60 - (lv - 1) * 2);
  }
  function tickAssimilate() {
    if (!spiritOn || toilet <= 0) return;
    var eff = backlineOf(curSkin).eff;
    if (!eff.assimilate) return;
    if (Date.now() < assimNextAt) return;
    var target = skinById(curSkin), tw = skinWorth(curSkin);
    var idx = -1;
    for (var i = 0; i < toiletBatches.length; i++) {
      if (toiletBatches[i].n > 0 && toiletBatches[i].s !== curSkin && !toiletBatches[i].conv) { idx = i; break; }
    }
    if (idx < 0) return;
    assimNextAt = Date.now() + assimInterval() * 1000;
    var b = toiletBatches[idx];
    var conv = Math.max(b.w, tw * Math.min(0.6, 0.3 + 0.06 * spiritLv(curSkin)));
    b.n -= 1;
    var nxt = null;
    for (var j = 0; j < toiletBatches.length; j++) {
      if (toiletBatches[j].s === curSkin && Math.abs(toiletBatches[j].w - conv) < 1e-9) { nxt = toiletBatches[j]; break; }
    }
    if (nxt) nxt.n += 1; else toiletBatches.push({ s: curSkin, n: 1, w: conv, conv: true });
    if (b.n <= 0) toiletBatches.splice(idx, 1);
    if (!toiletBatches.length) toilet = 0;
    persist(); render(); renderBagPanel();
  }

  var techResearch = null;        /* { id, t0, dur } */
  var researchPending = false;    /* 等探索/战斗结束后自动开研究 */
  function rspdLv() {
    var n = 0;
    for (var i = 1; i <= RESEARCH_SPEED_COSTS.length; i++) if (tech['rspd_' + i]) n = i;
    return n;
  }
  function researchFactor() { return Math.max(0.5, 1 - 0.1 * rspdLv()); }
  function researchBaseDur(t) {
    if (t.dur) return t.dur;   /* 入门科技可指定更短的引导时长（如秒解锁） */
    var c = t.cost || 0;
    if (c <= 30) return 25;
    if (c <= 100) return 70;
    if (c <= 300) return 200;
    if (c <= 1000) return 600;
    if (c <= 5000) return 1800;
    if (c <= 20000) return 3600;
    return 7200;
  }
  /* 带显式 dur 的是引导用短科技（如开窍 2 秒）：固定时长，不叠加加速/下限，
     保证新手第一课稳定就是 2 秒；普通科技才走 5 秒下限和研究加成。 */
  function researchDur(t) {
    if (t.dur) return t.dur;
    return Math.max(5, Math.round(researchBaseDur(t) * researchFactor() * rbResearchMul()));
  }
  function techById(id) { var r = null; TECH_NODES.forEach(function (n) { if (n.id === id) r = n; }); return r; }
  function researchLeft() {
    if (!techResearch) return 0;
    return Math.max(0, techResearch.dur - (Date.now() - techResearch.t0) / 1000);
  }
  function researchBusy() { return !!(towerBattle || exploreView); }
  function researchActive() { return !!techResearch; }
  function researchQueued(id) {
    if (techResearch && techResearch.id === id) return true;
    return researchQueuePos(id) >= 0;
  }
  function researchQueuePos(id) {
    for (var i = 0; i < actionQueue.length; i++) if (actionQueue[i].k === 'research' && actionQueue[i].id === id) return i;
    return -1;
  }
  function fmtSec(sec) {
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return sec + 's';
    if (sec < 3600) return Math.floor(sec / 60) + 'm' + (sec % 60 ? (sec % 60) + 's' : '');
    return Math.floor(sec / 3600) + 'h' + (Math.floor(sec / 60) % 60 ? (Math.floor(sec / 60) % 60) + 'm' : '');
  }
  function applyTechUnlock(t) {
    if (typeof t.offlineMs === 'number') {
      autoOfflineMs = cfgNum(t.offlineMs, autoOfflineMs, 0, 604800000);
      if (lastOfflineRes) renderOfflineCard();
    }
    if (typeof t.vesselLevel === 'number') {
      vesselLevel = clampInt(t.vesselLevel, 0, VESSELS.length - 1);
      settleAuto();
      render();
    }
    if (t.autoFlush) maybeAutoFlush();
    if (t.id === 'rspd_1' || t.id === 'rspd_2' || t.id === 'rspd_3' || t.id === 'rspd_4' || t.id === 'rspd_5') {
      if (techResearch) techResearch.dur = Math.max(5, Math.round(techResearch.dur * 0.9));
    }
  }
  function finishResearch(silent) {
    if (!techResearch) return;
    var t = techById(techResearch.id);
    techResearch = null;
    if (!t) return;
    tech[t.id] = true;
    applyTechUnlock(t);
    persist(); refreshRail(); renderTechPanel(); renderBagPanel();
    banner('研究完成 · ' + t.name); sfxUnlock(); confetti(anchor().x, anchor().y, 26);
    toast(t.id === 'warmup' ? '开窍成功！容器永久 +2 坨 · 科技分类已全部展开' :
      t.vesselLevel ? '容器升级 · ' + currentVessel().name :
      t.autoFlush ? '满桶自动冲水已开启' :
      t.offlineMs ? '挂机时长 · ' + fmtCap(t.offlineMs) :
      (t.id === 'multi2' || t.id === 'multi3')
        ? '已解锁 · 一次蓄满挤 ' + (t.id === 'multi3' ? '3' : '2') + ' 坨'
        : '研究完成 · ' + t.name);
    if (spiritDetail) renderSkins();
    startNextResearch();
  }
  function startNextResearch() {
    researchPending = false;
    pumpActions();
  }
  function abortActivityForResearch() {
    if (towerBattle) { towerBattle = null; battlePeek = false; towerTickStop && towerTickStop(); }
    try { renderTowerPanel(); updBattleMini(); } catch (e) {}
    if (exploreView) { exploreView = null; exploreTimerStop(); exploreData.region = null; }
    researchPending = false;
    persist();
  }
  function startResearch(t, interrupt) {
    if (!t || techUnlocked(t.id) || researchQueued(t.id)) return;
    if (techLockReason(t)) { toast('研究条件未达成：' + techLockReason(t)); return; }
    if (interrupt) {
      abortActivityForResearch();
      if (t.cost) takeRaw(t.cost);
      techResearch = { id: t.id, t0: Date.now(), dur: researchDur(t) };
      persist(); renderTechPanel(); renderBagPanel();
      banner('开始研究 · ' + t.name);
      toast('研究台运转中 · ' + fmtSec(techResearch.dur));
      return;
    }
    if (actionQueue.length >= queueCap()) { toast('排队已满 · 等前面的做完再来'); return; }
    var wasBusy = busyNow();
    if (t.cost) takeRaw(t.cost);
    actionQueue.push({ k: 'research', id: t.id });
    persist(); pumpActions(); renderTechPanel(); renderBagPanel(); renderQueueDock();
    if (wasBusy) toast('已排队 · 研究 ' + t.name + ' · 第 ' + queuePos() + ' 位');
  }
  function tickResearch() {
    if (!techResearch) { pumpActions(); return; }
    if (researchLeft() <= 0) finishResearch();
  }
  var lastResearchPaint = 0;
  function paintResearch() {
    if (!techResearch) return;
    var bar = $('rsBar'), left = $('rsLeft');
    if (!bar) return;
    var pct = Math.min(100, (techResearch.dur - researchLeft()) / techResearch.dur * 100);
    bar.style.width = pct.toFixed(1) + '%';
    if (left) left.textContent = fmtSec(researchLeft());
  }


  var RECIPES = [
    { id: 'compressed', name: '压缩便便', icon: itemPic('compressed'), out: 1, cost: 10, mat: {}, tech: 'compress1', desc: '10 坨便便压成 1 块' },
    { id: 'compressed3', name: '高压压缩', icon: itemPic('compressed'), out: 3, cost: 20, outItem: 'compressed', mat: {}, tech: 'compress1', desc: '20 坨便便一次压成 3 块' },
    { id: 'dry', name: '干粪砖', icon: itemPic('dry'), out: 1, cost: 10, mat: { compressed: 3 }, tech: 'dry1', desc: '压缩便便 ×3 + 便便 ×10 烘干成 1 块' },
    { id: 'fertilizer', name: '有机肥', icon: itemPic('fertilizer'), out: 1, cost: 20, mat: { dry: 2 }, tech: 'ferment1', desc: '干粪砖 ×2 + 便便 ×20 发酵成 1 袋' },
    { id: 'towerkey', name: '挑战塔门票', icon: itemPic('towerkey'), out: 1, cost: 60, mat: { shards: 3 }, tech: 'towerkey1', desc: '守塔人只认这种旧铜票；塔越高，票越贵，也越难求。' },
    { id: 'recycle', name: '残渣回收', icon: itemPic('poop'), out: 50, cost: 0, outItem: 'poop', mat: { compressed: 10 }, tech: 'recycle1', desc: '压缩便便 ×10 回收成 50 坨便便' },
    { id: 'gold', name: '黄金便便', icon: itemPic('goldpoop'), out: 1, cost: 50, mat: { fertilizer: 1 }, tech: 'gold1', desc: '有机肥 ×1 + 便便 ×50 固化成 1 块' },
    /* ---- 基础装备：压缩系 5 件 ---- */
    { id: 'c_weapon', name: '压缩便铲', icon: itemPic('c_sword'),  out: 1, equip: true, cost: 60, mat: { compressed: 3 }, tech: 'compress1', lvNeed: 3, desc: '压缩便便 ×3 + 便便 ×60 压成一把重铲' },
    { id: 'c_armor',  name: '压缩重甲', icon: itemPic('c_armor'),  out: 1, equip: true, cost: 90, mat: { compressed: 5 }, tech: 'compress1', lvNeed: 6, desc: '压缩便便 ×5 + 便便 ×90 压成重甲' },
    { id: 'c_head',   name: '压缩头盔', icon: itemPic('c_shield'), out: 1, equip: true, cost: 80, mat: { compressed: 4 }, tech: 'compress1', lvNeed: 7, desc: '压缩便便 ×4 + 便便 ×80 压成头盔' },
    { id: 'c_shoes',  name: '压缩重靴', icon: itemPic('c_boots'),  out: 1, equip: true, cost: 50, mat: { compressed: 2 }, tech: 'compress1', lvNeed: 4, desc: '压缩便便 ×2 + 便便 ×50 压成重靴' },
    { id: 'c_amulet', name: '压缩核心符', icon: itemPic('e_lid'),  out: 1, equip: true, cost: 70, mat: { compressed: 4 }, tech: 'compress1', lvNeed: 8, desc: '压缩便便 ×4 + 便便 ×70 压成核心护符' },
    /* ---- 基础装备：面巾纸系 5 件 ---- */
    { id: 't_weapon', name: '面巾法杖', icon: itemPic('t_tome'),   out: 1, equip: true, cost: 90, mat: { tissue: 6 }, tech: 'tissue1', lvNeed: 12, desc: '面巾纸 ×6 + 便便 ×90 卷成法杖' },
    { id: 't_armor',  name: '面巾法袍', icon: itemPic('t_robe'),   out: 1, equip: true, cost: 70, mat: { tissue: 5 }, tech: 'tissue1', lvNeed: 10, desc: '面巾纸 ×5 + 便便 ×70 缝成法袍' },
    { id: 't_head',   name: '面巾法帽', icon: itemPic('t_helm'),   out: 1, equip: true, cost: 40, mat: { tissue: 3 }, tech: 'tissue1', lvNeed: 8,  desc: '面巾纸 ×3 + 便便 ×40 缝成法帽' },
    { id: 't_shoes',  name: '面巾软履', icon: itemPic('t_gloves'), out: 1, equip: true, cost: 50, mat: { tissue: 4 }, tech: 'tissue1', lvNeed: 9,  desc: '面巾纸 ×4 + 便便 ×50 缠成软履' },
    { id: 't_amulet', name: '面巾法坠', icon: itemPic('e_amulet'), out: 1, equip: true, cost: 70, mat: { tissue: 5 }, tech: 'tissue1', lvNeed: 10, desc: '面巾纸 ×5 + 便便 ×70 折成法坠' },
    /* ---- 炼金：炼的是便灵产出的「风味便便」，不是便灵本身 ---- */
    { id: 'alch_candy',  name: '炼金 · 糖果味便便', icon: itemPic('poop'), out: 10, outItem: 'fp_candy',  alch: true, flavor: 'candy',  cost: 6000,   mat: { compressed: 10, shards: 8 },  lvNeed: 16, dur: 120,
      desc: '压缩便便 ×10 + 塔碎片 ×8 熬成糖浆，炼出 10 份糖果味便便；没有糖果屎也能拿到升阶材料' },
    { id: 'alch_neon',   name: '炼金 · 霓虹味便便', icon: itemPic('poop'), out: 10, outItem: 'fp_neon',   alch: true, flavor: 'neon',   cost: 12000,  mat: { dry: 6, shards: 15, essence: 1 }, lvNeed: 18, dur: 150,
      desc: '干粪砖 ×6 + 塔碎片 ×15 + 精华 ×1 通电发亮，炼出 10 份霓虹味便便' },
    { id: 'alch_rainbow',name: '炼金 · 彩虹味便便', icon: itemPic('poop'), out: 10, outItem: 'fp_rainbow',alch: true, flavor: 'rainbow',cost: 20000,  mat: { compressed: 20, essence: 2, diamond: 2 }, lvNeed: 19, dur: 180,
      desc: '压缩便便 ×20 + 精华 ×2 + 钻石 ×2 折出七色光，炼出 10 份彩虹味便便' },
    { id: 'alch_galaxy', name: '炼金 · 银河味便便', icon: itemPic('poop'), out: 10, outItem: 'fp_galaxy', alch: true, flavor: 'galaxy', cost: 45000,  mat: { dry: 20, essence: 3, diamond: 5 }, lvNeed: 23, dur: 210,
      desc: '干粪砖 ×20 + 精华 ×3 + 钻石 ×5 封进一小片星云，炼出 10 份银河味便便' },
    { id: 'alch_diamond',name: '炼金 · 钻石味便便', icon: itemPic('poop'), out: 15, outItem: 'fp_diamond',alch: true, flavor: 'diamond',cost: 90000,  mat: { fertilizer: 10, essence: 5, diamond: 12 }, lvNeed: 26, dur: 240,
      desc: '有机肥 ×10 + 精华 ×5 + 钻石 ×12 高压结晶，炼出 15 份钻石味便便' },
    { id: 'alch_mecha',  name: '炼金 · 机甲味便便', icon: itemPic('poop'), out: 15, outItem: 'fp_mecha',  alch: true, flavor: 'mecha',  cost: 160000, mat: { gold: 3, essence: 8, diamond: 20, crystal: 2 }, lvNeed: 30, dur: 270,
      desc: '黄金便便 ×3 + 精华 ×8 + 钻石 ×20 + 虚空结晶 ×2 浇铸外壳，炼出 15 份机甲味便便' },
    { id: 'alch_dragon', name: '炼金 · 龙王味便便', icon: itemPic('poop'), out: 15, outItem: 'fp_dragon', alch: true, flavor: 'dragon', cost: 260000, mat: { gold: 6, essence: 12, crystal: 5 }, lvNeed: 33, dur: 300,
      desc: '黄金便便 ×6 + 精华 ×12 + 虚空结晶 ×5 点出龙鳞，炼出 15 份龙王味便便' },
    { id: 'alch_ghost',  name: '炼金 · 幽灵味便便', icon: itemPic('poop'), out: 20, outItem: 'fp_ghost',  alch: true, flavor: 'ghost',  cost: 400000, mat: { gold: 10, essence: 20, crystal: 10, brilliant: 5 }, lvNeed: 36, dur: 300,
      desc: '黄金便便 ×10 + 精华 ×20 + 虚空结晶 ×10 + 璀璨便便 ×5 抽离实体，炼出 20 份幽灵味便便' },
    { id: 'alch_void',   name: '炼金 · 虚空味便便', icon: itemPic('poop'), out: 20, outItem: 'fp_void',   alch: true, flavor: 'void',   cost: 700000, mat: { gold: 20, essence: 30, crystal: 20, brilliant: 12 }, lvNeed: 41, dur: 300,
      desc: '黄金便便 ×20 + 精华 ×30 + 虚空结晶 ×20 + 璀璨便便 ×12 在空处开一个口子，炼出 20 份虚空味便便' },
    /* ---- 烹饪：Lv.18 开放，做限时料理，给便灵挂机加产；和炼金分开一栏 ---- */
    { id: 'cook_tea', name: '热便便茶', icon: itemPic('flush'), out: 1, outItem: 'dish_tea', cook: true, lvNeed: 18, dur: 45,
      cost: 800, mat: { compressed: 2, dry: 1 }, desc: '压缩便便 ×2 + 干粪砖 ×1，小火煮成一壶；喝下 20 分钟挂机 +20%' },
    { id: 'cook_soup', name: '发酵浓汤', icon: itemPic('fertilizer'), out: 1, outItem: 'dish_soup', cook: true, lvNeed: 20, dur: 75,
      cost: 2500, mat: { fertilizer: 1, tissue: 2 }, desc: '有机肥 ×1 + 面巾纸 ×2，熬到冒绿泡；喝下 30 分钟挂机 +35%' },
    { id: 'cook_feast', name: '便便盛宴', icon: itemPic('goldpoop'), out: 1, outItem: 'dish_feast', cook: true, lvNeed: 23, dur: 105,
      cost: 8000, mat: { gold: 1, fertilizer: 2, dry: 3 }, desc: '黄金便便 ×1 + 有机肥 ×2 + 干粪砖 ×3；吃下 45 分钟挂机 +50%' },
    { id: 'cook_dessert', name: '虚空甜点', icon: itemPic('s_diamond'), out: 1, outItem: 'dish_dessert', cook: true, lvNeed: 27, dur: 150,
      cost: 20000, mat: { essence: 1, diamond: 2, crystal: 1 }, desc: '精华 ×1 + 钻石 ×2 + 虚空结晶 ×1；吃下 60 分钟挂机 +75%' },
    /* ---- 炼金药水：战斗即时消耗，可在装备栏预约 2 个药水槽 ---- */
    { id: 'potion_heal', name: '便灵回复药', icon: itemPic('flush'), out: 1, outItem: 'potion_heal', alch: true, lvNeed: 16, dur: 60,
      cost: 1200, mat: { compressed: 4, shards: 3 }, desc: '压缩便便 ×4 + 塔碎片 ×3；战斗中喝下，立刻回复 40% 最大生命' },
    { id: 'potion_mana', name: '法力药水', icon: itemPic('essence'), out: 1, outItem: 'potion_mana', alch: true, lvNeed: 18, dur: 75,
      cost: 2000, mat: { dry: 4, shards: 4 }, desc: '干粪砖 ×4 + 塔碎片 ×4；战斗中喝下，立刻回复 50% 法力' },
    { id: 'potion_atk', name: '狂暴药水', icon: itemPic('goldpoop'), out: 1, outItem: 'potion_atk', alch: true, lvNeed: 21, dur: 90,
      cost: 5000, mat: { fertilizer: 2, essence: 1 }, desc: '有机肥 ×2 + 精华 ×1；战斗中喝下，接下来 3 回合攻击 +30%' },
    { id: 'potion_guard', name: '铁壁药水', icon: itemPic('crystal'), out: 1, outItem: 'potion_guard', alch: true, lvNeed: 25, dur: 120,
      cost: 9000, mat: { gold: 1, crystal: 1 }, desc: '黄金便便 ×1 + 虚空结晶 ×1；战斗中喝下，接下来 3 回合受到伤害 -40%' },
    { id: 'potion_cleanse', name: '净化药水', icon: itemPic('s_diamond'), out: 1, outItem: 'potion_cleanse', alch: true, lvNeed: 28, dur: 150,
      cost: 15000, mat: { diamond: 2, essence: 2 }, desc: '钻石 ×2 + 精华 ×2；战斗中喝下，清除中毒并回复 15% 生命' },
    /* 2026.12.9.87 药水/料理/专属装备全量配方 */
    { id: 'brew_swift', name: '迅捷药水', icon: itemPic('potion_swift'), out: 1, outItem: 'potion_swift', alch: true, lvNeed: 19, dur: 60,
      cost: 2500, mat: { compressed: 5, shards: 4 }, desc: '迅捷药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_regen', name: '再生药水', icon: itemPic('potion_regen'), out: 1, outItem: 'potion_regen', alch: true, lvNeed: 21, dur: 65,
      cost: 3200, mat: { dry: 5, shards: 4 }, desc: '再生药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_shield', name: '护盾药水', icon: itemPic('potion_shield'), out: 1, outItem: 'potion_shield', alch: true, lvNeed: 23, dur: 70,
      cost: 4000, mat: { compressed: 6, shards: 5 }, desc: '护盾药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_antidote', name: '解毒药水', icon: itemPic('potion_antidote'), out: 1, outItem: 'potion_antidote', alch: true, lvNeed: 18, dur: 75,
      cost: 1800, mat: { tissue: 3, shards: 3 }, desc: '解毒药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_wake', name: '醒神药水', icon: itemPic('potion_wake'), out: 1, outItem: 'potion_wake', alch: true, lvNeed: 18, dur: 80,
      cost: 1800, mat: { moss: 6, shards: 3 }, desc: '醒神药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_luck', name: '幸运药水', icon: itemPic('potion_luck'), out: 1, outItem: 'potion_luck', alch: true, lvNeed: 21, dur: 85,
      cost: 3000, mat: { compressed: 6, shards: 5 }, desc: '幸运药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_fireres', name: '火抗药水', icon: itemPic('potion_fireres'), out: 1, outItem: 'potion_fireres', alch: true, lvNeed: 23, dur: 90,
      cost: 4000, mat: { dry: 6, shards: 5 }, desc: '火抗药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_iceres', name: '冰抗药水', icon: itemPic('potion_iceres'), out: 1, outItem: 'potion_iceres', alch: true, lvNeed: 23, dur: 95,
      cost: 4000, mat: { dry: 6, shards: 5 }, desc: '冰抗药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_thunderres', name: '雷抗药水', icon: itemPic('potion_thunderres'), out: 1, outItem: 'potion_thunderres', alch: true, lvNeed: 25, dur: 100,
      cost: 5500, mat: { fertilizer: 2, shards: 7 }, desc: '雷抗药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_darkres', name: '暗抗药水', icon: itemPic('potion_darkres'), out: 1, outItem: 'potion_darkres', alch: true, lvNeed: 25, dur: 105,
      cost: 5500, mat: { fertilizer: 2, shards: 7 }, desc: '暗抗药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_lifesteal', name: '吸血药水', icon: itemPic('potion_lifesteal'), out: 1, outItem: 'potion_lifesteal', alch: true, lvNeed: 26, dur: 110,
      cost: 7000, mat: { dry: 8, essence: 1 }, desc: '吸血药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_thorns', name: '反伤药水', icon: itemPic('potion_thorns'), out: 1, outItem: 'potion_thorns', alch: true, lvNeed: 26, dur: 115,
      cost: 7000, mat: { compressed: 10, essence: 1 }, desc: '反伤药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_magic', name: '法强药水', icon: itemPic('potion_magic'), out: 1, outItem: 'potion_magic', alch: true, lvNeed: 28, dur: 120,
      cost: 9000, mat: { fertilizer: 3, essence: 2 }, desc: '法强药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_crit', name: '暴击药水', icon: itemPic('potion_crit'), out: 1, outItem: 'potion_crit', alch: true, lvNeed: 28, dur: 125,
      cost: 9000, mat: { dry: 10, essence: 2 }, desc: '暴击药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_dodge', name: '闪避药水', icon: itemPic('potion_dodge'), out: 1, outItem: 'potion_dodge', alch: true, lvNeed: 30, dur: 130,
      cost: 11000, mat: { tissue: 8, crystal: 1 }, desc: '闪避药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_revive', name: '复活药水', icon: itemPic('potion_revive'), out: 1, outItem: 'potion_revive', alch: true, lvNeed: 31, dur: 135,
      cost: 16000, mat: { gold: 1, essence: 3 }, desc: '复活药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_time', name: '时空药水', icon: itemPic('potion_time'), out: 1, outItem: 'potion_time', alch: true, lvNeed: 33, dur: 140,
      cost: 20000, mat: { gold: 2, crystal: 2 }, desc: '时空药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_void', name: '虚空药水', icon: itemPic('potion_void'), out: 1, outItem: 'potion_void', alch: true, lvNeed: 35, dur: 145,
      cost: 26000, mat: { gold: 3, crystal: 3 }, desc: '虚空药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_brilliant', name: '璀璨药水', icon: itemPic('potion_brilliant'), out: 1, outItem: 'potion_brilliant', alch: true, lvNeed: 38, dur: 150,
      cost: 45000, mat: { gold: 5, diamond: 2, brilliant: 1 }, desc: '璀璨药水；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'brew_ultimate', name: '终极便灵药', icon: itemPic('potion_ultimate'), out: 1, outItem: 'potion_ultimate', alch: true, lvNeed: 41, dur: 155,
      cost: 90000, mat: { gold: 10, diamond: 5, brilliant: 3 }, desc: '终极便灵药；炼金台产出，放入装备栏快捷槽，战斗中即时使用' },
    { id: 'cook_biscuit', name: '压缩饼干', icon: itemPic('dish_biscuit'), out: 1, outItem: 'dish_biscuit', cook: true, lvNeed: 18, dur: 40,
      cost: 1200, mat: { compressed: 2 }, desc: '压缩饼干；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_roll', name: '面巾纸春卷', icon: itemPic('dish_roll'), out: 1, outItem: 'dish_roll', cook: true, lvNeed: 19, dur: 48,
      cost: 1600, mat: { tissue: 2, compressed: 1 }, desc: '面巾纸春卷；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_bricktoast', name: '干粪砖烤饼', icon: itemPic('dish_bricktoast'), out: 1, outItem: 'dish_bricktoast', cook: true, lvNeed: 20, dur: 56,
      cost: 2200, mat: { dry: 2, compressed: 1 }, desc: '干粪砖烤饼；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_salad', name: '有机肥沙拉', icon: itemPic('dish_salad'), out: 1, outItem: 'dish_salad', cook: true, lvNeed: 21, dur: 64,
      cost: 3000, mat: { fertilizer: 1, moss: 3 }, desc: '有机肥沙拉；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_dustcookie', name: '塔尘曲奇', icon: itemPic('dish_dustcookie'), out: 1, outItem: 'dish_dustcookie', cook: true, lvNeed: 21, dur: 72,
      cost: 3500, mat: { towerdust: 3, compressed: 1 }, desc: '塔尘曲奇；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_noodle', name: '塔纹拉面', icon: itemPic('dish_noodle'), out: 1, outItem: 'dish_noodle', cook: true, lvNeed: 22, dur: 80,
      cost: 4200, mat: { towerrune: 2, tissue: 2 }, desc: '塔纹拉面；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_ember', name: '塔烬烤串', icon: itemPic('dish_ember'), out: 1, outItem: 'dish_ember', cook: true, lvNeed: 23, dur: 88,
      cost: 5000, mat: { towerember: 2, dry: 2 }, desc: '塔烬烤串；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_core', name: '塔核汤圆', icon: itemPic('dish_core'), out: 1, outItem: 'dish_core', cook: true, lvNeed: 24, dur: 96,
      cost: 6000, mat: { towercore: 1, fertilizer: 1 }, desc: '塔核汤圆；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_crown', name: '塔冠布丁', icon: itemPic('dish_crown'), out: 1, outItem: 'dish_crown', cook: true, lvNeed: 25, dur: 104,
      cost: 7500, mat: { towercrown: 1, gold: 1 }, desc: '塔冠布丁；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_bento', name: '黄金便当', icon: itemPic('dish_bento'), out: 1, outItem: 'dish_bento', cook: true, lvNeed: 27, dur: 112,
      cost: 12000, mat: { gold: 1, fertilizer: 2, dry: 3 }, desc: '黄金便当；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_diamond', name: '钻石糖', icon: itemPic('dish_diamond'), out: 1, outItem: 'dish_diamond', cook: true, lvNeed: 27, dur: 120,
      cost: 15000, mat: { diamond: 1, compressed: 5 }, desc: '钻石糖；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_jelly', name: '精华果冻', icon: itemPic('dish_jelly'), out: 1, outItem: 'dish_jelly', cook: true, lvNeed: 28, dur: 128,
      cost: 16000, mat: { essence: 1, tissue: 3 }, desc: '精华果冻；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_rainbowice', name: '彩虹刨冰', icon: itemPic('dish_rainbowice'), out: 1, outItem: 'dish_rainbowice', cook: true, lvNeed: 29, dur: 136,
      cost: 22000, mat: { crystal: 1, diamond: 2 }, desc: '彩虹刨冰；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_sushi', name: '银河寿司', icon: itemPic('dish_sushi'), out: 1, outItem: 'dish_sushi', cook: true, lvNeed: 30, dur: 144,
      cost: 26000, mat: { ore: 5, tissue: 3 }, desc: '银河寿司；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_burger', name: '机甲汉堡', icon: itemPic('dish_burger'), out: 1, outItem: 'dish_burger', cook: true, lvNeed: 32, dur: 152,
      cost: 35000, mat: { fertilizer: 3, gold: 1 }, desc: '机甲汉堡；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_hotpot', name: '龙王火锅', icon: itemPic('dish_hotpot'), out: 1, outItem: 'dish_hotpot', cook: true, lvNeed: 32, dur: 160,
      cost: 45000, mat: { gold: 2, crystal: 2 }, desc: '龙王火锅；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_ghost', name: '幽灵慕斯', icon: itemPic('dish_ghost'), out: 1, outItem: 'dish_ghost', cook: true, lvNeed: 33, dur: 168,
      cost: 60000, mat: { towerember: 3, essence: 2 }, desc: '幽灵慕斯；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_voidpudding', name: '虚空布丁', icon: itemPic('dish_voidpudding'), out: 1, outItem: 'dish_voidpudding', cook: true, lvNeed: 35, dur: 176,
      cost: 90000, mat: { gold: 3, crystal: 3 }, desc: '虚空布丁；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_brilliantcake', name: '璀璨蛋糕', icon: itemPic('dish_brilliantcake'), out: 1, outItem: 'dish_brilliantcake', cook: true, lvNeed: 37, dur: 184,
      cost: 130000, mat: { brilliant: 1, gold: 2 }, desc: '璀璨蛋糕；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_soda', name: '星尘气泡水', icon: itemPic('dish_soda'), out: 1, outItem: 'dish_soda', cook: true, lvNeed: 38, dur: 192,
      cost: 30000, mat: { diamond: 2, crystal: 1 }, desc: '星尘气泡水；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'cook_ultimate', name: '终极便便盛宴', icon: itemPic('dish_ultimate'), out: 1, outItem: 'dish_ultimate', cook: true, lvNeed: 40, dur: 200,
      cost: 160000, mat: { gold: 6, diamond: 4, brilliant: 2 }, desc: '终极便便盛宴；烹饪台产出，提前放入装备栏料理槽' },
    { id: 'uni_mocha', name: '暖炉咖啡盾', icon: itemPic('u_mocha'), out: 1, equip: true, cost: 8000, mat: { fp_mocha: 20, shards: 15 }, tech: 'compress1', lvNeed: 16, desc: '用 暖炉咖啡盾 产出的风味便便凝成专属装备' },
    { id: 'uni_hotpot', name: '九宫红汤锅', icon: itemPic('u_hotpot'), out: 1, equip: true, cost: 8000, mat: { fp_hotpot: 20, shards: 15 }, tech: 'compress1', lvNeed: 16, desc: '用 九宫红汤锅 产出的风味便便凝成专属装备' },
    { id: 'uni_icecream', name: '樱桃霜杖', icon: itemPic('u_icecream'), out: 1, equip: true, cost: 8000, mat: { fp_icecream: 20, shards: 15 }, tech: 'compress1', lvNeed: 18, desc: '用 樱桃霜杖 产出的风味便便凝成专属装备' },
    { id: 'uni_gamer', name: '像素手柄剑', icon: itemPic('u_gamer'), out: 1, equip: true, cost: 8000, mat: { fp_gamer: 20, shards: 15 }, tech: 'compress1', lvNeed: 22, desc: '用 像素手柄剑 产出的风味便便凝成专属装备' },
    { id: 'uni_bookworm', name: '浮空书页披风', icon: itemPic('u_bookworm'), out: 1, equip: true, cost: 8000, mat: { fp_bookworm: 20, shards: 15 }, tech: 'compress1', lvNeed: 16, desc: '用 浮空书页披风 产出的风味便便凝成专属装备' },
    { id: 'uni_flower', name: '繁花藤环', icon: itemPic('u_flower'), out: 1, equip: true, cost: 8000, mat: { fp_flower: 20, shards: 15 }, tech: 'compress1', lvNeed: 22, desc: '用 繁花藤环 产出的风味便便凝成专属装备' },
    { id: 'uni_music', name: '音浪金琴', icon: itemPic('u_music'), out: 1, equip: true, cost: 8000, mat: { fp_music: 20, shards: 15 }, tech: 'compress1', lvNeed: 22, desc: '用 音浪金琴 产出的风味便便凝成专属装备' },
    { id: 'uni_bee', name: '蜂翼机甲', icon: itemPic('u_bee'), out: 1, equip: true, cost: 12000, mat: { fp_bee: 20, shards: 30 }, tech: 'compress1', lvNeed: 28, desc: '用 蜂翼机甲 产出的风味便便凝成专属装备' },
    { id: 'uni_cloud', name: '雷雨云护符', icon: itemPic('u_cloud'), out: 1, equip: true, cost: 8000, mat: { fp_cloud: 20, shards: 15 }, tech: 'compress1', lvNeed: 16, desc: '用 雷雨云护符 产出的风味便便凝成专属装备' },
    { id: 'uni_moon', name: '月牙陨石杖', icon: itemPic('u_moon'), out: 1, equip: true, cost: 12000, mat: { fp_moon: 20, shards: 30 }, tech: 'compress1', lvNeed: 28, desc: '用 月牙陨石杖 产出的风味便便凝成专属装备' },
  ];
  /* 炼金台开得晚：Lv.16 才出现，作为缺风味材料时的定向转化路线，不直接给便灵 */
  var ALCH_LV = 16;   /* 与 SYSTEM_LV.alch 同步：Lv.16 开放炼金 */
  function alchOpen() { return lv >= ALCH_LV; }
  var tech = {};
  var recipeFlags = {};   /* 非研究的配方解锁，例如守塔人任务给的挑战塔门票 */
  var sysSeen = { tech: 0, craft: 0, spirit: 0 };   /* 系统渐进解锁：没到时机不显示入口 */
  function techUnlocked(id) { return !id || !!tech[id] || !!recipeFlags[id]; }
  /* 一次蓄满能挤几坨：由「双份 / 三份挤压」两个科技叠加决定 */
  function holdMult() {
    var n = 1;
    for (var i = 2; i <= 10; i++) if (techUnlocked('multi' + i)) n = Math.max(n, i);
    for (var j = 0; j < MULTI_HIGH_TECH_NODES.length; j++) {
      var t = MULTI_HIGH_TECH_NODES[j];
      if (techUnlocked(t.id)) n = Math.max(n, t.multiN);
    }
    return n;
  }
  /* 解锁只看花费：可用便便够就能点，不再检查累计/前置/材料 */
  function techLockReason(t) {
    if (t.req && !techUnlocked(t.req)) {
      var rq = techById(t.req);
      return '需先研究「' + (rq ? rq.name : t.req) + '」';
    }
    return rawPoop < (t.cost || 0) ? '可用便便不足' : '';
  }
  /* 锁定原因要直接写在卡片上：光把按钮置灰、title 只写"消耗X币"，玩家看不出是缺前置还是缺币；
     而且 disabled 按钮不触发 click，原先点击时的 toast 提示根本走不到。 */
  function techLockTip(reason) {
    return reason ? '<span class="tech-need lock-tip">🔒 ' + esc(reason) + '</span>' : '';
  }
  function clogChance(auto) {
    /* 高压疏通：手动堵点 12% → 5%，自动冲水 2% → 1% */
    if (techUnlocked('unclog2')) return auto ? 0.01 : 0.05;
    if (auto) {
      return techUnlocked('unclog1')
        ? cfgNum(CLOG.AUTO_CHANCE_UNCLOG, 0.02, 0, 1)
        : cfgNum(CLOG.AUTO_CHANCE, 0.08, 0, 1);
    }
    return techUnlocked('unclog1')
      ? cfgNum(CLOG.FULL_CHANCE_UNCLOG, 0.12, 0, 1)
      : cfgNum(CLOG.FULL_CHANCE, 0.4, 0, 1);
  }

  /* 背包物品：同类物品合并成一格（堆叠），便便显示的是可用存量 rawPoop */
  function itemPic(id, cls) {
    return '<img class="ii' + (cls ? ' ' + cls : '') + '" src="assets/art/' + id + '.webp" alt="" draggable="false" onerror="this.style.opacity=0">';
  }
  function brilliantIcon(cls) {
    return '<img class="ii br-ic' + (cls ? ' ' + cls : '') + '" src="assets/art/brilliant.webp" alt="璀璨便便" draggable="false">';
  }
  function skinIcon(sk) {
    var f = skinFilter(sk);
    return '<img class="ii" src="assets/art/s_' + skinArt(sk) + '.webp"' +
      (f ? ' style="filter:' + f + '"' : '') + ' alt="" draggable="false" onerror="this.style.opacity=0">';
  }
  /* 便便币：不在背包里单开一套货币，它就是「可用便便」的计价形态，1 币 = 1 坨 */
  function coinIcon(cls) {
    return '<img class="coin-ic' + (cls ? ' ' + cls : '') + '" src="assets/art/poopcoin.webp" alt="便便币" draggable="false">';
  }
  function coinAmt(n) { return '<span class="coin-amt">' + coinIcon() + '<b>' + fmt(n) + '</b></span>'; }
  var BAG_ITEMS = [
    { id: 'coin', name: '便便币', icon: coinIcon('md'), tip: '基础货币 · 所有制作、科技与交易都用它', coin: true },
    { id: 'poop', name: '便便', icon: itemPic('poop'), tip: '冲水后自动入袋，可用于制作' },
    { id: 'compressed', name: '压缩便便', icon: itemPic('compressed'), tip: '由便便压缩而成，制作材料' },
    { id: 'dry', name: '干粪砖', icon: itemPic('dry'), tip: '烘干后的压缩便便，发酵材料' },
    { id: 'fertilizer', name: '有机肥', icon: itemPic('fertilizer'), tip: '发酵完成的肥料，可固化成黄金便便' },
    { id: 'gold', name: '黄金便便', icon: itemPic('goldpoop'), tip: '稀有收藏品，可用作战斗终结技' },
    { id: 'shards', name: '塔碎片', icon: itemPic('shards'), tip: '挑战塔奖励材料，击败 Boss 的稀有产出' },
    { id: 'towerkey', name: '挑战塔门票', icon: itemPic('towerkey'), tip: '守塔人盖过章的旧铜票，越往上爬越难求' },
    { id: 'towerdust', name: '塔尘', icon: itemPic('shards'), tip: '挑战塔 1–20 层专属材料 · 低层砖缝里扫出来的细屑' },
    { id: 'towerrune', name: '塔纹', icon: itemPic('essence'), tip: '挑战塔 21–40 层专属材料 · 刻着旧符文的瓷片' },
    { id: 'towerember', name: '塔烬', icon: itemPic('crystal'), tip: '挑战塔 41–60 层专属材料 · 不会熄灭的冷火余烬' },
    { id: 'towercore', name: '塔核', icon: itemPic('s_diamond'), tip: '挑战塔 61–80 层专属材料 · 守卫体内的瓷白核心' },
    { id: 'towercrown', name: '塔冠', icon: itemPic('brilliant'), tip: '挑战塔 81–100 层专属材料 · 只有登顶者才见得到' },
    { id: 'essence', name: '精华', icon: itemPic('essence'), tip: '击败 Boss 的稀有产出，用于制作终极配方' },
    { id: 'brilliant', name: '璀璨便便', icon: itemPic('brilliant'), tip: '极其稀有的特殊物品 · 可在结伴里当信物' },
    { id: 'moss', name: '便便苔', icon: itemPic('moss'), tip: '探索采集：草原上长出的便便植物' },
    { id: 'ore', name: '流光矿', icon: itemPic('ore'), tip: '探索采集：矿场里挖出的发光矿石' },
    { id: 'diamond', name: '钻石', icon: itemPic('s_diamond'), tip: '探索深处的结晶 · 便灵升阶的硬通货' },
    { id: 'tissue', name: '面巾纸', icon: itemPic('tissue'), tip: '神殿与云端的柔软纸巾 · 能编成轻甲与典籍' },
    { id: 'crystal', name: '虚空结晶', icon: itemPic('crystal'), tip: '深层遗迹里结晶化的便便 · 装备 +7 以上强化必需' },
    { id: 'flush', name: '通便冲剂', icon: itemPic('flush'), tip: '一包下去立刻畅通 · 用掉后药理冲刺冷却归零', use: 'flush' },
    { id: 'wishcoin', name: '结伴符', icon: itemPic('wishcoin'), tip: '刻着便便纹的金符 · 免费用一次结伴，必得一位你还没有的史诗或传说便灵；便灵全收齐后转为共鸣 / 返还璀璨', use: 'wishcoin' },
    { id: 'gearbox', name: '成长装备箱', icon: ICONS.box, tip: '按当前进度开出一件适合你的未拥有装备 · 不会开出过时的低级货', use: 'gearbox' },
    { id: 'dish_tea', name: '热便便茶', icon: itemPic('flush'), tip: '料理 · 喝下后 20 分钟挂机产出 +20%', use: 'food', food: { mult: 1.2, dur: 1200, name: '热便便茶' } },
    { id: 'dish_soup', name: '发酵浓汤', icon: itemPic('fertilizer'), tip: '料理 · 喝下后 30 分钟挂机产出 +35%', use: 'food', food: { mult: 1.35, dur: 1800, name: '发酵浓汤' } },
    { id: 'dish_feast', name: '便便盛宴', icon: itemPic('goldpoop'), tip: '料理 · 吃下后 45 分钟挂机产出 +50%', use: 'food', food: { mult: 1.5, dur: 2700, name: '便便盛宴' } },
    { id: 'dish_dessert', name: '虚空甜点', icon: itemPic('s_diamond'), tip: '料理 · 吃下后 60 分钟挂机产出 +75%', use: 'food', food: { mult: 1.75, dur: 3600, name: '虚空甜点' } },
    { id: 'potion_heal', name: '便灵回复药', icon: itemPic('flush'), tip: '战斗消耗 · 喝下立刻回复 40% 最大生命', use: 'potion', potion: { kind: 'heal', heal: 0.4 } },
    { id: 'potion_mana', name: '法力药水', icon: itemPic('essence'), tip: '战斗消耗 · 喝下立刻回复 50% 法力', use: 'potion', potion: { kind: 'mana', mana: 0.5 } },
    { id: 'potion_atk', name: '狂暴药水', icon: itemPic('goldpoop'), tip: '战斗消耗 · 接下来 3 回合攻击 +30%', use: 'potion', potion: { kind: 'atk', atk: 0.3, turns: 3 } },
    { id: 'potion_guard', name: '铁壁药水', icon: itemPic('crystal'), tip: '战斗消耗 · 接下来 3 回合受到伤害 -40%', use: 'potion', potion: { kind: 'guard', guard: 0.4, turns: 3 } },
    { id: 'potion_cleanse', name: '净化药水', icon: itemPic('s_diamond'), tip: '战斗消耗 · 清除中毒并回复 15% 生命', use: 'potion', potion: { kind: 'cleanse', heal: 0.15 } },
    /* 2026.12.9.87 药水/料理全量接入（图标来自 assets/generated/consumables） */
    { id: 'potion_swift', name: '迅捷药水', icon: itemPic('potion_swift'), tip: '战斗消耗 · 速度提升', use: 'potion', potion: { kind: 'atk', atk: 0.15, turns: 3 } },
    { id: 'potion_regen', name: '再生药水', icon: itemPic('potion_regen'), tip: '战斗消耗 · 持续回复生命', use: 'potion', potion: { kind: 'heal', heal: 0.2 } },
    { id: 'potion_shield', name: '护盾药水', icon: itemPic('potion_shield'), tip: '战斗消耗 · 获得护盾', use: 'potion', potion: { kind: 'guard', guard: 0.3, turns: 3 } },
    { id: 'potion_antidote', name: '解毒药水', icon: itemPic('potion_antidote'), tip: '战斗消耗 · 解除中毒', use: 'potion', potion: { kind: 'cleanse', heal: 0.12 } },
    { id: 'potion_wake', name: '醒神药水', icon: itemPic('potion_wake'), tip: '战斗消耗 · 清除昏睡', use: 'potion', potion: { kind: 'cleanse', heal: 0.12 } },
    { id: 'potion_luck', name: '幸运药水', icon: itemPic('potion_luck'), tip: '战斗消耗 · 掉落率提升', use: 'potion', potion: { kind: 'atk', atk: 0.15, turns: 3 } },
    { id: 'potion_fireres', name: '火抗药水', icon: itemPic('potion_fireres'), tip: '战斗消耗 · 火焰伤害减免', use: 'potion', potion: { kind: 'guard', guard: 0.3, turns: 3 } },
    { id: 'potion_iceres', name: '冰抗药水', icon: itemPic('potion_iceres'), tip: '战斗消耗 · 冰霜伤害减免', use: 'potion', potion: { kind: 'guard', guard: 0.3, turns: 3 } },
    { id: 'potion_thunderres', name: '雷抗药水', icon: itemPic('potion_thunderres'), tip: '战斗消耗 · 雷电伤害减免', use: 'potion', potion: { kind: 'guard', guard: 0.3, turns: 3 } },
    { id: 'potion_darkres', name: '暗抗药水', icon: itemPic('potion_darkres'), tip: '战斗消耗 · 暗影伤害减免', use: 'potion', potion: { kind: 'guard', guard: 0.3, turns: 3 } },
    { id: 'potion_lifesteal', name: '吸血药水', icon: itemPic('potion_lifesteal'), tip: '战斗消耗 · 攻击附带吸血', use: 'potion', potion: { kind: 'atk', atk: 0.2, turns: 3 } },
    { id: 'potion_thorns', name: '反伤药水', icon: itemPic('potion_thorns'), tip: '战斗消耗 · 反弹部分伤害', use: 'potion', potion: { kind: 'guard', guard: 0.2, turns: 3 } },
    { id: 'potion_magic', name: '法强药水', icon: itemPic('potion_magic'), tip: '战斗消耗 · 法术强度提升', use: 'potion', potion: { kind: 'atk', atk: 0.2, turns: 3 } },
    { id: 'potion_crit', name: '暴击药水', icon: itemPic('potion_crit'), tip: '战斗消耗 · 暴击率提升', use: 'potion', potion: { kind: 'atk', atk: 0.15, turns: 3 } },
    { id: 'potion_dodge', name: '闪避药水', icon: itemPic('potion_dodge'), tip: '战斗消耗 · 闪避率提升', use: 'potion', potion: { kind: 'guard', guard: 0.15, turns: 3 } },
    { id: 'potion_revive', name: '复活药水', icon: itemPic('potion_revive'), tip: '战斗消耗 · 自动复活一次', use: 'potion', potion: { kind: 'heal', heal: 0.45 } },
    { id: 'potion_time', name: '时空药水', icon: itemPic('potion_time'), tip: '战斗消耗 · 加速行动', use: 'potion', potion: { kind: 'atk', atk: 0.15, turns: 3 } },
    { id: 'potion_void', name: '虚空药水', icon: itemPic('potion_void'), tip: '战斗消耗 · 穿透部分防御', use: 'potion', potion: { kind: 'atk', atk: 0.15, turns: 3 } },
    { id: 'potion_brilliant', name: '璀璨药水', icon: itemPic('potion_brilliant'), tip: '战斗消耗 · 全属性提升', use: 'potion', potion: { kind: 'atk', atk: 0.2, turns: 3, guard: 0.2 } },
    { id: 'potion_ultimate', name: '终极便灵药', icon: itemPic('potion_ultimate'), tip: '战斗消耗 · 全属性大幅提升', use: 'potion', potion: { kind: 'atk', atk: 0.4, turns: 3, guard: 0.4 } },
    { id: 'dish_biscuit', name: '压缩饼干', icon: itemPic('dish_biscuit'), tip: '料理 · 点击+20%', use: 'food', food: { mult: 1.15, dur: 900, name: '压缩饼干' } },
    { id: 'dish_roll', name: '面巾纸春卷', icon: itemPic('dish_roll'), tip: '料理 · 点击+25%', use: 'food', food: { mult: 1.2, dur: 900, name: '面巾纸春卷' } },
    { id: 'dish_bricktoast', name: '干粪砖烤饼', icon: itemPic('dish_bricktoast'), tip: '料理 · 挂机+25%', use: 'food', food: { mult: 1.2, dur: 1200, name: '干粪砖烤饼' } },
    { id: 'dish_salad', name: '有机肥沙拉', icon: itemPic('dish_salad'), tip: '料理 · 挂机+30%', use: 'food', food: { mult: 1.25, dur: 1500, name: '有机肥沙拉' } },
    { id: 'dish_dustcookie', name: '塔尘曲奇', icon: itemPic('dish_dustcookie'), tip: '料理 · 探索掉落+10%', use: 'food', food: { mult: 1.1, dur: 1200, name: '塔尘曲奇' } },
    { id: 'dish_noodle', name: '塔纹拉面', icon: itemPic('dish_noodle'), tip: '料理 · 战斗经验+15%', use: 'food', food: { mult: 1.15, dur: 1500, name: '塔纹拉面' } },
    { id: 'dish_ember', name: '塔烬烤串', icon: itemPic('dish_ember'), tip: '料理 · 攻击+20%', use: 'food', food: { mult: 1.2, dur: 1800, name: '塔烬烤串' } },
    { id: 'dish_core', name: '塔核汤圆', icon: itemPic('dish_core'), tip: '料理 · 防御+20%', use: 'food', food: { mult: 1.2, dur: 1800, name: '塔核汤圆' } },
    { id: 'dish_crown', name: '塔冠布丁', icon: itemPic('dish_crown'), tip: '料理 · 全属性+10%', use: 'food', food: { mult: 1.25, dur: 2400, name: '塔冠布丁' } },
    { id: 'dish_bento', name: '黄金便当', icon: itemPic('dish_bento'), tip: '料理 · 挂机+55%', use: 'food', food: { mult: 1.55, dur: 2700, name: '黄金便当' } },
    { id: 'dish_diamond', name: '钻石糖', icon: itemPic('dish_diamond'), tip: '料理 · 暴击+10%', use: 'food', food: { mult: 1.15, dur: 1800, name: '钻石糖' } },
    { id: 'dish_jelly', name: '精华果冻', icon: itemPic('dish_jelly'), tip: '料理 · 法力回复+20%', use: 'food', food: { mult: 1.15, dur: 1500, name: '精华果冻' } },
    { id: 'dish_rainbowice', name: '彩虹刨冰', icon: itemPic('dish_rainbowice'), tip: '料理 · 挂机+60%', use: 'food', food: { mult: 1.6, dur: 3000, name: '彩虹刨冰' } },
    { id: 'dish_sushi', name: '银河寿司', icon: itemPic('dish_sushi'), tip: '料理 · 探索收益+20%', use: 'food', food: { mult: 1.2, dur: 2400, name: '银河寿司' } },
    { id: 'dish_burger', name: '机甲汉堡', icon: itemPic('dish_burger'), tip: '料理 · 攻击+30%', use: 'food', food: { mult: 1.3, dur: 2700, name: '机甲汉堡' } },
    { id: 'dish_hotpot', name: '龙王火锅', icon: itemPic('dish_hotpot'), tip: '料理 · 全属性+20%', use: 'food', food: { mult: 1.35, dur: 3000, name: '龙王火锅' } },
    { id: 'dish_ghost', name: '幽灵慕斯', icon: itemPic('dish_ghost'), tip: '料理 · 闪避+15%', use: 'food', food: { mult: 1.2, dur: 2700, name: '幽灵慕斯' } },
    { id: 'dish_voidpudding', name: '虚空布丁', icon: itemPic('dish_voidpudding'), tip: '料理 · 挂机+80%', use: 'food', food: { mult: 1.8, dur: 3600, name: '虚空布丁' } },
    { id: 'dish_brilliantcake', name: '璀璨蛋糕', icon: itemPic('dish_brilliantcake'), tip: '料理 · 挂机+100%', use: 'food', food: { mult: 2.0, dur: 3600, name: '璀璨蛋糕' } },
    { id: 'dish_soda', name: '星尘气泡水', icon: itemPic('dish_soda'), tip: '料理 · 队列速度+10%', use: 'food', food: { mult: 1.2, dur: 1800, name: '星尘气泡水' } },
    { id: 'dish_ultimate', name: '终极便便盛宴', icon: itemPic('dish_ultimate'), tip: '料理 · 全属性+30%', use: 'food', food: { mult: 1.4, dur: 4200, name: '终极便便盛宴' } },
  ];
  /* 风味便便：每种便灵独有的材料。可 1:1 换成便便币，也是该便灵升阶的指定材料。 */
  SKINS.forEach(function (sk) {
    BAG_ITEMS.push({
      id: 'fp_' + sk.id,
      name: sk.name.replace(/屎$/, '') + '味便便',
      icon: '<span class="fp-ico fp-' + sk.id + '" style="--fp:' + sk.body + '">' + itemPic('poop') + '</span>',
      tip: '「' + sk.name + '」产出的风味便便 · 可在交易页卖出，升阶也要用',
      flavor: sk.id
    });
  });
  var ITEM_USE_BTN = { flush: '立即冲开', wishcoin: '凭符结伴 · 必得新伙伴', gearbox: '打开装备箱',
    dish_tea: '喝下 · 挂机 +20% / 20分', dish_soup: '喝下 · 挂机 +35% / 30分', dish_feast: '吃下 · 挂机 +50% / 45分', dish_dessert: '吃下 · 挂机 +75% / 60分',
    potion_heal: '战斗中使用 · 回复 40% 生命', potion_mana: '战斗中使用 · 回复 50% 法力',
    potion_atk: '战斗中使用 · 3 回合攻击 +30%', potion_guard: '战斗中使用 · 3 回合减伤 40%', potion_cleanse: '战斗中使用 · 清毒并回血',
    potion_swift: '战斗中使用 · 速度提升', potion_regen: '战斗中使用 · 持续回复生命', potion_shield: '战斗中使用 · 获得护盾', potion_antidote: '战斗中使用 · 解除中毒', potion_wake: '战斗中使用 · 清除昏睡', potion_luck: '战斗中使用 · 掉落率提升', potion_fireres: '战斗中使用 · 火焰伤害减免', potion_iceres: '战斗中使用 · 冰霜伤害减免', potion_thunderres: '战斗中使用 · 雷电伤害减免', potion_darkres: '战斗中使用 · 暗影伤害减免', potion_lifesteal: '战斗中使用 · 攻击附带吸血', potion_thorns: '战斗中使用 · 反弹部分伤害', potion_magic: '战斗中使用 · 法术强度提升', potion_crit: '战斗中使用 · 暴击率提升', potion_dodge: '战斗中使用 · 闪避率提升', potion_revive: '战斗中使用 · 自动复活一次', potion_time: '战斗中使用 · 加速行动', potion_void: '战斗中使用 · 穿透部分防御', potion_brilliant: '战斗中使用 · 全属性提升', potion_ultimate: '战斗中使用 · 全属性大幅提升', dish_biscuit: '吃下 · 点击+20%', dish_roll: '吃下 · 点击+25%', dish_bricktoast: '吃下 · 挂机+25%', dish_salad: '吃下 · 挂机+30%', dish_dustcookie: '吃下 · 探索掉落+10%', dish_noodle: '吃下 · 战斗经验+15%', dish_ember: '吃下 · 攻击+20%', dish_core: '吃下 · 防御+20%', dish_crown: '吃下 · 全属性+10%', dish_bento: '吃下 · 挂机+55%', dish_diamond: '吃下 · 暴击+10%', dish_jelly: '吃下 · 法力回复+20%', dish_rainbowice: '吃下 · 挂机+60%', dish_sushi: '吃下 · 探索收益+20%', dish_burger: '吃下 · 攻击+30%', dish_hotpot: '吃下 · 全属性+20%', dish_ghost: '吃下 · 闪避+15%', dish_voidpudding: '吃下 · 挂机+80%', dish_brilliantcake: '吃下 · 挂机+100%', dish_soda: '吃下 · 队列速度+10%', dish_ultimate: '吃下 · 全属性+30%' };
  var bagItems = {};
  function bagCount(id) { return id === 'poop' ? rawPoop : (id === 'coin' ? rawPoop : (id === 'brilliant' ? brilliant : (bagItems[id] || 0))); }

  /* ===== 挑战塔数据与战斗核心 ===== */
  var ARENAS = [
    { name:'下水道',      tone:'#8A6A44', bg:'#EFE0C6', desc:'潮气最重的一段暗渠，粪水正在慢慢流过' },
    { name:'化粪池',      tone:'#5E7A4A', bg:'#E6EBD6', desc:'发酵中的绿色沼泽，气泡一天到晚往上冒' },
    { name:'宇宙厕所',    tone:'#4A3E7A', bg:'#E2DEEE', desc:'漂在轨道上的瓷白遗迹，重力早就坏掉了' },
    { name:'卫生纸神殿',  tone:'#9B6FBF', bg:'#F3E5F2', desc:'卷纸堆成的最后圣殿，女王住在最里面' },
    { name:'火山口',      tone:'#A94822', bg:'#F4DFD2', desc:'熔岩翻涌的地下洞穴，便便蒸汽直冲头顶' },
    { name:'深渊地带',    tone:'#2E2850', bg:'#DEDAE9', desc:'无光的巨大空洞，最脏的便便沉在这里' },
    { name:'遗忘神殿',    tone:'#6C5F4A', bg:'#EDE4D2', desc:'被时间埋掉的古殿，供奉着最初的便便之神' },
    { name:'骷髅排水渠',  tone:'#55575C', bg:'#E6E3DC', desc:'锈穿的旧管道，爬满了会动的东西' },
    { name:'云端马桶',    tone:'#7EA8C9', bg:'#E4EFF7', desc:'浮在云层上的白瓷马桶，冲水声像打雷' },
    { name:'虚空尽头',    tone:'#4A3A70', bg:'#DEDAE9', desc:'什么都没有，连颜色都被吸走了' }
  ];
  var TOWER_FLOORS = [
    /* arena 0 · 下水道 */
    { arena:0, art:'slime',    name:'便便史莱姆', hp:30,  atk:5,  def:0,  reward:{items:[{id:'shards',n:1}]}, rr:10, stars:1 },
    { arena:0, art:'guard',    name:'压缩卫兵',   hp:50,  atk:8,  def:1,  reward:{items:[{id:'shards',n:1}]}, rr:15, stars:1 },
    { arena:0, art:'rat',      name:'下水道巨鼠', hp:80,  atk:12, def:2,  reward:{items:[{id:'shards',n:2}]}, rr:22, stars:1 },
    /* arena 1 · 化粪池 */
    { arena:1, art:'ghost',    name:'沼气幽灵',   hp:110, atk:15, def:3,  reward:{items:[{id:'shards',n:2}]}, rr:30, stars:1 },
    { arena:1, art:'knight',   name:'干粪砖骑士', hp:150, atk:19, def:4,  reward:{items:[{id:'shards',n:3}]}, rr:40, stars:2 },
    { arena:1, art:'beast',    name:'发酵巨兽',   hp:200, atk:22, def:5,  reward:{items:[{id:'essence',n:1},{id:'shards',n:3}]}, rr:60, stars:2, elite:true },
    /* arena 2 · 宇宙厕所 */
    { arena:2, art:'plunger',  name:'马桶搋子守卫', hp:280, atk:28, def:6,  reward:{items:[{id:'shards',n:4}]}, rr:80, stars:2 },
    { arena:2, art:'gold',     name:'黄金便便守卫', hp:380, atk:34, def:8,  reward:{items:[{id:'shards',n:5},{id:'essence',n:1}]}, rr:110, stars:2 },
    { arena:2, art:'alien',    name:'外星触手屎',   hp:500, atk:42, def:10, reward:{items:[{id:'shards',n:6},{id:'essence',n:1}]}, rr:150, stars:2 },
    /* arena 3 · 卫生纸神殿 */
    { arena:3, art:'alchemy',  name:'便便炼金师',   hp:680, atk:50, def:12, reward:{items:[{id:'shards',n:8},{id:'essence',n:2}]}, rr:200, stars:3 },
    { arena:3, art:'queen',    name:'卫生纸女王',   hp:900, atk:60, def:15, reward:{items:[{id:'essence',n:4},{id:'shards',n:12}]}, rr:300, stars:3, boss:true },
    /* arena 4 · 火山口 */
    { arena:4, art:'lava_slime',    name:'岩浆史莱姆',    hp:1100, atk:72, def:18, reward:{items:[{id:'diamond',n:1},{id:'essence',n:1}]}, rr:350, stars:3 },
    { arena:4, art:'lava_guard',    name:'烈焰卫兵',       hp:1400, atk:80, def:22, reward:{items:[{id:'diamond',n:2},{id:'essence',n:1}]}, rr:450, stars:3 },
    /* arena 5 · 深渊地带 */
    { arena:5, art:'abyss_rat',      name:'深渊巨鼠',       hp:1700, atk:95, def:28, reward:{items:[{id:'shards',n:3},{id:'shards',n:8}]}, rr:550, stars:3 },
    { arena:5, art:'abyss_ghost',    name:'深渊幽灵',       hp:2000, atk:108, def:32, reward:{items:[{id:'shards',n:4},{id:'shards',n:10}]}, rr:700, stars:3 },
    /* arena 6 · 遗忘神殿 */
    { arena:6, art:'ruin_priest',  name:'神殿祭司',       hp:2600, atk:125, def:40, reward:{items:[{id:'essence',n:3},{id:'shards',n:15}]}, rr:900, stars:4, boss:true },
    { arena:6, art:'ruin_void',    name:'暗物质守卫',     hp:3200, atk:140, def:48, reward:{items:[{id:'essence',n:5},{id:'shards',n:20}]}, rr:1200, stars:4, elite:true },
    { arena:6, art:'ruin_goddess',    name:'遗忘女神',       hp:4000, atk:165, def:55, reward:{items:[{id:'diamond',n:3},{id:'essence',n:8}]}, rr:1600, stars:5, boss:true },
    /* arena 7 · 骷髅排水渠（旧管线里爬出来的东西） */
    { arena:7, art:'beetle',  tint:'t-ash',   name:'锈蚀屎壳郎',   hp:4600, atk:150, def:42, reward:{items:[{id:'shards',n:10},{id:'ore',n:2}]}, rr:1500, stars:4 },
    { arena:7, art:'rat',     tint:'t-ash',   name:'白骨鼠王',     hp:5200, atk:162, def:46, reward:{items:[{id:'shards',n:12},{id:'diamond',n:1}]}, rr:1700, stars:4 },
    { arena:7, art:'knight',  tint:'t-ash',   name:'锈甲卫兵长',   hp:6000, atk:176, def:54, reward:{items:[{id:'diamond',n:2},{id:'essence',n:3}]}, rr:2000, stars:4, boss:true },
    /* arena 8 · 云端马桶 */
    { arena:8, art:'ghost',   tint:'t-sky',   name:'云汽幽灵',     hp:7000, atk:190, def:58, reward:{items:[{id:'diamond',n:2},{id:'essence',n:3}]}, rr:2400, stars:4 },
    { arena:8, art:'plunger', tint:'t-sky',   name:'云端搋子兵',   hp:8000, atk:205, def:64, reward:{items:[{id:'diamond',n:3},{id:'essence',n:4}]}, rr:2700, stars:4 },
    { arena:8, art:'queen',   tint:'t-sky',   name:'云端瓷后',     hp:9200, atk:220, def:72, reward:{items:[{id:'diamond',n:4},{id:'essence',n:6}]}, rr:3200, stars:5, boss:true },
    /* arena 9 · 虚空尽头 */
    { arena:9, art:'alien',   tint:'t-void',  name:'虚空触须',     hp:10500, atk:240, def:80, reward:{items:[{id:'diamond',n:4},{id:'essence',n:6}]}, rr:3800, stars:5 },
    { arena:9, art:'ruin_void', tint:'t-void', name:'湮灭之影',    hp:12000, atk:260, def:88, reward:{items:[{id:'diamond',n:6},{id:'essence',n:8}]}, rr:4400, stars:5 },
    { arena:9, art:'ruin_goddess', tint:'t-void', name:'虚空吞食者', hp:14000, atk:285, def:96, reward:{items:[{id:'diamond',n:10},{id:'essence',n:12}]}, rr:5200, stars:5, boss:true },
    /* ---- 之后新增的怪一律追加在末尾，避免打乱旧索引与存档 ---- */
    { arena:0, art:'diaper',   name:'湿纸尿裤怪', hp:45,   atk:6,   def:1,  reward:{items:[{id:'shards',n:1}]}, rr:12, stars:1 },
    { arena:0, art:'soap',     name:'肥皂泡怪',   hp:60,   atk:10,  def:1,  reward:{items:[{id:'shards',n:1}]}, rr:18, stars:1 },
    { arena:1, art:'spore',    name:'孢子便便菇', hp:150,  atk:18,  def:3,  reward:{items:[{id:'shards',n:2},{id:'moss',n:2}]}, rr:35, stars:1 },
    { arena:1, art:'worm',     name:'便便蚯蚓',   hp:180,  atk:21,  def:4,  reward:{items:[{id:'shards',n:2},{id:'moss',n:3}]}, rr:45, stars:2 },
    { arena:2, art:'orbitpoop',name:'轨道便便',   hp:420,  atk:38,  def:9,  reward:{items:[{id:'shards',n:5},{id:'ore',n:2}]}, rr:130, stars:2 },
    { arena:3, art:'scroll',   name:'卷纸信徒',   hp:780,  atk:56,  def:14, reward:{items:[{id:'shards',n:9},{id:'tissue',n:2}]}, rr:240, stars:3 },
    { arena:4, art:'lava_worm',name:'熔岩蛆',     hp:1250, atk:78,  def:20, reward:{items:[{id:'diamond',n:1},{id:'essence',n:1}]}, rr:420, stars:3 },
    { arena:5, art:'hound',    name:'深渊猎犬',   hp:1850, atk:102, def:30, reward:{items:[{id:'diamond',n:1},{id:'shards',n:8}]}, rr:640, stars:3 },
    { arena:6, art:'scribe',   name:'抄经傀儡',   hp:3000, atk:135, def:44, reward:{items:[{id:'essence',n:3},{id:'crystal',n:1}]}, rr:1100, stars:4 },
    { arena:7, art:'spider',   name:'锈管蜘蛛',   hp:5500, atk:170, def:50, reward:{items:[{id:'diamond',n:2},{id:'ore',n:4}]}, rr:1900, stars:4 },
    { arena:8, art:'cloudpuff',name:'云棉怪',     hp:8500, atk:212, def:66, reward:{items:[{id:'diamond',n:3},{id:'tissue',n:4}]}, rr:2900, stars:4 },
    { arena:9, art:'eye',      name:'虚无之眼',   hp:13000,atk:275, def:90, reward:{items:[{id:'diamond',n:7},{id:'essence',n:9}]}, rr:4900, stars:5 }
  ];

  /* 野区梯度：按区域平滑放大，最终图按 Lv.100 满配战力校准 */
  var REGION_SCALE = [
    { hp: 1.00, atk: 1.00, def: 1.00 },
    { hp: 1.05, atk: 1.12, def: 1.12 },
    { hp: 1.14, atk: 1.30, def: 1.30 },
    { hp: 1.26, atk: 1.55, def: 1.55 },
    { hp: 1.42, atk: 1.86, def: 1.86 },
    { hp: 1.62, atk: 2.25, def: 2.25 },
    { hp: 1.86, atk: 2.72, def: 2.72 },
    { hp: 2.12, atk: 3.30, def: 3.30 },
    { hp: 2.46, atk: 4.00, def: 4.00 },
    { hp: 3.10, atk: 4.65, def: 4.65 }
  ];
  var MON_SKILLS = [
    { n: '蛮力重击', t: 'burst', d: '首击 ×1.6' },
    { n: '硬壳防御', t: 'guard', d: '减伤 20%' },
    { n: '汲取', t: 'leech', d: '受伤后回血 25%' },
    { n: '毒雾', t: 'poison', d: '攻击附带 3 回合中毒' },
    { n: '连抓', t: 'double', d: '每 3 回合连击' },
    { n: '破甲', t: 'splash', d: '无视 30% 防御' }
  ];
  var BOSS_SKILLS = [
    { n: '虚空侵蚀', t: 'leech', d: '受伤后回血 25%' },
    { n: '碾压', t: 'burst', d: '首击 ×1.6' },
    { n: '毒潮', t: 'poison', d: '攻击附带 3 回合中毒' }
  ];
  /* 敌人同版上调系数：与「三段乘区」配套，玩家变强多少，敌人抬多少 */
  var ENEMY_SCALE = { hp: 1.55, atk: 1.42, def: 1.30 };
  TOWER_FLOORS.forEach(function (m, i) {
    var a = m.arena || 0, k = REGION_SCALE[a] || REGION_SCALE[0];
    m.hp = Math.max(2, Math.round(m.hp / 10 * k.hp));
    m.atk = Math.max(1, Math.round(m.atk / 10 * k.atk));
    m.def = Math.max(0, Math.round(m.def / 10 * k.def));
    /* 最终图单独再抬一档：满配 Lv.100 也必須认真打，不能无伤刷 */
    if (a === 9) m.atk = Math.round(m.atk * 1.25);
    if (a === 9 && m.boss) { m.hp = Math.round(m.hp * 0.97); m.atk = Math.round(m.atk * 0.90); }
    m.skill = m.boss ? BOSS_SKILLS[i % BOSS_SKILLS.length] : MON_SKILLS[(i + a) % MON_SKILLS.length];
    /* 属性改成三段乘区后玩家整体战力约旧版 1.5~1.8 倍，敌人同档上调，别把野区削平 */
    m.hp = Math.max(2, Math.round(m.hp * ENEMY_SCALE.hp));
    m.atk = Math.max(1, Math.round(m.atk * ENEMY_SCALE.atk));
    m.def = Math.max(0, Math.round(m.def * ENEMY_SCALE.def));
  });

  /* ---- 挑战塔：10 段区域 × 10 层 = 100 层。每段有自己的背景、怪池和专属材料。 ---- */
  var TOWER_ZONES = [
    { name:'潮湿暗渠', short:'暗渠', arena:0, art:'rg_sewer', tone:'#6B4A2E', bg:'#1E1710', mat:'towerdust',
      desc:'塔基埋在旧下水道里，砖缝一直在渗水。' },
    { name:'发酵沼泽', short:'沼泽', arena:1, art:'rg_marsh', tone:'#526B38', bg:'#151C10', mat:'towerdust',
      desc:'第二段开始有活物，空气里全是发酵的甜腥味。' },
    { name:'轨道瓷塔', short:'瓷塔', arena:2, art:'rg_orbit', tone:'#4B4380', bg:'#141225', mat:'towerrune',
      desc:'重力在这里失效，碎瓷片绕着塔身慢慢转。' },
    { name:'卷纸神殿', short:'神殿', arena:3, art:'rg_temple', tone:'#8A5A9B', bg:'#211426', mat:'towerrune',
      desc:'卷纸堆成的圣殿，墙上全是看不懂的排泄符文。' },
    { name:'熔岩井', short:'熔岩', arena:4, art:'rg_lava', tone:'#A94822', bg:'#26100A', mat:'towerember',
      desc:'塔身被地热烧红，脚下的砖还是软的。' },
    { name:'无光深渊', short:'深渊', arena:5, art:'rg_abyss', tone:'#2E2850', bg:'#0D0B18', mat:'towerember',
      desc:'再往上没有灯，只能听见自己的脚步声。' },
    { name:'遗忘回廊', short:'回廊', arena:6, art:'rg_ruins', tone:'#6C5F4A', bg:'#1B1711', mat:'towercore',
      desc:'被时间埋掉的旧回廊，守卫还在按千年前的命令巡逻。' },
    { name:'锈骨管道', short:'锈管', arena:7, art:'rg_sewer', tone:'#55575C', bg:'#141516', mat:'towercore',
      desc:'锈穿的管道一层压一层，像某种巨兽的肋骨。' },
    { name:'云上瓷宫', short:'瓷宫', arena:8, art:'rg_orbit', tone:'#6E9BB7', bg:'#101A22', mat:'towercrown',
      desc:'塔顶浮在云上，白瓷亮得有点不真实。' },
    { name:'虚空尽头', short:'虚空', arena:9, art:'rg_abyss', tone:'#4A3A70', bg:'#0A0812', mat:'towercrown',
      desc:'最后一层没有墙，也没有地板；只有塔冠在等你。' }
  ];
  var TOWER_CLIMB = (function () {
    var out = [];
    TOWER_ZONES.forEach(function (z, zi) {
      var pool = TOWER_FLOORS.filter(function (m) { return m.arena === z.arena; })
        .sort(function (x, y) { return x.hp - y.hp; });
      if (!pool.length) pool = TOWER_FLOORS.slice(0, 3);
      for (var k = 0; k < 10; k++) {
        var guard = (k === 9);
        var src = guard ? pool[pool.length - 1] : pool[k % pool.length];
        var round = Math.floor(k / pool.length);
        var suffix = round ? ' · ' + ['II', 'III', 'IV'][round - 1] : '';
        var dropItems = (src.reward.items || []).map(function (x) {
          return { id: x.id, n: Math.max(1, Math.round(x.n * (1 + k * 0.08))) };
        });
        dropItems.push({ id: z.mat, n: guard ? 3 : 1 });
        out.push({
          zone: zi, zoneName: z.name, floorInZone: k, arena: z.arena,
          art: src.art, tint: src.tint,
          name: (guard ? '守卫 · ' : (k < 3 ? '游荡 · ' : '精英 · ')) + src.name + suffix,
          elite: true, boss: guard,
          hp: src.hp, atk: src.atk, def: src.def,
          reward: { items: dropItems }, rr: Math.round(src.rr * (1.1 + k * 0.08)),
          stars: Math.min(6, (src.stars || 1) + (guard ? 1 : 0))
        });
      }
    });
    return out;
  })();
  /* ===== 机制怪物：一套公共 trait，挑战塔 / 地图野怪 / 守卫共用 ===== */
  /* 护盾与回血以「敌人 atk」为基准（平方曲线），不按三次方血量百分比，避免后段形成无解墙 */
  var FOE_TRAITS = {
    none:     { label:'', hint:'' },
    bulwark:  { label:'超级肉盾 · 高血高防', hint:'对策：真伤/龙息套装无视高防，蓄力必暴集中爆发，别用攻速慢慢磨', hpMul:1.35, defMul:1.5 },
    assassin: { label:'秒杀型 · 每 4 回合爆发', hint:'对策：保命装留 1 血或冻结打断，撑血药水防秒杀，爆发抢在其出手前', atkMul:0.72, assassin:3.4 },
    aegis:    { label:'每回合护盾 · 需真伤或爆发打穿', hint:'对策：真伤套装或蓄力必暴一轮打穿，灼烧持续伤害绕护盾', aegis:2.2 },
    drain:    { label:'吸血 · 命中回血', hint:'对策：爆发速杀压过其回血，灼烧/中毒持续伤害，避免攻速流给它吸血机会', drain:0.25 },
    regen:    { label:'每回合回血 · 需灼烧或爆发', hint:'对策：灼烧套装压制回血，蓄力必暴/龙息一轮爆发带走', regen:0.6 },
    thorns:   { label:'反伤 · 需撑血或护盾', hint:'对策：护盾套装吸收反伤，撑血药水+自动用药回血线调高', thorns:0.12 },
    enrage:   { label:'半血狂暴 · 需保命或冻结', hint:'对策：冻结拖过狂暴期，保命装防斩杀，爆发在狂暴前一鼓作气', enrage:0.4 },
    poison:   { label:'攻击附带中毒 · 需净化', hint:'对策：自动用药开「净化」，毒免疫套装，净化药水常驻快捷栏', poison:1 },
    guard:    { label:'守卫 · 护盾 + 回血', hint:'对策：真伤打穿护盾+灼烧压回血，爆发集中一轮，掉落料理记得补', aegis:1.6, regen:0.4, hpMul:1.15 },
    boss:     { label:'区域守卫 · 护盾 + 回血', hint:'对策：真伤打穿护盾+灼烧压回血，带保命装防爆发，掉落料理记得补', aegis:1.6, regen:0.4, hpMul:1.15 },
    crown:    { label:'塔冠 · 护盾/回血/吸血/反伤/狂暴', hint:'对策：真伤+灼烧+保命+净化全配，轮回强度+自动用药+极限套装再来挑战', aegis:1.8, regen:0.35, drain:0.15, thorns:0.10, enrage:0.4, hpMul:1.15 }
  };
  var FOE_SEQ = ['bulwark','aegis','assassin','regen','thorns','drain','enrage','poison','bulwark','aegis'];
  function traitForFloor(i) {
    if (i < 9) return 'none';                 /* 前 9 层教学期，纯数值 */
    if (i === 99) return 'crown';             /* 100 层塔冠：多机制合一 */
    var zz = Math.floor(i / 10);
    return (i % 10 === 9) ? (zz >= 6 ? 'boss' : 'guard') : FOE_SEQ[(i + zz) % FOE_SEQ.length];
  }
  /* 挑战塔难度：前段收紧（起始血/攻抬高）+ 70 层起高压段 + 100 层塔冠门槛 */
  var TOWER_HI_FROM = 70, TOWER_HI_HP = 0.2, TOWER_HI_ATK = 0.1,
      TOWER_CROWN_HP = 1.35, TOWER_CROWN_ATK = 1.18, TOWER_RB_PER = 0.10;
  TOWER_CLIMB.forEach(function (fl, i) {
    var hp = 120 + 0.075 * i * i * i, atk = 8 + 0.08 * i * i, def = 1 + 0.55 * i;
    if (i >= TOWER_HI_FROM) {
      var t = (i - TOWER_HI_FROM) / (99 - TOWER_HI_FROM);
      hp *= 1 + TOWER_HI_HP * t * t; atk *= 1 + TOWER_HI_ATK * t * t;
    }
    if (i === 99) { hp *= TOWER_CROWN_HP; atk *= TOWER_CROWN_ATK; }
    fl.hp = Math.round(hp * ENEMY_SCALE.hp);
    fl.atk = Math.round(atk * ENEMY_SCALE.atk);
    fl.def = Math.round(def * ENEMY_SCALE.def);
    fl.trait = traitForFloor(i);
    var tr = FOE_TRAITS[fl.trait] || {};
    if (tr.hpMul) fl.hp = Math.round(fl.hp * tr.hpMul);
    if (tr.atkMul) fl.atk = Math.round(fl.atk * tr.atkMul);
    if (tr.defMul) fl.def = Math.round(fl.def * tr.defMul);
    fl.traitLabel = tr.label || '';
  });
  /* 运行时副本：叠加轮回补偿（每次转生 +10%，略低于玩家增强，轮回有净收益但塔不会被碾压） */
  function towerFloorRuntime(i) {
    var fl = TOWER_CLIMB[i]; if (!fl) return null;
    var k = 1 + RB.n * TOWER_RB_PER;
    var c = Object.assign({}, fl);
    c.hp = Math.round(fl.hp * k); c.atk = Math.round(fl.atk * k); c.def = Math.round(fl.def * k);
    c.baseHp = c.hp; c.baseAtk = c.atk;
    return c;
  }
  function towerFloorAt(i) { return TOWER_CLIMB[i] || TOWER_CLIMB[0]; }
  function towerZoneAt(i) { return TOWER_ZONES[Math.max(0, Math.min(TOWER_ZONES.length - 1, Math.floor(i / 10)))]; }
  /* ===== 怪物立绘：同一套圆润可爱的手绘风，用形状区分种类 ===== */
  /* 怪物立绘：统一画风（同一套描边/高光/投影/眼睛），每只一个标志物 */
  var MON_IMG = ['slime','guard','rat','ghost','knight','beast','plunger','gold','alien','alchemy','queen','lava_slime','lava_guard','abyss_rat','abyss_ghost','ruin_priest','ruin_void','ruin_goddess',
    'diaper','soap','spore','worm','orbitpoop','scroll','lava_worm','hound','scribe','spider','cloudpuff','eye'];
  function monsterArt(kind, tint) {
    var f = MON_IMG.indexOf(kind) >= 0 ? kind : 'slime';
    return '<img class="mon-art-img' + (tint ? ' ' + tint : '') + '" src="assets/art/' + f + '.webp" alt="" draggable="false" onerror="this.style.opacity=0">';
    /* 旧版内联 SVG 立绘，保留以备回退 */
    var INK = '#3A2418';
    function eye(cx, cy, r) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 1.15) + '" fill="#FFFAEE" stroke="' + INK + '" stroke-width="1.4"/>' +
        '<circle cx="' + cx + '" cy="' + (cy + r * .16) + '" r="' + (r * .6) + '" fill="#2B1B10"/>' +
        '<circle cx="' + (cx - r * .2) + '" cy="' + cy + '" r="' + (r * .22) + '" fill="#fff"/>' +
        '<circle cx="' + (cx + r * .22) + '" cy="' + (cy + r * .42) + '" r="' + (r * .1) + '" fill="#fff" opacity=".75"/>';
    }
    function eyes(cx1, cx2, cy, r) { return eye(cx1, cy, r) + eye(cx2, cy, r); }
    function blush(cx1, cx2, cy, w) {
      w = w || 6.5;
      return '<ellipse cx="' + cx1 + '" cy="' + cy + '" rx="' + w + '" ry="' + (w * .6) + '" fill="#E4776A" opacity=".42"/>' +
        '<ellipse cx="' + cx2 + '" cy="' + cy + '" rx="' + w + '" ry="' + (w * .6) + '" fill="#E4776A" opacity=".42"/>';
    }
    function smile(cx, cy, w, h) {
      return '<path d="M' + (cx - w / 2) + ' ' + cy + ' q' + (w / 2) + ' ' + h + ' ' + w + ' 0" stroke="' + INK +
        '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }
    function ground(cy, rx) {
      return '<ellipse cx="60" cy="' + cy + '" rx="' + rx + '" ry="' + (rx * .26) + '" fill="#6B4A2E" opacity=".15"/>';
    }
    function gloss(cx, cy, rx, ry) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".26"/>';
    }
    function svg(inner) {
      return '<svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" class="mon-art mon-' + kind + '">' + inner + '</svg>';
    }

    if (kind === 'slime') return svg(ground(106, 36) +
      '<path d="M64 30 q2 -9 8 -13" stroke="#B0763C" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M60 30 C42 30 30 50 30 72 C30 92 41 104 60 104 C79 104 90 92 90 72 C90 50 78 30 60 30 Z" fill="#C98A4B" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="60" cy="86" rx="26" ry="15" fill="#DB9C5C" opacity=".55"/>' +
      gloss(44, 52, 12, 7) +
      eyes(48, 72, 68, 7.2) + blush(35, 85, 82, 7) + smile(60, 86, 17, 7));

    if (kind === 'guard') return svg(ground(106, 36) +
      '<path d="M99 24 L99 104" stroke="#8C6A44" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M99 18 L105 28 L99 38 L93 28 Z" fill="#D8C39B" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<rect x="27" y="62" width="64" height="42" rx="13" fill="#B0804E" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M30 76 h58 M30 90 h58" stroke="#8C6238" stroke-width="2" opacity=".7"/>' +
      gloss(38, 70, 9, 4) +
      '<circle cx="59" cy="47" r="17" fill="#D9B588" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M42 44 A17 17 0 0 1 76 44 L74 40 L44 40 Z" fill="#9DAABB" stroke="' + INK + '" stroke-width="2"/>' +
      '<rect x="56" y="35" width="5.4" height="9" fill="#7C8A9C"/>' +
      eyes(51, 67, 54, 4.6) + smile(59, 63, 10, 3.6) + blush(42, 76, 62, 5));

    if (kind === 'rat') return svg(ground(106, 34) +
      '<path d="M86 94 q20 2 20 16" stroke="#6C6056" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="62" cy="80" rx="32" ry="26" fill="#7E7168" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<circle cx="80" cy="52" r="12" fill="#7E7168" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="80" cy="52" r="5.8" fill="#D0A2A2"/>' +
      '<ellipse cx="42" cy="62" rx="21" ry="19" fill="#8D8076" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="24" cy="64" rx="6" ry="4.4" fill="#4A342A"/>' +
      '<path d="M20 70 l-8 2 M20 70 l-8 -3" stroke="#C9C0B6" stroke-width="1.2"/>' +
      '<path d="M31 73 v7 M37 73 v7" stroke="#FFFAEE" stroke-width="4" stroke-linecap="round"/>' +
      eyes(38, 52, 60, 5) + blush(27, 62, 74, 5.5) + smile(45, 80, 11, 4));

    if (kind === 'ghost') return svg(ground(106, 30) +
      '<path d="M60 26 C38 26 28 46 28 70 C28 84 31 94 37 101 C41 92 46 101 52 96 C56 104 60 96 64 101 C70 104 74 92 79 96 C85 101 89 90 89 77 C91 56 80 26 60 26 Z" fill="#D9EBCF" opacity=".95" stroke="#7FA173" stroke-width="1.8"/>' +
      '<ellipse cx="47" cy="63" rx="8.2" ry="9.8" fill="' + INK + '"/>' +
      '<ellipse cx="73" cy="63" rx="8.2" ry="9.8" fill="' + INK + '"/>' +
      '<circle cx="44" cy="59" r="2.6" fill="#fff"/><circle cx="70" cy="59" r="2.6" fill="#fff"/>' +
      '<ellipse cx="60" cy="83" rx="6.2" ry="7.4" fill="' + INK + '" opacity=".8"/>' +
      '<ellipse cx="34" cy="76" rx="6" ry="3.4" fill="#A9C99D" opacity=".55"/>' +
      '<ellipse cx="86" cy="76" rx="6" ry="3.4" fill="#A9C99D" opacity=".55"/>' +
      '<circle cx="44" cy="30" r="3.6" fill="#fff" opacity=".5"/><circle cx="72" cy="24" r="2.8" fill="#fff" opacity=".4"/>');

    if (kind === 'knight') return svg(ground(106, 36) +
      '<path d="M18 62 q17 5 17 22 q0 17 -17 24 Z" fill="#CDB189" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M26 82 h18 M35 72 v22" stroke="#8A6238" stroke-width="2.4" opacity=".8"/>' +
      '<rect x="30" y="64" width="64" height="42" rx="8" fill="#B07C48" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M34 76 h56 M34 88 h56" stroke="#8A5F35" stroke-width="2" opacity=".65"/>' +
      '<path d="M57 64 v42 M75 64 v42" stroke="#8A5F35" stroke-width="1.8" opacity=".4"/>' +
      '<rect x="44" y="32" width="34" height="31" rx="9" fill="#9DAABB" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<rect x="48" y="47" width="26" height="6.5" rx="3" fill="#2E3A45"/>' +
      '<circle cx="56" cy="50.5" r="2.5" fill="#FFD98A"/><circle cx="66" cy="50.5" r="2.5" fill="#FFD98A"/>' +
      '<path d="M61 32 q0 -11 9 -13" stroke="#D9433F" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="72" cy="18" r="4.4" fill="#D9433F" stroke="' + INK + '" stroke-width="1.4"/>');

    if (kind === 'beast') return svg(ground(106, 42) +
      '<circle cx="34" cy="42" r="8" fill="#BBD59B" opacity=".85" stroke="#7E9A56" stroke-width="1.6"/>' +
      '<circle cx="82" cy="38" r="5.5" fill="#BBD59B" opacity=".7" stroke="#7E9A56" stroke-width="1.4"/>' +
      '<ellipse cx="60" cy="76" rx="43" ry="34" fill="#8FA663" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="60" cy="90" rx="30" ry="18" fill="#A6BC78" opacity=".55"/>' +
      eyes(42, 78, 62, 6.4) +
      '<ellipse cx="60" cy="40" rx="5.4" ry="6" fill="#FFD98A" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M34 82 q26 22 52 0" fill="#4A3025" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M40 84 l4 9 l4 -8 M54 87 l4 9 l4 -9 M68 86 l4 8 l4 -8" fill="#FFFAEE" stroke="' + INK + '" stroke-width="1.1"/>' +
      blush(31, 89, 74, 5.5));

    if (kind === 'plunger') return svg(ground(108, 34) +
      '<rect x="56.5" y="12" width="7" height="60" rx="3.5" fill="#D2A76E" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<ellipse cx="60" cy="14" rx="5" ry="3" fill="#B98D57" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<path d="M32 66 q0 -16 28 -16 q28 0 28 16 q0 26 -28 26 q-28 0 -28 -26 Z" fill="#D9584F" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="60" cy="92" rx="22" ry="5.5" fill="#B8433B" stroke="' + INK + '" stroke-width="1.6"/>' +
      gloss(46, 60, 8, 4.4) +
      eyes(50, 70, 70, 6) + smile(60, 82, 14, 5) + blush(38, 82, 80, 5.5));

    if (kind === 'gold') return svg(ground(106, 36) +
      '<path d="M60 36 C46 36 34 54 34 73 C34 90 44 102 60 102 C76 102 86 90 86 73 C86 54 74 36 60 36 Z" fill="#E8B43C" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="60" cy="84" rx="24" ry="14" fill="#F6D06A" opacity=".65"/>' +
      gloss(46, 56, 10, 6) +
      '<path d="M44 32 l5 -11 l7 8 l4 -12 l4 12 l7 -8 l5 11 Z" fill="#F6D06A" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<circle cx="60" cy="27" r="2.4" fill="#D9433F"/>' +
      eyes(50, 70, 68, 6.4) + smile(60, 86, 16, 6) + blush(40, 80, 80, 6));

    if (kind === 'alien') return svg(ground(108, 36) +
      '<path d="M46 96 q-10 10 -6 20 M60 98 q0 12 0 20 M74 96 q10 10 6 20" stroke="#8C6BB8" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M60 26 C43 26 31 45 31 68 C31 85 40 97 52 100 L60 104 L68 100 C80 97 89 85 89 68 C89 45 77 26 60 26 Z" fill="#9C7BC8" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<ellipse cx="60" cy="84" rx="22" ry="12" fill="#B79AE0" opacity=".5"/>' +
      eyes(46, 74, 60, 8) +
      '<ellipse cx="60" cy="42" rx="5" ry="5.6" fill="#FFD98A" stroke="' + INK + '" stroke-width="1.2"/>' +
      '<ellipse cx="60" cy="78" rx="5" ry="3.4" fill="#4E3A63"/>' +
      '<circle cx="38" cy="40" r="2.6" fill="#fff" opacity=".5"/><circle cx="84" cy="50" r="2" fill="#fff" opacity=".45"/>');

    if (kind === 'alchemy') return svg(ground(106, 34) +
      '<path d="M60 40 C46 40 36 56 36 74 C36 90 46 102 60 102 C74 102 84 90 84 74 C84 56 74 40 60 40 Z" fill="#B07E4C" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M60 34 L46 18 L74 18 Z" fill="#5B4374" stroke="' + INK + '" stroke-width="2"/>' +
      '<ellipse cx="60" cy="18" rx="15" ry="4" fill="#6C5289" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<circle cx="48" cy="62" r="8" fill="#D8E8CF" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<circle cx="72" cy="62" r="8" fill="#D8E8CF" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<path d="M56 62 h8" stroke="' + INK + '" stroke-width="2"/>' +
      '<circle cx="48" cy="63" r="3.2" fill="' + INK + '"/><circle cx="72" cy="63" r="3.2" fill="' + INK + '"/>' +
      smile(60, 84, 13, 5) +
      '<path d="M86 68 h9 v12 a4.5 4.5 0 0 1 -9 0 Z" fill="#A8D7B3" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<circle cx="90" cy="76" r="2" fill="#fff" opacity=".7"/>');

    if (kind === 'queen') return svg(ground(106, 38) +
      '<path d="M28 102 q6 -24 32 -24 q26 0 32 24 Z" fill="#FBF3E4" stroke="' + INK + '" stroke-width="2"/>' +
      '<path d="M34 93 q26 -8 52 0" stroke="#D9C8AE" stroke-width="1.6" fill="none"/>' +
      '<path d="M60 46 C48 46 40 58 40 74 C40 86 48 94 60 94 C72 94 80 86 80 74 C80 58 72 46 60 46 Z" fill="#D9A25F" stroke="' + INK + '" stroke-width="2.2"/>' +
      '<path d="M48 34 l4 -10 l6 7 l4 -11 l4 11 l6 -7 l4 10 Z" fill="#F2C94C" stroke="' + INK + '" stroke-width="1.8"/>' +
      '<circle cx="60" cy="29" r="2.4" fill="#D9433F"/>' +
      eyes(52, 68, 66, 6) +
      '<path d="M44 58 l-4 -3 M76 58 l4 -3" stroke="' + INK + '" stroke-width="1.6"/>' +
      smile(60, 80, 12, 5) + blush(44, 76, 76, 5.5));

    return svg(ground(106, 32) +
      '<ellipse cx="60" cy="74" rx="32" ry="27" fill="#C98A4B" stroke="' + INK + '" stroke-width="2.2"/>' +
      gloss(48, 62, 10, 6) + eyes(48, 72, 72, 7) + blush(36, 84, 84, 6.5) + smile(60, 88, 15, 6));
  }

  /* ============ 屎壳郎 NPC：每日任务 + 限购小卖部 ============ */
  var NPC_SHOP = [
    { id:'moss',       n:4, price:700,  limit:3 },
    { id:'ore',        n:2, price:1500, limit:2 },
    { id:'compressed', n:3, price:900,  limit:2 }
  ];
  var NPC_TASKS = [
    { id:'events5', name:'跑腿 5 趟', kind:'events', need:5, reward:'moss', rn:3 },
    { id:'kills3',  name:'清怪 3 只', kind:'kills',  need:3, reward:'ore',  rn:2 }
  ];
  var npcData = { date:'', bought:{}, done:{} };
  function npcToday() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function npcRollover() {
    var t = npcToday();
    if (npcData.date !== t) npcData = { date: t, bought: {}, done: {} };
  }
  function npcHoursLeft() {
    var d = new Date();
    var left = 24 - d.getHours() - (d.getMinutes() > 0 ? 0 : 0);
    return Math.max(1, left);
  }
  function npcTaskValue(t, r) {
    return t.kind === 'kills' ? regionKills(r.id) : ((exploreData.events && exploreData.events[r.id]) || 0);
  }
  function npcBuy(id) {
    var it = null;
    for (var i = 0; i < NPC_SHOP.length; i++) if (NPC_SHOP[i].id === id) it = NPC_SHOP[i];
    if (!it) return;
    var got = npcData.bought[id] || 0;
    if (got >= it.limit) return toast('今天这份已经卖完了');
    if (rawPoop < it.price) return toast('便便币不够 · 需要 ' + fmt(it.price));
    rawPoop -= it.price; addItem(it.id, it.n);
    npcData.bought[id] = got + 1;
    persist(); renderBagPanel(); renderTowerPanel();
    var d = bagItemDef(it.id);
    toast('买到 ' + (d ? d.name : it.id) + ' ×' + it.n);
  }
  function npcClaimTask(id) {
    npcRollover();
    for (var i = 0; i < NPC_TASKS.length; i++) {
      var t = NPC_TASKS[i];
      if (t.id !== id) continue;
      if (npcData.done[id]) return toast('这个任务今天已经领过了');
      var r = regionById(exploreView);
      if (!r) return;
      if (npcTaskValue(t, r) < t.need) return toast('还没做完');
      npcData.done[id] = true;
      addItem(t.reward, t.rn);
      var d = bagItemDef(t.reward);
      persist(); renderBagPanel(); renderTowerPanel();
      toast('任务完成 · ' + (d ? d.name : t.reward) + ' ×' + t.rn);
      return;
    }
  }
  function renderNpcCard(r) {
    npcRollover();
    var tasks = NPC_TASKS.map(function (t) {
      var v = Math.min(t.need, npcTaskValue(t, r));
      var done = !!npcData.done[t.id], ok = v >= t.need;
      var d = bagItemDef(t.reward);
      return '<div class="npc-row">' +
        '<span class="npc-task-name">' + t.name + '</span>' +
        '<span class="npc-task-prog">' + v + '/' + t.need + '</span>' +
        (done ? '<span class="npc-done">已领</span>'
              : '<button type="button" class="sm' + (ok ? '' : ' ghost') + '" data-task="' + t.id + '"' + (ok ? '' : ' disabled') +
                ' title="奖励 ' + (d ? d.name : t.reward) + '×' + t.rn + '">领取</button>') +
        '</div>';
    }).join('');
    var shop = NPC_SHOP.map(function (it) {
      var d = bagItemDef(it.id), got = npcData.bought[it.id] || 0;
      var out = got >= it.limit;
      return '<div class="npc-row">' +
        '<span class="npc-item">' + (d ? d.icon : '') + '<b>' + (d ? d.name : it.id) + '</b><i>×' + it.n + '</i></span>' +
        '<span class="npc-lim">' + got + '/' + it.limit + '</span>' +
        '<button type="button" class="sm' + (out ? ' ghost' : '') + '" data-buy="' + it.id + '"' + (out ? ' disabled' : '') + '>' +
          (out ? '售罄' : coinIcon('xs') + fmt(it.price)) + '</button>' +
        '</div>';
    }).join('');
    return '<div class="npc-card">' +
      '<div class="npc-head">' +
        '<img class="npc-ava" src="assets/art/npc_se_shop.webp" alt="">' +
        '<div class="npc-say"><b>屎壳郎 · 老壳</b>' +
          '<span>“我这儿的货都是自己一车一车推来的，童叟无欺。”</span></div>' +
      '</div>' +
      '<div class="npc-sec"><b>今日委托</b>' + tasks + '</div>' +
      '<div class="npc-sec"><b>小卖部 · 每日刷新（约 ' + npcHoursLeft() + ' 小时后）</b>' + shop + '</div>' +
      '</div>';
  }

  /* ============ 结伴（抽奖）：只消耗璀璨换稀有物 ============ */
  var wishPity = 0;        /* 距离「必出传说」还差几抽 */
  var wishTotal = 0;       /* 累计抽了多少次 */
  var wishLast = [];       /* 最近一次的结果，用于面板展示 */
  var WISH_P1 = 5, WISH_P10 = 40;   /* 货币改为璀璨：单次 5，十连 40 */
  var WISH_POOL = [
    { rarity:'C', name:'普通', w:58, color:'#B79A76',
      items:[['poop',1500,3200],['compressed',2,4],['moss',1,3]] },
    { rarity:'R', name:'稀有', w:28, color:'#5B8FD6',
      items:[['dry',1,2],['fertilizer',1,1],['ore',1,2],['shards',2,3]] },
    { rarity:'E', name:'史诗', w:12, color:'#A06BD0',
      items:[['gold',1,1],['essence',1,1],['ore',3,4],['shards',4,6]] },
    { rarity:'L', name:'传说', w:2, color:'#E0A83C',
      items:[['brilliant',1,1]] }
  ];
  function wishPoolOf(rarity) {
    for (var i = 0; i < WISH_POOL.length; i++) if (WISH_POOL[i].rarity === rarity) return WISH_POOL[i];
    return WISH_POOL[0];
  }
  /* 每档给便灵的概率：普通不给，越稀有越高，传说必给 */
  var WISH_SPIRIT_RATE = { C: 0, R: 18, E: 55, L: 100 };
  /* 抽便灵：按 worth 的倒数加权，越稀有越难抽中；传说档只在 worth 高的池子里挑 */
  function wishRollSpirit(rarity, preferNew) {
    var pool = SKINS.filter(function (s) {
      if (s.id === 'classic') return false;
      if (rarity === 'L') return (s.worth || 1) >= 20;
      if (rarity === 'E') return (s.worth || 1) >= 5 && (s.worth || 1) < 26;
      return (s.worth || 1) < 12;
    });
    /* 结伴符只给还没有的便灵；已经全收齐了，就退回到该档全部池子（转成共鸣/返还） */
    if (preferNew) {
      var fresh = pool.filter(function (s) { return !skinGranted || !skinGranted[s.id]; });
      if (fresh.length) pool = fresh;
    }
    if (!pool.length) pool = SKINS.filter(function (s) { return s.id !== 'classic'; });
    var wts = pool.map(function (s) { return Math.max(1, Math.round(30 / (s.worth || 1))); });
    var total = 0, i;
    for (i = 0; i < wts.length; i++) total += wts[i];
    var roll = Math.random() * total, pick = pool[pool.length - 1];
    for (i = 0; i < pool.length; i++) { roll -= wts[i]; if (roll <= 0) { pick = pool[i]; break; } }
    if (!skinGranted) skinGranted = {};
    var wasOwned = !!skinGranted[pick.id];
    if (!wasOwned) { skinGranted[pick.id] = true; return { spirit: pick.id, neu: true, rarity: rarity }; }
    var add = constelAdd(pick.id);
    if (add.full) {
      addItem('brilliant', 3);
      return { spirit: pick.id, dup: true, full: true, back: 3, rarity: rarity };
    }
    return { spirit: pick.id, dup: true, c: add.c, rarity: rarity };
  }
  function wishGrant(rarity, opts) {
    opts = opts || {};
    if (opts.forceSpirit || Math.random() * 100 < (WISH_SPIRIT_RATE[rarity] || 0)) {
      return wishRollSpirit(rarity, opts.preferNew);
    }
    var p = wishPoolOf(rarity);
    var it = p.items[Math.floor(Math.random() * p.items.length)];
    var n = it[1] + Math.floor(Math.random() * (it[2] - it[1] + 1));
    if (it[0] === 'poop') addRaw(n); else addItem(it[0], n);
    return { id: it[0], n: n, rarity: rarity };
  }
  function wishRollOne(forceHigh, opts) {
    var rarity = 'C';
    if (forceHigh) {
      rarity = Math.random() < 0.8 ? 'E' : 'L';
    } else {
      var total = 0, i;
      for (i = 0; i < WISH_POOL.length; i++) total += WISH_POOL[i].w;
      var pick = Math.random() * total, acc = 0;
      for (i = 0; i < WISH_POOL.length; i++) { acc += WISH_POOL[i].w; if (pick < acc) { rarity = WISH_POOL[i].rarity; break; } }
      if (wishPity >= 39) rarity = 'L';         /* 40 抽保底 */
    }
    wishPity = (rarity === 'L') ? 0 : wishPity + 1;
    wishTotal++;
    return wishGrant(rarity, opts);
  }
  function wishBestRarity(res) {
    var best = 'C', order = 'CREL';
    res.forEach(function (x) { if (order.indexOf(x.rarity) > order.indexOf(best)) best = x.rarity; });
    return best;
  }
  function wishRevealCards(res) {
    return res.map(function (x, i) {
      var p = wishPoolOf(x.rarity), legend = x.rarity === 'L';
      var ico, name, tag;
      if (x.spirit) {
        var sk = skinById(x.spirit);
        ico = skinIcon(sk);
        name = charName(x.spirit) || (sk && sk.name) || x.spirit;
        tag = x.neu ? 'NEW' : (x.full ? '满共鸣 +' + x.back : '共鸣 +' + x.c);
      } else {
        var it = bagItemDef(x.id);
        ico = it ? it.icon : '';
        name = it ? it.name : x.id;
        tag = '×' + fmt(x.n);
      }
      var delay = res.length > 1 ? i * 0.085 : 0.28;
      return '<div class="wr-card ' + (res.length > 1 ? 'tiny' : 'one') + (legend ? ' legend' : '') +
        '" style="--rc:' + p.color + ';--d:' + delay.toFixed(3) + 's">' +
        '<span class="wr-ic">' + ico + '</span><span class="wr-name">' + name + '</span>' +
        '<span class="wr-tag">' + p.name + ' · ' + tag + '</span><span class="wr-shine"></span></div>';
    }).join('');
  }
  var wishRevealPending = null;
  var wishRevealData = null;
  var wishRevealSeq = 0;
  var wishRevealTimer = 0;
  var wishFxReduce = false;
  try { wishFxReduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function wishRarityCounts(res) {
    var c = { C: 0, R: 0, E: 0, L: 0 };
    res.forEach(function (x) { if (c[x.rarity] != null) c[x.rarity]++; });
    return c;
  }
  function wishRevealNow() {
    var d = wishRevealData, el = $('wishReveal');
    if (!d || !el) return;
    if (wishRevealTimer) { clearTimeout(wishRevealTimer); wishRevealTimer = 0; }
    var res = d.res, times = d.times, cost = d.cost, best = d.best;
    var gotSpirit = res.filter(function (x) { return x.spirit; }).length;
    var neu = res.filter(function (x) { return x.spirit && x.neu; }).length;
    var rc = wishRarityCounts(res);
    var cnt = ['C', 'R', 'E', 'L'].filter(function (k) { return rc[k] > 0; }).map(function (k) {
      return wishPoolOf(k).name + '×' + rc[k];
    }).join(' ');
    $('wrCards').className = 'wr-cards ' + (times > 1 ? 'ten' : 'one');
    $('wrCards').innerHTML = wishRevealCards(res);
    $('wrKicker').textContent = times > 1 ? '十连结伴 · 星辉汇聚' : '向便便之神祈愿';
    $('wrTitle').textContent = best === 'L' ? '传说降临' : (best === 'E' ? '史诗共鸣' : '结伴降临');
    $('wrTitle').classList.toggle('legend', best === 'L');
    $('wrSub').textContent = (cost > 0 ? '消耗 ' + fmt(cost) + ' 璀璨' : '结伴符 · 必得未拥有伙伴') +
      ' · 最高 ' + wishPoolOf(best).name + (cnt ? ' · ' + cnt : '') +
      (gotSpirit ? ' · 伙伴 ' + gotSpirit + ' 位' : '') +
      (neu ? ' · 新伙伴 ' + neu + ' 位' : '') +
      ' · 距传说 ' + Math.max(0, 40 - wishPity) + ' 抽';
    $('wrTake').textContent = times > 1 ? '收下这 10 份结伴' : '收下';
    $('wrTake').style.display = '';
    $('wrSkip').textContent = '关闭';
    el.classList.remove('charging');
    el.classList.add('revealed');
    el.classList.toggle('legend', best === 'L');
    if (best === 'L') sfxFlush(2);
  }
  function closeWishReveal() {
    var el = $('wishReveal');
    if (!el || !el.classList.contains('show')) return;
    if (wishRevealTimer) { clearTimeout(wishRevealTimer); wishRevealTimer = 0; }
    wishRevealSeq++;
    wishRevealData = null;
    el.classList.remove('show', 'legend', 'charging', 'revealed');
    el.setAttribute('aria-hidden', 'true');
    $('wrTake').style.display = '';
    $('wrSkip').textContent = '跳过';
    var pending = wishRevealPending;
    wishRevealPending = null;
    renderWishPanel(); renderBagPanel(); renderSkins(); renderEquipPanel();
    if (pending && pending.msg) toast(pending.msg);
  }
  function playWishReveal(res, times, cost) {
    var el = $('wishReveal');
    if (!el) return false;
    var best = wishBestRarity(res);
    var gotSpirit = res.filter(function (x) { return x.spirit; }).length;
    var neu = res.filter(function (x) { return x.spirit && x.neu; }).length;
    var seq = ++wishRevealSeq;
    if (wishRevealTimer) clearTimeout(wishRevealTimer);
    wishRevealData = { res: res, times: times, cost: cost, best: best };
    $('wrCards').className = 'wr-cards';
    $('wrCards').innerHTML = '';
    $('wrKicker').textContent = '星辉正在汇聚';
    $('wrTitle').textContent = '祈愿中';
    $('wrSub').textContent = '……';
    $('wrTake').style.display = 'none';
    $('wrSkip').textContent = '跳过';
    $('wrChargeTitle').textContent = best === 'L' ? '传说气息正在靠近…' :
      (best === 'E' ? '史诗星辉正在回应…' : '星辉汇聚');
    $('wrChargeSub').textContent = times > 1 ? '十道星辉正在依次点亮' : '正在回应你的祈愿…';
    wishRevealPending = { msg: '结伴 ' + times + ' 次 · 最高 ' + wishPoolOf(best).name +
      (gotSpirit ? ' · 伙伴 ' + gotSpirit + ' 位' : '') + (neu ? ' · 新伙伴 ' + neu + ' 位' : '') };
    el.classList.remove('revealed');
    el.classList.add('show', 'charging');
    el.classList.toggle('legend', best === 'L');
    el.setAttribute('aria-hidden', 'false');
    sfxUnlock();
    var wait = wishFxReduce ? 30 : (best === 'L' ? 1500 : (times > 1 ? 1050 : 820));
    wishRevealTimer = setTimeout(function () {
      if (seq === wishRevealSeq) wishRevealNow();
    }, wait);
    return true;
  }
  function wishDraw(times) {
    var cost = times >= 10 ? WISH_P10 : WISH_P1 * times;
    if (times >= 10) times = 10;
    if (bagCount('brilliant') < cost) return toast('璀璨便便不足 · 需要 ' + fmt(cost) + ' 璀璨便便');
    takeItem('brilliant', cost);
    var res = [];
    for (var i = 0; i < times; i++) res.push(wishRollOne(false));
    wishLast = res;
    persist();
    if (!playWishReveal(res, times, cost)) {
      renderWishPanel(); renderBagPanel(); renderSkins(); renderEquipPanel();
      var best0 = wishBestRarity(res);
      var got0 = res.filter(function (x) { return x.spirit; }).length;
      toast('结伴 ' + times + ' 次 · 最高 ' + wishPoolOf(best0).name + (got0 ? ' · 伙伴 ' + got0 + ' 位' : ''));
    }
  }
  var wishTakeBtn = $('wrTake');
  if (wishTakeBtn) wishTakeBtn.onclick = function (e) {
    e.stopPropagation();
    var el = $('wishReveal');
    if (el && el.classList.contains('charging')) wishRevealNow();
    else closeWishReveal();
  };
  var wishSkipBtn = $('wrSkip');
  if (wishSkipBtn) wishSkipBtn.onclick = function (e) {
    e.stopPropagation();
    var el = $('wishReveal');
    if (el && el.classList.contains('charging')) wishRevealNow();
    else closeWishReveal();
  };
  var wishRevealEl = $('wishReveal');
  if (wishRevealEl) wishRevealEl.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.wr-take')) return;
    if (e.target.closest && e.target.closest('.wr-skip')) return;
    if (this.classList.contains('charging')) { wishRevealNow(); return; }
    closeWishReveal();
  });
  function renderWishPanel() {
    var el = $('wishBody'); if (!el) return;
    var pityLeft = Math.max(0, 40 - wishPity);
    var rarityChips = WISH_POOL.map(function (p) {
      return '<span class="wish-chip" style="--rc:' + p.color + '">' + p.name + ' ' + p.w + '%</span>';
    }).join('');
    var cards = wishLast.map(function (x) {
      var p = wishPoolOf(x.rarity);
      if (x.spirit) {
        var sk = skinById(x.spirit);
        return '<div class="wish-card spirit" style="--rc:' + p.color + '">' +
          '<span class="wc-ico">' + skinPreview(sk) + '</span>' +
          '<span class="wc-name">' + sk.name + '</span>' +
          '<span class="wc-n">' + (x.neu ? 'NEW' : (x.full ? '满共鸣 +3' : '共鸣' + x.c)) + '</span>' +
          '<span class="wc-r">' + p.name + '</span></div>';
      }
      var it = bagItemDef(x.id);
      return '<div class="wish-card" style="--rc:' + p.color + '">' +
        '<span class="wc-ico">' + (it ? it.icon : '') + '</span>' +
        '<span class="wc-name">' + (it ? it.name : x.id) + '</span>' +
        '<span class="wc-n">×' + fmt(x.n) + '</span>' +
        '<span class="wc-r">' + p.name + '</span></div>';
    }).join('') || '<div class="wish-empty">还没有结伴记录</div>';
    el.innerHTML =
      '<div class="wish-head"><span>璀璨余额 <b>' + fmt(bagCount('brilliant')) + '</b></span>' +
        '<span>累计结伴 <b>' + fmt(wishTotal) + '</b></span></div>' +
      '<div class="wish-btns">' +
        '<button type="button" class="wish-btn" data-wish="1"><b>结伴 ×1</b><span>' + fmt(WISH_P1) + ' 璀璨便便</span></button>' +
        '<button type="button" class="wish-btn hot" data-wish="10"><b>结伴 ×10</b><span>' + fmt(WISH_P10) + ' 璀璨便便</span><i>只花 8 次的价</i></button>' +
      '</div>' +
      '<div class="wish-coin"><span class="wc-ic">' + itemPic('wishcoin') + '</span>' +
        '<div><b>结伴符 ×' + fmt(bagCount('wishcoin')) + '</b>' +
        '<span>免费用一次 · 必得未拥有的史诗/传说</span></div>' +
        (bagCount('wishcoin') > 0 ? '<button type="button" class="wish-coin-btn" data-wishcoin-use="1">用 1 张</button>' : '') +
      '</div>' +
      '<div class="wish-pity"><b>传说保底 · 还差 ' + pityLeft + ' 抽</b>' +
        '<div class="wish-pity-bar"><i style="width:' + Math.min(100, wishPity / 40 * 100).toFixed(0) + '%"></i></div></div>' +
      '<div class="wish-chips">' + rarityChips + '</div>' +
      '<div class="wish-grid">' + cards + '</div>';
    var b1 = el.querySelector('[data-wish="1"]'); if (b1) b1.onclick = function () { wishDraw(1); };
    var b10 = el.querySelector('[data-wish="10"]'); if (b10) b10.onclick = function () { wishDraw(10); };
    var bc = el.querySelector('[data-wishcoin-use]');
    if (bc) bc.onclick = function () { useBagItem('wishcoin'); };
  }

  /* ============ 探索地图（原挑战塔改造） ============ */
  /* 区域 = 一张地图卡：解锁条件（累计便便）、怪物池、采集物、区域 Boss。
     去掉门票：进区域后自动探索，进度条满就抽一次事件（遇敌 / 采集 / 空手）。 */
  /* 每张地图的解锁条件：累计便便打底，再卡一样当地特产；越深的地图材料越硬 */
  var REGIONS = [
    { id:'sewer', name:'下水道', sub:'潮气最重的暗渠，粪水慢慢流过',
      needBag:0, need:[],
      arena:0, monsters:[0,1,2,27,28], boss:2, gatherW:[[80,180,55],[1,2,25],[1,1,20]],
      gather:['poop','compressed','moss'],
      note:'便便苔贴在砖缝里，会发光' },
    { id:'marsh', name:'便便草原', sub:'一片褐绿色的草海，风一吹全是孢子',
      needBag:300, need:[],
      arena:1, monsters:[3,4,5,29,30], boss:5, gatherW:[[150,320,45],[1,2,30],[1,1,25]],
      gather:['poop','moss','ore'],
      note:'据说这里最早长出了便便植物' },
    { id:'orbit', name:'宇宙厕所', sub:'漂在轨道上的瓷白遗迹，重力坏了',
      needBag:1200, need:[{id:'shards',n:8}],
      arena:2, monsters:[6,7,8,31], boss:8, gatherW:[[300,700,40],[1,3,30],[1,2,30]],
      gather:['poop','ore','shards'],
      note:'马桶圈里塞满了漂了几百年的旧便便' },
    { id:'temple', name:'卫生纸神殿', sub:'卷纸堆成的最后圣殿，女王住在最里面',
      needBag:4500, need:[{id:'ore',n:6}],
      arena:3, monsters:[9,10,32], boss:10, gatherW:[[800,1600,32],[2,4,30],[1,2,24],[1,2,18]],
      gather:['poop','shards','essence','tissue'],
      note:'所有便便的来处，也所有便便的归处' },
    { id:'lava',   name:'火山口', sub:'熔岩翻涌的地下洞穴，炽热的便便蒸汽直冲头顶',
      needBag:10000, need:[{id:'shards',n:20}],
      arena:4, monsters:[11,12,33], boss:12, gatherW:[[1500,3000,36],[2,4,26],[2,3,22],[1,1,16]],
      gather:['poop','diamond','essence','crystal'],
      note:'岩浆里藏着闪亮的结晶' },
    { id:'abyss',  name:'深渊地带', sub:'无光的巨大空洞，传说最脏的便便沉在这里',
      needBag:18000, need:[{id:'essence',n:8}],
      arena:5, monsters:[13,14,34], boss:14, gatherW:[[3000,6000,34],[3,5,28],[2,4,24],[1,1,14]],
      gather:['poop','diamond','shards','crystal'],
      note:'黑暗深处偶尔传来水声' },
    { id:'ruins',  name:'遗忘神殿', sub:'被时间掩埋的古殿，供奉着最初的便便之神',
      needBag:32000, need:[{id:'diamond',n:5}],
      arena:6, monsters:[15,35,17], boss:17, gatherW:[[6000,12000,32],[4,6,30],[3,5,26],[1,2,12]],
      gather:['poop','essence','shards','crystal'],
      note:'墙壁上刻满了古老的排泄符文' },
    { id:'drain',  name:'骷髅排水渠', sub:'锈穿的旧管线，爬满了会动的东西',
      needBag:52000, need:[{id:'diamond',n:8}],
      art:'rg_sewer', filt:'hue-rotate(200deg) saturate(.5) brightness(.85)',
      arena:7, monsters:[18,19,36,20], boss:20, gatherW:[[9000,18000,30],[6,9,26],[4,6,22],[1,2,10],[2,4,16]],
      gather:['poop','diamond','shards','crystal','tissue'],
      note:'管壁上全是抓痕，不知道是谁留下的' },
    { id:'cloud',  name:'云端马桶', sub:'浮在云层上的白瓷马桶，冲水声像打雷',
      needBag:70000, need:[{id:'diamond',n:14},{id:'gold',n:10}],
      art:'rg_orbit', filt:'hue-rotate(-18deg) brightness(1.12) saturate(.7)',
      arena:8, monsters:[20,21,37,23], boss:23, gatherW:[[20000,40000,28],[10,16,26],[6,10,22],[2,3,12],[3,6,18]],
      gather:['poop','diamond','essence','crystal','tissue'],
      note:'云上飘着一圈看不见的马桶圈' },
    { id:'voidend',name:'虚空尽头', sub:'什么都没有，连颜色都被吸走了',
      needBag:100000, need:[{id:'diamond',n:30},{id:'essence',n:40}],
      art:'rg_abyss', filt:'hue-rotate(255deg) saturate(1.3) brightness(.75)',
      arena:9, monsters:[24,25,38,26], boss:26, gatherW:[[40000,80000,30],[14,22,30],[8,14,26],[2,4,14]],
      gather:['poop','diamond','essence','crystal'],
      note:'走到这里的人，回来都说没走到过' }
  ];

  /* 地图战力参考：不锁门，只告诉玩家大概要练到什么程度 */
  var REGION_REC_LV = [5, 10, 20, 30, 40, 55, 70, 82, 92, 100];
  function regionRecLv(id) { return REGION_REC_LV[regionIndex(id)] || 5; }

  /* 每个区域 NPC 的专属立绘；没有单独配置时退回老壳的屎壳郎形象 */
  var NPC_ART = {
    se_shop:'npc_se_shop', se_scrap:'npc_se_scrap', ma_moss:'npc_ma_moss', ma_hunt:'npc_ma_hunt',
    or_qm:'npc_or_qm', or_spirit:'npc_or_spirit', te_forge:'npc_te_forge', te_pray:'npc_te_pray',
    la_forge:'npc_la_forge', la_ore:'npc_la_ore', ab_black:'npc_ab_black', ab_forge:'npc_ab_forge',
    ru_pray:'npc_ru_pray', dr_iron:'npc_dr_iron', dr_body:'npc_dr_body', cl_maid:'npc_cl_maid',
    cl_spirit:'npc_cl_spirit', vo_walk:'npc_vo_walk'
  };
  function npcArt(n) { return (n && (n.art || NPC_ART[n.id])) || 'beetle'; }
  /* 固定驻扎在每张地图上的 NPC：卖装备/材料的、给便灵出主意的、强化装备的 */
  var REGION_NPCS = {
    sewer: [
      { id:'se_shop', name:'老屎壳郎', job:'杂货铺', talk:'下水道里什么都不缺，就是缺客人。',
        goods:[{id:'c_head',n:1,price:700},{id:'c_shoes',n:1,price:700},{id:'moss',n:3,price:520},{id:'towerkey',n:1,price:600}] },
      { id:'se_scrap', name:'拾荒小鬼', job:'收废品', talk:'塔越往上，票越金贵；急用的都来找我。',
        goods:[{id:'compressed',n:2,price:900},{id:'c_amulet',n:1,price:650}] }
    ],
    marsh: [
      { id:'ma_moss', name:'苔农阿苔', job:'种苔人', talk:'苔要晒够三个日头才好用。',
        goods:[{id:'moss',n:6,price:1100},{id:'fertilizer',n:2,price:1800}] },
      { id:'ma_hunt', name:'猎人老枪', job:'跑山人', talk:'草原上跑得慢的，都成了肥料。',
        goods:[{id:'n_shoes',n:1,price:2400},{id:'c_shoes',n:1,price:2000}] }
    ],
    orbit: [
      { id:'or_qm', name:'军需官', job:'军需处', talk:'补给按便便结算，不接受赊账。',
        goods:[{id:'g_weapon',n:1,price:9000},{id:'t_head',n:1,price:4200},{id:'ore',n:3,price:3600},{id:'towerkey',n:1,price:2600}] },
      { id:'or_spirit', name:'便灵师·星', job:'便灵导师', talk:'便灵得喂，光靠时间涨不上去。', service:'spirit' }
    ],
    temple: [
      { id:'te_forge', name:'神殿铁匠', job:'装备强化', talk:'给我材料和便便，我让它更硬。', service:'forge' },
      { id:'te_pray', name:'卷纸神官', job:'神殿执事', talk:'碎片是从神像上掉下来的。',
        goods:[{id:'shards',n:8,price:5200},{id:'g_amulet',n:1,price:3400},{id:'tissue',n:4,price:2600}] }
    ],
    lava: [
      { id:'la_forge', name:'熔炉匠', job:'装备强化', talk:'火够旺，铁才认你。', service:'forge' },
      { id:'la_ore', name:'矿石贩子', job:'矿石生意', talk:'钻石？拿命换的。',
        goods:[{id:'diamond',n:2,price:26000},{id:'ore',n:6,price:9000}] }
    ],
    abyss: [
      { id:'ab_black', name:'黑市商人', job:'黑市', talk:'别说你见过我。',
        goods:[{id:'d_weapon',n:1,price:76000},{id:'d_amulet',n:1,price:40000},{id:'d_head',n:1,price:32000}] },
      { id:'ab_forge', name:'蚀骨匠', job:'装备强化', talk:'深渊里的铁，得用深渊的火。', service:'forge' }
    ],
    ruins: [
      { id:'ru_pray', name:'古神低语', job:'神谕', talk:'……（它只是一直在念）',
        goods:[{id:'essence',n:6,price:30000},{id:'d_armor',n:1,price:16000},{id:'t_head',n:1,price:120000}] }
    ],
    drain: [
      { id:'dr_iron', name:'锈铁商', job:'铁器摊', talk:'锈是保护层，别嫌弃。',
        goods:[{id:'d_weapon',n:1,price:52000},{id:'d_armor',n:1,price:48000},{id:'g_shoes',n:1,price:88000}] },
      { id:'dr_body', name:'收尸人', job:'清道夫', talk:'打不过我的人都变成材料了。',
        goods:[{id:'shards',n:20,price:38000},{id:'diamond',n:3,price:60000},{id:'g_armor',n:1,price:140000},{id:'d_amulet',n:1,price:135000}] }
    ],
    cloud: [
      { id:'cl_maid', name:'云端侍女', job:'瓷宫仆役', talk:'请把鞋擦干净再进来。',
        goods:[{id:'diamond',n:5,price:120000},{id:'gold',n:3,price:80000},{id:'g_head',n:1,price:150000},{id:'g_shoes',n:1,price:140000},{id:'tissue',n:8,price:12000}] },
      { id:'cl_spirit', name:'便灵师·云', job:'便灵导师', talk:'喂养便灵，要先懂它。', service:'spirit' }
    ],
    voidend: [
      { id:'vo_walk', name:'虚无行者', job:'无', talk:'……', 
        goods:[{id:'essence',n:20,price:160000},{id:'diamond',n:10,price:220000},{id:'g_weapon',n:1,price:260000},{id:'d_amulet',n:1,price:280000}] }
    ]
  };
  var exploreData = { region:'', progress:{}, kills:{}, boss:{}, gather:{}, enteredAt:0, events:{},
    autoOn:false, lastAt:Date.now(), bossDaily:freshBossDaily() };
  var exploreView = '';      /* 当前打开的区域 id */
  var exploreProgress = 0;
  var exploreLog = [];
  var exploreTimer = null;
  var exploreFightFrom = ''; /* 战斗结束后回到哪个区域 */
  var exploreQueue = [];     /* 探索队列：每格一张地图，一轮跑完自动换下一张 */
  var explorePendingRotate = false;
  function exploreSlots() { return 1 + (tech.qslot2 ? 1 : 0) + (tech.qslot3 ? 1 : 0); }
  function exploreRotate() {
    if (exploreQueue.length < 2) return false;
    var i = exploreQueue.indexOf(exploreView);
    var next = exploreQueue[(i + 1) % exploreQueue.length];
    if (!next || next === exploreView) return false;
    var nr = regionById(next);
    exploreView = next;
    exploreData.region = next;
    exploreProgress = exploreData.progress[next] || 0;
    if (nr) exploreLogPush('自动换到 ' + nr.name + '，接着跑');
    renderLive(); renderTowerPanel(); persist();
    return true;
  }

  function regionById(id) { for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].id === id) return REGIONS[i]; return null; }
  function regionUnlocked(r) {
    if (bag < (r.needBag || 0)) return false;
    var need = r.need || [];
    for (var i = 0; i < need.length; i++) if (bagCount(need[i].id) < need[i].n) return false;
    return true;
  }
  function regionNeedText(r) {
    var out = [];
    if (r.needBag) out.push(fmt(r.needBag) + ' 累计便便');
    (r.need || []).forEach(function (x) {
      out.push(itemName(x.id) + ' ×' + x.n);
    });
    return out;
  }
  function regionArtUrl(r) { return 'assets/art/' + (r.art || ('rg_' + r.id)) + '.webp'; }
  function regionIndex(id) { for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].id === id) return i; return 0; }
  function regionNext(r) { var i = regionIndex(r.id); return REGIONS[i + 1] || null; }
  function regionMonList(r) {
    /* 有些区域的 Boss 就在普通怪池里，去重后再数，标签数字才和列表对得上 */
    return r.monsters.concat([r.boss]).filter(function (mi, i, arr) { return arr.indexOf(mi) === i; });
  }
  var BOSS_REPEAT_DAILY = 3;
  var EXPLORE_OFFLINE_MAX_EVENTS = 60;
  function regionKills(id) { return exploreData.kills[id] || 0; }
  function regionBossDone(id) { return !!exploreData.boss[id]; }
  function bossDailyLeft(id) {
    var bd = normalizeBossDaily(exploreData.bossDaily);
    return Math.max(0, BOSS_REPEAT_DAILY - clampInt(numOf(bd.counts[id]), 0, BOSS_REPEAT_DAILY));
  }
  function bossDailyUse(id) {
    var bd = normalizeBossDaily(exploreData.bossDaily);
    bd.counts[id] = clampInt(numOf(bd.counts[id]) + 1, 0, BOSS_REPEAT_DAILY);
    bd.count = clampInt(numOf(bd.count) + 1, 0, 1000000);
    exploreData.bossDaily = bd;
  }
  function exploreSpeed() {
    /* 探索速度：基础 3%，每 10 级 +1%，最高 8%（后期靠科技、转生可以再加） */
    return Math.min(20, (5 + Math.floor(lv / 8)) * rbExploreMul());
  }
  function exploreLogPush(t) {
    exploreLog.push(t);
    if (exploreLog.length > 12) exploreLog.shift();
  }
  function exploreEnter(id, fromQueue) {
    var r = regionById(id);
    if (!r) return;
    if (!fromQueue && (busyNow() || actionQueue.length)) {
      if (actionQueue.length >= queueCap()) { toast('排队已满 · 等前面的做完再来'); return; }
      actionQueue.push({ k: 'explore', id: id });
      persist(); renderCraftPanel(); renderTechPanel(); renderLive();
      toast('已排队 · 探索 ' + r.name + ' · 第 ' + queuePos() + ' 位');
      return;
    }
    if (!spiritOn) { toast('先在便灵面板装备一只便灵再出发'); openMenu('skin'); return; }
    if (!regionUnlocked(r)) return toast('还差 ' + fmt(Math.max(0, r.needBag - bag)) + ' 坨便便才解锁这片区域');
    if (exploreQueue.indexOf(id) < 0) {
      if (exploreQueue.length >= exploreSlots()) return toast('探索队列只有 ' + exploreSlots() + ' 格 · 去科技树加格子');
      exploreQueue.push(id);
    }
    if (!exploreView) { exploreLog = []; explorePendingRotate = false; }
    exploreView = id;
    regionViewId = id;
    regionTab = 'over';
    battlePeek = false;
    exploreData.region = id;
    exploreData.autoOn = true;
    exploreData.lastAt = Date.now();
    exploreProgress = exploreData.progress[id] || 0;
    exploreLogPush('进入 ' + r.name + '，开始自动探索…');
    exploreTimerStart();
    renderTowerPanel();
    persist();
    renderLive();
  }
  function exploreLeave() {
    exploreTimerStop();
    exploreData.autoOn = false;
    exploreData.lastAt = Date.now();
    exploreQueue = [];
    explorePendingRotate = false;
    exploreView = '';
    renderTowerPanel();
    renderLive();
    pumpActions();
  }
  function exploreTimerStart() {
    exploreTimerStop();
    exploreData.lastAt = Date.now();
    exploreTimer = setInterval(exploreTick, 1000);
  }
  function exploreTimerStop() {
    if (exploreTimer) { clearInterval(exploreTimer); exploreTimer = null; }
  }
  function exploreTick() {
    if (!exploreView || towerBattle) return;
    if (explorePendingRotate && exploreQueue.length > 1) { explorePendingRotate = false; exploreRotate(); }
    if (typeof document !== 'undefined' && document.hidden) return;
    var overlay = $('menuOverlay');
    if (exploreView && (!overlay || !overlay.classList.contains('show') || curPanel !== 'tower')) {
      /* 不在探索面板时：更新首页「进行中」并静默 tick */
      renderLive();
      var r = regionById(exploreView);
      if (r) {
        exploreData.lastAt = Date.now();
        exploreProgress += EXPLORE_TICK_MS / 1000 * exploreSpeed();
        exploreData.progress[exploreView] = exploreProgress;
        if (exploreProgress >= 100) {
          exploreProgress = 0;
          exploreData.progress[exploreView] = 0;
          exploreResolveEvent(r);
          if (exploreQueue.length > 1) explorePendingRotate = true;
        }
      }
      return;
    }
    var r = regionById(exploreView);
    if (!r) return;
    exploreData.lastAt = Date.now();
    exploreProgress += exploreSpeed();
    exploreData.progress[exploreView] = exploreProgress;
    if (exploreProgress >= 100) {
      exploreProgress = 0;
      exploreData.progress[exploreView] = 0;
      exploreResolveEvent(r);
      if (exploreQueue.length > 1) explorePendingRotate = true;
    }
    updateExploreProgress();
  }
  function exploreOfflineEvent(r) {
    exploreData.events = exploreData.events || {};
    exploreData.events[r.id] = (exploreData.events[r.id] || 0) + 1;
    var roll = Math.random() * 100;
    if (roll < 52) {
      var pool = r.monsters.filter(function (mi) { return mi !== r.boss; });
      if (!pool.length) pool = [r.boss];
      var mi = pool[Math.floor(Math.random() * pool.length)];
      var m = TOWER_FLOORS[mi];
      var n = (roll < 20 && Math.random() < 0.35) ? 2 : 1;
      if (m) {
        addRaw(Math.max(1, Math.round((m.rr || 1) * n * 0.6)));
        if (Math.random() < 0.12 * n) addItem('towerkey', 1);
      }
      exploreData.kills[r.id] = regionKills(r.id) + n;
      lifeExploreKills = clampInt(lifeExploreKills + n, 0, RES_MAX);
      return;
    }
    if (roll < 95) {
      var wsum = 0, i;
      for (i = 0; i < r.gatherW.length; i++) wsum += r.gatherW[i][2];
      var pick = Math.random() * wsum, acc = 0, gi = 0;
      for (i = 0; i < r.gatherW.length; i++) { acc += r.gatherW[i][2]; if (pick < acc) { gi = i; break; } }
      var g = r.gatherW[gi], itemId = r.gather[gi];
      var n2 = Math.max(1, Math.floor((g[0] + Math.floor(Math.random() * (g[1] - g[0] + 1))) * 0.6));
      if (itemId === 'poop') { addRaw(n2); } else { addItem(itemId, n2); }
      exploreData.gather[r.id] = numOf(exploreData.gather[r.id]) + n2;
    }
  }
  function exploreSettleOffline(now, quiet) {
    var res = { ms: 0, events: 0 };
    now = clampInt(numOf(now) || Date.now(), 0, RES_MAX);
    if (!exploreData.autoOn || !exploreData.region || !regionById(exploreData.region) || towerBattle) {
      exploreData.lastAt = now; return res;
    }
    var last = clampInt(numOf(exploreData.lastAt) || now, 0, now);
    offlineReportDelay(last);
    var elapsed = now - last;
    if (!isFinite(elapsed) || elapsed <= 0 || numOf(autoOfflineMs) <= 0) {
      exploreData.lastAt = now; return res;
    }
    var counted = Math.min(elapsed, numOf(autoOfflineMs));
    var r = regionById(exploreData.region);
    var per = Math.max(EXPLORE_TICK_MS, Math.round(100 / Math.max(1, exploreSpeed()) * EXPLORE_TICK_MS));
    var events = Math.min(EXPLORE_OFFLINE_MAX_EVENTS, Math.floor(counted / per));
    for (var i = 0; i < events; i++) exploreOfflineEvent(r);
    var extra = counted % per;
    var prog = numOf(exploreData.progress[r.id]) + extra / per * 100;
    prog = Math.max(0, Math.min(99.9, prog));
    exploreData.progress[r.id] = prog;
    if (exploreView === r.id) exploreProgress = prog;
    exploreData.lastAt = events >= EXPLORE_OFFLINE_MAX_EVENTS ? now : now - extra;
    res.ms = counted; res.events = events;
    if (events > 0) {
      var detail = '离线探索结算 ' + events + ' 趟 · ' + (r.name || r.id) +
        (elapsed > counted ? '（超出离线上限部分未计）' : '');
      var ev = eventPush('explore', '离线探索', detail, { region: r.id, events: events, ms: counted }, 'explore:' + last + ':' + events);
      offlineReportAdd('explore', eventRecordEntry(ev));
      persist(); renderBagPanel(); renderTowerPanel(); renderLive();
      if (!quiet) toast('离线探索：结算 ' + events + ' 趟');
    }
    return res;
  }
  function exploreResumeFromSave() {
    if (towerBattle || exploreView || !exploreData.autoOn || !exploreData.region) return false;
    var r = regionById(exploreData.region);
    if (!r) return false;
    exploreView = r.id; regionViewId = r.id; regionTab = 'over'; battlePeek = false;
    exploreProgress = Math.max(0, Math.min(99.9, numOf(exploreData.progress[r.id])));
    exploreTimerStart(); renderTowerPanel(); renderLive();
    return true;
  }
  function exploreResolveEvent(r) {
    if (researchPending) {
      exploreView = null; exploreTimerStop(); startNextResearch();
      return;
    }
    exploreData.events = exploreData.events || {};
    exploreData.events[r.id] = (exploreData.events[r.id] || 0) + 1;
    var roll = Math.random() * 100;
    var kills = regionKills(r.id);
    var bossDone = regionBossDone(r.id);
    /* 遇敌 52%（其中精英 15%、Boss 5%；首杀一次，之后每区域每日 3 次）/ 采集 43% / 空手 5% */
    if (roll < 52) {
      var pool = r.monsters.filter(function (mi) { return mi !== r.boss; });
      if (!pool.length) pool = [r.boss];
      var idx = pool[Math.floor(Math.random() * pool.length)];
      var isBoss = false, isElite = false, isRepeatBoss = false;
      if (roll < 5 && (!bossDone || bossDailyLeft(r.id) > 0)) {
        idx = r.boss; isBoss = true; isRepeatBoss = !!bossDone;
      } else if (roll < 20) { isElite = true; }
      if (isElite) {
        /* 精英怪：池子里血最厚的那只（不含 Boss 本体），属性 ×1.3 */
        var best = idx, bestHp = -1;
        pool.forEach(function (mi) {
          if (mi === r.boss) return;
          var mm = TOWER_FLOORS[mi];
          if (mm && mm.hp > bestHp) { bestHp = mm.hp; best = mi; }
        });
        idx = best;
      }
      var groupN = (!isBoss && !isElite && Math.random() < 0.35) ? (2 + (Math.random() < 0.5 ? 0 : 1)) : 1;
      exploreLogPush('前方有动静… 遇上 ' + (isBoss ? '区域 Boss ' : (isElite ? '精英 ' : (groupN > 1 ? '一群 ' + groupN + ' 只 ' : ''))) + TOWER_FLOORS[idx].name);
      startEncounter(idx, { region: r.id, elite: isElite, boss: isBoss, repeatBoss: isRepeatBoss, groupN: groupN });
      return;
    }
    if (roll < 95) {
      var wsum = 0, i;
      for (i = 0; i < r.gatherW.length; i++) wsum += r.gatherW[i][2];
      var pick = Math.random() * wsum, acc = 0, gi = 0;
      for (i = 0; i < r.gatherW.length; i++) { acc += r.gatherW[i][2]; if (pick < acc) { gi = i; break; } }
      var g = r.gatherW[gi], itemId = r.gather[gi];
      var n = g[0] + Math.floor(Math.random() * (g[1] - g[0] + 1));
      if (itemId === 'poop') { addRaw(n); } else { addItem(itemId, n); }
      exploreData.gather[r.id] = (exploreData.gather[r.id] || 0) + n;
      var nm = bagItemDef(itemId) ? bagItemDef(itemId).name : itemId;
      exploreLogPush('采集到 ' + nm + ' ×' + n);
      toast('采集到 ' + nm + ' ×' + n);
      renderBagPanel(); persist(); renderTowerPanel();
      return;
    }
    exploreLogPush('这一趟什么也没找到，只有风声');
    renderTowerPanel();
  }
  /* 进入一场探索战斗：复用塔的战斗引擎，去掉门票 */
  /* ---- 便灵：出战的便便就是战斗基座 ----
     三围用统一模板，稀有度只改成长系数（1.00 / 1.08 / 1.16 / 1.25），
     等级按 Lv1~20、每级 +6%，避免不同皮肤之间白值差几十倍 */
  var SPIRIT_BASE = { hp: 14, atk: 1.4, def: 1 };
  var SPIRIT_MAX = 90;
  var spiritLvMap = {};                 /* 每只便灵自己的等级，靠材料喂，不能超过玩家等级 */
  function spiritCoef(id) {
    var r = skinRarity(id || curSkin);
    return r >= 4 ? 1.25 : r === 3 ? 1.16 : r === 2 ? 1.08 : 1.00;
  }
  function spiritCap() { return Math.min(SPIRIT_MAX, Math.max(1, lv)); }
  function spiritLv(id) { return clampInt(spiritLvMap[id || curSkin] || 1, 1, spiritCap()); }
  function spiritSetLv(id, v) { spiritLvMap[id] = clampInt(v, 1, spiritCap()); }
  /* 便灵成长：前期慢、后期快（Lv90 约 ×97），保证中后期便灵占比逐步升到 25% 上下 */
  function spiritGrowth(id) {
    var n = spiritLv(id) - 1;
    return 1 + n * 0.15 + n * n * 0.0105;
  }
  function spiritStat(k, id) {
    var base = SPIRIT_BASE[k] || 0;
    return Math.round(base * spiritCoef(id) * spiritGrowth(id) * constelMul(id));
  }
  /* 升级消耗：便便打底，精华跟着涨；Lv10/30/50/70/90 卡一道升阶材料，和装备突破点对齐 */
  function spiritCost(id) {
    var lvNow = spiritLv(id), next = lvNow + 1;
    var c = { poop: Math.round(160 * Math.pow(lvNow, 1.45)), item: null, n: 0, gate: '' };
    if (lvNow >= 3) { c.item = 'essence'; c.n = 1 + Math.floor(lvNow / 6); }
    if (next === 10) { c.item = 'shards'; c.n = 6; c.gate = '一阶'; c.flavor = flavorIdOf(id); c.flavorN = 10; }
    if (next === 30) { c.item = 'ore'; c.n = 12; c.gate = '二阶'; c.flavor = flavorIdOf(id); c.flavorN = 30; }
    if (next === 50) { c.item = 'diamond'; c.n = 8; c.gate = '三阶'; c.flavor = flavorIdOf(id); c.flavorN = 60; }
    if (next === 70) { c.item = 'crystal'; c.n = 4; c.gate = '四阶'; c.flavor = flavorIdOf(id); c.flavorN = 100; }
    if (next === 90) { c.item = 'crystal'; c.n = 10; c.gate = '五阶'; c.flavor = flavorIdOf(id); c.flavorN = 160; }
    return c;
  }
  /* 便灵技能：每只一个，真的进战斗结算 */
  var SPIRIT_SKILLS = {
    classic: { n: '粪力冲撞', t: 'burst', v: 1.9, d: '第 1 回合伤害 ×1.9' },
    gold:    { n: '黄金壁垒', t: 'def',   v: 2,   d: '战斗防御 +2' },
    jade:    { n: '翡翠回春', t: 'leech', v: 0.16, d: '每次攻击回复 16% 伤害' },
    ice:     { n: '霜冻迟缓', t: 'atkdn', v: 0.15, d: '敌方攻击 -15%' },
    grape:   { n: '紫晶暴击', t: 'crit',  v: 0.22, d: '22% 概率暴击 ×2' },
    lava:    { n: '熔岩爆发', t: 'burst', v: 2.2, d: '第 1 回合魔法伤害 ×2.2 · 耗蓝 80', magic: true },
    rainbow: { n: '虹光连击', t: 'crit',  v: 0.3,  d: '30% 概率暴击 ×2' },
    shades:  { n: '酷炫瞄准', t: 'crit',  v: 0.26, d: '26% 概率暴击 ×2' },
    super:   { n: '超能护体', t: 'hp',    v: 0.16, d: '生命 +16%' },
    candy:   { n: '糖果甜蜜', t: 'leech', v: 0.12, d: '每次攻击回复 12% 伤害' },
    neon:    { n: '霓虹闪光', t: 'crit',  v: 0.34, d: '34% 概率暴击 ×2' },
    galaxy:  { n: '星轨吸附', t: 'hp',    v: 0.2,  d: '生命 +20%' },
    diamond: { n: '钻石坚硬', t: 'def',   v: 4,   d: '战斗防御 +4' },
    mecha:   { n: '机甲过载', t: 'burst', v: 2.5,  d: '第 1 回合魔法伤害 ×2.5 · 耗蓝 80', magic: true },
    dragon:  { n: '龙息灼烧', t: 'atkdn', v: 0.24, d: '敌方攻击 -24%' },
    ghost:   { n: '幽灵汲取', t: 'leech', v: 0.2,  d: '每次攻击回复 20% 伤害' },
    void:    { n: '虚空吞噬', t: 'crit',  v: 0.4,  d: '40% 概率暴击 ×2' },
    popcorn: { n: '爆米花炸裂', t: 'burst', v: 2.8, d: '第 1 回合伤害 ×2.8' },
    bubble:  { n: '糖衣泡泡', t: 'def',   v: 5,   d: '战斗防御 +5' },
    clock:   { n: '发条加速', t: 'crit',  v: 0.28, d: '28% 概率暴击 ×2' },
    magnet:  { n: '磁力吸取', t: 'leech', v: 0.18, d: '每次攻击回复 18% 伤害' },
    mirror:  { n: '镜面反射', t: 'thorns', v: 0.22, d: '受到伤害时反弹 22% 给攻击者' },
    orb:     { n: '星尘坠落', t: 'burst', v: 2.1, d: '第 1 回合魔法伤害 ×2.1 · 耗蓝 80', magic: true }
  };
  /* ---- 共鸣：结伴抽到重复便灵就 +1 层，最多 6 层 ----
     每层共鸣：三围 +6%、技能强度 +10% */
  var CONSTEL_MAX = 6;
  var constelMap = {};                  /* { 便灵id: 0~6 } */
  function constelOf(id) { return clampInt(constelMap[id || curSkin] || 0, 0, CONSTEL_MAX); }
  function constelMul(id) { return 1 + constelOf(id) * 0.06; }
  function constelTalent(id) {
    var c = constelOf(id);
    if (c >= 6) return '满命 · 技能强度拉满';
    if (c >= 1) return '共鸣 ' + c + ' 层 · 技能强度 +' + (c * 10) + '% · 三围 +' + (c * 6) + '%';
    return '还没共鸣 · 先去结伴找它';
  }
  function spiritSkillRaw(id) { return SPIRIT_SKILLS[id || curSkin] || SPIRIT_SKILLS.classic; }
  /* 技能数值随共鸣放大：技能强度 = 1 + 0.1 × 共鸣层数 */
  function spiritSkill(id) {
    var sk = spiritSkillRaw(id), c = constelOf(id);
    if (!c) return sk;
    var m = 1 + c * 0.1, v, d;
    if (sk.t === 'def') { v = Math.round(sk.v * m); d = '战斗防御 +' + v; }
    else if (sk.t === 'crit') { v = Math.min(0.75, +(sk.v * m).toFixed(2)); d = Math.round(v * 100) + '% 概率暴击 ×2'; }
    else if (sk.t === 'hp') { v = +(sk.v * m).toFixed(2); d = '生命 +' + Math.round(v * 100) + '%'; }
    else if (sk.t === 'atkdn') { v = +(sk.v * m).toFixed(2); d = '敌方攻击 -' + Math.round(v * 100) + '%'; }
    else if (sk.t === 'leech') { v = +(sk.v * m).toFixed(2); d = '每次攻击回复 ' + Math.round(v * 100) + '% 伤害'; }
    else if (sk.t === 'thorns') { v = Math.min(0.6, +(sk.v * m).toFixed(2)); d = '受到伤害时反弹 ' + Math.round(v * 100) + '% 给攻击者'; }
    else { v = +(sk.v * m).toFixed(2); d = '第 1 回合伤害 ×' + v; }
    /* 施放时读的是 v，改 v 就真的变强了；d 同步重写 */
    return { n: sk.n, t: sk.t, d: d, v: v, magic: !!sk.magic };
  }
  function constelAdd(id) {
    id = id || curSkin;
    var c = constelOf(id);
    if (c >= CONSTEL_MAX) return { full: true, c: c };
    constelMap[id] = c + 1;
    return { full: false, c: c + 1 };
  }
  function spiritUpgrade(id) {
    id = id || curSkin;
    if (spiritLv(id) >= spiritCap()) return toast(spiritCap() >= SPIRIT_MAX ? '已经是满级了' : '便灵等级不能超过角色等级 · 先升级角色');
    var c = spiritCost(id);
    if (rawPoop < c.poop) return toast('便便不够 · 需要 ' + fmt(c.poop));
    if (c.item && bagCount(c.item) < c.n) {
      var d = bagItemDef(c.item);
      return toast((d ? d.name : c.item) + '不够 · 需要 ' + c.n);
    }
    if (c.flavor && bagCount(c.flavor) < c.flavorN) {
      return toast(itemName(c.flavor) + '不够 · 需要 ' + c.flavorN);
    }
    takeRaw(c.poop);
    if (c.item) takeItem(c.item, c.n);
    if (c.flavor) takeItem(c.flavor, c.flavorN);
    spiritSetLv(id, spiritLv(id) + 1);
    persist(); renderSkins(); renderEquipPanel(); renderStatPanel();
    sfxUnlock();
    toast((c.gate ? c.gate + '突破 · ' : '') + charName(id) + ' 升到 Lv.' + spiritLv(id));
  }
  /* ============================================================
     一. 战斗属性：三段独立乘区
     基础区 = 等级基础 + 图鉴 + 存量   × 基础乘区
     装备区 = 装备平值 × 装备%（部位%/套装%全部% × 装备乘区）
     便灵区 = 便灵三围 × 便灵乘区（共鸣已含在便灵三围内）
     三段相加 = 战斗实际属性；三条养成线互不算乘法，方便单独调节
     ============================================================ */
  var STAT_LV = { hp: 14, atk: 1.6, def: 1.2 };   /* 每级给的基础属性，加法项，不给百分比 */

  /* ============================================================
     二. 轮回转生（Prestige）
     ------------------------------------------------------------
     通关挑战塔 → 重开一局 → 按「这一局打到哪」结算轮回点。
     轮回点是永久货币，只能点亮加点面板，转生不清空。
     ============================================================ */
  var RB = { n: 0, pts: 0, total: 0, lv: {}, last: null, at: 0 };
  var RB_NEED_FLOORS = 10;
  var RB_GROUPS = [
    { id:'zone', name:'属性乘区', note:'三段乘区各自放大，越点三项占比越可控' },
    { id:'keep', name:'转生保留', note:'让重开的损失小一点' },
    { id:'util', name:'效率与规模', note:'产量、队列、制作 / 科研 / 探索' },
    { id:'perk', name:'特殊聚能', note:'永久被动，转生后照常生效' },
    { id:'slay', name:'怪物克制', note:'对指定区域的敌人加伤' }
  ];
  var RB_NODES = (function () {
    var out = [];
    out.push({ id:'base',   g:'zone', name:'基础乘区', d:'等级基础属性放大 8%/级', max:10, c0:6,  ci:4 });
    out.push({ id:'gear',   g:'zone', name:'装备乘区', d:'装备平值放大 8%/级',      max:10, c0:6,  ci:4 });
    out.push({ id:'spirit', g:'zone', name:'便灵乘区', d:'便灵三围放大 8%/级',      max:10, c0:6,  ci:4 });
    out.push({ id:'keepSpirit', g:'keep', name:'保留便灵', d:'重开后保留 N 只便灵的等级与共鸣', max:3, c0:18, ci:14 });
    out.push({ id:'keepGear',   g:'keep', name:'保留装备', d:'重开后保留装备与强化等级；2 级连穿戴一起保留', max:2, c0:16, ci:14 });
    out.push({ id:'queue',  g:'util', name:'永久队列', d:'行动队列上限 +1', max:3, c0:20, ci:16 });
    out.push({ id:'yield',  g:'util', name:'便便产量', d:'自动与手动产出 +15%/级', max:8, c0:8, ci:6 });
    out.push({ id:'craft',  g:'util', name:'制作加速', d:'制作时长 -8%/级（封顶 -50%）', max:6, c0:8, ci:6 });
    out.push({ id:'research', g:'util', name:'科研加速', d:'研究时长 -8%/级（封顶 -50%）', max:6, c0:8, ci:6 });
    out.push({ id:'explore', g:'util', name:'探索加速', d:'探索速度 +10%/级', max:6, c0:8, ci:6 });
    out.push({ id:'crit',   g:'perk', name:'锐意聚能', d:'暴击率 +4/级', max:5, c0:10, ci:8 });
    out.push({ id:'spd',    g:'perk', name:'疾行聚能', d:'速度 +8/级（速度越高出手越快）', max:5, c0:10, ci:8 });
    out.push({ id:'soul',   g:'perk', name:'轮回共鸣', d:'结算积分 +15%/级（对之后每次转生生效）', max:2, c0:15, ci:10 });
    REGIONS.forEach(function (r, i) {
      out.push({ id:'slay_' + r.id, g:'slay', name:'克制 · ' + r.name, d:'对这些敌人造成的伤害 +12%/级',
        max:5, c0:7, ci:5, rg:i });
    });
    return out;
  })();
  function rbDef(id) { for (var i = 0; i < RB_NODES.length; i++) if (RB_NODES[i].id === id) return RB_NODES[i]; return null; }
  function rbLv(id) { var n = rbDef(id); return clampInt(RB.lv[id] || 0, 0, n ? n.max : 0); }
  function rbCost(node) { return node.c0 + node.ci * rbLv(node.id); }
  function rbMul(id, per) { return 1 + rbLv(id) * per; }
  function rbZonePct(zone) { return rbLv(zone) * 0.08; }
  function rbYieldMul() { return rbMul('yield', 0.15); }
  function rbCraftMul() { return Math.max(0.5, rbMul('craft', -0.08)); }
  function rbResearchMul() { return Math.max(0.5, rbMul('research', -0.08)); }
  function rbExploreMul() { return rbMul('explore', 0.10); }
  function rbSlayMul(rgIdx) {
    if (rgIdx < 0 || rgIdx >= REGIONS.length) return 1;
    return 1 + rbLv('slay_' + REGIONS[rgIdx].id) * 0.12;
  }
  function rbSoulPct() { return rbLv('soul') * 0.15; }
  function rbFromSave(v) {
    var o = { n: 0, pts: 0, total: 0, lv: {}, last: null, at: 0 };
    if (!v || typeof v !== 'object') return o;
    o.n = clampInt(v.n, 0, 9999);
    o.pts = clampInt(v.pts, 0, 1000000000);
    o.total = clampInt(v.total, 0, 1000000000);
    if (v.lv && typeof v.lv === 'object') Object.keys(v.lv).forEach(function (k) {
      var nd = rbDef(k);
      if (nd) o.lv[k] = clampInt(v.lv[k], 0, nd.max);
    });
    o.last = (v.last && typeof v.last === 'object') ? v.last : null;
    o.at = numOf(v.at);
    return o;
  }
  function rbScoreParts() {
    var out = [], eq = 0, sp = 0, reg = 0;
    Object.keys(equipLv).forEach(function (k) { eq += clampInt(equipLv[k], 0, EQUIP_MAX_LV); });
    Object.keys(spiritLvMap).forEach(function (k) { sp += clampInt(spiritLvMap[k], 1, SPIRIT_MAX); });
    REGIONS.forEach(function (r) { if (regionUnlocked(r)) reg++; });
    out.push({ k:'等级', v: Math.floor(lv * 0.6) });
    out.push({ k:'挑战塔', v: Math.floor(Math.max(0, towerBest) * 2) });
    out.push({ k:'装备强化', v: Math.floor(eq / 60) });
    out.push({ k:'便灵等级', v: Math.floor(sp / 30) });
    out.push({ k:'通关层数', v: towerClearedCount() * 8 });
    out.push({ k:'解锁区域', v: reg * 6 });
    return out;
  }
  function rbScoreNow() {
    var s = 0;
    rbScoreParts().forEach(function (p) { s += p.v; });
    return Math.floor(s * (1 + rbSoulPct()));
  }
  function rbReady() { return towerClearedCount() >= RB_NEED_FLOORS; }
  function rbUnlocked() { return RB.n > 0 || lv >= 20 || towerClearedCount() >= 1; }
  function rbTopSpirits(n) {
    var arr = [];
    Object.keys(spiritLvMap).forEach(function (k) { if (k !== 'classic') arr.push({ id: k, v: spiritLvMap[k] }); });
    arr.sort(function (a, b) { return b.v - a.v; });
    return arr.slice(0, n).map(function (x) { return x.id; });
  }
  function rbBuy(id) {
    var node = rbDef(id);
    if (!node) return;
    if (rbLv(id) >= node.max) return toast('这一项已经满级');
    var c = rbCost(node);
    if (RB.pts < c) return toast('轮回点不够 · 需要 ' + c);
    RB.pts -= c;
    RB.lv[id] = rbLv(id) + 1;
    persist();
    renderRebirthPanel(); renderStatPanel(); renderEquipPanel();
    toast(node.name + ' → Lv.' + rbLv(id));
  }
  function doRebirth() {
    if (!rbReady()) return toast('通关挑战塔 ' + RB_NEED_FLOORS + ' 层才能转生');
    var gain = rbScoreNow();
    if (gain <= 0) return toast('这一局进度太少，再练练');
    var keepN = rbLv('keepSpirit'), keepGear = rbLv('keepGear');
    var keptMap = {};
    rbTopSpirits(keepN).forEach(function (k) { keptMap[k] = 1; });
    RB.last = { gain: gain, at: Date.now(), parts: rbScoreParts(), cleared: towerClearedCount(), best: towerBest, lv: lv };
    RB.n += 1; RB.pts += gain; RB.total += gain; RB.at = Date.now();
    /* 重置：可再生的成长归零；收集类（图鉴 / 科技 / 配方 / 璀璨 / 排行）保留 */
    bag = 0; best = 0; lv = 1; rawPoop = 0; toiletReset();
    resEarned = 0; resSpent = 0; itemEarned = {}; itemSpent = {};
    saveRev = 0; saveAt = 0;
    craftJobs = []; actionQueue = []; exploreQueue = [];
    exploreData = { region:'', progress:{}, kills:{}, boss:{}, gather:{}, enteredAt:0, events:{},
      autoOn:false, lastAt:Date.now(), bossDaily:freshBossDaily() };
    var eq = {};
    Object.keys(equipLv).forEach(function (k) { eq[k] = keepGear ? clampInt(equipLv[k], 1, EQUIP_MAX_LV) : 1; });
    equipLv = eq;
    if (keepGear < 2) equipped = {};
    var slv = {}, cmv = {};
    Object.keys(spiritLvMap).forEach(function (k) {
      if (keptMap[k]) { slv[k] = spiritLvMap[k]; cmv[k] = constelMap[k] || 0; }
      else if (k === curSkin) slv[k] = 1;
    });
    spiritLvMap = slv; constelMap = cmv;
    towerBest = 0; towerStars = 0; towerCleared = {}; towerBattle = null; towerPendingResume = false;
    if (towerTimer) { clearInterval(towerTimer); towerTimer = null; }
    try { if (exploreTimerStop) exploreTimerStop(); } catch (e) {}
    persist();
    render(); renderSkins(); renderBagPanel(); renderEquipPanel(); renderTechPanel();
    renderCraftPanel(); renderTowerPanel(); renderStatPanel(); renderRebirthPanel();
    toast('转生完成 · 本局积分 ' + gain + '，已入账 ' + RB.pts + ' 轮回点');
  }

  /* 三段拆解：返回各区间数值，面板与调试台都用它核对占比 */
  function statZones() {
    var b = equipBonus(), cs = charStats(), sk = spiritSkill(curSkin);
    var stock = Math.min(120, Math.floor(Math.sqrt(Math.max(0, bag)) / 80));
    var base = {
      hp: Math.round(lv * STAT_LV.hp) + cs.hp + stock * 10,
      atk: Math.round(lv * STAT_LV.atk) + cs.atk + stock * 2,
      def: Math.round(lv * STAT_LV.def) + cs.def
    };
    var baseMul = 1 + rbZonePct('base');
    var gearMul = (1 + rbZonePct('gear')) * (1 + (b.allPct || 0));
    var gear = {
      hp: b.hp * (1 + (b.hpPct || 0)) * gearMul,
      atk: b.atk * (1 + (b.atkPct || 0)) * gearMul,
      def: b.def * (1 + (b.defPct || 0)) * gearMul
    };
    var spMul = 1 + rbZonePct('spirit');
    var sp = {
      hp: spiritStat('hp') * spMul * (sk.t === 'hp' ? (1 + sk.v) : 1),
      atk: spiritStat('atk') * spMul,
      def: spiritStat('def') * spMul + (sk.t === 'def' ? sk.v : 0)
    };
    return { base: base, baseMul: baseMul, gear: gear, sp: sp, b: b, cs: cs, sk: sk, stock: stock };
  }
  function playerStat(k) {
    var z = statZones();
    if (k === 'atk') return Math.round(z.base.atk * z.baseMul + z.gear.atk + z.sp.atk);
    if (k === 'hp') return Math.round(z.base.hp * z.baseMul + z.gear.hp + z.sp.hp);
    if (k === 'def') return Math.round(z.base.def * z.baseMul + z.gear.def + z.sp.def);
    if (k === 'crit') return +((z.cs.crit + (z.b.crit || 0) + rbLv('crit') * 4).toFixed(1));
    if (k === 'spd') return Math.round(z.cs.spd + (z.b.spd || 0) + rbLv('spd') * 8);
    if (k === 'mana') return Math.round((100 + (z.b.mana || 0)) * (1 + (z.b.manaPct || 0)) * (1 + (z.b.allPct || 0)));
    if (k === 'magic') return Math.round((z.b.magic || 0) * (1 + (z.b.magicPct || 0)) * (1 + (z.b.allPct || 0)));
    return 0;
  }
  function makeFieldEnemy(mi, opts) {
    var m = TOWER_FLOORS[mi]; if (!m) return null;
    opts = opts || {};
    var scale = opts.scale || 1;
    var variant = opts.variant || 'normal';
    if (variant === 'strong') scale *= 1.2;
    if (variant === 'weak') scale *= 0.78;
    var name = (variant === 'strong' ? '强·' : variant === 'weak' ? '弱·' : '') + m.name;
    var trait = opts.trait || fieldTraitFor(m, opts);
    var tr = FOE_TRAITS[trait] || {};
    var hp = Math.max(1, Math.round(m.hp * scale * (tr.hpMul || 1)));
    var atk = Math.max(1, Math.round(m.atk * scale * (tr.atkMul || 1)));
    var def = Math.max(0, Math.round(m.def * scale * (tr.defMul || 1)));
    return {
      mi: mi, name: name, art: m.art, tint: m.tint, tag: opts.tag || '',
      maxHp: hp, hp: hp, baseHp: hp, atk: atk, def: def,
      skill: opts.skill || m.skill, usedBurst: false, variant: variant,
      trait: trait, traitLabel: tr.label || ''
    };
  }
  /* 地图机制怪：前两张图留作教学期，之后按怪物索引轮换；BOSS/精英固定带机制 */
  function fieldTraitFor(m, opts) {
    var a = m.arena || 0, tag = opts.tag || '';
    if (tag === 'BOSS') return 'boss';
    if (a < 2 && tag !== '精英') return 'none';
    var keys = ['aegis','regen','drain','thorns','enrage','poison','bulwark','assassin'];
    var idx = ((a * 4 + 1) + (tag === '精英' ? 3 : a)) % keys.length;
    return keys[idx];
  }
  function buildFieldEnemies(fIdx, opts) {
    var r = regionById(opts.region || exploreView) || null;
    var pool = r ? r.monsters.filter(function (x) { return x !== r.boss; }) : [];
    var out = [];
    if (opts.boss) {
      out.push(makeFieldEnemy(fIdx, { tag: 'BOSS', scale: 1 }));
      var e1 = pool.filter(function (x) { return x !== fIdx; })[0];
      var e2 = pool.filter(function (x) { return x !== fIdx && x !== e1; })[0];
      if (e1 !== undefined) out.push(makeFieldEnemy(e1, { tag: '精英', scale: r && r.id === 'voidend' ? 0.35 : 0.55 }));
      if (e2 !== undefined) out.push(makeFieldEnemy(e2, { tag: '小怪', scale: r && r.id === 'voidend' ? 0.18 : 0.30 }));
      return out;
    }
    if (opts.groupN > 1) {
      for (var i = 0; i < opts.groupN; i++) {
        var mi = i === 0 ? fIdx : (pool.length ? pool[Math.floor(Math.random() * pool.length)] : fIdx);
        out.push(makeFieldEnemy(mi, { tag: '群', scale: Math.max(0.5, 0.78 - opts.groupN * 0.06),
          variant: Math.random() < 0.25 ? 'strong' : (Math.random() < 0.25 ? 'weak' : 'normal') }));
      }
      return out;
    }
    out.push(makeFieldEnemy(fIdx, { tag: opts.elite ? '精英' : '',
      scale: opts.elite ? 1.35 : 1,
      variant: opts.elite ? 'strong' : (Math.random() < 0.22 ? 'weak' : (Math.random() < 0.3 ? 'strong' : 'normal')) }));
    return out;
  }
  function startEncounter(fIdx, opts) {
    opts = opts || {};
    var fl = TOWER_FLOORS[fIdx];
    if (!fl) return;
    var er = regionById(opts.region || exploreView);
    var erBoss = er && TOWER_FLOORS[er.boss];
    if (erBoss) {
      fl = Object.assign({}, fl, { name: erBoss.name, art: erBoss.art, tint: erBoss.tint,
        arena: Math.min(regionIndex(er.id), 6), reward: erBoss.reward, rr: erBoss.rr, stars: erBoss.stars, boss: true });
    }
    exploreFightFrom = opts.region || exploreView;
    var enemies = buildFieldEnemies(fIdx, opts);
    if (!enemies.length) return;
    enemies.forEach(foeTraitInit);
    var totalHp = 0, maxHp = 0;
    enemies.forEach(function (e) { totalHp += e.hp; maxHp += e.maxHp; });
    var title = opts.boss ? 'Boss 关 · ' + fl.name :
      (enemies.length > 1 ? '群怪 · ' + enemies.length + '只' : enemies[0].name);
    var _ebField = equipBonus();
    towerBattle = {
      floor: fIdx, floorObj: fl, explore: true, region: opts.region || exploreView, arenaName: er ? er.name : null,
      isBoss: !!opts.boss, repeatBoss: !!opts.repeatBoss, elite: !!opts.elite, killCount: enemies.length,
      enemies: enemies,
      name: title, maxHp: maxHp, hp: totalHp, atk: enemies[0].atk, def: enemies[0].def,
      boss: !!fl.boss || !!opts.boss,
      reward: fl.reward, rr: Math.round(fl.rr * (opts.elite ? 1.4 : 1)), stars: fl.stars, skill: spiritSkill(curSkin),
      log: ['遭遇 · ' + title],
      playerHp: playerStat('hp'), playerMaxHp: playerStat('hp'),
      playerAtk: playerStat('atk'), playerDef: playerStat('def'),
      playerCrit: playerStat('crit'), playerSpd: playerStat('spd'),
      playerMagic: playerStat('magic'), playerMp: playerStat('mana'), playerMaxMp: playerStat('mana'),
      playerMpRegen: Math.round(playerStat('mana') * (0.10 + (_ebField.manaRegen || 0))),
      playerDmgReduce: _ebField.dmgReduce || 0, playerLifeSteal: _ebField.lifeSteal || 0,
      playerLowHpAtk: _ebField.lowHpAtk || 0, playerMagicAmp: _ebField.magicAmp || 0,
      playerManaCostDown: _ebField.manaCostDown || 0, manaRegen: _ebField.manaRegen || 0, turn: 0
    };
    procInit(towerBattle, _ebField.procs);
    exploreTimerStop();
    renderTowerPanel();
    towerTickStart();
    persist();
    updBattleMini();
  }
  function exploreBossWin(regionId, repeat) {
    var r = regionById(regionId); if (!r) return;
    var got = [], ri = regionIndex(regionId);
    if (repeat) {
      if (bossDailyLeft(regionId) <= 0) return;
      bossDailyUse(regionId);
      lifeBossRepeat = clampInt(lifeBossRepeat + 1, 0, RES_MAX);
      var raw = Math.max(1, Math.round((6 + ri * 3) * 0.6));
      addRaw(raw); got.push('便便币 ×' + raw);
      addItem('ore', 1); got.push('流光矿 ×1');
      if (Math.random() < 0.5) { addItem('towerkey', 1); got.push('挑战塔门票 ×1'); }
      if (Math.random() < 0.2) { addItem('brilliant', 1); got.push('璀璨便便 ×1'); }
      else { addItem('essence', 1); got.push('精华 ×1'); }
      if (ri >= 4 && Math.random() < 0.2) { addItem('crystal', 1); got.push('虚空结晶 ×1'); }
      exploreLogPush('重复击败区域 Boss（今日剩 ' + bossDailyLeft(regionId) + ' 次），掉落 ' + got.join('、'));
      toast('BOSS 再来一次：' + got.join('、'));
      persist(); renderBagPanel();
      return;
    }
    exploreData.boss[regionId] = true;
    var next = regionNext(r);
    /* 首杀掉落：稀有材料 + 30% 概率掉璀璨便便 */
    addItem('ore', 2); got.push('流光矿 ×2');
    addItem('towerkey', 1); got.push('挑战塔门票 ×1');
    if (Math.random() < 0.35) { addItem('brilliant', 1); got.push('璀璨便便 ×1'); }
    else { addItem('essence', 1); got.push('精华 ×1'); }
    if (ri >= 4) { addItem('crystal', 1); got.push('虚空结晶 ×1'); }
    if (Math.random() < 0.3) { addItem('flush', 1); got.push('通便冲剂 ×1'); }
    if (Math.random() < 0.12) { addItem('wishcoin', 1); got.push('结伴符 ×1'); }
    exploreLogPush('击败区域 Boss，掉落 ' + got.join('、'));
    toast('BOSS 掉落：' + got.join('、'));
    if (next && regionUnlocked(next)) {
      banner('新地图已开放：' + next.name);
      exploreLogPush('新地图已开放 · ' + next.name);
    }
    persist(); renderBagPanel();
  }
  var TOWER_TICK_MS = 1200;           /* 每回合自动攻击间隔（毫秒） */

  /* ---- 挑战塔状态 ---- */
  var towerBest = 0;
  var towerStars = 0;
  var towerZonePage = 0;            /* 塔页当前查看的区域段 0–9 */
  var towerNpc = { gift: 0, stage: 0, claimed: {} };
  var TOWER_NPC_QUESTS = [
    { need: 1, title: '先过第一层', desc: '打赢第 1 层，证明你站得住。', tickets: 2 },
    { need: 3, title: '拿下第一个守卫', desc: '通关第 3 层，守塔人才认你。', tickets: 2 },
    { need: 5, title: '再破一关', desc: '爬到第五层，守塔人才肯把压票的手艺传给你。', tickets: 3, recipe: 1 }
  ];
  var towerCleared = {};            /* { [floorIndex]: true } */
  var towerBattle = null;           /* 当前战斗状态，null=未开战 */
  var towerRafId = null;
  var towerEndTimer = null;      /* 结束回列表的计时器 */
  var towerPendingResume = false; /* 刷新后有待继续的塔战斗 */
  var towerAutoChain = true;      /* 打赢后自动接着打同一只（门票不够自动停） */
  var towerTimer = null;            /* 自动回合计时器 */

  /* ---- 探索/战斗中锁装备与便灵：中途改数值会让战斗结算错乱 ---- */
  function gearLocked() { return !!(towerBattle || exploreView); }
  function battleInitFields() {
    var eb = equipBonus(), maxMp = Math.max(1, playerStat('mana'));
    return {
      playerHp: playerStat('hp'), playerMaxHp: playerStat('hp'),
      playerAtk: playerStat('atk'), playerDef: playerStat('def'),
      playerCrit: playerStat('crit'), playerSpd: playerStat('spd'),
      playerMagic: playerStat('magic'), playerMp: maxMp, playerMaxMp: maxMp,
      playerMpRegen: Math.round(maxMp * (0.10 + (eb.manaRegen || 0))),
      playerDmgReduce: eb.dmgReduce || 0, playerLifeSteal: eb.lifeSteal || 0,
      playerLowHpAtk: eb.lowHpAtk || 0, playerMagicAmp: eb.magicAmp || 0,
      playerManaCostDown: eb.manaCostDown || 0, manaRegen: eb.manaRegen || 0
    };
  }
  function gearLockWhy() { return towerBattle ? '战斗进行中' : (exploreView ? '探索进行中' : ''); }
  function gearBlock() { toast(gearLockWhy() + ' · 无法更换'); return true; }

  /* 4 回合内击破所需的最低便量（玩家攻击 = 10 + bag/500） */
  function towerRecBag(fl) {
    return Math.max(0, Math.ceil((fl.hp / 4 - 10) * 500 / 100) * 100);
  }
  function getTowerTicketCost(fIdx) { return 1 + Math.floor(fIdx / 4); }

  function towerEnter(fIdx, opts, fromQueue) {
    towerEndTimerClear();
    var silent = !!(opts && opts.silent);
    if (lv < SYSTEM_LV.tower) return toast('挑战塔 Lv.' + SYSTEM_LV.tower + ' 才开放 · 先升级');
    if (!towerFloorOpen(fIdx)) return toast('先攻克第 ' + (fIdx + 1) + ' 层');
    if (!fromQueue && (busyNow() || actionQueue.length)) {
      if (actionQueue.length >= queueCap()) { toast('排队已满 · 等前面的做完再来'); return false; }
      actionQueue.push({ k: 'tower', fIdx: fIdx, opts: opts || {} });
      persist(); renderCraftPanel(); renderTechPanel(); renderLive();
      toast('已排队 · 挑战第 ' + (fIdx + 1) + ' 层 · 第 ' + queuePos() + ' 位');
      return true;
    }
    if (fIdx < 0 || fIdx >= TOWER_CLIMB.length) return false;
    if (!spiritOn) { toast('先在装备栏装备一只便灵再爬塔'); openMenu('equip'); return false; }
    var cost = getTowerTicketCost(fIdx);
    if (bagCount('towerkey') < cost) return toast('需要 ' + cost + ' 张挑战塔门票');
    takeItem('towerkey', cost);
    var fl = towerFloorRuntime(fIdx);
    var _eb = equipBonus();
    towerBattle = {
      floor: fIdx, floorObj: fl, name: fl.name, elite: !!fl.elite,
      trait: fl.trait, traitLabel: fl.traitLabel, baseHp: fl.hp,
      maxHp: fl.hp, hp: fl.hp, atk: fl.atk, def: fl.def,
      boss: !!fl.boss,
      reward: fl.reward, rr: fl.rr, stars: fl.stars, skill: spiritSkill(curSkin),
      log: ['开战 · ' + fl.name],
      playerHp: playerStat('hp'), playerMaxHp: playerStat('hp'),
      playerAtk: playerStat('atk'), playerDef: playerStat('def'),
      playerCrit: playerStat('crit'), playerSpd: playerStat('spd'),
      playerMagic: playerStat('magic'), playerMp: playerStat('mana'), playerMaxMp: playerStat('mana'),
      playerMpRegen: Math.round(playerStat('mana') * (0.10 + (_eb.manaRegen || 0))),
      playerDmgReduce: _eb.dmgReduce || 0, playerLifeSteal: _eb.lifeSteal || 0,
      playerLowHpAtk: _eb.lowHpAtk || 0, playerMagicAmp: _eb.magicAmp || 0,
      playerManaCostDown: _eb.manaCostDown || 0, manaRegen: _eb.manaRegen || 0, turn: 0
    };
    procInit(towerBattle, _eb.procs);
    foeTraitInit(towerBattle);
    renderTowerPanel();
    towerTickStart();
    persist();
    updBattleMini();
    if (!silent) toast('挑战开始！');
    return true;
  }

  function towerTickStart() {
    towerTickStop();
    var spd = towerBattle ? numOf(towerBattle.playerSpd) : 0;
    towerTimer = setInterval(battleTick, Math.max(650, TOWER_TICK_MS / (1 + spd / 100)));
  }
  function towerTickStop() {
    if (towerTimer) { clearInterval(towerTimer); towerTimer = null; }
  }

  function groupAlive(b) { return (b.enemies || []).filter(function (e) { return e.hp > 0; }); }
  function groupHp(b) { var v = 0; (b.enemies || []).forEach(function (e) { v += Math.max(0, e.hp); }); return v; }
  function battleRegenMana(b) {
    if (!b) return;
    if (typeof b.playerMaxMp !== 'number') { b.playerMaxMp = playerStat('mana'); b.playerMp = b.playerMaxMp; b.playerMagic = playerStat('magic'); }
    var rg = Math.max(1, Math.round(b.playerMaxMp * (0.10 + (b.manaRegen || 0))));
    b.playerMp = Math.min(b.playerMaxMp, (b.playerMp || 0) + rg);
  }
  /* 转生「克制」：按敌人所在区域给最终伤害加成（乘在减防之后，才算「伤害%」） */
  function rbFoeRegion(b, foe) {
    if (b && typeof b.region === 'string' && regionById(b.region)) return regionIndex(b.region);
    if (foe && typeof foe.mi === 'number' && TOWER_FLOORS[foe.mi]) return TOWER_FLOORS[foe.mi].arena;
    if (b && !b.explore && typeof b.floor === 'number' && TOWER_CLIMB[b.floor]) return TOWER_CLIMB[b.floor].arena;
    return -1;
  }
  function rbBattleSlay(b, foe) { return rbSlayMul(rbFoeRegion(b, foe)); }
  function potionAtkMul(b) { return (b && b.potionAtkTurns > 0) ? Math.max(1, b.potionAtkMult || 1.3) : 1; }
  function potionGuardMul(b) { return (b && b.potionGuardTurns > 0) ? Math.min(1, Math.max(0.2, b.potionGuardMul || 0.6)) : 1; }
  function battleBuffTick(b) {
    if (!b) return;
    if (b.potionAtkTurns > 0) b.potionAtkTurns--;
    if (b.potionGuardTurns > 0) b.potionGuardTurns--;
  }
  function battlePlayerStrike(b, def) {
    procBeforeStrike(b);
    var sk = b.skill || null, crit = !!b.procForceCrit || Math.random() * 100 < numOf(b.playerCrit);
    b.procForceCrit = false;
    var atk = Math.round(b.playerAtk * potionAtkMul(b));
    if (b.playerHp < b.playerMaxHp * 0.5) atk = Math.round(atk * (1 + (b.playerLowHpAtk || 0)));
    var magic = false, cost = 0, pDmg, burst = !!(sk && sk.t === 'burst');
    if (sk && sk.t === 'burst' && sk.magic) {
      cost = Math.max(1, Math.round(80 * (1 - (b.playerManaCostDown || 0))));
      if ((b.playerMp || 0) >= cost) {
        magic = true;
        b.playerMp -= cost;
        pDmg = Math.max(1, Math.max(atk, Math.round(atk * 0.8 + (b.playerMagic || 0) * 1.2)) - def + Math.floor(Math.random() * 3));
      } else {
        burst = false;
        pDmg = Math.max(1, atk - def + Math.floor(Math.random() * 3));
      }
    } else {
      pDmg = Math.max(1, atk - def + Math.floor(Math.random() * 3));
    }
    if (sk && sk.t === 'crit' && Math.random() < sk.v) crit = true;
    if (burst) pDmg = Math.round(pDmg * sk.v);
    if (magic) pDmg = Math.round(pDmg * (1 + (b.playerMagicAmp || 0)));
    if (crit) pDmg *= 2;
    return { dmg: pDmg, crit: crit, magic: magic, cost: cost, burst: burst };
  }
  function battleGroupTick(b) {
    b.turn++;
    foeShieldRefresh(b);
    autoPotionTick(b);
    var alive = groupAlive(b);
    if (!alive.length) { b.hp = 0; battleWin(); return; }
    var e = alive[0];
    var sk = b.skill || null;
    battleRegenMana(b);
    var hit = battlePlayerStrike(b, e.def);
    var pDmg = Math.round(hit.dmg * rbBattleSlay(b, e));
    if (hit.burst) b.log.push('【' + sk.n + '】' + (hit.magic ? '魔法爆发 · 耗蓝 ' + hit.cost + '！' : '爆发！'));
    else if (sk && sk.t === 'burst') b.log.push('【' + sk.n + '】法力不足 · 普攻');
    if (e.skill && e.skill.t === 'guard') pDmg = Math.round(pDmg * 0.8);
    pDmg = foeShieldAbsorb(e, pDmg, b);
    e.hp -= pDmg;
    b.log.push((hit.crit ? '暴击 · ' : '') + '你 → ' + e.name + ' ' + pDmg + '点伤害');
    foeThornsTick(e, pDmg, b);
    if (b.playerHp <= 0 && procLastStand(b)) b.log.push('套装保命 · 站了起来');
    if (b.playerHp <= 0) { battleLose(); return; }
    if (sk && sk.t === 'leech') {
      var heal = Math.round(pDmg * sk.v);
      if (heal > 0) { b.playerHp = Math.min(b.playerMaxHp, b.playerHp + heal); b.log.push('【' + sk.n + '】回复 ' + heal); }
    }
    var steal = Math.round(pDmg * (b.playerLifeSteal || 0));
    if (steal > 0) { b.playerHp = Math.min(b.playerMaxHp, b.playerHp + steal); b.log.push('吸血 · 回复 ' + steal); }
    procAfterStrike(b, e);
    if (e.hp <= 0) b.log.push(e.name + ' 倒下了');
    if (procTurnEnd(b)) { b.hp = groupHp(b); }
    if (!groupAlive(b).length) { b.hp = 0; procLoot(b); battleWin(); return; }
    groupAlive(b).forEach(function (en) { foeRegenTick(en, b); });

    var alive2 = groupAlive(b);
    for (var i = 0; i < alive2.length; i++) {
      var en = alive2[i], es = en.skill || {};
      if (procFrozen(en)) { b.log.push('冻结 · ' + en.name + ' 跳过攻击'); continue; }
      var eAtk = foeEnrageAtk(en, b);
      if (es.t === 'burst' && !en.usedBurst) { eAtk = Math.round(eAtk * 1.6); en.usedBurst = true; }
      var eDef = b.playerDef;
      if (es.t === 'splash') eDef = Math.round(eDef * 0.7);
      var hits = (es.t === 'double' && b.turn % 3 === 0) ? 2 : 1;
      for (var h = 0; h < hits; h++) {
        var eDmg = Math.max(1, eAtk - eDef + Math.floor(Math.random() * 2));
        eDmg = Math.max(1, Math.round(eDmg * (1 - (b.playerDmgReduce || 0)) * potionGuardMul(b)));
        eDmg = procAbsorb(b, eDmg);
        b.playerHp -= eDmg;
        b.log.push(en.name + ' → 你 ' + eDmg + '点伤害');
        procRegen(b);
        if (sk && sk.t === 'thorns' && en.hp > 0) {
          var refl = Math.round(eDmg * sk.v);
          en.hp -= refl;
          b.log.push('【' + sk.n + '】反弹 ' + refl + ' 给 ' + en.name);
        }
        if (es.t === 'leech') {
          var back = Math.round(eDmg * 0.25);
          en.hp = Math.min(en.maxHp, en.hp + back);
          if (back > 0) b.log.push(en.name + ' 汲取 ' + back);
        }
        if (es.t === 'poison' && !b.procs.poisonImmune) b.poison = 3;
        foeDrainTick(en, eDmg, b);
        if (en.foePoison && !b.procs.poisonImmune) foePoisonTick(en, b);
        if (b.playerHp <= 0 && procLastStand(b)) b.log.push('套装保命 · 站了起来');
        if (b.playerHp <= 0) { battleLose(); return; }
      }
    }
    if (b.poison > 0) {
      var poison = Math.max(1, Math.round(b.playerMaxHp * 0.02));
      b.playerHp -= poison; b.poison--;
      b.log.push('中毒 → 你 ' + poison + '点伤害');
      if (b.playerHp <= 0 && procLastStand(b)) b.log.push('套装保命 · 站了起来');
      if (b.playerHp <= 0) { battleLose(); return; }
    }
    battleBuffTick(b);
    b.hp = groupHp(b);
    if (!battlePeek) renderTowerPanel();
    updBattleMini();
    if (b.turn % 5 === 0) persist();
  }
  function battleTick() {
    if (!towerBattle || towerBattle.ended) return;
    var b = towerBattle;
    if (b.enemies) return battleGroupTick(b);
    b.turn++;
    foeShieldRefresh(b);
    autoPotionTick(b);
    var sk = b.skill || null;
    // Player attacks
    battleRegenMana(b);
    var hit = battlePlayerStrike(b, b.def);
    var pDmg = Math.round(hit.dmg * rbBattleSlay(b, null));
    if (hit.burst) b.log.push('【' + sk.n + '】' + (hit.magic ? '魔法爆发 · 耗蓝 ' + hit.cost + '！' : '爆发！'));
    else if (sk && sk.t === 'burst') b.log.push('【' + sk.n + '】法力不足 · 普攻');
    pDmg = foeShieldAbsorb(b, pDmg, b);
    b.hp -= pDmg;
    b.log.push((hit.crit ? '暴击 · ' : '') + '你 → ' + b.name + ' ' + pDmg + '点伤害');
    foeThornsTick(b, pDmg, b);
    if (b.playerHp <= 0 && procLastStand(b)) b.log.push('套装保命 · 站了起来');
    if (b.playerHp <= 0) { battleLose(); return; }
    if (sk && sk.t === 'leech') {
      var heal = Math.round(pDmg * sk.v);
      if (heal > 0) {
        b.playerHp = Math.min(b.playerMaxHp, b.playerHp + heal);
        b.log.push('【' + sk.n + '】回复 ' + heal);
      }
    }
    var steal = Math.round(pDmg * (b.playerLifeSteal || 0));
    if (steal > 0) {
      b.playerHp = Math.min(b.playerMaxHp, b.playerHp + steal);
      b.log.push('吸血 · 回复 ' + steal);
    }
    procAfterStrike(b, b);
    if (procTurnEnd(b)) { /* 灼烧/龙息已在 procTurnEnd 内改 b.hp */ }
    if (b.hp <= 0) { procLoot(b); battleWin(); return; }
    foeRegenTick(b, b);
    // Enemy attacks
    if (procFrozen(b)) { b.log.push('冻结 · ' + b.name + ' 跳过攻击'); }
    else {
    var eAtk = foeEnrageAtk(b, b);
    if (sk && sk.t === 'atkdn') eAtk = Math.max(1, Math.round(eAtk * (1 - sk.v)));
    var eDmg = Math.max(1, eAtk - b.playerDef + Math.floor(Math.random()*2));
    eDmg = Math.max(1, Math.round(eDmg * (1 - (b.playerDmgReduce || 0)) * potionGuardMul(b)));
    eDmg = procAbsorb(b, eDmg);
    b.playerHp -= eDmg;
    b.log.push(b.name + ' → 你 ' + eDmg + '点伤害');
    procRegen(b);
    foeDrainTick(b, eDmg, b);
    if (b.foePoison && !b.procs.poisonImmune) foePoisonTick(b, b);
    if (sk && sk.t === 'thorns' && b.hp > 0) {
      var refl = Math.round(eDmg * sk.v);
      b.hp -= refl;
      b.log.push('【' + sk.n + '】反弹 ' + refl + ' 给 ' + b.name);
      if (b.hp <= 0) { procLoot(b); battleWin(); return; }
    }
    }
    if (b.playerHp <= 0 && procLastStand(b)) b.log.push('套装保命 · 站了起来');
    if (b.playerHp <= 0) { battleLose(); return; }
    battleBuffTick(b);
    if (!battlePeek) renderTowerPanel();
    updBattleMini();
    if (b.turn % 5 === 0) persist();
  }

  /* 消耗品产出通道：机制怪首通掉「克制型」药水、分段守卫掉料理。
     与自动用药预设配套，让「打塔 → 补消耗 → 打更高层」形成闭环，而非只靠炼金硬产。 */
  var TRAIT_DROP = {
    bulwark:'potion_crit', aegis:'potion_atk', assassin:'potion_guard', regen:'potion_swift',
    thorns:'potion_heal', drain:'potion_thorns', enrage:'potion_guard', poison:'potion_antidote',
    guard:'potion_magic', boss:'potion_magic', crown:'potion_luck'
  };
  function battleConsumableDrop(b, firstClear) {
    var fi = typeof b.floor === 'number' ? b.floor : 0, got = [];
    var tid = TRAIT_DROP[b.trait];
    if (tid && bagDef(tid)) {
      if (firstClear || b.explore) got.push(tid);       /* 首通必给，教会玩家「这层该带什么」 */
      else if (Math.random() < 0.25) got.push(tid);    /* 重复刷只小概率，防药水通胀 */
    }
    if (firstClear && fi % 10 === 9) {
      got.push(fi >= 60 ? 'dish_crown' : (fi >= 30 ? 'dish_ember' : 'dish_noodle'));
    }
    got.forEach(function (id) { addItem(id, 1); });
    return got;
  }
  function battleWin() {
    towerTickStop();
    lifeBattle = clampInt(lifeBattle + 1, 0, RES_MAX);
    var b = towerBattle;
    var fi = b.floor;
    var firstClear = !b.explore && typeof fi === 'number' && fi >= 0 && !towerCleared[fi];
    if (!b.explore && typeof fi === 'number' && fi >= 0) {
      towerCleared[fi] = true;
      if (fi + 1 > towerBest) towerBest = fi + 1;
    }
    towerStars += (b.stars || 0);
    Object.keys(b.reward.items).forEach(function (ki) {
      var r = b.reward.items[ki];
      addItem(r.id, r.n);
    });
    addRaw(b.rr);
    var consumDrops = battleConsumableDrop(b, firstClear);
    /* 挑战塔掉落装备：按当前层开放档位，优先给比当前穿戴更强的未拥有装备（见 equipDropPick） */
    var eqDrop = equipDropPick(fi);
    if (eqDrop) grantEquip(eqDrop, 1, '挑战塔');
    persist(); renderBagPanel();
    b.ended = 'win';
    b.log.push('胜利！获得 ' + fmt(b.rr) + ' 可用便便 与 ' +
               b.reward.items.map(function(x){var it=bagItemDef(x.id); return x.n+'x'+(it?it.name:x.id)}).join(', ') );
    if (consumDrops.length) {
      b.log.push('战利品 · ' + consumDrops.map(function (id) { var d = bagDef(id); return d ? d.name : id; }).join('、'));
    }
    renderTowerPanel();
    toast('打赢了！+' + fmt(b.rr) + ' 便便');
    if (b.explore) {
      lifeExploreKills = clampInt(lifeExploreKills + Math.max(1, numOf(b.killCount)), 0, RES_MAX);
      if (b.region) exploreData.kills[b.region] = regionKills(b.region) + (b.killCount || 1);
      if (Math.random() < 0.12) { addItem('towerkey', 1); exploreLogPush('捡到 挑战塔门票 ×1'); }
      banner('击退 ' + b.name);
      if (b.isBoss && b.region) {
        exploreBossWin(b.region, !!b.repeatBoss);
      }
      setTimeout(function () {
        if (towerBattle !== b) return;
        towerBattle = null; battlePeek = false; persist(); updBattleMini();
        renderTowerPanel();
        if (researchPending) { exploreView = null; exploreTimerStop(); startNextResearch(); return; }
        if (exploreView) exploreTimerStart();
      }, 1700);
      return;
    }
    var isTop = (fi + 1 >= TOWER_CLIMB.length);
    banner(isTop ? '登顶！' : '攻克第 ' + (fi+1) + ' 层！');
    sfxFlush(Math.min(4, Math.floor(fi / 2)));
    updBattleMini();
    if (researchPending) { towerBattle = null; towerEndTimerClear(); persist(); renderTowerPanel(); startNextResearch(); return; }
    towerEndTimerSet(isTop ? -1 : fi + 1);
  }

  function towerEndTimerClear() {
    if (towerEndTimer) { clearTimeout(towerEndTimer); towerEndTimer = null; }
  }
  function towerEndTimerSet(contIdx) {
    towerEndTimerClear();
    towerEndTimer = setTimeout(function () {
      towerEndTimer = null;
      var fi = (typeof contIdx === 'number') ? contIdx : -1;
      if (fi >= 0 && towerAutoChain && fi < TOWER_CLIMB.length && bagCount('towerkey') >= getTowerTicketCost(fi)) {
        towerBattle = null;
        towerEnter(fi, { silent: true });      /* 安静连战：不抢面板 */
        return;
      }
      if (fi >= 0 && towerAutoChain) toast('挑战塔门票不够 · 连战暂停');
      towerBattle = null;
      persist();
      updBattleMini();
      renderTowerPanel();
    }, 2000);
  }

  /* 离开战斗面板时的悬浮战况：只显示双方血条，点一下回到战斗 */
  function updBattleMini() {
    if ($('battleMini')) $('battleMini').classList.remove('show');
    renderLive();
  }

  function battleLose() {
    towerTickStop();
    var b = towerBattle;
    b.ended = 'lose';
    b.log.push('你被打败了…');
    renderTowerPanel();
    persist();
    toast('挑战失败，再接再厉');
    updBattleMini();
    if (b.explore) {
      towerEndTimerClear();
      setTimeout(function () {
        if (towerBattle !== b) return;
        towerBattle = null; battlePeek = false; persist(); updBattleMini();
        renderTowerPanel();
        if (researchPending) { exploreView = null; exploreTimerStop(); startNextResearch(); return; }
        if (exploreView) exploreTimerStart();
      }, 1700);
      return;
    }
    towerEndTimerSet(-1);
  }

  function closeTowerBattle(forced) {
    towerEndTimerClear();
    if (towerRafId) { cancelAnimationFrame(towerRafId); towerRafId = null; }
    towerTickStop();
    towerBattle = null;
    if (researchPending) { exploreView = null; exploreTimerStop(); startNextResearch(); }
    persist();
    openMenu(curPanel || 'tech');
  }
  /* 快捷消耗：装备栏 2 药水 + 2 料理；药水在战斗面板直接出按钮 */
  var QUICK_DEFS = [
    { key: 'potion1', label: '药水 1', kind: 'potion' },
    { key: 'potion2', label: '药水 2', kind: 'potion' },
    { key: 'food1', label: '料理 1', kind: 'food' },
    { key: 'food2', label: '料理 2', kind: 'food' }
  ];
  function consumableKind(d) { return d && d.food ? 'food' : (d && d.potion ? 'potion' : ''); }
  function quickDef(key) {
    for (var i = 0; i < QUICK_DEFS.length; i++) if (QUICK_DEFS[i].key === key) return QUICK_DEFS[i];
    return null;
  }
  function quickItem(key) {
    var id = consumables[key];
    if (!id) return null;
    var d = bagDef(id);
    return (d && bagCount(id) > 0) ? d : null;
  }
  function quickBarHtml() {
    var cells = QUICK_DEFS.map(function (q) {
      var d = quickItem(q.key), n = d ? bagCount(d.id) : 0;
      var icon = d ? d.icon : (q.kind === 'potion' ? ICONS.flask : ICONS.recipe);
      var canUse = d && q.kind === 'food' && n > 0;
      return '<div class="quick-cell">' +
        '<button type="button" class="quick-tile' + (d ? ' on' : ' empty') + '" data-quick-slot="' + q.key + '">' +
          '<span class="quick-tag">' + q.label + '</span>' +
          '<span class="quick-ico">' + icon + '</span>' +
          '<span class="quick-name">' + (d ? d.name : (q.kind === 'potion' ? '空药水槽' : '空料理槽')) + '</span>' +
          '<span class="quick-count">' + (d ? '×' + fmt(n) : '点击放入') + '</span>' +
        '</button>' +
        (canUse ? '<button type="button" class="quick-use" data-quick-use="' + q.key + '">使用</button>' : '') +
      '</div>';
    }).join('');
    return '<div class="quickbar"><div class="quick-head"><b>快捷消耗</b>' +
      '<span>药水战斗中点按钮 · 料理点「使用」生效</span></div>' +
      '<div class="quick-grid">' + cells + '</div>' +
      autoPotionHtml() +
      (quickPickSlot ? quickPickHtml() : '') + '</div>';
  }
  /* 自动用药预设默认收起：装备面板信息密度高，回血线+3开关常驻会挤掉装备格。
     收起时只留一行状态摘要 + 常驻开关，玩家不用展开也能看出当前配置。
     展开态只在本次会话记住，不写存档、不增字段。 */
  var autoPotionOpen = false;
  function autoPotionBrief(p) {
    var on = [];
    if (p.cleanse) on.push('净化');
    if (p.mana) on.push('补蓝');
    if (p.buff) on.push('增益');
    return (p.on ? '已开启' : '已关闭') + ' · 回血' + Math.round(p.hpAt * 100) + '%' +
      (on.length ? ' · ' + on.join('/') : ' · 无附加');
  }
  function autoPotionHtml() {
    var p = autoPotion;
    var hpBtns = [0.35, 0.55, 0.75].map(function (v) {
      return '<button type="button" class="arx-chip' + (Math.abs(p.hpAt - v) < 0.01 ? ' on' : '') +
        '" data-auto-hp="' + v + '">' + Math.round(v * 100) + '%</button>';
    }).join('');
    var flags = [['cleanse', '净化中毒'], ['mana', '自动补蓝'], ['buff', '开场增益']].map(function (f) {
      return '<button type="button" class="arx-chip' + (p[f[0]] ? ' on' : '') +
        '" data-auto-flag="' + f[0] + '">' + (p[f[0]] ? '✓ ' : '') + f[1] + '</button>';
    }).join('');
    var detail = autoPotionOpen ? (
      '<div class="arx-row"><em>回血线</em>' + hpBtns + '<small>HP 低于该比例自动喝药</small></div>' +
      '<div class="arx-row">' + flags + '</div>'
    ) : '';
    return '<div class="arx' + (p.on ? ' on' : '') + '">' +
      '<div class="arx-head">' +
        '<button type="button" class="arx-fold" data-auto-fold="1"><b>自动用药预设</b><i>' + (autoPotionOpen ? '收起 ▴' : '展开 ▾') + '</i></button>' +
        '<button type="button" class="arx-toggle' + (p.on ? ' on' : '') + '" data-auto-toggle="1">' + (p.on ? '已开启' : '已关闭') + '</button>' +
        (autoPotionOpen ? '' : '<span class="arx-brief">' + autoPotionBrief(p) + '</span>') +
      '</div>' + detail +
    '</div>';
  }
  function quickPickHtml() {
    var q = quickDef(quickPickSlot);
    if (!q) return '';
    var list = BAG_ITEMS.filter(function (d) { return consumableKind(d) === q.kind && bagCount(d.id) > 0; });
    var cards = list.length ? list.map(function (d) {
      return '<button type="button" class="quick-pick-item" data-quick-pick="' + d.id + '">' +
        '<span class="qpi-ico">' + d.icon + '</span><span class="qpi-main"><b>' + d.name + '</b><small>×' + fmt(bagCount(d.id)) + ' · ' + d.tip + '</small></span></button>';
    }).join('') : '<div class="quick-empty">背包里还没有可放的' + (q.kind === 'potion' ? '药水' : '料理') + '</div>';
    return '<div class="quick-pick"><div class="quick-pick-head"><b>放入' + q.label + '</b>' +
      '<button type="button" class="quick-pick-x" data-quick-close="1">×</button></div>' +
      cards + '<div class="quick-pick-foot"><button type="button" class="ghost sm" data-quick-clear="1">清空这个槽</button></div></div>';
  }
  function battlePotionBar(b) {
    var out = [];
    ['potion1', 'potion2'].forEach(function (k) {
      var id = consumables[k];
      if (!id) return;
      var d = bagDef(id), n = d ? bagCount(id) : 0;
      out.push('<button type="button" class="bpot-btn' + (n ? '' : ' off') + '" data-bpotion="' + k + '"' + (n && b && !b.ended ? '' : ' disabled') + '>' +
        (d ? d.icon : '') + '<span>' + (d ? d.name : '药水') + '</span><em>×' + fmt(n) + '</em></button>');
    });
    return out.length ? '<div class="bpot-bar"><span class="bpot-label">快捷药水</span>' + out.join('') + '</div>' : '';
  }
  function bindBattlePotions() {
    Array.prototype.forEach.call(document.querySelectorAll('#towerBody [data-bpotion]'), function (el) {
      el.onclick = function () { useBattlePotion(el.getAttribute('data-bpotion')); };
    });
  }
  function useBattlePotion(key) {
    var id = consumables[key];
    if (!id) return toast('这个快捷槽还是空的');
    if (!towerBattle || towerBattle.ended) return toast('现在不在战斗里');
    usePotionItem(id);
  }
  /* 战斗中面板渲染：敌人血条 / 我方血条 / 最近几条战斗日志 */
  function renderGroupBattle(t) {
    var box = $('towerBody'); if (!box) return;
    var fl = t.floorObj || towerFloorAt(t.floor);
    var arena = ARENAS[fl.arena] || ARENAS[0];
    var alive = groupAlive(t), totalHp = groupHp(t);
    var pPct = Math.max(0, Math.min(100, t.playerHp / t.playerMaxHp * 100));
    var mpPct = Math.max(0, Math.min(100, (t.playerMp || 0) / Math.max(1, t.playerMaxMp || 1) * 100));
    var bar = function (pct, color) {
      return '<div class="g-bar"><i style="width:' + pct.toFixed(1) + '%;background:' + color + '"></i></div>';
    };
    var rows = t.enemies.map(function (e) {
      var pct = Math.max(0, Math.min(100, e.hp / e.maxHp * 100));
      return '<div class="g-enemy' + (e.hp <= 0 ? ' dead' : '') + '">' +
        '<div class="g-head"><b>' + esc(e.name) + '</b>' +
          (e.tag ? '<span class="g-tag ' + (e.tag === 'BOSS' ? 'boss' : '') + '">' + e.tag + '</span>' : '') +
          '<span class="g-hp">HP ' + Math.max(0, Math.round(e.hp)) + ' / ' + e.maxHp + '</span></div>' +
        bar(pct, e.tag === 'BOSS' ? 'linear-gradient(90deg,#D9542A,#8B1F1F)' : 'linear-gradient(90deg,#F0A64B,#D9542A)') +
        '<div class="g-meta">攻 ' + e.atk + ' · 防 ' + e.def + ' · 技能「' + ((e.skill && e.skill.n) || '无') + '」' +
          (e.foeShield > 0 ? ' · 护盾 ' + e.foeShield : '') + '</div>' +
        foeTraitBadge(e.trait) +
      '</div>';
    }).join('');
    var logs = t.log.slice(-6).map(function (x) { return '<div class="set-sub" style="margin:2px 0">' + esc(x) + '</div>'; }).join('');
    box.innerHTML =
      '<div class="mb-stage" style="--abg:' + arena.bg + '">' +
        '<div class="mb-art">' + monsterArt(fl.art, fl.tint) + '</div>' +
        '<div class="mb-arena">' + esc(t.arenaName || arena.name) + '</div>' +
      '</div>' +
      '<div class="set-row" style="display:block;border-color:#E3CBA6">' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b>' + esc(t.name) + '</b>' +
          '<span class="b-tag" style="font-size:10px">群怪</span>' +
          '<span class="set-sub" style="margin-left:auto">回合 ' + t.turn + '</span></div>' +
        '<span class="set-sub">总 HP ' + Math.max(0, Math.round(totalHp)) + ' / ' + t.maxHp + ' · 敌人 ' + alive.length + ' / ' + t.enemies.length + '</span>' +
      '</div>' +
      '<div class="g-list">' + rows + '</div>' +
      '<div class="set-row" style="display:block;border-color:#E3CBA6">' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b>你的便灵</b>' +
          '<span class="set-sub" style="margin-left:auto">' + skinById(curSkin).name + ' · Lv.' + spiritLv(curSkin) + '</span></div>' +
        bar(pPct, 'linear-gradient(90deg,#8FD08A,#2E9B55)') +
        bar(mpPct, 'linear-gradient(90deg,#8CC8FF,#3D7EE8)') +
        '<span class="set-sub">HP ' + Math.max(0, Math.round(t.playerHp)) + ' / ' + t.playerMaxHp +
          ' · 法力 ' + Math.max(0, Math.round(t.playerMp || 0)) + ' / ' + (t.playerMaxMp || 0) +
          ' · 法强 ' + (t.playerMagic || 0) +
          (t.poison ? ' · 中毒 ' + t.poison : '') +
          (t.potionAtkTurns ? ' · 狂暴 ' + t.potionAtkTurns + '回合' : '') +
          (t.potionGuardTurns ? ' · 铁壁 ' + t.potionGuardTurns + '回合' : '') + '</span>' +
      '</div>' +
      '<div class="cap-note" style="max-height:132px;overflow:auto">' + logs + '</div>' +
      '<div class="mb-skill">' + skillBadge(t.skill || spiritSkill(curSkin), 'sm') + '<span>战斗技能 · 「' + (t.skill || spiritSkill(curSkin)).n + '」</span></div>' +
      battlePotionBar(t) +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
        (t.ended
          ? '<button class="sm" id="tpBack" style="flex:1">返回战场</button>'
          : '<button class="ghost sm" id="tpRetreat" style="flex:1">撤退</button>' +
            '<button class="ghost sm" id="tpPeek" style="flex:1">查看地图</button>') +
      '</div>';
    bindBattlePotions();
    var rb = document.getElementById('tpRetreat');
    if (rb) rb.onclick = function () { towerEndTimerClear(); towerTickStop(); towerBattle = null; persist(); pumpActions(); toast('已撤退'); renderTowerPanel(); if (exploreView) exploreTimerStart(); };
    var pk = document.getElementById('tpPeek');
    if (pk) pk.onclick = function () { battlePeek = true; regionViewId = exploreFightFrom || exploreView; regionTab = 'over'; renderTowerPanel(); };
    var bk = document.getElementById('tpBack');
    if (bk) bk.onclick = function () { towerEndTimerClear(); towerTickStop(); towerBattle = null; persist(); pumpActions(); renderTowerPanel(); };
  }
  function renderTowerBattle() {
    var box = $('towerBody'); if (!box) return;
    var t = towerBattle, fl = t.floorObj || towerFloorAt(t.floor);
    if (t.enemies) return renderGroupBattle(t);
    var ePct = Math.max(0, Math.min(100, t.hp / t.maxHp * 100));
    var pPct = Math.max(0, Math.min(100, t.playerHp / t.playerMaxHp * 100));
    var mpPct = Math.max(0, Math.min(100, (t.playerMp || 0) / Math.max(1, t.playerMaxMp || 1) * 100));
    var bar = function (pct, color) {
      return '<div style="height:9px;border-radius:5px;background:#F1E3C8;overflow:hidden;margin:5px 0 6px">' +
        '<i style="display:block;height:100%;width:' + pct.toFixed(1) + '%;border-radius:5px;' +
        'background:' + color + ';transition:width .35s"></i></div>';
    };
    var logs = t.log.slice(-6).map(function (x) { return '<div class="set-sub" style="margin:2px 0">' + esc(x) + '</div>'; }).join('');
    var arena = ARENAS[fl.arena] || ARENAS[0];
    box.innerHTML =
      '<div class="mb-stage" style="--abg:' + arena.bg + '">' +
        '<div class="mb-art">' + monsterArt(fl.art, fl.tint) + '</div>' +
        '<div class="mb-arena">' + arena.name + '</div>' +
      '</div>' +
      '<div class="set-row" style="display:block;border-color:#E3CBA6">' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b>' + esc(t.name) + '</b>' +
          (t.boss ? '<span class="b-tag" style="font-size:10px">守卫</span>' : (t.elite ? '<span class="b-tag" style="font-size:10px">精英</span>' : '')) +
          '<span class="set-sub" style="margin-left:auto">回合 ' + t.turn + '</span></div>' +
        foeTraitBadge(t.trait) + bar(ePct, 'linear-gradient(90deg,#F0A64B,#D9542A)') +
        '<span class="set-sub">HP ' + Math.max(0, Math.round(t.hp)) + ' / ' + t.maxHp +
          ' · ATK ' + t.atk + ' · DEF ' + t.def +
          (t.foeShield > 0 ? ' · 护盾 ' + t.foeShield : '') +
          (t.ended ? '' : ' · 再 ' + Math.max(1, Math.ceil(t.hp / Math.max(1, t.playerAtk - t.def))) + ' 回合可击破') + '</span>' +
      '</div>' +
      '<div class="set-row" style="display:block;border-color:#E3CBA6">' +
        '<div style="display:flex;align-items:baseline;gap:6px"><b>你的便灵</b>' +
          '<span class="set-sub" style="margin-left:auto">' + skinById(curSkin).name + ' · Lv.' + spiritLv(curSkin) + '</span></div>' +
        bar(pPct, 'linear-gradient(90deg,#8FD08A,#2E9B55)') +
        bar(mpPct, 'linear-gradient(90deg,#8CC8FF,#3D7EE8)') +
        '<span class="set-sub">HP ' + Math.max(0, Math.round(t.playerHp)) + ' / ' + t.playerMaxHp +
          ' · 法力 ' + Math.max(0, Math.round(t.playerMp || 0)) + ' / ' + (t.playerMaxMp || 0) +
          ' · 法强 ' + (t.playerMagic || 0) +
          (t.ended ? '' : ' · 还能挨 ' + Math.max(0, Math.ceil(t.playerHp / Math.max(1, t.atk))) + ' 下') +
          (t.potionAtkTurns ? ' · 狂暴 ' + t.potionAtkTurns + '回合' : '') +
          (t.potionGuardTurns ? ' · 铁壁 ' + t.potionGuardTurns + '回合' : '') + '</span>' +
      '</div>' +
      '<div class="cap-note" style="max-height:132px;overflow:auto">' + logs + '</div>' +
      '<div class="mb-skill">' + skillBadge(t.skill || spiritSkill(curSkin), 'sm') + '<span>战斗技能 · 「' + (t.skill || spiritSkill(curSkin)).n + '」</span></div>' +
      battlePotionBar(t) +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
        (t.ended
          ? '<button class="sm" id="tpBack" style="flex:1">' + (t.explore ? '返回战场' : '返回塔楼') + '</button>'
          : '<button class="ghost sm" id="tpRetreat" style="flex:1">撤退</button>' +
            (t.explore ? '<button class="ghost sm" id="tpPeek" style="flex:1">查看地图</button>' : '')) +
      '</div>';
    bindBattlePotions();
    var rb = document.getElementById('tpRetreat');
    if (rb) rb.onclick = function () { towerEndTimerClear(); towerTickStop(); towerBattle = null; persist(); pumpActions(); toast('已撤退'); renderTowerPanel(); if (exploreView) exploreTimerStart(); };
    var pk = document.getElementById('tpPeek');
    if (pk) pk.onclick = function () {
      battlePeek = true; regionViewId = exploreFightFrom || exploreView; regionTab = 'over';
      renderTowerPanel();
    };
    var bk = document.getElementById('tpBack');
    if (bk) bk.onclick = function () { towerEndTimerClear(); towerTickStop(); towerBattle = null; persist(); pumpActions(); renderTowerPanel(); };
  }

  /* 塔：一层一层往上，上一层过了才开下一层 */
  function towerFloorOpen(i) {
    if (lv < SYSTEM_LV.tower) return false;
    if (i < 0 || i >= TOWER_CLIMB.length) return false;
    return i === 0 || !!towerCleared[i - 1];
  }
  function towerClearedCount() { return TOWER_CLIMB.filter(function (_, i) { return towerCleared[i]; }).length; }
  function towerNextFloor() {
    for (var i = 0; i < TOWER_CLIMB.length; i++) if (!towerCleared[i]) return i;
    return TOWER_CLIMB.length;
  }
  function arenaUnlocked(a) {
    if (a <= 0) return true;
    for (var i = 0; i < TOWER_CLIMB.length; i++) {
      if (TOWER_CLIMB[i].arena === a - 1 && towerCleared[i]) return true;
    }
    return false;
  }
  function arenaCleared(a) {
    var n = 0, c = 0;
    for (var i = 0; i < TOWER_CLIMB.length; i++) if (TOWER_CLIMB[i].arena === a) { n++; if (towerCleared[i]) c++; }
    return { n: n, c: c };
  }
  var towerViewOpen = false;   /* 正在看挑战塔楼层表 */
  var regionViewId = '';       /* 正在查看的地图详情（不等于正在探索） */
  var regionTab = 'over';
  var battlePeek = false;      /* 战斗中点「查看地图」时不渲染战斗 */
  var forgeOpen = false;

  function renderTowerPanel() {
    var b = $('towerBody');
    if (!b) return;
    if (towerBattle && !battlePeek) return renderTowerBattle();
    var panelEl = $('panel-tower');
    if (!panelEl || panelEl.classList.contains('hidden') || !panelEl.offsetParent) {
      if (exploreView && !$('battleMini')) { _mkExploreMini(); renderExploreMini(); return; }
    }
    if (towerViewOpen) return renderTowerFloors();
    if (!regionViewId) return renderRegionList();
    return renderRegionView();
  }

  /* ---- 挑战塔：楼层表，一层一层往上 ---- */
  function towerNpcGift() {
    if (towerNpc.gift) return;
    towerNpc.gift = 1;
    addItem('towerkey', 5);
    persist(); renderTowerFloors(); renderCraftPanel();
    toast('守塔人给了 5 张挑战塔门票');
  }
  function towerNpcClaim() {
    var q = TOWER_NPC_QUESTS[towerNpc.stage];
    if (!q) return;
    if (towerClearedCount() < q.need) return toast('还没打到第 ' + q.need + ' 层');
    towerNpc.stage++;
    towerNpc.claimed[q.need] = true;
    if (q.tickets) addItem('towerkey', q.tickets);
    if (q.recipe) {
      recipeFlags.towerkey1 = true;
      refreshRail();
      toast('学会配方 · 挑战塔门票');
    } else {
      toast('守塔人奖励：挑战塔门票 ×' + q.tickets);
    }
    persist(); renderTowerFloors(); renderCraftPanel();
  }
  function towerNpcHtml() {
    var cleared = towerClearedCount();
    var q = TOWER_NPC_QUESTS[towerNpc.stage];
    var body = '';
    if (!towerNpc.gift) {
      body = '<div class="tw-npc-line">新来的？门票不好找，先拿 5 张，省着用。</div>' +
        '<button type="button" class="sm tw-npc-btn" data-tower-gift="1">领 5 张门票</button>';
    } else if (!q) {
      body = '<div class="tw-npc-line">你已经拿到我的配方了。剩下的路，自己印票去走。</div>' +
        '<span class="tw-npc-done">配方已解锁</span>';
    } else {
      var ready = cleared >= q.need;
      body = '<div class="tw-npc-line"><b>' + (towerNpc.stage + 1) + '/3 · ' + q.title + '</b>' +
        '<span>' + q.desc + '</span></div>' +
        '<div class="tw-npc-prog"><i style="width:' + Math.min(100, cleared / q.need * 100) + '%"></i></div>' +
        '<div class="tw-npc-foot"><small>进度 ' + Math.min(cleared, q.need) + ' / ' + q.need + ' 层 · 奖励 ' +
          (q.recipe ? '门票配方 + ' : '') + q.tickets + ' 张</small>' +
          (ready ? '<button type="button" class="sm tw-npc-btn" data-tower-claim="1">领取</button>'
                 : '<span class="tw-npc-wait">继续爬塔</span>') + '</div>';
    }
    return '<div class="tw-npc">' +
      '<img class="tw-npc-ava" src="assets/art/npc_tower.webp" alt="守塔人">' +
      '<div class="tw-npc-main"><div class="tw-npc-name">守塔人 · 老壳</div>' + body + '</div></div>';
  }

  function renderTowerFloors() {
    var b = $('towerBody'); if (!b) return;
    var done = towerClearedCount(), total = TOWER_CLIMB.length, nextF = towerNextFloor();
    var tickets = bagCount('towerkey');
    var page = Math.max(0, Math.min(TOWER_ZONES.length - 1, towerZonePage || 0));
    var zone = TOWER_ZONES[page];
    var start = page * 10, end = Math.min(start + 10, total);
    var headBg = 'linear-gradient(180deg, rgba(10,8,6,.82), rgba(10,8,6,.28)), url(assets/art/' + (zone.art || 'rg_tower') + '.webp)';
    var html = '<button type="button" class="equip-back" data-tback="1">‹ 返回地图</button>';
    html += '<div class="tw-head tw-zone-head" style="background-image:' + headBg + ';--zone-tone:' + zone.tone + '">' +
      '<div class="tw-head-txt"><b>' + zone.name + '</b><span>第 ' + (start + 1) + '–' + end + ' 层 · 共 ' + total + ' 层 · 单机挑战</span></div>' +
      '<div class="tw-head-stat"><b>' + done + '</b><i>/ ' + total + '</i></div>' +
      '</div>';
    html += '<div class="tw-bar"><i style="width:' + (total ? (done / total * 100).toFixed(1) : 0) + '%"></i></div>';
    html += '<div class="tw-zone-tabs">' + TOWER_ZONES.map(function (z, zi) {
      var zStart = zi * 10;
      var locked = zStart > nextF;
      return '<button type="button" class="tw-zone-tab' + (zi === page ? ' on' : '') + (locked ? ' lock' : '') +
        '" data-tzone="' + zi + '">' + z.short + '<i>' + (zStart + 1) + '–' + (zStart + 10) + '</i></button>';
    }).join('') + '</div>';
    html += '<div class="tw-zone-desc">' + zone.desc + '</div>';
    if (page === 0) html += towerNpcHtml();
    html += '<div class="tw-tip">门票 ' + tickets + ' 张 · 第 ' + (nextF < total ? nextF + 1 : total) + ' 层需 ' +
      getTowerTicketCost(nextF < total ? nextF : total - 1) + ' 张 · 挑战塔只能单人挑战</div>';
    html += '<div class="tw-list">';
    TOWER_CLIMB.slice(start, end).forEach(function (fl0, k) {
      var i = start + k;
      var fl = towerFloorRuntime(i) || fl0;
      var cleared = !!towerCleared[i];
      var open = towerFloorOpen(i);
      var cost = getTowerTicketCost(i);
      var cls = 'tw-row' + (cleared ? ' done' : '') + (open ? '' : ' lock') + (fl.boss ? ' boss' : '');
      html += '<div class="' + cls + '" data-tf="' + i + '">' +
        '<span class="tw-n">' + (i + 1) + '</span>' +
        '<div class="tw-art">' + monsterArt(fl.art, fl.tint) + '</div>' +
        '<div class="tw-info">' +
          '<div class="tw-name"><b>' + fl.name + '</b>' +
            (fl.boss ? '<i class="tw-tag guard">守卫</i>' : '<i class="tw-tag">精英</i>') + '</div>' +
          '<div class="tw-num">HP ' + fmt(fl.hp) + ' · 攻 ' + fmt(fl.atk) + ' · 防 ' + fmt(fl.def) + '</div>' +
          foeTraitBadge(fl.trait) +
          '<div class="tw-drop">掉落 ' + fl.reward.items.map(function (x) { return itemName(x.id) + '×' + x.n; }).join('、') + '</div>' +
        '</div>' +
        '<div class="tw-act">' +
          (cleared ? '<span class="tw-state">已攻克</span><span class="tw-go">再战</span>'
            : open ? '<span class="tw-cost">' + cost + ' 张</span><span class="tw-go">挑战</span>'
              : '<span class="tw-state lock">未开放</span>') +
        '</div></div>';
    });
    html += '</div>';
    b.innerHTML = html;
    var ng = b.querySelector('[data-tower-gift]');
    if (ng) ng.onclick = towerNpcGift;
    var nc = b.querySelector('[data-tower-claim]');
    if (nc) nc.onclick = towerNpcClaim;
    var bk = b.querySelector('[data-tback]');
    if (bk) bk.onclick = function () { towerViewOpen = false; renderTowerPanel(); };
    Array.prototype.forEach.call(b.querySelectorAll('[data-tzone]'), function (el) {
      el.onclick = function () {
        var zi = +el.getAttribute('data-tzone');
        if (zi * 10 > towerNextFloor()) return toast('先通关前一段，才能查看后面的层');
        towerZonePage = zi;
        renderTowerFloors();
      };
    });
    Array.prototype.forEach.call(b.querySelectorAll('[data-tf]'), function (el) {
      el.onclick = function () {
        if (towerBattle) return toast('正在战斗中');
        var i = +el.getAttribute('data-tf');
        if (lv < SYSTEM_LV.tower) return toast('挑战塔 Lv.' + SYSTEM_LV.tower + ' 才开放');
        if (!towerFloorOpen(i)) return toast('先攻克第 ' + i + ' 层');
        towerEnter(i);
      };
    });
  }

  /* ---- 地图列表：只负责「进门」，不直接开探索 ---- */
  function coopWidgetHtml() {
    if (lv < SYSTEM_LV.coop) return '';
    var st = coopRoom ? ('房间 ' + coopRoom.code + ' · ' + (coopRoom.members || []).length + '/' + COOP_MAX)
      : (coopList.length ? (coopList.length + ' 个公开房间') : '探索组队 · 创建或加入');
    return '<div class="coop-widget">' +
      '<button type="button" class="coop-widget-head" data-coop-toggle="1" aria-expanded="' + (coopOpen ? 'true' : 'false') + '">' +
        '<span class="coop-widget-ico">' + ICONS.coop + '</span>' +
        '<span class="coop-widget-main"><b>联机探索</b><small>' + st + '</small></span>' +
        '<span class="coop-widget-arrow">' + (coopOpen ? '收起' : '展开') + '</span>' +
      '</button>' +
      (coopOpen ? '<div class="coop-widget-body" id="coopBody"></div>' : '') +
      '</div>';
  }
  function renderRegionList() {
    var b = $('towerBody'); if (!b) return;
    var done = towerClearedCount(), total = TOWER_CLIMB.length, nextF = towerNextFloor();
    var towerOK = lv >= SYSTEM_LV.tower;
    var html = '<div class="tower-card' + (towerOK ? '' : ' lock') + '" data-tower="1" role="button" tabindex="0">' +
      '<div class="tw-c-art" style="background-image:url(assets/art/rg_tower.webp)">' +
        '<span class="tw-c-badge">' + (towerOK ? '爬塔' : '未开放') + '</span>' +
        '<div class="tw-c-txt"><b>挑战塔</b><span>' + (towerOK ? '100 层 · 单人挑战 · 每 10 层换一段' : 'Lv.' + SYSTEM_LV.tower + ' 开放 · 单人挑战') + '</span></div>' +
      '</div>' +
      '<div class="tw-c-body">' +
        '<div class="tw-c-row"><span>已攻克 <b>' + done + '</b> / ' + total + ' 层</span>' +
          '<span class="tw-c-next">' + (!towerOK ? 'Lv.' + SYSTEM_LV.tower + ' 解锁' : (done >= total ? '已登顶' : '下一层 · 第 ' + (nextF + 1) + ' 层')) + '</span></div>' +
        '<div class="tw-c-bar"><i style="width:' + (total ? (done / total * 100).toFixed(1) : 0) + '%"></i></div>' +
      '</div></div>';
    html += coopWidgetHtml();
    html += '<div class="region-list">';
    REGIONS.filter(regionUnlocked).forEach(function (r) {
      var prog = exploreData.progress[r.id] || 0;
      var kills = regionKills(r.id), gathered = exploreData.gather[r.id] || 0;
      var style = 'background-image:url(' + regionArtUrl(r) + ');background-position:50% ' +
        ({abyss:'74%',lava:'52%',ruins:'44%',orbit:'40%',drain:'58%',cloud:'40%',voidend:'70%'}[r.id] || '45%') + ';';
      if (r.filt) style += 'filter:' + r.filt + ';';
      html += '<div class="region-card" data-rv="' + r.id + '" role="button" tabindex="0">' +
        '<div class="rc-art" style="' + style + '">' +
          (regionBossDone(r.id) ? '<span class="rc-boss">' + ICONS.check + 'Boss 已清</span>' : '') +
          (exploreView === r.id ? '<span class="rc-live">探索中</span>' : '') +
        '</div>' +
        '<div class="rc-body">' +
          '<div class="rc-top"><b>' + r.name + '</b><span class="rc-arrow">›</span></div>' +
          '<div class="rc-sub">' + r.sub + '</div>' +
          '<div class="rc-meta"><span>建议 Lv.' + regionRecLv(r.id) + '</span><span>采集 ' + fmt(gathered) + '</span><span>击败 ' + kills + '</span><span>进度 ' + Math.round(prog) + '%</span></div>' +
        '</div></div>';
    });
    html += '</div>';
    b.innerHTML = html;
    var cwt = b.querySelector('[data-coop-toggle]');
    if (cwt) cwt.onclick = function () { coopOpen = !coopOpen; renderTowerPanel(); };
    if (coopOpen) renderCoop();
    var tw = b.querySelector('[data-tower]');
    if (tw) tw.onclick = function () {
      if (lv < SYSTEM_LV.tower) return toast('挑战塔 Lv.' + SYSTEM_LV.tower + ' 才开放 · 先去升级');
      towerZonePage = Math.floor(towerNextFloor() / 10);
      towerViewOpen = true; regionViewId = ''; renderTowerPanel();
    };
    Array.prototype.forEach.call(b.querySelectorAll('[data-rv]'), function (el) {
      el.onclick = function () {
        towerViewOpen = false;
        regionViewId = el.getAttribute('data-rv');
        regionTab = 'over'; forgeOpen = false;
        renderTowerPanel();
      };
    });
  }

  /* ---- 地图详情：标签页（概览 / 怪物 / 居民）---- */
  function renderRegionView() {
    var b = $('towerBody'); if (!b) return;
    var r = regionById(regionViewId);
    if (!r) { regionViewId = ''; towerViewOpen = false; return renderRegionList(); }
    var open = regionUnlocked(r);
    if (!open) { regionViewId = ''; towerViewOpen = false; return renderRegionList(); }
    var exploring = exploreView === r.id;
    var bossDone = regionBossDone(r.id), kills = regionKills(r.id);
    var boss = TOWER_FLOORS[r.boss];
    var heroStyle = 'background-image:url(' + regionArtUrl(r) + ');';
    if (r.filt) heroStyle += 'filter:' + r.filt + ';';

    var html = '<button type="button" class="equip-back" data-rback="1">‹ 返回地图</button>';
    if (towerBattle) {
      html += '<div class="battle-return"><span>战斗中 · ' + esc(towerBattle.name) + '</span>' +
        '<button type="button" class="sm primary" data-battle-back="1">回到战斗</button></div>';
    }
    html += '<div class="rv-hero" style="' + heroStyle + '"><div class="rv-hero-txt"><b>' + r.name + '</b><span>' + r.sub + '</span></div></div>';
    html += '<div class="rv-tabs">' +
      ['over', 'mons', 'npcs'].map(function (k) {
        var nm = { over: '概览', mons: '怪物', npcs: '居民' }[k];
        var cnt = k === 'mons' ? regionMonList(r).length : (k === 'npcs' ? (REGION_NPCS[r.id] || []).length : 0);
        return '<button type="button" data-rtab="' + k + '"' + (regionTab === k ? ' class="on"' : '') + '>' +
          '<span class="rv-tab-ico">' + ({ over: ICONS.map, mons: ICONS.tower, npcs: ICONS.coop }[k]) + '</span>' +
          nm + (cnt ? '<i>' + cnt + '</i>' : '') + '</button>';
      }).join('') + '</div>';

    if (regionTab === 'over') {
      html += '<div class="rv-stats">' +
        '<span><b>' + fmt(exploreData.gather[r.id] || 0) + '</b>采集</span>' +
        '<span><b>' + kills + '</b>击败</span>' +
        '<span><b>' + Math.round(exploreData.progress[r.id] || 0) + '%</b>进度</span>' +
        '<span><b>' + (bossDone ? '已清' : '待挑战') + '</b>Boss</span>' +
      '</div>';
      html += '<div class="rv-loots">建议 Lv.' + regionRecLv(r.id) + ' · 这一带能捡到：' + r.gather.map(itemName).join(' · ') + '</div>';
      if (!open) {
        html += '<div class="rv-locked"><b>还没解锁</b><span>' + regionNeedText(r).join(' · ') + '</span></div>';
      } else {
        if (exploring) {
          html += '<div class="ex-bar"><i id="exBar" style="width:' + Math.min(100, exploreProgress).toFixed(0) + '%"></i></div>' +
            '<div class="ex-pct"><span id="exPct">' + Math.round(exploreProgress) + '%</span> · 进度满会触发事件 · ' + exploreSpeed() + '% / 秒</div>' +
            '<button type="button" class="sm ex-stop" data-stop="1">停止探索</button>';
        } else {
          var inQ = exploreQueue.indexOf(r.id) >= 0;
          html += '<button type="button" class="sm rv-go" data-start="1">' +
            (inQ ? '切到这张图跑' : (exploreQueue.length >= exploreSlots() ? '队列已满（' + exploreQueue.length + '/' + exploreSlots() + '）' : '开始探索')) + '</button>';
        }
      }
      html += '<div class="ex-boss-line' + (bossDone ? ' done' : '') + '">' +
        '<b>区域 Boss · ' + boss.name + '</b>' +
        '<span>' + (bossDone ? '已击败 · 下一张地图已给线索' : (kills >= 1 ? 'HP ' + fmt(boss.hp) : '未解锁')) + '</span>' +
      '</div>' +
      (bossDone || !open ? '' : '<button type="button" class="sm ex-boss-btn" data-boss="1"' + (kills >= 1 ? '' : ' disabled') + '>挑战 ' + boss.name + '</button>');
      if (exploring) {
        html += '<div class="ex-log">' + (exploreLog.slice(-7).map(function (x) {
          return '<div class="ex-log-row">' + esc(x) + '</div>';
        }).join('') || '<div class="ex-log-row dim">还在走…</div>') + '</div>';
      }
    }

    if (regionTab === 'mons') {
      html += '<div class="rv-mons">' + regionMonList(r).map(function (mi) {
        var m = TOWER_FLOORS[mi]; if (!m) return '';
        var isBoss = (mi === r.boss);
        return '<div class="rv-mon' + (isBoss ? ' boss' : '') + '">' +
          '<div class="rv-mon-art">' + monsterArt(m.art, m.tint) + '</div>' +
          '<b>' + m.name + '</b>' +
          '<span class="rv-mon-tag">' + (isBoss ? 'BOSS' : '普通') + '</span>' +
          '<div class="rv-mon-stats"><span>HP ' + fmt(m.hp) + '</span><span>攻 ' + fmt(m.atk) + '</span><span>防 ' + fmt(m.def) + '</span></div>' +
          '<div class="rv-mon-skill">' + (m.skill ? skillBadge(m.skill, 'sm') : '') + '<span>技能「' + ((m.skill && m.skill.n) || '无') + '」</span></div>' +
          '<div class="rv-mon-drop">掉落 ' + m.reward.items.map(function (x) {
            return itemName(x.id) + '×' + x.n;
          }).join('、') + '</div>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (regionTab === 'npcs') {
      var npcs = REGION_NPCS[r.id] || [];
      if (!npcs.length) html += '<p class="panel-note">这片区域还没有人愿意定居。</p>';
      html += '<div class="rv-npcs">' + npcs.map(function (n) {
        var h = '<div class="rv-npc"><div class="rv-npc-head"><span class="rv-npc-ava"><img src="assets/art/' + npcArt(n) + '.webp" alt=""></span>' +
          '<div><b>' + n.name + '</b><span>' + n.job + '</span></div></div>' +
          '<p class="rv-npc-talk">「' + n.talk + '」</p>';
        if (n.service === 'forge') h += renderForgeBlock();
        if (n.service === 'spirit') h += '<button type="button" class="sm ghost" data-gospirit="1">打开便灵面板</button>';
        if (n.goods) {
          h += '<div class="rv-goods">' + n.goods.map(function (g) {
            var name = itemName(g.id);
            var got = (npcData.bought[n.id + '|' + g.id] || 0);
            return '<button type="button" class="rv-good" data-nbuy="' + n.id + '|' + g.id + '">' +
              '<span class="rv-good-name">' + name + ' ×' + g.n + '</span>' +
              '<span class="rv-good-price">' + fmt(g.price) + ' 便便</span>' +
              (got >= 3 ? '<i>今日售完</i>' : '') + '</button>';
          }).join('') + '</div>';
        }
        return h + '</div>';
      }).join('') + '</div>';
    }

    b.innerHTML = html;
    var rb = b.querySelector('[data-rback]');
    if (rb) rb.onclick = function () {
      regionViewId = ''; forgeOpen = false; renderTowerPanel();
      if (exploreView) exploreTimerStart();
    };
    var bb = b.querySelector('[data-battle-back]');
    if (bb) bb.onclick = function () { battlePeek = false; renderTowerPanel(); };
    var st = b.querySelector('[data-start]');
    if (st) st.onclick = function () { exploreEnter(r.id); };
    Array.prototype.forEach.call(b.querySelectorAll('[data-qdel]'), function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-qdel'), i = exploreQueue.indexOf(id);
        if (i >= 0) exploreQueue.splice(i, 1);
        if (!exploreQueue.length) { exploreLeave(); }
        else if (id === exploreView) {
          exploreView = exploreQueue[0];
          exploreProgress = exploreData.progress[exploreView] || 0;
          exploreData.region = exploreView;
        }
        persist(); renderTowerPanel(); renderLive();
      };
    });
    var sp = b.querySelector('[data-stop]');
    if (sp) sp.onclick = function () { exploreLeave(); toast('已停止探索'); renderTowerPanel(); };
    Array.prototype.forEach.call(b.querySelectorAll('[data-rtab]'), function (btn) {
      btn.onclick = function () { regionTab = btn.getAttribute('data-rtab'); renderTowerPanel(); };
    });
    Array.prototype.forEach.call(b.querySelectorAll('[data-nbuy]'), function (btn) {
      btn.onclick = function () { npcShopBuy(btn.getAttribute('data-nbuy')); };
    });
    Array.prototype.forEach.call(b.querySelectorAll('[data-gospirit]'), function (btn) {
      btn.onclick = function () { openMenu('skin'); };
    });
    Array.prototype.forEach.call(b.querySelectorAll('[data-eup]'), function (btn) {
      btn.onclick = function () { equipUpgrade(btn.getAttribute('data-eup')); };
    });
    var bg = b.querySelector('[data-boss]');
    if (bg) bg.onclick = function () {
      if (towerBattle) return;
      if (regionKills(r.id) < 1) return toast('先在这片区域打赢一只怪');
      exploreLogPush('向 ' + boss.name + ' 发起挑战');
      startEncounter(r.boss, { region: r.id, boss: true });
    };
  }

  /* 铁匠：列出已穿戴的装备，点一下强化 */
  function renderForgeBlock() {
    var rows = EQUIP_SLOTS.map(function (sl) {
      var it = equipItemDef(equipped[sl.id]);
      if (!it) return '';
      var elv = equipLvOf(it.id), c = equipUpCost(it.id);
      var cap = Math.min(EQUIP_MAX_LV, Math.max(1, lv));
      var maxed = elv >= cap;
      return '<div class="forge-row"><span class="forge-ico">' + it.icon + '</span>' +
        '<div class="forge-info"><b>' + it.name + ' <i>Lv.' + elv + '</i></b>' +
        '<span>' + (maxed ? (cap >= EQUIP_MAX_LV ? '已满级' : '需先提升角色等级') : fmt(c.poop) + ' 便便' + (c.n ? ' · ' + c.coreName + ' ' + c.n : '')) + '</span></div>' +
        (maxed ? '' : '<button type="button" class="sm" data-eup="' + it.id + '">升级</button>') + '</div>';
    }).filter(Boolean).join('');
    return '<div class="forge-block">' + (rows || '<span class="rv-npc-talk">先穿上装备再来找我。</span>') + '</div>';
  }

  /* NPC 每日限购：同一天同一件最多买 3 次 */
  function npcShopBuy(key) {
    var parts = key.split('|'), npcId = parts[0], itemId = parts[1];
    var npc = null, goods = null;
    Object.keys(REGION_NPCS).forEach(function (rid) {
      (REGION_NPCS[rid] || []).forEach(function (n) {
        if (n.id !== npcId) return;
        npc = n;
        (n.goods || []).forEach(function (g) { if (g.id === itemId) goods = g; });
      });
    });
    if (!npc || !goods) return;
    npcRollover();
    var k = npcId + '|' + itemId, got = npcData.bought[k] || 0;
    if (got >= 3) return toast('今天这份已经卖完了');
    if (rawPoop < goods.price) return toast('便便币不够 · 需要 ' + fmt(goods.price));
    takeRaw(goods.price);
    if (equipItemDef(itemId)) grantEquip(itemId, goods.n, 'NPC');
    else addItem(itemId, goods.n);
    npcData.bought[k] = got + 1;
    persist(); renderBagPanel(); renderTowerPanel();
    toast('买到 ' + itemName(itemId) + ' ×' + goods.n);
  }

  function updateExploreProgress() {
    var bar = $('exBar'), pct = $('exPct');
    if (!bar || !pct) return;
    var v = Math.min(100, exploreProgress);
    bar.style.width = v.toFixed(0) + '%';
    pct.textContent = Math.round(exploreProgress) + '%';
  }

  /* ---- 探索浮窗（主页/其他面板时显示） ---- */
  var EXPLORE_TICK_MS = 1000;
  function _mkExploreMini() {
    var el = document.createElement('div');
    el.id = 'exploreMini';
    el.className = 'explore-mini';
    el.innerHTML = '<div class="em-head"><span id="emName">探索中…</span><button type="button" id="emClose" aria-label="关闭探索浮窗">×</button></div>' +
      '<div class="em-body">' +
        '<div class="em-prog-bar"><i id="emBar" style="width:0%"></i></div>' +
        '<div class="em-meta"><span id="emInfo">—</span></div>' +
        '<button type="button" class="em-open" data-panel="tower">打开探索</button>' +
      '</div>';
    var closeBtn = el.querySelector('#emClose');
    if (closeBtn) closeBtn.onclick = function () { exploreLeave(); el.classList.remove('show'); };
    var openBtn = el.querySelector('.em-open');
    if (openBtn) openBtn.onclick = function () { openMenu('tower'); el.classList.remove('show'); };
    document.body.appendChild(el);
  }
  function renderExploreMini() {
    var el = $('exploreMini'); if (!el) return;
    var r = regionById(exploreView);
    if (!r) { el.classList.remove('show'); return; }
    el.classList.add('show');
    var nameEl = $('emName');
    if (nameEl) nameEl.textContent = r.name + ' · 探索中';
    var barEl = $('emBar');
    if (barEl) barEl.style.width = Math.min(100, exploreProgress).toFixed(0) + '%';
    var infoEl = $('emInfo');
    if (infoEl) infoEl.textContent = Math.round(exploreProgress) + '% · 击杀 ' + regionKills(r.id);
    // 如果有 Boss，也显示状态
    if (regionBossDone(r.id)) {
      if (infoEl) infoEl.textContent += ' · Boss已清';
    } else if (regionKills(r.id) >= 1) {
      if (infoEl) infoEl.textContent += ' · Boss可战';
    }
  }
  function hideExploreMini() {
    var el = $('exploreMini');
    if (el) el.classList.remove('show');
  }

  /* 统一取名：材料走 BAG_ITEMS，装备走 EQUIP_ITEMS，都查不到才退回 id */
  function itemName(id) {
    var d = bagItemDef(id); if (d) return d.name;
    var e = equipItemDef(id); if (e) return e.name;
    return id;
  }
  function bagItemDef(id) {
    for (var i = 0; i < BAG_ITEMS.length; i++) if (BAG_ITEMS[i].id === id) return BAG_ITEMS[i];
    /* 装备也能被当成「物品」查名字和图标（制作产出、掉落提示都要用） */
    var eq = equipItemDef(id);
    if (eq) return { id: eq.id, name: eq.name, icon: eq.icon, equip: true, slot: eq.slot };
    return null;
  }
  /* 以后新增道具：addBagItem('道具id', 数量)，背包会自动多一个堆叠格 */
  function addBagItem(id, n) {
    if (!/^[a-z0-9_-]+$/i.test(id) || id === 'poop') return false;
    addItem(id, n);
    persist(); renderBagPanel();
    return true;
  }

  /* 装备栏：槽位固定，物品按累计便便解锁；强化数字取账号等级 */
    /* 空槽专用的线稿：没有装备时也看得出这个位置是干什么的 */
    var SLOT_ICONS = {
      head:   ico('<path d="M4.6 17.4 5.9 8.2l3.8 3.2L12 6l2.3 5.4 3.8-3.2 1.3 9.2H4.6Z"/><path d="M4.9 19.2h14.2"/>'),
      face:   ico('<circle cx="7.2" cy="11.6" r="3"/><circle cx="16.8" cy="11.6" r="3"/><path d="M10.1 11.2c1.1-.7 2.7-.7 3.8 0"/><path d="M6 18.4h12"/>'),
      weapon: ico('<path d="M13.6 4.2l6.2 6.2-2 2-6.2-6.2 2-2Z"/><path d="M11.6 6.2L4.4 13.4l1.8 1.8 7.2-7.2"/><path d="M4.4 20.2l3-3"/>'),
      body:   ico('<path d="M8.4 4.4l3.6 2 3.6-2 3.2 3-1.8 3v9.2H7v-9.2l-1.8-3 3.2-3Z"/>'),
      shield: ico('<path d="M12 3.6l6.6 2.6v5.4c0 4.4-3 7.2-6.6 8.2-3.6-1-6.6-3.8-6.6-8.2V6.2L12 3.6Z"/>'),
      hands:  ico('<path d="M7 13.4V7.2a1.4 1.4 0 0 1 2.8 0v5"/><path d="M9.8 12V5.6a1.4 1.4 0 0 1 2.8 0V12"/><path d="M12.6 12V6.6a1.4 1.4 0 0 1 2.8 0v6.2"/><path d="M15.4 12.8v-2a1.4 1.4 0 0 1 2.8 0v4.4c0 3-2 5-5 5h-1.6c-2 0-3.6-1.4-4.2-3.2l-1.2-3.4a1.5 1.5 0 0 1 2.4-1.6l1.4 1.4"/>'),
      legs:   ico('<path d="M6.6 4.4h10.8l-.6 8.2-1.4 7h-3.4l-.6-7.4H9.4l-.6 7.4H5.4l1.2-7L6.6 4.4Z"/>'),
      feet:   ico('<path d="M7 4.6v8.6c0 1.6-.8 2.4-1.4 3.4a1.6 1.6 0 0 0 1.4 2.4h4.6V4.6H7Z"/><path d="M13 4.6v8.6c0 1.6.8 2.4 1.4 3.4a1.6 1.6 0 0 1-1.4 2.4h-2"/>'),
      trinket:ico('<path d="M12 4.2l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.5l5-.7L12 4.2Z"/>')
    };
    var EQUIP_SLOTS = [
    { id: 'weapon', name: '武器', icon: itemPic('e_spoon') },
    { id: 'armor',  name: '防具', icon: itemPic('e_armor') },
    { id: 'head',   name: '头饰', icon: itemPic('e_crown') },
    { id: 'shoes',  name: '鞋子', icon: itemPic('e_boots') },
    { id: 'amulet', name: '护符', icon: itemPic('e_amulet') }
  ];
  var SLOT_META = {
    weapon: { role: '输出', tone: 'atk', keys: ['atk', 'crit'] },
    armor:  { role: '承伤', tone: 'def', keys: ['hp', 'def'] },
    head:   { role: '生存', tone: 'violet', keys: ['hp', 'def'] },
    shoes:  { role: '先手', tone: 'ice', keys: ['spd', 'def'] },
    amulet: { role: '增幅', tone: 'gold', keys: ['atk', 'crit', 'hp'] }
  };
  var STAT_LABEL = { hp:'生命', atk:'攻击', def:'防御', magic:'法强', mana:'法力', spd:'速度', crit:'暴击' };
  function slotMeta(id) { return SLOT_META[id] || SLOT_META.weapon; }
  function slotFocusText(it) {
    if (!it) return '—';
    var st = equipStatsAt(it, equipLvOf(it.id)), keys = slotMeta(it.slot).keys, out = [];
    keys.forEach(function (k) {
      if (!st[k]) return;
      out.push(STAT_LABEL[k] + ' +' + st[k] + (k === 'crit' ? '%' : ''));
    });
    if (!out.length) {
      ['hp','atk','def','spd'].forEach(function (k) { if (st[k] && out.length < 2) out.push(STAT_LABEL[k] + ' +' + st[k]); });
    }
    return out.slice(0, 2).join('<br>') || '无加成';
  }
  function equipDeltaText(it) {
    if (!it) return '';
    var cur = equipItemDef(equipped[it.slot]);
    if (!cur || cur.id === it.id) return '';
    var a = equipStatsAt(it, equipLvOf(it.id)), b = equipStatsAt(cur, equipLvOf(cur.id)); var out = [];
    ['atk','hp','def','magic','mana','crit','spd'].forEach(function (k) {
      var d = (a[k] || 0) - (b[k] || 0);
      if (!d) return;
      d = k === 'crit' ? +(d.toFixed(1)) : d;
      out.push(STAT_LABEL[k] + ' ' + (d > 0 ? '+' : '') + d + (k === 'crit' ? '%' : ''));
    });
    return out.slice(0, 2).join(' · ');
  }
  function slotGlyph(id) {
    return { weapon: ICONS.sword, armor: ICONS.equip, head: ICONS.helmet, shoes: ICONS.boot, amulet: ICONS.amulet }[id] || ICONS.equip;
  }
  function slotBodyIcon(id) {
    var hot = {
      head: '<circle cx="12" cy="4.2" r="2.7"/>',
      weapon: '<path d="M7.2 10.8 4.4 17.2"/>',
      armor: '<rect x="8.7" y="8.4" width="6.6" height="10" rx="2.2"/>',
      amulet: '<circle cx="12" cy="8.8" r="1.9"/>',
      shoes: '<path d="M8.6 24.6h3.2M12.2 24.6h3.2"/>',
      spirit: '<circle cx="12" cy="13.4" r="8.6" fill="none"/>'
    }[id] || '';
    return '<svg class="slot-body" viewBox="0 0 24 32" aria-hidden="true">' +
      '<g class="sb-base"><circle cx="12" cy="4.2" r="2.7"/><path d="M12 6.9v9.8M12 9 7.4 14.2M12 9 16.6 14.2M12 16.7 8.8 25M12 16.7 15.2 25"/></g>' +
      '<g class="sb-hot">' + hot + '</g></svg>';
  }
  /* 便灵协同技能：压成格子能放下的一行短效果 */
  function spiritSkillBrief(sk) {
    if (!sk) return '';
    var v = sk.v || 0;
    if (sk.t === 'def') return '防御 +' + v;
    if (sk.t === 'crit') return '暴击 ' + Math.round(v * 100) + '%';
    if (sk.t === 'hp') return '生命 +' + Math.round(v * 100) + '%';
    if (sk.t === 'leech') return '吸血 ' + Math.round(v * 100) + '%';
    if (sk.t === 'burst') return '首回合 ×' + v;
    if (sk.t === 'atkdn') return '敌攻 -' + Math.round(v * 100) + '%';
    if (sk.t === 'thorns') return '反伤 ' + Math.round(v * 100) + '%';
    return '';
  }
  /* 五套装备：每套五件，共用五条槽位曲线；套装只改系数和效果 */
  var EQUIP_SETS = [
    { id: 'starter', name: '新手套', core: 'shards', coreName: '新手徽章',
      slots: {
        weapon: { hp: 200,  atk: 160, def: 0,   magic: 0,   mana: 0,  crit: 6,  spd: 0 },
        armor:  { hp: 1200, atk: 0,   def: 130, magic: 0,   mana: 0,  crit: 0,  spd: 0 },
        head:   { hp: 800,  atk: 0,   def: 90,  magic: 0,   mana: 0,  crit: 0,  spd: 0 },
        shoes:  { hp: 400,  atk: 0,   def: 80,  magic: 0,   mana: 0,  crit: 0,  spd: 30 },
        amulet: { hp: 400,  atk: 140, def: 0,   magic: 0,   mana: 0,  crit: 6,  spd: 0 }
      },
      tiers: [
        { n: 2, allPct: 0.03, desc: '全属性 +3%' },
        { n: 4, allPct: 0.05, desc: '全属性 +5%' }
      ] },
    { id: 'compress', name: '压缩便便套装', core: 'compressed', coreName: '压缩核心',
      slots: {
        weapon: { hp: 220,  atk: 120, def: 0,   magic: 0, mana: 0, crit: 4, spd: 0 },
        armor:  { hp: 1320, atk: 0,   def: 182, magic: 0, mana: 0, crit: 0, spd: 0 },
        head:   { hp: 880,  atk: 0,   def: 126, magic: 0, mana: 0, crit: 0, spd: 0 },
        shoes:  { hp: 440,  atk: 0,   def: 112, magic: 0, mana: 0, crit: 0, spd: 20 },
        amulet: { hp: 440,  atk: 105, def: 0,   magic: 0, mana: 0, crit: 4, spd: 0 }
      },
      tiers: [
        { n: 2, defPct: 0.10, desc: '防御 +10%' },
        { n: 4, defPct: 0.20, dmgReduce: 0.15, desc: '受到伤害 -15%，防御 +20%' }
      ] },
    { id: 'gold', name: '黄金便便套装', core: 'gold', coreName: '黄金核心',
      slots: {
        weapon: { hp: 170, atk: 216, def: 0,  magic: 0, mana: 0, crit: 10, spd: 0 },
        armor:  { hp: 1020, atk: 0,  def: 98, magic: 0, mana: 0, crit: 0,  spd: 0 },
        head:   { hp: 680,  atk: 0,  def: 68, magic: 0, mana: 0, crit: 0,  spd: 0 },
        shoes:  { hp: 340,  atk: 0,  def: 59, magic: 0, mana: 0, crit: 0,  spd: 30 },
        amulet: { hp: 340,  atk: 189, def: 0,  magic: 0, mana: 0, crit: 10, spd: 0 }
      },
      tiers: [
        { n: 2, atkPct: 0.08, desc: '攻击 +8%' },
        { n: 4, atkPct: 0.15, crit: 8, desc: '攻击 +15%，暴击率 +8%' }
      ] },
    { id: 'leech', name: '吸血便便套装', core: 'essence', coreName: '吸血核心',
      slots: {
        weapon: { hp: 230,  atk: 160, def: 0,  magic: 0, mana: 0, crit: 6, spd: 0 },
        armor:  { hp: 1380, atk: 0,  def: 117, magic: 0, mana: 0, crit: 0, spd: 0 },
        head:   { hp: 920,  atk: 0,  def: 81,  magic: 0, mana: 0, crit: 0, spd: 0 },
        shoes:  { hp: 460,  atk: 0,  def: 72,  magic: 0, mana: 0, crit: 0, spd: 28 },
        amulet: { hp: 460,  atk: 140, def: 0,  magic: 0, mana: 0, crit: 6, spd: 0 }
      },
      tiers: [
        { n: 2, hpPct: 0.10, desc: '生命 +10%' },
        { n: 4, lifeSteal: 0.08, lowHpAtk: 0.15, desc: '攻击吸血 8%，半血时攻击 +15%' }
      ] },
    { id: 'tissue', name: '面巾纸套装', core: 'tissue', coreName: '纸浆核心',
      slots: {
        weapon: { hp: 200,  atk: 80,  def: 0,  magic: 120, mana: 50, crit: 0, spd: 0 },
        armor:  { hp: 1000, atk: 0,   def: 70, magic: 0,   mana: 60, crit: 0, spd: 0 },
        head:   { hp: 600,  atk: 0,   def: 50, magic: 60,  mana: 60, crit: 0, spd: 0 },
        shoes:  { hp: 300,  atk: 0,   def: 40, magic: 0,   mana: 50, crit: 0, spd: 25 },
        amulet: { hp: 300,  atk: 0,   def: 0,  magic: 120, mana: 80, crit: 8, spd: 0 }
      },
      tiers: [
        { n: 2, manaPct: 0.20, magicPct: 0.10, desc: '法力上限 +20%，法强 +10%' },
        { n: 4, magicAmp: 0.25, manaCostDown: 0.20, manaRegen: 0.05,
          desc: '魔法伤害 +25%，技能耗蓝 -20%，每回合额外回蓝 +5%' }
      ] }
  ];
  /* ===== 原有便灵专属套装：23 套 × 5 件（本次接入）===== */
  EQUIP_SETS.push(
    {
      id: 'os_classic', name: '旧时光套装', owner: 'classic', charName: '经典屎', rarity: '普通',
      core: 'towerdust', coreName: '塔尘',
      slots: {
        weapon: { atk: 120 },
        armor: { hp: 800, def: 65 },
        head: { hp: 600, def: 45 },
        shoes: { spd: 6, def: 12 },
        amulet: { atk: 60, crit: 4 },
      },
      tiers: [
        { n: 2, hpPct: 0.08, desc: '生命 +8%', short: '生+8%' },
        { n: 4, dmgReduce: 0.06, desc: '受到伤害 -6%', short: '减伤6%' },
        { n: 5, allPct: 0.06, desc: '全属性 +6%', short: '全属+6%' }
      ]
    },
    {
      id: 'os_gold', name: '黄金王庭套装', owner: 'gold', charName: '黄金屎', rarity: '普通',
      core: 'towerdust', coreName: '塔尘',
      slots: {
        weapon: { atk: 120 },
        armor: { hp: 800, def: 65 },
        head: { hp: 600, def: 45 },
        shoes: { spd: 6, def: 12 },
        amulet: { atk: 60, crit: 4 },
      },
      tiers: [
        { n: 2, atkPct: 0.06, desc: '攻击 +6%', short: '攻+6%' },
        { n: 4, crit: 4, desc: '暴击 +4%', short: '暴+4%' },
        { n: 5, atkPct: 0.08, desc: '攻击 +8%', short: '攻+8%' }
      ]
    },
    {
      id: 'os_jade', name: '青玉庭套装', owner: 'jade', charName: '翡翠屎', rarity: '稀有',
      core: 'towerrune', coreName: '塔纹',
      slots: {
        weapon: { atk: 240 },
        armor: { hp: 1600, def: 130 },
        head: { hp: 1200, def: 90 },
        shoes: { spd: 12, def: 24 },
        amulet: { atk: 120, crit: 8 },
      },
      tiers: [
        { n: 2, hpPct: 0.1, desc: '生命 +10%', short: '生+10%' },
        { n: 4, dmgReduce: 0.06, desc: '受到伤害 -6%', short: '减伤6%' },
        { n: 5, hpPct: 0.12, desc: '生命 +12%', short: '生+12%' }
      ]
    },
    {
      id: 'os_ice', name: '冰霜薄荷套装', owner: 'ice', charName: '冰爽屎', rarity: '稀有',
      core: 'towerrune', coreName: '塔纹',
      slots: {
        weapon: { atk: 240 },
        armor: { hp: 1600, def: 130 },
        head: { hp: 1200, def: 90 },
        shoes: { spd: 12, def: 24 },
        amulet: { atk: 120, crit: 8 },
      },
      tiers: [
        { n: 2, defPct: 0.12, desc: '防御 +12%', short: '防+12%' },
        { n: 4, dmgReduce: 0.08, desc: '受到伤害 -8%', short: '减伤8%' },
        { n: 5, defPct: 0.15, desc: '防御 +15%', short: '防+15%' }
      ]
    },
    {
      id: 'os_grape', name: '紫晶葡萄套装', owner: 'grape', charName: '紫晶屎', rarity: '稀有',
      core: 'towerrune', coreName: '塔纹',
      slots: {
        weapon: { atk: 240 },
        armor: { hp: 1600, def: 130 },
        head: { hp: 1200, def: 90 },
        shoes: { spd: 12, def: 24 },
        amulet: { atk: 120, crit: 8 },
      },
      tiers: [
        { n: 2, magicPct: 0.1, desc: '法强 +10%', short: '法强+10%' },
        { n: 4, crit: 6, desc: '暴击 +6%', short: '暴+6%' },
        { n: 5, magicAmp: 0.15, desc: '法伤 +15%', short: '法伤+15%' }
      ]
    },
    {
      id: 'os_lava', name: '熔岩套装', owner: 'lava', charName: '岩浆屎', rarity: '稀有',
      core: 'towerrune', coreName: '塔纹',
      slots: {
        weapon: { atk: 240 },
        armor: { hp: 1600, def: 130 },
        head: { hp: 1200, def: 90 },
        shoes: { spd: 12, def: 24 },
        amulet: { atk: 120, crit: 8 },
      },
      tiers: [
        { n: 2, atkPct: 0.12, desc: '攻击 +12%', short: '攻+12%' },
        { n: 4, crit: 6, desc: '暴击 +6%', short: '暴+6%' },
        { n: 5, lowHpAtk: 0.25, desc: '半血时攻击 +25%', short: '半血攻+25%' }
      ]
    },
    {
      id: 'os_rainbow', name: '七色虹套装', owner: 'rainbow', charName: '彩虹屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, allPct: 0.05, desc: '全属性 +5%', short: '全属+5%' },
        { n: 4, crit: 6, desc: '暴击 +6%', short: '暴+6%' },
        { n: 5, allPct: 0.1, desc: '全属性 +10%', short: '全属+10%' }
      ]
    },
    {
      id: 'os_shades', name: '黑镜套装', owner: 'shades', charName: '墨镜屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 4, dmgReduce: 0.06, desc: '受到伤害 -6%', short: '减伤6%' },
        { n: 5, crit: 10, desc: '暴击 +10%', short: '暴+10%' }
      ]
    },
    {
      id: 'os_super', name: '星徽英雄套装', owner: 'super', charName: '超人屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, atkPct: 0.1, desc: '攻击 +10%', short: '攻+10%' },
        { n: 4, hpPct: 0.12, desc: '生命 +12%', short: '生+12%' },
        { n: 5, lowHpAtk: 0.3, desc: '半血时攻击 +30%', short: '半血攻+30%' }
      ]
    },
    {
      id: 'os_candy', name: '糖果罐套装', owner: 'candy', charName: '糖果屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, hpPct: 0.08, desc: '生命 +8%', short: '生+8%' },
        { n: 4, dmgReduce: 0.08, desc: '受到伤害 -8%', short: '减伤8%' },
        { n: 5, hpPct: 0.12, desc: '生命 +12%', short: '生+12%' }
      ]
    },
    {
      id: 'os_neon', name: '霓虹街区套装', owner: 'neon', charName: '霓虹屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, spd: 10, desc: '速度 +10', short: '速+10' },
        { n: 4, crit: 6, desc: '暴击 +6%', short: '暴+6%' },
        { n: 5, spd: 10, dmgReduce: 0.08, desc: '速度 +10，受到伤害 -8%', short: '速+10 · 减伤8%' }
      ]
    },
    {
      id: 'os_galaxy', name: '银河航路套装', owner: 'galaxy', charName: '银河屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, magicPct: 0.12, desc: '法强 +12%', short: '法强+12%' },
        { n: 4, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 5, magicAmp: 0.2, desc: '法伤 +20%', short: '法伤+20%' }
      ]
    },
    {
      id: 'os_diamond', name: '钻石心套装', owner: 'diamond', charName: '钻石屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, crit: 10, desc: '暴击 +10%', short: '暴+10%' },
        { n: 4, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 5, crit: 12, desc: '暴击 +12%', short: '暴+12%' }
      ]
    },
    {
      id: 'os_mecha', name: '铁甲机库套装', owner: 'mecha', charName: '机甲屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, defPct: 0.15, desc: '防御 +15%', short: '防+15%' },
        { n: 4, hpPct: 0.12, desc: '生命 +12%', short: '生+12%' },
        { n: 5, dmgReduce: 0.12, desc: '受到伤害 -12%', short: '减伤12%' }
      ]
    },
    {
      id: 'os_dragon', name: '龙王宝库套装', owner: 'dragon', charName: '龙王屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, atkPct: 0.15, desc: '攻击 +15%', short: '攻+15%' },
        { n: 4, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 5, atkPct: 0.18, desc: '攻击 +18%', short: '攻+18%' }
      ]
    },
    {
      id: 'os_ghost', name: '幽夜灯笼套装', owner: 'ghost', charName: '幽灵屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, hpPct: 0.08, desc: '生命 +8%', short: '生+8%' },
        { n: 4, dmgReduce: 0.08, desc: '受到伤害 -8%', short: '减伤8%' },
        { n: 5, lifeSteal: 0.1, desc: '攻击吸血 10%', short: '吸血10%' }
      ]
    },
    {
      id: 'os_popcorn', name: '爆米花影院套装', owner: 'popcorn', charName: '爆米花屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 4, atkPct: 0.1, desc: '攻击 +10%', short: '攻+10%' },
        { n: 5, crit: 10, desc: '暴击 +10%', short: '暴+10%' }
      ]
    },
    {
      id: 'os_bubble', name: '泡泡糖套装', owner: 'bubble', charName: '泡泡糖屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, spd: 8, desc: '速度 +8', short: '速+8' },
        { n: 4, hpPct: 0.1, desc: '生命 +10%', short: '生+10%' },
        { n: 5, dmgReduce: 0.12, desc: '受到伤害 -12%', short: '减伤12%' }
      ]
    },
    {
      id: 'os_clock', name: '发条钟楼套装', owner: 'clock', charName: '发条屎', rarity: '史诗',
      core: 'towerember', coreName: '塔烬',
      slots: {
        weapon: { atk: 360 },
        armor: { hp: 2400, def: 195 },
        head: { hp: 1800, def: 135 },
        shoes: { spd: 18, def: 36 },
        amulet: { atk: 180, crit: 12 },
      },
      tiers: [
        { n: 2, spd: 10, desc: '速度 +10', short: '速+10' },
        { n: 4, dmgReduce: 0.08, desc: '受到伤害 -8%', short: '减伤8%' },
        { n: 5, spd: 15, desc: '速度 +15', short: '速+15' }
      ]
    },
    {
      id: 'os_magnet', name: '磁极套装', owner: 'magnet', charName: '磁铁屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, atkPct: 0.1, desc: '攻击 +10%', short: '攻+10%' },
        { n: 4, atkPct: 0.12, desc: '攻击 +12%', short: '攻+12%' },
        { n: 5, lowHpAtk: 0.25, desc: '半血时攻击 +25%', short: '半血攻+25%' }
      ]
    },
    {
      id: 'os_mirror', name: '镜厅套装', owner: 'mirror', charName: '镜面屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, defPct: 0.12, desc: '防御 +12%', short: '防+12%' },
        { n: 4, dmgReduce: 0.06, desc: '受到伤害 -6%', short: '减伤6%' },
        { n: 5, dmgReduce: 0.1, desc: '受到伤害 -10%', short: '减伤10%' }
      ]
    },
    {
      id: 'os_orb', name: '星尘套装', owner: 'orb', charName: '星尘屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, magicPct: 0.12, desc: '法强 +12%', short: '法强+12%' },
        { n: 4, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 5, magicAmp: 0.2, desc: '法伤 +20%', short: '法伤+20%' }
      ]
    },
    {
      id: 'os_void', name: '虚空套装', owner: 'void', charName: '虚空屎', rarity: '传说',
      core: 'towercore', coreName: '塔核',
      slots: {
        weapon: { atk: 480 },
        armor: { hp: 3200, def: 260 },
        head: { hp: 2400, def: 180 },
        shoes: { spd: 24, def: 48 },
        amulet: { atk: 240, crit: 16 },
      },
      tiers: [
        { n: 2, atkPct: 0.15, desc: '攻击 +15%', short: '攻+15%' },
        { n: 4, crit: 8, desc: '暴击 +8%', short: '暴+8%' },
        { n: 5, atkPct: 0.18, dmgReduce: 0.05, desc: '攻击 +18%', short: '攻+18%' }
      ]
    }
  );


  /* 装备数值倒挂根治（试玩批次）：这批"便灵专属套装 + 黄金/吸血套"的基础属性按收藏向给得偏低，
     导致打塔掉落的装备普遍弱于免费的新手套，玩家换装反而变弱。按 need 档位给基础属性一个统一放大系数，
     让 100/300/500 档平均强度依次高于新手套且单调递增（800 档本就够强，不动）。只影响这些套装，
     新手套 / 制作套 / 单件 uni 套数值不变；系数在 equipStatsAt 一处生效，显示/对比/战斗口径完全一致。 */
  var EQUIP_STAT_MUL = {
    os_classic: 3.0, os_gold: 3.0,
    gold: 1.3,
    os_jade: 1.65, os_ice: 1.65, os_grape: 1.65, os_lava: 1.65,
    leech: 1.8,
    os_rainbow: 1.2, os_shades: 1.2, os_super: 1.2, os_candy: 1.2, os_neon: 1.2,
    os_popcorn: 1.2, os_bubble: 1.2, os_clock: 1.2
  };
  function equipSetById(id) { for (var i = 0; i < EQUIP_SETS.length; i++) if (EQUIP_SETS[i].id === id) return EQUIP_SETS[i]; return null; }
  function equipSetFor(id) {
    for (var i = 0; i < EQUIP_ITEMS.length; i++) if (EQUIP_ITEMS[i].id === id) return equipSetById(EQUIP_ITEMS[i].set);
    return null;
  }
  var EQUIP_ITEMS = [
    { id:'n_weapon', set:'starter', slot:'weapon', name:'实习便勺', icon:itemPic('e_spoon'), need:0, craftOnly:true },
    { id:'n_armor',  set:'starter', slot:'armor',  name:'见习便衣', icon:itemPic('e_tee'),   need:0, craftOnly:true },
    { id:'n_head',   set:'starter', slot:'head',   name:'纸便帽',   icon:itemPic('e_hat'),   need:0, craftOnly:true },
    { id:'n_shoes',  set:'starter', slot:'shoes',  name:'防滑便靴', icon:itemPic('e_boots'), need:0, craftOnly:true },
    { id:'n_amulet', set:'starter', slot:'amulet', name:'初心便符', icon:itemPic('e_amulet'),need:0, craftOnly:true },

    { id:'c_weapon', set:'compress', slot:'weapon', name:'压缩便铲', icon:itemPic('c_sword'),  need:0, craftOnly:true },
    { id:'c_armor',  set:'compress', slot:'armor',  name:'压缩重甲', icon:itemPic('c_armor'),  need:0, craftOnly:true },
    { id:'c_head',   set:'compress', slot:'head',   name:'压缩头盔', icon:itemPic('c_shield'), need:0, craftOnly:true },
    { id:'c_shoes',  set:'compress', slot:'shoes',  name:'压缩重靴', icon:itemPic('c_boots'),  need:0, craftOnly:true },
    { id:'c_amulet', set:'compress', slot:'amulet', name:'压缩核心符', icon:itemPic('e_lid'),  need:0, craftOnly:true },

    { id:'g_weapon', set:'gold', slot:'weapon', name:'黄金便杖', icon:itemPic('e_spoon'), need:300 },
    { id:'g_armor',  set:'gold', slot:'armor',  name:'黄金便甲', icon:itemPic('e_armor'), need:300 },
    { id:'g_head',   set:'gold', slot:'head',   name:'黄金便冠', icon:itemPic('e_crown'), need:300 },
    { id:'g_shoes',  set:'gold', slot:'shoes',  name:'黄金便靴', icon:itemPic('e_wings'), need:300 },
    { id:'g_amulet', set:'gold', slot:'amulet', name:'黄金便坠', icon:itemPic('e_chain'), need:300 },

    { id:'d_weapon', set:'leech', slot:'weapon', name:'吸血便刺', icon:itemPic('e_claw'),   need:500 },
    { id:'d_armor',  set:'leech', slot:'armor',  name:'吸血便袍', icon:itemPic('e_coat'),   need:500 },
    { id:'d_head',   set:'leech', slot:'head',   name:'吸血面罩', icon:itemPic('e_visor'),  need:500 },
    { id:'d_shoes',  set:'leech', slot:'shoes',  name:'吸血便履', icon:itemPic('e_sneaker'),need:500 },
    { id:'d_amulet', set:'leech', slot:'amulet', name:'吸血便牙', icon:itemPic('e_scarf'),  need:500 },

    { id:'t_weapon', set:'tissue', slot:'weapon', name:'面巾法杖', icon:itemPic('t_tome'),   need:0, craftOnly:true },
    { id:'t_armor',  set:'tissue', slot:'armor',  name:'面巾法袍', icon:itemPic('t_robe'),   need:0, craftOnly:true },
    { id:'t_head',   set:'tissue', slot:'head',   name:'面巾法帽', icon:itemPic('t_helm'),   need:0, craftOnly:true },
    { id:'t_shoes',  set:'tissue', slot:'shoes',  name:'面巾软履', icon:itemPic('t_gloves'), need:0, craftOnly:true },
    { id:'t_amulet', set:'tissue', slot:'amulet', name:'面巾法坠', icon:itemPic('e_amulet'), need:0, craftOnly:true }
  ];
  EQUIP_ITEMS.push(
    { id:'os_classic_weapon', set:'os_classic', slot:'weapon', name:'复古皮搋杖', icon:itemPic('os_classic_weapon') , need:100 },
    { id:'os_classic_head', set:'os_classic', slot:'head', name:'搪瓷缸盔', icon:itemPic('os_classic_head') , need:100 },
    { id:'os_classic_armor', set:'os_classic', slot:'armor', name:'补丁皮围裙', icon:itemPic('os_classic_armor') , need:100 },
    { id:'os_classic_shoes', set:'os_classic', slot:'shoes', name:'防滑木屐', icon:itemPic('os_classic_shoes') , need:100 },
    { id:'os_classic_amulet', set:'os_classic', slot:'amulet', name:'黄铜冲水阀', icon:itemPic('os_classic_amulet') , need:100 },
    { id:'os_gold_weapon', set:'os_gold', slot:'weapon', name:'黄金马桶权杖', icon:itemPic('os_gold_weapon') , need:100 },
    { id:'os_gold_head', set:'os_gold', slot:'head', name:'黄金便冠', icon:itemPic('os_gold_head') , need:100 },
    { id:'os_gold_armor', set:'os_gold', slot:'armor', name:'鎏金便甲', icon:itemPic('os_gold_armor') , need:100 },
    { id:'os_gold_shoes', set:'os_gold', slot:'shoes', name:'金踏靴', icon:itemPic('os_gold_shoes') , need:100 },
    { id:'os_gold_amulet', set:'os_gold', slot:'amulet', name:'黄金便坠', icon:itemPic('os_gold_amulet') , need:100 },
    { id:'os_jade_weapon', set:'os_jade', slot:'weapon', name:'翡翠玉如意', icon:itemPic('os_jade_weapon') , need:300 },
    { id:'os_jade_head', set:'os_jade', slot:'head', name:'玉璧冠', icon:itemPic('os_jade_head') , need:300 },
    { id:'os_jade_armor', set:'os_jade', slot:'armor', name:'青玉竹甲', icon:itemPic('os_jade_armor') , need:300 },
    { id:'os_jade_shoes', set:'os_jade', slot:'shoes', name:'碧玉云履', icon:itemPic('os_jade_shoes') , need:300 },
    { id:'os_jade_amulet', set:'os_jade', slot:'amulet', name:'翡翠平安扣', icon:itemPic('os_jade_amulet') , need:300 },
    { id:'os_ice_weapon', set:'os_ice', slot:'weapon', name:'冰晶薄荷杖', icon:itemPic('os_ice_weapon') , need:300 },
    { id:'os_ice_head', set:'os_ice', slot:'head', name:'霜花冰冠', icon:itemPic('os_ice_head') , need:300 },
    { id:'os_ice_armor', set:'os_ice', slot:'armor', name:'冰棱薄甲', icon:itemPic('os_ice_armor') , need:300 },
    { id:'os_ice_shoes', set:'os_ice', slot:'shoes', name:'冰爪靴', icon:itemPic('os_ice_shoes') , need:300 },
    { id:'os_ice_amulet', set:'os_ice', slot:'amulet', name:'霜心吊坠', icon:itemPic('os_ice_amulet') , need:300 },
    { id:'os_grape_weapon', set:'os_grape', slot:'weapon', name:'紫晶葡萄藤杖', icon:itemPic('os_grape_weapon') , need:300 },
    { id:'os_grape_head', set:'os_grape', slot:'head', name:'葡萄藤冠', icon:itemPic('os_grape_head') , need:300 },
    { id:'os_grape_armor', set:'os_grape', slot:'armor', name:'紫晶串珠甲', icon:itemPic('os_grape_armor') , need:300 },
    { id:'os_grape_shoes', set:'os_grape', slot:'shoes', name:'葡萄藤履', icon:itemPic('os_grape_shoes') , need:300 },
    { id:'os_grape_amulet', set:'os_grape', slot:'amulet', name:'紫晶葡萄坠', icon:itemPic('os_grape_amulet') , need:300 },
    { id:'os_lava_weapon', set:'os_lava', slot:'weapon', name:'熔岩铸锤', icon:itemPic('os_lava_weapon') , need:300 },
    { id:'os_lava_head', set:'os_lava', slot:'head', name:'岩浆角盔', icon:itemPic('os_lava_head') , need:300 },
    { id:'os_lava_armor', set:'os_lava', slot:'armor', name:'熔岩鳞甲', icon:itemPic('os_lava_armor') , need:300 },
    { id:'os_lava_shoes', set:'os_lava', slot:'shoes', name:'熔岩踏靴', icon:itemPic('os_lava_shoes') , need:300 },
    { id:'os_lava_amulet', set:'os_lava', slot:'amulet', name:'熔火核心', icon:itemPic('os_lava_amulet') , need:300 },
    { id:'os_rainbow_weapon', set:'os_rainbow', slot:'weapon', name:'彩虹糖霜杖', icon:itemPic('os_rainbow_weapon') , need:500 },
    { id:'os_rainbow_head', set:'os_rainbow', slot:'head', name:'彩虹云冠', icon:itemPic('os_rainbow_head') , need:500 },
    { id:'os_rainbow_armor', set:'os_rainbow', slot:'armor', name:'彩虹织锦甲', icon:itemPic('os_rainbow_armor') , need:500 },
    { id:'os_rainbow_shoes', set:'os_rainbow', slot:'shoes', name:'彩虹云靴', icon:itemPic('os_rainbow_shoes') , need:500 },
    { id:'os_rainbow_amulet', set:'os_rainbow', slot:'amulet', name:'七色虹坠', icon:itemPic('os_rainbow_amulet') , need:500 },
    { id:'os_shades_weapon', set:'os_shades', slot:'weapon', name:'黑镜消音杖', icon:itemPic('os_shades_weapon') , need:500 },
    { id:'os_shades_head', set:'os_shades', slot:'head', name:'墨镜礼帽', icon:itemPic('os_shades_head') , need:500 },
    { id:'os_shades_armor', set:'os_shades', slot:'armor', name:'黑皮风衣', icon:itemPic('os_shades_armor') , need:500 },
    { id:'os_shades_shoes', set:'os_shades', slot:'shoes', name:'黑鳄皮靴', icon:itemPic('os_shades_shoes') , need:500 },
    { id:'os_shades_amulet', set:'os_shades', slot:'amulet', name:'墨镜金链', icon:itemPic('os_shades_amulet') , need:500 },
    { id:'os_super_weapon', set:'os_super', slot:'weapon', name:'星徽战锤', icon:itemPic('os_super_weapon') , need:500 },
    { id:'os_super_head', set:'os_super', slot:'head', name:'英雄面罩盔', icon:itemPic('os_super_head') , need:500 },
    { id:'os_super_armor', set:'os_super', slot:'armor', name:'红蓝英雄战衣', icon:itemPic('os_super_armor') , need:500 },
    { id:'os_super_shoes', set:'os_super', slot:'shoes', name:'火箭飞行靴', icon:itemPic('os_super_shoes') , need:500 },
    { id:'os_super_amulet', set:'os_super', slot:'amulet', name:'星徽披风扣', icon:itemPic('os_super_amulet') , need:500 },
    { id:'os_candy_weapon', set:'os_candy', slot:'weapon', name:'棒棒糖法杖', icon:itemPic('os_candy_weapon') , need:500 },
    { id:'os_candy_head', set:'os_candy', slot:'head', name:'糖果蝴蝶结', icon:itemPic('os_candy_head') , need:500 },
    { id:'os_candy_armor', set:'os_candy', slot:'armor', name:'糖纸裙甲', icon:itemPic('os_candy_armor') , need:500 },
    { id:'os_candy_shoes', set:'os_candy', slot:'shoes', name:'棉花糖靴', icon:itemPic('os_candy_shoes') , need:500 },
    { id:'os_candy_amulet', set:'os_candy', slot:'amulet', name:'糖果心坠', icon:itemPic('os_candy_amulet') , need:500 },
    { id:'os_neon_weapon', set:'os_neon', slot:'weapon', name:'霓虹光刃', icon:itemPic('os_neon_weapon') , need:500 },
    { id:'os_neon_head', set:'os_neon', slot:'head', name:'霓虹目镜', icon:itemPic('os_neon_head') , need:500 },
    { id:'os_neon_armor', set:'os_neon', slot:'armor', name:'荧光夹克', icon:itemPic('os_neon_armor') , need:500 },
    { id:'os_neon_shoes', set:'os_neon', slot:'shoes', name:'发光厚底靴', icon:itemPic('os_neon_shoes') , need:500 },
    { id:'os_neon_amulet', set:'os_neon', slot:'amulet', name:'霓虹灯牌', icon:itemPic('os_neon_amulet') , need:500 },
    { id:'os_galaxy_weapon', set:'os_galaxy', slot:'weapon', name:'星轨长枪', icon:itemPic('os_galaxy_weapon') , need:800 },
    { id:'os_galaxy_head', set:'os_galaxy', slot:'head', name:'星环头盔', icon:itemPic('os_galaxy_head') , need:800 },
    { id:'os_galaxy_armor', set:'os_galaxy', slot:'armor', name:'银河星纱甲', icon:itemPic('os_galaxy_armor') , need:800 },
    { id:'os_galaxy_shoes', set:'os_galaxy', slot:'shoes', name:'流星靴', icon:itemPic('os_galaxy_shoes') , need:800 },
    { id:'os_galaxy_amulet', set:'os_galaxy', slot:'amulet', name:'星核吊坠', icon:itemPic('os_galaxy_amulet') , need:800 },
    { id:'os_diamond_weapon', set:'os_diamond', slot:'weapon', name:'钻石晶刃', icon:itemPic('os_diamond_weapon') , need:800 },
    { id:'os_diamond_head', set:'os_diamond', slot:'head', name:'钻石冠', icon:itemPic('os_diamond_head') , need:800 },
    { id:'os_diamond_armor', set:'os_diamond', slot:'armor', name:'钻石棱甲', icon:itemPic('os_diamond_armor') , need:800 },
    { id:'os_diamond_shoes', set:'os_diamond', slot:'shoes', name:'水晶鞋', icon:itemPic('os_diamond_shoes') , need:800 },
    { id:'os_diamond_amulet', set:'os_diamond', slot:'amulet', name:'钻石心坠', icon:itemPic('os_diamond_amulet') , need:800 },
    { id:'os_mecha_weapon', set:'os_mecha', slot:'weapon', name:'机甲链锯剑', icon:itemPic('os_mecha_weapon') , need:800 },
    { id:'os_mecha_head', set:'os_mecha', slot:'head', name:'机甲战术头盔', icon:itemPic('os_mecha_head') , need:800 },
    { id:'os_mecha_armor', set:'os_mecha', slot:'armor', name:'外骨骼装甲', icon:itemPic('os_mecha_armor') , need:800 },
    { id:'os_mecha_shoes', set:'os_mecha', slot:'shoes', name:'推进器战靴', icon:itemPic('os_mecha_shoes') , need:800 },
    { id:'os_mecha_amulet', set:'os_mecha', slot:'amulet', name:'反应堆核心', icon:itemPic('os_mecha_amulet') , need:800 },
    { id:'os_dragon_weapon', set:'os_dragon', slot:'weapon', name:'龙牙长枪', icon:itemPic('os_dragon_weapon') , need:800 },
    { id:'os_dragon_head', set:'os_dragon', slot:'head', name:'龙角王冠', icon:itemPic('os_dragon_head') , need:800 },
    { id:'os_dragon_armor', set:'os_dragon', slot:'armor', name:'龙鳞重甲', icon:itemPic('os_dragon_armor') , need:800 },
    { id:'os_dragon_shoes', set:'os_dragon', slot:'shoes', name:'龙爪战靴', icon:itemPic('os_dragon_shoes') , need:800 },
    { id:'os_dragon_amulet', set:'os_dragon', slot:'amulet', name:'龙珠', icon:itemPic('os_dragon_amulet') , need:800 },
    { id:'os_ghost_weapon', set:'os_ghost', slot:'weapon', name:'幽灵镰刀', icon:itemPic('os_ghost_weapon') , need:800 },
    { id:'os_ghost_head', set:'os_ghost', slot:'head', name:'幽灵兜帽', icon:itemPic('os_ghost_head') , need:800 },
    { id:'os_ghost_armor', set:'os_ghost', slot:'armor', name:'幽影披风甲', icon:itemPic('os_ghost_armor') , need:800 },
    { id:'os_ghost_shoes', set:'os_ghost', slot:'shoes', name:'漂浮鬼足靴', icon:itemPic('os_ghost_shoes') , need:800 },
    { id:'os_ghost_amulet', set:'os_ghost', slot:'amulet', name:'幽灵灯笼', icon:itemPic('os_ghost_amulet') , need:800 },
    { id:'os_popcorn_weapon', set:'os_popcorn', slot:'weapon', name:'爆米花喷射杖', icon:itemPic('os_popcorn_weapon') , need:500 },
    { id:'os_popcorn_head', set:'os_popcorn', slot:'head', name:'条纹影院帽', icon:itemPic('os_popcorn_head') , need:500 },
    { id:'os_popcorn_armor', set:'os_popcorn', slot:'armor', name:'红绒影院制服', icon:itemPic('os_popcorn_armor') , need:500 },
    { id:'os_popcorn_shoes', set:'os_popcorn', slot:'shoes', name:'爆米花桶靴', icon:itemPic('os_popcorn_shoes') , need:500 },
    { id:'os_popcorn_amulet', set:'os_popcorn', slot:'amulet', name:'电影票护符', icon:itemPic('os_popcorn_amulet') , need:500 },
    { id:'os_bubble_weapon', set:'os_bubble', slot:'weapon', name:'泡泡糖吹泡枪', icon:itemPic('os_bubble_weapon') , need:500 },
    { id:'os_bubble_head', set:'os_bubble', slot:'head', name:'泡泡糖发箍', icon:itemPic('os_bubble_head') , need:500 },
    { id:'os_bubble_armor', set:'os_bubble', slot:'armor', name:'粉色糖泡甲', icon:itemPic('os_bubble_armor') , need:500 },
    { id:'os_bubble_shoes', set:'os_bubble', slot:'shoes', name:'弹跳泡泡靴', icon:itemPic('os_bubble_shoes') , need:500 },
    { id:'os_bubble_amulet', set:'os_bubble', slot:'amulet', name:'泡泡糖心坠', icon:itemPic('os_bubble_amulet') , need:500 },
    { id:'os_clock_weapon', set:'os_clock', slot:'weapon', name:'发条齿轮剑', icon:itemPic('os_clock_weapon') , need:500 },
    { id:'os_clock_head', set:'os_clock', slot:'head', name:'钟表师护目镜盔', icon:itemPic('os_clock_head') , need:500 },
    { id:'os_clock_armor', set:'os_clock', slot:'armor', name:'黄铜齿轮甲', icon:itemPic('os_clock_armor') , need:500 },
    { id:'os_clock_shoes', set:'os_clock', slot:'shoes', name:'发条弹簧靴', icon:itemPic('os_clock_shoes') , need:500 },
    { id:'os_clock_amulet', set:'os_clock', slot:'amulet', name:'怀表心坠', icon:itemPic('os_clock_amulet') , need:500 },
    { id:'os_magnet_weapon', set:'os_magnet', slot:'weapon', name:'磁力双极锤', icon:itemPic('os_magnet_weapon') , need:800 },
    { id:'os_magnet_head', set:'os_magnet', slot:'head', name:'磁极头盔', icon:itemPic('os_magnet_head') , need:800 },
    { id:'os_magnet_armor', set:'os_magnet', slot:'armor', name:'线圈电磁甲', icon:itemPic('os_magnet_armor') , need:800 },
    { id:'os_magnet_shoes', set:'os_magnet', slot:'shoes', name:'磁悬浮靴', icon:itemPic('os_magnet_shoes') , need:800 },
    { id:'os_magnet_amulet', set:'os_magnet', slot:'amulet', name:'U型磁铁坠', icon:itemPic('os_magnet_amulet') , need:800 },
    { id:'os_mirror_weapon', set:'os_mirror', slot:'weapon', name:'镜面棱光剑', icon:itemPic('os_mirror_weapon') , need:800 },
    { id:'os_mirror_head', set:'os_mirror', slot:'head', name:'镜面面纱冠', icon:itemPic('os_mirror_head') , need:800 },
    { id:'os_mirror_armor', set:'os_mirror', slot:'armor', name:'镜片反射甲', icon:itemPic('os_mirror_armor') , need:800 },
    { id:'os_mirror_shoes', set:'os_mirror', slot:'shoes', name:'镜面高跟靴', icon:itemPic('os_mirror_shoes') , need:800 },
    { id:'os_mirror_amulet', set:'os_mirror', slot:'amulet', name:'镜心坠', icon:itemPic('os_mirror_amulet') , need:800 },
    { id:'os_orb_weapon', set:'os_orb', slot:'weapon', name:'星尘法球杖', icon:itemPic('os_orb_weapon') , need:800 },
    { id:'os_orb_head', set:'os_orb', slot:'head', name:'星尘头环', icon:itemPic('os_orb_head') , need:800 },
    { id:'os_orb_armor', set:'os_orb', slot:'armor', name:'星尘纱衣', icon:itemPic('os_orb_armor') , need:800 },
    { id:'os_orb_shoes', set:'os_orb', slot:'shoes', name:'星尘云履', icon:itemPic('os_orb_shoes') , need:800 },
    { id:'os_orb_amulet', set:'os_orb', slot:'amulet', name:'星尘球', icon:itemPic('os_orb_amulet') , need:800 },
    { id:'os_void_weapon', set:'os_void', slot:'weapon', name:'虚空裂隙刃', icon:itemPic('os_void_weapon') , need:800 },
    { id:'os_void_head', set:'os_void', slot:'head', name:'虚空兜帽', icon:itemPic('os_void_head') , need:800 },
    { id:'os_void_armor', set:'os_void', slot:'armor', name:'虚空黑甲', icon:itemPic('os_void_armor') , need:800 },
    { id:'os_void_shoes', set:'os_void', slot:'shoes', name:'虚空踏靴', icon:itemPic('os_void_shoes') , need:800 },
    { id:'os_void_amulet', set:'os_void', slot:'amulet', name:'虚空之眼', icon:itemPic('os_void_amulet') , need:800 }
  );
  /* 2026.12.9.87 新便灵专属装备：单件即成型，不占 5 件套进度 */
  EQUIP_SETS.push(
    { id:'uni_mocha', name:'暖炉咖啡盾', core:'compressed', coreName:'压缩便便', charName:'摩卡', max:1,
      slots:{ amulet:{ hp:1200, atk:0, def:260, magic:0, mana:120, crit:0, spd:0 } },
      tiers:[{ n:1, dmgReduce:0.08, desc:'受到伤害 -8%，每次受击回复 2% 最大生命' }] },
    { id:'uni_hotpot', name:'九宫红汤锅', core:'fertilizer', coreName:'有机肥', charName:'红汤', max:1,
      slots:{ weapon:{ hp:700, atk:520, def:0, magic:80, mana:0, crit:8, spd:0 } },
      tiers:[{ n:1, atkPct:0.12, desc:'攻击 +12%，开场给全体敌人附加灼烧' }] },
    { id:'uni_icecream', name:'樱桃霜杖', core:'crystal', coreName:'虚空结晶', charName:'冰冰', max:1,
      slots:{ weapon:{ hp:600, atk:180, def:0, magic:620, mana:100, crit:6, spd:0 } },
      tiers:[{ n:1, magicPct:0.25, desc:'法术伤害 +25%，冻结率 +10%' }] },
    { id:'uni_gamer', name:'像素手柄剑', core:'ore', coreName:'流光矿', charName:'像素', max:1,
      slots:{ weapon:{ hp:800, atk:460, def:0, magic:0, mana:0, crit:16, spd:20 } },
      tiers:[{ n:1, crit:8, desc:'暴击率 +8%，每 3 次攻击追加一段 30% 伤害' }] },
    { id:'uni_bookworm', name:'浮空书页披风', core:'tissue', coreName:'面巾纸', charName:'墨墨', max:1,
      slots:{ armor:{ hp:1600, atk:0, def:300, magic:120, mana:180, crit:0, spd:0 } },
      tiers:[{ n:1, allPct:0.06, desc:'全属性 +6%，战斗结束额外获得 1 页残卷' }] },
    { id:'uni_flower', name:'繁花藤环', core:'moss', coreName:'便便苔', charName:'花花', max:1,
      slots:{ head:{ hp:1300, atk:0, def:240, magic:180, mana:160, crit:0, spd:0 } },
      tiers:[{ n:1, manaPct:0.20, desc:'治疗量 +20%，免疫中毒' }] },
    { id:'uni_music', name:'音浪金琴', core:'shards', coreName:'塔碎片', charName:'音浪', max:1,
      slots:{ amulet:{ hp:900, atk:260, def:0, magic:260, mana:220, crit:6, spd:40 } },
      tiers:[{ n:1, atkPct:0.10, desc:'全队速度 +10%，每 3 回合获得 1 层急速' }] },
    { id:'uni_bee', name:'蜂翼机甲', core:'diamond', coreName:'钻石', charName:'齿轮', max:1,
      slots:{ armor:{ hp:2200, atk:360, def:420, magic:0, mana:0, crit:10, spd:30 } },
      tiers:[{ n:1, atkPct:0.15, desc:'攻击 +15%，每段附加 1% 最大生命真伤' }] },
    { id:'uni_cloud', name:'雷雨云护符', core:'essence', coreName:'精华', charName:'云云', max:1,
      slots:{ amulet:{ hp:1000, atk:0, def:180, magic:420, mana:260, crit:0, spd:20 } },
      tiers:[{ n:1, dmgReduce:0.10, desc:'受到伤害 -10%，开场全队获得 5% 护盾' }] },
    { id:'uni_moon', name:'月牙陨石杖', core:'crystal', coreName:'虚空结晶', charName:'月月', max:1,
      slots:{ weapon:{ hp:700, atk:160, def:0, magic:820, mana:200, crit:12, spd:0 } },
      tiers:[{ n:1, magicPct:0.30, desc:'法术伤害 +30%，满层时下一次技能必定暴击' }] }
  );
  EQUIP_ITEMS.push(
    { id:'uni_mocha', set:'uni_mocha', slot:'amulet', name:'暖炉咖啡盾', icon:itemPic('u_mocha'), need:16, craftOnly:true },
    { id:'uni_hotpot', set:'uni_hotpot', slot:'weapon', name:'九宫红汤锅', icon:itemPic('u_hotpot'), need:16, craftOnly:true },
    { id:'uni_icecream', set:'uni_icecream', slot:'weapon', name:'樱桃霜杖', icon:itemPic('u_icecream'), need:18, craftOnly:true },
    { id:'uni_gamer', set:'uni_gamer', slot:'weapon', name:'像素手柄剑', icon:itemPic('u_gamer'), need:22, craftOnly:true },
    { id:'uni_bookworm', set:'uni_bookworm', slot:'armor', name:'浮空书页披风', icon:itemPic('u_bookworm'), need:16, craftOnly:true },
    { id:'uni_flower', set:'uni_flower', slot:'head', name:'繁花藤环', icon:itemPic('u_flower'), need:22, craftOnly:true },
    { id:'uni_music', set:'uni_music', slot:'amulet', name:'音浪金琴', icon:itemPic('u_music'), need:22, craftOnly:true },
    { id:'uni_bee', set:'uni_bee', slot:'armor', name:'蜂翼机甲', icon:itemPic('u_bee'), need:28, craftOnly:true },
    { id:'uni_cloud', set:'uni_cloud', slot:'amulet', name:'雷雨云护符', icon:itemPic('u_cloud'), need:16, craftOnly:true },
    { id:'uni_moon', set:'uni_moon', slot:'weapon', name:'月牙陨石杖', icon:itemPic('u_moon'), need:28, craftOnly:true }
  );

  /* ===== 套装触发型独特机制（proc）=====
     每套满件后额外激活一个可结算的战斗机制，让 38 套穿起来手感不同。
     n=激活所需件数；t=机制类型；v=强度；label=图鉴展示文案。
     为保护塔层平衡：数值保守、同类 proc 只取最大值不叠加、lastStand 每场仅一次。 */
  var SET_PROC = {
    /* 基础 5 套 */
    starter:  { n:4, t:'regen',        v:0.01, label:'每次受击回复 1% 最大生命' },
    compress: { n:4, t:'shield',       v:0.12, label:'开场获得 12% 生命护盾，先于生命承伤' },
    gold:     { n:4, t:'coinRain',     v:6,    label:'每 5 回合撒下 6 枚便便币' },
    leech:    { n:4, t:'trueDmg',      v:0.01, label:'每次攻击附加 1% 最大生命真实伤害' },
    tissue:   { n:4, t:'dragonBreath', v:0.5,  label:'每 4 回合释放一次无视防御的法术爆发' },
    /* 23 套 os_* */
    os_classic:   { n:5, t:'lastStand',    v:0.15, label:'首次致命伤保留 1 血并回复 15% 生命' },
    os_gold:      { n:5, t:'coinRain',     v:8,    label:'每 5 回合撒下 8 枚便便币' },
    os_jade:     { n:5, t:'shield',       v:0.10, label:'开场获得 10% 生命护盾' },
    os_ice:      { n:5, t:'freeze',      v:0.10, label:'每次攻击 10% 概率冻结目标 1 回合' },
    os_grape:    { n:4, t:'chain',        v:0.20, label:'每 3 次攻击追加 20% 攻击力伤害' },
    os_lava:     { n:5, t:'burn',        v:0.08, label:'开场灼烧敌人，每回合流失攻击力 8% 持续 5 回合' },
    os_rainbow:  { n:5, t:'critNext',   v:0.25, label:'每 4 回合蓄力，下次攻击必定暴击' },
    os_shades:  { n:5, t:'critNext',   v:0.20, label:'每 4 回合蓄力，下次攻击必定暴击' },
    os_super:   { n:5, t:'lastStand',  v:0.20, label:'首次致命伤保留 1 血并回复 20% 生命' },
    os_candy:   { n:5, t:'regen',      v:0.02, label:'每次受击回复 2% 最大生命' },
    os_neon:    { n:5, t:'chain',      v:0.15, label:'每 3 次攻击追加 15% 攻击力伤害' },
    os_galaxy:  { n:5, t:'dragonBreath',v:0.6,  label:'每 4 回合吐息，造成 60% 攻击的无视防御伤害' },
    os_diamond: { n:5, t:'shield',     v:0.15, label:'开场获得 15% 生命护盾' },
    os_mecha:   { n:5, t:'shield',     v:0.18, label:'开场获得 18% 生命护盾' },
    os_dragon:  { n:5, t:'dragonBreath',v:0.7,  label:'每 4 回合龙息，造成 70% 攻击的无视防御伤害' },
    os_ghost:   { n:5, t:'lastStand',  v:0.18, label:'首次致命伤保留 1 血并回复 18% 生命' },
    os_popcorn: { n:4, t:'coinRain',   v:10,   label:'每 5 回合撒下 10 枚便便币' },
    os_bubble:  { n:4, t:'regen',      v:0.02, label:'每次受击回复 2% 最大生命' },
    os_clock:  { n:4, t:'chain',       v:0.18, label:'每 3 次攻击追加 18% 攻击力伤害' },
    os_magnet: { n:5, t:'trueDmg',     v:0.015,label:'每次攻击附加 1.5% 最大生命真实伤害' },
    os_mirror: { n:5, t:'shield',      v:0.12, label:'开场获得 12% 生命护盾' },
    os_orb:    { n:5, t:'dragonBreath',v:0.55, label:'每 4 回合释放星尘吐息' },
    os_void:   { n:5, t:'trueDmg',     v:0.02, label:'每次攻击附加 2% 最大生命真实伤害' },
    /* 10 套 uni_*（单件即成型，机制与装备描述一致） */
    uni_mocha:    { n:1, t:'regen',        v:0.02, label:'每次受击回复 2% 最大生命' },
    uni_hotpot:   { n:1, t:'burn',         v:0.06, label:'开场给全体敌人附加灼烧，每回合掉血' },
    uni_icecream:{ n:1, t:'freeze',       v:0.10, label:'每次攻击 10% 概率冻结目标 1 回合' },
    uni_gamer:    { n:1, t:'chain',        v:0.30, label:'每 3 次攻击追加一段 30% 伤害' },
    uni_bookworm: { n:1, t:'loot',         v:1, item:'towerdust', label:'每场胜利额外获得 1 份塔尘' },
    uni_flower:   { n:1, t:'poisonImmune', v:1,    label:'免疫中毒伤害' },
    uni_music:    { n:1, t:'chain',        v:0.15, label:'每 3 回合追加一次急速追击' },
    uni_bee:      { n:1, t:'trueDmg',      v:0.01, label:'每段攻击附加 1% 最大生命真伤' },
    uni_cloud:    { n:1, t:'shield',       v:0.05, label:'开场获得 5% 生命护盾' },
    uni_moon:     { n:1, t:'critNext',     v:1,    label:'每 4 回合蓄力，下一击必定暴击' }
  };
  function battleFoes(b) { return b && b.enemies ? b.enemies : (b ? [b] : []); }
  function foesAllDead(b) {
    var list = battleFoes(b);
    for (var i = 0; i < list.length; i++) if (list[i].hp > 0) return false;
    return true;
  }
  /* 战斗开始：初始化 proc 运行时状态（全部为临时字段，不写入存档） */
  function procInit(b, procs) {
    b.procs = procs || {};
    b.procStrike = 0; b.procTurn = 0; b.procLastUsed = false; b.procCritArmed = false;
    b.procShield = b.procs.shield ? Math.round(b.playerMaxHp * b.procs.shield) : 0;
    if (b.procShield > 0) b.log.push('护盾 · ' + b.procShield);
    if (b.procs.burn) battleFoes(b).forEach(function(e){ if (e.hp > 0) { e.procBurnTurns = 5; e.procBurnDmg = Math.max(1, Math.round(b.playerAtk * b.procs.burn)); } });
  }
  /* 玩家出手前：critNext 蓄力满则强制本次暴击 */
  function procBeforeStrike(b) {
    if (b.procs.critNext) {
      b.procTurn++;
      if (b.procTurn % 4 === 0) { b.procCritArmed = true; b.log.push('蓄力完成 · 下一击必暴'); }
    }
    if (b.procCritArmed) b.procForceCrit = true;
  }
  /* 玩家出手后：chain 追击 / trueDmg 真伤 / freeze 冻结；返回是否造成过额外伤害 */
  function procAfterStrike(b, target) {
    if (!target || target.hp <= 0) return false;
    var extra = 0, hit = false;
    b.procStrike = (b.procStrike || 0) + 1;
    if (b.procs.trueDmg) { extra += Math.max(1, Math.round(b.playerMaxHp * b.procs.trueDmg)); }
    if (b.procs.chain && b.procStrike % 3 === 0) { extra += Math.max(1, Math.round(b.playerAtk * b.procs.chain)); b.log.push('套装追击 · ' + Math.round(b.playerAtk * b.procs.chain)); }
    if (extra > 0) { target.hp -= extra; hit = true; }
    if (b.procs.freeze && Math.random() < b.procs.freeze && target.hp > 0) {
      target.procFrozen = 1; b.log.push('冻结 · ' + (target.name || '敌人') + ' 停滞 1 回合');
    }
    return hit;
  }
  /* 玩家受击：护盾优先吸收，返回实际扣血 */
  function procAbsorb(b, dmg) {
    if (!b.procShield || b.procShield <= 0) return dmg;
    var absorbed = Math.min(b.procShield, dmg);
    b.procShield -= absorbed; dmg -= absorbed;
    if (absorbed > 0) b.log.push('护盾吸收 ' + absorbed);
    return dmg;
  }
  /* 玩家受击后：regen 回血 */
  function procRegen(b) {
    if (b.procs.regen) {
      var heal = Math.max(1, Math.round(b.playerMaxHp * b.procs.regen));
      b.playerHp = Math.min(b.playerMaxHp, b.playerHp + heal);
      b.log.push('套装回复 · ' + heal);
    }
  }
  /* 致命伤判定：lastStand 每场一次保命，返回 true 表示免死 */
  function procLastStand(b) {
    if (b.procLastUsed || !b.procs.lastStand) return false;
    b.procLastUsed = true;
    b.playerHp = Math.max(1, Math.round(b.playerMaxHp * b.procs.lastStand));
    b.log.push('背水一战 · 保留 ' + b.playerHp + ' 生命');
    return true;
  }
  /* 每回合末：灼烧结算 / 龙息 / 撒币 / 冻结递减 */
  function procTurnEnd(b) {
    var extra = false;
    battleFoes(b).forEach(function(e){
      if (e.hp > 0 && e.procBurnTurns > 0) {
        e.hp -= e.procBurnDmg; e.procBurnTurns--; extra = true;
        b.log.push('灼烧 · ' + (e.name || '敌人') + ' -' + e.procBurnDmg);
      }
    });
    if (b.procs.dragonBreath && b.turn % 4 === 0) {
      var db = Math.max(1, Math.round(b.playerAtk * b.procs.dragonBreath));
      var foes = battleFoes(b).filter(function(e){ return e.hp > 0; });
      if (foes.length) {
        foes.forEach(function(e){ e.hp -= db; });
        extra = true;
        b.log.push('龙息 · 全体 -' + db + '（无视防御）');
      }
    }
    if (b.procs.coinRain && b.turn % 5 === 0) {
      addRaw(b.procs.coinRain);
      b.log.push('撒币 · +' + b.procs.coinRain + ' 便便');
    }
    return extra;
  }
  /* 冻结：目标本回合是否跳过攻击（消耗冻结层） */
  function procFrozen(e) {
    if (e && e.procFrozen > 0) { e.procFrozen--; return true; }
    return false;
  }
  /* 战斗胜利：loot 额外掉落 */
  function procLoot(b) {
    if (b.procs.loot && b.procs.lootItem) { addItem(b.procs.lootItem, b.procs.loot); b.log.push('套装掉落 · ' + b.procs.lootItem + ' ×' + b.procs.loot); }
  }

  /* ===== 机制怪物运行时：每回合护盾 / 回血 / 吸血 / 反伤 / 狂暴 / 爆发 / 中毒 ===== */
  /* 护盾与回血按敌人 atk 结算，与 TOWER_CLIMB 的平方攻击曲线同源，不会随三次方血量爆炸 */
  function foeTraitInit(e) {
    if (!e) return;
    var t = FOE_TRAITS[e.trait] || {};
    e.foeAegis = t.aegis ? Math.max(1, Math.round(e.atk * t.aegis)) : 0;
    e.foeShield = e.foeAegis;
    e.foeRegen = t.regen ? Math.max(1, Math.round(e.atk * t.regen)) : 0;
    e.foeDrain = t.drain || 0; e.foeThorns = t.thorns || 0;
    e.foeEnrage = t.enrage || 0; e.foeAssassin = t.assassin || 0;
    e.foePoison = t.poison || 0; e.foeLabel = t.label || '';
  }
  function foeMaxHp(e) { return e.baseHp || e.maxHp || e.hp; }
  function foeShieldRefresh(b) {
    battleFoes(b).forEach(function (e) { if (e.hp > 0) e.foeShield = e.foeAegis || 0; });
  }
  function foeShieldAbsorb(e, dmg, b) {
    if (!e.foeShield || e.foeShield <= 0) return dmg;
    var ab = Math.min(e.foeShield, dmg);
    e.foeShield -= ab; dmg -= ab;
    if (ab > 0 && b) b.log.push('怪物护盾 · 吸收 ' + ab);
    return dmg;
  }
  function foeRegenTick(e, b) {
    if (e.hp > 0 && e.foeRegen) {
      e.hp = Math.min(foeMaxHp(e), e.hp + e.foeRegen);
      if (b) b.log.push('怪物回血 · +' + e.foeRegen);
    }
  }
  function foeEnrageAtk(e, b) {
    var a = e.atk;
    if (e.foeEnrage && e.hp < foeMaxHp(e) * e.foeEnrage) { a = Math.round(a * 1.8); if (b) b.log.push('狂暴 · 攻击大幅提升'); }
    if (e.foeAssassin && b && b.turn % 4 === 0) { a = Math.round(a * e.foeAssassin); if (b) b.log.push('致命突袭 · 本回合爆发'); }
    return a;
  }
  function foeDrainTick(e, dmg, b) {
    if (e.foeDrain && dmg > 0 && e.hp > 0) {
      var h = Math.round(dmg * e.foeDrain);
      e.hp = Math.min(foeMaxHp(e), e.hp + h);
      if (b && h > 0) b.log.push('怪物吸血 · +' + h);
    }
  }
  function foeThornsTick(e, dmg, b) {
    if (e.foeThorns && dmg > 0 && b) {
      var r = Math.round(dmg * e.foeThorns);
      b.playerHp -= r;
      b.log.push('怪物反伤 · 你 -' + r);
    }
  }
  function foePoisonTick(e, b) { if (e.foePoison && b) { b.poison = 3; b.log.push('中毒 · 3 回合'); } }
  function foeTraitBadge(t) {
    if (!t || t === 'none' || !FOE_TRAITS[t]) return '';
    var tr = FOE_TRAITS[t];
    var hint = tr.hint ? '<div class="foe-hint">' + esc(tr.hint) + '</div>' : '';
    return '<span class="foe-trait">' + esc(tr.label) + '</span>' + hint;
  }

  var equipped = {};
  /* 快捷消耗：装备栏最下面的 2 个药水槽 + 2 个料理槽；只存物品 id，数量仍看背包 */
  var consumables = { potion1: '', potion2: '', food1: '', food2: '' };
  /* 自动用药预设：按战况自动使用快捷药水槽，是「针对性搭配」的执行抓手 */
  var autoPotion = { on: false, hpAt: 0.55, cleanse: true, mana: true, buff: true };
  function autoPotionFrom(v) {
    var o = { on: false, hpAt: 0.55, cleanse: true, mana: true, buff: true };
    if (!v || typeof v !== 'object') return o;
    o.on = !!v.on; o.cleanse = v.cleanse !== false; o.mana = v.mana !== false; o.buff = v.buff !== false;
    o.hpAt = Math.max(0.15, Math.min(0.95, numOf(v.hpAt) || 0.55));
    return o;
  }
  var equipLv = {};
  var equipV = 0;
  var equipLvRaw = null;       /* 读档时的原始强化表（含旧 id），迁移用，迁完丢弃 */              /* 装备数据版本：2 = 已按新 5 槽位 1~90 强化曲线迁过，不再重复迁移 */
  var EQUIP_V = 2;
  var LEGACY_EQUIP_MAP = {
    spoon:'n_weapon', tee:'n_armor', pants:'n_head', boots:'n_shoes',
    crown:'g_head', hat:'n_head', shades:'n_head', goggles:'n_head',
    sword:'g_weapon', hammer:'g_weapon', glove:'n_shoes', boxing:'d_weapon',
    lid:'c_amulet', mirror:'d_amulet', shorts:'n_shoes', sneaker:'d_shoes',
    scarf:'d_amulet', chain:'g_amulet', halo:'g_head', visor:'d_head',
    armor:'g_armor', aegis:'d_amulet', claw:'d_weapon', greaves:'d_armor',
    wings:'g_shoes', amulet:'d_amulet',
    c_sword:'c_weapon', c_armor:'c_armor', c_boots:'c_shoes', c_shield:'c_head',
    t_robe:'t_armor', t_tome:'t_weapon', t_helm:'t_head', t_gloves:'t_shoes',
    f_amulet:'n_amulet'
  };
  var LEGACY_SLOT_DEFAULT = { head:'n_head', face:'n_head', weapon:'n_weapon', body:'n_armor',
    shield:'n_amulet', hands:'n_shoes', legs:'n_head', feet:'n_shoes', trinket:'n_amulet' };
  function legacyEquipId(id, slot) {
    if (equipItemDef(id)) return id;
    return LEGACY_EQUIP_MAP[id] || LEGACY_SLOT_DEFAULT[slot] || '';
  }
  /* 老档判定：旧版装备 id（f_/t_ 系列）或旧槽位名（body/face/pants...）存在才需要迁移 */
  function equipNeedsLegacyMig(o) {
    var need = false;
    try {
      var bags = (o && o.items) || {};
      Object.keys(bags).forEach(function (k) { if (!equipItemDef(k) && LEGACY_EQUIP_MAP[k]) need = true; });
      var eq = (o && o.equipped) || {};
      Object.keys(eq).forEach(function (sl) {
        if (['weapon', 'armor', 'head', 'shoes', 'amulet'].indexOf(sl) < 0) need = true;
      });
    } catch (eM) {}
    return need;
  }
  function migrateLegacyEquipment() {
    var next = {};
    Object.keys(bagItems || {}).forEach(function (k) {
      var nid = LEGACY_EQUIP_MAP[k];
      if (nid && equipItemDef(nid)) next[nid] = (next[nid] || 0) + (Number(bagItems[k]) || 0);
      else next[k] = bagItems[k];
    });
    bagItems = next;
    var oldEq = equipped || {}, nextEq = {};
    Object.keys(oldEq).forEach(function (sl) {
      var oldId = oldEq[sl], nid = legacyEquipId(oldId, sl), it = equipItemDef(nid);
      if (!it) return;
      if (!nextEq[it.slot]) nextEq[it.slot] = nid;
      if (!bagItems[nid]) bagItems[nid] = 1;
    });
    equipped = nextEq;
    var oldLv = (equipLvRaw && Object.keys(equipLvRaw).length) ? equipLvRaw : (equipLv || {}), nextLv = {};
    Object.keys(oldLv).forEach(function (id) {
      var nid = legacyEquipId(id), it = equipItemDef(nid); if (!it) return;
      var lv = clampInt(1 + (clampInt(oldLv[id], 1, 10) - 1) * 9, 1, 90);
      nextLv[nid] = Math.max(nextLv[nid] || 1, lv);
    });
    equipLv = nextLv;
  }
  var EQUIP_MAX_LV = 90;
  var STARTER_SET = ['n_armor', 'n_head', 'n_shoes', 'n_amulet'];
  var STARTER_WEAPON = 'n_weapon';
  function equipItemDef(id) {
    for (var i = 0; i < EQUIP_ITEMS.length; i++) if (EQUIP_ITEMS[i].id === id) return EQUIP_ITEMS[i];
    return null;
  }
  function equipLevelCurve(lv) {
    lv = clampInt(lv || 1, 1, EQUIP_MAX_LV);
    var pts = [[1,0.027],[10,0.083],[30,0.217],[50,0.4],[70,0.667],[90,1]];
    for (var i = 1; i < pts.length; i++) {
      if (lv <= pts[i][0]) {
        var a = pts[i-1], b = pts[i], t = (lv - a[0]) / (b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      }
    }
    return 1;
  }
  function equipLvOf(id) { return clampInt(equipLv[id] || 1, 1, EQUIP_MAX_LV); }
  function equipStatsAt(it, lv) {
    if (!it) return { hp:0, atk:0, def:0, magic:0, mana:0, crit:0, spd:0 };
    var set = equipSetById(it.set), base = (set && set.slots && set.slots[it.slot]) || {};
    var m = equipLevelCurve(lv), out = {};
    var mul = EQUIP_STAT_MUL[it.set] || 1;
    ['hp','atk','def','magic','mana','spd'].forEach(function(k){ out[k] = Math.round((base[k] || 0) * m * mul); });
    out.crit = +(((base.crit || 0) * m * mul).toFixed(1));
    return out;
  }
  function equipStatText(it, lv) {
    var st = equipStatsAt(it, lv || equipLvOf(it.id)), out = [];
    if (st.hp) out.push('生+' + st.hp);
    if (st.atk) out.push('攻+' + st.atk);
    if (st.def) out.push('防+' + st.def);
    if (st.magic) out.push('法强+' + st.magic);
    if (st.mana) out.push('法力+' + st.mana);
    if (st.crit) out.push('暴击+' + st.crit + '%');
    if (st.spd) out.push('速度+' + st.spd);
    return out.join(' · ') || 'Lv.' + (lv || 1) + ' · 无加成';
  }
  function equipSetCount(set) {
    var n = 0;
    set && set.slots && EQUIP_SLOTS.forEach(function (sl) {
      var id = equipped[sl.id], it = equipItemDef(id);
      if (!it || it.set !== set.id || !equipUnlocked(it)) return;
      n++;
    });
    return n;
  }
  function equipSetDesc(id) {
    var set = equipSetFor(id); if (!set) return '';
    return set.name + ' ' + equipSetCount(set) + '/' + (set.max || 5) +
      (set.charName ? ' · 专属 ' + set.charName : '') + ' · ' +
      set.tiers.map(function(t){ return t.n + '件 ' + t.desc; }).join(' · ');
  }
  function equipUnlocked(it) { return !!it && bagCount(it.id) > 0; }
  function equippedCount(id) {
    var n = 0;
    Object.keys(equipped).forEach(function (sl) { if (equipped[sl] === id) n++; });
    return n;
  }
  function bagShowCount(id) {
    var c = bagCount(id);
    if (equipItemDef(id)) c -= equippedCount(id);
    return Math.max(0, c);
  }
  var EQUIP_DROPS = EQUIP_ITEMS.filter(function(it){ return !it.craftOnly; }).map(function(it){ return it.id; });
  function grantEquip(id, n, why) {
    var it = equipItemDef(id); if (!it) return false;
    addItem(id, n || 1);
    persist(); renderBagPanel(); renderEquipPanel();
    toast('获得装备 · ' + it.name + '（第 ' + (it.need || 100) + ' 档）' + (why ? ' · ' + why : ''));
    return true;
  }
  /* 装备综合强度：只用于掉落排序与「比当前强/弱」文案，不参与战斗结算 */
  function equipPower(it, elv) {
    if (!it) return 0;
    var st = equipStatsAt(it, elv || equipLvOf(it.id));
    return st.hp * 0.02 + st.atk + st.def * 0.8 + st.magic * 0.8 + st.mana * 0.1 + st.crit * 8 + st.spd * 2;
  }
  /* 挑战塔掉落档位：0 层 100 → 100 层 800，与 gearbox 的 need 语义对齐 */
  function equipDropCap(fi) {
    var f = Math.max(0, typeof fi === 'number' ? fi : 0);
    return Math.max(100, Math.min(800, 100 + Math.floor(f * 7)));
  }
  /* 旧逻辑只按数组顺序取第一件「未拥有」，need 形同虚设：
     前期连续掉 need=100 的弱装（普遍弱于新手套），高档位却要等层号取模轮到。
     现在按当前档位开放，优先给「比当前同槽位穿戴更强」的，其次同档最高，再取最强。 */
  function equipDropPick(fi) {
    var cap = equipDropCap(fi), cand = [];
    EQUIP_DROPS.forEach(function (id) {
      if (bagCount(id) > 0) return;
      var it = equipItemDef(id);
      if (!it || (it.need || 0) > cap) return;
      var cur = equipItemDef(equipped[it.slot]), pw = equipPower(it, equipLvOf(id));
      cand.push({ id: id, need: it.need || 0, power: pw,
        gain: pw - (cur ? equipPower(cur, equipLvOf(cur.id)) : 0) });
    });
    cand.sort(function (a, b) {
      var ua = a.gain > 0, ub = b.gain > 0;
      if (ua !== ub) return ua ? -1 : 1;
      if (b.need !== a.need) return b.need - a.need;
      return b.power - a.power;
    });
    return cand.length ? cand[0].id : null;
  }
  /* 多余装备的唯一出口：分解成所属套装的强化核心，回流到「制作台 · 强化」。
     保护：穿戴中的、新手套、唯一一件都不可分解；分解后清掉强化等级记录。 */
  function equipSalvageInfo(id) {
    var it = equipItemDef(id); if (!it) return null;
    var free = bagShowCount(id);
    if (free <= 0 || STARTER_SET.indexOf(id) >= 0 || id === STARTER_WEAPON) return null;
    var set = equipSetFor(id); if (!set || !set.core) return null;
    return { it: it, free: free, core: set.core, coreName: set.coreName,
      n: Math.max(2, Math.round((it.need || 100) / 100) * 2) };
  }
  function equipSalvage(id) {
    var info = equipSalvageInfo(id); if (!info) return false;
    if (gearLocked()) { gearBlock(); return false; }
    var def = bagItemDef(info.core);
    askConfirm('分解装备',
      '将失去 <b>' + esc(info.it.name) + '</b> ×1（可分解 ' + fmt(info.free) + ' 件），<br>' +
      '换回 ' + (def ? def.icon : '') + ' <b>' + esc(info.coreName) + ' ×' + info.n + '</b>。<br><br>' +
      '强化核心用于制作台「强化」页升级同套装装备。此操作不可撤销。',
      '分解 1 件', '再想想').then(function (ok) {
        if (!ok) return;
        var cur = equipSalvageInfo(id); if (!cur) return;
        takeItem(id, 1);
        addItem(cur.core, cur.n);
        if (bagCount(id) <= 0) delete equipLv[id];
        bagPopId = bagCount(id) > 0 ? id : null;
        bagPopQty = 1;
        persist(); renderBagPanel(); renderEquipPanel(); renderCraftPanel(); renderLive();
        toast('已分解 ' + cur.it.name + ' · 得 ' + cur.coreName + ' ×' + cur.n);
      });
    return true;
  }
  /* 与当前穿戴的强弱结论，给背包弹层用 */
  function equipVerdict(id) {
    var it = equipItemDef(id); if (!it) return '';
    var cur = equipItemDef(equipped[it.slot]);
    if (!cur) return '当前槽位空着 · 可直接穿上';
    var pw = equipPower(it, equipLvOf(id)), cw = equipPower(cur, equipLvOf(cur.id));
    if (pw > cw * 1.02) return '<b class="eq-better">比当前更强 · 建议换上</b>';
    if (pw < cw * 0.98) return '<span class="eq-worse">比当前稍弱 · 可分解换强化材料</span>';
    return '与当前相当 · 看套装效果决定';
  }
  function statText(it) { return equipStatText(it, equipLvOf(it.id)); }
  /* 新手套只进背包，不自动上身：让玩家自己在装备栏穿上，别一开局就 5 格全满 */
  function grantStarterSet(quiet, autoEquip) {
    var got = 0;
    STARTER_SET.forEach(function (id) {
      var it = equipItemDef(id); if (!it) return;
      if (bagCount(id) <= 0) { addItem(id, 1); got++; }
      if (autoEquip && !equipped[it.slot]) equipped[it.slot] = id;
    });
    if (got && !quiet) toast('新手套装已放进背包 · 去装备栏穿上');
    return got;
  }
  function grantStarterWeapon(quiet, autoEquip) {
    var it = equipItemDef(STARTER_WEAPON); if (!it) return 0;
    var got = 0;
    if (bagCount(STARTER_WEAPON) <= 0) { addItem(STARTER_WEAPON, 1); got = 1; }
    if (autoEquip && !equipped[it.slot]) equipped[it.slot] = STARTER_WEAPON;
    if (!quiet) toast(autoEquip ? '实习便勺已装上武器槽' : '实习便勺已放进背包 · 去装备栏穿上');
    return got;
  }
  function equipUpCost(id) {
    var lv = equipLvOf(id), set = equipSetFor(id); if (!set) return { poop:0, core:'', n:0 };
    var next = lv + 1, gate = { 10:5, 30:10, 50:20, 70:40, 90:80 }[next] || 0;
    return { poop: Math.round(500 * Math.pow(lv, 1.35) / 10) * 10, core: set.core, coreName: set.coreName, n: gate, gate: gate };
  }
  function equipNextGainText(id) {
    var it = equipItemDef(id); if (!it) return '';
    var lv = equipLvOf(id); if (lv >= EQUIP_MAX_LV) return '';
    var a = equipStatsAt(it, lv), b = equipStatsAt(it, lv + 1), out = [];
    ['hp','atk','def','magic','mana','crit','spd'].forEach(function (k) {
      var d = (b[k] || 0) - (a[k] || 0);
      if (!d) return;
      d = k === 'crit' ? +(d.toFixed(1)) : d;
      out.push(STAT_LABEL[k] + ' +' + d + (k === 'crit' ? '%' : ''));
    });
    return out.join(' · ');
  }
  function openEquipUp(id) {
    var it = equipItemDef(id), mask = $('equipUpMask'); if (!it || !mask) return;
    var elv = equipLvOf(id), cap = Math.min(EQUIP_MAX_LV, Math.max(1, lv || 1));
    var c = equipUpCost(id), gain = equipNextGainText(id);
    var coreOk = !c.n || bagCount(c.core) >= c.n, poopOk = rawPoop >= c.poop;
    var can = elv < cap && !gearLocked() && coreOk && poopOk;
    mask.innerHTML = '<div class="eum-card" role="dialog" aria-modal="true" aria-label="装备强化">' +
      '<button type="button" class="bag-pop-x" data-eum-close="1" aria-label="关闭">×</button>' +
      '<div class="eum-head"><span class="eum-ico">' + it.icon + '</span>' +
        '<div><b>' + it.name + '</b><span>Lv.' + elv + ' → Lv.' + Math.min(cap, elv + 1) + '</span></div></div>' +
      (gain ? '<div class="eum-gain">' + gain + '</div>' : '') +
      '<div class="eum-req"><b>材料</b>' +
        '<div class="eum-row"><span>' + itemPic('poop') + ' 便便</span><em>' + fmt(c.poop) + ' / 有 ' + fmt(rawPoop) + '</em></div>' +
        (c.n ? '<div class="eum-row"><span>' + (bagItemDef(c.core) ? bagItemDef(c.core).icon : '') + ' ' + c.coreName + '</span><em>' + c.n + ' / 有 ' + fmt(bagCount(c.core)) + '</em></div>' : '') +
      '</div>' +
      '<div class="eum-actions">' +
        '<button type="button" class="sm ghost" data-eum-close="1">取消</button>' +
        '<button type="button" class="sm" data-eum-confirm="' + id + '"' + (can ? '' : ' disabled') + '>' +
          (elv >= cap ? (cap >= EQUIP_MAX_LV ? '已满级' : '角色等级不足') : (!poopOk || !coreOk ? '材料不足' : '强化 1 级')) + '</button>' +
      '</div></div>';
    mask.classList.add('show');
  }
  function closeEquipUp() { var mask = $('equipUpMask'); if (mask) mask.classList.remove('show'); }
  var equipUpId = '';
  function bindEquipUp() {
    var mask = $('equipUpMask'); if (!mask) return;
    mask.addEventListener('click', function (e) {
      var t = e.target;
      if (t === mask) { closeEquipUp(); return; }
      if (t.closest('[data-eum-close]')) { closeEquipUp(); return; }
      var ok = t.closest('[data-eum-confirm]');
      if (ok) {
        var id = ok.getAttribute('data-eum-confirm');
        closeEquipUp();
        equipUpgrade(id);
      }
    });
  }
  function equipUpgrade(id) {
    if (gearLocked()) return gearBlock();
    var it = equipItemDef(id); if (!it) return;
    var cap = Math.min(EQUIP_MAX_LV, Math.max(1, lv || 1));
    if (equipLvOf(id) >= cap) return toast(cap >= EQUIP_MAX_LV ? '已经是满级了' : '装备等级不能超过角色等级');
    var c = equipUpCost(id);
    if (rawPoop < c.poop) return toast('便便不够 · 需要 ' + fmt(c.poop));
    if (c.n && bagCount(c.core) < c.n) return toast((c.coreName || c.core) + '不够 · 需要 ' + c.n);
    takeRaw(c.poop);
    if (c.n) takeItem(c.core, c.n);
    equipLv[id] = equipLvOf(id) + 1;
    persist(); renderEquipPanel(); renderTowerPanel(); renderStatPanel();
    if (typeof renderBagPanel === 'function') renderBagPanel();
    if (typeof renderCraftPanel === 'function') renderCraftPanel();
    sfxUnlock(); toast(it.name + ' 升到 Lv.' + equipLv[id]);
  }
  function equipBonus() {
    var res = { hp:0, atk:0, def:0, magic:0, mana:0, crit:0, spd:0,
      atkPct:0, hpPct:0, defPct:0, magicPct:0, manaPct:0, allPct:0,
      dmgReduce:0, lifeSteal:0, lowHpAtk:0, magicAmp:0, manaCostDown:0, manaRegen:0,
      slots:0, sets:[], procs:{}, procLabels:[] };
    EQUIP_SLOTS.forEach(function (sl) {
      var it = equipItemDef(equipped[sl.id]);
      if (!it || !equipUnlocked(it)) return;
      res.slots++;
      var st = equipStatsAt(it, equipLvOf(it.id));
      ['hp','atk','def','magic','mana','crit','spd'].forEach(function(k){ res[k] += st[k] || 0; });
    });
    res.sets = EQUIP_SETS.map(function (set) {
      var count = equipSetCount(set), active = [];
      set.tiers.forEach(function (tier) {
        if (count < tier.n) return;
        active.push(tier.n);
        ['atkPct','hpPct','defPct','magicPct','manaPct','allPct','dmgReduce','lifeSteal','lowHpAtk','magicAmp','manaCostDown','manaRegen','crit'].forEach(function(k){
          if (tier[k]) res[k] += tier[k];
        });
      });
      /* 满件激活独特机制：同类 proc 取最大值，避免多套叠加破坏平衡 */
      var pr = SET_PROC[set.id];
      if (pr && count >= pr.n) {
        if (pr.t === 'loot') { res.procs.loot = Math.max(res.procs.loot || 0, pr.v); res.procs.lootItem = pr.item; }
        else if (pr.t === 'poisonImmune') res.procs.poisonImmune = 1;
        else res.procs[pr.t] = Math.max(res.procs[pr.t] || 0, pr.v);
        res.procLabels.push({ set:set.name, t:pr.t, label:pr.label });
      }
      return { id:set.id, name:set.name, count:count, total:(set.max||5), tiers:set.tiers, active:active };
    });
    return res;
  }
  var PLAYER_MAX_LV = 90;
  /* 升级曲线：14 × n^1.7。系数从 10 提到 14，整体放缓约 40%，让每个系统有体验时间；1.7 次方保持增量平滑。
     老档按 bag 换算可能掉 0-2 级（测试环境可接受）；Lv20 门槛 1628 → 2280，全解锁从约 14 分钟拉到约 25 分钟。 */
  function need(n) { return Math.round(14 * Math.pow(n, 1.7)); }
  function levelFrom(n) { var l = 1; while (l < PLAYER_MAX_LV && n >= need(l)) l++; return l; }
  function currentVessel() {
    return VESSELS[Math.max(0, Math.min(VESSELS.length - 1, vesselLevel))];
  }
  /* 容器实际容量 = 当前档基准 + 入门研究「开窍」的永久 +2。
     判定（满桶/溢出/自动冲水/显示）一律走这里，避免「显示 7 坨却 5 坨就判满」。 */
  var WARMUP_CAP_BONUS = 2;
  function vesselCap(v) {
    var base = (v || currentVessel()).cap;
    return base + (tech.warmup ? WARMUP_CAP_BONUS : 0);
  }
  function vesselIndex(v) { var i = VESSELS.indexOf(v); return i < 0 ? 0 : i; }
  /* 容器阶段 → 场景氛围：陶器 / 卫浴 / 水域 / 深海 / 宇宙 */
  function sceneForVessel(i) { return i <= 2 ? 0 : i <= 7 ? 1 : i <= 12 ? 2 : i <= 16 ? 3 : 4; }
  var sceneTier = -1;
  function applyScene(force) {
    var t = sceneForVessel(clampInt(vesselLevel, 0, VESSELS.length - 1));
    if (!force && t === sceneTier) return;
    sceneTier = t;
    var g = $('game');
    if (!g) return;
    for (var i = 0; i < 5; i++) g.classList.remove('scene-' + i);
    g.classList.add('scene-' + t);
  }
  /* 便池视觉坨上限：与容器容量无关（cap 最大上亿，不能真画那么多）。
     到顶后不再新建 DOM，多出来的数量用 +N / 「N 坨待入袋」表达；
     已经落下的坨一直留着，只有冲水 / 重置账号 / 换存档才清。 */
  function visualCap(v) { return Math.min((v || currentVessel()).cap, PILE_MAX); }
  function trimZeros(s) { return s.indexOf('.') < 0 ? s : s.replace(/\.?0+$/, ''); }
  function fmt(n) {
    n = Math.floor(n) || 0;
    if (n < 10000) return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (n < 100000000) return trimZeros((n / 10000).toFixed(1)) + '万';
    if (n < 1000000000000) return trimZeros((n / 100000000).toFixed(2)) + '亿';
    return trimZeros((n / 1000000000000).toFixed(2)) + '万亿';
  }
  var landed = [], flyers = [], PILE_MAX = 60;
  function clampInt(v, min, max) { v = parseInt(v, 10); if (!isFinite(v)) v = min; return Math.max(min, Math.min(max, v)); }
  function loadSave() {
    try {
      var o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (o) {
        eventLog = normalizeEventLog(o.eventLog);
        offlineReports = normalizeOfflineReports(o.offlineReports);
        saveRev = clampInt(o.rev, 0, RES_MAX);
        bootSaveAt = numOf(o.updatedAt);
        saveAt = bootSaveAt;
        resetMarkerAt = numOf(o.resetAt);
        bag = clampInt(o.bag, 0, 1000000000000000);
        toilet = clampInt(o.toilet, 0, 1000000000000000);
        toiletBatches = [];
        if (Array.isArray(o.tb)) o.tb.forEach(function (b) {
          if (!b || !b.n || b.n <= 0) return;
          var sid = typeof b.s === 'string' && skinById(b.s).id === b.s ? b.s : 'classic';
          toiletBatches.push({ s: sid, n: clampInt(b.n, 1, RES_MAX), w: Math.max(1, numOf(b.w) || skinWorth(sid)) });
        });
        if (toilet > 0 && !toiletBatches.length) toiletBatches.push({ s: curSkin, n: toilet, w: skinWorth(curSkin) });
        trimToiletBatches();
        if (typeof o.skin === 'string' && skinById(o.skin).id === o.skin) {
          curSkin = o.skin;
          try { localStorage.setItem('ls_skin', curSkin); } catch (e) {}
        }
        if (o.skinOn !== undefined) {
          spiritOn = o.skinOn !== 0;
          try { localStorage.setItem('ls_skin_on', spiritOn ? '1' : '0'); } catch (e) {}
        }
        /* 老档没有 rawPoop：把当前累计便便作为可制作存量，不丢材料 */
        rawPoop = (o.rawPoop === undefined || o.rawPoop === null || o.rawPoop === '')
          ? bag : clampInt(numOf(o.rawPoop), 0, 1000000000000000);
        tech = {};
        if (o.tech && typeof o.tech === 'object') {
          TECH_NODES.concat(LEGACY_TECH_NODES).forEach(function (t) { if (o.tech[t.id]) tech[t.id] = true; });
        }
        recipeFlags = {};
        sysSeen = { tech: 0, craft: 0, spirit: 0 };
        if (o.ss && typeof o.ss === 'object') {
          sysSeen.tech = o.ss.tech ? 1 : 0; sysSeen.craft = o.ss.craft ? 1 : 0; sysSeen.spirit = o.ss.spirit ? 1 : 0;
        } else {
          /* 更新前的老档：系统早已开放，不要突然藏起来 */
          sysSeen = { tech: 1, craft: 1, spirit: 1 };
        }
        if (o.rf && typeof o.rf === 'object') Object.keys(o.rf).forEach(function (k) { if (o.rf[k]) recipeFlags[k] = true; });
        towerNpc = { gift: 0, stage: 0, claimed: {} };
        if (o.tn && typeof o.tn === 'object') {
          towerNpc.gift = o.tn.gift ? 1 : 0;
          towerNpc.stage = clampInt(o.tn.stage, 0, TOWER_NPC_QUESTS.length);
          if (o.tn.claimed && typeof o.tn.claimed === 'object') towerNpc.claimed = o.tn.claimed;
        } else if (!o.rf && !o.tn) {
          /* 改版前的老档：门票配方原本已开放，保留，不让更新把功能收走 */
          recipeFlags.towerkey1 = true; towerNpc.gift = 1; towerNpc.stage = TOWER_NPC_QUESTS.length;
        }
        techResearch = null; researchPending = false;
        if (o.research && typeof o.research === 'object' && o.research.id) {
          var rt = null; TECH_NODES.forEach(function (n) { if (n.id === o.research.id) rt = n; });
          if (rt && !tech[rt.id]) {
            techResearch = { id: rt.id, t0: numOf(o.research.t0) || Date.now(), dur: Math.max(5, numOf(o.research.dur) || researchDur(rt)) };
          }
        }
        researchPending = !!o.rp;
        actionQueue = [];
        if (Array.isArray(o.aq)) o.aq.forEach(function (a) {
          if (!a || !a.k || actionQueue.length >= queueCap()) return;
          if (a.k === 'craft' && recipeById(a.rid)) actionQueue.push({ k: 'craft', rid: a.rid, n: Math.max(1, numOf(a.n)), dur: Math.max(2, numOf(a.dur)), plan: !!a.plan });
          if (a.k === 'research' && techById(a.id) && !tech[a.id]) actionQueue.push({ k: 'research', id: a.id, dur: numOf(a.dur) || 0, paused: a.paused ? 1 : 0 });
          if (a.k === 'explore' && regionById(a.id)) actionQueue.push({ k: 'explore', id: a.id });
          if (a.k === 'tower' && typeof a.fIdx === 'number') actionQueue.push({ k: 'tower', fIdx: a.fIdx, opts: a.opts || {} });
        });
        /* 旧版独立研究队列 rq：迁移进统一 actionQueue，避免两套队列 */
        if (Array.isArray(o.rq)) o.rq.forEach(function (id) {
          if (actionQueue.length < queueCap() && techById(id) && !tech[id] && !researchQueued(id)) actionQueue.push({ k: 'research', id: id });
        });
        bagItems = {};
        if (o.items && typeof o.items === 'object') {
          Object.keys(o.items).forEach(function (k) {
            if (k !== 'poop' && /^[a-z0-9_-]+$/i.test(k)) bagItems[k] = clampInt(o.items[k], 0, 1000000000000000);
          });
        }
        loadResCounters(o);
        /* 璀璨独立成货币；老档把它当普通物品存着，这里接管并移除镜像格 */
        brilliant = clampInt(numOf(o.brilliant), 0, RES_MAX) || clampInt(numOf(bagItems.brilliant), 0, RES_MAX);
        delete bagItems.brilliant;
        skinGranted = null;
        if (o.acquired && typeof o.acquired === 'object') {
          skinGranted = {};
          Object.keys(o.acquired).forEach(function (k) {
            if (skinById(k).id === k && o.acquired[k]) skinGranted[k] = true;
          });
        }
        lifeCraft = 0; lifeBattle = 0; lifeExploreKills = 0; lifeBossRepeat = 0; lifeAutoMs = 0;
        if (o.life && typeof o.life === 'object') {
          lifeCraft = clampInt(o.life.craft, 0, RES_MAX);
          lifeBattle = clampInt(o.life.battle, 0, RES_MAX);
          lifeExploreKills = clampInt(o.life.exploreKills, 0, RES_MAX);
          lifeBossRepeat = clampInt(o.life.bossRepeat, 0, RES_MAX);
          lifeAutoMs = clampInt(o.life.autoMs, 0, RES_MAX);
        }
        if (o.sg && typeof o.sg === 'object') {
          signin.last = typeof o.sg.last === 'string' ? o.sg.last : '';
          signin.days = clampInt(o.sg.days, 0, 7);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(signin.last)) signin.last = '';
        } else if (bag > 0 || (o.quests && Object.keys(o.quests).length)) {
          /* 老档不补发前面几天的签到，从第 1 天开始，避免开局白拿一堆 */
          signin.days = 0; signin.last = '';
        }
        /* .119 回归礼包：按「最高档资格」继承，换设备也不会重复领同一档 */
        returnGift = { last:'', tier:'', pending:'' };
        if (o.rg && typeof o.rg === 'object') {
          returnGift.last = typeof o.rg.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.rg.last) ? o.rg.last : '';
          returnGift.tier = returnTierById(o.rg.tier) ? o.rg.tier : '';
          returnGift.pending = returnTierById(o.rg.pending) ? o.rg.pending : '';
        }
        /* .110 激励视频每日用量：非今天一律清零，防改本地时间刷奖励 */
        rewardDaily = { day: '', used: {} };
        if (o.rad && typeof o.rad === 'object' && o.rad.day === todayKey() && o.rad.used && typeof o.rad.used === 'object') {
          rewardDaily.day = o.rad.day;
          REWARD_SLOTS.forEach(function (s) { rewardDaily.used[s.id] = clampInt(o.rad.used[s.id], 0, s.limit); });
        }
        achClaimed = {};
        if (o.ach && typeof o.ach === 'object') {
          ACH_DEFS.forEach(function (a) { if (o.ach[a.id]) achClaimed[a.id] = true; });
        }
        weekly = freshWeekly();
        if (o.wk && typeof o.wk === 'object') {
          weekly.wk = typeof o.wk.wk === 'string' ? o.wk.wk : '';
          if (o.wk.base && typeof o.wk.base === 'object') {
            WEEK_BASE_KEYS.forEach(function (k) { weekly.base[k] = clampInt(o.wk.base[k], 0, RES_MAX); });
          }
          if (o.wk.claimed && typeof o.wk.claimed === 'object') {
            Object.keys(o.wk.claimed).forEach(function (k) { if (o.wk.claimed[k]) weekly.claimed[k] = true; });
          }
        }
        /* .121 节庆：档期 key 必须等于本月，跨月旧档直接重开基线并清空领取，防拿上月进度刷本月奖 */
        fest = { key: festKey(), base: freshFestBase(), claimed: {} };
        if (o.fst && typeof o.fst === 'object' && o.fst.key === festKey()) {
          if (o.fst.base && typeof o.fst.base === 'object') {
            FEST_BASE_KEYS.forEach(function (k) { fest.base[k] = clampInt(o.fst.base[k], 0, RES_MAX); });
          }
          if (o.fst.claimed && typeof o.fst.claimed === 'object') {
            Object.keys(o.fst.claimed).forEach(function (k) { if (o.fst.claimed[k]) fest.claimed[k] = true; });
          }
        }
        questClaimed = {};
        if (o.quests && typeof o.quests === 'object') {
          QUEST_DEFS.forEach(function (t) { if (o.quests[t.id]) questClaimed[t.id] = true; });
        }
        /* 旧档迁移：以前按累计便便/连击解锁的便灵，转成「已获得」，不没收；之后只认结伴 */
        if (!o.unlockV2) {
          if (!skinGranted) skinGranted = {};
          var legacyCombo = 0;
          try { legacyCombo = parseInt(localStorage.getItem('ls_combo_best') || '0', 10) || 0; } catch (e) {}
          SKINS.forEach(function (sk) {
            if (sk.id === 'classic') return;
            if ((sk.need && best >= sk.need) || (sk.needC && legacyCombo >= sk.needC)) skinGranted[sk.id] = true;
          });
        }
        equipLv = {};
        equipLvRaw = (o.equipLv && typeof o.equipLv === 'object') ? o.equipLv : null;
        if (o.equipLv && typeof o.equipLv === 'object') {
          Object.keys(o.equipLv).forEach(function (k) {
            if (equipItemDef(k)) equipLv[k] = clampInt(o.equipLv[k], 1, 90);
          });
        }
        try { if (localStorage.getItem(TUT_DONE_KEY) === '1') tutDone = true; } catch (e) {}
        if (o.tutDone) markTutDone();
        if (typeof o.tutStep === 'number') tutStep = clampInt(o.tutStep, 0, 8);
        if (!tutDone && bag > 2000) markTutDone();   /* 老玩家不打扰，并记住已经完成过 */
        constelMap = {};
        if (o.constel && typeof o.constel === 'object') {
          Object.keys(o.constel).forEach(function (k) {
            if (skinById(k).id === k) constelMap[k] = clampInt(o.constel[k], 0, 6);
          });
        }
        spiritLvMap = {};
        if (o.spiritLv && typeof o.spiritLv === 'object') {
          Object.keys(o.spiritLv).forEach(function (k) {
            if (skinById(k).id === k) spiritLvMap[k] = clampInt(o.spiritLv[k], 1, SPIRIT_MAX);
          });
        }
        equipped = {};
        if (o.equipped && typeof o.equipped === 'object') {
          Object.keys(o.equipped).forEach(function (s) { equipped[s] = o.equipped[s]; });
        }
        if (o.equipV !== EQUIP_V && equipNeedsLegacyMig(o)) migrateLegacyEquipment();
        equipV = EQUIP_V;
        consumables = { potion1: '', potion2: '', food1: '', food2: '' };
        if (o.consumables && typeof o.consumables === 'object') {
          Object.keys(consumables).forEach(function (k) { if (typeof o.consumables[k] === 'string') consumables[k] = o.consumables[k]; });
        }
        autoPotion = autoPotionFrom(o.autoPotion);
        if (typeof o.vesselLevel === 'number') {
          vesselLevel = clampInt(o.vesselLevel, 0, VESSELS.length - 1);
        } else {
          /* 老档没有档位：默认蹲坑，但至少选一个装得下现有坨数的档，避免刷新丢屎 */
          vesselLevel = 0;
          while (vesselLevel + 1 < VESSELS.length && vesselCap() < toilet) vesselLevel++;
        }
        /* 老档只有 vesselLevel：补齐对应容器科技，避免科技树显示未解锁但容器已升级 */
        for (var vi = 1; vi <= vesselLevel; vi++) tech['vessel_' + vi] = true;
        /* 反过来：有容器科技却没档位时，按最高已解锁档补齐 */
        for (var vj = VESSELS.length - 1; vj >= 1; vj--) {
          if (tech['vessel_' + vj]) { vesselLevel = Math.max(vesselLevel, vj); break; }
        }
        if (typeof o.autoOn === 'boolean') autoOn = o.autoOn;
        if (typeof o.lastAutoAt === 'number' && isFinite(o.lastAutoAt) && o.lastAutoAt > 0) lastAutoAt = o.lastAutoAt;
        if (typeof o.autoOfflineMs === 'number') autoOfflineMs = cfgNum(o.autoOfflineMs, autoOfflineMs, 0, 604800000);
        /* 老档可能点过离线卡里的免费升级：按已有上限补科技，避免同一档重复解锁 */
        IDLE_TECH_NODES.forEach(function (t) {
          if (autoOfflineMs >= t.offlineMs) tech[t.id] = true;
          else if (tech[t.id]) autoOfflineMs = Math.max(autoOfflineMs, t.offlineMs);
        });
        holdSince = (typeof o.holdSince === 'number' && isFinite(o.holdSince) && o.holdSince > 0) ? o.holdSince : 0;
        if (o.daily && typeof o.daily === 'object' && o.daily.date === todayKey()) {
          var d = o.daily;
          ['craft', 'fullFlush', 'combo', 'autoFlush', 'flavor', 'variety', 'sell'].forEach(function (k) {
            daily[k] = clampInt(d[k], 0, 1000000);
          });
          daily.flavorBy = (d.flavorBy && typeof d.flavorBy === 'object') ? d.flavorBy : {};
          daily.plan = (d.plan && Array.isArray(d.plan) && d.plan.length) ? d.plan : null;
          daily.bonusClaimed = !!d.bonusClaimed;
          /* 老档当天进度：旧「冲水」折算到「满桶冲水」，避免刷新后白做 */
          if (!daily.fullFlush && typeof d.flush === 'number') {
            daily.fullFlush = Math.min(clampInt(d.flush, 0, 1000000), 2);
          }
          daily.claimed = {};
          if (d.claimed && typeof d.claimed === 'object') {
            Object.keys(d.claimed).forEach(function (k) { daily.claimed[k] = !!d.claimed[k]; });
            if (d.claimed.flush) daily.claimed.fullFlush = true;
          }
        }
      }
      if (o) {
        RB = rbFromSave(o.rb);
        /* 挑战塔进度与进行态：本地加载也要读回来，否则刷新即丢（含塔层/星级/进行中的战斗） */
        towerBest = clampInt(o.towerBest || 0, 0, TOWER_CLIMB.length);
        towerStars = clampInt(o.towerStars || 0, 0, 999999);
        towerCleared = {};
        if (o.towerClimb && o.towerCleared && typeof o.towerCleared === 'object') {
          Object.keys(o.towerCleared).forEach(function (k) {
            if (/^\d+$/.test(k) && o.towerCleared[k]) towerCleared[+k] = true;
          });
        } else if (!o.towerClimb) {
          /* 塔改成独立楼层表，旧的层号对不上，老档塔进度一次性清零（星级与首次通关奖励保留） */
          towerBest = 0;
        }
        var tfl = o.towerFight;
        if (tfl && typeof tfl === 'object' && numOf(tfl.hp) > 0 && numOf(tfl.playerHp) > 0 &&
            (numOf(tfl.floor) >= 0) && (numOf(tfl.floor) < TOWER_FLOORS.length || tfl.floorObj)) {
          towerBattle = tfl; towerPendingResume = true;
        }
        try {
          if (o.wish && typeof o.wish === 'object') {
            wishPity = clampInt(o.wish.pity || 0, 0, 39);
            wishTotal = clampInt(o.wish.total || 0, 0, 9999999);
          }
          if (o.explore && typeof o.explore === 'object') {
            exploreData.progress = o.explore.pro || {};
            exploreData.kills = o.explore.kills || {};
            exploreData.boss = o.explore.boss || {};
            exploreData.gather = o.explore.gather || {};
            exploreData.events = o.explore.events || {};
            exploreData.region = o.explore.region || '';
            exploreData.autoOn = !!o.explore.autoOn;
            exploreData.lastAt = clampInt(numOf(o.explore.lastAt), 0, Date.now());
            exploreData.bossDaily = normalizeBossDaily(o.explore.bossDaily);
            exploreQueue = (o.explore.queue || []).filter(function (id) { return !!regionById(id); }).slice(0, 3);
          }
          if (o.jobs && o.jobs.length) {
            craftJobs = o.jobs.filter(function (j) { return j && recipeById(j.r); }).slice(0, 1).map(function (j) {
              return { rid: j.r, n: clampInt(j.n, 1, 999), dur: cfgNum(j.d, 4, 1, 300), t0: clampInt(j.t || 0, 0, Date.now()), plan: !!j.p };
            });
          }
          craftPlan = normalizeCraftPlan(o.craftPlan);
          if (o.npc && typeof o.npc === 'object') { npcData = o.npc; npcRollover(); }
        } catch (e2) {}
      }
    } catch (e) {}
    var oldBest = localBest();                 /* 旧版单局最高分迁移为背包起始值，不丢老进度 */
    if (oldBest > bag) bag = oldBest;
    if (rawPoop < bag && !localStorage.getItem(SAVE_KEY)) rawPoop = bag;  /* 全新档兜底 */
    if (skinGranted === null && !localStorage.getItem(SAVE_KEY)) skinGranted = {};
    /* 全新档不再自动发装备：新手套由引导/签到发出，玩家自己穿上，避免一打开装备栏就满格 */
    if (bag > 0) setLocalBest(bag);
    toilet = clampInt(toilet, 0, currentVessel().cap + WARMUP_CAP_BONUS);   /* 脏数据兜底：宽松上限，避免读档晚于 tech 加载时误删开窍 +2 */
    Object.keys(equipped).forEach(function (s) {
      if (!equipUnlocked(equipItemDef(equipped[s]))) delete equipped[s];
    });
    best = bag;
    lv = levelFrom(bag);
    if (o && !o.rgmV) migrateRecipeGates();   /* 老档一次性补正梯度前置，绝不锁回已能做的配方 */
  }
  /* 完整存档对象：本地落盘与云端 savePush 共用同一份，保证两边一致 */
  /* 塔战斗进行态（刷新后能接着打，不用重扣门票） */
  function towerFightSnap() {
    if (!towerBattle || towerBattle.ended) return null;
    if (towerBattle.hp <= 0 || towerBattle.playerHp <= 0) return null;
    var o;
    try { o = JSON.parse(JSON.stringify(towerBattle)); } catch (e) { return null; }
    if (o && o.log && o.log.length > 8) o.log = o.log.slice(-8);
    return o;
  }
  function buildSaveObj() {
    return { v: 4, rev: saveRev, updatedAt: saveAt, resetAt: resetMarkerAt, bag: bag, toilet: toilet, vesselLevel: vesselLevel,
      autoOn: autoOn, lastAutoAt: lastAutoAt,
      tb: toiletBatches.map(function (b) { return { s: b.s, n: b.n, w: b.w }; }), autoOfflineMs: autoOfflineMs, holdSince: holdSince,
      food: { n: foodBuff.name, m: foodBuff.mult, s: foodBuff.start, u: foodBuff.until },
      jobs: craftJobs.map(function (j) { return { r: j.rid, n: j.n, d: j.dur, t: j.t0, p: j.plan ? 1 : 0 }; }),
      items: bagItems, equipped: equipped, equipLv: equipLv, equipV: EQUIP_V, spiritLv: spiritLvMap, constel: constelMap,
      consumables: consumables, autoPotion: autoPotion,
      skin: curSkin, skinOn: spiritOn ? 1 : 0,
      unlockV2: true, tutDone: tutDone ? 1 : 0, tutStep: tutStep, rawPoop: rawPoop, tech: tech,
      rf: recipeFlags, tn: { gift: towerNpc.gift ? 1 : 0, stage: towerNpc.stage, claimed: towerNpc.claimed },
      ss: { tech: sysSeen.tech ? 1 : 0, craft: sysSeen.craft ? 1 : 0, spirit: sysSeen.spirit ? 1 : 0 }, daily: daily,
      brilliant: brilliant, acquired: skinGranted, quests: questClaimed,
      life: { craft: lifeCraft, battle: lifeBattle, exploreKills: lifeExploreKills, bossRepeat: lifeBossRepeat, autoMs: lifeAutoMs },
      sg: { last: signin.last, days: signin.days },
      rg: { last: returnGift.last, tier: returnGift.tier, pending: returnGift.pending },
      rad: { day: rewardDaily.day, used: rewardDaily.used },
      ach: achClaimed, wk: weekly, fst: fest, rgmV: 1,
      towerClimb: true, towerBest: towerBest, towerStars: towerStars, towerCleared: towerCleared, towerFight: towerFightSnap(),
      explore: { pro: exploreData.progress, kills: exploreData.kills, boss: exploreData.boss, gather: exploreData.gather,
        events: exploreData.events || {}, region: exploreData.region, queue: exploreQueue.slice(),
        autoOn: !!exploreData.autoOn, lastAt: clampInt(numOf(exploreData.lastAt), 0, RES_MAX), bossDaily: normalizeBossDaily(exploreData.bossDaily) },
      craftPlan: { rid: craftPlan.rid, left: craftPlan.left, done: craftPlan.done },
      npc: npcData,
      research: techResearch ? { id: techResearch.id, t0: techResearch.t0, dur: techResearch.dur } : null,
      rq: [], rp: researchPending ? 1 : 0,
      aq: actionQueue.map(function (a) { return a.k === 'craft' ? { k: a.k, rid: a.rid, n: a.n, dur: a.dur, plan: a.plan ? 1 : 0 } : a.k === 'research' ? { k: a.k, id: a.id, dur: a.dur || 0, paused: a.paused ? 1 : 0 } : a.k === 'explore' ? { k: a.k, id: a.id } : { k: 'tower', fIdx: a.fIdx, opts: a.opts }; }),
      wish: { pity: wishPity, total: wishTotal },
      eventLog: eventLog.slice(-EVENT_LOG_MAX), offlineReports: offlineReports.slice(-OFFLINE_REPORT_MAX),
      rb: RB,
      res: { earned: resEarned, spent: resSpent, itemEarned: itemEarned, itemSpent: itemSpent } };
  }
  var storageWarned = false;

  /* ===== .120 存档导出 / 导入字符串：玩家自主备份，存档根治 L2 的最后一环 =====
     格式 LS1.<校验和>.<base64(JSON)>。校验和只是防「复制漏了一半」，不是防篡改——
     存档本来就在玩家本机，导入仍走 migrateSave/selfHealSave 全套自愈。 */
  var SAVE_CODE_PREFIX = 'LS1.';
  var SAVE_BACKUP_KEY = 'ls_save_backup_v1';
  var SAVE_CODE_MAX = 2000000;         /* 2MB 上限，挡住误粘整页文本 */
  function saveCodeChecksum(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h.toString(36);
  }
  function exportSaveCode() {
    var json = JSON.stringify(buildSaveObj());
    /* 先 UTF-8 编码再 btoa，直接 btoa 中文会抛 InvalidCharacterError */
    var bytes = unescape(encodeURIComponent(json));
    var b64 = btoa(bytes);
    return SAVE_CODE_PREFIX + saveCodeChecksum(b64) + '.' + b64;
  }
  function importSaveCode(code) {
    var raw = String(code || '').trim();
    if (!raw || raw.length > SAVE_CODE_MAX) return { ok:false, msg:'存档码为空或过长' };
    if (raw.indexOf(SAVE_CODE_PREFIX) !== 0) return { ok:false, msg:'存档码格式不对（应以 LS1. 开头）' };
    var rest = raw.slice(SAVE_CODE_PREFIX.length);
    var dot = rest.indexOf('.');
    if (dot < 1) return { ok:false, msg:'存档码缺少校验段，可能复制不完整' };
    var sum = rest.slice(0, dot), b64 = rest.slice(dot + 1);
    if (!b64 || saveCodeChecksum(b64) !== sum) return { ok:false, msg:'存档码校验失败，请重新完整复制' };
    var json;
    try { json = decodeURIComponent(escape(atob(b64))); } catch (e) { return { ok:false, msg:'存档码内容无法解码' }; }
    var d;
    try { d = JSON.parse(json); } catch (e) { return { ok:false, msg:'存档码内容不是有效存档' }; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return { ok:false, msg:'存档码内容不是有效存档' };
    var o = selfHealSave(migrateSave(d));
    if (!o || numOf(o.v) < 4 || numOf(o.bag) <= 0 && numOf(o.rev) <= 0) return { ok:false, msg:'存档码里没有有效进度' };
    return { ok:true, save:o, bag:numOf(o.bag), rev:numOf(o.rev), at:numOf(o.updatedAt) };
  }
  /* ===== 公开资料：登录后把昵称/便灵/战力/最高分/爬塔层推上去，别人点名字能看 ===== */
  var profileAt = 0;
  function profileSoon(force) {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud()) return;
    if (!cloudUser()) return;
    if (identityBroken) return;            /* .115 L0：身份未确认不推初始模板资料 */
    if (!force && Date.now() - profileAt < 900000) return;
    profileAt = Date.now();
    var sk = spiritSkill(curSkin);
    CloudAuth.profilePush({
      name: cloudUser(), skin: curSkin, lv: spiritLv(curSkin),
      atk: playerStat('atk'), hp: playerStat('hp'), def: playerStat('def'),
      best: best, tower: towerBest
    });
  }

  function persist() {
    saveRev = clampInt(saveRev + 1, 0, RES_MAX);
    saveAt = Date.now();
    var payload = buildSaveObj();
    var ok = false;
    try {
      var txt = JSON.stringify(payload);
      localStorage.setItem(SAVE_KEY, txt);
      ok = (localStorage.getItem(SAVE_KEY) || '').length >= txt.length - 2;
    } catch (e) { ok = false; }
    if (!ok && !storageWarned) {
      storageWarned = true;
      toast('本机存储不可用，进度已交给云端，别急着清缓存');
    }
    setLocalBest(bag);
    cloudSaveSoon();
    profileSoon();
  }

  /* ============================================================
     3. 画布与粒子
     ============================================================ */
  var stage = $('stage'), poop = $('poop'), shadowEl = $('charShadow'), gameEl = $('game');
  var lastFade = -1;
  var RV = [0.0, 0.07, 0.20, 0.38];   /* t4 先出土，往上依次冒出；前段长全、留时间展示完整形态 */
  var RSPAN = [0.12, 0.20, 0.22, 0.24];
  var fx = $('fx'), bgfx = $('bgfx');
  var fx2d = fx.getContext('2d'), bg2d = bgfx.getContext('2d');
  var CW = 0, CH = 0, DPR = 1;
  var parts = [], bubs = [];
  /* 粒子贴图（AI 生成的发光火星与星芒），加载好之前自动退回程序绘制的圆点 */
  var SPR = {};
  (function () {
    ['fx_ember', 'fx_star', 'fx_mist'].forEach(function (k) {
      var im = new Image();
      im.onload = function () { SPR[k] = im; };
      im.src = 'assets/art/' + k + '.webp' + '?v=149';
    });
  })();

  function fitCanvas() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.75);
    var r = stage.getBoundingClientRect();
    CW = Math.round(r.width); CH = Math.round(r.height);
    [[fx, fx2d], [bgfx, bg2d]].forEach(function (p) {
      p[0].width = Math.round(CW * DPR); p[0].height = Math.round(CH * DPR);
      p[0].style.width = CW + 'px'; p[0].style.height = CH + 'px';
      p[1].setTransform(DPR, 0, 0, DPR, 0, 0);
    });
    if (!bubs.length) seedBubbles();
  }
  function seedBubbles() {
    bubs = [];
    for (var i = 0; i < 12; i++) {
      bubs.push({
        x: Math.random() * CW, y: Math.random() * CH,
        r: 1.6 + Math.random() * 4.2,
        vy: 6 + Math.random() * 16,
        a: .16 + Math.random() * .3,
        ph: Math.random() * 6.28
      });
    }
  }
  function anchor() {
    var r = stage.getBoundingClientRect();
    return { x: r.width / 2, y: r.height * 0.52 };
  }
  /* 同一渲染帧复用一次几何读数：氛围粒子 / 小动作每帧最多十几次强制布局 → 2 次 */
  var rectFrame = -1, cachedPR = null, cachedSR = null;
  function frameRects() {
    if (rectFrame !== tsec) {
      rectFrame = tsec;
      cachedPR = poop.getBoundingClientRect();
      cachedSR = stage.getBoundingClientRect();
    }
    return { pr: cachedPR, sr: cachedSR };
  }
  /* 粒子预算收紧到 160：连挤时旧上限 250 会让每帧 canvas 绘制成本翻倍 */
  function push(p) { if (parts.length > 160) parts.shift(); parts.push(p); }

  function ring(x, y, r, color, w, grow, fade) {
    push({ t: 'ring', x: x, y: y, s: r, gs: grow || 210, w: w || 4,
           a: 1, f: fade || 1.5, r: 0, rv: 0, c: color, g: 0, vx: 0, vy: 0 });
  }
  function drops(x, y, skin, n, power) {
    power = power || 1;
    /* n 才是数量（旧版只按 power 随机，传进来的 n 被忽略，连挤时会越堆越多） */
    var cnt = RM ? 2 : Math.max(1, Math.min(Math.round(n || 4), 16));
    for (var i = 0; i < cnt; i++) {
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.1;
      var sp = (60 + Math.random() * 190) * power;
      push({ t: 'drop', x: x + (Math.random() - .5) * 24, y: y + 6,
             vx: Math.cos(ang) * sp * 1.5, vy: Math.sin(ang) * sp,
             g: 460, s: 2.4 + Math.random() * 4.2, r: 0, rv: (Math.random() - .5) * 14,
             a: .95, f: 1.0 + Math.random() * .5, c: Math.random() > .45 ? skin.body : skin.dark });
    }
  }
  function sparks(x, y, skin, n, power) {
    power = power || 1;
    var cnt = RM ? 2 : (3 + Math.floor(Math.random() * 3)) * power;
    for (var i = 0; i < cnt; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = (70 + Math.random() * 210) * power;
      push({ t: 'star', x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * .8,
             g: 120, s: 3 + Math.random() * 5, r: Math.random() * 3, rv: (Math.random() - .5) * 10,
             a: 1, f: 1.6, c: 'rgba(255,240,200,.95)', gs: 0 });
    }
  }
  /* 挤压瞬间：按当前便便的性格崩一把粒子（岩浆是火星，钻石是碎钻） */
  function skinBurstFx(x, y, power) {
    var s = skinById(curSkin), cfg = SKIN_FX[s.id];
    var kind = cfg ? cfg.type : 'star';
    var cols = cfg ? cfg.cols : ['#FFF6DC'];
    var rs = burstScale();
    var n = RM ? 4 : Math.round((8 + (power || 1) * 6) * rs);
    for (var i = 0; i < n; i++) {
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.3;
      var sp = (90 + Math.random() * 200) * (0.7 + (power || 1) * 0.6);
      push({
        t: kind === 'ember' ? 'ember' : 'star',
        x: x + (Math.random() - .5) * 34, y: y + (Math.random() - .5) * 18,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * .8,
        g: kind === 'ember' ? -50 : 150,
        s: 2 + Math.random() * 3, r: Math.random() * 3, rv: (Math.random() - .5) * 9,
        a: 1, f: 1.25, c: cols[(Math.random() * cols.length) | 0], gs: 0
      });
    }
    /* 身份粒子：每坨便便自己的标志物，从身体里迸出去（代替画在身上的装饰） */
    if (!RM) {
      var sig = cfg && cfg.signature ? cfg.signature : 'star';
      var sigN = 2 + skinRarity(curSkin);
      for (var k = 0; k < sigN; k++) {
        var ang2 = -Math.PI / 2 + (Math.random() - .5) * 2.6;
        var sp2 = 120 + Math.random() * 150;
        push({
          t: sig, x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 16,
          vx: Math.cos(ang2) * sp2, vy: Math.sin(ang2) * sp2 * .72,
          g: sig === 'ember' ? -70 : 90,
          s: 5 + Math.random() * 5, r: Math.random() * 3, rv: (Math.random() - .5) * 8,
          a: 1, f: 1.1, c: cols[(Math.random() * cols.length) | 0], gs: 0
        });
      }
    }
    drops(x, y, s, 3, power || 1);
  }

  function confetti(x, y, n) {
    var cols = ['#E9A33C', '#D9433F', '#5CB48A', '#8CCDEC', '#A88BD8', '#FFE08A'];
    for (var i = 0; i < (RM ? 8 : n); i++) {
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.4;
      var sp = 180 + Math.random() * 300;
      push({ t: 'conf', x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
             g: 520, s: 4 + Math.random() * 5, r: Math.random() * 3, rv: (Math.random() - .5) * 18,
             a: 1, f: .85, c: cols[i % cols.length] });
    }
  }

  function drawStar(g, s) {
    g.beginPath();
    g.moveTo(0, -s);
    g.quadraticCurveTo(s * .18, -s * .18, s, 0);
    g.quadraticCurveTo(s * .18, s * .18, 0, s);
    g.quadraticCurveTo(-s * .18, s * .18, -s, 0);
    g.quadraticCurveTo(-s * .18, -s * .18, 0, -s);
    g.closePath();
    g.fill();
  }

  /* ============================================================
     4. 弹簧：角色的形变全部由物理驱动
     ============================================================ */
  var ch = { sx: 1, sy: 1, vx: 0, vy: 0, rot: 0, vr: 0 };
  var shake = 0, tsec = 0, lastT = 0, pile = 0, drop = 0, lastPile = -1, lastM = -1;
  /* 长按挤压：pq = 当前这一节的挤出进度(0~1)，按住涨、松手退；pile = 已经挤出来并落定的部分 */
  var pressing = false, pq = 0, lastGrow = -1, gaugeEl = null, gaugeFill = null;
  var liveBurst = 0, liveEl = null, segEls = [], liveCl = 0, gSm = 0, lastCl = '', segKick = 0, lkY = [0, 0, 0, 0], lkV = [0, 0, 0, 0], fxAcc = 0, dripAcc = 0, actAcc = 0, actBeat = 0, chargeEl = $('charge'), chargeFill = $('chargeFill');
  /* 每种便便的小动作：岩浆喷火星、冰霜呼冷气、龙身扭动 … */
  var SKIN_ACT = {
    lava:   { kind: 'fire', every: 2.6, n: 7 },
    dragon: { kind: 'fire', every: 3.0, n: 5, sway: 1.6 },
    ice:    { kind: 'frost', every: 2.4, n: 6 },
    snow:   { kind: 'frost', every: 3.0, n: 5 },
    ocean:  { kind: 'frost', every: 3.2, n: 5 },
    void:   { kind: 'fire', every: 2.4, n: 6 },
    neon:   { kind: 'fire', every: 2.2, n: 6 },
    galaxy: { kind: 'frost', every: 2.8, n: 5 },
    mecha:  { kind: 'fire', every: 3.4, n: 4 }
  };
  var T = [], waveQ = [];
  var pageHidden = false, frameSkip = 0, tierSkip = 0, topDeco = null, tops = [999, 999, 999, 999];
  var rarEl = null, gglEl = null;
  document.addEventListener('visibilitychange', function () {
    pageHidden = document.hidden;
    lastT = 0;
    if (!document.hidden) {
      maybeShowOfflineCard(autoTick(true));   /* 回前台：补算 + 弹结算卡，不靠被暂停的 rAF */
      exploreSettleOffline(Date.now(), false);
    }
  });

  /* 四段软体骨架：越往上弹簧越软、迟滞越大 → 形变像波一样从堆底传到尖 */
  var RIG = [
    { sel: '.t4', origin: 202, rest: 0,  amp: 0.6, k: 0.36, dp: 0.84, sway: 0.10,  sl: 0.86, lim: 6 },
    { sel: '.t3', origin: 156, rest: 6,  amp: 1.0, k: 0.28, dp: 0.87, sway: 0.08,  sl: 0.87, lim: 11 },
    { sel: '.t2', origin: 118, rest: 12, amp: 1.4, k: 0.22, dp: 0.89, sway: 0.06,  sl: 0.88, lim: 15 },
    { sel: '.t1', origin: 88,  rest: 18, amp: 1.8, k: 0.17, dp: 0.90, sway: 0.045, sl: 0.89, lim: 14 }
  ];

  function buildRig() {
    topDeco = poop.querySelector('.top-deco');
    T = RIG.map(function (r) {
      return {
        el: poop.querySelector('.tier' + r.sel), origin: r.origin, rest: r.rest,
        amp: r.amp, k: r.k, dp: r.dp, kl: r.sway, sl: r.sl, lim: r.lim,
        oy: 0, vo: 0, sq: 1, vs: 0, lx: 0, vl: 0, rot: 0, vr: 0
      };
    });
  }

  function later(ms, fn) { waveQ.push({ at: tsec + ms / 1000, fn: fn }); }
  function runWave() {
    for (var i = waveQ.length - 1; i >= 0; i--) {
      if (tsec >= waveQ[i].at) { var f = waveQ[i].fn; waveQ.splice(i, 1); f(); }
    }
  }
  /* 冲量式推动：只给速度，位移交给弹簧 → 自然带回弹和跟随（这才是 duang 的来源） */
  function tierPush(t, up, sqz, sway, spin) {
    if (!t || !t.el) return;
    t.vo = Math.max(-6, Math.min(6, t.vo - up));       /* 连点时限速，避免冲量叠加把堆顶甩飞 */
    t.sq = Math.max(0.60, Math.min(1.45, sqz));
    t.lx = Math.max(-22, Math.min(22, t.lx + (sway || 0)));
    t.rot = Math.max(-14, Math.min(14, t.rot + (spin || 0)));
  }

  /* 一次“挤”：先被压扁（充气变宽变矮）→ 弹簧顶起来纵向拉长 → 顶尖最后被拉长冒头 → 整坨回摆 */
  function squeeze(power, dir) {
    var P = power || 1, D = dir || 0;
    ch.sy = Math.min(ch.sy, 0.88);          /* 瞬时压扁：被从下面顶了一下 */
    ch.sx = Math.max(ch.sx, 1.10);          /* 同时变宽 */
    ch.vy = Math.max(-0.22, Math.min(0.22, ch.vy - 0.13 * P));                      /* 向上冲量：弹簧会把它顶过头再回摆 */
    ch.vx = 0.02 * P;
    ch.vr += D * 0.35 * P;
    pile = Math.min(1.02, pile + 0.34 * P); drop = Math.min(12, drop + 6 * P);  /* 一坨落下来：整体先沉一下再被顶起 */

    /* 四块立绘各自被顶一下，底层最早、帽顶最晚 —— 这是「一层层堆起来」的关键 */
    later(0,   function () { lkV[0] += 2.2 * P; });
    later(88,  function () { lkV[0] += 1.5 * P; });
    later(200, function () { lkV[0] -= 0.8 * P; });
    later(0,   function () { tierPush(T[0], 1.2 * P, 0.90, D * 0.4 * P, 0.6 * P); });
    later(40,  function () { tierPush(T[1], 3.0 * P, 0.94, D * 0.9 * P, -1.2 * P); });
    later(85,  function () { tierPush(T[2], 3.6 * P, 0.96, D * 1.4 * P, 2.6 * P); });
    later(135, function () { tierPush(T[3], 4.2 * P, 1.18, D * 1.8 * P, 6.0 * P); });  /* 尖：被拉长冒出来 */
    later(190, function () { tierPush(T[3], 1.6 * P, 1.08, 0, -2.0 * P); });           /* 再送一下，让拉长多撑一会儿 */
    var pr0 = poop.getBoundingClientRect(), sr0 = stage.getBoundingClientRect();
    skinBurstFx(pr0.left - sr0.left + pr0.width / 2, pr0.top - sr0.top + pr0.height * 0.42, P);
    var ggk = $('groundGlow');
    if (ggk) { ggk.classList.remove('kick'); void ggk.offsetWidth; ggk.classList.add('kick'); }
  }
  function pulse(a) {
    shake = Math.max(shake, a || 7);
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (pageHidden) { lastT = 0; return; }
    var dt = lastT ? Math.min((now - lastT) / 1000, .05) : .016;
    lastT = now; tsec += dt;
    updateComboBuffHud();
    if (now - lastBurstUi > 200) { lastBurstUi = now; updateBurst(); }
    var d = dt * 60;

    /* 按住 → 一节一节往外挤；松手 → 原路退回，屎又被憋回去 */
    var pressActive = false;
    if (pressing) {
      pq += dt * squeezeRate();
      pressActive = true;
      if (pq >= 1) { pq = 0; burst(null, true); }
    } else if (pq > 0) {
      pq -= dt * 0.92;
      if (pq <= 0) { pq = 0; drop = Math.min(12, drop + 2); }
      pressActive = true;
    }
    /* 显示量：已落定的堆 + 正在挤出的那一节 */
    var grow = Math.min(1.2, pile + pq * 0.95);
    var kGrow = Math.pow(grow, 0.5);
    if (chargeFill) chargeFill.style.transform = 'scaleX(' + pq.toFixed(3) + ')';
    if (chargeEl) {
      var gOp = (pressing || pq > 0.015) ? 1 : 0;
      if (chargeEl.__op !== gOp) { chargeEl.__op = gOp; chargeEl.style.opacity = gOp; }
    }

    /* 角色弹簧 */
    runWave();
    var kx = 0.30, ky = 0.26, dampX = Math.pow(0.84, d), dampY = Math.pow(0.86, d);
    ch.vx += (1 - ch.sx) * kx * d; ch.vx *= dampX; ch.sx += ch.vx * d;
    ch.vy += (1 - ch.sy) * ky * d; ch.vy *= dampY; ch.sy += ch.vy * d;
    ch.vr += (0 - ch.rot) * 0.28 * d; ch.vr *= Math.pow(0.80, d); ch.rot += ch.vr * d;

    /* 四段软体：每段自己弹，形变从堆底传到尖 */
    var idleSway = RM ? 0 : Math.sin(tsec * 1.35) * 1.1;
    /* 活跃度：有弹簧在动 / 有待触发的波 / 有堆叠 -> 每帧写；否则隔帧写（静止摆动 30fps 足够） */
    var activeTier = pressActive || waveQ.length > 0 || Math.abs(pile - lastPile) > 0.001 || drop > 0.5 ||
      Math.abs(ch.sx - 1) > .004 || Math.abs(ch.sy - 1) > .004 || Math.abs(ch.rot) > .004 ||
      Math.abs(ch.vx) > .004 || Math.abs(ch.vy) > .004;
    if (!activeTier) {
      for (var ai = 0; ai < T.length; ai++) {
        var ag = T[ai];
        if (Math.abs(ag.oy) > .08 || Math.abs(ag.vo) > .02 || Math.abs(ag.sq - 1) > .008 ||
            Math.abs(ag.vs) > .01 || Math.abs(ag.lx) > .08 || Math.abs(ag.vl) > .02 ||
            Math.abs(ag.rot) > .08 || Math.abs(ag.vr) > .02) { activeTier = true; break; }
      }
    }
    tierSkip = (tierSkip + 1) % 2;
    var writeTier = activeTier || tierSkip === 0;
    for (var ti = 0; ti < T.length; ti++) {
      var tg = T[ti];
      tg.vo += (0 - tg.oy) * tg.k * d; tg.vo *= Math.pow(tg.dp, d); tg.oy += tg.vo * d;
      tg.vs += (1 - tg.sq) * 0.46 * d; tg.vs *= Math.pow(0.76, d); tg.sq += tg.vs * d;
      tg.vl += (0 - tg.lx) * tg.kl * d; tg.vl *= Math.pow(tg.sl, d); tg.lx += tg.vl * d;
      tg.vr += (0 - tg.rot) * 0.22 * d; tg.vr *= Math.pow(0.80, d); tg.rot += tg.vr * d;
      /* 位移硬上限：保证任何情况下四段都咬在一起，不会散架 */
      if (tg.oy < -tg.lim) { tg.oy = -tg.lim; if (tg.vo < 0) tg.vo = 0; }
      if (tg.oy > 10) { tg.oy = 10; if (tg.vo > 0) tg.vo = 0; }
      if (tg.sq < 0.62) { tg.sq = 0.62; if (tg.vs < 0) tg.vs = 0; }
      if (tg.sq > 1.40) { tg.sq = 1.40; if (tg.vs > 0) tg.vs = 0; }
      if (!writeTier) continue;
      var restUp = tg.rest * pile * 0.25;
      var sway = tg.lx + idleSway * tg.amp * 0.75;
      var tsx = 1 + (1 - tg.sq) * 0.44;
      /* 堆底两层随成长张开：一开始是细细一条探出来，堆满才撑成宽底盘 */
      if (ti === 0) tsx *= 0.62 + kGrow * 0.20;
      else if (ti === 1) tsx *= 0.78 + kGrow * 0.14;
      /* 出生阈值：每段从自己的底部往上长出来，没轮到的段高度为 0 */
      var rv = (grow - RV[ti]) / RSPAN[ti];
      rv = rv < 0 ? 0 : (rv > 1 ? 1 : rv);
      rv = rv * rv * (3 - 2 * rv);            /* 平滑起步，不会一条线突然弹出来 */
      tsx *= 0.58 + rv * 0.42;
      if (tg.el) tg.el.setAttribute('transform',
        'translate(' + sway.toFixed(2) + ',' + (tg.oy - restUp).toFixed(2) + ')' +
        ' translate(105,' + tg.origin + ') scale(' + tsx.toFixed(3) + ',' + (tg.sq * rv).toFixed(3) + ')' +
        ' rotate(' + tg.rot.toFixed(2) + ') translate(-105,' + (-tg.origin) + ')');
      if (tg.el && writeTier) tg.el.style.opacity = rv < 0.015 ? '0' : '1';
      /* 尖顶装饰：底边对齐「四段里当下真正最高的那个顶点」，任何生长阶段都不会浮空 */
      if (writeTier) {
        var ly0 = [202, 156, 118, 88][ti], ly1 = [126, 96, 78, 46][ti];
        tops[ti] = ly0 - (ly0 - ly1) * (tg.sq * rv) + (tg.oy - restUp);
      }
      if (ti === 3 && writeTier && topDeco) {
        var tipTop = Math.min(tops[0], tops[1], tops[2], tops[3]);
        topDeco.setAttribute('transform', 'translate(' + sway.toFixed(2) + ',' + (tipTop - 50).toFixed(2) + ')');
        topDeco.style.opacity = tipTop < 190 ? '1' : '0';
      }
    }

    var baseX = 1, baseY = 1;
    lastPile = pile;
    /* 憋的时候整坨被往下压一点点，松手弹回来 */
    var pressSquash = 1 - Math.min(pq, 0.8) * 0.10;
    var sink = 0 + drop;   /* 屁股坐在原地，长高全靠往上堆 */
    /* 水线随成长下移：越堆越满，淹得越少 */
    var m0 = 96, m1 = 100;
    if (m0 !== lastM) {
      lastM = m0;
      poop.style.setProperty('--msk', m0.toFixed(1) + '%');
      poop.style.setProperty('--mend', m1.toFixed(1) + '%');
    }
    var bob = RM ? 0 : Math.sin(tsec * 1.55) * 2.4 + Math.sin(tsec * 0.83) * 1.2;
    drop *= Math.pow(0.78, d); if (drop < 0.3) drop = 0;
    poop.style.transform =
      'translateY(' + (bob + sink).toFixed(2) + 'px) rotate(' + ch.rot.toFixed(2) + 'deg) ' +
      'scale(' + (ch.sx * baseX).toFixed(3) + ',' + (ch.sy * baseY * pressSquash).toFixed(3) + ')';
    if (!liveEl) liveEl = $('skinLive');
    /* 立绘：底部为锚点做纵向生长，叠一层很慢的呼吸，让静止时也在「活」 */
    if (liveEl) {
      var gg = Math.min(1, grow);
      /* 慢速包络：就算一瞬间挤满，也让坨慢慢顶起来，看得见生长的过程 */
      if (gg > gSm) gSm = Math.min(gg, gSm + Math.min(d, 0.05) / 0.45);
      else gSm = Math.max(gg, gSm - Math.min(d, 0.05) / 0.42);
      var gm = gSm;
      liveBurst *= Math.pow(0.90, Math.min(d, 0.033) * 60);
      if (liveBurst < 0.02) liveBurst = 0;
      var brA = Math.sin(tsec * 1.55) * 0.016 + Math.sin(tsec * 0.87 + 1.2) * 0.009;
      var scX = (0.94 + 0.06 * gg) * (1 + brA * 1.6) * (1 + Math.min(0.04, pq * 0.04)) * (1 + segKick * 0.035);
      var scY = (1 + brA * 0.9) * (1 - segKick * 0.05);
      var curSkinId = (typeof curSkin === 'string' ? curSkin : (curSkin && curSkin.id) || '');
      var act = SKIN_ACT[curSkinId];
      var sway = act && act.sway ? Math.sin(tsec * 2.3) * act.sway + Math.sin(tsec * 5.1) * act.sway * .35 : 0;
      if (segEls.length !== LIVE_SEG) segEls = liveEl ? liveEl.querySelectorAll('.live-seg') : [];
      var box = LIVE_BOX[skinArt(skinById(curSkinId))] || LIVE_BOX['classic'];
      for (var li = 0; li < segEls.length; li++) {
        /* 每段自己的揭示进度：下一段到位之后它才开始从窗口底部往上展开
           四层图位置完全相同，只改各自的可见窗口 —— 屏幕上每个像素都来自同一张图，永远不会错位 */
        var rv = (gm - LIVE_AT[li]) / LIVE_SPAN;
        rv = rv < 0 ? 0 : (rv > 1 ? 1 : rv);
        var ease = rv * rv * (3 - 2 * rv);
        var a0 = box[li][0], b0 = box[li][1];
        var visTop = b0 - ease * (b0 - a0);
        segEls[li].style.clipPath = 'inset(' + (visTop * 100).toFixed(2) + '% 0 ' +
          ((1 - b0) * 100).toFixed(2) + '% 0)';
        segEls[li].style.webkitClipPath = segEls[li].style.clipPath;
        segEls[li].style.opacity = 1;
      }
      /* 便便自己的小动作：到点从嘴部呼出一口（火星 / 冷气），带一点随机的强弱 */
      if (act && gg > 0.96) {
        actAcc += d;
        if (actAcc > act.every * (0.78 + Math.random() * 0.44)) {
          actAcc = 0; actBeat++;
          var fr2 = frameRects(), br = fr2.pr, srt = fr2.sr;
          var ax = br.left - srt.left + br.width * 0.58;
          var ay = br.top - srt.top + br.height * (act.kind === 'frost' ? 0.50 : 0.62);
          var cnt = act.n;
          var actFx = SKIN_FX[curSkinId] || {};
          for (var ai = 0; ai < cnt; ai++) {
            if (act.kind === 'fire') {
              parts.push({ t: 'ember', x: ax + (Math.random() - 0.5) * 26 + 8, y: ay + (Math.random() - 0.5) * 10,
                vx: 18 + Math.random() * 46, vy: -26 - Math.random() * 44,
                g: 34, gs: -0.55, r: 0, rv: (Math.random() - .5) * .6,
                s: 2.4 + Math.random() * 2.2, a: 1, f: 0.9 + Math.random() * 0.5,
                c: actFx.cols ? actFx.cols[ai % actFx.cols.length] : '#FF9A45' });
            } else {
              parts.push({ t: 'frost', x: ax + (Math.random() - 0.5) * 22 + 10, y: ay + (Math.random() - 0.5) * 12,
                vx: 12 + Math.random() * 26, vy: -4 - Math.random() * 14,
                g: -6, gs: 1.5 + Math.random(),
                r: 0, rv: (Math.random() - .5) * .5,
                s: 4 + Math.random() * 3, a: 0.38 + Math.random() * 0.2, f: 0.26 + Math.random() * 0.12,
                c: '#EAF6FF' });
            }
          }
        }
      } else if (actAcc > 0.02) { actAcc = 0; }
      if (grow <= 0.004) { if (liveEl.style.opacity !== '0') liveEl.style.opacity = '0'; }
      else if (liveEl.style.opacity !== '1') liveEl.style.opacity = '1';
    }
    var fadeIn = grow <= 0.002 ? 0 : Math.min(1, 0.74 + grow * 1.5);
    if (fadeIn !== lastFade) {
      lastFade = fadeIn; poop.style.opacity = fadeIn.toFixed(2);
      /* 稀有度光效跟着角色的可见度走：角色还没挤出来时不亮 */
      if (rarEl) rarEl.classList.toggle('live', fadeIn > 0.02);
      if (gglEl) gglEl.classList.toggle('live', fadeIn > 0.02);
    }
    shadowEl.style.transform = 'scale(' + (0.92 + (ch.sx * baseX - 1) * 0.5).toFixed(3) + ',' +
      (0.92 - (ch.sy * baseY - 1) * 0.3).toFixed(3) + ')';
    shadowEl.style.opacity = Math.min(1, grow * 3.2) * Math.max(.35, 1 - Math.abs(ch.sx - 1) * .8);
    shadowEl.style.width = (62 + Math.min(grow, 1.2) * 62).toFixed(0) + 'px';

    /* 飞行屎：JS 驱动真抛物线位移（内层 CSS 负责挤压弹射与落地回弹）
       一次挤多坨时按 delay 依次发射，别在同一帧全部丢出去 */
    for (var f = flyers.length - 1; f >= 0; f--) {
      var fl = flyers[f];
      if (fl.delay > 0) {
        fl.delay -= dt;
        if (fl.delay > 0) continue;   /* 还没轮到它：留在起点、保持隐藏 */
        fl.el.classList.remove('waiting');
      }
      fl.t += dt;
      if (fl.t >= fl.T) {
        fl.t = fl.T;
        if (fl.el) {
          fl.el.classList.add('landed');   /* 落地瞬间换成皮肤形象 */
          /* 飞行用的大 SVG 已完成使命，摘掉：静态坨常驻到冲水，别白养几百个节点 */
          var flySvg = fl.el.querySelector('.poop-svg');
          if (flySvg && flySvg.parentNode) flySvg.parentNode.removeChild(flySvg);
          if (fl.merged) {
            /* 落到堆顶就被盖住：短促下沉 + 淡出，随即从 DOM 摘除，不留常驻节点 */
            fl.el.classList.add('merged');
            mergingCount = Math.max(0, mergingCount - 1);
            (function (el) {
              setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
            })(fl.el);
          }
        }
        flyers.splice(f, 1);
      }
      var fx = fl.x0 + fl.vx * fl.t;
      var fy = fl.y0 + fl.vy0 * fl.t + 0.5 * fl.g * fl.t * fl.t;
      fl.el.style.transform = 'translate(' + (fx - fl.sz / 2).toFixed(1) + 'px,' + (fy - fl.sz / 2).toFixed(1) + 'px)';
    }

    /* 震屏 */
    if (shake > 0.4) {
      shake *= Math.pow(0.82, d);
      gameEl.style.transform = 'translate(' + (Math.random() - .5) * shake + 'px,' +
        (Math.random() - .5) * shake + 'px)';
    } else if (shake !== 0) {
      shake = 0; gameEl.style.transform = '';
    }

    /* 背景气泡：30fps 节流绘制（背景低频即可，省一半 clear/fill） */
    frameSkip = (frameSkip + 1) % 2;
    if (frameSkip === 0) {
      bg2d.clearRect(0, 0, CW, CH);
      for (var i = 0; i < bubs.length; i++) {
        var b = bubs[i];
        b.y -= b.vy * dt * 2;
        if (b.y < -8) { b.y = CH + 8; b.x = Math.random() * CW; }
        bg2d.globalAlpha = b.a * (0.7 + 0.3 * Math.sin(tsec * 1.4 + b.ph));
        bg2d.fillStyle = '#FFFFFF';
        bg2d.beginPath();
        bg2d.arc(b.x + Math.sin(tsec * .7 + b.ph) * 6, b.y, b.r, 0, 6.283);
        bg2d.fill();
      }
      bg2d.globalAlpha = 1;
    }

    /* 每种便便自己的氛围粒子：岩浆冒火星、钻石掉冰晶、虚空飘星尘 */
    (function ambient(skin, dt, grow) {
      var cfg = SKIN_FX[skin.id];
      if (!cfg || grow <= 0.02) { fxAcc = 0; return; }
      fxAcc += dt;
      var gap = 1 / (cfg.rate * 1.7 * Math.max(0.25, Math.min(1, grow)));
      var guard = 0;
      while (fxAcc > gap && guard++ < 6) {
        fxAcc -= gap;
        var fr = frameRects(), pr = fr.pr, sr = fr.sr;
        if (!pr.width) continue;
        var bw = pr.width * 0.46, bh = pr.height * 0.62;
        var bx = pr.left - sr.left + pr.width / 2 + (Math.random() - .5) * bw;
        var by = pr.top - sr.top + pr.height * 0.62 - Math.random() * bh;
        var spd = cfg.spd, c = cfg.cols[(Math.random() * cfg.cols.length) | 0];
        var sz = cfg.size;
        push({
          t: cfg.type, x: bx, y: by,
          vx: (Math.random() - .5) * 14,
          vy: cfg.rise ? -(spd[0] + Math.random() * (spd[1] - spd[0])) : (Math.random() - .5) * 12,
          g: cfg.type === 'ember' ? -26 : (cfg.rise ? -4 : 16),
          s: sz[0] + Math.random() * (sz[1] - sz[0]),
          r: Math.random() * 3, rv: (Math.random() - .5) * 3,
          a: cfg.type === 'ember' ? .95 : .8, f: .55 + Math.random() * .3,
          c: c, gs: cfg.type === 'mote' ? -0.5 : 0
        });
      }
    })(skinById(curSkin), dt, grow);

    /* 熔岩便便：裂缝里往下滴发光熔岩，落地溅一下 */
    if ((curSkin === 'lava' || curSkin === 'dragon') && grow > 0.2) {
      dripAcc += dt;
      if (dripAcc > (curSkin === 'lava' ? .55 : .8)) {
        dripAcc = 0;
        var frd = frameRects(), dp = frd.pr, ds = frd.sr;
        if (dp.width) {
          push({
            t: 'ember', x: dp.left - ds.left + dp.width * (0.3 + Math.random() * 0.4),
            y: dp.top - ds.top + dp.height * (0.55 + Math.random() * 0.3),
            vx: (Math.random() - .5) * 8, vy: 10 + Math.random() * 14,
            g: 120, s: 1.4 + Math.random() * 1.4, r: Math.random() * 3, rv: 0,
            a: .95, f: 1.05, c: '#FF8A3C', gs: -0.6
          });
        }
      }
    }

    /* 前景粒子：没有粒子时完全跳过 clear/draw，避免每帧空转 */
    if (parts.length) {
    fx2d.clearRect(0, 0, CW, CH);
    for (var j = parts.length - 1; j >= 0; j--) {
      var p = parts[j];
      p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.s += (p.gs || 0) * dt;
      p.r += (p.rv || 0) * dt;
      p.a -= p.f * dt;
      if (p.a <= 0 || p.y > CH + 90) { parts.splice(j, 1); continue; }
      fx2d.globalAlpha = Math.max(0, Math.min(1, p.a));
      fx2d.save();
      fx2d.translate(p.x, p.y); fx2d.rotate(p.r);
      if (p.t === 'drop') {
        fx2d.fillStyle = p.c;
        fx2d.beginPath(); fx2d.ellipse(0, 0, p.s, p.s * 1.2, 0, 0, 6.283); fx2d.fill();
      } else if (p.t === 'ring') {
        fx2d.strokeStyle = p.c; fx2d.lineWidth = Math.max(1, p.w * p.a);
        fx2d.beginPath(); fx2d.arc(0, 0, p.s, 0, 6.283); fx2d.stroke();
      } else if (p.t === 'star') {
        fx2d.fillStyle = p.c; drawStar(fx2d, p.s);
      } else if (p.t === 'ember') {
        var sp = SPR.fx_ember;
        fx2d.globalCompositeOperation = 'lighter';
        if (sp) {
          var ew = p.s * 4.4, eh = p.s * 6.6;
          fx2d.drawImage(sp, -ew / 2, -eh * 0.72, ew, eh);
        } else {
          var R = p.s * 2.5;
          var grd = fx2d.createRadialGradient(0, 0, 0, 0, 0, R);
          grd.addColorStop(0, '#FFF6E0');
          grd.addColorStop(.32, p.c);
          grd.addColorStop(1, 'rgba(255,90,20,0)');
          fx2d.fillStyle = grd;
          fx2d.beginPath(); fx2d.arc(0, 0, R, 0, 6.283); fx2d.fill();
        }
        fx2d.globalCompositeOperation = 'source-over';
      } else if (p.t === 'frost') {
        var sm = SPR.fx_mist;
        if (sm) {
          var mw = p.s * 2.2, mh = p.s * 2.0;
          fx2d.drawImage(sm, -mw / 2, -mh / 2, mw, mh);
        } else {
          var R2 = p.s;
          var g2 = fx2d.createRadialGradient(0, 0, 0, 0, 0, R2);
          g2.addColorStop(0, 'rgba(255,255,255,.7)');
          g2.addColorStop(1, 'rgba(210,235,255,0)');
          fx2d.fillStyle = g2;
          fx2d.beginPath(); fx2d.arc(0, 0, R2, 0, 6.283); fx2d.fill();
        }
      } else if (p.t === 'glow') {
        var sp2 = SPR.fx_star;
        fx2d.globalCompositeOperation = 'lighter';
        if (sp2) {
          var gw = p.s * 3.4;
          fx2d.globalAlpha = Math.max(0, Math.min(1, p.a)) * .9;
          fx2d.drawImage(sp2, -gw / 2, -gw / 2, gw, gw);
        }
        fx2d.globalCompositeOperation = 'source-over';
      } else if (p.t === 'mote') {
        fx2d.fillStyle = p.c;
        fx2d.beginPath(); fx2d.arc(0, 0, p.s, 0, 6.283); fx2d.fill();
      } else if (p.t === 'conf') {
        fx2d.fillStyle = p.c;
        fx2d.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .64);
      }
      fx2d.restore();
    }
    fx2d.globalAlpha = 1;
    }
  }

  /* ============================================================
     5. 音效（WebAudio 合成，无外部资源）
     ============================================================ */
  var AC = null, master = null, noiseBuf = null, muted = false;
  try { muted = localStorage.getItem('ls_mute') === '1'; } catch (e) {}
  var sfxVol = 55;
  try { var _sv = parseInt(localStorage.getItem('ls_vol'), 10); if (!isNaN(_sv)) sfxVol = Math.max(0, Math.min(100, _sv)); } catch (e) {}
  $('soundBtn').innerHTML = muted ? ICONS.mute : ICONS.sound;

  function audioReady() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return true; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    AC = new C();
    master = AC.createGain();
    master.gain.value = sfxVol / 100;
    master.connect(AC.destination);
    var len = Math.floor(AC.sampleRate * 0.4);
    noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
    var data = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    return true;
  }
  function tone(freq, to, dur, type, vol) {
    if (muted || !audioReady()) return;
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, AC.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, to), AC.currentTime + dur);
    var peak = vol || .12;
    g.gain.setValueAtTime(.0008, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(peak, AC.currentTime + Math.min(.012, dur * .25));
    g.gain.exponentialRampToValueAtTime(.0008, AC.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(AC.currentTime + dur + .02);
  }
  function noise(freq, dur, vol) {
    if (muted || !audioReady()) return;
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf;
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4;
    var peak = vol || .18;
    g.gain.setValueAtTime(.0008, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(peak, AC.currentTime + Math.min(.01, dur * .2));
    g.gain.exponentialRampToValueAtTime(.0008, AC.currentTime + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(); s.stop(AC.currentTime + dur);
  }
  function sfxTap(combo) {
    var base = 430 + Math.min(combo, 14) * 34;
    noise(760 + Math.min(combo, 14) * 22, .07, .16);
    tone(base, base * .52, .11, 'sine', .14);
    if (combo >= 5) tone(base * 2.02, base * 1.7, .05, 'triangle', .05);
  }
  function sfxLevel() {
    [0, 90, 180, 300].forEach(function (t, i) {
      setTimeout(function () { tone([523, 659, 784, 1046][i], [523, 659, 784, 1046][i] * 1.01, .26, 'triangle', .1); }, t);
    });
  }
  function sfxUnlock() { tone(680, 1020, .22, 'triangle', .12); setTimeout(function () { tone(1020, 1360, .18, 'sine', .08); }, 130); }
  function sfxFlush(tier) {
    tier = tier || 0;
    var hi = Math.max(180, 620 - tier * 18), lo = Math.max(60, 190 - tier * 6);
    noise(hi, .34, .20); tone(hi, lo, .3, 'sine', .13);
    setTimeout(function () { tone(lo, Math.max(50, lo * .4), .22, 'sine', .08); }, 120);
  }

  var soundBtn = $('soundBtn');
  soundBtn.onclick = function () {
    muted = !muted;
    try { localStorage.setItem('ls_mute', muted ? '1' : '0'); } catch (e) {}
    soundBtn.innerHTML = muted ? ICONS.mute : ICONS.sound;
    if (typeof syncSoundUI === 'function') syncSoundUI();
    if (!muted) { audioReady(); sfxTap(1); }
    toast(muted ? '已静音' : '音效已开启');
  };

  /* ============================================================
     6. 提示 / 飘字
     ============================================================ */
  var bannerEl = $('banner'), toastEl = $('toast'), toastTimer = null;
  /* 提示防遮挡：大 toast 缩短到 2 秒、最多 2 行，并上移到顶部提示区，
     不再停留在底部和引导卡叠成一坨、也不压中间操作区。 */
  var TOAST_TTL = 2000, TOAST_MAX = 2;
  var toastLines = [];
  /* 防御层：toast/banner 用 textContent，传进来的 SVG/HTML 会变成一坨源码乱码。
     正常文案不应带标签；这里兜底剥掉，避免以后再有人把一个 icon 直接拼进来。 */
  function plainNotifyText(v) {
    var s = String(v == null ? '' : v);
    if (s.indexOf('<') < 0) return s;
    return s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/[ \t]{2,}/g, ' ').replace(/·\s*·/g, '·').trim();
  }
  function paintToasts() {
    toastEl.textContent = '';
    toastLines.forEach(function (item) {
      var line = document.createElement('div');
      line.className = 'toast-line';
      line.textContent = item.text;
      toastEl.appendChild(line);
    });
    toastEl.classList.toggle('show', toastLines.length > 0);
  }
  function pruneToasts() {
    var now = Date.now();
    toastLines = toastLines.filter(function (x) { return x.until > now; });
    paintToasts();
    clearTimeout(toastTimer);
    if (toastLines.length) toastTimer = setTimeout(pruneToasts, Math.max(120, toastLines[0].until - Date.now()));
  }
  function toast(text) {
    var s = plainNotifyText(text), now = Date.now();
    if (!s) return;
    var last = toastLines[toastLines.length - 1];
    if (last && last.text === s && now - last.at < 800) {
      last.until = now + TOAST_TTL;
    } else {
      toastLines.push({ text: s, at: now, until: now + TOAST_TTL });
      if (toastLines.length > TOAST_MAX) toastLines.shift();
    }
    paintToasts();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(pruneToasts, Math.max(120, toastLines[0].until - Date.now()));
  }
  function banner(text) {
    bannerEl.textContent = plainNotifyText(text);
    bannerEl.classList.remove('show'); void bannerEl.offsetWidth;
    bannerEl.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { bannerEl.classList.remove('show'); }, 2200);
  }
  var bannerTimer = null;
  /* 轻量提示：装备穿脱/便灵切换这类高频小反馈。贴屏幕上方、只留最新一条、1.6 秒消失，
     不进多行 toast 队列，也不会压住中间的便便挤压区。 */
  var miniToastEl = $('miniToast'), miniToastTimer = null;
  function miniToast(text) {
    var s = plainNotifyText(text);
    if (!s || !miniToastEl) return;
    miniToastEl.textContent = s;
    miniToastEl.classList.add('show');
    clearTimeout(miniToastTimer);
    miniToastTimer = setTimeout(function () { miniToastEl.classList.remove('show'); }, 1600);
  }
  /* 游戏内确认框：替代原生 window.confirm（移动端原生弹窗体验差、样式不统一）。
     返回 Promise<boolean>；同一时刻只允许一个确认框，避免存档冲突和抢档并发弹两次。 */
  var confirmResolve = null;
  function askConfirm(title, msg, yesText, noText) {
    if (confirmResolve) { try { confirmResolve(false); } catch (e) {} }
    var overlay = $('confirmOverlay');
    if (!overlay) return Promise.resolve(true);   /* 元素缺失时保守放行，不卡流程 */
    $('confirmTitle').textContent = title || '请确认';
    $('confirmMsg').innerHTML = msg || '';
    $('confirmYes').textContent = yesText || '确定';
    $('confirmNo').textContent = noText || '取消';
    overlay.classList.add('show');
    return new Promise(function (resolve) { confirmResolve = resolve; });
  }
  function closeConfirm(answer) {
    var overlay = $('confirmOverlay');
    if (overlay) overlay.classList.remove('show');
    var r = confirmResolve; confirmResolve = null;
    if (r) { try { r(answer); } catch (e) {} }
  }
  $('confirmYes').onclick = function () { closeConfirm(true); };
  $('confirmNo').onclick = function () { closeConfirm(false); };
  $('confirmOverlay').addEventListener('click', function (e) { if (e.target === this) closeConfirm(false); });

  /* 首次获得便灵：只引导一次，用确认框避免像 toast 那样一闪而过被错过 */
  var SPIRIT_GUIDE_KEY = 'ls_spirit_guide';
  function spiritFirstGuide() {
    var seen = false;
    try { seen = localStorage.getItem(SPIRIT_GUIDE_KEY) === '1'; } catch (e) {}
    if (seen) return;
    try { localStorage.setItem(SPIRIT_GUIDE_KEY, '1'); } catch (e) {}
    setTimeout(function () {
      askConfirm('新伙伴 · 便灵',
        '你刚得到了第一只<b>便灵</b>！它能帮你挂机产出、还能出战协同。<br><br>点「去看看」打开便灵面板，用便便和材料喂养升级，再把它设为出战。',
        '去看看', '稍后再说').then(function (go) { if (go) openMenu('skin'); });
    }, 700);
  }
  function popNum(text, skin, combo) {
    var r = stage.getBoundingClientRect();
    var c = anchor();
    var el = document.createElement('div');
    el.className = 'pop-num';
    var scale = 1 + Math.min(combo, 20) * 0.055;
    el.textContent = text;
    el.style.fontSize = (24 * scale).toFixed(1) + 'px';
    el.style.left = (r.left + c.x + (Math.random() - .5) * 58) + 'px';
    el.style.top = (r.top + c.y - 74 - Math.random() * 12) + 'px';
    el.style.setProperty('--dx', ((Math.random() - .5) * 46).toFixed(0) + 'px');
    if (combo >= 18) el.style.color = '#FFC46B';
    else if (combo >= 8) el.style.color = '#FFE27A';
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 860);
  }

  /* ============================================================
     7. 点击主循环
     ============================================================ */
  var combo = 0, comboTimer = null, comboT = 0;
  var comboEl = $('combo'), comboNum = $('comboNum'), comboBuffEl = $('comboBuff');
  /* 增益期间的心情：3 害羞、8 上火、18 火力全开，只在持续时间内出现 */
  function setMood(lv) {
    var el = $('poop');
    if (el) {
      el.classList.remove('mood-shy', 'mood-angry', 'mood-fire');
      if (lv >= 3) el.classList.add('mood-fire');
      else if (lv === 2) el.classList.add('mood-angry');
      else if (lv === 1) el.classList.add('mood-shy');
    }
    var st = $('stage');
    if (st) {
      st.classList.remove('heat-1', 'heat-2', 'heat-3');
      if (lv >= 3) st.classList.add('heat-3');
      else if (lv === 2) st.classList.add('heat-2');
      else if (lv === 1) st.classList.add('heat-1');
    }
  }
  function moodLv() {
    var n = 0;
    for (var i = 0; i < COMBO_TIERS.length; i++) if (comboBuffLv >= COMBO_TIERS[i].combo) n = i + 1;
    return Math.min(3, n);
  }
  function updateComboBuffHud() {
    if (!comboBuffEl) return;
    if (!comboUnlockLv()) {                       /* 没解锁连击科技：不显示加速倒计时 */
      comboEl.classList.remove('boost');
      if (comboBuffEl.textContent) comboBuffEl.textContent = '';
      setMood(0);
      return;
    }
    var left = comboBuffUntil - Date.now();
    if (left > 0) {
      var lv = moodLv();
      comboEl.classList.add('boost');
      comboBuffEl.textContent = (lv === 3 ? '🔥' : lv === 2 ? '😤' : '😊') + (left / 1000).toFixed(1) + 's';
      setMood(lv);
    } else {
      comboEl.classList.remove('boost');
      if (comboBuffEl.textContent) comboBuffEl.textContent = '';
      setMood(0);
    }
  }

  var bustTimer = null, stageShakeTimer = null, lastSquirt = 0, overflowTimer = null, activeFly = 0;
  /* 撞击甩出的小碎屑 */
  function splatChips(x, y) {
    for (var i = 0; i < 5; i++) {
      (function () {
        var c = document.createElement('div');
        var s = 6 + Math.random() * 9;
        c.className = 'of-chip';
        c.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px';
        document.body.appendChild(c);
        var ang = Math.random() * Math.PI * 2, dist = 36 + Math.random() * 74;
        var ax = Math.cos(ang) * dist, ay = Math.sin(ang) * dist;
        var a = c.animate([
          { transform: 'translate(-50%,-50%) scale(.35)', opacity: .9 },
          { transform: 'translate(calc(-50% + ' + ax.toFixed(0) + 'px), calc(-50% + ' + (ay - 20).toFixed(0) + 'px)) scale(1)', opacity: .75, offset: .5 },
          { transform: 'translate(calc(-50% + ' + (ax * 1.5).toFixed(0) + 'px), calc(-50% + ' + (ay * 1.5 + 46).toFixed(0) + 'px)) scale(.35)', opacity: 0 }
        ], { duration: 640, easing: 'cubic-bezier(.2,.6,.4,1)' });
        a.onfinish = function () { if (c.parentNode) c.parentNode.removeChild(c); };
        setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 900);
      })();
    }
  }
  /* 贴在玻璃上的反光扫过 */
  function glassGleam(x, y) {
    var g = document.createElement('div');
    g.className = 'of-gleam';
    g.style.cssText = 'left:' + (x - 170).toFixed(0) + 'px;top:' + (y - 150).toFixed(0) + 'px';
    document.body.appendChild(g);
    var a = g.animate([
      { transform: 'translate(-38%,-32%) rotate(-20deg)', opacity: 0 },
      { transform: 'translate(-8%,-4%) rotate(-20deg)', opacity: .82, offset: .38 },
      { transform: 'translate(28%,38%) rotate(-20deg)', opacity: 0 }
    ], { duration: 560, easing: 'ease-in-out' });
    a.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); };
    setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 800);
  }
  /* 拖尾剪影（只要轮廓，不要脸） */
  function trailMarkup() {
    return '<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="100" cy="136" rx="68" ry="44" fill="var(--body)"/>' +
      '<ellipse cx="108" cy="106" rx="38" ry="32" fill="var(--body)"/>' +
      '<ellipse cx="116" cy="78" rx="16" ry="19" fill="var(--body)"/>' +
      '</svg>';
  }
  /* 飞行拖尾：贴着主体当前位置留一层残影，越晚越淡越小 */
  function trailPuff(skin, el) {
    var r = el.getBoundingClientRect();
    if (!r.width) return;
    var d = document.createElement('div');
    d.className = 'of-ghost';
    d.style.cssText = varsStyle(skin) + ';left:' + r.left.toFixed(1) + 'px;top:' + r.top.toFixed(1) +
      'px;width:' + r.width.toFixed(1) + 'px;height:' + r.height.toFixed(1) + 'px';
    d.innerHTML = trailMarkup();
    document.body.appendChild(d);
    var a = d.animate([
      { opacity: .62, transform: 'scale(1.06, .94) rotate(0deg)' },
      { opacity: .3, transform: 'scale(1.16, .86) rotate(4deg)', offset: .4 },
      { opacity: 0, transform: 'scale(.9, .7) rotate(8deg)' }
    ], { duration: 200, easing: 'ease-out' });
    a.onfinish = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 420);
  }

  /* 撞上玻璃时向外摊开的那圈，表现"啪"的一下顶上去 */
  function splatSpread(x, y, dir) {
    var sp = document.createElement('div');
    sp.className = 'of-spread';
    sp.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px';
    document.body.appendChild(sp);
    var a = sp.animate([
      { transform: 'translate(-50%,-50%) scale(.55,.9)', opacity: .0 },
      { transform: 'translate(-50%,-50%) scale(1.05,.95)', opacity: .75, offset: .18 },
      { transform: 'translate(-50%,-50%) scale(1.5,.6)', opacity: .4, offset: .62 },
      { transform: 'translate(-50%,-50%) scale(2.1,.4)', opacity: 0 }
    ], { duration: 780, easing: 'cubic-bezier(.15,.75,.4,1)', fill: 'forwards' });
    var kill = function () { if (sp.parentNode) sp.parentNode.removeChild(sp); };
    a.onfinish = kill; setTimeout(kill, 1000);
  }
  /* 贴屏那一下：白霜圈 + 白闪 + 拍击声 + 屏幕一震 */
  function splatImpact(x, y, el, dir) {
    var ring = document.createElement('div');
    ring.className = 'of-splat';
    var sk0 = skinById(curSkin);
    ring.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;' +
      'background:radial-gradient(circle,' + hexA(sk0.body, .5) + ' 0%,' + hexA(sk0.light, .22) + ' 48%,' + hexA(sk0.body, 0) + ' 72%)';
    document.body.appendChild(ring);
    var a = ring.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: .95 },
      { transform: 'translate(-50%,-50%) scale(1.35)', opacity: .4, offset: .45 },
      { transform: 'translate(-50%,-50%) scale(2.1)', opacity: 0 }
    ], { duration: 560, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    var kill = function () { if (ring.parentNode) ring.parentNode.removeChild(ring); };
    a.onfinish = kill; setTimeout(kill, 820);
    var fl = document.createElement('div');
    fl.className = 'of-flash';
    document.body.appendChild(fl);
    var fa = fl.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 150, easing: 'ease-out' });
    fa.onfinish = function () { if (fl.parentNode) fl.parentNode.removeChild(fl); };
    splatSpread(x, y, dir);
    splatChips(x, y);
    if (el) {
      el.classList.remove('flying'); el.classList.add('splat');
      if (!el.querySelector('.of-under')) {
        var u = document.createElement('div');
        u.className = 'of-under';
        u.innerHTML = trailMarkup();
        el.insertBefore(u, el.firstChild);
      }
    }
    tone(620, 130, .07, 'triangle', .055);
    setTimeout(function () { tone(150, 78, .16, 'sawtooth', .05); }, 35);
    setTimeout(function () { splatStain(x, y - 30, 78, 42, dir); }, 110);
    var st = $('stage');
    if (st) {
      st.classList.remove('shake', 'shake-hard'); void st.offsetWidth; st.classList.add('shake-hard');
      clearTimeout(stageShakeTimer);
      stageShakeTimer = setTimeout(function () { st.classList.remove('shake', 'shake-hard'); }, 480);
    }
  }
  /* 贴在屏幕上的污渍印 */
  function splatStain(x, y, w, h, dir) {
    var st = document.createElement('div');
    st.className = 'of-stain';
    var sk = skinById(curSkin);
    st.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + w.toFixed(0) +
      'px;height:' + h.toFixed(0) + 'px;transform:rotate(' + (dir * 4) + 'deg);' +
      'background:radial-gradient(circle,' + hexA(sk.body, .46) + ' 0%,' + hexA(sk.dark, .26) + ' 46%,' + hexA(sk.body, 0) + ' 76%)';
    document.body.appendChild(st);
    var a = st.animate([{ opacity: .5 }, { opacity: .28, offset: .4 }, { opacity: 0 }],
      { duration: 1400, easing: 'ease-out', fill: 'forwards' });
    var kill = function () { if (st.parentNode) st.parentNode.removeChild(st); };
    a.onfinish = kill; setTimeout(kill, 1700);
  }
  /* 容器满了还硬挤：屎"啪"一下朝镜头糊过来，脸上先惊恐、撞上变 squee、再晕着往下蹭 */
  function overflowSquirt(ev) {
    var now = performance.now();
    if (now - lastSquirt < 1000) return;
    lastSquirt = now;
    var skin = skinById(curSkin);
    var pr = poop.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var cx = pr.left + pr.width / 2, cy = pr.top + pr.height * 0.74;
    liveBurst = 1.15;
    skinBurstFx(pr.left - stage.getBoundingClientRect().left + pr.width / 2,
                pr.top - stage.getBoundingClientRect().top + pr.height * 0.5, 1.6);
    var dir = (ev && typeof ev.clientX === 'number' && ev.clientX)
      ? (ev.clientX < vw / 2 ? -1 : 1)
      : (Math.random() < .5 ? -1 : 1);

    for (var si = 0; si < 1; si++) {
      if (activeFly >= 6) break;
      (function (si) {
        var sz = 42 + Math.random() * 8;
        var el = document.createElement('div');
        el.className = 'of-poop flying calm' + (dir < 0 ? ' look-l' : ' look-r');
        el.style.cssText = varsStyle(skin) + ';opacity:0;left:' + (cx - sz / 2).toFixed(1) + 'px;top:' +
          (cy - sz / 2).toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px';
        el.innerHTML = '<div class="poop-inner">' + landedMarkup(skin) + '</div><div class="of-gloss"></div>';
        document.body.appendChild(el);
        activeFly++;

        /* 同批两坨分别落在左右两侧，避免叠成一团 */
        var spread = Math.min(120, vw * .34);
        var splatX = Math.max(74, Math.min(vw - 74,
          cx + dir * (spread * (si ? -0.9 : 0.52)) + (Math.random() - .5) * 26));
        var splatY = Math.min(Math.max(cy - 120 + si * 74 + (si ? 12 : 0), 236), vh * .56);
        var dx = splatX - cx, dy = splatY - cy;
        var dur = 1750, delay = 0;

        /* 抛物线：先被甩出去向上划一道弧，到顶点后砸下来糊在屏幕上 */
        var peak = dy - 96;               /* 弧顶比落点再高 96px */
        var y1 = peak * .55,  y2 = peak,  y3 = dy - 52, y4 = dy - 16;
        var x1 = dx * .224, x2 = dx * .478, x3 = dx * .731, x4 = dx * .912;
        var anim = el.animate([
          { transform: 'translate(0,0) scale(.5) rotate(-14deg)', opacity: .9 },
          /* 上升：沿运动方向拉长（弹出去的那一下） */
          { transform: 'translate(' + x1.toFixed(1) + 'px,' + y1.toFixed(1) + 'px) scale(.96,1.26) rotate(9deg)', opacity: 1, offset: .075 },
          /* 弧顶：身体回弹成正圆，姿态放松下来 */
          { transform: 'translate(' + x2.toFixed(1) + 'px,' + y2.toFixed(1) + 'px) scale(1.44,1.4) rotate(-9deg)', opacity: 1, offset: .16 },
          /* 下落：横向略张开、纵向还保留，重心已往下 */
          { transform: 'translate(' + x3.toFixed(1) + 'px,' + y3.toFixed(1) + 'px) scale(1.9,1.82) rotate(7deg)', opacity: 1, offset: .245 },
          { transform: 'translate(' + x4.toFixed(1) + 'px,' + y4.toFixed(1) + 'px) scale(2.4,2.36) rotate(-4deg)', opacity: 1, offset: .305 },
          /* 撞上，圆滚滚地带着全部体积 */
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(2.56,2.56) rotate(0deg)', opacity: 1, offset: .335 },
          /* 压扁：六段缓压 + 一次回弹，不是一刀切 */
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 2).toFixed(1) + 'px) scale(2.64,2.34) rotate(0deg)', opacity: 1, offset: .366 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 4).toFixed(1) + 'px) scale(2.68,2.1) rotate(0deg)', opacity: 1, offset: .398 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 5.4).toFixed(1) + 'px) scale(2.62,1.94) rotate(0deg)', opacity: 1, offset: .432 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 6).toFixed(1) + 'px) scale(2.58,1.84) rotate(0deg)', opacity: 1, offset: .466 },
          { transform: 'translate(' + dx.toFixed(1) + 'px,' + (dy + 6.4).toFixed(1) + 'px) scale(2.46,1.98) rotate(0deg)', opacity: 1, offset: .498 },
          /* 黏着往下蹭：滑 → 粘 → 滑 → 粘 */
          { transform: 'translate(' + (dx + dir * 6).toFixed(1) + 'px,' + (dy + 76).toFixed(1) + 'px) scale(2.45,1.95) rotate(' + (dir * 2) + 'deg)', opacity: 1, offset: .55 },
          { transform: 'translate(' + (dx + dir * 8).toFixed(1) + 'px,' + (dy + 84).toFixed(1) + 'px) scale(2.44,1.99) rotate(' + (dir * 2) + 'deg)', opacity: 1, offset: .592 },
          { transform: 'translate(' + (dx + dir * 16).toFixed(1) + 'px,' + (dy + 218).toFixed(1) + 'px) scale(2.4,1.98) rotate(' + (dir * 3) + 'deg)', opacity: .97, offset: .66 },
          { transform: 'translate(' + (dx + dir * 18).toFixed(1) + 'px,' + (dy + 226).toFixed(1) + 'px) scale(2.38,2.0) rotate(' + (dir * 3) + 'deg)', opacity: .95, offset: .70 },
          { transform: 'translate(' + (dx + dir * 28).toFixed(1) + 'px,' + (dy + 430).toFixed(1) + 'px) scale(2.22,1.88) rotate(' + (dir * 5) + 'deg)', opacity: .8, offset: .83 },
          { transform: 'translate(' + (dx + dir * 36).toFixed(1) + 'px,' + (vh + 80 - cy).toFixed(1) + 'px) scale(1.92,1.6) rotate(' + (dir * 8) + 'deg)', opacity: 0 }
        ], { duration: dur, delay: delay, easing: 'linear', fill: 'both' });

        /* 起飞先得意，飞到一半才变惊恐 */
        setTimeout(function () { el.classList.remove('calm'); }, delay + dur * .3);
        var tSplat = delay + dur * .336;
        /* 飞行沿途每 78ms 在当前位置留一层残影，撞上即停 */
        var trailT = setInterval(function () { trailPuff(skin, el); }, 56);
        setTimeout(function () { clearInterval(trailT); }, tSplat);
        setTimeout(function () { splatImpact(splatX, splatY, el, dir); }, tSplat);
        /* 滑到一半之后，表情从"被挤扁"变成"晕" */
        setTimeout(function () { el.classList.add('dizzy'); }, delay + dur * .66);
        setTimeout(function () { splatStain(splatX + dir * 4, splatY + 68, 56, 26, dir); }, delay + dur * .50);
        setTimeout(function () { splatStain(splatX + dir * 14, splatY + 205, 52, 24, dir); }, delay + dur * .62);
        var done = false;
        var kill = function () {
          if (done) return; done = true;
          activeFly = Math.max(0, activeFly - 1);
          if (el.parentNode) el.parentNode.removeChild(el);
        };
        anim.onfinish = kill;
        setTimeout(kill, delay + dur + 300);
      })(si);
    }

    var p = $('poop');
    if (p) {
      p.classList.add('bust');
      clearTimeout(bustTimer);
      bustTimer = setTimeout(function () { p.classList.remove('bust'); }, 1050);
    }
    if (navigator.vibrate) navigator.vibrate(8);
  }

  var lastBurstFxAt = 0;
  function burst(ev) {
    var cap = vesselCap();
    if (toilet >= cap) { pressing = false; pq = 0; overflowSquirt(ev); return; }
    /* 科技决定这一次出几坨；池子剩多少就装多少，不溢出 */
    var mult = Math.max(1, Math.min(Math.round(holdMult() * rbYieldMul()), cap - toilet));
    var skin = skinById(curSkin);
    var c = anchor();
    var r = stage.getBoundingClientRect();
    var dir = 0;
    if (ev && typeof ev.clientX === 'number' && ev.clientX) {
      dir = (ev.clientX - (r.left + c.x)) / (r.width / 2);
    }
    dir = Math.max(-1, Math.min(1, dir));

    /* 连击计时 */
    var now = performance.now();
    var cwin = comboWindow();
    if (now - comboT < cwin) combo++; else combo = 1;
    comboT = now;
    clearTimeout(comboTimer);
    comboTimer = setTimeout(function () {
      combo = 0; comboEl.classList.remove('on', 'hot', 'blaze');
    }, cwin);


    var hintEl = $('hint'); if (hintEl) hintEl.classList.add('learned');
    pulse(combo >= 10 ? 9 : 0);

    /* 高倍率只做批量表现，不能真生成上千个物件，否则手机会卡死 */
    var visual = Math.min(mult, 24);
    /* 连挤节流：300ms 内的第二次挤压把粒子压到四成，避免粒子 + DOM 同时爆发 */
    var fxNow = performance.now();
    var dense = fxNow - lastBurstFxAt < 300;
    lastBurstFxAt = fxNow;
    var fxScale = dense ? 0.4 : 1;
    drops(c.x, c.y + 30, skin, Math.round(Math.min(2 * mult, 16) * fxScale), 1.25);
    if (!RM) sparks(c.x, c.y - 16, skin, 1, 1.25 * Math.min(Math.min(mult, 16), 2.2) * fxScale);
    ring(c.x, c.y + 26, Math.min(12 + (visual - 1) * 7, 110), 'rgba(255,247,228,.72)', 3,
      Math.min(170 + (visual - 1) * 60, 620), 2.4);
    if (!RM) confetti(c.x, c.y + 6, Math.round(Math.min((combo >= 5 ? 8 : 5) + Math.max(0, visual - 1) * 3, 28) * fxScale));
    /* 一次挤多坨：只演前 24 坨，数量用 +N 数字表达；几何只量一次，按序错峰发射 */
    var geo = pileGeo();
    for (var mi = 0; mi < visual; mi++) {
      var fe = spawnLandedPoop(skin, combo, dir + (mi ? (mi % 2 ? 1 : -1) * mi * 0.22 : 0), false, geo, mi);
      if (fe) {
        fe.classList.add('charge');
        (function (el) {
          setTimeout(function () { el.classList.remove('charge'); }, 320);
        })(fe);
      }
    }
    /* 原坨立刻消失，只留飞出去的 */
    resetToSeed();

    popNum('+' + mult, skin, combo);
    sfxTap(combo);
    if (combo > 0 && combo % 5 === 0 && navigator.vibrate) navigator.vibrate(12);

    /* 连击计数（每日任务、皮肤捷径都要用，与是否解锁无关） */
    if (combo >= 3) { ensureDaily(); daily.combo = Math.max(daily.combo, combo); }
    /* 连击只做手感与任务计数，不再额外发璀璨便便 */
    /* 连击 UI：没解锁科技时，连击数、加成、光效一律不出现 */
    var unlockLv = comboUnlockLv();
    if (combo >= 3 && unlockLv) {
      comboNum.textContent = combo;
      comboEl.classList.toggle('on', true);
      comboEl.classList.toggle('hot', combo >= 8 && combo < 18);
      comboEl.classList.toggle('blaze', combo >= 18);
      /* 打到哪一段就吃到哪一段的加速（只结算已解锁的段位） */
      var tierHit = 0;
      for (var ti = 0; ti < COMBO_TIERS.length; ti++) {
        if (ti >= unlockLv) break;
        if (combo === COMBO_TIERS[ti].combo) tierHit = ti + 1;
      }
      if (tierHit) {
        comboBuffUntil = Date.now() + COMBO_BUFF_MS * (techUnlocked('comboext') ? 1.8 : 1);
        comboBuffLv = combo;
        updateComboBuffHud();
        if (tierHit === 1) { tone(540, 810, .2, 'sine', .07); }
        else if (tierHit === 2) { tone(430, 250, .24, 'triangle', .07); }
        else { tone(660, 990, .3, 'triangle', .07); setTimeout(function () { tone(880, 1320, .28, 'sine', .05); }, 130); }
        banner('蓄力加速 +' + Math.round(comboBuffBonus() * 100) + '%');
      }
      if (tierHit >= 2) {
        var c2 = anchor();
        ring(c2.x, c2.y + 10, 30, tierHit >= 3 ? 'rgba(255,150,70,.95)' : 'rgba(255,214,140,.95)', 6, 320, 1.3);
        pulse(tierHit >= 3 ? 12 : 7);
      }
    }

    /* 便池：先存着，冲水后才进背包 */
    addToilet(mult, curSkin);
    persist();
    maybeAutoFlush();
    if (ADS.INTERSTITIAL && ADS.INTERSTITIAL.EVERY > 0) {
      adBurstCount++;
      if (adBurstCount % ADS.INTERSTITIAL.EVERY === 0) {
        setTimeout(function () { showAd(ADS.INTERSTITIAL, '跳过'); }, 380);
      }
    }
    $('toiletPct').classList.remove('bump'); void $('toiletPct').offsetWidth;
    $('toiletPct').classList.add('bump');
    if (toilet >= vesselCap()) {
      var fullV = currentVessel();
      banner(fullV.name + '满了 · ' + fullV.label + '入袋！');
      toast('点「' + fullV.label + '」把 ' + fmt(toilet) + ' 坨收进背包');
      pulse(8);
    }
    render();
  }

  /* 按住蓄力：按住就一直挤，挤满一节「啪」地落下来；松手原路退回 */
  gaugeEl = $('gauge'); gaugeFill = $('gaugeFill');
  var lastFullTip = 0;
  function pressOn(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (toilet >= vesselCap()) {
      var t = performance.now(), fv = currentVessel();
      if (t - lastFullTip > 1400) { lastFullTip = t; toast(fv.name + '满了，先' + fv.label + '吧！'); }
      if (!overflowTimer) {                     /* 按住不放就一直往外溢 */
        overflowSquirt(e);
        overflowTimer = setInterval(function () { overflowSquirt(e); }, 1750);
      }
      return;
    }
    pressing = true;
    var h = $('hint'); if (h) h.classList.add('burst');
    if (!AC && !muted) { try { audioReady(); } catch (err) {} }
  }
  function pressOff() {
    pressing = false;
    if (overflowTimer) { clearInterval(overflowTimer); overflowTimer = null; }
    var h = $('hint');
    if (!h || !h.classList.contains('burst')) return;
    /* 等这一节彻底缩回去，环再浮回来，避免环和残影叠在一起；
       连挤好几分钟的玩家可能会出现 pq 长时间不为 0，加个 4 秒兜底 */
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (!pressing && pq < 0.02) { h.classList.remove('burst'); clearInterval(timer); }
      else if (tries >= 40)      { h.classList.remove('burst'); clearInterval(timer); }
    }, 100);
  }
  poop.addEventListener('pointerdown', pressOn);
  window.addEventListener('pointerup', pressOff);
  window.addEventListener('pointercancel', pressOff);

  poop.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); pressOn(null); }
  });
  poop.addEventListener('keyup', function (e) {
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); pressOff(); }
  });
  poop.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* 重置账号：背包 / 容器 / 皮肤解锁 / 自动助手 / 云端排行榜全部归零 */
  /* 清云端档：先删旧行，再用 replace 写入完整空档。任何一步失败都保留护栏，下次启动继续清。 */
  function resetCloudProgress(epoch) {
    var ca = window.CloudAuth;
    if (!ca || !ca.savePush) return Promise.resolve(false);
    /* 不删行：删掉后云端只剩 null，别的设备无法分辨“主动重置”和“空档 bug”。
       直接 replace 写一份带 resetAt 的空档，让所有设备都认同一件事：这是主动归零。 */
    var blank = buildSaveObj();
    blank.resetAt = resetMarkerAt || Date.now();
    return ca.savePush(blank, { force: true, replace: true }).then(function (r) {
      if (epoch !== resetEpoch) return false;
      return !!(r && r.ok);
    }).catch(function () { return false; });
  }

  /* 重置账号：所有会进存档的进度统一归零；本地、云端、排行榜三处一起清 */
  function doReset() {
    resetEpoch++;                       /* 让所有在途云端回调作废，避免旧分数回灌 */
    resetMarkerAt = Date.now();         /* 主动重置标记：随空档一起进云端 */
    var epoch = resetEpoch;
    try { localStorage.setItem(RESET_GUARD_KEY, '1'); localStorage.setItem(RESET_CLOUD_GUARD_KEY, '1'); } catch (e) {}
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (cloudSaveTimer) { clearTimeout(cloudSaveTimer); cloudSaveTimer = 0; }
    syncing = false; pushingSave = false; saveDirty = false; conflicting = false;

    /* 货币 / 容器 / 等级 / 背包 / 装备 */
    bag = 0; toiletReset(); lv = 1; best = 0; vesselLevel = 0; bagItems = {}; equipped = {}; consumables = { potion1:'', potion2:'', food1:'', food2:'' }; autoPotion = autoPotionFrom(null);
    rawPoop = 0; resEarned = 0; resSpent = 0; itemEarned = {}; itemSpent = {}; saveRev = 0; saveAt = 0; bootSaveAt = 0;
    tech = {}; recipeFlags = {}; techActive = 'squeeze'; techOpen = {}; techCollapsed = {};
    techResearch = null; researchPending = false;

    /* 制作 / 行动队列 / 探索 / 挑战塔 */
    craftJobs = []; actionQueue = []; exploreQueue = []; craftPlan = freshCraftPlan();
    exploreData = { region:'', progress:{}, kills:{}, boss:{}, gather:{}, enteredAt:0, events:{},
      autoOn:false, lastAt:Date.now(), bossDaily:freshBossDaily() };
    towerNpc = { gift: 0, stage: 0, claimed: {} };
    towerBest = 0; towerStars = 0; towerCleared = {}; towerBattle = null; towerRafId = null;
    towerPendingResume = false; towerAutoChain = true;

    /* 便灵 / 科技研究 / 任务 / 每日 / 许愿 / NPC / 新手 */
    sysSeen = { tech: 0, craft: 0, spirit: 0 };
    daily = freshDaily();
    skinGranted = null; brilliant = 0; questClaimed = {}; curSkin = 'classic'; spiritOn = true;
    lifeCraft = 0; lifeBattle = 0; lifeExploreKills = 0; lifeBossRepeat = 0; lifeAutoMs = 0;
    signin = { last: '', days: 0 };
    rewardDaily = { day: '', used: {} };
    returnGift = { last:'', tier:'', pending:'' }; lastOfflineAwayMs = 0;
    timeGift = { day:'', got:{} }; saveTimeGift();
    achClaimed = {}; weekly = freshWeekly();
    fest = { key: festKey(), base: freshFestBase(), claimed: {} };
    clearTutDone();
    tutReplay = false;
    try { localStorage.removeItem('ls_tut_replay'); } catch (e0) {}
    spiritLvMap = {}; constelMap = {}; equipLv = {}; equipV = 0;
    npcData = { date:'', bought:{}, done:{} }; wishPity = 0; wishTotal = 0;
    combo = 0; comboBest = 0; comboBuffUntil = 0; comboBuffLv = 0; updateComboBuffHud();
    saveExtras = {}; cloudBaseRev = 0;

    /* 自动产出 / 离线 / 页面临时状态 */
    autoOn = AUTO.ENABLED !== false;
    autoOfflineMs = cfgNum(AUTO.OFFLINE_CAP_MS, 600000, 0, 604800000);
    autoIntervalMs = cfgNum(AUTO.INTERVAL_MS, 120000, 1000, 86400000);
    lastAutoAt = Date.now(); holdSince = 0; lastOfflineRes = null; lastSpiritFlush = 0;
    foodBuff = { name: '', mult: 1, start: 0, until: 0 };
    pile = 0; drop = 0; pq = 0; pressing = false;
    lastPile = -1; lastGrow = -1;

    /* 清掉所有会“复活”进度的本地键；音量/静音等设备设置保留 */
    ['ls_save_v1', 'ls_best', 'ls_combo_best', 'ls_skin', 'ls_skin_on', TECH_COLLAPSE_KEY, 'ls_save_owner'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    try { localStorage.setItem('ls_skin_on', '1'); } catch (e) {}

    T.forEach(function (t) { t.oy = 0; t.vo = 0; t.sq = 1; t.vs = 0; t.lx = 0; t.vl = 0; t.rot = 0; t.vr = 0; });
    comboEl.classList.remove('on', 'hot', 'blaze');
    clearLanded();
    applySkin(false);
    persist(); render(); renderSkins(); renderBagPanel(); buildRail();
    if (cloudSaveTimer) { clearTimeout(cloudSaveTimer); cloudSaveTimer = 0; }
    try { profileSoon(true); } catch (e) {}   /* 公开资料里的最高分/爬塔层也归零 */
    if (curPanel === 'craft') openMenu('tech');
    toast('正在清空全部进度…');

    /* 云端也整档清空；清完（或超时）再重载，避免旧云档在重载瞬间回灌 */
    var reloadStarted = false;
    function finishReset() {
      if (reloadStarted) return;
      reloadStarted = true;
      location.reload();
    }
    var me = window.CloudAuth && window.CloudAuth.me ? window.CloudAuth.me() : null;
    var cloudP = resetCloudProgress(epoch);
    var bestP = (me && window.CloudAuth.resetBest)
      ? window.CloudAuth.resetBest(me.user).catch(function () { return false; })
      : Promise.resolve(false);
    Promise.all([cloudP, bestP]).then(function (r) {
      if (epoch !== resetEpoch) return;
      setTimeout(finishReset, 180);
    }, function () { setTimeout(finishReset, 180); });
    setTimeout(finishReset, 3200);
  }
  /* 满容器自动冲水：复用 flushToilet 的入账/同步链路，堵点按更低的自动概率判定 */
  var lastSpiritFlush = 0;
  function spiritAutoFlushLv() { return spiritOn ? (backlineOf(curSkin).eff.autoflush || 0) : 0; }
  function maybeAutoFlush() {
    if (autoFlushing || !spiritAutoFlushLv()) return;
    if (toilet < vesselCap()) return;
    if (Date.now() - lastSpiritFlush < 60000) return;   /* 一分钟最多一次 */
    lastSpiritFlush = Date.now();
    autoFlushing = true;
    try { flushToilet(true, 1 - spiritAutoFlushLv()); ensureDaily(); daily.autoFlush += 1; } finally { autoFlushing = false; }
  }
  /* 冲容器：里面的 1~cap 坨一次性转入背包，并升容器 / 升等级 / 同步云端 */
  function flushToilet(auto, loss) {
    if (toilet <= 0) {
      if (!auto) toast(currentVessel().name + '是空的，先憋几坨～');
      return;
    }
    var n = toilet, pileEl = $('poopPile'), c = anchor();
    var bonus = Math.floor(n * 0.08 * scoopLv());   /* 铲屎效率：额外铲出来的部分 */
    var types = toiletTypes(), vbonus = 0;
    if (types > 1) vbonus = Math.min(0.18, (types - 1) * (backlineOf(curSkin).eff.variety || 0));
    var paid = Math.floor(n * (1 + vbonus) * (loss === undefined ? 1 : Math.max(0.4, loss))) + bonus;
    var oldVessel = currentVessel(), vi = vesselIndex(oldVessel);
    var wasFull = n >= vesselCap(oldVessel);   /* 只有满容器冲水才可能堵 */
    landed.slice().forEach(function (el) { el.classList.add('flushed'); });
    if (pileEl) pileEl.classList.add('flushing');
    setTimeout(function () { clearLanded(); if (pileEl) pileEl.classList.remove('flushing'); }, 460);
    var mixTxt = toiletMixText();
    grantFlavorPoop(toiletBatches, paid);
    toiletReset();
    settleAuto();                 /* 满容器暂停过就顺延倒计时，不重新计时 */
    var oldBag = bag;
    bag += paid; best = bag;   /* 累计分数增加；可制作存量改为对应风味便便 */
    ensureDaily();
    if (wasFull) daily.fullFlush += 1;
    if (!sysSeen.tech) sysSeen.tech = 1;
    persist(); syncBagToCloud();          /* 冲水立刻同步，不等 1.5s 防抖 */
    var rc = oldVessel.fx === 'cosmic' ? 'rgba(195,155,255,.95)' :
             oldVessel.fx === 'abyss' ? 'rgba(110,170,255,.95)' :
             oldVessel.fx === 'surge' ? 'rgba(120,210,255,.95)' : 'rgba(150,225,255,.95)';
    ring(c.x, c.y + 26, 22 + vi * 2, rc, 8, 520 + vi * 30, 1.1);
    confetti(c.x, c.y + 10, Math.min(22 + vi * 4, 80));
    sfxFlush(vi); pulse(11 + Math.min(vi, 10));
    if (navigator.vibrate) navigator.vibrate([24, 40, 18]);
    banner((auto ? '便灵代冲 · ' : oldVessel.label + '！') + '+' + fmt(paid) + ' 入袋' +
           (vbonus ? ' 杂食 +' + Math.round(vbonus * 100) + '%' : '') +
           (mixTxt ? ' · ' + mixTxt : '') +
           (bonus ? ' 铲屎 +' + fmt(bonus) : ''));
    var newLv = levelFrom(bag);
    if (newLv > lv) {
      var oldLv = lv;
      var crossed = unlockNotices(oldLv, newLv);   /* 本次跨越的所有系统解锁，批量提示 */
      lv = newLv;
      refreshRail();
      setTimeout(function () {
        banner('LEVEL UP · Lv.' + lv); sfxLevel();
        if (crossed.length) {
          setTimeout(function () {
            if (crossed.indexOf('排行榜') >= 0) syncBagToCloud();
            sfxUnlock();
            /* 系统解锁是关键信息，改用需点击关闭的确认框，避免一闪而过被错过 */
            askConfirm('新功能解锁 · Lv.' + lv,
              '恭喜升级！本次解锁：<br><b>' + crossed.join('、') + '</b><br><br>可以在「更多」里找到新功能。',
              '知道了', '好的');
          }, 500);
        }
        confetti(c.x, c.y + 6, 40);
        ring(c.x, c.y + 20, 20, 'rgba(255,220,150,.95)', 9, 420, 1);
        pulse(14);
      }, 480);
    }
    render();
    var allowClog = CLOG.FULL_ONLY === false || wasFull;
    if (tutDone && allowClog && Math.random() < clogChance(!!auto)) setTimeout(openBattle, 760);
  }
  $('flush').addEventListener('click', function () { flushToilet(); });
  var burstBtnEl = $('burstBtn');
  if (burstBtnEl) {
    /* 按钮在挤压舞台内：先掐掉指针事件，别让它被「按住出屎」和 iOS 长按吞掉 */
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function (ev) {
      burstBtnEl.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    burstBtnEl.addEventListener('click', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      if (e && e.stopPropagation) e.stopPropagation();
      doBurst();
    });
  }

  /* ================= 战斗：搋子通马桶 =================
     一下一下点搋子往下压，进度会自己回落，连续点才通得开。 */
  var btOpen = false, btDone = false, btP = 0, btKick = 0, btShake = 0, btRaf = 0, btLast = 0, btStart = 0;

  function paintBattle() {
    var pr = $('bProg');
    if (pr) pr.style.width = (btP * 100).toFixed(1) + '%';
    var pc = $('bPct');
    if (pc) pc.textContent = String(Math.round(btP * 100));
    var pl = $('bPlunger');
    if (pl) {
      pl.style.transform = 'translateY(' + (btKick * 26).toFixed(1) + 'px) rotate(' + (btKick * 1.6).toFixed(2) +
        'deg) scaleY(' + (1 - btKick * 0.07).toFixed(3) + ')';
    }
    var bl = $('bBlock');
    if (bl) {
      bl.style.transform = 'translate(' + ((btKick - .5) * 2).toFixed(1) + 'px,' +
        ((-btP * 26) + btShake * 3).toFixed(1) + 'px) scale(' + (1 - btP * 0.14).toFixed(3) + ')';
      bl.style.opacity = (1 - btP * 0.4).toFixed(2);
    }
    var w = $('bWater');
    if (w) {
      var hh = Math.round(6 + btP * 140);
      w.setAttribute('y', String(318 - hh));
      w.setAttribute('height', String(hh));
    }
  }

  function btWin() {
    btDone = true;
    paintBattle();
    bag += 5; best = bag; addRaw(5);
    persist(); syncBagToCloud(); render();
    var c = anchor();
    ring(c.x, c.y + 20, 24, 'rgba(255,210,140,.95)', 8, 460, 1);
    confetti(c.x, c.y, 30);
    $('bGain').textContent = '5';
    $('bTime').textContent = ((performance.now() - btStart) / 1000).toFixed(1);
    setTimeout(function () {
      $('bResult').classList.add('show');
      $('battle').classList.add('fin');
    }, 420);
  }

  function btPump() {
    if (!btOpen || btDone) return;
    btP = Math.min(1, btP + 0.055 + Math.random() * 0.02);
    btKick = 1;
    btShake = 1;
    if (navigator.vibrate) navigator.vibrate(14);
    var stg = $('bStage');
    if (stg) { stg.classList.remove('pump'); void stg.offsetWidth; stg.classList.add('pump'); }
    paintBattle();
    if (btP >= 1) btWin();
  }

  function btLoop(t) {
    if (!btOpen) return;
    var dt = Math.min((t - btLast) / 1000, .05); btLast = t;
    if (!btDone) {
      btP = Math.max(0, btP - dt * 0.055);        /* 松手就回落，逼着连点 */
      btKick *= 0.86;
      btShake *= 0.9;
      paintBattle();
    } else {
      btKick *= 0.9;
    }
    btRaf = requestAnimationFrame(btLoop);
  }

  function openBattle() {
    if (btOpen) return;
    if (!spiritOn) { toast('先在便灵面板装备一只便灵再上场'); return; }
    btOpen = true; btDone = false; btP = 0; btKick = 0; btShake = 0;
    $('bResult').classList.remove('show');
    $('battle').classList.remove('fin');
    btStart = performance.now();
    /* 容器不一定是马桶：标题跟着当前容器走（夜壶 / 水桶 / 马桶 …） */
    var btl = $('bTitle');
    if (btl) btl.textContent = currentVessel().name + '堵了';
    $('battle').classList.add('show');
    paintBattle();
    btLast = performance.now();
    cancelAnimationFrame(btRaf);
    btRaf = requestAnimationFrame(btLoop);
  }

  function closeBattle() {
    btOpen = false;
    cancelAnimationFrame(btRaf);
    $('battle').classList.remove('show');
    $('bResult').classList.remove('show');
    $('battle').classList.remove('fin');
    pumpActions();
  }
  var btStage = $('bStage');
  if (btStage) {
    btStage.addEventListener('pointerdown', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      btPump();
    });
  }
  $('bTake').addEventListener('click', closeBattle);

  try { window.__openBattle = openBattle; } catch (e) {}

  try { window.__clogChance = clogChance; } catch (e) {}
  try {
    window.__lsTech = { start: function (id) { startResearch(techById(id), true); }, state: function () { return { r: techResearch, q: actionQueue.filter(function (a) { return a.k === 'research'; }).map(function (a) { return a.id; }), pending: researchPending, tech: tech }; }, speed: rspdLv, dur: function (id) { return researchDur(techById(id)); }, choice: function (id) { openResearchChoice(id); }, queue: function () { return { actions: actionQueue.slice(), busy: busyNow(), explore: exploreView, craft: craftJobs.length, research: techResearch && techResearch.id }; }, qstart: function (id) { startResearch(techById(id), false); }, startExplore: function (id) { exploreEnter(id); }, leave: function () { exploreLeave(); }, craft: function (rid, n) { var r = recipeById(rid); actionQueue.push({k:'craft',rid:rid,n:n||1,dur:craftDur(r,n||1)}); pumpActions(); }, pump: pumpActions };
    window.__lsOpenMenu = function (p) { try { openMenu(p); } catch (e) {} };
    /* 存档排查用：管理猿/协作者可在控制台检查云拉取结果，不参与正常玩法 */
    window.__lsCloudPull = function (u) { try { return doCloudPull(u || cloudUser()); } catch (e) { return Promise.resolve('error'); } };
    window.__lsCloudState = function () { return { owner: ownerGet(), user: cloudUser(), rev: cloudRevSafe() }; };
    function cloudRevSafe() { try { return cloudBaseRev; } catch (e) { return -1; } }
    window.__lsGive = function (n) { addRaw(n); render(); renderTechPanel(); persist(); };
    window.__lsToilet = function (s, n) { addToilet(n, s); render(); persist(); };
    window.__lsFlush = function () { flushToilet(); };
    window.__lsMix = function () { return { toilet: toilet, mix: toiletBatches.slice(), worth: toiletWorth(), text: toiletMixText() }; };
    /* 属性三段调参用：只吐数字，方便脚本做占比对照 */
    window.__lsStat = function () {
      var z = statZones();
      return {
        hp: playerStat('hp'), atk: playerStat('atk'), def: playerStat('def'),
        crit: playerStat('crit'), spd: playerStat('spd'),
        base: { hp: Math.round(z.base.hp * z.baseMul), atk: Math.round(z.base.atk * z.baseMul), def: Math.round(z.base.def * z.baseMul) },
        gear: { hp: Math.round(z.gear.hp), atk: Math.round(z.gear.atk), def: Math.round(z.gear.def) },
        spirit: { hp: Math.round(z.sp.hp), atk: Math.round(z.sp.atk), def: Math.round(z.sp.def) },
        lv: lv, spiritLv: spiritLv(curSkin), constel: constelOf(curSkin),
        rb: { n: RB.n, pts: RB.pts, lv: RB.lv }, score: rbScoreNow(), ready: rbReady()
      };
    };
    window.__lsAssim = function () { tickAssimilate(); return toiletBatches.slice(); };
    window.__lsSkin = function (id) { curSkin = id; spiritOn = true; applySkin(false); persist(); };
  } catch (e) {}
  try { window.__mergeSaveLocalRemote = mergeSave; } catch (e) {}
  try { window.towerEnter = towerEnter; } catch (e) {}
  $('reset').addEventListener('click', function () {
    function ask() { $('resetOverlay').classList.add('show'); }
    if (adValid(ADS.REVIVE)) { adAfterClose = ask; showAd(ADS.REVIVE, '继续游戏'); }
    else ask();
  });
  $('resetConfirm').onclick = function () { $('resetOverlay').classList.remove('show'); doReset(); };
  $('resetCancel').onclick = function () { $('resetOverlay').classList.remove('show'); };
  $('resetOverlay').addEventListener('click', function (e) { if (e.target === this) $('resetCancel').click(); });

  /* ============================================================
     8. 渲染 UI
     ============================================================ */
  function localBest() { try { return parseInt(localStorage.getItem('ls_best') || '0', 10) || 0; } catch (e) { return 0; } }
  function setLocalBest(v) { try { localStorage.setItem('ls_best', v); } catch (e) {} }

  function render() {
    applyScene();
    checkQuests();
    tickResearch();
    if (techResearch && Date.now() - lastResearchPaint > 250) { lastResearchPaint = Date.now(); paintResearch(); }
    var v = currentVessel(), cap = vesselCap(v), compact = cap > 8;
    $('score').textContent = fmt(bag);
    $('barLv').textContent = 'Lv.' + lv;
    $('barPct').textContent = fmt(bag) + ' / ' + fmt(need(lv));
    var from = need(lv - 1), to = need(lv);
    $('bar').style.width = Math.min(100, Math.max(0, (bag - from) / (to - from) * 100)) + '%';
    if ($('best')) $('best').textContent = fmt(bag);
    $('vesselName').innerHTML = '<span class="vic">' + ICONS.pot + '</span>' + v.name;
    $('toiletPct').textContent = fmt(toilet) + ' / ' + fmt(cap);
    var mixEl = $('toiletMix');
    if (mixEl) {
      var mtxt = toilet > 0 ? toiletMixText() : '';
      var beff = backlineOf(curSkin).eff;
      if (beff.assimilate && toilet > 0) mtxt = (mtxt ? mtxt + ' · ' : '') + '同化 ' + fmtSec(assimInterval()) + '/坨';
      mixEl.textContent = mtxt;
    }
    $('toiletSlots').style.display = compact ? 'none' : 'flex';
    var slots = $('toiletSlots').children;
    for (var i = 0; i < slots.length; i++) slots[i].classList.toggle('on', !compact && i < toilet);
    $('toiletBar').classList.toggle('show', compact);
    $('toiletBarFill').style.width = Math.min(100, toilet / cap * 100).toFixed(2) + '%';
    var pc = $('pileCount');
    pc.classList.toggle('show', compact && toilet > 0);
    if (compact && toilet > 0) pc.textContent = fmt(toilet) + ' 坨待入袋';
    var has = toilet > 0, fb = $('flush');
    fb.disabled = !has;                      /* 有 1~cap 坨就能冲，满容器只是高亮提示 */
    fb.classList.toggle('ready', toilet >= cap);
    fb.innerHTML = '<span class="vic">' + ICONS.pot + '</span>' +
      (has ? v.label + ' +' + fmt(toilet) : v.label + ' 0/' + fmt(cap));
    fb.title = v.name + ' · 容量 ' + fmt(cap) + (toilet >= cap ? ' · 满桶冲水可能堵，疏通科技可降低概率' : '');
    var at = $('autoToggle');
    if (at) at.innerHTML = ICONS.robot + (autoOn ? ' 自动：开' : ' 自动：关');
    updateComboBuffHud();
    updateHelper();
    updateBurst();
  }

  /* ============================================================
     9. 账号
     ============================================================ */
  function refreshUser() {
    var me = window.CloudAuth.me();
    if (typeof syncHelperVisible === 'function') syncHelperVisible();
    if (me) {
      $('whoTxt').textContent = me.nickname + (isAdmin() ? ' · 管理员' : '');
      if ($('stDot')) $('stDot').classList.toggle('on', !!cloudOn);
      $('useracts').innerHTML = '<button id="logout" class="sm ghost">退出</button>';
      $('logout').onclick = function () {
        /* 退出前先把最新进度推上云；推成功了才清本地，避免断网时丢档 */
        var raw = null;
        try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
        var done = false;
        var finish = function (pushed) {
          if (done) return;
          done = true;
          var who = (window.CloudAuth.me && window.CloudAuth.me()) || {};
          /* 没推上去：把最后这份进度留进待同步队列，下次登录同一账号自动补推。
             必须有明确账号归属才存，否则宁可不存也不能把进度错推给别人。 */
          if (!pushed && raw && who.user) pendingPushSet(who.user, raw);
          else pendingPushClear();   /* 推成功/无进度/无归属：清掉旧残留，避免下次误推过期档 */
          /* 真退出：连"记住账号"一起清掉，否则刷新后会被自动登录又拉回来 */
          try { if (window.CloudAuth.clearCred) CloudAuth.clearCred(); } catch (e) {}
          window.CloudAuth.logout();
          /* 不管推没推上，本机一律清干净：退出就该是不留痕迹的数据（pending 除外，它单独存） */
          ['ls_save_v1', 'ls_best', 'ls_combo_best', 'ls_skin', 'ls_save_owner', 'ls_me', 'ls_cred', TUT_DONE_KEY].forEach(function (k) {
            try { localStorage.removeItem(k); } catch (e) {}
          });
          try { sessionStorage.clear(); } catch (e) {}
          toast(pushed ? '已退出 · 下次登录自动恢复' : '已退出 · 最后一次进度已暂存，下次登录补同步');
          setTimeout(function () { location.reload(); }, 900);
        };
        setTimeout(function () { finish(false); }, 4000);   /* 断网也不许把退出卡住 */
        if (raw) cloudPush(false).then(function (ok) {
          /* 超时已放行但 push 其实成功了：补清 pending，避免下次登录重复推旧档 */
          if (ok) pendingPushClear();
          finish(ok);
        }).catch(function () { finish(false); });
        else finish(true);
      };
    } else {
      $('whoTxt').textContent = '未登录';
      if ($('stDot')) $('stDot').classList.toggle('on', !!cloudOn);
      $('useracts').innerHTML = '<button id="login" class="sm ghost">登录 / 注册</button>';
      $('login').onclick = openAuth;
    }
    updateAvatarChip();
    /* 设置面板里的账号块 */
    var sw = $('setWho');
    if (sw) sw.textContent = me ? (me.nickname + ' · 存档已同步' + (cloudOn ? '云端' : '')) : '未登录 · 进度只存在本机';
    var sl = $('setLogin'), so = $('setLogout');
    if (sl) { sl.hidden = !!me; if (!sl._b) { sl._b = 1; sl.onclick = openAuth; } }
    if (so) {
      so.hidden = !me;
      if (!so._b) { so._b = 1; so.onclick = function () { var b = $('logout'); if (b) b.click(); }; }
    }
    var se = $('setEmail'), seb = $('setEmailBox');
    if (se) {
      se.hidden = !me;
      se.textContent = me && me.email ? '更换' : '绑定';
      if (!se._b) { se._b = 1; se.onclick = function () {
        if (!me) return toast('先登录再绑定邮箱');
        if (seb) { seb.hidden = !seb.hidden; if (!seb.hidden) { if ($('setEmailInput')) $('setEmailInput').value = (me && me.email) || ''; if ($('setEmailMsg')) $('setEmailMsg').textContent = ''; } }
      }; }
      if (!me && seb) seb.hidden = true;
    }
    var seg = $('setEmailGo');
    if (seg && !seg._b) {
      seg._b = 1;
      seg.onclick = function () {
        var email = $('setEmailInput') ? $('setEmailInput').value.trim() : '';
        var pass = $('setEmailPass') ? $('setEmailPass').value : '';
        if (!email) { if ($('setEmailMsg')) $('setEmailMsg').textContent = '先填邮箱'; return; }
        if (!pass) { var c = window.CloudAuth.savedCred && window.CloudAuth.savedCred(); if (c) pass = c.p; }
        if (!pass) { if ($('setEmailMsg')) $('setEmailMsg').textContent = '填一下当前密码，用来验证身份'; return; }
        if ($('setEmailMsg')) $('setEmailMsg').textContent = '发送中…';
        window.CloudAuth.bindEmail(email, pass).then(function (r) {
          if ($('setEmailMsg')) $('setEmailMsg').textContent = (r && r.msg) ? r.msg : (r && r.ok ? '验证邮件已发送，去邮箱点确认' : '发送失败，稍后再试');
          if (r && r.ok) toast('验证邮件已发送');
        }, function () { if ($('setEmailMsg')) $('setEmailMsg').textContent = '发送失败，检查网络'; });
      };
    }
    if (typeof refreshRail === 'function') refreshRail();
  }

  /* 云端 best 与本地背包对齐：云端比本地高也要拉回来，否则榜单会一直显示旧值 */
  var syncing = false, syncFailTip = 0, resetEpoch = 0;
  function syncBagToCloud() {
    var me = window.CloudAuth.me(), epoch = resetEpoch;
    if (!cloudOn || !me) return;
    if (lv < RANK_UNLOCK_LV) { syncing = false; return; }   /* 低等级不写榜，省一次云请求 */
    /* 重置还没真正清完云榜/云档时，不要拿旧榜分数去写 0，否则 setBest 会一直失败 */
    try {
      if (localStorage.getItem(RESET_GUARD_KEY) || localStorage.getItem(RESET_CLOUD_GUARD_KEY)) {
        syncing = false;
        return;
      }
    } catch (e) {}
    if (syncing) { scheduleSave(); return; }   /* 同步中又冲水：排一次补同步 */
    syncing = true;
    function fail() {
      syncing = false;
      var t = performance.now();
      if (t - syncFailTip > 3000) {
        syncFailTip = t;
        toast('云端同步失败 · 请重新登录一次');
      }
    }
    window.CloudAuth.pullBest(me.user).then(function (b) {
      if (epoch !== resetEpoch) { syncing = false; return; }  /* 重置后丢弃在途结果 */
      var cloudBest = Number(b) || 0;
      if (cloudBest === bag) { syncing = false; return; }
      /* 云端榜比本机高：先把差额补回本机，再把两边对齐；不要直接把本机写低 */
      if (cloudBest > bag) {
        var add = cloudBest - bag;
        bag = cloudBest; best = bag; rawPoop += add; lv = levelFrom(bag);
        persist(); render(); renderSkins(); renderBagPanel();
        syncing = false;
        return;
      }
      window.CloudAuth.setBest(me.user, bag).then(function (ok) {
        if (epoch === resetEpoch && !ok) fail(); else syncing = false;
      }).catch(fail);
    }).catch(fail);
  }
  function scheduleSave() {
    var me = window.CloudAuth.me(), epoch = resetEpoch;
    if (!cloudOn || !me) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      if (epoch === resetEpoch) syncBagToCloud();
    }, (window.LS_CONFIG && window.LS_CONFIG.SAVE_DEBOUNCE_MS) || 1500);
  }

  /* ============================================================
     10. 皮肤面板
     ============================================================ */
  var comboBest = 0;
  try { comboBest = parseInt(localStorage.getItem('ls_combo_best') || '0', 10) || 0; } catch (e) {}
  /* 便灵只从结伴获得（另有新手任务直送）；累计便便与连击不再解锁便灵 */
  function unlocked(s) { return !!(skinGranted && skinGranted[s.id]) || s.id === 'classic'; }
  /* 结伴：只花璀璨结伴便便伙伴；重复返还 2 璀璨，协作者原有解锁规则完全保留 */
  function gachaOnce() {
    if (brilliant < GACHA_COST) { toast('璀璨不够 · 完成新手/主线任务可拿璀璨'); return; }
    var pool = SKINS.filter(function (s) { return s.id !== 'classic'; });
    if (!pool.length) return;
    var weights = pool.map(function (s) { return Math.max(1, Math.round(100 / (s.worth || 1))); });
    var total = 0, i;
    for (i = 0; i < weights.length; i++) total += weights[i];
    var roll = Math.random() * total, pick = pool[pool.length - 1];
    for (i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { pick = pool[i]; break; } }
    takeItem('brilliant', GACHA_COST);
    if (unlocked(pick)) {
      var add = constelAdd(pick.id);
      if (add.full) { addItem('brilliant', 3); toast('共鸣已满 · 返还 3 璀璨便便'); }
      else toast(charName(pick.id) + ' · 共鸣 ' + add.c + ' 层');
    } else {
      if (!skinGranted) skinGranted = {};
      skinGranted[pick.id] = true;
      if (!sysSeen.spirit) { sysSeen.spirit = 1; setTimeout(refreshRail, 0); }
      toast('结伴成功 · ' + charName(pick.id));
      spiritFirstGuide();
    }
    persist(); renderSkins(); renderBagPanel(); renderStatPanel(); renderTaskPanel();
  }
  /* .118 收集进度：把「下一只从哪来」写进便灵面板。
     结伴抽卡池会优先给未拥有的（见 drawSpirit 的 fresh 过滤），这条提示是真能执行的；
     另把能直送的两只写清楚，避免玩家只盯着随机池。 */
  var SKIN_FREE_SOURCE = {
    classic: '初始伙伴',
    shades:  '七日签到第 3 天',
    lava:    '新手任务 Lv.10'
  };
  function skinFreeHint() {
    var out = [];
    Object.keys(SKIN_FREE_SOURCE).forEach(function (id) {
      if (!unlocked(skinById(id))) out.push(charName(id) + ' · ' + SKIN_FREE_SOURCE[id]);
    });
    return out;
  }
  function nextSkinHint() {
    var left = SKINS.length - SKINS.filter(unlocked).length;
    if (left <= 0) return '全部便灵已收集 · 重复抽到转为共鸣';
    return '还差 ' + left + ' 只 · 优先抽没拥有的';
  }
  /* 免费来源详情收进原生 details 折叠：默认只显示一句主句，想看再点开，
     不再把「还差几只 + 抽卡规则 + 免费清单」三条信息挤在一行小字里。 */
  function skinFreeHtml() {
    var out = [];
    Object.keys(SKIN_FREE_SOURCE).forEach(function (id) {
      if (!unlocked(skinById(id))) out.push('<span>▸ ' + charName(id) + ' · ' + SKIN_FREE_SOURCE[id] + '</span>');
    });
    if (!out.length) return '';
    return '<details class="gacha-free"><summary>哪几只能免费拿 (' + out.length + ')</summary>' + out.join('') + '</details>';
  }
  function renderGachaBox() {
    var gb = $('gachaBox'); if (!gb) return;
    var owned = SKINS.filter(unlocked).length;
    gb.innerHTML = '<div class="gacha-card compact"><div class="gacha-head"><b>✨ 结伴</b>' +
      '<span class="gacha-cur">' + ICONS.star + ' 已收集 ' + owned + '/' + SKINS.length + '</span>' +
      '<button type="button" class="primary" data-gacha-go="1">去结伴</button></div>' +
      '<div class="gacha-next">' + nextSkinHint() + skinFreeHtml() + '</div></div>';

    var b = gb.querySelector('[data-gacha-go]');
    if (b) b.onclick = function () { openMenu('wish'); };
  }
  /* 图鉴增量：只加介绍/语音数据，不改 SKINS 与解锁表 */
  var SKIN_LORE = {
    classic: { desc:'最朴实的起点，软乎乎地蹲在掌心里慢慢长大。', voice:'别看我圆，我可是会陪你蹲很久的！' },
    gold:    { desc:'圆滚滚的肚皮像小金库，冲水时叮当响。', voice:'金光一闪，今天也是发财的一天！' },
    jade:    { desc:'像一块温润翡翠，摸起来软软又清凉。', voice:'别急，先深呼吸，像我一样凉快。' },
    ice:     { desc:'自带冰蓝光泽，连蓄力都像在吹空调。', voice:'热吗？靠近我，给你降降温。' },
    grape:   { desc:'晶莹的紫水晶光，走路都带着果香。', voice:'我是紫晶葡萄，甜度刚刚好哦。' },
    lava:    { desc:'肚子里藏着小火苗，越挤越有劲。', voice:'让一让，火山要爆发啦！' },
    rainbow: { desc:'颜色会随着心情流动，越看越舍不得眨眼。', voice:'彩虹落下来的时候，记得许愿呀。' },
    shades:  { desc:'一副墨镜遮住眼神，连堵点都变得有型。', voice:'别问几点，问就是帅。' },
    super:   { desc:'小披风永远在飘，冲水瞬间自带起飞特效。', voice:'便便超人，出动！' },
    candy:   { desc:'粉色糖霜撒满全身，连气氛都变甜了。', voice:'今天也想被你捧在手心里～' },
    neon:    { desc:'身上绕着霓虹光带，待机时像在打拍子。', voice:'电流已充满，跟我的节奏走！' },
    galaxy:  { desc:'身体里藏着一整条银河，安静时有星尘落下。', voice:'我的家啊，在很远很远的那片星海。' },
    diamond: { desc:'每一面都在折射光，连影子都镶着边。', voice:'闪一下，就够你记住我了吧？' },
    mecha:   { desc:'全身机甲纹路，启动时光效像引擎点火。', voice:'系统上线，产能全开！' },
    dragon:  { desc:'金鳞一片片亮起，登场时像龙王巡游。', voice:'吾乃龙王，这泡屎要有排面。' },
    ghost:   { desc:'半透明的身体飘着蓝光，安静得没有声音。', voice:'嘘——我是悄悄路过的幽灵哦。' },
    popcorn: { desc:'一颗颗小爆米花在肚子里噼啪作响，越挤越炸。', voice:'别摇我，摇多了会炸你一脸！' },
    bubble:  { desc:'外面裹着一层永远吹不破的泡泡糖，挨打时特别弹。', voice:'来呀，打碎我的泡泡试试？' },
    clock:   { desc:'体内有一圈小齿轮，转得越快，出手越准。', voice:'时间不等人，但我可以等你。' },
    magnet:  { desc:'浑身带磁，连便便里的养分都被它吸得干干净净。', voice:'靠近我，好的东西都会留下。' },
    mirror:  { desc:'表面像镜子一样亮，谁打它，谁就照见自己的疼。', voice:'你对我做什么，我就还你什么。' },
    orb:     { desc:'一团悬空的星尘球，魔力多到从缝隙里漏出来。', voice:'抬头看，那颗星是我掉下来的。' },
    void:    { desc:'身体像黑夜，星点在周围缓慢旋转，传说中的终点。', voice:'虚空之中，万物皆屎。' }
  };

  function skinPct(n) { return (((n - 1) * 100).toFixed(1).replace(/\.0$/, '')) + '%'; }
  function skinStatBar(label, value, max) {
    var w = Math.max(4, Math.min(100, Math.round(value / max * 100)));
    return '<div class="stat-row"><span>' + label + '</span><i><b style="width:' + w + '%"></b></i><em>' + value + '</em></div>';
  }

  function skinStatBar(label, value, max) {
    var w = Math.max(4, Math.min(100, Math.round(value / max * 100)));
    return '<div class="stat-row"><span>' + label + '</span><i><b style="width:' + w + '%"></b></i><em>' + value + '</em></div>';
  }

  function playSkinVoice(s) {
    if (!s) return;
    var line = (SKIN_LORE[s.id] && SKIN_LORE[s.id].voice) || ('我是' + charName(s.id) + '，今天的便便也交给我吧！');
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(line);
        u.lang = 'zh-CN'; u.rate = 1.05; u.pitch = skinRarity(s.id) >= 3 ? 0.9 : 1.15;
        window.speechSynthesis.speak(u);
      }
      toast('「' + charName(s.id) + '」：' + line);
    } catch (e) {
      toast('「' + charName(s.id) + '」：' + line);
    }
  }

  var spiritDetail = null;
  var spiritFilter = 'all';
  function renderSkins() {
    var box = $('spiritBody');
    if (!box) return;
    if (spiritDetail) return renderSpiritDetail(box, spiritDetail);
    var owned = SKINS.filter(unlocked);
    var html = (gearLocked() ? '<div class="eq-lock">' + ICONS.lock + ' <span>' + gearLockWhy() + ' · 便灵锁定</span></div>' : '') +
      '<div id="gachaBox"></div>' +
      '<div class="spirit-filters">' +
        '<button type="button" class="spirit-filter' + (spiritFilter === 'all' ? ' on' : '') + '" data-spirit-filter="all">全部 ' + SKINS.length + '</button>' +
        '<button type="button" class="spirit-filter' + (spiritFilter === 'owned' ? ' on' : '') + '" data-spirit-filter="owned">已获得 ' + owned.length + '</button>' +
      '</div>';
    html += '<div class="spirit-grid">';
    (spiritFilter === 'owned' ? owned : SKINS).forEach(function (sk) {
      var ok = unlocked(sk), on = sk.id === curSkin, lv = spiritLv(sk.id), r = skinRarity(sk.id);
      var c = constelOf(sk.id), on2 = on && spiritOn;
      html += '<div class="spirit-card r' + r + (on2 ? ' on' : '') + (ok ? '' : ' locked') + '" data-spd="' + sk.id + '" role="button" tabindex="0">' +
        (ok ? '' : '<span class="lock-tag">' + ICONS.lock + '</span>') +
        '<span class="sp-art">' + skinPreview(sk) + '</span>' +
        '<b>' + sk.name + '</b>' +
        '<span class="sp-rar r' + r + '">' + rarName(r) + ' · Lv.' + (ok ? lv : '—') + (ok && c ? ' · 共鸣' + c : '') + '</span>' +
        (on2 ? '<span class="sp-on">出战</span>' : '') +
      '</div>';
    });
    html += '</div>';
    box.innerHTML = html;
    renderGachaBox();
    Array.prototype.forEach.call(box.querySelectorAll('[data-spirit-filter]'), function (el) {
      el.onclick = function () {
        spiritFilter = el.getAttribute('data-spirit-filter');
        renderSkins();
      };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-spd]'), function (el) {
      el.onclick = function () {
        var id = el.getAttribute('data-spd');
        var sk = skinById(id);
        if (!unlocked(sk)) {
          toast('「' + sk.name + '」可在结伴里抽到，或到制作 → 炼金用材料炼出来');
          return;
        }
        spiritDetail = id;
        renderSkins();
      };
    });
  }

  /* 共鸣条：6 格，点亮几格就是几层共鸣 */
  function renderConstelBlock(id) {
    var c = constelOf(id);
    var dots = '';
    for (var i = 1; i <= CONSTEL_MAX; i++) dots += '<i class="' + (i <= c ? 'on' : '') + '"></i>';
    var next = c >= CONSTEL_MAX
      ? '<span class="cn-next full">已满共鸣 · 再抽到会返还 3 璀璨便便</span>'
      : '<span class="cn-next">再抽到一只 → 共鸣 ' + (c + 1) + ' 层（三围 +6% · 技能强度 +10%）</span>';
    return '<div class="cn-block"><div class="cn-head"><b>共鸣</b><span>' + c + ' / ' + CONSTEL_MAX + ' 层</span></div>' +
      '<div class="cn-dots">' + dots + '</div>' +
      '<div class="cn-talent">' + constelTalent(id) + '</div>' +
      next + '</div>';
  }
  /* 后勤技能：原来科技树里的小屎崽四条线，现在挂在每只便灵的详情页，全体共享 */
  function spiritBacklineHtml(id) {
    var bl = backlineOf(id), prod = charProduction(id);
    var rows = bl.skills.map(function (sk) {
      return '<div class="spd-bskill">' + backlineBadge(sk.k, 'sm') + '<div class="spd-bskill-txt"><b>' + sk.n + '</b><span>' + sk.d + '</span></div></div>';
    }).join('');
    return '<div class="spd-back">' +
      '<div class="spd-back-head"><b>后勤技能</b><span>' + bl.skills.length + ' 个 · 随等级增强</span></div>' +
      '<div class="spd-talent"><span>天赋</span>挤压 <b>×' + prod.squeeze.toFixed(2) + '</b>' +
        ' · 挂机 <b>×' + prod.idle.toFixed(2) + '</b> · 采集 <b>×' + prod.harvest.toFixed(2) + '</b></div>' +
      rows + '</div>';
  }

  function renderSpiritDetail(box, id) {
    var sk = skinById(id);
    var lv = spiritLv(id), r = skinRarity(id), skl = spiritSkill(id);
    var c = spiritCost(id), maxed = lv >= spiritCap();
    var cd = c.item ? bagItemDef(c.item) : null;
    var cf = c.flavor ? bagItemDef(c.flavor) : null;
    var havePoop = rawPoop >= c.poop, haveItem = !c.item || bagCount(c.item) >= c.n;
    var haveFlavor = !c.flavor || bagCount(c.flavor) >= c.flavorN;
    var hp = spiritStat('hp', id), atk = spiritStat('atk', id), def = spiritStat('def', id);
    var html = '<button type="button" class="equip-back" data-spback="1">‹ 返回便灵</button>' +
      (gearLocked() ? '<div class="eq-lock">' + ICONS.lock + ' <span>' + gearLockWhy() + ' · 便灵已锁定，停下探索后可以喂养和换出战</span></div>' : '') +
      '<div class="spd-hero r' + r + '">' +
        '<span class="spd-art">' + skinPreview(sk) + '</span>' +
        '<div class="spd-info"><b>' + sk.name + '</b>' +
          '<span class="sp-rar r' + r + '">' + rarName(r) + '</span>' +
          '<div class="spd-lv">Lv.<b>' + lv + '</b> / ' + SPIRIT_MAX +
            '<span class="spd-bar"><i style="width:' + ((lv - 1) / (SPIRIT_MAX - 1) * 100).toFixed(0) + '%"></i></span>' +
          '</div>' +
          '<span class="spd-cond">' + (!unlocked(sk) ? '结伴获得' : (sk.id === curSkin ? (spiritOn ? '已装备 · 出战中' : '已卸下') : '已获得')) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="spd-stats">' +
        '<div><label>生命</label><b>' + fmt(hp) + '</b><i>基础 ' + SPIRIT_BASE.hp + '</i></div>' +
        '<div><label>攻击</label><b>' + fmt(atk) + '</b><i>基础 ' + SPIRIT_BASE.atk + '</i></div>' +
        '<div><label>防御</label><b>' + fmt(def) + '</b><i>基础 ' + SPIRIT_BASE.def + '</i></div>' +
      '</div>' +
      '<div class="spd-mod"><span>稀有度系数 <b>×' + spiritCoef(id).toFixed(2) + '</b></span>' +
        '<span>等级系数 <b>×' + spiritGrowth(id).toFixed(2) + '</b></span>' +
        '<span>共鸣系数 <b>×' + constelMul(id).toFixed(2) + '</b></span></div>' +
      renderConstelBlock(id) +
      '<div class="spd-skill">' + skillBadge(skl, 'lg') + '<div class="spd-skill-main"><span class="spd-skill-tag">战斗技能</span><b>' + skl.n + '</b><p>' + skl.d + '</p></div></div>' +
      spiritBacklineHtml(id) +
      '<div class="spd-lore"><p>' + ((SKIN_LORE[id] && SKIN_LORE[id].desc) || '便灵图鉴中的一位伙伴。') + '</p>' +
        '<button type="button" class="sm ghost" data-voice="' + id + '">听它说一句</button></div>';

    html += '<div class="spd-up">';
    if (maxed) {
      html += '<p class="spd-up-max">' + (spiritCap() < SPIRIT_MAX ? '已到角色等级上限 · Lv.' + spiritCap() + ' · 先升级角色' : '已经喂到顶了 · Lv.' + SPIRIT_MAX) + '</p>';
    } else {
      html += '<div class="spd-up-head"><b>升到 Lv.' + (lv + 1) + (c.gate ? ' · ' + c.gate + '突破' : '') + '</b>' +
        '<span>' + (c.gate ? '需要特殊材料' : '日常喂养') + '</span></div>' +
        '<div class="spd-cost">' +
          '<span class="' + (havePoop ? '' : 'lack') + '">' + itemPic('poop') + ' 需 ' + fmt(c.poop) + ' · 有 ' + fmt(rawPoop) + '</span>' +
          (c.item ? '<span class="' + (haveItem ? '' : 'lack') + '">' + (cd ? cd.icon : '') + ' 需 ' + c.n + ' · 有 ' + bagCount(c.item) + '</span>' : '') +
          (c.flavor ? '<span class="' + (haveFlavor ? '' : 'lack') + '" title="' + itemName(c.flavor) + '">' + (cf ? cf.icon : itemPic('poop')) + ' ' + (cf ? cf.name.replace('味便便', '味') : '') + ' 需 ' + c.flavorN + ' · 有 ' + bagCount(c.flavor) + '</span>' : '') +
        '</div>' +
        '<button type="button" class="sm primary" data-sup="' + id + '"' + (havePoop && haveItem && haveFlavor && !gearLocked() ? '' : ' disabled') + '>' + (gearLocked() ? '锁定中' : '喂养升级') + '</button>';
    }
    html += '</div>';
    if (sk.id !== curSkin) html += '<button type="button" class="sm spd-switch" data-sset="' + id + '"' + (gearLocked() ? ' disabled' : '') + '>装备出战</button>';

    box.innerHTML = html;
    var bk = box.querySelector('[data-spback]');
    if (bk) bk.onclick = function () { spiritDetail = null; renderSkins(); };
    var vc = box.querySelector('[data-voice]');
    if (vc) vc.onclick = function () { playSkinVoice(sk); };
    var up = box.querySelector('[data-sup]');
    if (up) up.onclick = function () { if (gearLocked()) return gearBlock(); spiritUpgrade(id); };
    var st = box.querySelector('[data-sset]');
    if (st) st.onclick = function () {
      if (gearLocked()) return gearBlock();
      curSkin = id; spiritOn = true;
      try { localStorage.setItem('ls_skin', curSkin); localStorage.setItem('ls_skin_on', '1'); } catch (e) {}
      applySkin(true); persist(); renderSkins(); renderEquipPanel(); syncHelperVisible();
      sfxUnlock();
      toast('「' + sk.name + '」装备出战');
    };

  }

  /* ============================================================
     11. 登录 UI
     ============================================================ */
  var authMode = 'login';
  function setAuthMode(m) {
    authMode = m;
    $('tabLogin').className = m === 'login' ? 'on' : '';
    $('tabReg').className = m === 'reg' ? 'on' : '';
    $('authTitle').textContent = m === 'login' ? '登录' : '注册';
    $('authSubmit').textContent = m === 'login' ? '登录' : '注册';
    $('authMsg').textContent = '';
    $('auLabel').textContent = m === 'login' ? '用户名 / 邮箱' : '用户名（2-20 字符）';
    var ae = $('aeWrap');
    if (ae) ae.hidden = m !== 'reg';
    $('au').placeholder = m === 'login' ? '用户名或邮箱' : '用户名';
  }
  function openAuth() {
    setAuthMode('login');
    var c = window.CloudAuth.savedCred && window.CloudAuth.savedCred();
    if (c) { $('au').value = c.u; $('ap').value = c.p; $('authRemember').checked = true; }
    $('authForget').style.display = c ? '' : 'none';
    $('authMsg').textContent = c ? '已记住账号，刷新后自动登录；点下方按钮可彻底清除' : '未记住账号，勾选后刷新自动登录';
    $('authOverlay').classList.add('show');
    var tapBtn = $('authTapLogin'), tapWrap = $('authTapWrap'), showTap = tapLoginAvailable();
    if (tapBtn) tapBtn.hidden = !showTap;
    if (tapWrap) tapWrap.hidden = !showTap;
    renderLive();
    setTimeout(function(){ if (!c) $('au').focus(); }, 120);
  }
  $('authForget').onclick = function () {
    window.CloudAuth.clearCred();
    $('au').value = ''; $('ap').value = '';
    $('authRemember').checked = false;
    this.style.display = 'none';
    $('authMsg').textContent = '已清除两个入口记住的账号密码';
  };
  $('tabLogin').onclick = function () {
    setAuthMode('login');
    var c = window.CloudAuth.savedCred && window.CloudAuth.savedCred();
    if (c) { $('au').value = c.u; $('ap').value = c.p; }
  };
  $('tabReg').onclick = function () { setAuthMode('reg'); $('au').value = ''; $('ap').value = ''; if ($('ae')) $('ae').value = ''; };
  $('authClose').onclick = function () { $('authOverlay').classList.remove('show'); renderLive(); };
  $('authOverlay').addEventListener('click', function (e) { if (e.target === this) { this.classList.remove('show'); renderLive(); } });

  $('authSubmit').onclick = function () {
    var u = $('au').value, p = $('ap').value;
    var e = $('ae') ? $('ae').value.trim() : '';
    var remember = !$('authRemember') || $('authRemember').checked;
    $('authMsg').textContent = '处理中…';
    var fn = authMode === 'login' ? window.CloudAuth.login : window.CloudAuth.register;
    var args = authMode === 'reg' ? fn(u, p, e) : fn(u, p, remember);
    Promise.resolve(args).then(function (res) {
      $('authMsg').textContent = res.msg || '';
      if (!res.ok) return;
      if (authMode === 'reg') {
        setAuthMode('login');
        if (res.email) { $('au').value = res.email; $('authMsg').textContent = res.msg || '注册成功，请查收邮箱验证'; }
        return;
      }
      $('authOverlay').classList.remove('show');
      refreshUser(); renderTaskPanel();
      toast(res.bound === false ? '登录成功 · 设备绑定失败' : '欢迎回来，' + (res.me ? res.me.nickname : ''));
      setTimeout(function () { profileSoon(true); }, 400);
      if (res.me && cloudOn && lv >= RANK_UNLOCK_LV) {
        window.CloudAuth.pullBest(res.me.user).then(function (b) {
          if (b > bag) { var add = b - bag; bag = b; best = bag; addRaw(add); lv = levelFrom(bag); refreshRail(); persist(); render(); renderSkins(); renderBagPanel(); }
          else if (b < bag) scheduleSave();
        });
      }
    });
  };

  /* ============================================================
     11.x TapTap 一键登录（增量：不改动现有账号 / 云存档链路）
     ------------------------------------------------------------
     官方约束：tap.login() 拿到的是一次性 code（5 分钟有效），必须由
     开发者服务端调 jscode2session 换 openid，session_key 绝不下发前端。
     所以前端只做「拿 code + 传当前匿名会话 JWT」，账号建立/绑定全在云函数。
     普通浏览器没有 tap 全局、或没配 ENDPOINT 时按钮保持隐藏。
     ============================================================ */
  var TAP_LOGIN_CFG = (window.LS_CONFIG && window.LS_CONFIG.TAPTAP_LOGIN) || {};
  var tapLoginBusy = false;
  function tapLoginEndpoint() {
    var ep = String((TAP_LOGIN_CFG || {}).ENDPOINT || '').trim();
    return /^https:\/\//.test(ep) ? ep : '';
  }
  function tapLoginAvailable() {
    return !!(window.tap && typeof window.tap.login === 'function' &&
      tapLoginEndpoint() && window.CloudAuth && CloudAuth.acceptExternalLogin);
  }
  function tapLoginCode() {
    return new Promise(function (resolve, reject) {
      try {
        window.tap.login({
          timeout: 10000,
          success: function (res) {
            if (res && res.code) resolve(String(res.code));
            else reject(new Error('没拿到登录凭证，请重试'));
          },
          fail: function (err) { reject(new Error((err && err.errMsg) || 'TapTap 登录未完成')); }
        });
      } catch (e) { reject(e); }
    });
  }
  function tapLoginAfter(res) {
    /* 与账号密码登录成功分支同一套收尾，保证云档 / 排行榜 / 资料口径一致 */
    $('authOverlay').classList.remove('show');
    refreshUser(); renderTaskPanel();
    toast('欢迎回来，' + (res.me ? res.me.nickname : ''));
    setTimeout(function () { profileSoon(true); }, 400);
    if (res.me && cloudOn && lv >= RANK_UNLOCK_LV) {
      window.CloudAuth.pullBest(res.me.user).then(function (b) {
        if (b > bag) { var add = b - bag; bag = b; best = bag; addRaw(add); lv = levelFrom(bag); refreshRail(); persist(); render(); renderSkins(); renderBagPanel(); }
        else if (b < bag) scheduleSave();
      });
    }
  }
  function tapLoginStart() {
    if (tapLoginBusy || !tapLoginAvailable()) return;
    tapLoginBusy = true;
    var btn = $('authTapLogin');
    if (btn) btn.disabled = true;
    $('authMsg').textContent = 'TapTap 登录中…';
    var code = '';
    tapLoginCode().then(function (c) {
      code = c;
      return window.CloudAuth.anonToken ? window.CloudAuth.anonToken() : '';
    }).then(function (tok) {
      if (!tok) throw new Error('云端身份未就绪，请刷新后重试');
      return fetch(tapLoginEndpoint(), {
        method: 'POST',
        /* 同时带 Authorization 头：Supabase Edge Function 默认开 Verify JWT，
           只把 token 放 body 会被网关挡在门外（401），带头上则开不开都能通。 */
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok, 'apikey': (window.LS_CONFIG && window.LS_CONFIG.ANON_KEY) || '' },
        body: JSON.stringify({ code: code, token: tok })
      });
    }).then(function (r) {
      return r.json()['catch'](function () { return {}; });
    }).then(function (r) {
      if (!r || r.ok !== true || !r.me || !r.me.user) throw new Error((r && r.msg) || '登录失败，请稍后重试');
      return window.CloudAuth.acceptExternalLogin(r.me);
    }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.msg) || '登录态写入失败');
      $('authMsg').textContent = '';
      tapLoginAfter(res);
    })['catch'](function (e) {
      $('authMsg').textContent = (e && e.message) || 'TapTap 登录失败，请改用账号密码';
    }).then(function () {
      tapLoginBusy = false;
      if (btn) btn.disabled = false;
    });
  }
  var tapLoginBtn = $('authTapLogin');
  if (tapLoginBtn) tapLoginBtn.onclick = tapLoginStart;

  /* ============================================================
     12. 排行榜 UI
     ============================================================ */
  var rankSeq = 0;

  /* ===== 好友系统面板 =====
     与排行榜同构：云端 + 登录闸门 + 6 秒超时给重试出口；数据走 CloudAuth.friend*。
     3 段：好友列表 / 收到的申请（同意·拒绝）/ 发出的申请（撤回），底部按用户名加好友。 */
  var friendSeq = 0;
  function friendEmpty(msg, tip) {
    return '<div class="rank-empty">' + msg + '</div>' + (tip || '');
  }
  function renderFriends() {
    var box = $('friendBody'); if (!box) return;
    if (!window.CloudAuth) { box.innerHTML = friendEmpty('云端没连上，刷新后重试'); return; }
    bootCloud();
    if (!cloudOn) { box.innerHTML = friendEmpty('未启用云端模式，暂无好友'); return; }
    var seq = ++friendSeq;
    box.innerHTML = friendEmpty('加载中…');
    var slow = setTimeout(function () {
      if (seq !== friendSeq) return;
      box.innerHTML = friendEmpty('好友列表加载超时 · 网络慢或云端忙') +
        '<div class="panel-next"><button type="button" class="ghost" data-fr-retry="1">重试</button></div>';
      bindFriendActions();
    }, 6000);
    ensureLoggedIn(function (ok) {
      if (seq !== friendSeq) return;
      if (!ok) {
        if (slow) clearTimeout(slow);
        box.innerHTML = friendEmpty('登录后才能加好友 · 好友和申请会存在云端') +
          '<button type="button" class="rank-tip rank-login" data-fr-login="1">点此登录 / 注册</button>';
        bindFriendActions();
        return;
      }
      CloudAuth.friendList().then(function (data) {
        if (seq !== friendSeq) return;
        if (slow) clearTimeout(slow);
        paintFriends(box, data || { friends: [], incoming: [], outgoing: [] });
        bindFriendActions();
      }).catch(function () {
        if (seq !== friendSeq) return;
        if (slow) clearTimeout(slow);
        box.innerHTML = friendEmpty('好友加载失败 · 稍后重试') +
          '<div class="panel-next"><button type="button" class="ghost" data-fr-retry="1">重试</button></div>';
        bindFriendActions();
      });
    });
  }
  function friendRowHtml(r, actions) {
    return '<div class="fr-row"><span class="fr-ava">' + esc((r.name || '?').slice(0, 1)) + '</span>' +
      '<span class="fr-nm">' + esc(r.name || r.uid) + '</span>' +
      '<span class="fr-act">' + actions + '</span></div>';
  }
  function paintFriends(box, d) {
    var f = d.friends || [], inc = d.incoming || [], out = d.outgoing || [];
    /* 云端建表未就绪等异常：把中文原因直接摆到面板顶部，别等玩家点了才弹英文 */
    box.setAttribute('data-fr-err', d.err || '');
    var h = d.err ? '<div class="rank-tip">' + esc(d.err) + '</div>' : '';
    h += '<div class="fr-add"><input id="friendName" maxlength="20" placeholder="输入对方用户名" autocomplete="off">' +
      '<button type="button" class="ghost" data-fr-add="1">加好友</button></div>';
    h += '<div class="fr-sec"><div class="fr-sec-t">好友 <b>' + f.length + '</b></div>' +
      (f.length ? f.map(function (r) {
        return friendRowHtml(r, '<button type="button" class="fr-btn" data-fr-rm="' + esc(r.uid) + '">删除</button>');
      }).join('') : '<div class="rank-empty">还没有好友，去加一个吧</div>') + '</div>';
    h += '<div class="fr-sec"><div class="fr-sec-t">收到的申请 <b>' + inc.length + '</b></div>' +
      (inc.length ? inc.map(function (r) {
        return friendRowHtml(r, '<button type="button" class="fr-btn ok" data-fr-ok="' + r.id + '">同意</button>' +
          '<button type="button" class="fr-btn" data-fr-rm="' + esc(r.uid) + '">拒绝</button>');
      }).join('') : '<div class="rank-empty">暂无新申请</div>') + '</div>';
    h += '<div class="fr-sec"><div class="fr-sec-t">发出的申请 <b>' + out.length + '</b></div>' +
      (out.length ? out.map(function (r) {
        return friendRowHtml(r, '<button type="button" class="fr-btn" data-fr-rm="' + esc(r.uid) + '">撤回</button>');
      }).join('') : '<div class="rank-empty">暂无待处理申请</div>') + '</div>';
    box.innerHTML = h;
  }
  function bindFriendActions() {
    var box = $('friendBody'); if (!box) return;
    function on(sel, fn) { var e = box.querySelector(sel); if (e) e.onclick = fn; }
    on('[data-fr-login]', openAuth);
    on('[data-fr-retry]', renderFriends);
    var add = box.querySelector('[data-fr-add]');
    if (add) add.onclick = function () {
      var frErr = box.getAttribute('data-fr-err');
      if (frErr) return toast(frErr);
      var inp = $('friendName'); if (!inp) return;
      var name = (inp.value || '').trim();
      if (!name) return toast('请输入对方用户名');
      CloudAuth.friendAdd(name).then(function (r) {
        toast((r && r.msg) || '已发送申请');
        if (r && r.ok) { inp.value = ''; renderFriends(); }
      }).catch(function () { toast('加好友失败，稍后重试'); });
    };
    Array.prototype.forEach.call(box.querySelectorAll('[data-fr-ok]'), function (b) {
      b.onclick = function () {
        CloudAuth.friendAccept(b.getAttribute('data-fr-ok')).then(function (r) {
          toast((r && r.msg) || '已处理'); renderFriends();
        }).catch(function () { toast('操作失败，稍后重试'); });
      };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-fr-rm]'), function (b) {
      b.onclick = function () {
        var uid = b.getAttribute('data-fr-rm');
        askConfirm('删除好友', '确定移除与 <b>' + esc(uid.slice(2)) + '</b> 的好友关系 / 申请？', '确定', '取消').then(function (ok) {
          if (!ok) return;
          CloudAuth.friendRemove(uid).then(function (r) {
            toast((r && r.msg) || '已删除'); renderFriends();
          }).catch(function () { toast('操作失败，稍后重试'); });
        });
      };
    });
  }
  function bindRankActions() {
    var lb2 = document.querySelector('[data-rank-login]');
    if (lb2) lb2.onclick = openAuth;
    var rt = document.querySelector('[data-rank-retry]');
    if (rt) rt.onclick = function () { renderRank(); };
    var rh2 = document.querySelector('[data-rank-home]');
    if (rh2) rh2.onclick = function () { closeMenuInternal(true); };
  }
  function rankFailHtml(msg) {
    var me = (window.CloudAuth && CloudAuth.me) ? CloudAuth.me() : null;
    return '<div class="rank-empty">' + msg + '</div>' +
      (me ? '' : '<button type="button" class="rank-tip rank-login" data-rank-login="1">未登录 · 点此登录，背包才会上榜</button>') +
      '<div class="panel-next"><button type="button" class="ghost" data-rank-retry="1">重试</button>' +
      '<button type="button" class="ghost" data-rank-home="1">去挤便便</button></div>';
  }
  function renderRank() {
    if (lv < RANK_UNLOCK_LV) {
      $('rankList').innerHTML = '<div class="rank-empty">Lv.' + RANK_UNLOCK_LV + ' 解锁排行榜</div>';
      return;
    }
    bootCloud();
    if (!cloudOn) {
      $('rankList').innerHTML = '<div class="rank-empty">未启用云端模式，暂无排行榜</div>';
      return;
    }
    var seq = ++rankSeq;
    $('rankList').innerHTML = '<div class="rank-empty">加载中…</div>';
    /* 云端请求没有超时控制时，网络一慢就会永远停在“加载中”。6 秒后给重试出口。 */
    var slow = setTimeout(function () {
      if (seq !== rankSeq) return;
      $('rankList').innerHTML = rankFailHtml('排行榜加载超时 · 网络慢或云端忙');
      bindRankActions();
    }, 6000);
    ensureLoggedIn(function () {
      if (seq !== rankSeq) return;
      renderRankRows(seq, slow);
    });
  }
  function renderRankRows(seq, slow) {
    function done(rows) {
      if (seq && seq !== rankSeq) return;
      if (slow) clearTimeout(slow);
      var me = window.CloudAuth.me();
      /* 只把真玩过的人上榜，避免一堆 0 分新号占位 */
      rows = (rows || []).filter(function (r) { return Number(r.best || 0) > 0; });
      if (!rows.length) {
        $('rankList').innerHTML = '<div class="rank-empty">暂无云端记录</div>' +
          (me ? '' : '<button type="button" class="rank-tip rank-login" data-rank-login="1">未登录 · 点此登录，背包才会上榜</button>') +
          '<div class="panel-next"><button type="button" class="ghost" data-rank-retry="1">刷新</button>' +
          '<button type="button" class="ghost" data-rank-home="1">去挤便便</button></div>';
        bindRankActions();
        return;
      }
      var tip = me ? '' : '<button type="button" class="rank-tip rank-login" data-rank-login="1">未登录 · 点此登录，背包才会上榜</button>';
      $('rankList').innerHTML = tip + rows.map(function (r, i) {
        var cls = 'rank-row' + (i === 0 ? ' top1' : '') + ((me && r.user === me.user) ? ' me' : '');
        return '<div class="' + cls + '"><span class="no">' + (i + 1) + '</span>' +
          '<span class="nm">' + r.nickname + '</span><span class="sc">' + itemPic('poop') + ' ' + r.best + '</span></div>';
      }).join('');
      bindRankActions();
    }
    function fail() {
      if (seq && seq !== rankSeq) return;
      if (slow) clearTimeout(slow);
      $('rankList').innerHTML = rankFailHtml('排行榜加载失败 · 网络或云端暂不可用');
      bindRankActions();
    }
    try {
      window.CloudAuth.ranking(20).then(function (rows) {
        done(rows);
        /* 打开榜单时补一次同步：冲水后哪怕没等防抖，也能马上看到自己 */
        if (window.CloudAuth.me()) {
          syncBagToCloud();
          setTimeout(function () {
            if (seq && seq !== rankSeq) return;
            window.CloudAuth.ranking(20).then(function (rows2) {
              if (seq && seq !== rankSeq) return;
              if (JSON.stringify(rows2) !== JSON.stringify(rows)) done(rows2);
            }, function () {});
          }, 1200);
        }
      }, fail).catch(fail);
    } catch (e) { fail(); }
  }

  /* ============================================================
     12.2 统一面板：左侧导航 + 右侧内容
     新增分区只需往 PANELS 加一项：id / 图标 / 标题 / 渲染函数
     ============================================================ */
  var bagDetailId = null, bagTrade = false, bagPopId = null, bagPopQty = 1, bagFilter = 'all';
  function bagDefs() {
    /* 可用便便和便便币是同一笔余额，背包里只显示「便便币」，避免看起来像送了双份 */
    return BAG_ITEMS.filter(function (d) { return d.id !== 'poop'; }).concat(EQUIP_ITEMS.map(function (it) {
      return { id: it.id, name: it.name, icon: it.icon,
        tip: '装备 · ' + (slotDef(it.slot) ? slotDef(it.slot).name : it.slot) + '槽位 · ' + statText(it),
        equip: true, slot: it.slot };
    }));
  }
  function bagDef(id) {
    var list = bagDefs();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function usePotionItem(id, silent, battle) {
    var def = bagDef(id);
    if (!def || !def.potion) return;
    /* 自动用药传入当前战场，不依赖全局 towerBattle；手动使用仍走全局 */
    var b = battle || towerBattle;
    if (!b || b.ended) { if (!silent) toast('药水只能在战斗中使用'); return; }
    if (bagCount(id) <= 0) { if (!silent) toast('这瓶药水已经用完了'); return; }
    var pd = def.potion, used = false;
    if (pd.heal) {
      var heal = Math.round(b.playerMaxHp * pd.heal);
      if (b.playerHp < b.playerMaxHp) {
        b.playerHp = Math.min(b.playerMaxHp, b.playerHp + heal);
        b.log.push('喝下 ' + def.name + ' · 回复 ' + heal + ' 生命');
        used = true;
      }
    }
    if (pd.mana) {
      var m = Math.round((b.playerMaxMp || 0) * pd.mana);
      if ((b.playerMp || 0) < (b.playerMaxMp || 0)) {
        b.playerMp = Math.min(b.playerMaxMp || 0, (b.playerMp || 0) + m);
        b.log.push('喝下 ' + def.name + ' · 回复 ' + m + ' 法力');
        used = true;
      }
    }
    if (pd.atk) {
      b.potionAtkMult = Math.max(b.potionAtkMult || 1, 1 + pd.atk);
      b.potionAtkTurns = Math.max(b.potionAtkTurns || 0, pd.turns || 3);
      b.log.push('喝下 ' + def.name + ' · 攻击 +' + Math.round(pd.atk * 100) + '%（' + (pd.turns || 3) + ' 回合）');
      used = true;
    }
    if (pd.guard) {
      b.potionGuardMul = Math.min(b.potionGuardMul || 1, Math.max(0.2, 1 - pd.guard));
      b.potionGuardTurns = Math.max(b.potionGuardTurns || 0, pd.turns || 3);
      b.log.push('喝下 ' + def.name + ' · 受到伤害 -' + Math.round(pd.guard * 100) + '%（' + (pd.turns || 3) + ' 回合）');
      used = true;
    }
    if (pd.cleanse) {
      if (b.poison) { b.poison = 0; b.log.push('喝下 ' + def.name + ' · 中毒解除'); used = true; }
      if (pd.heal && b.playerHp < b.playerMaxHp) {
        var ch = Math.round(b.playerMaxHp * pd.heal);
        b.playerHp = Math.min(b.playerMaxHp, b.playerHp + ch);
        b.log.push('喝下 ' + def.name + ' · 回复 ' + ch + ' 生命');
        used = true;
      }
    }
    if (!used) { if (!silent) toast('当前状态用不上这瓶药水'); return false; }
    takeItem(id, 1);
    persist();
    if (!silent) { renderTowerPanel(); updBattleMini(); toast('已使用 ' + def.name); sfxUnlock(); }
    return true;
  }
  /* 自动用药：每回合开始前按预设条件触发，silent 模式不刷 toast / 不重复渲染面板 */
  function autoPotionTick(b) {
    if (!autoPotion.on || !b || b.ended) return;
    ['potion1', 'potion2'].forEach(function (k) {
      var id = consumables[k]; if (!id || bagCount(id) <= 0) return;
      var d = bagDef(id); if (!d || !d.potion) return;
      var pd = d.potion, kind = pd.kind || '';
      if (kind === 'cleanse' && autoPotion.cleanse && b.poison > 0) usePotionItem(id, true, b);
      else if (kind === 'mana' && autoPotion.mana && b.skill && b.skill.t === 'burst' && (b.playerMp || 0) < 80) usePotionItem(id, true, b);
      else if (kind === 'heal' && b.playerHp < b.playerMaxHp * autoPotion.hpAt) usePotionItem(id, true, b);
      else if ((kind === 'atk' || kind === 'guard') && autoPotion.buff && b.turn === 1) usePotionItem(id, true, b);
    });
  }
  function useBagItem(id) {
    if (bagCount(id) <= 0) return;
    var useDef = bagDef(id);
    if (useDef && useDef.use === 'food' && useDef.food) {
      var fd = useDef.food, now = Date.now();
      takeItem(id, 1);
      if (now < foodBuff.until) {
        foodBuff.mult = Math.max(foodBuff.mult, fd.mult);
        foodBuff.until = Math.max(foodBuff.until, now + fd.dur * 1000);
        foodBuff.name = fd.name;
      } else {
        foodBuff = { name: fd.name, mult: fd.mult, start: now, until: now + fd.dur * 1000 };
      }
      bagPopId = null;
      persist(); renderBagPanel(); renderCraftPanel(); renderLive();
      banner('料理生效 · ' + fd.name);
      toast('挂机产出 ×' + fd.mult.toFixed(2) + ' · ' + Math.round(fd.dur / 60) + ' 分钟');
      return;
    }
    if (useDef && useDef.use === 'potion' && useDef.potion) {
      if (!towerBattle || towerBattle.ended) return toast('药水只能在战斗中使用 · 先放进装备栏快捷槽');
      usePotionItem(id);
      return;
    }
    if (id === 'gearbox') {
      if (bagCount('gearbox') <= 0) return;
      takeItem('gearbox', 1);
      /* 按累计便便的一半取档，既跟得上进度，又不会一开就送终局装备 */
      var cap = Math.max(120, Math.min(1000, Math.round(bag * 0.5)));
      var owned = {};
      EQUIP_ITEMS.forEach(function (it) { if (bagCount(it.id) > 0) owned[it.id] = 1; });
      var candidates = EQUIP_ITEMS.filter(function (it) {
        return !it.craftOnly && (it.need || 0) <= cap && !owned[it.id];
      });
      var empty = {};
      EQUIP_SLOTS.forEach(function (sl) { if (!equipped[sl.id]) empty[sl.id] = 1; });
      var fill = candidates.filter(function (it) { return empty[it.slot]; });
      var pool = fill.length ? fill : candidates;
      pool.sort(function (a, b) { return (b.need || 0) - (a.need || 0); });
      var pick = pool.length ? pool[Math.floor(Math.random() * Math.min(3, pool.length))] : null;
      if (!pick) {
        addItem('shards', 15); addItem('diamond', 3);
        banner('成长装备箱 · 装备已满');
        toast('已拥有的装备覆盖当前档位 · 换成 15 碎片 + 3 钻石');
      } else {
        addItem(pick.id, 1);
        if (!gearLocked() && !equipped[pick.slot]) equipped[pick.slot] = pick.id;
        banner('成长装备箱 · ' + pick.name);
        toast('开出 ' + pick.name + (equipped[pick.slot] === pick.id ? ' · 已自动穿上' : ' · 已放进背包'));
      }
      bagPopId = null;
      persist(); renderBagPanel(); renderEquipPanel(); renderStatPanel();
      return;
    }
    if (id === 'flush') {
      if (!burstLv()) return toast('还没有解锁药理冲刺，这个先留着');
      takeItem('flush', 1);
      burstReadyAt = 0;
      updateBurst();
      persist(); renderBagPanel();
      toast('通便冲剂下肚 · 药理冲刺冷却清空'); sfxUnlock();
      return;
    }
    if (id === 'wishcoin') {
      takeItem('wishcoin', 1);
      var r = wishRollOne(true, { forceSpirit: true, preferNew: true });
      wishLast = [r];
      persist();
      if (!playWishReveal([r], 1, 0)) {
        renderBagPanel(); renderWishPanel(); renderSkins(); renderEquipPanel();
        var txt = r.spirit ? (r.neu ? '新伙伴 · ' + skinById(r.spirit).name
          : (r.full ? '共鸣已满 · 返还 3 璀璨' : skinById(r.spirit).name + ' · 共鸣 ' + r.c + ' 层'))
          : '材料 · ' + (bagItemDef(r.id) ? bagItemDef(r.id).name : r.id) + ' ×' + r.n;
        toast('凭符结伴 · ' + txt);
        if (r.rarity === 'L') banner('传说降世！');
      }
      return;
    }
  }
  function bagTradeHtml() {
    var rows = SKINS.filter(unlocked).map(function (sk) {
      var fid = flavorIdOf(sk.id), n = bagCount(fid), d = bagItemDef(fid);
      return '<div class="flavor-row market-row">' +
        '<span class="flavor-ico">' + (d ? d.icon : itemPic('poop')) + '</span>' +
        '<b>' + (d ? d.name : fid) + '</b><em>' + flavorPrice(sk.id) + '币 · ×' + fmt(n) + '</em>' +
        '<span class="market-btns">' +
          '<button type="button" data-fpsell="' + sk.id + '"' + (n <= 0 ? ' disabled' : '') + '>卖出</button>' +
        '</span></div>';
    }).join('');
    return '<div class="bag-top"><div><b>交易</b><span>总市值 ' + coinIcon('xs') + ' ' + fmt(marketValue()) + '</span></div>' +
      '<button type="button" class="sm ghost" data-bagtrade="0">返回库存</button></div>' +
      '<p class="bag-tip" style="text-align:left;margin:0 0 8px">风味便便 · 只卖不买 · 回收价按稀有度</p>' +
      '<div class="flavor-list">' + (rows || '<div class="empty-state"><span class="em">' + itemPic('poop') + '</span>还没有可交易的便灵</div>') + '</div>';
  }
  function bagPopMax(id) {
    var d = bagDef(id);
    if (!d || !d.flavor) return 1;
    return Math.max(0, bagCount(id));
  }
  function bagPopQtyNum() {
    var max = bagPopMax(bagPopId);
    var q = parseInt(bagPopQty, 10);
    if (!isFinite(q) || q < 1) q = 1;
    return Math.max(1, Math.min(max || 1, q));
  }
  function bagPopHtml() {
    var d = bagDef(bagPopId);
    if (!d) return '';
    var n = d.equip ? bagShowCount(d.id) : bagCount(d.id);
    if (n <= 0) return '';
    var isFlavor = !!d.flavor, q = bagPopQtyNum();
    var price = isFlavor ? flavorPrice(d.flavor) : 0;
    var equippedNow = d.equip && equipped[d.slot] === d.id;
    var cmp = '';
    if (d.equip) {
      var dIt = equipItemDef(d.id), delta = equipDeltaText(dIt);
      cmp = '<div class="bag-pop-cmp"><b>' + equipVerdict(d.id) + '</b>' +
        (delta ? '<span>换上后 ' + delta + '</span>' : '') +
        (equipSetFor(d.id) ? '<span>' + esc(equipSetDesc(d.id)) + '</span>' : '') + '</div>';
    }
    var acts = '';
    if (d.equip) {
      acts += '<button type="button" class="bag-pop-btn primary" data-bagpop-equip="' + d.id + '"' +
        (equippedNow ? ' disabled' : '') + '>' + (equippedNow ? '已装备' : '直接装备') + '</button>';
      var elv = equipLvOf(d.id), ecap = Math.min(EQUIP_MAX_LV, Math.max(1, lv || 1));
      if (elv >= ecap) {
        acts += '<p class="bag-pop-note">' + (ecap >= EQUIP_MAX_LV ? '已满级' : '需先提升角色等级才能继续强化') + '</p>';
      } else {
        var uc = equipUpCost(d.id);
        acts += '<button type="button" class="bag-pop-btn" data-bagpop-up="' + d.id + '">' +
          '强化 → Lv.' + (elv + 1) + ' · ' + fmt(uc.poop) + ' 便便' + (uc.n ? ' + ' + uc.coreName + ' ×' + uc.n : '') + '</button>';
      }
      var salv = equipSalvageInfo(d.id);
      if (salv) {
        var coreDef = bagItemDef(salv.core);
        acts += '<button type="button" class="bag-pop-btn salvage" data-bagpop-salv="' + d.id + '">' +
          '分解 1 件 · 得 ' + (coreDef ? coreDef.icon : '') + ' ' + esc(salv.coreName) + ' ×' + salv.n + '</button>';
      } else if (STARTER_SET.indexOf(d.id) >= 0 || d.id === STARTER_WEAPON) {
        acts += '<p class="bag-pop-note">新手套装 · 不可分解</p>';
      }
      if (gearLocked()) acts += '<p class="bag-pop-note">' + gearLockWhy() + ' · 暂时不能换装备</p>';
    } else if (d.use) {
      acts += '<button type="button" class="bag-pop-btn primary" data-bagpop-use="' + d.id + '">' +
        (ITEM_USE_BTN[d.id] || '使用') + ' · 1 个</button>';
    } else if (isFlavor) {
      acts += '<button type="button" class="bag-pop-btn sell" data-bagpop-sell="' + d.id + '">' +
        '卖出 <span id="bagPopSellTxt">' + q + ' 个 · 得 ' + fmt(q * price) + ' 币</span></button>';
    } else if (d.coin) {
      acts += '<p class="bag-pop-note">基础货币 · 制作、科技和交易通用</p>';
    } else {
      acts += '<p class="bag-pop-note">制作材料 · 在制作台选用</p>';
    }
    return '<div class="bag-pop-mask">' +
      '<div class="bag-pop" role="dialog" aria-modal="true" aria-label="' + d.name + '">' +
        '<button type="button" class="bag-pop-x" data-bagpop-close="1" aria-label="关闭">×</button>' +
        '<div class="bag-pop-head"><span class="bag-pop-ico">' + d.icon + '</span>' +
          '<div><b>' + d.name + '</b><small>持有 ×' + fmt(n) + '</small></div></div>' +
        '<p class="bag-pop-desc">' + d.tip + '</p>' + cmp +
        (isFlavor ? '<div class="bag-pop-qty"><label>数量</label>' +
          '<input id="bagPopQty" type="number" inputmode="numeric" min="1" max="' + n + '" value="' + q + '">' +
          '<button type="button" data-bagpop-qty="1">1</button>' +
          '<button type="button" data-bagpop-qty="all">全部</button></div>' : '') +
        '<div class="bag-pop-acts">' + acts + '</div>' +
        '<button type="button" class="bag-pop-cancel" data-bagpop-close="1">取消</button>' +
      '</div></div>';
  }
  function renderBagPanel() {
    var html = '';
    if (bagDetailId) {
      var d = bagDef(bagDetailId), n = (d && d.equip) ? bagShowCount(bagDetailId) : bagCount(bagDetailId);
      if (d && n > 0) {
        html += '<div class="bag-detail"><button type="button" class="equip-back" data-bag-back="1">‹ 返回背包</button>' +
          '<div class="bag-detail-head"><span class="bag-detail-ico">' + d.icon + '</span>' +
          '<div><b>' + d.name + '</b><small>持有 ×' + fmt(n) + '</small></div></div>' +
          '<p class="bag-detail-desc">' + d.tip + '</p>' +
          (d.coin ? '<p class="panel-note">基础货币 · 全部制作、科技与交易通用</p>' :
            (d.equip ? '<p class="panel-note">适配槽位：' + (slotDef(d.slot) ? slotDef(d.slot).name : d.slot) + '</p>' +
              (equipSetFor(d.id) ? '<p class="bag-set">' + equipSetDesc(d.id) + '</p>' : '') +
              '<button type="button" class="primary" data-bag-equip="' + d.slot + '">去装备栏</button>' :
              (d.use ? '<button type="button" class="primary" data-bag-use="' + d.id + '">' + (ITEM_USE_BTN[d.id] || '使用') + '</button>' :
                (d.flavor ? '<div class="bag-mkt">回收价 ' + flavorPrice(d.flavor) + ' 币 / 个</div>' +
                  '<button type="button" class="primary" data-bag-fsell="' + d.flavor + '">卖出全部</button>' : '')))) +
          '</div>';
      } else { bagDetailId = null; }
    }
    if (!bagDetailId) {
      if (bagTrade) {
        html = bagTradeHtml();
      } else {
        html = '<div class="bag-top"><div><b>背包</b><span>总市值 ' + coinIcon('xs') + ' ' + fmt(marketValue()) + '</span></div>' +
          '<button type="button" class="sm ghost" data-bagtrade="1">交易</button></div>';
        var allStacks = bagDefs().filter(function (d) { return (d.equip ? bagShowCount(d.id) : bagCount(d.id)) > 0; });
        var kinds = [['all', '全部'], ['mat', '材料'], ['use', '消耗'], ['equip', '装备']];
        var kindOf = function (d) { return d.equip ? 'equip' : (d.use ? 'use' : 'mat'); };
        if (allStacks.length) {
          html += '<div class="bag-filters">' + kinds.map(function (k) {
            return '<button type="button" class="bag-filter' + (bagFilter === k[0] ? ' on' : '') + '" data-bag-filter="' + k[0] + '">' + k[1] + '</button>';
          }).join('') + '</div>';
          var stacks = allStacks.filter(function (d) { return bagFilter === 'all' || kindOf(d) === bagFilter; });
          if (stacks.length) {
            html += '<div class="bag-grid">';
            stacks.forEach(function (d) {
              var t = fmt(d.equip ? bagShowCount(d.id) : bagCount(d.id));
              html += '<div class="bag-slot" data-item="' + d.id + '" role="button" tabindex="0" aria-label="' + d.name + ' ' + t + '">' +
                '<span>' + d.icon + '</span>' +
                '<span class="bag-name">' + d.name + '</span>' +
                '<span class="bag-count' + (t.length > 3 ? ' long' : '') + '">' + t + '</span></div>';
            });
            html += '</div>';
          } else {
            html += '<div class="empty-state"><span class="em">' + itemPic('poop') + '</span>这一类还没有物品</div>';
          }
        } else {
          html += '<div class="empty-state"><span class="em">' + itemPic('poop') + '</span>背包还空着</div>';
        }
      }
    }
    if (!bagDetailId && !bagTrade) {
      html += '<div class="panel-next"><button type="button" class="ghost" data-panel-go="craft">去制作</button>' +
        '<button type="button" class="ghost" data-panel-go="equip">去装备</button></div>';
    }
    if (bagPopId) html += bagPopHtml();
    $('bagBody').innerHTML = html;
    var bind = function (sel, fn) {
      Array.prototype.forEach.call(document.querySelectorAll('#bagBody ' + sel), function (el) {
        el.onclick = function () { fn(el); };
      });
    };
    bind('[data-fpsell]', function (el) { flavorSell(el.getAttribute('data-fpsell'), 'all'); });
    bind('[data-bag-fsell]', function (el) { flavorSell(el.getAttribute('data-bag-fsell'), 'all'); });
    bind('[data-bagtrade]', function (el) { bagTrade = el.getAttribute('data-bagtrade') === '1'; bagDetailId = null; bagPopId = null; renderBagPanel(); });
    bind('[data-bag-filter]', function (el) { bagFilter = el.getAttribute('data-bag-filter'); renderBagPanel(); });
    bind('[data-bagpop-close]', function () { bagPopId = null; bagPopQty = 1; renderBagPanel(); });
    bind('[data-bagpop-qty]', function (el) {
      var max = bagPopMax(bagPopId), v = el.getAttribute('data-bagpop-qty');
      bagPopQty = (v === 'all') ? max : Math.max(1, Math.min(max || 1, parseInt(v, 10) || 1));
      var inp = document.getElementById('bagPopQty');
      if (inp) inp.value = bagPopQty;
      var txt = document.getElementById('bagPopSellTxt');
      if (txt) txt.textContent = bagPopQty + ' 个 · 得 ' + fmt(bagPopQty * flavorPrice(bagDef(bagPopId).flavor)) + ' 币';
    });
    var popInp = document.getElementById('bagPopQty');
    if (popInp) {
      popInp.oninput = function () {
        var max = bagPopMax(bagPopId), q = Math.max(1, Math.min(max || 1, parseInt(popInp.value, 10) || 1));
        bagPopQty = q;
        var txt = document.getElementById('bagPopSellTxt');
        if (txt) txt.textContent = q + ' 个 · 得 ' + fmt(q * flavorPrice(bagDef(bagPopId).flavor)) + ' 币';
      };
      popInp.onblur = function () { popInp.value = bagPopQtyNum(); };
    }
    bind('[data-bagpop-sell]', function (el) { flavorSell(bagDef(el.getAttribute('data-bagpop-sell')).flavor, bagPopQtyNum()); });
    bind('[data-bagpop-salv]', function (el) { equipSalvage(el.getAttribute('data-bagpop-salv')); });
    bind('[data-bagpop-use]', function (el) { useBagItem(el.getAttribute('data-bagpop-use')); });
    bind('[data-bag-use]', function (el) { useBagItem(el.getAttribute('data-bag-use')); });
    bind('[data-bagpop-equip]', function (el) {
      var it = equipItemDef(el.getAttribute('data-bagpop-equip'));
      if (!it) return;
      if (gearLocked()) return gearBlock();
      if (!equipUnlocked(it)) return toast('先在背包里获得「' + it.name + '」');
      equipped[it.slot] = it.id; bagPopId = null; persist(); renderBagPanel(); renderEquipPanel();
      miniToast('已装备 ' + it.name);
    });
  }
  /* ===================== 转生面板 ===================== */
  var rbAskAt = 0;
  function rbNodeEff(node) {
    var l = rbLv(node.id);
    switch (node.id) {
      case 'base': case 'gear': case 'spirit': return '当前 ×' + (1 + l * 0.08).toFixed(2);
      case 'keepSpirit': return l ? '重开后保留 ' + l + ' 只便灵的等级与共鸣' : '重开后便灵等级归 Lv.1';
      case 'keepGear': return l === 0 ? '重开后强化归 Lv.1' : (l === 1 ? '保留装备与强化等级' : '保留强化 + 已穿戴');
      case 'queue': return '队列上限 ' + queueCap() + ' 格';
      case 'yield': return '便便产出 ×' + (1 + l * 0.15).toFixed(2);
      case 'craft': return '制作时长 ×' + rbCraftMul().toFixed(2);
      case 'research': return '研究时长 ×' + rbResearchMul().toFixed(2);
      case 'explore': return '探索速度 ×' + rbExploreMul().toFixed(2);
      case 'crit': return '暴击 +' + (l * 4) + '%';
      case 'spd': return '速度 +' + (l * 8);
      case 'soul': return '结算积分 +' + (l * 15) + '%';
      default: return node.rg === undefined ? '' : '伤害 +' + (l * 12) + '%';
    }
  }
  function renderRebirthPanel() {
    var box = $('rbBody');
    if (!box) return;
    var gain = rbScoreNow(), ready = rbReady(), cleared = towerClearedCount();
    var lv2 = RB.last;
    var zoneRows = rbScoreParts().map(function (p) {
      return '<div class="rb-prow"><span>' + p.k + '</span><b>+' + p.v + '</b></div>';
    }).join('');
    var groups = RB_GROUPS.map(function (g) {
      var nodes = RB_NODES.filter(function (n) { return n.g === g.id; });
      if (!nodes.length) return '';
      return '<div class="rb-group"><div class="rb-gh"><b>' + g.name + '</b><small>' + g.note + '</small></div>' +
        '<div class="rb-grid">' + nodes.map(function (n) {
          var l = rbLv(n.id), cost = rbCost(n), full = l >= n.max, can = !full && RB.pts >= cost;
          return '<div class="rb-node' + (full ? ' full' : '') + '">' +
            '<div class="rb-nh"><b>' + n.name + '</b><span>Lv.' + l + '/' + n.max + '</span></div>' +
            '<small>' + n.d + '</small>' +
            '<div class="rb-nf"><span class="rb-eff">' + rbNodeEff(n) + '</span>' +
            (full ? '<i class="rb-max">满</i>' :
              '<button type="button" class="ghost sm' + (can ? '' : ' off') + '" data-rbnode="' + n.id + '">' +
              cost + ' 点</button>') +
            '</div></div>';
        }).join('') + '</div></div>';
    }).join('');
    var goBtn = ready
      ? (Date.now() - rbAskAt < 4000
        ? '<button type="button" class="primary rb-go" data-rbact="go">再点一次确认 · 清零本局进度</button>'
        : '<button type="button" class="primary rb-go" data-rbact="ask">转生 · 结算 ' + gain + ' 点</button>')
      : '<button type="button" class="primary rb-go off" data-rbact="no">还差 ' + Math.max(0, RB_NEED_FLOORS - cleared) + ' 层才够转生</button>';
    box.innerHTML =
      '<div class="rb-hero">' +
        '<div class="rb-h1"><b>' + (RB.n ? '第 ' + RB.n + ' 次轮回' : '尚未转生') + '</b><small>轮回点永久保留，转生不会清空</small></div>' +
        '<div class="rb-pt"><b>' + fmt(RB.pts) + '</b><label>可用轮回点</label></div>' +
      '</div>' +
      '<div class="panel-stat-grid">' +
        '<div class="panel-stat"><label>本局预估积分</label><b>' + gain + '</b></div>' +
        '<div class="panel-stat"><label>通关挑战塔</label><b>' + cleared + ' / ' + RB_NEED_FLOORS + '</b></div>' +
        '<div class="panel-stat"><label>累计轮回点</label><b>' + fmt(RB.total) + '</b></div>' +
        '<div class="panel-stat"><label>上次结算</label><b>' + (lv2 ? '+' + lv2.gain : '—') + '</b></div>' +
      '</div>' +
      '<div class="rb-confirmbox">' +
        '<div class="rb-cnote">转生会把本局等级 / 便便 / 挑战塔 / 探索进度清零，装备强化与便灵等级回到 Lv.1；' +
        '图鉴、科技、配方、璀璨便便、轮回点全部保留。<br>本次保留：' +
        (rbLv('keepGear') ? '装备强化 Lv' + (rbLv('keepGear') >= 2 ? '＋穿戴' : '') : '无装备强化') + ' · ' +
        (rbLv('keepSpirit') ? rbLv('keepSpirit') + ' 只便灵的等级与共鸣' : '无便灵等级') + '</div>' +
        goBtn +
      '</div>' +
      '<div class="rb-sect"><b>积分怎么算</b><small>越靠后期的层数分越多，所以每轮都值得再爬高一点</small></div>' +
      '<div class="rb-parts">' + zoneRows +
        '<div class="rb-prow rb-ptotal"><span>合计</span><b>' + gain + '</b></div></div>' +
      '<div class="rb-sect"><b>轮回加点</b><small>想清楚了再点，点数花掉不能退</small></div>' +
      groups +
      '<p class="panel-note" style="margin-top:12px">提示：转生后所有乘区重新叠，前期会比上一局更快；' +
        '保留便灵 / 保留装备 点一级就能少做很多重复劳动。</p>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-rbact]'), function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-rbact');
        if (act === 'no') return toast('通关挑战塔 ' + RB_NEED_FLOORS + ' 层才能转生');
        if (act === 'ask') { rbAskAt = Date.now(); renderRebirthPanel(); return toast('再点一次确认，本局进度会清空'); }
        if (act === 'go') { rbAskAt = 0; doRebirth(); }
      };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-rbnode]'), function (b) {
      b.onclick = function () { rbBuy(b.getAttribute('data-rbnode')); };
    });
  }

  function idleSummary() {
    var now = Date.now();
    var step = Math.max(1, autoStep());
    var cap = vesselCap();
    var room = Math.max(0, cap - toilet);
    var food = foodBuffAt(now);
    var foodMul = foodWindowMul(Math.max(lastAutoAt, now - 1000), now);
    var perTick = helperCount() * (1 + helperYieldLv()) * rbYieldMul() * idleTechMul() * foodMul;
    var perMin = perTick * 60000 / step;
    var fillMs = (room > 0 && perMin > 0) ? room / (perMin / 60000) : 0;
    var cp = charProduction() || {};
    var rg = regionById(exploreView || exploreData.region || (exploreQueue[0] || ''));
    var plan = normalizeCraftPlan(craftPlan);
    var pr = plan.rid ? recipeById(plan.rid) : null;
    return {
      clickPerSec: squeezeRate(), clickMult: holdMult(),
      autoOn: !!autoOn, autoStepMs: step, room: room, cap: cap,
      perTick: perTick, perMin: perMin, fillMs: fillMs,
      offlineMs: autoOfflineMs, holdSince: holdSince,
      foodName: food ? (food.name || '料理') : '', foodMul: foodMul,
      comboBonus: comboBuffBonus(), spiritIdle: numOf(cp.idle) || 1,
      spiritHarvest: numOf(cp.harvest) || 1, spiritSqueeze: numOf(cp.squeeze) || 1,
      regionName: rg ? rg.name : '未进入', exploreSpeed: exploreSpeed(),
      exploreAutoOn: !!exploreData.autoOn, bossLeft: rg ? bossDailyLeft(rg.id) : 0,
      craftName: pr ? pr.name : '', craftLeft: plan.left, craftDone: plan.done,
      queueCap: queueCap(), queueText: queueStatusText(),
      lifeAutoMs: lifeAutoMs, lifeExploreKills: lifeExploreKills, lifeBossRepeat: lifeBossRepeat
    };
  }
  function renderIdlePanel() {
    var box = $('idleBody'); if (!box) return;
    var s = idleSummary();
    var dec = function (v, d) {
      var p = Math.pow(10, d || 0);
      return fmt(Math.round((Number(v) || 0) * p) / p);
    };
    var fill = (s.fillMs > 0 && isFinite(s.fillMs)) ? fmtDur(s.fillMs) : '—';
    var food = s.foodName ? (esc(s.foodName) + ' ×' + s.foodMul.toFixed(2)) : '无';
    var plan = s.craftName ? (esc(s.craftName) + ' ×' + fmt(s.craftLeft) + ' · 完成 ' + fmt(s.craftDone)) : '未设置';
    box.innerHTML =
      '<div class="panel-stat-grid">' +
        '<div class="panel-stat"><label>点击频率</label><b>' + dec(s.clickPerSec, 2) + ' 次/秒</b></div>' +
        '<div class="panel-stat"><label>单次份数</label><b>×' + dec(s.clickMult, 0) + '</b></div>' +
        '<div class="panel-stat"><label>挂机状态</label><b>' + (s.autoOn ? '运行中' : '休息中') + '</b></div>' +
        '<div class="panel-stat"><label>挂机间隔</label><b>' + fmtDur(s.autoStepMs) + '</b></div>' +
        '<div class="panel-stat"><label>挂机产量</label><b>' + dec(s.perMin, 1) + ' / 分</b></div>' +
        '<div class="panel-stat"><label>容器</label><b>' + fmt(toilet) + ' / ' + fmt(s.cap) + '</b></div>' +
        '<div class="panel-stat"><label>填满还需</label><b>' + fill + '</b></div>' +
        '<div class="panel-stat"><label>离线上限</label><b>' + fmtCap(s.offlineMs) + '</b></div>' +
      '</div>' +
      '<div class="rb-sect"><b>收益加成</b><small>全部读取现有结算公式，本页只做汇总展示</small></div>' +
      '<div class="panel-stat-grid">' +
        '<div class="panel-stat"><label>连击加速</label><b>+' + dec(s.comboBonus * 100, 0) + '%</b></div>' +
        '<div class="panel-stat"><label>料理加成</label><b>' + food + '</b></div>' +
        '<div class="panel-stat"><label>便灵 · 挂机</label><b>×' + dec(s.spiritIdle, 2) + '</b></div>' +
        '<div class="panel-stat"><label>便灵 · 采集</label><b>×' + dec(s.spiritHarvest, 2) + '</b></div>' +
        '<div class="panel-stat"><label>便灵 · 点击</label><b>×' + dec(s.spiritSqueeze, 2) + '</b></div>' +
        '<div class="panel-stat"><label>累计挂机</label><b>' + fmtCap(s.lifeAutoMs) + '</b></div>' +
      '</div>' +
      '<div class="rb-sect"><b>探索与制作</b><small>离线探索与重复 Boss 已接入 · 自动制作已接入</small></div>' +
      '<div class="panel-stat-grid">' +
        '<div class="panel-stat"><label>当前区域</label><b>' + esc(s.regionName) + '</b></div>' +
        '<div class="panel-stat"><label>探索速度</label><b>' + dec(s.exploreSpeed, 1) + '% / 秒</b></div>' +
        '<div class="panel-stat"><label>离线续跑</label><b>' + (s.exploreAutoOn ? '已开启' : '未开启') + '</b></div>' +
        '<div class="panel-stat"><label>Boss 今日 · 当前图</label><b>剩 ' + fmt(s.bossLeft) + ' 次</b></div>' +
        '<div class="panel-stat"><label>制作计划</label><b>' + plan + '</b></div>' +
        '<div class="panel-stat"><label>行动队列</label><b>' + esc(s.queueText) + '</b></div>' +
      '</div>' +
      '<p class="panel-note">累计探索击杀 ' + fmt(s.lifeExploreKills) + ' · 重复 Boss ' + fmt(s.lifeBossRepeat) +
        ' · 队列上限 ' + fmt(s.queueCap) + '。数值为当前公式估算，最终以实际结算为准。</p>' +
      '<button type="button" class="ghost sm" id="idleChronicleBtn">查看离线纪事 / 运行记录</button>';
    var chronicleBtn = $('idleChronicleBtn');
    if (chronicleBtn) chronicleBtn.onclick = openChronicle;
  }
  function renderStatPanel() {
    var box = $('statBody'); if (!box) return;
    var v = currentVessel();
    box.innerHTML = '<div class="panel-stat-grid">' +
      '<div class="panel-stat"><label>累计便便</label><b>' + fmt(bag) + '</b></div>' +
      '<div class="panel-stat"><label>待冲水</label><b>' + fmt(toilet) + ' / ' + fmt(vesselCap(v)) + '</b></div>' +
      '<div class="panel-stat"><label>当前容器</label><b>' + v.icon + ' ' + v.name + '</b></div>' +
      '<div class="panel-stat"><label>已解锁便便</label><b>' + SKINS.filter(unlocked).length + ' / ' + SKINS.length + '</b></div>' +
      '<div class="panel-stat"><label>已解锁科技</label><b>' + TECH_NODES.filter(function (t) { return techUnlocked(t.id); }).length + ' / ' + TECH_NODES.length + '</b></div>' +
      '<div class="panel-stat stat-br"><label>璀璨便便</label><b>' + brilliantIcon('sm') + ' ' + fmt(brilliant) + '</b></div>' +
      '<div class="panel-stat"><label>已装备</label><b>' + Object.keys(equipped).length + ' / ' + EQUIP_SLOTS.length + '</b></div>' +
      '<div class="panel-stat"><label>挑战塔</label><b>' + towerClearedCount() + ' / ' + TOWER_CLIMB.length + ' 层</b></div>' +
      '<div class="panel-stat"><label>轮回转生</label><b>' + RB.n + ' 次 · ' + fmt(RB.pts) + ' 点</b></div>' +
      '</div>' + statBreakHtml();
  }
  /* 属性三段占比：基础 / 装备 / 便灵各占多少，方便看出哪条线在拖后腿 */
  function statBreakHtml() {
    var z = statZones();
    function row(label, baseV, gearV, spV, mul) {
      var b = baseV * (mul || 1);
      var tot = b + gearV + spV;
      var seg = function (v, cls) {
        var p = tot > 0 ? (v / tot * 100) : 0;
        return { p: p, cls: cls };
      };
      var s1 = seg(b, 'bz'), s2 = seg(gearV, 'gz'), s3 = seg(spV, 'sz');
      return '<div class="zb-row"><span class="zb-k">' + label + '</span>' +
        '<span class="zb-bar">' +
          '<i class="bz" style="width:' + s1.p.toFixed(1) + '%"></i>' +
          '<i class="gz" style="width:' + s2.p.toFixed(1) + '%"></i>' +
          '<i class="sz" style="width:' + s3.p.toFixed(1) + '%"></i>' +
        '</span>' +
        '<span class="zb-v">' + fmt(Math.round(tot)) + '</span>' +
        '<small class="zb-p">基 ' + s1.p.toFixed(0) + '% · 装 ' + s2.p.toFixed(0) + '% · 灵 ' + s3.p.toFixed(0) + '%</small>' +
        '</div>';
    }
    return '<div class="zb-box"><div class="rb-sect"><b>战斗属性构成</b>' +
      '<small>三段独立乘区相加 · 基础乘区 ×' + z.baseMul.toFixed(2) + '</small></div>' +
      row('生命', z.base.hp, z.gear.hp, z.sp.hp, z.baseMul) +
      row('攻击', z.base.atk, z.gear.atk, z.sp.atk, z.baseMul) +
      row('防御', z.base.def, z.gear.def, z.sp.def, z.baseMul) +
      '<p class="panel-note">乘区总加成：基础 ×' + z.baseMul.toFixed(2) +
        ' · 装备 ×' + (1 + (z.b.allPct || 0) + rbZonePct('gear')).toFixed(2) +
        ' · 便灵 ×' + (1 + rbZonePct('spirit')).toFixed(2) + '</p></div>';
  }

  var equipSlot = null, equipPopSlot = null, spiritPick = false, quickPickSlot = null, equipBook = false;
  function slotDef(id) {
    for (var i = 0; i < EQUIP_SLOTS.length; i++) if (EQUIP_SLOTS[i].id === id) return EQUIP_SLOTS[i];
    return null;
  }
  function equipTierShort(setId, t) {
    var map = {
      starter:  { 2: '全属+3%', 4: '全属+5%' },
      compress: { 2: '防+10%', 4: '受伤-15% 防+20%' },
      gold:     { 2: '攻+8%', 4: '攻+15% 暴+8%' },
      leech:    { 2: '生+10%', 4: '吸血8% 半血攻+15%' },
      tissue:   { 2: '法+20% 法伤+10%', 4: '法伤+25% 耗蓝-20%' }
    };
    var short = (map[setId] && map[setId][t.n]) || t.short || t.desc;
    return t.n + '件 ' + short;
  }
  /* .118 收集进度：每件装备写清从哪来。need 在可掉落装备上是塔层档位
     （equipDropCap = 100 + floor(塔层×7)），在 craftOnly 的便灵专属套上是角色等级，别混。 */
  function equipSourceText(it) {
    if (!it) return '';
    if (it.set === 'starter') return '七日签到第 1 天';
    if (it.craftOnly) return '制作台打造' + (it.need > 0 ? ' · 需 Lv.' + it.need : '');
    var floor = Math.max(0, Math.ceil(((it.need || 100) - 100) / 7));
    return '挑战塔第 ' + floor + ' 层起掉落';
  }
  function nextEquipGoal(items) {
    var order = ['weapon', 'head', 'armor', 'shoes', 'amulet'];
    for (var i = 0; i < order.length; i++) {
      var slot = order[i];
      var it = items.filter(function (x) { return x.slot === slot; })[0];
      if (it && bagCount(it.id) <= 0) {
        /* 来源按钮直达对应系统；新手套走签到页但需指定页签，这里不做跳转避免被智能落地带偏 */
        var panel = it.set === 'starter' ? '' : (it.craftOnly ? 'craft' : 'tower');
        return { name: it.name, source: equipSourceText(it), panel: panel };
      }
    }
    return null;
  }
  /* 套装图鉴：专属套装的图标全部可浏览，未拥有也能看 */
  function equipBookHtml() {
    var sets = EQUIP_SETS.filter(function (s) { return s.id.indexOf('os_') === 0 || s.id.indexOf('uni_') === 0; });
    var rarCol = { '普通':'#B07A42', '稀有':'#4C9B78', '史诗':'#8A5AC8', '传说':'#C49225' };
    var ownedAll = 0, totalAll = 0;
    var rows = sets.map(function (set) {
      var items = EQUIP_ITEMS.filter(function (it) { return it.set === set.id; });
      var have = items.filter(function (it) { return bagCount(it.id) > 0; }).length;
      ownedAll += have;
      totalAll += items.length;
      var on = equipSetCount(set);
      var icons = ['weapon','head','armor','shoes','amulet'].map(function (slot) {
        var it = items.filter(function (x) { return x.slot === slot; })[0];
        if (!it) return '';
        return '<span class="setbook-ico' + (bagCount(it.id) > 0 ? ' have' : '') + '">' + it.icon +
          '<i>' + it.name + '</i></span>';
      }).join('');
      var tiers = set.tiers.map(function (t) {
        return '<span class="setbook-tier' + (on >= t.n ? ' on' : '') + '">' + t.n + '件 · ' + (t.short || t.desc) + '</span>';
      }).join('');
      var pr = SET_PROC[set.id];
      var procHtml = pr ? '<div class="setbook-proc' + (on >= pr.n ? ' on' : '') + '">✦ 独特机制（' + pr.n + '件）· ' + pr.label + '</div>' : '';
      var goal = nextEquipGoal(items);
      var srcHtml = goal && goal.panel
        ? '<button type="button" class="next-go" data-panel-go="' + goal.panel + '">' + goal.source + '</button>'
        : '<span class="next-go static">' + (goal ? goal.source : '') + '</span>';
      var nextHtml = goal
        ? '<div class="setbook-next">下一件 · ' + goal.name + srcHtml + '</div>'
        : '<div class="setbook-next done">这套已集齐 ' + items.length + ' 件</div>';
      return '<div class="setbook-row">' +
        '<div class="setbook-head"><span class="setbook-dot" style="background:' + (rarCol[set.rarity] || '#C49225') + '"></span>' +
          '<div><b>' + set.name + '</b><span>' + set.charName + ' · ' + set.rarity + '</span></div>' +
          '<em>' + have + '/5' + (on ? ' · 已激活 ' + on + '件' : '') + '</em></div>' +
        '<div class="setbook-icons">' + icons + '</div>' +
        '<div class="setbook-tiers">' + tiers + '</div>' + procHtml + nextHtml +
      '</div>';
    }).join('');
    return '<button type="button" class="equip-back" data-back="1">‹ 返回装备栏</button>' +
      '<div class="setbook-title"><b>套装图鉴</b><span>' + sets.length + ' 套 · ' + ownedAll + '/' + totalAll + ' 件 · 已拥有高亮 · 每套 2/4/5 件效果</span></div>' +
      '<div class="setbook-list">' + rows + '</div>';
  }

  function renderEquipPanel() {
    var el = $('equipBody');
    if (equipBook) { el.innerHTML = equipBookHtml(); return; }
    if (spiritPick) {
      var outNow = skinById(curSkin);
      var owned = SKINS.filter(function (sk) { return unlocked(sk); });
      owned.sort(function (a, b) {
        return ((b.id === curSkin && spiritOn) ? 1 : 0) - ((a.id === curSkin && spiritOn) ? 1 : 0);
      });
      var dSp = '<button type="button" class="equip-back" data-back="1">‹ 返回装备栏</button>' +
        '<div class="spirit-pick-head"><b>便灵</b><span>' + owned.length + ' 只</span>' +
          (spiritOn ? '<button type="button" class="sm ghost spd-off" data-spirit-off="1">卸下当前</button>' : '') +
        '</div>' +
        '<div class="spirit-grid">';
      owned.forEach(function (sk) {
        var on = sk.id === curSkin && spiritOn;
        dSp += '<button type="button" class="spirit-cell' + (on ? ' on' : '') + '" data-spirit-pick="' + sk.id + '">' +
          (on ? '<span class="sp-cell-badge">出战</span>' : '') +
          '<span class="sp-cell-ico">' + skinIcon(sk) + '</span>' +
          '<b>' + sk.name + '</b>' +
          '<span class="sp-cell-meta">Lv.' + spiritLv(sk.id) + ' · ' + (sk.rainbow ? '虹彩 · ' : '') + '×' + (1 + ((sk.worth || 1) >= 20 ? 0.25 : (sk.worth || 1) >= 5 ? 0.16 : (sk.worth || 1) >= 1.6 ? 0.08 : 0)).toFixed(2) + '</span>' +
        '</button>';
      });
      dSp += '</div>';
      el.innerHTML = dSp;
      return;
    }
    if (equipSlot) {
      var s0 = slotDef(equipSlot);
      var list = EQUIP_ITEMS.filter(function (it) { return it.slot === equipSlot && equipUnlocked(it); });
      var meta0 = slotMeta(equipSlot);
      var d = '<button type="button" class="equip-back" data-back="1">‹ 返回装备栏</button>' +
        (gearLocked() ? '<div class="eq-lock">' + ICONS.lock + ' <span>' + gearLockWhy() + ' · 装备锁定</span></div>' : '') +
        '<div class="slot-list-head"><span class="slh-ico">' + s0.icon + '</span><div><b>' + s0.name + ' · ' + meta0.role + '</b>' +
          '<small>只做换装 · 强化在背包 / 制作台</small></div></div><div class="equip-list">';
      if (!list.length) d += '<div class="empty-state"><span class="em">' + s0.icon + '</span>这个部位还没有装备</div>';
      list.forEach(function (it) {
        var on = equipped[equipSlot] === it.id;
        var lv = equipLvOf(it.id), diff = equipDeltaText(it);
        var setLine = equipSetFor(it.id) ? '<span class="ei-set">' + equipSetDesc(it.id) + '</span>' : '';
        d += '<div class="equip-item' + (on ? ' on' : '') + '">' +
          '<span class="ei-ico">' + it.icon + '</span>' +
          '<span class="ei-main"><span class="ei-name">' + it.name + ' · Lv.' + lv + '</span>' +
            '<span class="ei-stat">' + statText(it) + '</span>' +
            (on ? '<span class="ei-diff">当前装备</span>' : (diff ? '<span class="ei-diff">换上后 ' + diff + '</span>' : '')) + setLine + '</span>' +
          '<span class="ei-act"><button type="button" class="sm" data-equip="' + it.id + '"' + (on ? ' disabled' : '') + '>' + (on ? '已装' : '换上') + '</button></span></div>';
      });
      d += '</div>';
      if (equipped[equipSlot]) d += '<button type="button" class="equip-unequip ghost" data-unequip="1">卸下当前装备</button>';
      el.innerHTML = d;
      return;
    }
    var eb = equipBonus();
    var stats = [
      ['生命', fmt(playerStat('hp'))], ['攻击', fmt(playerStat('atk'))], ['防御', fmt(playerStat('def'))],
      ['法力', fmt(playerStat('mana'))], ['法强', fmt(playerStat('magic'))], ['暴击', (playerStat('crit') || 0) + '%']
    ];
    var html =
      (gearLocked() ? '<div class="eq-lock">' + ICONS.lock + ' <span>' + gearLockWhy() + ' · 装备已锁定</span></div>' : '') +
      '<div class="eq-strip">' + stats.map(function (x) {
        return '<div class="eq-strip-item"><label>' + x[0] + '</label><b>' + x[1] + '</b></div>';
      }).join('') + '</div>' +
      (function () {
        var onSet = null;
        (eb.sets || []).forEach(function (st) {
          if (st.count && (!onSet || st.count > onSet.count)) onSet = st;
        });
        var tag = onSet ? '套装 ' + onSet.count + '/5' : '套装';
        var name = onSet ? onSet.name.replace(/套装$/, '') : '散件混搭';
        var tierLines = onSet ? onSet.tiers.map(function (t) {
          return '<span class="eqi-tier ' + (onSet.count >= t.n ? 'on' : 'off') + '">' + equipTierShort(onSet.id, t) + '</span>';
        }).join('') : '<span class="eqi-line">无套装效果</span>';
        var curProc = onSet ? SET_PROC[onSet.id] : null;
        if (curProc && onSet.count >= curProc.n) {
          tierLines += '<div class="eqi-proc">✦ ' + curProc.label + '</div>';
        }
        var lvs = EQUIP_SLOTS.map(function (sl) { return equipped[sl.id] ? equipLvOf(equipped[sl.id]) : 0; }).filter(function (n) { return n > 0; });
        var minLv = lvs.length ? Math.min.apply(null, lvs) : 0;
        var sk = spiritOn ? spiritSkill(curSkin) : null;
        return '<div class="eq-doll-map"><div class="eq-info eq-pos-sets"><span class="eqi-tag">' + tag + '</span>' +
            '<b>' + name + '</b>' + tierLines + '</div>' +
          '<button type="button" class="eq-info eq-pos-boost" data-eq-craft="1" aria-label="去制作台强化"><span class="eqi-tag">强化</span>' +
            '<b>' + (lvs.length ? lvs.length + ' 件' : '未装备') + '</b>' +
            '<span class="eqi-line">' + (lvs.length ? 'Lv' + minLv + ' 强化' : '0 件') + '</span></button>' +
          '<button type="button" class="eq-info eq-pos-skill' + (sk ? '' : ' is-off') + '" data-spirit="1">' +
            '<span class="eqi-tag">协同技能</span>' +
            '<b>' + (sk ? sk.n : '未出战') + '</b>' +
            '<span class="eqi-line">' + (sk ? spiritSkillBrief(sk) : '点击选择便灵') + '</span></button>';
      })() +
        '<svg class="eq-body-ghost" viewBox="0 0 80 200" aria-hidden="true">' +
          '<circle cx="40" cy="20" r="13"/><rect x="26" y="38" width="28" height="72" rx="13"/>' +
          '<path d="M27 54 14 98M53 54 66 98M32 108 23 148M48 108 57 148M23 148l-2 22M57 148l2 22"/>' +
        '</svg>';
    EQUIP_SLOTS.forEach(function (sl) {
      var it = equipItemDef(equipped[sl.id]);
      var ok = it && equipUnlocked(it);
      var meta = slotMeta(sl.id);
      html += '<button type="button" class="eq-tile eq-pos-' + sl.id + ' tone-' + meta.tone + (ok ? '' : ' empty') + '" data-slot="' + sl.id + '" aria-label="' + sl.name + '">' +
        '<span class="eq-tile-tag">' + slotBodyIcon(sl.id) + '<b>' + sl.name + ' · ' + meta.role + '</b></span>' +
        '<span class="eq-tile-ico">' + (ok ? it.icon : slotGlyph(sl.id)) + '</span>' +
        '<span class="eq-tile-name">' + (ok ? it.name : '未装备') + '</span>' +
        '<span class="eq-tile-lv">' + (ok ? 'Lv.' + equipLvOf(it.id) : '') + '</span>' +
        '</button>';
    });
    var out = skinById(curSkin);
    html += '<button type="button" class="eq-tile eq-pos-spirit eq-tile-spirit' + (spiritOn ? '' : ' empty') + '" data-spirit="1" aria-label="出战便灵">' +
        '<span class="eq-tile-tag">' + slotBodyIcon('spirit') + '<b>便灵 · 协同</b></span>' +
        '<span class="eq-tile-ico spirit-ico">' + (spiritOn ? skinIcon(out) : ICONS.skin) + '</span>' +
        '<span class="eq-tile-name">' + (spiritOn ? out.name : '未出战') + '</span>' +
        '<span class="eq-tile-lv">' + (spiritOn ? 'Lv.' + spiritLv() : '') + '</span>' +
      '</button></div>';
    html += quickBarHtml();
    if (!equipPopSlot) {
      html += '<div class="panel-next">' +
        '<button type="button" class="ghost" data-eq-book="1">套装图鉴 · ' + EQUIP_SETS.filter(function (s) { return s.id.indexOf('os_') === 0 || s.id.indexOf('uni_') === 0; }).length + ' 套</button>' +
        '<button type="button" class="ghost" data-eq-craft="1">去强化</button>' +
        '<button type="button" class="ghost" data-panel-go="tower">去探索</button></div>';
    }
    if (equipPopSlot) html += equipPopHtml();
    el.innerHTML = html;
  }
  /* 装备快捷浮层：点槽位直接看同部位可换装备 + 移除，不再跳整页列表 */
  function equipPopHtml() {
    var sl = slotDef(equipPopSlot);
    if (!sl) return '';
    var curId = equipped[sl.id], cur = equipItemDef(curId);
    var list = EQUIP_ITEMS.filter(function (it) {
      return it.slot === sl.id && it.id !== curId && equipUnlocked(it);
    }).sort(function (a, b) { return (b.need || 0) - (a.need || 0); });
    var tiles = '';
    list.forEach(function (it) {
      var n = bagCount(it.id), diff = equipDeltaText(it);
      tiles += '<button type="button" class="ep-tile" data-eqp="' + it.id + '">' +
        '<span class="ep-ico">' + it.icon + '</span>' +
        '<span class="ep-name">' + it.name + '</span>' +
        (diff ? '<span class="ep-delta">' + diff + '</span>' : '') +
        (n > 1 ? '<span class="ep-n">×' + n + '</span>' : '') +
        '</button>';
    });
    if (!tiles) tiles = '<div class="ep-empty">这个部位还没有别的装备<br><span>先去制作、探索或挑战塔刷一件</span></div>';
    return '<div class="equip-pop-mask">' +
      '<div class="equip-pop" role="dialog" aria-modal="true" aria-label="' + sl.name + '">' +
        '<button type="button" class="bag-pop-x" data-eqp-close="1" aria-label="关闭">×</button>' +
        '<div class="ep-head"><b>' + sl.name + '</b><span>' + (cur ? 'Lv.' + equipLvOf(cur.id) + ' · ' + cur.name : '空槽位') + '</span></div>' +
        (cur ? '<div class="ep-current-stat">' + statText(cur) + '</div>' : '') +
        (gearLocked() ? '<div class="ep-lockline">' + gearLockWhy() + ' · 暂不能换</div>' : '') +
        '<div class="ep-grid">' + tiles + '</div>' +
        '<div class="ep-actions">' +
          (cur ? '<button type="button" class="sm ghost" data-eqp-remove="1">卸下</button>' : '') +
          '<button type="button" class="sm" data-eqp-close="1">关闭</button>' +
        '</div>' +
      '</div></div>';
  }
  $('equipBody').addEventListener('click', function (e) {
    var t = e.target, close = t.closest ? t.closest('[data-back]') : null;
    if (close) { equipSlot = null; equipPopSlot = null; spiritPick = false; quickPickSlot = null; equipBook = false; renderEquipPanel(); return; }
    var bookBtn = t.closest ? t.closest('[data-eq-book]') : null;
    if (bookBtn) { equipBook = true; equipPopSlot = null; spiritPick = false; renderEquipPanel(); return; }
    var epc = t.closest ? (t.closest('button[data-eqp-close]') || (t.classList.contains('equip-pop-mask') ? t : null)) : null;
    if (epc) { equipPopSlot = null; renderEquipPanel(); return; }
    var afd = t.closest ? t.closest('[data-auto-fold]') : null;
    if (afd) { autoPotionOpen = !autoPotionOpen; renderEquipPanel(); return; }
    var atg = t.closest ? t.closest('[data-auto-toggle]') : null;
    if (atg) {
      autoPotion.on = !autoPotion.on;
      persist(); renderEquipPanel();
      miniToast(autoPotion.on ? '自动用药已开启' : '自动用药已关闭');
      return;
    }
    var ahp = t.closest ? t.closest('[data-auto-hp]') : null;
    if (ahp) {
      autoPotion.hpAt = Math.max(0.15, Math.min(0.95, numOf(ahp.getAttribute('data-auto-hp')) || 0.55));
      persist(); renderEquipPanel(); return;
    }
    var afl = t.closest ? t.closest('[data-auto-flag]') : null;
    if (afl) {
      var fk = afl.getAttribute('data-auto-flag');
      if (fk === 'cleanse' || fk === 'mana' || fk === 'buff') autoPotion[fk] = !autoPotion[fk];
      persist(); renderEquipPanel(); return;
    }
    var quse = t.closest ? t.closest('[data-quick-use]') : null;
    if (quse) {
      var qk = quse.getAttribute('data-quick-use');
      var qid = consumables[qk];
      if (qid) useBagItem(qid);
      quickPickSlot = null; renderEquipPanel();
      return;
    }
    var qslot = t.closest ? t.closest('[data-quick-slot]') : null;
    if (qslot) { quickPickSlot = qslot.getAttribute('data-quick-slot'); renderEquipPanel(); return; }
    var qclose = t.closest ? t.closest('[data-quick-close]') : null;
    if (qclose) { quickPickSlot = null; renderEquipPanel(); return; }
    var qclear = t.closest ? t.closest('[data-quick-clear]') : null;
    if (qclear) {
      if (quickPickSlot) consumables[quickPickSlot] = '';
      quickPickSlot = null; persist(); renderEquipPanel(); toast('已清空快捷槽');
      return;
    }
    var qpick = t.closest ? t.closest('[data-quick-pick]') : null;
    if (qpick) {
      if (!quickPickSlot) return;
      var qpd = bagDef(qpick.getAttribute('data-quick-pick'));
      var qslotDef = quickDef(quickPickSlot);
      if (!qpd || !qslotDef || consumableKind(qpd) !== qslotDef.kind) return;
      consumables[quickPickSlot] = qpd.id;
      quickPickSlot = null; persist(); renderEquipPanel();
      toast('已放入 ' + qpd.name);
      return;
    }
    var ecr = t.closest ? t.closest('[data-eq-craft]') : null;
    if (ecr) { craftTab = 'up'; openMenu('craft'); return; }
    var epg = t.closest ? t.closest('[data-panel-go]') : null;
    if (epg) { openMenu(epg.getAttribute('data-panel-go')); return; }
    var epr = t.closest ? t.closest('[data-eqp-remove]') : null;
    if (epr) {
      if (gearLocked()) return gearBlock();
      delete equipped[equipPopSlot]; equipPopSlot = null;
      persist(); renderEquipPanel(); miniToast('已卸下');
      return;
    }
    var epi = t.closest ? t.closest('[data-eqp]') : null;
    if (epi) {
      if (gearLocked()) return gearBlock();
      var eit = equipItemDef(epi.getAttribute('data-eqp'));
      if (!eit) return;
      if (!equipUnlocked(eit)) { toast('先在背包里获得「' + eit.name + '」'); return; }
      equipped[eit.slot] = eit.id; equipPopSlot = null;
      persist(); renderEquipPanel(); miniToast('已换上 ' + eit.name);
      return;
    }
    if (gearLocked() && t.closest && (t.closest('[data-equip]') || t.closest('[data-unequip]') || t.closest('[data-spirit-pick]') || t.closest('[data-spirit-off]'))) return gearBlock();
    var sp = t.closest ? t.closest('[data-spirit]') : null;
    if (sp) { spiritPick = true; renderEquipPanel(); return; }
    var spo = t.closest ? t.closest('[data-spirit-off]') : null;
    if (spo) {
      if (gearLocked()) return gearBlock();
      spiritOn = false;
      try { localStorage.setItem('ls_skin_on', '0'); } catch (e) {}
      settleAuto(); persist(); renderEquipPanel(); renderSkins(); syncHelperVisible(); renderLive();
      miniToast('便灵已卸下 · 不产出、不上场');
      return;
    }
    var spk = t.closest ? t.closest('[data-spirit-pick]') : null;
    if (spk) {
      var sid = spk.getAttribute('data-spirit-pick');
      curSkin = sid; spiritOn = true;
      try { localStorage.setItem('ls_skin', sid); localStorage.setItem('ls_skin_on', '1'); } catch (err) {}
      applySkin(true); spiritPick = false; persist(); renderEquipPanel(); renderSkins(); syncHelperVisible(); renderLive();
      miniToast('便灵已换成 ' + skinById(sid).name);
      return;
    }
    var sl = t.closest ? t.closest('[data-slot]') : null;
    if (sl) { equipPopSlot = sl.getAttribute('data-slot'); equipSlot = null; renderEquipPanel(); return; }
    var off = t.closest ? t.closest('[data-unequip]') : null;
    if (off) {
      delete equipped[equipSlot]; persist(); renderEquipPanel(); miniToast('已卸下');
      return;
    }
    var item = t.closest ? t.closest('[data-equip]') : null;
    if (item) {
      var it = equipItemDef(item.getAttribute('data-equip'));
      if (!it) return;
      if (!equipUnlocked(it)) { toast('先在背包里获得「' + it.name + '」'); return; }
      equipped[it.slot] = it.id; persist(); renderEquipPanel(); miniToast('已装备 ' + it.name);
    }
  });

  /* 容器是单链垂直升级：始终只显示当前档位和下一级，一级解锁后卡片自动推进 */
  function renderVesselChainCard() {
    var curV = VESSELS[vesselLevel] || VESSELS[0];
    var next = VESSEL_TECH_NODES[vesselLevel];
    if (!next) {
      return '<div class="tech-card done">' +
        '<span class="tech-ico">' + ICONS.check + '</span>' +
        '<div class="tech-info"><b>容器扩容 · 已满级</b>' +
        '<span>' + curV.icon + ' ' + curV.name + '（' + fmt(vesselCap(curV)) + ' 坨）</span>' +
        '<span class="tech-need">无需继续升级</span></div>' +
        '<span class="tech-tag">已到最大</span></div>';
    }
    var targetV = VESSELS[next.vesselLevel];
    var cur = !!(techResearch && techResearch.id === next.id), q = researchQueuePos(next.id);
    var busy = cur || q >= 0;
    var reason = busy ? '' : techLockReason(next);
    return '<div class="tech-card' + (reason ? ' locked' : '') + (busy ? ' running' : '') + '"' +
      (busy ? ' data-qgo="tech" data-qkind="research" data-qfocus="' + esc(next.id) + '"' : '') + '>' +
      '<span class="tech-ico">' + next.icon + '</span>' +
      '<div class="tech-info"><b>容器扩容 · Lv.' + (vesselLevel + 1) + ' → Lv.' + (next.vesselLevel + 1) + '</b>' +
      '<span>' + curV.icon + ' ' + curV.name + '（' + fmt(vesselCap(curV)) + ' 坨）→ ' +
      targetV.icon + ' ' + targetV.name + '（' + fmt(vesselCap(targetV)) + ' 坨）</span>' +
      techLockTip(reason) + techProgressHtml(next, cur, q) +
      '</div>' +
      (busy ? '<span class="tech-tag ' + (cur ? 'run' : 'q') + '">' + (cur ? '研究中' : '队列 ' + (q + 1)) + '</span>' :
        '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') + '" data-tech="' + next.id + '"' + (reason ? ' disabled' : '') + ' title="' + (reason ? esc(reason) + ' · ' : '') + '消耗 ' + fmt(next.cost || 0) + ' 便便币"><span class="tb-cost">' + coinIcon() + '<b>' + fmt(next.cost || 0) + '</b></span><i class="tech-time">' + fmtSec(researchDur(next)) + '</i></button>') + '</div>';
  }

  /* 挂机升级也是单链垂直升级：只显示当前档位和下一级 */
  /* 单链垂直升级：只显示"当前档 → 下一档"一张卡，两条链共用 */
  function renderChainCard(list, label) {
    var idx = 0;
    while (idx < list.length && techUnlocked(list[idx].id)) idx++;
    var next = list[idx];
    if (!next) {
      return '<div class="tech-card done">' +
        '<span class="tech-ico">' + ICONS.check + '</span>' +
        '<div class="tech-info"><b>' + label + ' · 已满级</b><span>已经是最高档了</span></div>' +
        '<span class="tech-tag">已到最大</span></div>';
    }
    var cur = !!(techResearch && techResearch.id === next.id), q = researchQueuePos(next.id);
    var busy = cur || q >= 0;
    var reason = busy ? '' : techLockReason(next);
    return '<div class="tech-card' + (reason ? ' locked' : '') + (busy ? ' running' : '') + '"' +
      (busy ? ' data-qgo="tech" data-qkind="research" data-qfocus="' + esc(next.id) + '"' : '') + '>' +
      '<span class="tech-ico">' + next.icon + '</span>' +
      '<div class="tech-info"><b>' + next.name + '</b><span>' + next.desc + '</span>' + techLockTip(reason) + techProgressHtml(next, cur, q) + '</div>' +
      (busy ? '<span class="tech-tag ' + (cur ? 'run' : 'q') + '">' + (cur ? '研究中' : '队列 ' + (q + 1)) + '</span>' :
        '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') + '" data-tech="' + next.id + '"' +
        (reason ? ' disabled' : '') + ' title="' + (reason ? esc(reason) + ' · ' : '') + '消耗 ' + fmt(next.cost || 0) + ' 便便币"><span class="tb-cost">' + coinIcon() + '<b>' + fmt(next.cost || 0) + '</b></span><i class="tech-time">' + fmtSec(researchDur(next)) + '</i></button>') + '</div>';
  }

  /* 进行中/排队中的科技：费用已扣，绝不能再显示"便便不足"——那是 .108 加锁定提示时的状态遗漏。
     同时给卡片挂进度条 + 跳队列标记，点击直达队列观察。 */
  function techProgressHtml(t, cur, q) {
    if (cur && techResearch) {
      var pct = Math.min(100, Math.max(0, (techResearch.dur - researchLeft()) / techResearch.dur * 100));
      return '<div class="tech-prog" data-qgo="tech" data-qkind="research" data-qfocus="' + esc(t.id) + '" title="点击去队列看进度">' +
        '<i style="width:' + pct.toFixed(1) + '%"></i><span>研究中 ' + fmtSec(researchLeft()) + ' · 去队列 ›</span></div>';
    }
    if (q >= 0) {
      return '<div class="tech-prog queued" data-qgo="tech" data-qkind="research" data-qfocus="' + esc(t.id) + '" title="点击去队列看进度">' +
        '<span>排队中 · 第 ' + (q + 1) + ' 位 · 去队列 ›</span></div>';
    }
    return '';
  }
  /* 科技本身只有 cost + req、无等级门槛，但它解锁的配方常要 Lv.16~41。
     提前写明「研究后制作需 Lv.X」，避免玩家花币研究完才发现配方还用不了。 */
  function techAfterHint(t) {
    if (!t || techUnlocked(t.id)) return '';
    var minLv = 0;
    RECIPES.forEach(function (r) {
      if (r.tech !== t.id || !r.lvNeed) return;
      if (!minLv || r.lvNeed < minLv) minLv = r.lvNeed;
    });
    return (minLv && minLv > lv)
      ? '<span class="tech-need after-tip">研究后 · 制作需 Lv.' + minLv + '</span>' : '';
  }
  function techCardHtml(t) {
    var done = techUnlocked(t.id);
    var cur = !!(techResearch && techResearch.id === t.id), q = researchQueuePos(t.id);
    var busy = cur || q >= 0;
    /* 关键：进行中/排队中即使余额不足也不算锁定，费用早已扣掉 */
    var reason = (done || busy) ? '' : techLockReason(t);
    var tag = done ? '<span class="tech-tag">✓</span>' :
      cur ? '<span class="tech-tag run">研究中</span>' :
      q >= 0 ? '<span class="tech-tag q">队列 ' + (q + 1) + '</span>' :
        '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') +
        '" data-tech="' + t.id + '"' + (reason ? ' disabled' : '') +
        ' title="' + (reason ? esc(reason) + ' · ' : '') + '消耗 ' + fmt(t.cost || 0) + ' 便便币"><span class="tb-cost">' + coinIcon() + '<b>' + fmt(t.cost || 0) + '</b></span>' +
        '<i class="tech-time">' + fmtSec(researchDur(t)) + '</i></button>';
    return '<div class="tech-card' + (done ? ' done' : (busy ? ' running' : ' locked')) + (cur ? ' running' : '') + '"' +
      (busy ? ' data-qgo="tech" data-qkind="research" data-qfocus="' + esc(t.id) + '"' : '') + '>' +
      '<span class="tech-ico">' + t.icon + '</span>' +
      '<div class="tech-info"><b>' + t.name + '</b><span>' + t.desc + '</span>' + techLockTip(reason) + (busy ? '' : techAfterHint(t)) + techProgressHtml(t, cur, q) + '</div>' + tag +
      '</div>';
  }

  /* 组内：已解锁的默认折起来，只留一行"已解锁 n 项"；未解锁只露第一张 */
  function techGroupCards(all, gid) {
    var done = [], locked = [];
    all.forEach(function (t) { (techUnlocked(t.id) ? done : locked).push(t); });
    var html = '';
    if (done.length) {
      var open = !!techOpen[gid];
      html += '<button type="button" class="tech-fold" data-fold="' + gid + '">' +
        '<span>✓ 已解锁 ' + done.length + ' 项</span><i>' + (open ? '▾' : '▸') + '</i></button>';
      if (open) html += done.map(techCardHtml).join('');
    }
    if (locked.length) html += techCardHtml(locked[0]);
    return html || '<div class="tech-empty">暂无科技</div>';
  }

  function techGroupVisible(gid) {
    if (gid === 'squeeze' || gid === 'vessel' || gid === 'craft' || gid === 'idleboost') return true;
    if (gid === 'combo') return bag >= 100 || techUnlocked('combo_1');
    if (gid === 'pace') return bag >= 50 || techUnlocked('pace_1');
    if (gid === 'burst') return lv >= 5 || techUnlocked('burst_1');
    if (gid === 'queue') return techUnlocked('compress1') || techUnlocked('dry1') || techUnlocked('qslot2');
    if (gid === 'research') return Object.keys(tech).length >= 2 || techUnlocked('rspd_1');
    return true;
  }

  function renderTechPanel() {
    var bodyEl = $('techBody');
    /* 新手首屏：开窍没研究出来前，科技面板只露「开窍」一张卡，不铺分类标签；
       研究完成那一刻自然切成完整分类视图，做到「先不分类，完成后再展开」。 */
    if (!techUnlocked('warmup') && bodyEl) {
      var warm = techById('warmup');
      bodyEl.innerHTML = '<div class="tech-intro">先做「入门研究 · 开窍」，完成后展开全部科技分类。</div>' +
        (warm ? techCardHtml(warm) : '');
      return;
    }
    var visGroups = TECH_GROUPS.filter(function (g) { return techGroupVisible(g.id); });
    /* 保留横向分类条的滚动位置：此函数被高频调用（研究进度/资源变化/战斗 tick 等 20+ 处），
       每次 innerHTML 重建会让 scrollLeft 归零，表现为右滑后自动弹回最左的挤压产出 */
    var mapEl = bodyEl ? bodyEl.querySelector('.tech-map') : null;
    var savedScroll = mapEl ? mapEl.scrollLeft : 0;
    var activeWasVisible = visGroups.some(function (g) { return g.id === techActive; });
    if (!activeWasVisible) {
      techActive = visGroups.length ? visGroups[0].id : '';
    }
    var visNodes = TECH_NODES.filter(function (t) { return visGroups.some(function (g) { return g.id === t.group; }); });
    var ov = visNodes.map(function (t) {
      return '<i class="' + (techUnlocked(t.id) ? 'on' : (techLockReason(t) ? '' : 'next')) + '"></i>';
    }).join('');
    var map = '<div class="tech-map">' + visGroups.map(function (g, i) {
      var all = TECH_NODES.filter(function (t) { return t.group === g.id; });
      var done = all.filter(function (t) { return techUnlocked(t.id); }).length;
      var state = done === all.length ? 'done' : (done ? 'part' : '');
      return (i ? '<i class="tm-link"></i>' : '') +
        '<button type="button" class="tm-node ' + state + (g.id === techActive ? ' active' : '') + '" data-tree-jump="' + g.id + '">' +
        '<span class="tm-ico">' + (TECH_PIC[g.id] || '') + '</span>' +
        '<span class="tm-name">' + g.head.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '') + '</span>' +
        '<span class="tm-lv">' + done + '/' + all.length + '</span></button>';
    }).join('') + '</div>';

    var head = map + '<div class="tech-overview">' + ov + '</div>' +
      '<div class="tech-sum"><span>可用便便币 ' + coinIcon('xs') + ' <b>' + fmt(rawPoop) + '</b></span>' +
      '<span>研究效率 <b>' + (rspdLv() > 0 ? '−' + (rspdLv() * 10) + '%' : '0%') + '</b></span></div>';

    /* 顶部小卡片就是分类入口：只渲染当前分类，底部不再重复分组标题 */
    var active = visGroups.filter(function (g) { return g.id === techActive; })[0];
    var body = '';
    if (active) {
      var all = TECH_NODES.filter(function (t) { return t.group === active.id; });
      if (active.id === 'burst') body = renderChainCard(BURST_TECH_NODES, '冲刺');
      else if (active.id === 'vessel') body = renderVesselChainCard() + techGroupCards(all.filter(function (t) { return !t.vesselLevel; }), active.id);
      else if (all.length) body = techGroupCards(all, active.id);
    }
    bodyEl.innerHTML = head + body;
    /* 恢复滚动：分类被重置时把激活节点滚入视野，否则原样保留用户的滑动位置 */
    var mapNew = bodyEl.querySelector('.tech-map');
    if (mapNew) {
      if (!activeWasVisible) {
        var actNode = mapNew.querySelector('.tm-node.active');
        if (actNode) mapNew.scrollLeft = Math.max(0, actNode.offsetLeft - 8);
        else mapNew.scrollLeft = 0;
      } else {
        mapNew.scrollLeft = savedScroll;
      }
    }
  }

  function craftTimes(r) {
    if (r.lvNeed && lv < r.lvNeed) return 0;
    var mats = r.mat || {}, max = r.cost ? Math.floor(rawPoop / r.cost) : 1000000000;
    Object.keys(mats).forEach(function (id) { max = Math.min(max, Math.floor(bagCount(id) / mats[id])); });
    return max;
  }

  /* ---- 制作队列：点制作先排队，到点才做出来 ---- */
  var CRAFT_Q_MAX = 1;
  var craftJobs = [];
  /* 统一工作队列：制作 / 研究 / 探索 / 战斗共用，一次只能跑一件事 */
  var actionQueue = [];
  function queueCap() {
    var n = 1;
    for (var i = 2; i <= 7; i++) if (tech['wq_' + i]) n = i;
    return n + rbLv('queue');
  }
  function busyNow() {
    return !!(craftJobs.length || techResearch || towerBattle || exploreView || (typeof btOpen !== 'undefined' && btOpen));
  }
  function queuePos() { return actionQueue.length + (busyNow() ? 1 : 0); }
  function actionLabel(a) {
    if (!a) return '';
    if (a.k === 'craft') { var r = recipeById(a.rid); return '制作 · ' + (r ? r.name : a.rid) + ' ×' + a.n; }
    if (a.k === 'research') { var t = techById(a.id); return '研究 · ' + (t ? t.name : a.id); }
    if (a.k === 'explore') { var rg = regionById(a.id); return '探索 · ' + (rg ? rg.name : a.id); }
    if (a.k === 'tower') { var fl = towerFloorAt ? towerFloorAt(a.fIdx) : null; return '挑战 · ' + (fl ? fl.name : ('第 ' + (a.fIdx + 1) + ' 层')); }
    return '';
  }
  /* 组队探索行：组队走独立房间系统，但也要在主队列里"可见 + 可操作"。
     不改单机队列上限/执行逻辑，只如实展示组队状态并提供准备/开战快捷入口。 */
  function coopQueueRow() {
    if (lv < SYSTEM_LV.coop || !coopRoom) return null;
    var mem = coopRoom.members || [];
    var fighting = coopRoom.status === 'fight' && !!coopBattle;
    var mine = null;
    for (var i = 0; i < mem.length; i++) if (mem[i].uid === coopUid) mine = mem[i];
    var host = coopIsHost();
    var region = REGIONS[coopRoom.floor] || REGIONS[0];
    var rname = region ? region.name : '联机探索';
    var act = '', label, time, pct = null;
    if (fighting) {
      var b = coopBattle, en = b.enemy || {};
      label = '组队探索 · ' + (en.name || rname);
      pct = Math.max(0, Math.min(100, (en.hp || 0) / (en.maxHp || 1) * 100));
      time = b.ended ? (b.ended === 'win' ? '胜' : '败') : ('R' + b.turn);
      act = 'watch';
    } else {
      var readyN = mem.filter(function (m) { return m.uid === coopUid || m.ready; }).length;
      label = '组队探索 · ' + rname + ' (' + mem.length + '/' + COOP_MAX + ')';
      time = '准备 ' + readyN + '/' + mem.length;
      pct = mem.length ? Math.min(100, readyN / mem.length * 100) : 0;
      if (host) {
        var allReady = mem.length >= 2 && mem.every(function (m) { return m.uid === coopUid || m.ready; });
        act = allReady ? 'start' : 'watch';
      } else act = (mine && mine.ready) ? 'cancel' : 'ready';
    }
    return { kind:'coop', icon:ICONS.coop, label:label, pct:pct, time:time,
      target:'tower', focus:'coop', pending:false, coopAct:act,
      coopCode:coopRoom.code, coopReady:!!(mine && mine.ready) };
  }
  /* 统一队列：制作 / 研究 / 探索 / 战斗 / 组队 / 待执行，全部用这一份数据渲染 */
  function queueRows() {
    var rows = [];
    craftJobs.forEach(function (j) {
      var r = recipeById(j.rid);
      rows.push({ kind:'craft', icon:(r ? r.icon : ICONS.craft), label:'制作 · ' + (r ? r.name : j.rid) + ' ×' + j.n,
        pct:Math.min(100, craftJobRun(j) / j.dur * 100), time:Math.ceil(craftJobLeft(j)) + 's', target:'craft', focus:j.rid, pending:false });
    });
    if (techResearch) {
      var t = techById(techResearch.id);
      rows.push({ kind:'research', icon:(t ? t.icon : ICONS.tech), label:'研究 · ' + (t ? t.name : techResearch.id),
        pct:Math.min(100, (techResearch.dur - researchLeft()) / techResearch.dur * 100), time:fmtSec(researchLeft()), target:'tech', focus:techResearch.id, pending:false });
    }
    if (exploreView && !towerBattle) {
      var rg = regionById(exploreView);
      rows.push({ kind:'explore', icon:ICONS.map, label:'探索 · ' + (rg ? rg.name : exploreView),
        pct:Math.min(100, exploreProgress), time:Math.round(exploreProgress) + '%', target:'tower', focus:exploreView, pending:false });
      exploreQueue.forEach(function (id, i) {
        if (id === exploreView) return;
        var rq = regionById(id);
        rows.push({ kind:'exploreq', icon:ICONS.map, label:'探索轮换 · ' + (rq ? rq.name : id),
          pct:null, time:'第 ' + (i + 1) + ' 张', target:'tower', focus:id, pending:true, xq:id });
      });
    }
    if (towerBattle) {
      var b = towerBattle;
      rows.push({ kind:'battle', icon:ICONS.bolt, label:'战斗 · ' + b.name,
        pct:Math.max(0, Math.min(100, b.hp / b.maxHp * 100)),
        time:(b.ended ? (b.ended === 'win' ? '胜' : '败') : 'R' + b.turn), target:'tower', focus:'', pending:false });
    }
    var coopRow = coopQueueRow();
    if (coopRow) rows.push(coopRow);
    actionQueue.forEach(function (a, i) {
      var tgt = a.k === 'craft' ? 'craft' : (a.k === 'research' ? 'tech' : 'tower');
      rows.push({ kind:'queued', icon:ICONS.clock, label:actionLabel(a), pct:null,
        time:'排队 ' + (i + 1), target:tgt, focus:(a.id || a.rid || ''), qkind:a.k, pending:true, pi:i, paused:!!a.paused });
    });
    return rows;
  }
  function queueActiveCount() { return (craftJobs.length ? 1 : 0) + (techResearch ? 1 : 0) + ((exploreView && !towerBattle) ? 1 : 0) + (towerBattle ? 1 : 0) + (coopQueueRow() ? 1 : 0); }
  function queueStatusText() {
    var rows = queueRows();
    if (!rows.length) return '空闲';
    return rows.length + ' 项' + (queueActiveCount() ? ' · 进行 ' + queueActiveCount() : '');
  }
  function queueSpiritText() {
    if (typeof helperShouldShow === 'function' && !helperShouldShow()) return '未上阵';
    var nm = charName(curSkin) + (helperCount() > 1 ? ' ×' + helperCount() : '');
    if (!autoOn) return nm + ' · 休息中';
    if (toilet >= vesselCap()) return nm + ' · 容器满';
    var rate = helperCount() * (1 + helperYieldLv()) * rbYieldMul() * idleTechMul() * 60000 / autoStep() * (foodBuffAt(Date.now()) ? foodBuff.mult : 1);
    var rt = rate >= 10 ? Math.round(rate) : Math.round(rate * 10) / 10;
    return nm + ' · +' + rt + '/分' + (foodBuffAt(Date.now()) ? ' · 料理 ×' + foodBuff.mult.toFixed(2) : '');
  }
  function queueAuxHtml() {
    return '<div class="qd-aux">' +
      '<span class="qd-ax"><em>便灵</em><span id="qdAuxSpirit">' + esc(queueSpiritText()) + '</span></span>' +
      '<span class="qd-ax"><em>马桶</em><b id="qdAuxToilet">' + fmt(toilet) + ' / ' + fmt(vesselCap()) + '</b></span>' +
      '</div>';
  }
  function paintQueueAux() {
    var a = $('qdAuxSpirit'), b = $('qdAuxToilet');
    if (a) a.textContent = queueSpiritText();
    if (b) b.textContent = fmt(toilet) + ' / ' + fmt(vesselCap());
  }
  function executeAction(a) {
    if (!a) return;
    if (a.k === 'craft') {
      var r = recipeById(a.rid); if (!r) { toast('队列里的制作已失效'); return; }
      craftJobs.push({ rid: a.rid, n: a.n, dur: a.dur || craftDur(r, a.n), t0: Date.now(), plan: !!a.plan });
      persist(); renderCraftPanel(); renderLive(); renderBagPanel();
      toast('开始制作 · ' + r.name + ' ×' + a.n);
      return;
    }
    if (a.k === 'research') {
      var t = techById(a.id); if (!t || techUnlocked(t.id)) return;
      techResearch = { id: t.id, t0: Date.now(), dur: Math.max(1, a.dur || researchDur(t)) };
      persist(); renderTechPanel(); renderBagPanel();
      banner('开始研究 · ' + t.name);
      toast('研究台运转中 · ' + fmtSec(researchDur(t)));
      return;
    }
    if (a.k === 'explore') { exploreEnter(a.id, true); return; }
    if (a.k === 'tower') { towerEnter(a.fIdx, a.opts, true); return; }
  }
  function pumpActions() {
    if (busyNow()) return;
    var guard = 0;
    while (!busyNow() && actionQueue.length && guard++ < 20) {
      var a = actionQueue.shift();
      executeAction(a);
    }
    persist(); renderCraftPanel && renderCraftPanel(); renderTechPanel && renderTechPanel(); renderLive && renderLive();
  }
  function recipeById(id) { var r = null; RECIPES.forEach(function (x) { if (x.id === id) r = x; }); return r; }
  /* .109 配方梯度：炼金/烹饪/装备按 tier 分档，高档需先做出低档代表配方。
     前置完成态复用 recipeFlags（存档 rf），与 towerkey1 等共用一个命名空间；
     前置 id 统一加 'made_' 前缀，避免和科技 id 冲突。 */
  var RECIPE_TIERS = {
    /* 风味炼金：糖果→霓虹→彩虹→银河→钻石→机甲→龙王→幽灵→虚空 */
    flavor: ['alch_candy','alch_neon','alch_rainbow','alch_galaxy','alch_diamond','alch_mecha','alch_dragon','alch_ghost','alch_void'],
    /* 战斗药水：基础回复/法力→狂暴/铁壁/净化→抗性系→buff 系→稀有系 */
    potion: ['potion_heal','potion_mana','potion_atk','potion_guard','potion_cleanse','brew_swift','brew_regen','brew_shield','brew_lifesteal','brew_magic','brew_brilliant','brew_ultimate'],
    /* 料理：饼干/茶→春卷/浓汤→塔系→高端系 */
    cook: ['cook_tea','cook_biscuit','cook_soup','cook_roll','cook_feast','cook_noodle','cook_core','cook_bento','cook_dessert','cook_brilliantcake','cook_ultimate'],
    /* 专属装备：靠风味便便，前置就是对应风味炼金 */
    unique: ['uni_mocha','uni_hotpot','uni_icecream','uni_bookworm','uni_cloud','uni_gamer','uni_flower','uni_music','uni_bee','uni_moon']
  };
  var RECIPE_GATE = {};   /* rid -> { tier, pre, preName } */
  (function buildRecipeGates() {
    function markChain(ids, tier, stride) {
      for (var i = 0; i < ids.length; i++) {
        if (i < stride) continue;                       /* 每档前 stride 个作为敲门砖，无前置 */
        var pre = ids[i - stride], preR = recipeById(pre);
        if (preR) RECIPE_GATE[ids[i]] = { tier: tier, pre: pre, preName: preR.name };
      }
    }
    markChain(RECIPE_TIERS.flavor, 'flavor', 2);
    markChain(RECIPE_TIERS.potion, 'potion', 3);
    markChain(RECIPE_TIERS.cook, 'cook', 2);
    markChain(RECIPE_TIERS.unique, 'unique', 2);
  })();
  function gateFlag(pre) { return 'made_' + pre; }
  function recipeGate(r) { return r ? (RECIPE_GATE[r.id] || null) : null; }
  function gateDone(g) { return !!g && !!recipeFlags[gateFlag(g.pre)]; }
  function recipeUnlocked(r) {
    if (!r) return false;
    if (!techUnlocked(r.tech)) return false;
    if ((r.alch && !alchOpen()) || (r.cook && !cookOpen())) return false;
    if (r.lvNeed && lv < r.lvNeed) return false;
    var g = recipeGate(r);
    return !g || gateDone(g);
  }
  function recipeLockReason(r) {
    if (!r) return '';
    if (!techUnlocked(r.tech)) {
      /* r.tech 是科技 id，必须用 techById 取名；用 recipeById 会退回显示内部 id */
      var t = techById(r.tech);
      return '需先研究「' + (t ? t.name : r.tech) + '」';
    }
    if (r.alch && !alchOpen()) return 'Lv.' + ALCH_LV + ' 开放炼金';
    if (r.cook && !cookOpen()) return 'Lv.' + SYSTEM_LV.cook + ' 开放烹饪';
    if (r.lvNeed && lv < r.lvNeed) return '需角色 Lv.' + r.lvNeed + '（当前 Lv.' + lv + '）';
    var g = recipeGate(r);
    if (g && !gateDone(g)) return '需先做出「' + g.preName + '」';
    return '';
  }
  /* 老档补正：本次改动前，所有 lvNeed 达标配方本来就可用。
     按当前等级把所有梯度前置一次性点亮，保证老玩家已能做的配方绝不被锁回去；
     只补「等级已达标」的档位，高阶未达等级的仍保留梯度目标。 */
  function migrateRecipeGates() {
    RECIPES.forEach(function (r) {
      var g = recipeGate(r);
      if (!g || recipeFlags[gateFlag(g.pre)]) return;
      var preR = recipeById(g.pre);
      if (preR && (preR.lvNeed || 0) <= lv && techUnlocked(preR.tech) &&
          (!preR.alch || alchOpen()) && (!preR.cook || cookOpen())) {
        recipeFlags[gateFlag(g.pre)] = true;
      }
    });
  }
  function craftDur(r, n) {
    if (r.dur) return Math.max(2, Math.min(300, Math.round(r.dur * n * rbCraftMul())));
    var per = r.equip ? 18 : (r.id === 'recycle' ? 8 : ((r.cost || 0) >= 50 ? 7 : 4));
    return Math.max(2, Math.min(300, Math.round(per * n * rbCraftMul())));
  }
  function craftJobRun(j) { return Math.max(0, (Date.now() - j.t0) / 1000); }
  function craftJobLeft(j) { return Math.max(0, j.dur - craftJobRun(j)); }
  function craftJobDone(j) {
    var r = recipeById(j.rid); if (!r) return;
    var outItem = r.outItem || r.id, outDef = bagItemDef(outItem);
    var outN = r.out * j.n;
    if (outItem === 'poop') addRaw(outN); else addItem(outItem, outN);
    var cDetail = '制作完成 · ' + (outDef ? outDef.name : outItem) + ' ×' + fmt(outN);
    var cEv = eventPush('craft', '自动制作完成', cDetail, { rid: j.rid, n: j.n, out: outN }, 'craft:' + j.rid + ':' + j.t0 + ':' + j.n);
    offlineReportAdd('craft', eventRecordEntry(cEv));
    ensureDaily(); daily.craft += j.n; lifeCraft = clampInt(lifeCraft + j.n, 0, RES_MAX);
    recipeFlags[gateFlag(j.rid)] = true;   /* 做出即点亮梯度前置，供后续配方解锁 */
    if (j.plan && craftPlan.rid === j.rid) craftPlan.done = clampInt(craftPlan.done + j.n, 0, RES_MAX);
    banner('制作完成 · ' + (outDef ? outDef.name : outItem) + ' ×' + fmt(r.out * j.n));
    sfxFlush(2);
    toast('做好 ' + fmt(r.out * j.n) + ' ' + (outDef ? outDef.name : outItem));
    if (r.equip) sfxUnlock();
    persist(); renderBagPanel(); renderEquipPanel(); renderCraftPanel(); renderLive();
  }
  function setCraftPlan(rid, n) {
    var r = recipeById(rid);
    if (!r || !recipeUnlocked(r)) { toast(r ? recipeLockReason(r) : '该制作尚未解锁'); return false; }
    var add = clampInt(numOf(n), 1, CRAFT_PLAN_MAX);
    if (craftPlan.rid !== rid) craftPlan = { rid: rid, left: add, done: 0 };
    else craftPlan.left = clampInt(craftPlan.left + add, 0, CRAFT_PLAN_MAX);
    craftPlan = normalizeCraftPlan(craftPlan);
    if (!craftPlan.rid || craftPlan.left <= 0) { toast('制作计划数量无效'); return false; }
    persist(); renderCraftPanel(); renderBagPanel(); renderLive();
    toast('制作计划 · ' + r.name + ' ×' + fmt(craftPlan.left));
    pumpCraftPlan();
    return true;
  }
  function cancelCraftPlan() {
    if (!craftPlan.rid && !craftPlan.left) { toast('当前没有制作计划'); return; }
    craftPlan = freshCraftPlan();
    persist(); renderCraftPanel(); renderLive();
    toast('已停止自动制作 · 已入队材料不退还');
  }
  function pumpCraftPlan() {
    var plan = normalizeCraftPlan(craftPlan);
    if (!plan.rid || plan.left <= 0) return;
    var r = recipeById(plan.rid);
    if (!r || !recipeUnlocked(r)) {
      craftPlan = freshCraftPlan();
      return;
    }
    if (actionQueue.length >= queueCap()) return;
    var can = craftTimes(r);
    if (can < 1 || can >= 1000000000) return;
    var n = Math.min(plan.left, can, CRAFT_PLAN_MAX);
    if (n < 1) return;
    if (r.cost && rawPoop < r.cost * n) return;
    if (r.cost) takeRaw(r.cost * n);
    Object.keys(r.mat || {}).forEach(function (id) { takeItem(id, r.mat[id] * n); });
    craftPlan.left = clampInt(craftPlan.left - n, 0, CRAFT_PLAN_MAX);
    actionQueue.push({ k: 'craft', rid: r.id, n: n, dur: craftDur(r, n), plan: true });
    persist();
    pumpActions();
    renderCraftPanel(); renderBagPanel(); renderLive();
    toast('自动制作 · ' + r.name + ' ×' + n + ' · 剩 ' + fmt(craftPlan.left));
  }
  /* 组队队列行的内联操作：准备 / 取消准备 / 开战 / 查看，避免玩家钻进组队面板 */
  function coopRowOps(r, prefix, i) {
    var act = r.coopAct || 'watch';
    var label = act === 'ready' ? '准备' : act === 'cancel' ? '取消准备' : act === 'start' ? '开战' : '查看';
    var cls = 'qd-coop' + (act === 'start' ? ' go' : '');
    return '<span class="cq-time" id="' + prefix + 'time' + i + '">' + esc(r.time || '') + '</span>' +
      '<button type="button" class="' + cls + '" data-coop-act="' + act + '">' + label + '</button>';
  }
  function queueRowHtml(r, i, prefix, cls) {
    var bar = r.pending ? '<span class="cq-sub">' + r.time + '</span>' :
      '<i class="cq-bar"><b id="' + prefix + 'bar' + i + '" style="width:' + (r.pct || 0).toFixed(1) + '%"></b></i>';
    var del = '';
    if (r.pending && prefix === 'qd') {
      del = r.xq ? '<button type="button" class="qd-del" data-qdelx="' + esc(r.xq) + '" aria-label="取消">×</button>' :
        (r.pi != null ? '<button type="button" class="qd-del" data-qcancel="' + r.pi + '" aria-label="取消">×</button>' : '');
    }
    var tail = r.pending ? del :
      '<span class="cq-time" id="' + prefix + 'time' + i + '">' + r.time + '</span>';
    if (r.kind === 'coop' && r.coopAct) tail = coopRowOps(r, prefix, i);
    var goAttr = ' data-qgo="' + esc(r.target || '') + '" data-qkind="' + esc(r.kind || '') + '" data-qfocus="' + esc(r.focus || '') + '"';
    return '<div class="' + (cls || 'cq-row') + (r.pending ? ' queued' : '') + ' qgoto"' + goAttr + '>' +
      '<span class="cq-ico">' + (r.icon || ICONS.clock) + '</span>' +
      '<span class="cq-main"><span class="cq-name">' + r.label + '</span>' + bar + '</span>' + tail +
      '</div>';
  }
  function craftJobPaint() { paintQueueVisuals(); }
  function paintQueueVisuals() {
    var rows = queueRows();
    paintQueueAux();
    /* .111 同步科技/制作面板内嵌进度条（若面板正开着），避免卡片进度条卡住不动 */
    try {
      var tp = document.querySelector('.tech-prog:not(.queued) i');
      if (tp && techResearch) tp.style.width = Math.min(100, Math.max(0, (techResearch.dur - researchLeft()) / techResearch.dur * 100)).toFixed(1) + '%';
      var tps = document.querySelector('.tech-prog:not(.queued) span');
      if (tps && techResearch) tps.textContent = '研究中 ' + fmtSec(researchLeft()) + ' · 去队列 ›';
      var cp = document.querySelector('.craft-prog i');
      if (cp && craftJobs.length) cp.style.width = Math.min(100, Math.max(0, craftJobRun(craftJobs[0]) / craftJobs[0].dur * 100)).toFixed(1) + '%';
      var cps = document.querySelector('.craft-prog span');
      if (cps && craftJobs.length) cps.textContent = '制作中 ' + fmtSec(craftJobLeft(craftJobs[0])) + ' · 去队列 ›';
      var cm = document.querySelector('.craft-making');
      if (cm && craftJobs.length) cm.textContent = '制作中 · 剩余 ' + fmtSec(craftJobLeft(craftJobs[0]));
    } catch (e) {}
    rows.forEach(function (r, i) {
      ['cq', 'qd'].forEach(function (prefix) {
        var bar = document.getElementById(prefix + 'bar' + i);
        var tm = document.getElementById(prefix + 'time' + i);
        if (bar && r.pct != null) bar.style.width = (r.pct || 0).toFixed(1) + '%';
        if (tm) tm.textContent = r.time;
      });
    });
  }
  function craftTick() {
    if (!craftJobs.length) { pumpCraftPlan(); return; }
    var done = [];
    for (var i = craftJobs.length - 1; i >= 0; i--) if (craftJobLeft(craftJobs[i]) <= 0) done.unshift(craftJobs.splice(i, 1)[0]);
    if (done.length) { done.forEach(craftJobDone); pumpActions(); }
    else craftJobPaint();
    pumpCraftPlan();
    renderLive();
  }

  /* ---- 队列：左侧导航入口 + 独立队列页 ----
     不再有全局浮层；队列页和所有面板共用同一份 actionQueue / exploreQueue */
  var queuePrevPending = -1, queueHitT = 0, queuePanelSig = '', queuePanelBound = false;
  var queueDockSig = '', queueDockAutoT = 0, queueDockBound = false;
  function queueSignature() {
    return queueRows().map(function (r) {
      var s = r.kind + '|' + r.label + '|' + r.target + '|' + (r.pending ? 1 : 0);
      /* 组队行还要跟随时段/快捷按钮状态变化（准备数、回合、开战按钮） */
      if (r.kind === 'coop') s += '|' + r.time + '|' + (r.coopAct || '') + '|' + (r.coopReady ? 1 : 0);
      return s;
    }).join('#');
  }
  function queuePendingCount() {
    return actionQueue.length + Math.max(0, exploreQueue.length - (exploreView ? 1 : 0));
  }
  function queueTopPct() {
    var rows = queueRows();
    for (var i = 0; i < rows.length; i++) if (rows[i].pct != null) return rows[i].pct;
    return 0;
  }
  function queuePulse(newest) {
    var dock = $('queueDock');
    /* 宽屏：胶囊常驻，闪一下并自动展开 1.8 秒确认入队。
       窄屏：胶囊不常驻便灵独占右侧，入队反馈走侧栏闪烁 + toast，不再操作隐藏浮窗。 */
    if (dock && window.innerWidth >= 1100) {
      dock.classList.remove('qd-hit');
      void dock.offsetWidth;
      dock.classList.add('qd-hit');
      queueDockSetOpen(true, true);
    }
    ['#tabbar [data-tab="queue"]', '#menuRail [data-panel="queue"]'].forEach(function (sel) {
      var btn = document.querySelector(sel);
      if (!btn) return;
      btn.classList.remove('tb-hit');
      void btn.offsetWidth;
      btn.classList.add('tb-hit');
    });
    clearTimeout(queueHitT);
    queueHitT = setTimeout(function () {
      ['#tabbar [data-tab="queue"]', '#menuRail [data-panel="queue"]'].forEach(function (sel) {
        var btn = document.querySelector(sel);
        if (btn) btn.classList.remove('tb-hit');
      });
    }, 900);
    if (typeof toast === 'function' && typeof curPanel !== 'undefined' && curPanel !== 'queue') {
      toast('已加入队列 · ' + (newest ? newest.label : '新行动'));
    }
  }
  function updateQueueEntry() {
    var rows = queueRows();
    var pend = queuePendingCount();
    var pct = queueTopPct();
    var txt = pend > 0 ? (pend > 9 ? '9+' : String(pend)) : '';
    var list = ['#tabbar [data-tab="queue"]', '#menuRail [data-panel="queue"]'];
    list.forEach(function (sel) {
      var btn = document.querySelector(sel);
      if (!btn) return;
      btn.style.setProperty('--qp', (pct || 0).toFixed(1) + '%');
      btn.classList.toggle('q-busy', !!rows.length);
      var badge = btn.querySelector('.q-badge');
      if (!badge) {
        badge = document.createElement('b');
        badge.className = 'q-badge';
        btn.appendChild(badge);
      }
      badge.hidden = !txt;
      badge.textContent = txt;
    });
  }
  function queuePanelRow(r, i) {
    var active = !r.pending;
    var state = active ? '进行中' : (r.paused ? '已暂停' : (r.xq ? '轮换' : '排队'));
    var bar = active && r.pct != null
      ? '<i class="qp-bar"><b id="qpbar' + i + '" style="width:' + (r.pct || 0).toFixed(1) + '%"></b></i>'
      : '';
    var time = '<span class="qp-time" id="qptime' + i + '">' + esc(r.time || '') + '</span>';
    var ops = '';
    if (r.pi != null) {
      ops = '<div class="qp-ops">' +
        '<button type="button" class="qp-btn" data-qmove="' + r.pi + ':-1" aria-label="上移">↑</button>' +
        '<button type="button" class="qp-btn" data-qmove="' + r.pi + ':1" aria-label="下移">↓</button>' +
        '<button type="button" class="qp-pin" data-qpin="' + r.pi + '" title="置顶并打断当前行动">置顶</button>' +
        '<button type="button" class="qp-btn qp-x" data-qcancel="' + r.pi + '" aria-label="删除">×</button>' +
        '</div>';
    } else if (r.xq) {
      ops = '<button type="button" class="qp-btn qp-x" data-qxdel="' + esc(r.xq) + '" aria-label="删除">×</button>';
    }
    if (r.kind === 'coop' && r.coopAct) {
      var ca = r.coopAct, cl = ca === 'ready' ? '准备' : ca === 'cancel' ? '取消准备' : ca === 'start' ? '开战' : '查看';
      ops = '<button type="button" class="qp-coop' + (ca === 'start' ? ' go' : '') + '" data-coop-act="' + ca + '">' + cl + '</button>';
    }
    return '<div class="qp-row qgoto ' + (active ? 'active' : 'pending') + '"' +
      ' data-qgo="' + esc(r.target || '') + '" data-qkind="' + esc(r.kind || '') + '" data-qfocus="' + esc(r.focus || '') + '">' +
      '<span class="qp-ico">' + (r.icon || ICONS.clock) + '</span>' +
      '<span class="qp-main"><span class="qp-name">' + esc(r.label) + '</span>' +
        '<span class="qp-sub"><em class="qp-state">' + state + '</em>' +
        (active && r.pct == null ? time : '') + '</span>' + bar + '</span>' +
      (active && r.pct != null ? time : '') + ops + '</div>';
  }
  function paintQueuePanel(rows) {
    rows.forEach(function (r, i) {
      var bar = document.getElementById('qpbar' + i);
      var tm = document.getElementById('qptime' + i);
      if (bar && r.pct != null) bar.style.width = (r.pct || 0).toFixed(1) + '%';
      if (tm && r.time != null) tm.textContent = r.time;
    });
    var st = $('qpStatus');
    if (st) st.textContent = queueStatusText();
  }
  function renderQueuePanel(force) {
    var body = $('queueBody');
    if (!body) return;
    var rows = queueRows();
    var sig = queueSignature() + '|p:' + queuePendingCount() + '|o:' +
      actionQueue.map(function (a) { return (a.k || '') + ':' + (a.id || a.rid || a.fIdx || '') + ':' + (a.dur || 0); }).join(',');
    if (!force && sig === queuePanelSig && body.querySelector('.qp-list')) { paintQueuePanel(rows); return; }
    queuePanelSig = sig;
    var active = queueActiveCount(), pending = queuePendingCount(), cap = queueCap();
    var list = rows.length ? rows.map(function (r, i) { return queuePanelRow(r, i); }).join('') :
      '<div class="qp-empty"><b>队列是空的</b><span>去科技 / 制作 / 探索里点「加入队列」</span></div>';
    body.innerHTML = '<div class="queue-page">' +
      '<div class="qp-sum"><div class="qp-sum-main"><b>队列概览</b><span id="qpStatus">' + esc(queueStatusText()) + '</span>' +
        '<em>进行 ' + active + ' · 排队 ' + pending + ' · 上限 ' + cap + '</em></div>' +
        '<i class="qp-sum-bar"><b style="width:' + Math.min(100, queuePos() / Math.max(1, cap) * 100).toFixed(1) + '%"></b></i></div>' +
      '<div class="qp-list">' + list + '</div>' +
      queueAuxHtml() +
      (actionQueue.length ? '<div class="qp-foot"><button type="button" class="qp-clear" data-qclear="1">清空排队</button></div>' : '') +
      '<div class="qp-note">置顶会打断当前研究 / 制作，并把剩余进度放回队列；探索和战斗进行中不能打断。</div>' +
      '</div>';
    bindQueuePanel();
    paintQueuePanel(rows);
  }
  function moveQueueItem(pi, dir) {
    var j = pi + dir;
    if (pi < 0 || pi >= actionQueue.length || j < 0 || j >= actionQueue.length) return;
    var tmp = actionQueue[pi]; actionQueue[pi] = actionQueue[j]; actionQueue[j] = tmp;
    queuePanelSig = ''; persist(); renderQueueDock(); renderCraftPanel(); renderTechPanel();
  }
  function pauseCurrentForPin() {
    var paused = false;
    if (techResearch) {
      var left = researchLeft();
      var rid = techResearch.id;
      techResearch = null;
      if (left > 1) actionQueue.unshift({ k: 'research', id: rid, dur: left, paused: 1 });
      paused = true;
    }
    if (craftJobs.length) {
      var jobs = craftJobs.slice();
      craftJobs = [];
      jobs.forEach(function (j) {
        var left = craftJobLeft(j);
        if (left > 1) actionQueue.unshift({ k: 'craft', rid: j.rid, n: j.n, dur: left, paused: 1 });
      });
      paused = true;
    }
    return paused;
  }
  function pinQueueItem(pi) {
    if (pi < 0 || pi >= actionQueue.length) return;
    var a = actionQueue.splice(pi, 1)[0];
    var paused = pauseCurrentForPin();
    actionQueue.unshift(a);
    queuePanelSig = ''; persist();
    pumpActions();
    renderQueueDock(); renderCraftPanel(); renderTechPanel();
    toast(paused ? '已置顶并暂停当前行动' : (busyNow() ? '已置顶，当前行动结束后执行' : '已置顶'));
  }
  /* 队列里的组队快捷操作：复用组队面板原有逻辑，不重造状态机 */
  function handleCoopAct(act, e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (act === 'ready' || act === 'cancel') coopToggleReady();
    else if (act === 'start') coopHostStart();
    else { coopOpen = true; queueGoto('tower', 'coop', 'coop'); }
    renderQueueDock();
  }
  function bindQueuePanel() {
    var body = $('queueBody');
    if (!body || queuePanelBound) return;
    queuePanelBound = true;
    body.addEventListener('click', function (e) {
      var mv = e.target.closest ? e.target.closest('[data-qmove]') : null;
      if (mv) {
        var parts = mv.getAttribute('data-qmove').split(':');
        moveQueueItem(+parts[0], +parts[1]);
        return;
      }
      var pin = e.target.closest ? e.target.closest('[data-qpin]') : null;
      if (pin) { pinQueueItem(+pin.getAttribute('data-qpin')); return; }
      var del = e.target.closest ? e.target.closest('[data-qcancel]') : null;
      if (del) {
        var pi = +del.getAttribute('data-qcancel');
        if (pi >= 0 && pi < actionQueue.length) actionQueue.splice(pi, 1);
        queuePanelSig = ''; persist(); renderQueueDock(); renderCraftPanel(); renderTechPanel();
        return;
      }
      var xd = e.target.closest ? e.target.closest('[data-qxdel]') : null;
      if (xd) {
        var xi = exploreQueue.indexOf(xd.getAttribute('data-qxdel'));
        if (xi >= 0) exploreQueue.splice(xi, 1);
        if (!exploreQueue.length) exploreLeave();
        queuePanelSig = ''; persist(); renderQueueDock(); if (curPanel === 'tower') renderTowerPanel();
        return;
      }
      if (e.target.closest && e.target.closest('[data-qclear]')) {
        actionQueue = [];
        exploreQueue = exploreView ? [exploreView] : [];
        queuePanelSig = ''; persist(); renderQueueDock(); renderCraftPanel(); renderTechPanel();
        toast('已清空排队');
        return;
      }
      var ca = e.target.closest ? e.target.closest('[data-coop-act]') : null;
      if (ca) { handleCoopAct(ca.getAttribute('data-coop-act'), e); return; }
      var go = e.target.closest ? e.target.closest('[data-qgo]') : null;
      if (go) queueGoto(go.getAttribute('data-qgo'), go.getAttribute('data-qkind'), go.getAttribute('data-qfocus'));
    });
  }
  function queueDockSetOpen(open, auto) {
    var d = $('queueDock');
    if (!d) return;
    clearTimeout(queueDockAutoT);
    d.classList.toggle('open', !!open);
    if (open && auto) {
      queueDockAutoT = setTimeout(function () { queueDockSetOpen(false, false); }, 1800);
    }
  }
  function queueDockListHtml(rows) {
    if (!rows.length) return '<div class="qd-empty"><b>队列空闲</b><span>去科技 / 制作 / 探索点「加入队列」</span></div>';
    return rows.map(function (r, i) { return queueRowHtml(r, i, 'qd', 'qd-row'); }).join('');
  }
  function bindQueueDock() {
    var d = $('queueDock');
    if (!d || queueDockBound) return;
    queueDockBound = true;
    var pill = $('qdPill'), close = $('qdClose'), more = $('qdOpenPage'), list = $('qdList');
    if (pill) pill.onclick = function (e) {
      e.stopPropagation();
      queueDockSetOpen(!d.classList.contains('open'), false);
    };
    if (close) close.onclick = function (e) { e.stopPropagation(); queueDockSetOpen(false, false); };
    if (more) more.onclick = function (e) {
      e.stopPropagation(); queueDockSetOpen(false, false); openMenu('queue');
    };
    d.addEventListener('mouseenter', function () { d.dataset.hover = '1'; });
    d.addEventListener('mouseleave', function () { delete d.dataset.hover; });
    if (list) list.addEventListener('click', function (e) {
      var xd = e.target.closest ? e.target.closest('[data-qcancel]') : null;
      if (xd) {
        e.stopPropagation();
        var pi = +xd.getAttribute('data-qcancel');
        if (pi >= 0 && pi < actionQueue.length) actionQueue.splice(pi, 1);
        queuePanelSig = ''; queueDockSig = ''; persist();
        renderQueueDock(); renderCraftPanel(); renderTechPanel();
        toast('已从队列删除');
        return;
      }
      var xx = e.target.closest ? e.target.closest('[data-qdelx]') : null;
      if (xx) {
        e.stopPropagation();
        var xi = exploreQueue.indexOf(xx.getAttribute('data-qdelx'));
        if (xi >= 0) exploreQueue.splice(xi, 1);
        if (!exploreQueue.length) exploreLeave();
        queuePanelSig = ''; queueDockSig = ''; persist(); renderQueueDock();
        return;
      }
      var ca = e.target.closest ? e.target.closest('[data-coop-act]') : null;
      if (ca) { queueDockSetOpen(false, false); handleCoopAct(ca.getAttribute('data-coop-act'), e); return; }
      var go = e.target.closest ? e.target.closest('[data-qgo]') : null;
      if (go) {
        queueDockSetOpen(false, false);
        queueGoto(go.getAttribute('data-qgo'), go.getAttribute('data-qkind'), go.getAttribute('data-qfocus'));
      }
    });
    document.addEventListener('pointerdown', function (e) {
      if (!d.classList.contains('open')) return;
      if (d.contains(e.target)) return;
      queueDockSetOpen(false, false);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && d.classList.contains('open')) queueDockSetOpen(false, false);
    });
  }
  function renderQueueDock() {
    var pending = queuePendingCount();
    if (queuePrevPending < 0) queuePrevPending = pending;
    else if (pending > queuePrevPending) {
      var newestRows = queueRows();
      queuePulse(newestRows[newestRows.length - 1]);
    }
    queuePrevPending = pending;
    updateQueueEntry();

    var dock = $('queueDock');
    if (dock) {
      /* 窄屏不再常驻：便灵独占右侧挂机反馈区；队列状态由侧栏角标/进度环表达 */
      dock.classList.toggle('show', window.innerWidth >= 1100);
      dock.classList.toggle('idle', pending === 0);
      var rows = queueRows();
      var activeRow = null;
      for (var i = 0; i < rows.length; i++) if (!rows[i].pending) { activeRow = rows[i]; break; }
      var qdN = $('qdN'), qdTime = $('qdTime'), qdIco = $('qdIco'), qdSum = $('qdSum'), qdList = $('qdList');
      if (qdN) { qdN.hidden = pending <= 0; qdN.textContent = pending > 9 ? '9+' : String(pending); }
      if (qdTime) qdTime.textContent = activeRow ? (activeRow.time || '进行中') : (pending ? '排队' : '空闲');
      if (qdIco) qdIco.innerHTML = queueNavIcon();
      if (qdSum) qdSum.textContent = queueStatusText();
      var sig = queueSignature() + '|' + pending + '|' + actionQueue.map(function (a) {
        return (a.k || '') + ':' + (a.id || a.rid || a.fIdx || '') + ':' + (a.dur || 0);
      }).join(',');
      if (qdList && sig !== queueDockSig) {
        queueDockSig = sig;
        qdList.innerHTML = queueDockListHtml(rows);
      }
      paintQueueVisuals();
    }
    if (typeof curPanel !== 'undefined' && curPanel === 'queue') renderQueuePanel();
  }
  function renderLive() {
    if (typeof document === 'undefined') return;
    renderQueueDock();
    if (typeof curPanel !== 'undefined' && curPanel === 'idle') renderIdlePanel();
  }

  var craftTab = 'all';
  var craftPlanUiBatch = CRAFT_PLAN_BATCH;
  function cookOpen() { return lv >= SYSTEM_LV.cook; }
  function craftCat(r) { return r.cook ? 'cook' : (r.alch ? 'alch' : (r.equip ? 'equip' : (r.id === 'towerkey' ? 'key' : 'mat'))); }
  function craftUpgradeHtml() {
    var rows = EQUIP_ITEMS.filter(function (it) { return equipUnlocked(it) || equipped[it.slot] === it.id; });
    rows.sort(function (a, b) {
      var ea = equipped[a.slot] === a.id ? 0 : 1, ebx = equipped[b.slot] === b.id ? 0 : 1;
      if (ea !== ebx) return ea - ebx;
      return (a.need || 0) - (b.need || 0);
    });
    if (!rows.length) return '<div class="empty-state"><span class="em">' + ICONS.equip + '</span>还没有可强化的装备</div>';
    return '<div class="craft-up-list">' + rows.map(function (it) {
      var elv = equipLvOf(it.id), cap = Math.min(EQUIP_MAX_LV, Math.max(1, lv || 1));
      var maxed = elv >= cap, c = equipUpCost(it.id);
      var set = equipSetFor(it.id);
      var own = '便便 ' + coinIcon('xs') + ' <b>' + fmt(rawPoop) + '</b>' +
        (c.n ? ' · ' + c.coreName + ' ' + fmt(bagCount(c.core)) + ' / ' + c.n : '');
      return '<div class="craft-card up-card">' +
        '<div class="craft-head"><span class="craft-ico">' + it.icon + '</span>' +
        '<div><b>' + it.name + ' · Lv.' + elv + '</b><span>' + (set ? set.name : '') + ' · ' + (slotDef(it.slot) ? slotDef(it.slot).name : it.slot) + '</span></div>' +
        '<span class="up-tag">' + (maxed ? (cap >= EQUIP_MAX_LV ? '满级' : '受限') : '可强化') + '</span></div>' +
        '<div class="craft-formula"><span>' + itemPic('poop') + ' ×' + fmt(c.poop) + '</span>' +
          (c.n ? '<span>' + (bagItemDef(c.core) ? bagItemDef(c.core).icon : '') + ' ' + c.coreName + ' ×' + c.n + '</span>' : '') +
          '<em>→</em><span class="cf-out">Lv.' + (maxed ? elv : elv + 1) + '</span></div>' +
        '<div class="craft-own">' + (maxed ? (cap >= EQUIP_MAX_LV ? '已经满级' : '需要先把角色升到 Lv.' + (elv + 1)) : own) + '</div>' +
        '<div class="craft-btns"><button type="button" class="primary" data-eup="' + it.id + '"' + (maxed ? ' disabled' : '') + '>' +
          (maxed ? '已到上限' : '强化 → Lv.' + (elv + 1)) + '</button></div></div>';
    }).join('') + '</div>';
  }
  function renderCraftPanel() {
    /* .109：梯度锁定的配方不再隐藏，而是显示锁定原因，让玩家看得到目标；
       仅隐藏「科技前置都没研究」和「大类还没开放」的，避免一开局摊开太多噪音 */
    var all = RECIPES.filter(function (r) {
      if (!techUnlocked(r.tech)) return false;
      if (r.alch && !alchOpen()) return false;
      if (r.cook && !cookOpen()) return false;
      return true;
    });
    var hasGear = EQUIP_ITEMS.some(function (it) { return equipUnlocked(it) || equipped[it.slot] === it.id; });
    var cats = [['all','全部'],['mat','材料'],['equip','装备'],['key','门票']];
    if (hasGear) cats.push(['up','强化']);
    if (alchOpen()) cats.push(['alch','炼金']);
    if (cookOpen()) cats.push(['cook','烹饪']);
    if (craftTab === 'alch' && !alchOpen()) craftTab = 'all';
    if (craftTab === 'cook' && !cookOpen()) craftTab = 'all';
    if (craftTab === 'up' && !hasGear) craftTab = 'all';
    var list = all.filter(function (r) { return craftTab === 'all' || craftCat(r) === craftTab; });
    if (craftTab === 'alch') {
      list = list.slice().sort(function (a, b) {
        var pa = (a.outItem || '').indexOf('potion_') === 0 ? 1 : 0;
        var pb = (b.outItem || '').indexOf('potion_') === 0 ? 1 : 0;
        return pb - pa;
      });
    }
    var tabs = '<div class="craft-tabs">' + cats.map(function (x) {
      return '<button type="button" class="craft-tab' + (craftTab === x[0] ? ' on' : '') + '" data-craft-tab="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    var cp = normalizeCraftPlan(craftPlan);
    var cpRecipe = cp.rid ? recipeById(cp.rid) : null;
    var planBar = '<div class="alch-note craft-plan-bar"><b>' + ICONS.craft + ' 自动制作</b>' +
      '<span>点配方「自动」把数量加入计划，队列空闲时自动执行；材料在入队时扣除，停止不退还。</span>' +
      '<label>每批 <input type="number" id="craftPlanBatch" min="1" max="' + CRAFT_PLAN_MAX + '" value="' + craftPlanUiBatch + '" style="width:56px"></label>' +
      (cp.rid ? '<button type="button" class="ghost" data-plan-cancel>停止计划 · ' + esc(cpRecipe ? cpRecipe.name : cp.rid) + ' ×' + fmt(cp.left) + '</button>' : '') +
      '</div>';
    if (craftTab === 'up') { $('craftBody').innerHTML = tabs + planBar + craftUpgradeHtml(); return; }
    if (!list.length) {
      $('craftBody').innerHTML = tabs + planBar +
        '<div class="empty-state craft-empty"><span class="em recipe-em">' + ICONS.recipe + '</span>' +
        (all.length ? '这一类暂无配方' : '暂无已解锁配方') +
        (all.length ? '' : '<div class="panel-next"><button type="button" class="ghost" data-craft-tech="1">去科技树解锁</button></div>') + '</div>';
      var ct = document.querySelector('[data-craft-tech]');
      if (ct) ct.onclick = function () { openMenu('tech'); };
      return;
    }
    var note = craftTab === 'alch'
      ? '<div class="alch-note"><b>' + ICONS.flask + ' 炼金台</b>' +
        '<span>风味便便用于升阶；药水是战斗即时道具，战斗面板直接使用</span></div>'
      : (craftTab === 'cook'
        ? '<div class="alch-note cook-note"><b>' + ICONS.recipe + ' 料理台</b>' +
          '<span>做限时料理，喝下后给便灵挂机加产；同一时间只保留一份，可续时长</span>' +
          (foodBuffText() ? '<em>' + esc(foodBuffText()) + '</em>' : '') + '</div>'
        : '');
    $('craftBody').innerHTML = tabs + planBar + note +
      list.map(function (r) {
        var mats = r.mat || {}, times = craftTimes(r), can = times >= 1;
        var outDef = bagItemDef(r.outItem || r.id);
        var outIcon = outDef ? outDef.icon : '';
        var outName = outDef ? outDef.name : '';
        var outShort = r.alch ? outName.replace('味便便', '味') : outName;
        var lockTip = recipeLockReason(r), locked = !!lockTip;
        /* 制作中的配方：材料/费用已在入队时扣除，别再显示"缺X/可做0次"，改显进度 */
        var makingJob = null;
        for (var ji = 0; ji < craftJobs.length; ji++) { if (craftJobs[ji].rid === r.id) { makingJob = craftJobs[ji]; break; } }
        var making = !!makingJob;
        if (r.alch) can = can && alchOpen();
        if (r.cook) can = can && cookOpen();
        if (locked) can = false;
        var formula = (r.cost ? '<span>' + itemPic('poop') + ' ×' + fmt(r.cost) + '</span>' : '') +
          Object.keys(mats).map(function (id) {
            var d = bagItemDef(id);
            return '<span>' + d.icon + ' ×' + fmt(mats[id]) + '</span>';
          }).join('') +
          '<em>→</em><span class="cf-out">' + outIcon + ' ' + outShort + ' ×' + fmt(r.out) + '</span>';
        var own = (r.lvNeed ? '<span class="craft-lv' + (lv < r.lvNeed ? ' lock' : '') + '">需 Lv.' + r.lvNeed + '</span>' : '') +
          (r.cost ? '可用便便币 ' + coinIcon('xs') + ' <b>' + fmt(rawPoop) + '</b>' : '');
        /* 锁定态同样别显示"缺X/可做0次"：需求看起来像材料问题，实际是等级/梯度没到 */
        if (!making && !locked) {
          Object.keys(mats).forEach(function (id) {
            var d = bagItemDef(id), have = bagCount(id), want = mats[id];
            if (have < want) own += ' · ' + d.icon + ' 缺 ' + fmt(want - have);
          });
        }
        var makePct = makingJob ? Math.min(100, Math.max(0, craftJobRun(makingJob) / makingJob.dur * 100)) : 0;
        own += making
          ? '<span class="craft-making">制作中 · 剩余 ' + fmtSec(craftJobLeft(makingJob)) + '</span>'
          : (locked ? '<span class="craft-making">尚未解锁</span>' :
            (r.alch ? (' · 现有 <b>' + fmt(bagCount(r.outItem || r.id)) + '</b> 份') : (' · 可做 <b>' + fmt(times >= 1000000000 ? 0 : times) + '</b> 次')));
        var verb = r.cook ? '烹饪' : (r.alch ? '炼成' : (r.id === 'recycle' ? '回收' : (r.cost && !Object.keys(mats).length ? '压缩' : '制作')));
        var allLabel = '全部' + verb + (times > 1 ? ' (' + fmt(times) + ')' : '');
        return '<div class="craft-card' + (r.alch ? ' alch' : '') + (r.cook ? ' cook' : '') + (locked ? ' gate-locked' : '') + (making ? ' making' : '') + '"' +
          (making ? ' data-qgo="craft" data-qkind="craft" data-qfocus="' + esc(r.id) + '"' : '') + '>' +
          '<div class="craft-head"><span class="craft-ico">' + ((r.alch || r.cook) && outDef ? outDef.icon : r.icon) + '</span>' +
          '<div><b>' + r.name + '</b><span class="craft-desc">' + r.desc + '</span></div></div>' +
          '<div class="craft-formula">' + formula + '</div>' +
          '<div class="craft-own">' + own + '</div>' +
          (making ? '<div class="craft-prog" data-qgo="craft" data-qkind="craft" data-qfocus="' + esc(r.id) + '" title="点击去队列看进度">' +
            '<i style="width:' + makePct.toFixed(1) + '%"></i><span>制作中 ' + fmtSec(craftJobLeft(makingJob)) + ' · 去队列 ›</span></div>' : '') +
          (locked && !making ? '<div class="craft-lock">' + ICONS.lock + ' <span>' + lockTip + '</span></div>' : '') +
          '<div class="craft-btns">' +
          '<button type="button" class="primary" data-craft="' + r.id + '" data-n="1"' + (can && !making ? '' : ' disabled') + '>' +
          (making ? '制作中…' : verb + ' 1 次') + '</button>' +
          '<button type="button" class="ghost" data-craft="' + r.id + '" data-n="all"' + (can && !making ? '' : ' disabled') + '>' + allLabel + '</button>' +
          (locked || making ? '' : '<button type="button" class="ghost" data-craft-plan="' + r.id + '">自动 ×' + fmt(CRAFT_PLAN_BATCH) + '</button>') +
          '</div></div>';
      }).join('');
  }

  var researchChoiceId = null;
  function openResearchChoice(id) {
    researchChoiceId = id;
    var t = techById(id);
    var ov = $('researchOverlay');
    if (!t || !ov) { startResearch(t, true); return; }
    $('rsChoiceName').textContent = t.name;
    $('rsChoiceDur').textContent = fmtSec(researchDur(t));
    ov.classList.add('show');
  }
  function closeResearchChoice() {
    researchChoiceId = null;
    var ov = $('researchOverlay');
    if (ov) ov.classList.remove('show');
  }
  function bindResearchChoice() {
    var ov = $('researchOverlay');
    if (!ov) return;
    ov.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-rs]') : null;
      if (!b) { if (e.target === ov) closeResearchChoice(); return; }
      var act = b.getAttribute('data-rs'), id = researchChoiceId;
      closeResearchChoice();
      if (!id) return;
      var t = techById(id);
      if (!t) return;
      if (act === 'now') {
        startResearch(t, true);
      } else if (act === 'queue') {
        if (actionQueue.length >= queueCap()) { toast('排队已满 · 等前面的做完再来'); return; }
        var tt = techById(id);
        if (tt && tt.cost) takeRaw(tt.cost);
        actionQueue.push({ k: 'research', id: id });
        researchPending = true;
        persist(); pumpActions(); renderTechPanel(); renderBagPanel(); renderQueueDock();
        toast('已排队 · 等当前探索/战斗结束后开始');
      }
    });
  }
  setTimeout(bindResearchChoice, 0);
  setTimeout(bindEquipUp, 0);
  setTimeout(bindQueueDock, 0);

  function onTechClick(e) {
    /* 进行中的卡片：点卡片跳队列看进度条；但 btn/fold 等具体操作优先，故只拦"非按钮"区 */
    var busyCard = e.target.closest ? e.target.closest('.tech-card.running[data-qgo]') : null;
    if (busyCard && !(e.target.closest && e.target.closest('button, [data-fold], [data-tree-jump]'))) {
      cardGotoQueue(); return;
    }
    var jump = e.target.closest ? e.target.closest('[data-tree-jump]') : null;
    if (jump) {
      var jg = jump.getAttribute('data-tree-jump');
      if (jg !== techActive) techActive = jg;
      renderTechPanel();
      var ps = $('techBody').closest ? $('techBody').closest('.panel-scroll') : null;
      if (ps) ps.scrollTop = 0;
      return;
    }
    var fold = e.target.closest ? e.target.closest('[data-fold]') : null;
    if (fold) {
      var fg = fold.getAttribute('data-fold');
      techOpen[fg] = !techOpen[fg];
      renderTechPanel();
      return;
    }
    var btn = e.target.closest ? e.target.closest('[data-tech]') : null;
    if (!btn) return;
    var t = null;
    TECH_NODES.forEach(function (n) { if (n.id === btn.getAttribute('data-tech')) t = n; });
    if (!t || techUnlocked(t.id)) return;
    if (researchQueued(t.id)) { toast('这项研究已在排队 · 不用重复点'); return; }
    var reason = techLockReason(t);
    if (reason) { toast('研究条件未达成：' + reason); return; }
    if (techResearch || researchBusy()) { openResearchChoice(t.id); return; }
    if (researchBusy()) { openResearchChoice(t.id); return; }
    startResearch(t, false);
  }
  if ($('techBody')) $('techBody').addEventListener('click', onTechClick);
  if ($('spiritBody')) $('spiritBody').addEventListener('click', onTechClick);

  $('craftBody').addEventListener('input', function (e) {
    if (e.target && e.target.id === 'craftPlanBatch') craftPlanUiBatch = clampInt(numOf(e.target.value), 1, CRAFT_PLAN_MAX);
  });
  $('craftBody').addEventListener('click', function (e) {
    /* 制作中的卡片：点卡片/进度条跳队列，具体按钮优先 */
    var qgo = e.target.closest ? e.target.closest('.craft-card.making[data-qgo], .craft-prog[data-qgo]') : null;
    if (qgo && !(e.target.closest && e.target.closest('button'))) { cardGotoQueue(); return; }
    var tab = e.target.closest ? e.target.closest('[data-craft-tab]') : null;
    if (tab) { craftTab = tab.getAttribute('data-craft-tab'); renderCraftPanel(); return; }
    var cancel = e.target.closest ? e.target.closest('[data-plan-cancel]') : null;
    if (cancel) { cancelCraftPlan(); return; }
    var planBtn = e.target.closest ? e.target.closest('[data-craft-plan]') : null;
    if (planBtn) {
      setCraftPlan(planBtn.getAttribute('data-craft-plan'), craftPlanUiBatch);
      return;
    }
    var up = e.target.closest ? e.target.closest('[data-eup]') : null;
    if (up) { openEquipUp(up.getAttribute('data-eup')); return; }
    var btn = e.target.closest ? e.target.closest('[data-craft]') : null;
    if (!btn) return;
    var r = null;
    RECIPES.forEach(function (x) { if (x.id === btn.getAttribute('data-craft')) r = x; });
    if (!r || !techUnlocked(r.tech)) return;
    if (!recipeUnlocked(r)) { toast(recipeLockReason(r)); renderCraftPanel(); return; }

    var mats = r.mat || {}, n = btn.getAttribute('data-n') === 'all' ? craftTimes(r) : 1;
    if (n < 1 || n >= 1000000000 || (r.cost && rawPoop < r.cost * n)) { toast('制作材料不足'); return; }
    if (n >= 2 && btn.getAttribute('data-n') === 'all' && !window.confirm('制作 ' + r.name + ' ×' + fmt(n) + '？\n会消耗对应材料与时间。')) return;
    var lack = false;
    Object.keys(mats).forEach(function (id) { if (bagCount(id) < mats[id] * n) lack = true; });
    if (lack) return;
    if (actionQueue.length >= queueCap()) return toast('排队已满 · 等前面的做完再来');
    var wasBusy = busyNow();
    if (r.cost) takeRaw(r.cost * n);
    Object.keys(mats).forEach(function (id) { takeItem(id, mats[id] * n); });
    actionQueue.push({ k: 'craft', rid: r.id, n: n, dur: craftDur(r, n) });
    persist(); pumpActions(); renderCraftPanel(); renderBagPanel(); renderLive();
    if (wasBusy) toast('已排队 · ' + r.name + ' ×' + n + ' · 第 ' + queuePos() + ' 位');
  });

  /* ===== 七日签到礼包：累计签到，不要求连续，断一天不清零 ===== */
  var SIGNIN_DAYS = [
    { title:'新手套装', reward:{ brilliant:1, raw:300, starter:true, items:{ towerkey:1 } } },
    { title:'材料包',   reward:{ brilliant:2, raw:200, items:{ shards:3, ore:3 } } },
    { title:'墨镜屎',   reward:{ skin:'shades', brilliant:3, raw:200 } },
    { title:'装备成长礼', reward:{ brilliant:4, raw:600, items:{ gearbox:1, flush:2 } } },
    { title:'璀璨礼',   reward:{ brilliant:6, items:{ essence:1, diamond:1 } } },
    { title:'中期补给', reward:{ brilliant:8, raw:1500, items:{ gearbox:1, compressed:10, dry:5 } } },
    { title:'七日大奖', reward:{ brilliant:12, items:{ wishcoin:1, towerkey:3, diamond:2, crystal:1 } } }
  ];
  function signinDay() { return Math.min(7, clampInt(signin.days, 0, 7) + 1); }
  function signinReady() { return signin.days < 7 && signin.last !== todayKey(); }
  function claimSignin() {
    if (signin.days >= 7) return toast('七日签到已经全部领完了');
    if (!signinReady()) return toast('今天已经签到过了 · 明天再来');
    var i = signinDay() - 1;
    signin.days = i + 1;
    signin.last = todayKey();
    applyReward(SIGNIN_DAYS[i].reward);
    if (SIGNIN_DAYS[i].reward.starter) { grantStarterSet(false); grantStarterWeapon(false); }
    banner('签到第 ' + (i + 1) + ' 天 · ' + SIGNIN_DAYS[i].title);
    sfxUnlock();
    toast('签到成功 · 第 ' + (i + 1) + ' 天');
    if (SIGNIN_DAYS[i].reward.starter) setTimeout(function () { toast('新手套已进背包 · 到「装备」里逐件穿上'); }, 900);
    persist(); renderSkins(); renderBagPanel(); renderTaskPanel(); renderStatPanel(); renderLive();
    if (signin.days >= 7) setTimeout(function () { toast('七日签到全部完成，明天开始就是每日任务啦'); }, 1200);
  }
  function signinRewardTip(r) {
    var parts = [];
    if (r.starter) parts.push('新手套装 ×5（实习便勺 + 见习便衣/纸便帽/防滑便靴/初心便符）');
    if (r.skin) parts.push('便灵 · ' + charName(r.skin));
    if (r.brilliant) parts.push('璀璨便便 ×' + r.brilliant);
    if (r.raw) parts.push('便便币 ×' + fmt(r.raw));
    if (r.items) Object.keys(r.items).forEach(function (k) {
      var d = bagItemDef(k); parts.push((d ? d.name : k) + ' ×' + r.items[k]);
    });
    return parts.join(' · ');
  }
  /* 签到卡位置窄，材料用短名，避免只剩图标看不懂 */
  var SIGNIN_SHORT = { towerkey:'门票', shards:'碎片', ore:'矿', essence:'精华', diamond:'钻石',
    compressed:'压缩', dry:'粪砖', flush:'冲剂', wishcoin:'结伴符', crystal:'结晶', gearbox:'成长箱', glove:'手套', lid:'盾' };
  function signinRewardLabel(r) {
    var parts = [];
    if (r.starter) parts.push('<span class="sd-skin">武器·上衣·裤子·鞋</span>');
    if (r.skin) parts.push('<span class="sd-skin">便灵 · ' + charName(r.skin) + '</span>');
    if (r.brilliant) parts.push(brilliantIcon('xs') + '×' + r.brilliant);
    if (r.raw) parts.push(coinIcon('xs') + fmt(r.raw));
    if (r.items) Object.keys(r.items).forEach(function (k) {
      var d = bagItemDef(k), nm = SIGNIN_SHORT[k] || (d ? d.name : k);
      parts.push('<span class="sd-it">' + (d ? d.icon : '') + nm + '×' + r.items[k] + '</span>');
    });
    return parts.join('');
  }

  var taskCat = 'novice';
  var TASK_CATS = [{ id:'signin', name:'七日签到' }, { id:'novice', name:'新手任务' }, { id:'main', name:'主线任务' }, { id:'daily', name:'每日任务' },
    { id:'weekly', name:'周常活动' }, { id:'fest', name:'节庆活动' }, { id:'ach', name:'成就墙' }, { id:'reward', name:'看视频领奖' }];
  function taskRewardLabel(t) {
    var r = t.reward, parts = [];
    if (r.skin) parts.push('赠送 ' + charName(r.skin));
    if (r.brilliant) parts.push(brilliantIcon('xs') + ' ' + r.brilliant);
    if (r.raw) parts.push(coinIcon('xs') + ' ' + fmt(r.raw));
    if (r.items) Object.keys(r.items).forEach(function (k) {
      var d = bagItemDef(k); parts.push((d ? d.icon : '') + '×' + r.items[k]);
    });
    return parts.length ? parts.join(' · ') : '奖励';
  }
  /* toast/banner 走 textContent，只能吃纯文本；任务面板才用上面的图标版 */
  function taskRewardText(t) {
    var r = t.reward, parts = [];
    if (r.skin) parts.push('赠送 ' + charName(r.skin));
    if (r.brilliant) parts.push('璀璨便便 ×' + r.brilliant);
    if (r.raw) parts.push('便便币 ×' + fmt(r.raw));
    if (r.items) Object.keys(r.items).forEach(function (k) {
      var d = bagItemDef(k); parts.push((d ? d.name : k) + ' ×' + r.items[k]);
    });
    return parts.length ? parts.join(' · ') : '奖励';
  }
  function achReadyCount() { return ACH_DEFS.filter(achReady).length; }
  function weeklyReadyCount() { ensureWeek(); return weekPlan().filter(weekReady).length; }
  function festReadyCount() { return festPlan().filter(festReady).length; }
  function taskReadyCountForCat(cat) {
    if (cat === 'signin') return signinReady() ? 1 : 0;
    if (cat === 'ach') return achReadyCount();
    if (cat === 'weekly') return weeklyReadyCount();
    if (cat === 'fest') return festReadyCount();
    if (cat === 'reward') return rewardReadyCount();
    if (cat === 'daily') {
      ensureDaily();
      var n = dailyPlan().filter(function (t) { return !daily.claimed[t.id] && dailyProgress(t) >= t.goal; }).length;
      if (returnReady()) n++;
      TIME_WINDOWS.forEach(function (w) { if (timeWindowState(w) === 'open') n++; });
      return n;
    }
    return QUEST_DEFS.filter(function (t) { return t.cat === cat && questReady(t); }).length;
  }
  function claimAllTasks(cat) {
    var n = 0;
    if (cat === 'daily') {
      ensureDaily();
      var plan = dailyPlan();
      plan.forEach(function (t) {
        if (daily.claimed[t.id] || dailyProgress(t) < t.goal) return;
        daily.claimed[t.id] = true;
        grantDailyReward(t.reward);
        n++;
      });
      /* .119 回归礼包 / 限时补给也进了角标，「领取全部」必须一起领，否则显示 N 个只领到日常 */
      if (returnReady()) {
        var rt = returnTierById(returnGift.pending);
        if (rt) {
          applyReward(rt.reward);
          returnGift.last = todayKey();
          returnGift.tier = rt.id;
          returnGift.pending = '';
          n++;
        }
      }
      TIME_WINDOWS.forEach(function (w) {
        if (timeWindowState(w) !== 'open') return;
        timeGift.got[w.id] = 1;
        saveTimeGift();
        applyReward(w.reward);
        n++;
      });
      if (!n) return;
      persist(); renderTaskPanel(); renderBagPanel(); renderTechPanel(); renderStatPanel(); renderSkins(); updateRailTaskCount(); sfxUnlock();
      toast('领取 ' + n + ' 项每日奖励');
      return;
    }
    QUEST_DEFS.forEach(function (t) {
      if (t.cat !== cat || !questReady(t)) return;
      questClaimed[t.id] = true;
      applyReward(t.reward);
      n++;
    });
    if (!n) return;
    persist(); renderSkins(); renderBagPanel(); renderTaskPanel(); renderStatPanel(); updateRailTaskCount(); sfxUnlock();
    toast('领取 ' + n + ' 个任务奖励');
  }
  function claimSpecialAll(cat) {
    var n = 0;
    if (cat === 'ach') {
      ACH_DEFS.forEach(function (a) {
        if (achClaimed[a.id] || achProgress(a) < a.goal) return;
        achClaimed[a.id] = true; applyReward(a.reward); n++;
      });
    } else if (cat === 'weekly') {
      ensureWeek();
      weekPlan().forEach(function (t) {
        if (weekly.claimed[t.id] || weekGoalProgress(t) < t.goal) return;
        weekly.claimed[t.id] = true; applyReward(t.reward); n++;
      });
    } else if (cat === 'fest') {
      ensureFest();
      festPlan().forEach(function (t) {
        if (fest.claimed[t.id] || festGoalProgress(t) < t.goal) return;
        fest.claimed[t.id] = true; applyReward(t.reward); n++;
      });
    }
    if (!n) return;
    persist(); renderTaskPanel(); renderBagPanel(); renderStatPanel(); updateRailTaskCount(); sfxUnlock();
    toast('领取 ' + n + ' 个' + (cat === 'ach' ? '成就' : cat === 'fest' ? '节庆' : '周常') + '奖励');
  }
  function questGoInfo(target) {
    if (target === 'craft') return { panel: 'craft', label: '去制作' };
    if (target === 'tech') return { panel: 'tech', label: '去科技' };
    if (target === 'battle' || target === 'tower' || target === 'explore' || target === 'sewer') return { panel: 'tower', label: '去探索' };
    if (target === 'types') return { panel: 'skin', label: '去看便灵' };
    if (target === 'lv' || target === 'bag') return { panel: 'home', label: '去挤便便' };
    return null;
  }
  function questActionHtml(t, done) {
    var go = questGoInfo(t.target);
    if (!go) return '<span class="task-state">进行中</span>';
    return '<button type="button" class="ghost sm task-go" data-quest-go="' + go.panel + '">' + go.label + '</button>';
  }
  function renderTaskPanel() {
    ensureDaily();
    var html = '<div class="set-tabs task-tabs">' + TASK_CATS.map(function (c) {
      return '<button type="button" data-task-cat="' + c.id + '"' + (taskCat === c.id ? ' class="on"' : '') + '>' + taskTabBadge(c.id) + '<span>' + c.name + '</span></button>';
    }).join('') + '</div>';
    var readyAll = taskReadyCountForCat(taskCat);
    if (taskCat !== 'signin' && taskCat !== 'reward' && readyAll > 1) {
      html += '<button type="button" class="task-claim-all" data-claim-all="' + taskCat + '">领取全部 · ' + readyAll + ' 个</button>';
    }
    if (taskCat === 'reward') {
      rewardAdEnsureDay();
      var isReal = hasRealRewardAd();
      html += '<div class="daily-hero reward-hero"><div><b>看视频领奖 · 每日福利</b>' +
        '<span>' + (isReal ? '完整观看视频后发放奖励' : '演示模式：模拟观看，可完整体验领取流程') + ' · 各奖励每日限量，次日刷新</span></div>' +
        '<span>' + rewardReadyCount() + ' / ' + REWARD_SLOTS.length + '</span></div>';
      REWARD_SLOTS.forEach(function (s) {
        var left = rewardAdLeft(s.id), used = clampInt(rewardDaily.used[s.id] || 0, 0, s.limit);
        var note = s.id === 'signin' && (signin.last !== todayKey() || signin.days < 1) ? '需先完成今日签到' :
          (left <= 0 ? '今日已领完' : '今日还可领 ' + left + ' 次');
        html += '<div class="reward-card' + (left <= 0 ? ' out' : '') + '">' +
          '<div class="reward-top">' + uiBadge(s.icon, s.tone, 'reward-badge') +
          '<div class="reward-main"><b>' + s.name + '</b><span>' + s.desc + '</span>' +
          '<i class="reward-prog">' + note + ' · 今日 ' + used + '/' + s.limit + '</i></div>' +
          '<button type="button" class="primary" data-reward="' + s.id + '"' +
          (left <= 0 ? ' disabled' : '') + '>' + (left <= 0 ? '已领完' : '看视频') + '</button></div>' +
          '<div class="reward-pips">' + Array.apply(null, { length: s.limit }).map(function (_, i) {
            return '<i' + (i < used ? ' class="got"' : '') + '></i>';
          }).join('') + '</div></div>';
      });
      html += '<div class="panel-note">奖励由广告观看解锁。' +
        (isReal ? '当前将播放真实激励视频。' : '当前为演示模式，接入广告能力后自动切换真实视频。') +
        ' 未看完不计奖励。</div>';
    } else if (taskCat === 'ach') {
      var got = ACH_DEFS.filter(function (a) { return achClaimed[a.id]; }).length;
      html += '<div class="daily-hero ach-hero"><div><b>成就墙 · 传奇履历</b>' +
        '<span>一次性成就，达成即可领奖；永久保留</span></div><span>' + got + ' / ' + ACH_DEFS.length + '</span></div>';
      html += '<div class="ach-tabs">' + ACH_CATS.map(function (c) {
        return '<button type="button" data-ach-cat="' + c.id + '"' + (achCat === c.id ? ' class="on"' : '') + '>' + c.name + '</button>';
      }).join('') + '</div>';
      html += '<div class="ach-grid">';
      ACH_DEFS.filter(function (a) { return achCat === 'all' || a.cat === achCat; }).forEach(function (a) {
        var p = achProgress(a), done = p >= a.goal, claimed = !!achClaimed[a.id], ready = done && !claimed;
        var pct = Math.min(100, p / a.goal * 100).toFixed(1);
        html += '<div class="ach-card' + (claimed ? ' got' : (ready ? ' ready' : '')) + '">' +
          '<div class="ach-top">' + uiBadge(a.icon, done ? 'gold' : 'slate', 'ach-badge') +
          '<div class="ach-main"><b>' + a.name + '</b><span>' + a.desc + '</span></div>' +
          (claimed ? '<span class="ach-tag">已达成</span>' :
            ready ? '<button type="button" class="primary ach-btn" data-ach="' + a.id + '">领奖</button>' :
            '<span class="ach-tag">' + fmt(p) + '/' + fmt(a.goal) + '</span>') + '</div>' +
          '<div class="ach-bar"><i style="width:' + pct + '%"></i></div>' +
          '<div class="ach-rew">' + taskRewardLabel(a) + '</div></div>';
      });
      html += '</div>';
    } else if (taskCat === 'weekly') {
      ensureWeek();
      var plan = weekPlan(), wClaimed = 0;
      plan.forEach(function (t) { if (weekly.claimed[t.id]) wClaimed++; });
      html += '<div class="daily-hero weekly-hero"><div><b>周常活动 · ' + weekly.wk + '</b>' +
        '<span>每周一 00:00 刷新，进度按本周新增计算</span></div><span>' + wClaimed + ' / ' + plan.length + '</span></div>';
      plan.forEach(function (t) {
        var p = weekGoalProgress(t), done = p >= t.goal, claimed = !!weekly.claimed[t.id];
        var pct = Math.min(100, p / t.goal * 100).toFixed(1);
        html += '<div class="task-card' + (claimed ? ' done' : (done ? ' ready' : '')) + '">' +
          '<div class="task-head">' + uiBadge(t.icon, 'green', 'task-badge') +
          '<div class="task-main"><b>' + t.name + '</b>' +
            '<span class="task-desc">' + t.desc + '</span>' +
            '<span class="task-meta">' + fmt(p) + ' / ' + fmt(t.goal) + ' · ' + taskRewardLabel(t) + '</span></div>' +
          (claimed ? '<span class="task-tag">已领取</span>' :
            done ? '<button type="button" class="primary" data-weekly="' + t.id + '">领取</button>' :
            '<span class="task-state">进行中</span>') + '</div>' +
          '<div class="task-bar"><i style="width:' + pct + '%"></i></div></div>';
      });
      var wAll = plan.every(function (t) { return weekly.claimed[t.id]; });
      html += '<div class="task-card daily-bonus' + (weekly.claimed.__bonus ? ' done' : '') + '">' +
        '<div class="task-head">' + uiBadge(brilliantIcon(), 'gold', 'task-badge') +
        '<div class="task-main"><b>周常全勤</b><span class="task-desc">完成全部周常 · 2 璀璨 + 500 便便币</span></div>' +
        (weekly.claimed.__bonus ? '<span class="task-tag">已领取</span>' :
          wAll ? '<button type="button" class="primary" data-weekly-bonus="1">领取</button>' :
          '<span class="task-state">差 ' + (plan.length - wClaimed) + ' 个</span>') + '</div></div>';
    } else if (taskCat === 'fest') {
      ensureFest();
      var fplan = festPlan(), fClaimed = 0;
      fplan.forEach(function (t) { if (fest.claimed[t.id]) fClaimed++; });
      html += '<div class="daily-hero fest-hero"><div><b>' + festThemeName() + ' · ' + fest.key + '</b>' +
        '<span>每月 1 号刷新 · 进度按本月新增计算</span></div><span>' + fClaimed + ' / ' + fplan.length + '</span></div>';
      fplan.forEach(function (t) {
        var p = festGoalProgress(t), done = p >= t.goal, claimed = !!fest.claimed[t.id];
        var pct = Math.min(100, p / t.goal * 100).toFixed(1);
        html += '<div class="task-card' + (claimed ? ' done' : (done ? ' ready' : '')) + '">' +
          '<div class="task-head">' + uiBadge(t.icon, 'green', 'task-badge') +
          '<div class="task-main"><b>' + t.name + '</b>' +
            '<span class="task-desc">' + t.desc + '</span>' +
            '<span class="task-meta">' + fmt(p) + ' / ' + fmt(t.goal) + ' · ' + taskRewardLabel(t) + '</span></div>' +
          (claimed ? '<span class="task-tag">已领取</span>' :
            done ? '<button type="button" class="primary" data-festival="' + t.id + '">领取</button>' :
            '<span class="task-state">进行中</span>') + '</div>' +
          '<div class="task-bar"><i style="width:' + pct + '%"></i></div></div>';
      });
      var fAll = fplan.every(function (t) { return fest.claimed[t.id]; });
      html += '<div class="task-card daily-bonus' + (fest.claimed.__bonus ? ' done' : '') + '">' +
        '<div class="task-head">' + uiBadge(brilliantIcon(), 'gold', 'task-badge') +
        '<div class="task-main"><b>节庆全勤</b><span class="task-desc">完成全部节庆目标 · 4 璀璨 + 2000 便便币</span></div>' +
        (fest.claimed.__bonus ? '<span class="task-tag">已领取</span>' :
          fAll ? '<button type="button" class="primary" data-fest-bonus="1">领取</button>' :
          '<span class="task-state">差 ' + (fplan.length - fClaimed) + ' 个</span>') + '</div></div>';
    } else if (taskCat === 'signin') {
      var cur = signinDay(), ready = signinReady();
      html += '<div class="daily-hero signin-hero"><div><b>七日登录礼包</b>' +
        '<span>每天至少 1 颗璀璨 · 不要求连续 · 断签不清零</span></div>' +
        '<span>' + Math.min(signin.days, 7) + ' / 7</span></div>';
      html += '<div class="signin-grid">';
      SIGNIN_DAYS.forEach(function (d, i) {
        var n = i + 1, got = signin.days >= n;
        var today = !got && n === cur && ready;
        var isSkin = !!d.reward.skin;
        html += '<div class="signin-day' + (got ? ' got' : (today ? ' today' : '')) + (isSkin ? ' rare' : '') + '">' +
          '<div class="sd-top"><span class="sd-n">第 ' + n + ' 天</span>' +
          (got ? '<span class="sd-st">已领</span>' : (today ? '<span class="sd-st">可领</span>' : '<span class="sd-st">未解锁</span>')) + '</div>' +
          '<b class="sd-t">' + d.title + '</b>' +
          '<div class="sd-r" title="' + signinRewardTip(d.reward) + '">' + signinRewardLabel(d.reward) + '</div>' +
          (today ? '<button type="button" class="primary sd-btn" data-signin="1">领取</button>' : '') +
          '</div>';
      });
      html += '</div>';
      html += '<div class="signin-note">' + (signin.days >= 7
        ? '七日礼包已全部领完，之后靠每日任务和主线继续攒璀璨。'
        : '7 天共 <b>36 璀璨</b>（约 7 抽），第 3 天送「墨镜屎」，第 4 / 6 天送成长装备箱。<br>新手任务全清另送 <b>115 璀璨</b>，两边合计约 <b>30 抽</b>。') + '</div>';
    } else if (taskCat === 'daily') {
      var plan = dailyPlan(), claimedN = 0;
      plan.forEach(function (t) { if (daily.claimed[t.id]) claimedN++; });
      html += '<div class="daily-hero"><div><b>今日目标 · 难度 ' + (dailyTier() + 1) + '</b>' +
        '<span>按 Lv.' + lv + ' 与 ' + dailyOwnedSkins().length + ' 只便灵生成</span></div>' +
        '<span>' + claimedN + ' / ' + plan.length + '</span></div>';
      /* .119 回来领 + 定时领：复用每日页签，不新增入口 */
      if (returnReady()) {
        var rt = returnTierById(returnGift.pending);
        if (rt) html += '<div class="task-card return-ready"><div class="task-head">' +
          uiBadge(ICONS.star, 'gold', 'task-badge') +
          '<div class="task-main"><b>' + rt.title + ' · 回归礼包</b>' +
          '<span class="task-desc">离开够久才有的补给 · 每天限领一次，只给最高一档</span>' +
          '<span class="task-meta">' + taskRewardLabel({ reward: rt.reward }) + '</span></div>' +
          '<button type="button" class="primary" data-return-gift="1">领取</button></div></div>';
      }
      TIME_WINDOWS.forEach(function (w) {
        var st = timeWindowState(w);
        var tip = st === 'open' ? '限时开放中 · 在线即可免费领' :
          st === 'got' ? '今日已领 · 明天这时候再来' :
          '下次开放 ' + (w.from < 10 ? '0' : '') + w.from + ':00 · 在线即可免费领';
        html += '<div class="task-card time-gift ' + st + '"><div class="task-head">' +
          uiBadge(ICONS.bolt, st === 'open' ? 'green' : 'slate', 'task-badge') +
          '<div class="task-main"><b>' + w.name + '</b>' +
          '<span class="task-desc">' + tip + '</span>' +
          '<span class="task-meta">' + taskRewardLabel({ reward: w.reward }) + '</span></div>' +
          (st === 'open' ? '<button type="button" class="primary" data-time-gift="' + w.id + '">领取</button>' :
            '<span class="task-tag">' + (st === 'got' ? '已领取' : '未开放') + '</span>') + '</div></div>';
      });
      plan.forEach(function (t) {
        var p = Math.min(dailyProgress(t), t.goal);
        var done = p >= t.goal, claimed = !!daily.claimed[t.id];
        var pct = Math.min(100, p / t.goal * 100).toFixed(1);
        html += '<div class="task-card' + (claimed ? ' done' : '') + '">' +
          '<div class="task-head">' + taskBadge(t, true) +
          '<div class="task-main"><b>' + t.name + '</b>' +
            '<span class="task-meta">' + fmt(p) + ' / ' + fmt(t.goal) + ' · ' + taskRewardLabel(t) + '</span></div>' +
          (claimed ? '<span class="task-tag">已领取</span>' :
            done ? '<button type="button" class="primary" data-task="' + t.id + '">领取</button>' :
            '<span class="task-state">进行中</span>') + '</div>' +
          '<div class="task-bar"><i style="width:' + pct + '%"></i></div></div>';
      });
      var allDone = plan.every(function (t) { return daily.claimed[t.id]; });
      html += '<div class="task-card daily-bonus' + (daily.bonusClaimed ? ' done' : '') + '">' +
        '<div class="task-head">' + uiBadge(brilliantIcon(), 'gold', 'task-badge') +
        '<div class="task-main"><b>全勤奖励</b><span class="task-desc">每日全勤 · 额外 1 颗璀璨便便</span></div>' +
        (daily.bonusClaimed ? '<span class="task-tag">已领取</span>' :
          allDone ? '<button type="button" class="primary" data-daily-bonus="1">领取</button>' :
          '<span class="task-state">差 ' + (plan.length - claimedN) + ' 个</span>') + '</div></div>';
    } else {
      /* 签到提示收进「七日签到」页签的红点，新手任务首屏不再重复一张卡 */
      QUEST_DEFS.filter(function (t) { return t.cat === taskCat; }).forEach(function (t) {
        var p = Math.min(questProgress(t), t.goal), done = p >= t.goal, claimed = !!questClaimed[t.id];
        var ready = done && !claimed;
        html += '<div class="task-card' + (claimed ? ' done' : (ready ? ' ready' : '')) + '">' +
          '<div class="task-head">' + taskBadge(t, false) +
          '<div class="task-main"><b>' + t.name + '</b>' +
            '<span class="task-desc">' + t.desc + '</span>' +
            '<span class="task-meta">' + fmt(p) + ' / ' + fmt(t.goal) + ' · ' + taskRewardLabel(t) + '</span></div>' +
          (claimed ? '<span class="task-tag">已领取</span>' :
            done ? '<button type="button" class="primary" data-quest="' + t.id + '">领取</button>' :
            (t.target === 'login' ? '<button type="button" class="primary" data-login-go="1">去登录</button>' : questActionHtml(t, done))) +
          '</div>' +
          '<div class="task-bar"><i style="width:' + Math.min(100, p / t.goal * 100).toFixed(1) + '%"></i></div></div>';
      });
    }
    $('taskBody').innerHTML = html;
    if (typeof buildTabs === 'function') buildTabs();
  }
  $('taskBody').addEventListener('click', function (e) {
    var lg = e.target.closest ? e.target.closest('[data-login-go]') : null;
    if (lg) { openAuth(); return; }
    var sg = e.target.closest ? e.target.closest('[data-signin]') : null;
    if (sg) { claimSignin(); return; }
    var rgf = e.target.closest ? e.target.closest('[data-return-gift]') : null;
    if (rgf) { claimReturnGift(); return; }
    var tgf = e.target.closest ? e.target.closest('[data-time-gift]') : null;
    if (tgf) { claimTimeGift(tgf.getAttribute('data-time-gift')); return; }
    var gs = e.target.closest ? e.target.closest('[data-goto-signin]') : null;
    if (gs) { taskCat = 'signin'; renderTaskPanel(); return; }
    var cat = e.target.closest ? e.target.closest('[data-task-cat]') : null;
    if (cat) { taskCat = cat.getAttribute('data-task-cat'); renderTaskPanel(); return; }
    var rb = e.target.closest ? e.target.closest('[data-reward]') : null;
    if (rb) {
      var rid = rb.getAttribute('data-reward');
      rewardAdPlay(rid, function (ok, msg) {
        toast((ok ? '领取成功 · ' : '') + msg);
        renderTaskPanel();
      });
      return;
    }
    var ac = e.target.closest ? e.target.closest('[data-ach-cat]') : null;
    if (ac) { achCat = ac.getAttribute('data-ach-cat'); renderTaskPanel(); return; }
    var ab = e.target.closest ? e.target.closest('[data-ach]') : null;
    if (ab) {
      if (claimAch(ab.getAttribute('data-ach'))) { sfxUnlock(); toast('成就达成 · 奖励已到账'); }
      return;
    }
    var wb = e.target.closest ? e.target.closest('[data-weekly]') : null;
    if (wb) {
      if (claimWeekly(wb.getAttribute('data-weekly'))) { sfxUnlock(); toast('周常完成 · 奖励已到账'); }
      return;
    }
    var wbo = e.target.closest ? e.target.closest('[data-weekly-bonus]') : null;
    if (wbo) {
      if (claimWeeklyBonus()) { sfxUnlock(); toast('周常全勤 · 2 璀璨 + 500 便便币'); }
      return;
    }
    var fb = e.target.closest ? e.target.closest('[data-festival]') : null;
    if (fb) {
      if (claimFestival(fb.getAttribute('data-festival'))) { sfxUnlock(); toast('节庆完成 · 奖励已到账'); }
      return;
    }
    var fbo = e.target.closest ? e.target.closest('[data-fest-bonus]') : null;
    if (fbo) {
      if (claimFestBonus()) { sfxUnlock(); toast('节庆全勤 · 4 璀璨 + 2000 便便币'); }
      return;
    }
    var ca = e.target.closest ? e.target.closest('[data-claim-all]') : null;
    if (ca) {
      var caCat = ca.getAttribute('data-claim-all');
      if (caCat === 'ach' || caCat === 'weekly' || caCat === 'fest') { claimSpecialAll(caCat); return; }
      claimAllTasks(caCat); return;
    }
    var qg = e.target.closest ? e.target.closest('[data-quest-go]') : null;
    if (qg) {
      var dest = qg.getAttribute('data-quest-go');
      if (dest === 'home') closeMenuInternal(true);
      else {
        if (dest === 'craft') craftTab = 'all';
        if (dest === 'skin') { spiritDetail = null; spiritFilter = 'all'; }
        /* 复用队列跳转：去探索时定位到正在探索的地图，其余只开面板 */
        queueGoto(dest, (dest === 'tower' && exploreView) ? 'explore' : '', dest === 'tower' ? (exploreView || '') : '');
      }
      return;
    }
    var qb = e.target.closest ? e.target.closest('[data-quest]') : null;
    if (qb) {
      var q = null; QUEST_DEFS.forEach(function (t) { if (t.id === qb.getAttribute('data-quest')) q = t; });
      if (q && grantQuest(q)) { sfxUnlock(); toast('任务完成 · ' + q.tip); }
      return;
    }
    var db = e.target.closest ? e.target.closest('[data-daily-bonus]') : null;
    if (db) { claimDailyBonus(); return; }
    var btn = e.target.closest ? e.target.closest('[data-task]') : null;
    if (!btn) return;
    claimDailyTask(btn.getAttribute('data-task'));
  });

  /* ============================================================
     全局新手引导：从挤便便到领便灵，一步一步来
     状态存在存档里（tutDone / tutStep），做过的事自动跳过
     ============================================================ */
  var tutDone = false, tutStep = 0, tutReplay = false;
  var TUT_DONE_KEY = 'ls_tut_done', TUT_REPLAY_KEY = 'ls_tut_replay';
  try { tutReplay = localStorage.getItem(TUT_REPLAY_KEY) === '1'; } catch (e) {}
  function markTutDone() {
    tutDone = true; tutReplay = false;
    try { localStorage.setItem(TUT_DONE_KEY, '1'); localStorage.removeItem(TUT_REPLAY_KEY); } catch (e) {}
    setTimeout(function () { if (typeof refreshRail === 'function') refreshRail(); }, 0);
  }
  function clearTutDone() {
    tutDone = false; tutStep = 0;
    try { localStorage.removeItem(TUT_DONE_KEY); } catch (e) {}
  }
  /* 重看模式：老玩家点「重看新手引导」时只走流程看文案，不判定、不发奖、不塞装备 */
  function startTutReplay() {
    tutStep = 0; tutReplay = true;
    try { localStorage.setItem(TUT_REPLAY_KEY, '1'); } catch (e) {}
  }
  var TUT_STEPS = [
    /* 按正常游玩顺序走一遍：先挤 → 再倒 → 升科技 → 拿武器 → 自己穿防具 → 签到领套 → 穿满 → 出门打一架 */
    { id: 'tap', title: '按住中间，挤第一坨',
      desc: '按住中间虚线圈里的便便不放，松手就会拉出一坨。按住越久，一坨越大。',
      target: '#poop', tip: '按住这里', round: true,
      reward: { raw: 20 },
      check: function () { return toilet > 0 || bag > 0; } },
    { id: 'flush', title: '夜壶满了就倒进袋子',
      desc: '点右下角「倒夜壶」，夜壶里的便便全部进背包。背包里的便便既能卖钱，也能做东西。',
      target: '#flush', tip: '点这里',
      reward: { raw: 40 },
      check: function () { return bag > 0; } },
    { id: 'warmup', title: '科技树：先做个秒懂的小研究',
      desc: '点「去科技树」，第一项「入门研究 · 开窍」只要 1 便便币、几秒就完成。研究完容器永久多装 2 坨，科技面板会展开全部分类。接下来去领第一件装备。',
      panel: 'tech', btn: '去科技树', target: '#tabbar [data-tab="tech"]', tip: '点科技',
      reward: { raw: 30 },
      check: function () { return techUnlocked('warmup'); } },
    { id: 'weapon', title: '领第一件装备：实习便勺',
      desc: '收下「实习便勺」，它会自动装进武器槽。打开装备栏你会发现：武器有了，另外 4 格还空着——后面自己穿。',
      gift: 'weapon', btn: '收下实习便勺', target: '#tabbar [data-tab="equip"]', tip: '点装备' },
    { id: 'wear', title: '自己动手穿一件防具',
      desc: '先把「见习便衣」收进背包，再点「装备」→ 点「防具」的空格 → 选见习便衣穿上。',
      gift: 'n_armor', btn: '收下见习便衣', target: '#tabbar [data-tab="equip"]', tip: '点装备',
      alt: { when: function () { return bagCount('n_armor') > 0; },
        desc: '见习便衣已经在背包里了。点「装备」→ 点「防具」空格 → 选见习便衣 → 换上。',
        btn: '去装备栏', panel: 'equip' },
      check: function () { return equipped.armor === 'n_armor'; } },
    { id: 'signin', title: '签到领新手套装',
      desc: '点「去任务中心」，切到「签到」，领第 1 天的新手套装：纸便帽、防滑便靴、初心便符（还送一张挑战塔门票）。',
      panel: 'task', btn: '去任务中心', target: '#tabbar [data-tab="task"]', tip: '点任务',
      reward: { raw: 80 },
      check: function () { return signin.days >= 1 || bagCount('n_head') > 0; } },
    { id: 'dress', title: '把套装穿满 5 格',
      desc: '回装备栏，把纸便帽、防滑便靴、初心便符逐个穿上。5 件同套装有额外加成，属性会明显涨一截。',
      panel: 'equip', btn: '去装备栏', target: '#tabbar [data-tab="equip"]', tip: '点装备',
      reward: { brilliant: 2 },
      check: function () { return Object.keys(equipped).length >= 5; } },
    { id: 'battle', title: '出门打第一架',
      desc: '点「探索」进下水道，自动探索会碰到怪；赢下一场就算过。打不过就先升级、把装备穿好再来。',
      panel: 'tower', btn: '去探索', target: '#tabbar [data-tab="tower"]', tip: '点探索',
      reward: { brilliant: 3, items: { towerkey: 1 } },
      check: function () { return lifeBattle >= 1; } },
    { id: 'done', title: '新手引导完成',
      desc: '接下来：研究「压缩成型技术」压压缩便便、做更强的装备、刷更深的图；签到第 3 天送「墨镜屎」便灵，记得领。',
      last: true, reward: { brilliant: 5, raw: 200, items: { compressed: 3 } } }
  ];
  function tutRewardParts(r) {
    var out = [];
    if (!r) return out;
    if (r.raw) out.push({ ico: itemPic('poop'), txt: '便便币 ×' + fmt(r.raw) });
    if (r.brilliant) out.push({ ico: brilliantIcon('xs'), txt: '璀璨 ×' + r.brilliant });
    if (r.skin) out.push({ ico: ICONS.skin, txt: '便灵 · ' + charName(r.skin) });
    if (r.items) Object.keys(r.items).forEach(function (id) {
      var d = bagItemDef(id);
      out.push({ ico: (d && d.icon) || ICONS.box, txt: (d ? d.name : id) + ' ×' + r.items[id] });
    });
    return out;
  }
  function tutRewardText(r) { return tutRewardParts(r).map(function (x) { return x.txt; }).join(' · '); }
  function tutRewardHtml(r, tag) {
    if (!r) return '';
    return '<div class="gd-reward"><span class="gd-rw-tag">' + (tag || '奖励') + '</span>' +
      tutRewardParts(r).slice(0, 2).map(function (x) {
        return '<span class="gd-rw">' + x.ico + '<b>' + x.txt + '</b></span>';
      }).join('') + '</div>';
  }

  var tutEl = null, tutSpotEl = null, tutArrowEl = null;
  function tutCurrent() { return TUT_STEPS[tutStep] || null; }
  function syncPoopHint() {
    var el = $('poopHint');
    if (el) el.classList.toggle('on', !!tutDone && !tutReplay);
  }
  function tutRender() {
    syncPoopHint();
    if (!tutEl) return;
    if (window.__gdHide) { tutEl.classList.remove('on'); tutEl.innerHTML = ''; document.body.classList.remove('tut-on'); tutSpot(); return; }
    if ((tutDone && !tutReplay) || !tutCurrent()) {
      tutEl.classList.remove('on'); tutEl.innerHTML = '';
      document.body.classList.remove('tut-on'); tutSpot();
      return;
    }
    document.body.classList.add('tut-on');
    var st = tutCurrent(), total = TUT_STEPS.length - 1, idx = Math.min(tutStep, total);
    var pct = Math.round(idx / total * 100);
    var view = (st.alt && st.alt.when()) ? st.alt : st;
    var gdIcon = { tap: ICONS.heap, flush: ICONS.pot, tech: ICONS.tech, weapon: ICONS.sword, wear: ICONS.equip,
      signin: ICONS.task, dress: ICONS.equip, battle: ICONS.map, done: ICONS.rocket }[st.id] || ICONS.idea;
    tutEl.innerHTML = '<div class="gd-head">' + uiBadge(gdIcon, 'amber', 'gd-sig') +
      '<div class="gd-head-txt"><b>新手引导</b><span>' + (st.last ? '就这些' : (tutReplay ? '重看 · 第 ' + (idx + 1) + ' / ' + total + ' 步' : '第 ' + (idx + 1) + ' 步 · 共 ' + total + ' 步')) + '</span></div>' +
      ((st.last || tutReplay) ? '' : '<button type="button" class="gd-skip" data-gd-skip="1">跳过</button>') + '</div>' +
      '<div class="gd-bar"><i style="width:' + (st.last ? 100 : pct) + '%"></i></div>' +
      '<div class="gd-body"><b>' + st.title + '</b><span>' + view.desc + '</span></div>' +
      (tutReplay ? '' : (st.last ? tutRewardHtml(st.reward, '毕业礼') : tutRewardHtml(st.reward))) +
      '<div class="gd-foot">' +
      (tutReplay
        ? (st.last
            ? '<button type="button" class="primary gd-btn" data-gd-end="1">看完了</button>'
            : '<button type="button" class="primary gd-btn" data-gd-next="1">下一步</button>')
        : (st.last
            ? '<button type="button" class="primary gd-btn" data-gd-end="1">领奖励，开始玩</button>'
            : (view.gift
                ? '<button type="button" class="primary gd-btn" data-gd-gift="' + view.gift + '">' + view.btn + '</button>'
                : ((view.panel ? '<button type="button" class="primary gd-btn" data-gd-go="' + view.panel + '">' + view.btn + '</button>' : '') +
                  (st.check ? '<span class="gd-wait">' + ICONS.check + ' 做到就自动进入下一步</span>'
                            : (view.panel ? '' : '<button type="button" class="ghost gd-btn" data-gd-next="1">知道了</button>')))))) +
      '</div>';
    tutEl.classList.add('on');
    tutPlace(); tutSpot();
  }
  /* 卡片贴页脚上方：页脚高度随屏变化（夜壶条 / 世界频道），实时量。
     手机端配合极限压缩的卡片高度（见 game.html 的 max-width:600px 规则），
     整卡不超过 ~90px，落在便便区下方，不再盖住中间的挤压/蓄力区。 */
  function tutPlace() {
    if (!tutEl) return;
    var foot = document.querySelector('footer');
    /* 用页脚顶边算，别只用高度：页脚含安全区/蓄力条时会量少，卡片会压住夜壶条 */
    var gap = foot ? Math.round(window.innerHeight - foot.getBoundingClientRect().top + 8) : 128;
    tutEl.style.top = 'auto';
    tutEl.style.bottom = gap + 'px';
  }
  function tutSpot() {
    if (!tutSpotEl) return;
    var st = tutCurrent();
    var hide = !tutEl || !tutEl.classList.contains('on') || (tutDone && !tutReplay) || !st || !st.target;
    var target = hide ? null : document.querySelector(st.target);
    if (!target || !target.offsetParent || !target.getBoundingClientRect().width) {
      tutSpotEl.style.display = 'none'; tutArrowEl.style.display = 'none'; return;
    }
    var r = target.getBoundingClientRect();
    tutSpotEl.style.display = 'block';
    tutSpotEl.style.left = (r.left - 5) + 'px';
    tutSpotEl.style.top = (r.top - 5) + 'px';
    tutSpotEl.style.width = (r.width + 10) + 'px';
    tutSpotEl.style.height = (r.height + 10) + 'px';
    tutSpotEl.style.borderRadius = st.round ? '999px' : '14px';
    /* 提示只留「高亮框 + 底部卡片」两处：去掉贴着目标的“点这里”气泡。
       气泡常压在要点的按钮上、还会跟着高亮一起晃，反而挡操作又显得乱。
       目标写进卡片标题，看卡片就知道点哪。 */
    tutArrowEl.style.display = 'none';
  }
  function tutAdvance() {
    var st = tutCurrent();
    if (!st || st.last) return;
    tutStep = Math.min(tutStep + 1, TUT_STEPS.length - 1);
    if (st.reward && !tutReplay) {
      applyReward(st.reward);
      banner('引导奖励 · ' + tutRewardText(st.reward));
      try { confetti(anchor().x, anchor().y + 6, 18); } catch (e) {}
    }
    persist(); render(); renderBagPanel(); tutRender(); sfxUnlock();
  }
  function tutGift(kind) {
    if (tutReplay) { tutAdvance(); return; }   /* 重看模式只翻页，不发东西 */
    if (kind === 'weapon') {
      grantStarterWeapon(false, true);   /* 只把武器自动装上，其它槽位保持空 */
      persist(); renderBagPanel(); renderEquipPanel();
      tutAdvance();
      return;
    }
    if (kind === 'n_armor') {
      if (bagCount('n_armor') <= 0) addItem('n_armor', 1);
      persist(); renderBagPanel(); renderEquipPanel();
      toast('见习便衣已放进背包 · 打开装备栏自己穿上');
      tutRender();
      return;
    }
  }
  function tutSkip() {
    setTimeout(syncHelperVisible, 0);
    if (tutReplay) {
      markTutDone(); persist(); tutRender();
      toast('已退出重看');
      return;
    }
    /* 跳过的把后面没领的奖励和新手套都补到背包，不少发，但也不自动上身 */
    for (var i = tutStep; i < TUT_STEPS.length; i++) {
      var s = TUT_STEPS[i];
      if (s && s.reward) { try { applyReward(s.reward); } catch (e) {} }
    }
    STARTER_SET.forEach(function (id) { if (bagCount(id) <= 0) addItem(id, 1); });
    if (bagCount(STARTER_WEAPON) <= 0) addItem(STARTER_WEAPON, 1);
    markTutDone(); persist(); render(); renderBagPanel(); tutRender();
    toast('已跳过新手引导 · 奖励和新手套都在背包里');
  }
  function tutTick() {
    if (tutDone && !tutReplay) return;
    var st = tutCurrent();
    if (!tutReplay && st && st.check && st.check()) { tutAdvance(); return; }
    tutRender(); tutSpot();
  }
  function tutInit() {
    if (tutEl) return;
    /* 引导是后加的功能：老存档没写过 tutDone，但也有明显进度，就直接当作已完成，不弹引导、不补奖励 */
    try {
      if (!tutDone && !tutReplay && localStorage.getItem(SAVE_KEY)) {
        var vet = lifeBattle > 0 || (signin && signin.days > 0) || Object.keys(equipped || {}).length > 0 ||
          techUnlocked('multi2') || techUnlocked('basin2');
        if (vet) markTutDone();
      }
    } catch (eVet) {}
    tutEl = document.createElement('div');
    tutEl.id = 'guideCard'; tutEl.className = 'guide-card';
    window.__gdHold = function (hide) { window.__gdHide = !!hide; tutRender(); };
    document.body.appendChild(tutEl);
    tutSpotEl = document.createElement('div'); tutSpotEl.className = 'tut-spot'; tutSpotEl.style.display = 'none';
    tutArrowEl = document.createElement('div'); tutArrowEl.className = 'tut-arrow'; tutArrowEl.style.display = 'none';
    document.body.appendChild(tutSpotEl); document.body.appendChild(tutArrowEl);
    syncHelperVisible(); syncPoopHint();
    tutEl.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-gd-skip]')) { tutSkip(); return; }
      if (t.closest('[data-gd-gift]')) {
        tutGift(t.closest('[data-gd-gift]').getAttribute('data-gd-gift')); return;
      }
      if (t.closest('[data-gd-next]')) { tutAdvance(); return; }
      if (t.closest('[data-gd-end]')) {
        var fin = tutCurrent();
        if (fin && fin.reward && !tutReplay) { applyReward(fin.reward); banner('毕业礼 · ' + tutRewardText(fin.reward)); }
        markTutDone(); persist(); render(); renderBagPanel(); tutRender(); syncHelperVisible();
        banner(tutReplay ? '新手引导重看完了' : '新手引导完成 · 出发！');
        try { confetti(anchor().x, anchor().y + 6, 42); } catch (e2) {}
        sfxUnlock();
        return;
      }
      var go = t.closest('[data-gd-go]');
      if (go) {
        var cur = tutCurrent();
        var dest = go.getAttribute('data-gd-go');
        if (dest === 'task') taskCat = 'signin';   /* 引导里说签到，就直接落到签到页 */
        openMenu(dest);
        /* 纯介绍步骤（没有判定条件）看完这一步就算过，不用再回来点“知道了” */
        if (cur && !cur.check && !cur.last) tutAdvance();
      }
    });
    tutRender();
    window.addEventListener('resize', function () { tutPlace(); tutSpot(); });
    window.addEventListener('scroll', tutSpot, true);
    setInterval(tutTick, 900);
  }

  /* ============================================================
     面板引导（.126）：不做 14 步强制引导（会打断游玩），只在玩家首次主动打开
     某个面板时给一张可关闭的小卡片。三个出口：知道了 / 全部跳过 / 设置里重开。
     状态存本机，不进云存档——它只是 UI 引导，不是进度。
     ============================================================ */
  var LS_PANEL_TIP = 'ls_panel_tip_v2', panelTipState = { seen: {}, off: false };
  try {
    var _pt = JSON.parse(localStorage.getItem(LS_PANEL_TIP) || 'null');
    if (_pt && typeof _pt === 'object') {
      panelTipState.seen = (_pt.seen && typeof _pt.seen === 'object') ? _pt.seen : {};
      panelTipState.off = !!_pt.off;
    }
  } catch (e) { panelTipState = { seen: {}, off: false }; }
  function savePanelTip() {
    try { localStorage.setItem(LS_PANEL_TIP, JSON.stringify(panelTipState)); } catch (e) {}
  }
  var PANEL_TIPS = {
    bag:   ['背包', '道具和装备都放这儿：可设自动用药，多余装备点一下能「分解」换强化核心。'],
    equip: ['装备栏', '5 个槽位穿同一套有额外加成；点空格就能从背包挑一件换上。'],
    skin:  ['便灵', '喂养升级后设为出战：便灵帮你挂机产出，还能在战斗里协同。'],
    tech:  ['科技树', '研究要排队等一会儿，完成自动生效；左右滑动可切到其它分组。'],
    queue: ['行动队列', '研究、制作、组队都在这儿排队，点某一行能直接跳回对应面板。'],
    idle:  ['挂机收益', '离线也在产出，回来记得领；容器满了助手会停工，先冲水。'],
    task:  ['任务中心', '签到、每日、周常 / 节庆 / 看视频领奖、成就墙都在这一页，达成会亮红点。'],
    craft: ['制作', '用材料做装备和料理，配方随科技与等级逐步解锁。'],
    tower: ['探索', '自动探索会遇怪；高层有中毒 / 冰冻 / 反伤机制怪，克制药水可设自动使用。'],
    rb:    ['轮回转生', '攒够进度转生换轮回点换永久加成，但会重置当前这一轮进度。'],
    wish:  ['结伴', '抽卡拿便灵和皮肤，抽到重复的会自动折算成材料。'],
    rank:  ['排行榜', '按累计便便排位，每天刷新；想冲榜记得先升级容器。'],
    set:   ['设置', '音效、账号、云存档、重看新手引导和面板提示都在这一页。']
  };
  function hidePanelTip() {
    var old = document.querySelector('.panel-tip');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }
  function showPanelTip(id) {
    hidePanelTip();
    if (panelTipState.off || panelTipState.seen[id]) return;
    var tip = PANEL_TIPS[id];
    if (!tip) return;
    var pane = $('panel-' + id);
    if (!pane) return;
    var el = document.createElement('div');
    el.className = 'panel-tip';
    el.innerHTML = '<span class="pt-ico">' + ICONS.idea + '</span>' +
      '<div class="pt-txt"><b>' + tip[0] + ' · 小提示</b><span>' + tip[1] + '</span></div>' +
      '<button type="button" class="pt-ok" data-pt-ok="1">知道了</button>' +
      '<button type="button" class="pt-off" data-pt-off="1">全部跳过</button>';
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-pt-off]')) {
        panelTipState.off = true; savePanelTip(); hidePanelTip();
        toast('已关闭全部面板提示 · 设置里可重新打开');
      } else if (e.target.closest('[data-pt-ok]')) {
        panelTipState.seen[id] = 1; savePanelTip(); hidePanelTip();
      }
    });
    pane.insertBefore(el, pane.firstChild);
  }
  function resetPanelTip() {
    panelTipState = { seen: {}, off: false };
    savePanelTip(); hidePanelTip();
    toast('面板提示已重开 · 下次打开面板会再提示一次');
  }

  /* ===================== 联机组队：房主权威 + 轮询同步 ===================== */
  var COOP_MAX = 4;
  var COOP_FIGHT_TICK_INTERVAL = 3000;  // 3 秒 tick 间隔
  var COOP_REVIVE_SECONDS = 60;         // 复活冷却 60 秒
  var coopRoom = null;        /* 当前房间（服务端行） */
  var coopBattle = null;      /* 当前战斗状态（房主本地 = 权威，客人从云端拉） */
  var coopTimer = null, coopPollTimer = null, coopBusy = false;
  var coopTab = 'home', coopList = [], coopErr = '', coopJoinCode = '', coopLoading = false, coopOpen = false;
  var coopUid = '', coopName = '', coopGranted = {};
  var coopLastSig = '';
  var coopTickTimer = null;  // 战斗 tick 定时器
  var coopApplyCode = '', coopApplyTimer = null;   /* 我发起的入队申请（等队长批准） */

  function coopCloudOn() { return !!(window.CloudAuth && CloudAuth.isCloud && CloudAuth.isCloud()); }
  function coopLogged() { return !!cloudUser(); }
  function coopMyStats() {
    return {
      atk: playerStat('atk'), hp: playerStat('hp'), def: playerStat('def'),
      crit: playerStat('crit'), spd: playerStat('spd'),
      skin: curSkin, lv: spiritLv(curSkin), skill: spiritSkill(curSkin)
    };
  }
  function coopSelfMember(ready) {
    var st = coopMyStats();
    return {
      uid: coopUid || ('tmp:' + Math.random().toString(36).slice(2, 6)),
      name: coopName || coopMyName(), skin: st.skin, lv: st.lv,
      atk: st.atk, hp: st.hp, def: st.def, crit: st.crit, spd: st.spd,
      skill: st.skill, ready: !!ready,
      // 战斗相关字段（挂机/离线战斗用）：hp 既是面板血量也是当前血量
      maxHp: st.hp, dead: false, reviveTime: 0
    };
  }
  function coopFighting() { return !!(coopRoom && coopRoom.status === 'fight'); }
  function coopMeIn(room) {
    if (!room) return null;
    for (var i = 0; i < (room.members || []).length; i++) if (room.members[i].uid === coopUid) return room.members[i];
    return null;
  }
  function coopIsHost() { return !!(coopRoom && coopRoom.hostUid === coopUid); }
  function coopWrite(patch) {
    if (!coopRoom) return;
    try { CloudAuth.roomUpdate(coopRoom.id, patch); } catch (e) {}
  }
  /* 兜底显示名：coopName 为空时不再抛 ReferenceError（coopMyName 原本没有定义） */
  function coopMyName() {
    try { if (typeof cloudUser === 'function') { var u = cloudUser(); if (u) return String(u.nickname || u.user || '').slice(0, 12); } } catch (e) {}
    return '队友';
  }
  /* 队伍系统事件：写进队伍频道（dm:coop:<房间码>），身份由服务端固定为「系统」。
     失败只吞掉，不打断主流程；房间已解散时没有频道可写。 */
  function coopSys(text, code) {
    var c = String(code || (coopRoom && coopRoom.code) || '').toUpperCase();
    if (!c) return;
    if (!window.CloudAuth || !CloudAuth.chatSystem) return;
    try { CloudAuth.chatSystem(text, 'dm:coop:' + c); } catch (e) {}
  }
  function coopPending(room) {
    var list = (room && Array.isArray(room.pending)) ? room.pending : [];
    return list.filter(function (p) { return p && p.uid; });
  }
  function coopInPending(room) {
    return coopPending(room).some(function (p) { return p.uid === coopUid; });
  }

  function coopLoadSelf(cb) {
    if (coopUid) return cb();
    if (!coopCloudOn()) return cb();
    CloudAuth.roomSelf().then(function (w) { coopUid = w.uid; coopName = w.name; cb(); }).catch(function () { cb(); });
  }

  /* ---------- 面板渲染 ---------- */
  function renderCoop() {
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.cm-name'), function (el) {
        el.onclick = function () { openPlayerCard(el.getAttribute('data-pc'), el.getAttribute('data-nm')); };
      });
    }, 0);
    var box = $('coopBody'); if (!box) return;
    if (!coopCloudOn()) {
      box.innerHTML = '<p class="panel-note">联机组件未连接</p>';
      return;
    }
    if (!coopLogged()) {
      box.innerHTML = '<div class="coop-login">' +
        '<b>先登录再联机</b>' +
        '<button class="sm primary" id="coopToLogin">去登录</button></div>';
      var b = box.querySelector('#coopToLogin');
      if (b) b.onclick = function () { openMenu('set'); };
      return;
    }
    if (!coopUid) {
      box.innerHTML = '<p class="panel-note">正在获取联机身份…</p>';
      coopLoadSelf(function () { renderCoop(); });
      return;
    }
    if (coopRoom && (coopRoom.status === 'fight' || coopBattle)) return renderCoopBattle(box);
    if (coopRoom) return renderCoopRoom(box);
    renderCoopHome(box);
  }

  function renderCoopHome(box) {
    var html = '<div class="coop-acts"><button class="sm primary" id="coopNew">创建房间</button></div>' +
      '<div class="coop-join"><input id="coopCodeIn" maxlength="5" placeholder="输入 5 位房间码" value="' + esc(coopJoinCode) + '">' +
      '<button class="sm" id="coopCodeGo">申请加入</button></div>';
    if (coopApplyCode) html += '<p class="panel-note">已申请加入 ' + esc(coopApplyCode) + '，等队长批准…</p>';
    if (coopErr) html += '<p class="coop-err">' + esc(coopErr) + '</p>';
    html += '<div class="coop-list-title">公开房间</div><div class="coop-list">';
    if (!coopList.length) html += '<p class="panel-note">暂时没有开着的房间。</p>';
    coopList.forEach(function (r) {
      var n = (r.members || []).length;
      var applied = r.code === coopApplyCode;
      html += '<div class="coop-line"><div><b>' + esc(r.hostName) + ' 的房间</b>' +
        '<span class="set-sub">' + n + '/' + COOP_MAX + ' 人 · 探索 · ' + esc((REGIONS[r.floor] || REGIONS[0]).name) + '</span></div>' +
        (applied ? '<span class="set-sub">申请中</span>' : '<button class="sm" data-join="' + r.code + '">申请加入</button>') + '</div>';
    });
    html += '</div>';
    box.innerHTML = html;
    if (!coopLoading) {
      coopLoading = true;
      coopLoadList().then(function () { coopLoading = false; }).catch(function () { coopLoading = false; });
    }
    var nb = box.querySelector('#coopNew');
    if (nb) nb.onclick = coopCreate;
    var gb = box.querySelector('#coopCodeGo');
    if (gb) gb.onclick = function () { coopApply(coopJoinCode || (box.querySelector('#coopCodeIn') || {}).value); };
    var inp = box.querySelector('#coopCodeIn');
    if (inp) inp.oninput = function () { coopJoinCode = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); inp.value = coopJoinCode; };
    Array.prototype.forEach.call(box.querySelectorAll('[data-join]'), function (el) {
      el.onclick = function () { coopApply(el.getAttribute('data-join')); };
    });
  }

  function renderCoopRoom(box) {
    var r = coopRoom, host = coopIsHost(), mine = coopMeIn(r);
    var mem = r.members || [];
    var html = '<div class="coop-code"><span>房间码</span><b>' + esc(r.code) + '</b>' +
      '<button class="sm ghost" id="coopCopy">复制</button>' +
      '<button class="sm ghost" id="coopChatGo">队内聊天</button></div>' +
      '<div class="coop-floor"><span>探索区域</span>';
    if (host) {
      html += '<select id="coopRegionSel">';
      REGIONS.forEach(function (reg, i) {
        if (!regionUnlocked(reg)) return;
        html += '<option value="' + i + '"' + (i === r.floor ? ' selected' : '') + '>探索 · ' + esc(reg.name) + '</option>';
      });
      html += '</select>';
    } else {
      html += '<b>探索 · ' + esc((REGIONS[r.floor] || REGIONS[0]).name) + '</b>';
    }
    html += '</div><div class="coop-mem">';
    mem.forEach(function (m) {
      var on = m.uid === coopUid, isHost = m.uid === r.hostUid;
      var dead = m.dead, reviveText = dead ? ('复活倒计时 ' + Math.ceil((m.reviveTime - Date.now()) / 1000) + ' 秒') : (m.ready || isHost ? '已准备' : '等待中');
      html += '<div class="coop-mem-card' + (on ? ' on' : '') + (dead ? ' dead' : '') + '">' +
        '<span class="cm-art">' + skinPreview(skinById(m.skin)) + '</span>' +
        '<div class="cm-info"><b><button type="button" class="cm-name" data-pc="' + esc(m.uid) + '" data-nm="' + esc(m.name) + '">' + esc(m.name) + '</button>' + (isHost ? ' <i class="cm-tag">房主</i>' : '') + '</b>' +
        '<span class="set-sub">Lv.' + (m.lv || 1) + ' · 攻' + m.atk + ' · 血' + Math.max(0, Math.round(m.hp)) + '</span></div>' +
        '<div class="cm-bar">' + coopBar(m.hp / m.maxHp * 100, 'linear-gradient(90deg,#8FD08A,#2E9B55)') + '</div>' +
        '<span class="cm-ready' + (m.ready || isHost ? ' ok' : '') + '">' + reviveText + '</span></div>';
    });
    for (var i = mem.length; i < COOP_MAX; i++) {
      html += '<div class="coop-mem-card empty"><span class="cm-art">' + ICONS.wish + '</span>' +
        '<div class="cm-info"><b>空位</b><span class="set-sub">等待队友加入</span></div></div>';
    }
    html += '</div>';
    if (coopErr) html += '<p class="coop-err">' + esc(coopErr) + '</p>';
    var allReady = mem.length >= 2 && mem.every(function (m) { return m.uid === coopUid && host ? true : m.ready; });
    /* 队长视角：待审批的入队申请 */
    var pend = host ? coopPending(r) : [];
    if (pend.length) {
      html += '<div class="coop-list-title">入队申请</div><div class="coop-list">';
      pend.forEach(function (p) {
        html += '<div class="coop-line"><div><b>' + esc(p.name) + '</b>' +
          '<span class="set-sub">Lv.' + (p.lv || 1) + ' · 攻' + (p.atk || 0) + ' · 申请加入</span></div>' +
          '<button class="sm" data-ok="' + esc(p.uid) + '">批准</button>' +
          '<button class="sm ghost" data-no="' + esc(p.uid) + '">拒绝</button></div>';
      });
      html += '</div>';
    }
    html += '<div class="coop-acts">';
    if (host) {
      html += '<button class="sm primary" id="coopStart"' + (allReady ? '' : ' disabled') + '>开始战斗</button>';
      html += '<button class="sm ghost" id="coopLeave">退出队伍</button>';
      html += '<button class="sm ghost" id="coopDisband">解散队伍</button>';
    } else {
      html += '<button class="sm' + (mine && mine.ready ? ' ghost' : ' primary') + '" id="coopReady">' + (mine && mine.ready ? '取消准备' : '准备') + '</button>';
      html += '<button class="sm ghost" id="coopLeave">退出队伍</button>';
    }
    html += '</div>';
    if (!allReady) html += '<p class="panel-note">' + (mem.length < 2 ? '至少 2 人才能开打' : '等待队友准备') + '</p>';
    box.innerHTML = html;

    var cp = box.querySelector('#coopCopy');
    if (cp) cp.onclick = function () {
      try { navigator.clipboard.writeText(r.code); toast('房间码已复制'); } catch (e) { toast('房间码：' + r.code); }
    };
    var cg = box.querySelector('#coopChatGo');
    if (cg) cg.onclick = function () {
      chatTab = 'room'; chatPeer = null;
      if ($('menuOverlay')) $('menuOverlay').classList.remove('show');
      openChat(); syncChatTabs(); refreshChat(true);
      toast('队伍频道 · ' + r.code);
    };
    var fs = box.querySelector('#coopRegionSel');
    if (fs) fs.onchange = function () {
      var idx = +fs.value; coopWrite({ floor: idx }); r.floor = idx; coopBattle = null; renderCoop();
    };
    var st = box.querySelector('#coopStart');
    if (st) st.onclick = coopHostStart;
    var rd = box.querySelector('#coopReady');
    if (rd) rd.onclick = coopToggleReady;
    Array.prototype.forEach.call(box.querySelectorAll('[data-ok]'), function (el) {
      el.onclick = function () { coopApprove(el.getAttribute('data-ok')); };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-no]'), function (el) {
      el.onclick = function () { coopReject(el.getAttribute('data-no')); };
    });
    var lv = box.querySelector('#coopLeave');
    if (lv) lv.onclick = function () {
      var msg = host
        ? (mem.length > 1 ? '你是队长：退出后队长会移交给下一位队友，队伍保留。' : '队伍里只有你一个人：退出即解散。')
        : '退出后队伍继续，你需要重新申请才能回来。';
      askConfirm('退出队伍', msg, '退出', '再想想').then(function (yes) { if (yes) coopLeave(false); });
    };
    var db = box.querySelector('#coopDisband');
    if (db) db.onclick = function () {
      askConfirm('解散队伍', '解散后所有队友都会被移出队伍，房间码失效。', '解散', '取消')
        .then(function (yes) { if (yes) coopDisband(); });
    };
  }

  function coopBar(pct, color) {
    return '<div class="coop-bar"><i style="width:' + Math.max(0, Math.min(100, pct)).toFixed(1) + '%;background:' + color + '"></i></div>';
  }

  function renderCoopBattle(box) {
    var s = coopBattle || (coopRoom && coopRoom.state);
    if (!s) { box.innerHTML = '<p class="panel-note">正在同步战场…</p>'; return; }
    var ePct = s.enemy.hp / s.enemy.maxHp * 100;
    var arena = ARENAS[s.enemy.arena] || ARENAS[0];
    var html = '<div class="mb-stage coop-stage" style="--abg:' + arena.bg + '">' +
      '<div class="mb-art">' + monsterArt(s.enemy.art, s.enemy.tint) + '</div>' +
      '<div class="mb-arena">' + esc((REGIONS[s.floor] || REGIONS[0]).name) + ' · 组队探索</div></div>' +
      '<div class="coop-enemy"><div class="ce-top"><b>' + esc(s.enemy.name) + '</b>' +
      '<span class="set-sub">回合 ' + s.turn + '</span></div>' +
      coopBar(ePct, 'linear-gradient(90deg,#F0A64B,#D9542A)') +
      '<span class="set-sub">HP ' + Math.max(0, Math.round(s.enemy.hp)) + ' / ' + s.enemy.maxHp + '</span></div>' +
      '<div class="coop-players">';
    s.players.forEach(function (p) {
      html += '<div class="coop-p' + (p.alive ? '' : ' dead') + '">' +
        '<span class="cp-art">' + skinPreview(skinById(p.skin)) + '</span>' +
        '<div class="cp-main"><div class="cp-top"><b>' + esc(p.name) + '</b>' +
        '<span class="set-sub">攻 ' + p.atk + '</span></div>' +
        coopBar(p.hp / p.maxHp * 100, 'linear-gradient(90deg,#8FD08A,#2E9B55)') +
        '<span class="set-sub">HP ' + Math.max(0, Math.round(p.hp)) + ' / ' + p.maxHp + (p.alive ? '' : ' · 已倒下') + '</span></div></div>';
    });
    html += '</div><div class="cap-note coop-log">' + (s.log || []).slice(-6).map(function (x) {
      return '<div class="set-sub">' + esc(x) + '</div>';
    }).join('') + '</div>';
    if (s.ended) {
      html += '<div class="coop-result ' + s.ended + '">' + (s.ended === 'win' ? '通关！' : '全队倒下…') +
        (s.reward ? ' 每人 +' + fmt(s.reward.rr) + ' 便便' : '') + '</div>';
      html += '<div class="coop-acts"><button class="sm primary" id="coopBack">返回房间</button></div>';
    } else {
      html += '<p class="panel-note">自动战斗中</p>' +
        '<div class="coop-acts"><button class="sm ghost" id="coopLeaveFight">退出战斗</button></div>';
    }
    box.innerHTML = html;
    var bk = box.querySelector('#coopBack');
    if (bk) bk.onclick = function () {
      coopBattle = null;
      if (coopIsHost()) { coopRoom.status = 'wait'; coopRoom.state = null; coopWrite({ status: 'wait', state: null }); }
      else if (coopRoom) coopRoom.status = 'wait';
      renderCoop();
    };
    var lf = box.querySelector('#coopLeaveFight');
    if (lf) lf.onclick = function () {
      var host = coopIsHost(), mem = (coopRoom && coopRoom.members) || [];
      var msg = host
        ? (mem.length > 1 ? '你是队长：退出后本场战斗结束，队长移交给下一位队友，队伍保留。' : '队伍里只有你一个人：退出即解散。')
        : '退出后本场战斗结束，队伍保留，你需要重新申请才能回来。';
      askConfirm('退出战斗', msg, '退出', '继续打').then(function (yes) { if (yes) coopLeave(true); });
    };
  }

  /* ---------- 房间操作 ---------- */
  function coopCreate() {
    if (coopBusy) return;
    if (lv < SYSTEM_LV.coop) return toast('联机探索 Lv.' + SYSTEM_LV.coop + ' 才开放');
    coopBusy = true; coopErr = '';
    var region = 0;
    for (var ri = 0; ri < REGIONS.length; ri++) if (REGIONS[ri].id === exploreView) { region = ri; break; }
    coopLoadSelf(function () {
      CloudAuth.roomCreate('explore', region, coopSelfMember(true)).then(function (r) {
        coopBusy = false;
        if (!r.ok) { coopErr = '联机服务暂时不可用，稍后再试'; renderCoop(); return; }
        toast('房间已建好，房间码 ' + r.code);
        /* 直接进房，不必再回读一次（省掉 2 秒等待） */
        var me = coopSelfMember(true);
        coopRoom = { id: r.id, code: r.code, hostUid: me.uid, hostName: me.name, mode: 'explore',
          floor: region, status: 'wait', members: [me], pending: [], state: null, t: Date.now() };
        coopBattle = null; coopTab = 'room';
        coopSys(me.name + ' 创建了队伍');
        renderCoop(); coopPollStart(); coopTickStart();
      });
    });
  }

  /* ---------- 入队申请 / 队长审批 ---------- */
  function coopApplyPollStart() {
    coopApplyPollStop();
    coopApplyTimer = setInterval(coopApplyPoll, 2500);
  }
  function coopApplyPollStop() { if (coopApplyTimer) { clearInterval(coopApplyTimer); coopApplyTimer = null; } }
  function coopApplyPoll() {
    var code = coopApplyCode;
    if (!code || coopRoom) { coopApplyPollStop(); return; }
    CloudAuth.roomGet(code).then(function (r) {
      if (!r || coopApplyCode !== code) return;
      if (r.status === 'done') { coopApplyCode = ''; coopApplyPollStop(); toast('房间已解散，申请失效'); renderCoop(); return; }
      if (coopMeIn(r)) {            /* 队长批准了：进房 */
        coopApplyCode = ''; coopApplyPollStop();
        coopRoom = r; coopBattle = r.state || null; coopTab = 'room';
        renderCoop(); coopPollStart(); coopTickStart();
        toast('队长批准了你的申请');
        return;
      }
      if (!coopInPending(r)) {      /* 被拒绝或被清掉 */
        coopApplyCode = ''; coopApplyPollStop();
        toast('入队申请未通过');
        renderCoop();
      }
    }).catch(function () {});
  }

  function coopApply(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code || code.length < 4) { coopErr = '房间码不对'; renderCoop(); return; }
    if (coopBusy) return;
    coopBusy = true; coopErr = '';
    coopLoadSelf(function () {
      CloudAuth.roomGet(code).then(function (r) {
        if (!r) { coopBusy = false; coopErr = '没找到房间，或联机服务暂时不可用'; renderCoop(); return; }
        if (r.mode === 'tower') { coopBusy = false; coopErr = '挑战塔只能单人挑战，不能组队'; renderCoop(); return; }
        if (r.status !== 'wait') { coopBusy = false; coopErr = '这间房已经开打了'; renderCoop(); return; }
        if (coopMeIn(r)) {          /* 已经在队里：直接进房 */
          coopBusy = false;
          coopRoom = r; coopBattle = r.state || null; coopTab = 'room';
          renderCoop(); coopPollStart(); coopTickStart();
          return;
        }
        if ((r.members || []).length >= COOP_MAX) { coopBusy = false; coopErr = '房间满了'; renderCoop(); return; }
        if (coopInPending(r)) { coopBusy = false; coopErr = '已经申请过了，等队长批准'; renderCoop(); return; }
        var pend = coopPending(r).slice();
        var me = coopSelfMember(false);
        me.at = Date.now();
        pend.push(me);
        CloudAuth.roomUpdate(r.id, { pending: pend }).then(function (ok) {
          coopBusy = false;
          if (!ok) { coopErr = '申请没发出去，稍后再试'; renderCoop(); return; }
          coopApplyCode = r.code;
          coopSys(me.name + ' 申请加入队伍', r.code);
          toast('申请已发出，等队长批准');
          coopApplyPollStart();
          renderCoop();
        });
      });
    });
  }

  function coopApprove(uid) {
    if (!coopRoom || !coopIsHost()) return;
    var r = coopRoom;
    var pend = coopPending(r);
    var p = pend.filter(function (x) { return x.uid === uid; })[0];
    if (!p) return;
    var mem = (r.members || []).slice();
    if (mem.length >= COOP_MAX) { toast('房间满了'); return; }
    if (mem.some(function (m) { return m.uid === uid; })) return;
    mem.push({
      uid: p.uid, name: p.name, skin: p.skin, lv: p.lv, atk: p.atk, hp: p.hp, def: p.def,
      crit: p.crit, spd: p.spd, skill: p.skill, ready: false,
      maxHp: p.maxHp || p.hp, dead: false, reviveTime: 0
    });
    var rest = pend.filter(function (x) { return x.uid !== uid; });
    CloudAuth.roomUpdate(r.id, { members: mem, pending: rest }).then(function (ok) {
      if (!ok) { toast('批准没生效，稍后再试'); return; }
      r.members = mem; r.pending = rest;
      coopSys('队长批准了 ' + p.name + ' 的加入申请');
      renderCoop();
    });
  }

  function coopReject(uid) {
    if (!coopRoom || !coopIsHost()) return;
    var r = coopRoom;
    var pend = coopPending(r);
    var p = pend.filter(function (x) { return x.uid === uid; })[0];
    if (!p) return;
    var rest = pend.filter(function (x) { return x.uid !== uid; });
    CloudAuth.roomUpdate(r.id, { pending: rest }).then(function (ok) {
      if (!ok) { toast('操作没生效，稍后再试'); return; }
      r.pending = rest;
      coopSys('队长拒绝了 ' + p.name + ' 的加入申请');
      renderCoop();
    });
  }

  function coopToggleReady() {
    var mine = coopMeIn(coopRoom); if (!mine) return;
    mine.ready = !mine.ready;
    coopWrite({ members: coopRoom.members });
    renderCoop();
  }

  /* 只退出自己：普通成员走了队伍继续；队长走了移交给下一位；只剩自己则解散 */
  function coopLeave(inFight) {
    if (!coopRoom) return;
    var r = coopRoom, host = coopIsHost();
    var me = coopMeIn(r);
    var myName = (me && me.name) || coopName || coopMyName();
    var mem = (r.members || []).filter(function (m) { return m.uid !== coopUid; });
    var pend = coopPending(r).filter(function (p) { return p.uid !== coopUid; });
    coopPollStop(); coopTickStop(); coopTimerStop(); coopBattle = null; coopRoom = null; coopTab = 'home';
    if (chatTab === 'room') { chatTab = 'world'; syncChatTabs(); if ($('chatPage') && $('chatPage').classList.contains('show')) refreshChat(); }
    if (!mem.length) {
      try { CloudAuth.roomUpdate(r.id, { status: 'done', members: [], pending: [], state: null, fightState: null }); } catch (e) {}
      coopSys(myName + ' 离开了队伍，队伍已解散', r.code);
      toast(inFight ? '已退出战斗，队伍已解散' : '已退出组队，队伍已解散');
    } else if (host) {
      var next = mem[0];
      var patch = { members: mem, pending: pend, host_uid: next.uid, host_name: next.name };
      if (inFight || r.status === 'fight') { patch.status = 'wait'; patch.state = null; patch.fightState = null; }
      try { CloudAuth.roomUpdate(r.id, patch); } catch (e) {}
      coopSys(myName + ' 离开了队伍，队长已移交给 ' + next.name, r.code);
      toast('已退出组队，队长已移交给 ' + next.name);
    } else {
      try { CloudAuth.roomUpdate(r.id, { members: mem, pending: pend }); } catch (e) {}
      coopSys(myName + ' 离开了队伍', r.code);
      toast(inFight ? '已退出战斗' : '已退出组队');
    }
    renderCoop(); coopLoadList();
  }

  /* 仅队长：解散整支队伍 */
  function coopDisband() {
    if (!coopRoom) return;
    if (!coopIsHost()) { toast('只有队长能解散队伍'); return; }
    var r = coopRoom;
    var me = coopMeIn(r);
    var myName = (me && me.name) || coopName || coopMyName();
    coopPollStop(); coopTickStop(); coopTimerStop(); coopBattle = null; coopRoom = null; coopTab = 'home';
    if (chatTab === 'room') { chatTab = 'world'; syncChatTabs(); if ($('chatPage') && $('chatPage').classList.contains('show')) refreshChat(); }
    try { CloudAuth.roomUpdate(r.id, { status: 'done', members: [], pending: [], state: null, fightState: null }); } catch (e) {}
    coopSys('队长 ' + myName + ' 解散了队伍', r.code);
    toast('队伍已解散');
    renderCoop(); coopLoadList();
  }

  function coopPollStart() {
    coopPollStop();
    coopPollTimer = setInterval(coopPoll, 1200);
  }
  function coopPollStop() { if (coopPollTimer) { clearInterval(coopPollTimer); coopPollTimer = null; } }
  function coopTimerStop() { if (coopTimer) { clearInterval(coopTimer); coopTimer = null; } }
  function coopTickStart() {
    coopTickStop();
    coopTickTimer = setInterval(coopTick, COOP_FIGHT_TICK_INTERVAL);
  }
  function coopTickStop() {
    if (coopTickTimer) { clearInterval(coopTickTimer); coopTickTimer = null; }
  }
  function coopTick() {
    if (!coopFighting()) return;
    var now = Date.now();
    // 只允许在 lastTick + 3000ms 后 tick
    if (now - numOf(coopRoom.lastTick) < COOP_FIGHT_TICK_INTERVAL) return;

    coopRoom.lastTick = now;

    // 更新成员 HP（模拟战斗）
    (coopRoom.members || []).forEach(function (mem) {
      if (mem.dead) return;
      // 每次战斗 tick 扣少量 HP（模拟敌人攻击）
      mem.hp = Math.max(0, numOf(mem.hp) - 2);
      if (mem.hp <= 0) {
        mem.dead = true;
        mem.reviveTime = now + COOP_REVIVE_SECONDS * 1000;
      }
    });

    // 检查是否全灭（车轮战：所有队员都死掉才退出探索队列，队伍保持不解散）
    var allDead = (coopRoom.members || []).length > 0 && coopRoom.members.every(function (mem) { return mem.dead; });
    if (allDead) {
      coopRoom.fightState = 'lose';
      coopRoom.status = 'wait';   /* 退出探索队列，回到房间等待，队伍不解散 */
      coopRoom.startAt = coopRoom.startAt || now;
      coopRoom.reward = { rr: 10, items: [] };  // 失败奖励：少量便便，无物品
      coopBattle = null;
      coopWrite({
        status: 'wait', state: null, fightState: 'lose',
        startAt: coopRoom.startAt, reward: coopRoom.reward, members: coopRoom.members
      });
      var tickLoseEv = eventPush('coop', '组队探索失败', '队伍全灭，退出探索队列（队伍保留）',
        { code: coopRoom.code, startAt: coopRoom.startAt }, 'coop-lose:' + (coopRoom.startAt || 0) + ':tick');
      offlineReportAdd('coop', eventRecordEntry(tickLoseEv));
      /* 只有房主写战斗结果，避免多端重复刷系统消息 */
      if (coopIsHost()) coopSys('组队探索失败：队伍全灭，退出探索队列（队伍保留）');
      coopReward(coopRoom);
      coopTickStop();  // 停止 tick，队伍保持不解散
      toast('队伍全灭，退出探索队列（队伍保留，可重试）');
      renderCoop();
      return;
    }

    // 更新房间状态
    coopRoom.turn = numOf(coopRoom.turn) + 1;
      coopWrite({
      lastTick: now,
      members: coopRoom.members,
      turn: coopRoom.turn
    });

    renderCoop(); renderLive();
  }
  function coopCheckRevive() {
    if (!coopRoom) return;
    var now = Date.now(), changed = false;
    (coopRoom.members || []).forEach(function (mem) {
      if (mem.dead && mem.reviveTime > 0 && now >= mem.reviveTime) {
        mem.dead = false;
        mem.hp = numOf(mem.maxHp) || 100;  // 复活后满血
        mem.reviveTime = 0;
        changed = true;
        toast('玩家 ' + mem.name + ' 复活');
      }
    });
    if (!changed) return;
    coopWrite({ members: coopRoom.members });
    renderCoop();
  }

  function coopLoadList() {
    if (!coopCloudOn() || !coopLogged()) return [];
    return CloudAuth.roomOpen().then(function (list) {
      /* 旧的「组队爬塔」房间不再展示；挑战塔现在只能单人挑战 */
      coopList = (list || []).filter(function (r) { return r.mode !== 'tower'; });
      /* 房主重新上线：同步云端房间状态（挂机/离线战斗续跑） */
      if (!coopRoom && coopUid) {
        var mine = coopList.filter(function (r) { return r.hostUid === coopUid && r.status !== 'done'; })[0];
        if (mine) {
          coopRoom = mine; coopBattle = mine.state || null; coopTab = 'room';
          coopPollStart();
          if (mine.status === 'fight') coopTickStart();
          toast('已同步房间状态：' + (mine.status === 'fight' ? '战斗中' : '等待中'));
        }
      }
      if (coopTab === 'home' && !coopRoom) renderCoop();
      return coopList;
    });
  }

  /* 房主重新上线：同步云端房间状态（挂机/离线战斗续跑） */
  function coopReconnect() {
    if (!coopRoom || !coopIsHost()) return;
    var code = coopRoom.code;
    CloudAuth.roomGet(code).then(function (r) {
      if (!r) return toast('房间已解散');
      coopRoom = r;
      coopTab = 'room';
      if (r.status === 'fight') coopTickStart();
      renderCoop();
      toast('已同步房间状态：' + (r.status === 'fight' ? '战斗中' : '等待中'));
    });
  }

  function coopPoll() {
    if (!coopRoom) return;
    CloudAuth.roomGet(coopRoom.code).then(function (r) {
      if (!r) { coopPollStop(); coopRoom = null; coopBattle = null; coopTickStop(); toast('房间已解散'); renderCoop(); return; }
      var prev = coopRoom.status;
      var prevHost = coopRoom.hostUid;
      coopRoom = r;
      if (r.state && (r.status === 'fight' || r.status === 'done')) {
        /* 房主本地就是权威，别被云端上一次写入的旧快照回退 */
        if (!(coopIsHost() && r.status === 'fight')) coopBattle = r.state;
        if (r.state.ended === 'win' && !coopIsHost()) coopReward(r.state);
      }
      if (r.status === 'wait' && prev !== 'wait') coopBattle = null;
      /* 队长被移交给别人：提示一下，免得按钮突然变样 */
      if (prevHost && r.hostUid !== prevHost && prevHost === coopUid) toast('队长已移交给 ' + (r.hostName || '队友'));
      if (coopMeIn(r) === null && !coopIsHost()) {
        coopPollStop(); coopRoom = null; coopBattle = null; coopTickStop();
        if (r.status === 'done') toast('队伍已解散');
        renderCoop(); return;
      }
      var sig = r.status + '|' + (r.state && r.state.turn || '') + '|' +
        (r.members || []).map(function (m) { return m.uid + m.ready + (m.dead ? 'D' : '') + Math.round(numOf(m.hp)); }).join(',') +
        '|' + r.floor + '|' + r.hostUid + '|' +
        coopPending(r).map(function (p) { return p.uid; }).join(',');
      if (sig !== coopLastSig) { coopLastSig = sig; renderCoop(); renderLive(); }
    });
  }

  /* ---------- 房主开战与自动结算 ---------- */
  function coopHostStart() {
    if (!coopRoom || !coopIsHost()) return;
    var mem = coopRoom.members || [];
    if (mem.length < 2) return toast('至少 2 人才能开打');
    var notReady = mem.filter(function (m) { return m.uid !== coopUid && !m.ready; });
    if (notReady.length) return toast(notReady[0].name + ' 还没准备');
    var reg = REGIONS[coopRoom.floor] || REGIONS[0];
    var pool = (reg.monsters || [0]).map(function (mi) { return TOWER_FLOORS[mi]; }).filter(Boolean);
    var fl = pool[Math.floor(Math.random() * pool.length)] || TOWER_FLOORS[0];
    var n = mem.length;
    /* 开战前把成员血量重置为满血、清除死亡与复活计时 */
    mem.forEach(function (m) {
      m.maxHp = numOf(m.maxHp) || numOf(m.hp) || 100;
      m.hp = m.maxHp; m.dead = false; m.reviveTime = 0;
    });
    coopBattle = {
      floor: coopRoom.floor, startAt: Date.now(), turn: 0, ended: null, fightState: 'continue',
      enemy: {
        name: '探索 · ' + fl.name, art: fl.art, tint: fl.tint, arena: reg.arena, boss: false,
        maxHp: Math.round(fl.hp * (1.2 + 0.35 * n)), hp: Math.round(fl.hp * (1.2 + 0.35 * n)),
        atk: Math.round(fl.atk * (1 + 0.15 * (n - 1))), def: fl.def
      },
      players: mem.map(function (m) { return { uid: m.uid, name: m.name, skin: m.skin, atk: m.atk, def: m.def, crit: m.crit, spd: m.spd, skill: m.skill, hp: m.hp, maxHp: m.maxHp, alive: true }; }),
      log: ['组队探索 · ' + fl.name],
      reward: { rr: Math.round(fl.rr * (0.9 + 0.25 * n)), items: fl.reward.items.slice() }
    };
    coopRoom.status = 'fight';
    coopRoom.fightState = 'continue';
    coopRoom.turn = 0;
    coopRoom.lastTick = Date.now();
    coopWrite({ status: 'fight', state: coopBattle, members: mem, lastTick: coopRoom.lastTick, turn: 0, fightState: 'continue' });
    coopSys('队长开始了组队探索：' + (REGIONS[coopRoom.floor] || REGIONS[0]).name);
    renderCoop();
    coopTimerStop();
    coopTickStart();  // 启动挂机/离线战斗 tick
  }

  function coopHostTick() {
    var s = coopBattle; if (!s || s.ended) { coopTimerStop(); return; }
    s.turn++;
    var alive = s.players.filter(function (p) { return p.alive; });
    if (!alive.length) return coopEnd('lose');
    var act = alive[(s.turn - 1) % alive.length];
    var sk = act.skill || {};
    var crit = Math.random() * 100 < (act.crit || 0);
    var dmg = Math.max(1, (act.atk || 1) - s.enemy.def + Math.floor(Math.random() * 4));
    if (sk.t === 'burst') dmg = Math.round(dmg * (sk.v || 1.5));
    if (sk.t === 'crit' && Math.random() < (sk.v || 0.2)) crit = true;
    if (crit) dmg *= 2;
    s.enemy.hp -= dmg;
    s.log.push((crit ? '暴击 · ' : '') + act.name + ' 打出 ' + dmg + (sk.n ? '（' + sk.n + '）' : ''));
    if (sk.t === 'leech') {
      var heal = Math.round(dmg * (sk.v || 0.2));
      act.hp = Math.min(act.maxHp, act.hp + heal);
    }
    if (s.enemy.hp <= 0) return coopEnd('win');
    /* 怪物随机打一个还站着的人 */
    var tgt = alive[Math.floor(Math.random() * alive.length)];
    var eAtk = s.enemy.atk;
    if (sk.t === 'atkdn') eAtk = Math.max(1, Math.round(eAtk * (1 - (sk.v || 0.2))));
    var ed = Math.max(1, eAtk - (tgt.def || 0) + Math.floor(Math.random() * 3));
    tgt.hp -= ed;
    s.log.push(s.enemy.name + ' 打 ' + tgt.name + ' ' + ed + ' 点');
    if (tgt.hp <= 0) { tgt.hp = 0; tgt.alive = false; s.log.push(tgt.name + ' 倒下了'); }
    if (!s.players.some(function (p) { return p.alive; })) return coopEnd('lose');
    if (s.log.length > 30) s.log = s.log.slice(-20);
    coopWrite({ state: s });
    renderCoop();
  }

  function coopEnd(kind) {
    var s = coopBattle; if (!s) return;
    coopTimerStop();
    s.ended = kind;
    if (kind === 'win') {
      var fl = towerFloorAt(s.floor);
      var items = (fl.reward.items || []).map(function (x) { return { id: x.id, n: Math.max(1, Math.round(x.n * 0.7)) }; });
      s.reward = { rr: Math.round(fl.rr * 0.7), items: items };
      s.log.push('通关！每人 +' + fmt(s.reward.rr) + ' 便便');
    } else {
      s.log.push('队伍全灭…');
      var loseEv = eventPush('coop', '组队探索失败', '队伍全灭，本次组队探索结束',
        { code: coopRoom && coopRoom.code, startAt: s.startAt }, 'coop-lose:' + s.startAt);
      offlineReportAdd('coop', eventRecordEntry(loseEv));
      persist();
    }
    coopWrite({ status: 'done', state: s });
    if (kind === 'win') coopReward(s);
    renderCoop();
  }

  function coopReward(s) {
    if (!s || !s.reward || !coopRoom) return;
    var key = coopRoom.code + ':' + (s.startAt || 0);
    if (coopGranted[key]) return;
    coopGranted[key] = true;
    addRaw(s.reward.rr);
    (s.reward.items || []).forEach(function (x) {
      if (x.id === 'poop') addRaw(x.n); else addItem(x.id, x.n);
    });
    var names = (s.reward.items || []).map(function (x) { var d = bagItemDef(x.id); return x.n + '×' + (d ? d.name : x.id); });
    var rDetail = '组队奖励：+' + fmt(s.reward.rr) + ' 便便' + (names.length ? '、' + names.join('、') : '');
    var rEv = eventPush('coop', '组队探索奖励', rDetail, { code: coopRoom.code, startAt: s.startAt, rr: s.reward.rr }, 'coop:' + key);
    offlineReportAdd('coop', eventRecordEntry(rEv));
    persist(); renderBagPanel();
    toast('组队奖励：+' + fmt(s.reward.rr) + ' 便便' + (names.length ? '、' + names.join('、') : ''));
  }

  var PANELS = [
    { id: 'bag',    icon: ICONS.bag, label: '背包', title: '背包',     render: renderBagPanel },
    { id: 'equip',  icon: ICONS.equip, label: '装备', title: '装备栏',   render: renderEquipPanel },
    { id: 'skin',   icon: ICONS.skin, label: '便灵', title: '便灵面板',     render: renderSkins },
    { id: 'tech',   icon: ICONS.tech, label: '科技', title: '科技树',   render: renderTechPanel },
    { id: 'queue',  icon: ICONS.clock, label: '队列', title: '行动队列', render: renderQueuePanel },
    { id: 'idle',   icon: ICONS.robot, label: '收益', title: '挂机收益总览', render: renderIdlePanel },
    { id: 'task',   icon: ICONS.task, label: '任务', title: '任务中心', render: renderTaskPanel },
    { id: 'craft',  icon: ICONS.craft, label: '制作', title: '制作',     render: renderCraftPanel },
    { id: 'tower',  icon: ICONS.map,  label: '探索', title: '探索地图',    render: renderTowerPanel },
    { id: 'rb',     icon: ICONS.rb,   label: '转生', title: '轮回转生',    render: renderRebirthPanel, need: rbUnlocked },
    { id: 'wish',   icon: ICONS.wish, label: '结伴', title: '结伴',     render: renderWishPanel },
    { id: 'rank',   icon: ICONS.rank, label: '排行', title: '排行榜',   render: renderRank, need: function () { return lv >= RANK_UNLOCK_LV; } },
    { id: 'friend', icon: ICONS.friend, label: '好友', title: '好友',   render: renderFriends },
    { id: 'set',    icon: ICONS.set, label: '设置', title: '设置',     render: renderDiag },
    { id: 'dev',    icon: ICONS.dev, label: '调试', title: '调试台', render: renderDev, need: function () { return isAdmin(); } }
  ];

  /* ============ 调试台（仅管理猿） ============ */
  function devGive(n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    if (!n) return toast('请输入要发放的数量');
    bag += n; best = Math.max(best, bag); rawPoop = clampInt(rawPoop + n, 0, RES_MAX); lv = levelFrom(bag);
    resEarned = clampInt(resEarned + n, 0, RES_MAX);
    persist(); render(); renderSkins(); renderBagPanel(); renderRebirthPanel(); renderStatPanel();
    toast('已发放 ' + fmt(n) + ' 便便');
  }
  /* 调试项按用途分组，只留当前版本真的接得上的功能 */
  var DEV_BLOCKS = [
    { name: '资源', acts: [
      ['add1000', '💩 +1000'], ['add10000', '💩 +1万'],
      ['addBrilliant', '✨ 璀璨 +50'], ['mats', '🧪 材料各 +999'],
      ['fill', '🚽 容器装满'], ['flush', '🚽 立即冲水']
    ] },
    { name: '成长', acts: [
      ['maxLevel', '👑 角色 Lv.90'], ['allEquip', '🎒 装备全 Lv.90'],
      ['allSpirit', '🐾 便灵全 Lv.90 满共鸣'], ['techAll', '🧬 科技全开'],
      ['techNone', '🧬 清空科技'], ['spiritReset', '🐾 便灵等级归 1']
    ] },
    { name: '进度', acts: [
      ['tower3', '🗼 挑战塔 +3 层'], ['towerAll', '🗼 挑战塔全通'],
      ['exploreClear', '🗺 清探索进度'], ['bossClear', '👹 重置所有 Boss'],
      ['dailyClear', '📋 任务今日全领'], ['resignin', '📅 签到归零']
    ] },
    { name: '转生', acts: [
      ['rbPts', '◈ 轮回点 +50'], ['rbForce', '🔄 直接转生一次'],
      ['rbNewbie', '🔄 造一个可转生存档'], ['rbReset', '◈ 清空轮回']
    ] },
    { name: '云端 / 存档', acts: [
      ['push', '☁ 推送云档'], ['pull', '☁ 拉取云档'],
      ['clearCloud', '☁ 删除云档'], ['export', '📋 复制存档'],
      ['checkVer', '⬆ 检查更新'], ['reload', '♻ 重载页面']
    ] },
    { name: '测试', acts: [
      ['offline', '⏱ 模拟离线 30 分'], ['combo', '🔥 连击三档'],
      ['mood1', '😊 表情一档'], ['mood2', '😤 表情二档'],
      ['mood3', '🔥 表情三档'], ['fbTest', '📮 造一条反馈']
    ] }
  ];
  function renderDev() {
    var b = $('devBody');
    if (!b) return;
    if (!isAdmin()) { b.innerHTML = '<p class="panel-note">这个面板只对「管理猿」账号开放。</p>'; return; }
    var techOn = TECH_NODES.filter(function (t) { return tech[t.id]; }).length;
    var saveLen = 0;
    try { saveLen = (localStorage.getItem(SAVE_KEY) || '').length; } catch (e) {}
    var blocks = DEV_BLOCKS.map(function (g) {
      return '<div class="rb-gh"><b>' + g.name + '</b></div>' +
        '<div class="dev-grid">' + g.acts.map(function (it) {
          return '<button class="ghost sm" data-act="' + it[0] + '">' + it[1] + '</button>';
        }).join('') + '</div>';
    }).join('');
    b.innerHTML =
      '<p class="panel-note">管理猿专用 · 版本 ' + LS_VER + ' · 存档 ' + (saveLen / 1024).toFixed(1) + ' KB · 转生 ' + RB.n + ' 次</p>' +
      '<div class="panel-stat-grid">' +
        '<div class="panel-stat"><label>便便 / 等级</label><b>' + fmt(bag) + ' / Lv.' + lv + '</b></div>' +
        '<div class="panel-stat"><label>容器</label><b>' + fmt(toilet) + ' / ' + fmt(vesselCap()) + '</b></div>' +
        '<div class="panel-stat"><label>科技 / 自动</label><b>' + techOn + ' / ' + (autoOn ? '开' : '关') + ' · ' + (autoIntervalMs / 1000) + 's</b></div>' +
        '<div class="panel-stat"><label>轮回点</label><b>' + fmt(RB.pts) + ' / 累计 ' + fmt(RB.total) + '</b></div>' +
      '</div>' +
      statBreakHtml() +
      blocks +
      '<div class="set-row" style="margin-top:12px"><span>发放便便</span><span><input class="dev-in" id="devNum" value="500"><button class="ghost sm" data-act="addN" style="margin-left:6px">加</button></span></div>' +
      '<div class="set-row"><span>自动间隔（毫秒）</span><span><input class="dev-in" id="devInt" value="' + autoIntervalMs + '"><button class="ghost sm" data-act="setInt" style="margin-left:6px">应用</button></span></div>' +
      '<p class="panel-note">「造一个可转生存档」= 把塔前 ' + RB_NEED_FLOORS + ' 层直接标记通关，方便测转生流程。</p>';
    Array.prototype.forEach.call(b.querySelectorAll('[data-act]'), function (btn) {
      btn.onclick = function () { devAct(btn.getAttribute('data-act')); };
    });
  }
  function devAct(act) {
    if (!isAdmin()) return;
    switch (act) {
      case 'add1000': devGive(1000); break;
      case 'add10000': devGive(10000); break;
      case 'addN': devGive(Number($('devNum').value)); break;
      case 'fill':
        toiletReset(); addToilet(vesselCap(), curSkin);
        persist(); render(); renderBagPanel(); renderDev(); toast('容器已装满'); break;
      case 'flush':
        try { $('flush').click(); } catch (e) {} break;
      case 'techAll':
        TECH_NODES.forEach(function (t) { tech[t.id] = true; });
        persist(); render(); renderSkins(); renderTechPanel(); renderBagPanel(); renderDev(); toast('科技已全部解锁'); break;
      case 'techNone':
        tech = {}; persist(); render(); renderSkins(); renderTechPanel(); renderBagPanel(); renderDev(); toast('科技已清空'); break;
      case 'offline':
        autoOn = true;
        if ($('autoToggle')) $('autoToggle').innerHTML = ICONS.robot + ' 自动：开';
        try { LS_AUTO_DEBUG.offlineCard(1800000); } catch (e) { toast('离线模拟接口不可用'); }
        persist(); render(); renderDev(); break;
      case 'combo':
        comboBuffLv = 18; comboBuffUntil = Date.now() + 6000; updateComboBuffHud();
        toast('三档连击已触发（6 秒）'); break;
      case 'mood1': case 'mood2': case 'mood3':
        var n = Number(act.slice(-1)); setMood(n);
        setTimeout(function () { setMood(moodLv()); }, 4000);
        toast('表情第 ' + n + ' 档预览 4 秒'); break;
      case 'push':
        if (!localStorage.getItem(SAVE_KEY)) { toast('本机没有存档'); break; }
        cloudPush(true).then(function (ok) { toast(ok ? '云档已推送' : '推送失败'); });
        break;
      case 'pull':
        CloudAuth.savePull().then(function (d) {
          if (!d) return toast('云端没有这份存档');
          applyRemoteSave(d);
          toast('云档已拉到本机并自愈');
        });
        break;
      case 'clearCloud':
        CloudAuth.saveClear().then(function (ok) { toast(ok ? '云端档已删除' : '删除失败'); });
        break;
      case 'fbTest':
        if (!CloudAuth.fbSend) { toast('反馈接口未就绪'); break; }
        CloudAuth.fbSend('bug', '调试台测试反馈 ' + new Date().toLocaleString(), '').then(function (r) {
          toast(r && r.ok ? '已造一条测试反馈' : '失败：' + ((r && r.msg) || ''));
        });
        break;
      case 'export':
        var pack = {};
        ['ls_save_v1', 'ls_best', 'ls_combo_best', 'ls_skin', 'ls_save_owner', 'ls_me'].forEach(function (k) {
          try { var v = localStorage.getItem(k); if (v) pack[k] = v; } catch (e) {}
        });
        var txt = JSON.stringify(pack);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { toast('存档已复制（' + txt.length + ' 字符）'); })
            .catch(function () { toast('复制失败，长度 ' + txt.length); });
        } else { toast('当前环境不支持复制，长度 ' + txt.length); }
        break;
      case 'checkVer': checkUpdate(false); break;
      case 'setInt':
        var ms = Number($('devInt').value);
        if (!ms || ms < 1000) { toast('至少 1000 毫秒'); break; }
        autoIntervalMs = ms; persist(); render(); renderDev(); toast('自动间隔已设为 ' + ms + 'ms'); break;
      case 'addBrilliant':
        brilliant = clampInt(brilliant + 50, 0, RES_MAX);
        persist(); renderDev(); renderGachaBox(); renderStatPanel(); toast('获得 50 璀璨便便'); break;
      case 'mats':
        BAG_ITEMS.forEach(function (d) { if (d.id !== 'poop' && d.id !== 'brilliant') addItem(d.id, 999); });
        persist(); renderBagPanel(); renderGachaBox(); renderDev(); toast('材料已各补 999'); break;
      case 'maxLevel':
        devGive(need(PLAYER_MAX_LV));
        lv = PLAYER_MAX_LV;
        persist(); render(); renderSkins(); renderBagPanel(); renderDev(); toast('角色已设为 Lv.' + PLAYER_MAX_LV);
        break;
      case 'allEquip':
        bag = Math.max(bag, need(PLAYER_MAX_LV)); best = Math.max(best, bag); lv = PLAYER_MAX_LV;
        EQUIP_ITEMS.forEach(function (it) { addItem(it.id, 1); equipLv[it.id] = EQUIP_MAX_LV; });
        persist(); renderSkins(); renderBagPanel(); renderEquipPanel(); renderDev();
        toast('全部 ' + EQUIP_ITEMS.length + ' 件装备已入库 · Lv.' + EQUIP_MAX_LV);
        break;
      case 'allSpirit':
        bag = Math.max(bag, need(PLAYER_MAX_LV)); best = Math.max(best, bag); lv = PLAYER_MAX_LV;
        skinGranted = {};
        SKINS.forEach(function (s) { skinGranted[s.id] = true; spiritLvMap[s.id] = SPIRIT_MAX; constelMap[s.id] = CONSTEL_MAX; });
        persist(); render(); renderSkins(); renderEquipPanel(); renderBagPanel(); renderGachaBox(); renderDev();
        toast('全图鉴 · 便灵 Lv.' + SPIRIT_MAX + ' / 满共鸣');
        break;
      case 'spiritReset':
        spiritLvMap = {}; constelMap = {};
        persist(); renderSkins(); renderEquipPanel(); renderStatPanel(); renderDev(); toast('便灵等级与共鸣已归零'); break;
      case 'tower3':
        for (var ti = 0; ti < TOWER_CLIMB.length; ti++) {
          if (!towerCleared[ti]) { towerCleared[ti] = true; towerBest = Math.max(towerBest, ti + 1); break; }
        }
        for (var tj = 0; tj < 3; tj++) {
          for (var tk = 0; tk < TOWER_CLIMB.length; tk++) {
            if (!towerCleared[tk]) { towerCleared[tk] = true; towerBest = Math.max(towerBest, tk + 1); break; }
          }
        }
        persist(); renderTowerPanel(); renderRebirthPanel(); renderDev();
        toast('挑战塔已推进到 ' + towerClearedCount() + ' 层'); break;
      case 'towerAll':
        towerCleared = {};
        TOWER_CLIMB.forEach(function (f, i) { towerCleared[i] = true; });
        towerBest = TOWER_CLIMB.length;
        persist(); renderTowerPanel(); renderRebirthPanel(); renderDev(); toast('挑战塔全通'); break;
      case 'exploreClear':
        exploreData.progress = {}; exploreData.kills = {}; exploreData.boss = {};
        exploreData.gather = {}; exploreData.region = '';
        persist(); renderTowerPanel(); toast('探索进度已清除'); break;
      case 'bossClear':
        for (var bk in exploreData.boss) delete exploreData.boss[bk];
        persist(); renderTowerPanel(); toast('Boss 状态已重置'); break;
      case 'dailyClear':
        QUEST_DEFS.forEach(function (t) { questClaimed[t.id] = true; });
        daily.claimed = {};
        ['craft', 'fullFlush', 'combo', 'autoFlush', 'flavor', 'variety', 'sell'].forEach(function (k) { daily.claimed[k] = true; });
        daily.bonusClaimed = true;
        persist(); renderTaskPanel(); updateRailTaskCount(); renderDev(); toast('今日任务标记为已领'); break;
      case 'resignin':
        signin = { last: '', days: 0 };
        persist(); renderTaskPanel(); renderDev(); toast('签到已归零（可重新领 7 天）'); break;
      case 'rbPts':
        RB.pts = clampInt(RB.pts + 50, 0, 1000000000);
        RB.total = clampInt(RB.total + 50, 0, 1000000000);
        persist(); renderRebirthPanel(); renderDev(); toast('轮回点 +50'); break;
      case 'rbNewbie':
        towerCleared = {};
        for (var ri = 0; ri < RB_NEED_FLOORS && ri < TOWER_CLIMB.length; ri++) towerCleared[ri] = true;
        towerBest = Math.max(towerBest, RB_NEED_FLOORS);
        bag = Math.max(bag, need(30)); best = Math.max(best, bag); lv = levelFrom(bag);
        persist(); renderTowerPanel(); renderRebirthPanel(); renderDev();
        toast('已造好转生存档（塔 ' + RB_NEED_FLOORS + ' 层 · Lv.' + lv + '）'); break;
      case 'rbForce':
        if (!rbReady()) {
          for (var fi2 = 0; fi2 < RB_NEED_FLOORS && fi2 < TOWER_CLIMB.length; fi2++) towerCleared[fi2] = true;
        }
        doRebirth(); renderRebirthPanel(); renderDev(); break;
      case 'rbReset':
        RB = { n: 0, pts: 0, total: 0, lv: {}, last: null, at: 0 };
        persist(); renderRebirthPanel(); renderStatPanel(); renderEquipPanel(); renderDev(); toast('轮回进度已清空'); break;
      case 'reload': location.reload(); break;
    }
  }

  /* ===== 设置页子标签（账号/音效/游戏/版本）+ 自定义头像 ===== */
  var AVA_EMOJI = ['🙂','😎','🤠','😴','🤖','👻','🐼','🐶','🐱','🦊','🐸','🐵','🐷','🐔','🦄','🐙','🦖','🍏','🌶','🍩','🍕','👽','🧟','💩','👑','🚀'];
  var AVA_BGS = ['#F7C948','#F2789F','#7EC8E3','#8FD694','#B79CED','#FF8C69','#9EBDFF','#C0B283','#FFF8EC'];
  var AVA_KEY = 'ls_avatar';
  var setTabCur = 'account';
  function avatarGet() { try { var a = JSON.parse(localStorage.getItem(AVA_KEY) || 'null'); return (a && a.e) ? a : null; } catch (e) { return null; } }
  function avatarSet(a) { try { if (a) localStorage.setItem(AVA_KEY, JSON.stringify(a)); else localStorage.removeItem(AVA_KEY); } catch (e) {} }
  function updateAvatarChip() {
    var el = $('meAva');
    var a = avatarGet();
    if (el) {
      if (a) { el.hidden = false; el.textContent = a.e; el.style.background = a.b || '#F3E7CF'; }
      else el.hidden = true;
    }
    var big = $('meAvaBig');
    if (big) {
      big.textContent = a ? a.e : '';
      big.classList.toggle('is-poop', !a);
      big.style.background = a ? (a.b || '#F3E7CF') : '';
    }
  }
  function syncSoundUI() {
    var mb = $('setMute'), vs = $('setVol');
    if (mb) mb.textContent = muted ? '已关闭' : '已开启';
    if (vs && document.activeElement !== vs) vs.value = sfxVol;
  }
  (function () {
    var tg = $('avaToggle'), pn = $('avaPanel');
    if (!tg || !pn) return;
    tg.onclick = function () {
      var open = pn.hidden;
      pn.hidden = !open;
      tg.textContent = open ? '收起头像设置' : '换头像 / 底色';
      if (open) { buildAvatarGrids(); }
    };
  })();
  function buildAvatarGrids() {
    var ge = $('avaEmoji'), gb = $('avaBg'), cur = avatarGet();
    if (ge && !ge._built) {
      ge._built = 1;
      ge.innerHTML = '<button type="button" data-ava="">默认</button>' +
        AVA_EMOJI.map(function (e) { return '<button type="button" data-ava="' + e + '">' + e + '</button>'; }).join('');
      Array.prototype.forEach.call(ge.children, function (b) {
        b.onclick = function () {
          var e = b.getAttribute('data-ava');
          if (!e) avatarSet(null);
          else avatarSet({ e: e, b: (avatarGet() && avatarGet().b) || AVA_BGS[0] });
          buildAvatarGrids(); updateAvatarChip();
        };
      });
    }
    if (gb && !gb._built) {
      gb._built = 1;
      gb.innerHTML = AVA_BGS.map(function (c) {
        return '<button type="button" data-bg="' + c + '" style="background:' + c + '"></button>';
      }).join('');
      Array.prototype.forEach.call(gb.children, function (b) {
        b.onclick = function () {
          var a = avatarGet();
          if (!a) return toast('先在上面选一个头像表情');
          a.b = b.getAttribute('data-bg');
          avatarSet(a); buildAvatarGrids(); updateAvatarChip();
        };
      });
    }
    if (ge) Array.prototype.forEach.call(ge.children, function (b) {
      b.classList.toggle('on', cur ? b.getAttribute('data-ava') === cur.e : b.getAttribute('data-ava') === '');
    });
    if (gb) Array.prototype.forEach.call(gb.children, function (b) {
      b.classList.toggle('on', !!cur && b.getAttribute('data-bg') === cur.b);
    });
  }
  function setTab(name) {
    setTabCur = name;
    var tabs = $('setTabs');
    if (tabs) Array.prototype.forEach.call(tabs.children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-stab') === name);
    });
    ['account', 'sound', 'game', 'stat', 'ver'].forEach(function (id) {
      var el = $('setPane-' + id);
      if (el) el.hidden = id !== name;
    });
    if (name === 'sound') syncSoundUI();
    if (name === 'stat') renderStatPanel();
    if (name === 'account') { buildAvatarGrids(); updateAvatarChip(); }
    try { localStorage.setItem('ls_settab', name); } catch (e) {}
  }
  function settingsSync() {
    var tabs = $('setTabs');
    if (tabs && !tabs._bound) {
      tabs._bound = 1;
      Array.prototype.forEach.call(tabs.children, function (b) {
        b.onclick = function () { setTab(b.getAttribute('data-stab')); };
      });
    }
    var mb = $('setMute');
    if (mb && !mb._bound) { mb._bound = 1; mb.onclick = function () { soundBtn.click(); }; }
    var vs = $('setVol');
    if (vs && !vs._bound) {
      vs._bound = 1;
      vs.oninput = function () {
        sfxVol = Math.max(0, Math.min(100, parseInt(vs.value, 10) || 0));
        try { localStorage.setItem('ls_vol', String(sfxVol)); } catch (e) {}
        if (master) master.gain.value = sfxVol / 100;
      };
      vs.onchange = function () { if (!muted) { audioReady(); sfxTap(1); } };
    }
    var tr = $('sfxTry');
    if (tr && !tr._bound) {
      tr._bound = 1;
      tr.onclick = function () { if (!muted) { audioReady(); sfxTap(1); } else toast('先打开音效再试听'); };
    }
    var bb = $('meAvaBig');
    if (bb) {
      var m = (window.CloudAuth && CloudAuth.me) ? CloudAuth.me() : null;
      $('meName').textContent = (m ? (m.nickname || m.user) : '未登录') + (m && isAdmin() ? ' · 管理员' : '');
      $('meSub').textContent = m ? '存档已同步' + (cloudOn ? '云端' : '') : '未登录 · 进度只存在本机';
    }
    updateAvatarChip();
    syncSoundUI();
  }
  /* 左上角用户区（绿点+昵称）点击直达账号设置 */
  (function () {
    var chip = $('userinfo');
    if (chip && !chip._bound) {
      chip._bound = 1;
      chip.onclick = function () { openMenu('set'); setTab('account'); };
    }
  })();
  function renderDiag() {
    settingsSync();
    try { setTab(localStorage.getItem('ls_settab') || 'account'); } catch (e) { setTab('account'); }
    var d = $('diagNote');
    if (!d) return;
    var inFrame = window.parent !== window;
    var st = (window.CloudAuth && CloudAuth.storageOk) ? CloudAuth.storageOk() : false;
    var m = (window.CloudAuth && CloudAuth.me) ? CloudAuth.me() : null;
    d.textContent = '版本 ' + LS_VER + ' · ' + (inFrame ? '壳内打开' : '直接打开') +
      ' · 存储' + (st ? '正常' : '受限') + ' · 账号 ' + (m ? m.user : '未登录');
    if (!d._tutBtn) {
      var rb = document.createElement('button');
      rb.type = 'button'; rb.className = 'sm ghost tut-replay';
      rb.textContent = '重看新手引导';
      rb.onclick = function () {
        startTutReplay(); persist();
        $('menuClose').click(); tutRender();
        toast('重看新手引导 · 只走一遍流程，不重复发奖');
      };
      var rst = $('reset');
      (rst ? rst.parentNode.parentNode : d.parentNode).insertBefore(rb, rst ? rst.parentNode.nextSibling : d.nextSibling);
      d._tutBtn = rb;
    }
    if (!d._ptBtn && d._tutBtn) {
      var pb = document.createElement('button');
      pb.type = 'button'; pb.className = 'sm ghost tut-replay';
      pb.textContent = '重看面板提示';
      pb.onclick = function () { resetPanelTip(); };
      d._tutBtn.parentNode.insertBefore(pb, d._tutBtn.nextSibling);
      d._ptBtn = pb;
    }
    var cr = $('cloudRestore');
    if (cr && !cr._bound) {
      cr._bound = true;
      cr.onclick = function () {
        var who = window.CloudAuth && CloudAuth.me ? CloudAuth.me() : null;
        if (!who || !who.user) return toast('先登录再恢复');
        cr.textContent = '读取中…';
        CloudAuth.savePull().then(function (data) {
          cr.innerHTML = ICONS.cloud + ' 从云端恢复';
          if (!data) return toast('云端没有这个账号的存档');
          applyRemoteSave(data, '已用云端存档覆盖本机（已自愈）');
        });
      };
    }
    /* .115 第 1 条：Force Save + 云档刷新 + 同步状态可见 */
    var fs = $('forceSave');
    if (fs && !fs._bound) {
      fs._bound = true;
      fs.onclick = function () {
        if (!cloudUser()) return toast('先登录再同步');
        if (identityBroken) { retryIdentity(cloudUser()); return; }
        syncBusy = true; renderSyncState();
        Promise.resolve(cloudSaveNow(true)).then(function (ok) {
          syncBusy = false; renderSyncState();
          toast(ok ? '已立即同步到云端' : '同步失败，进度仍在本机');
        });
      };
    }
    var crf = $('cloudRefresh');
    if (crf && !crf._bound) {
      crf._bound = true;
      crf.onclick = function () {
        var u = cloudUser();
        if (!u) return toast('先登录再刷新');
        syncBusy = true; renderSyncState();
        Promise.resolve(doCloudPull(u, false)).then(function () {
          syncBusy = false; renderSyncState();
          toast('已刷新云端存档');
        });
      };
    }
    /* .120 存档码导出 / 导入：玩家自主备份，导入先备份当前档、二次确认后覆盖 */
    var se = $('saveExport');
    if (se && !se._bound) {
      se._bound = true;
      se.onclick = function () {
        var code = exportSaveCode();
        var done = function (ok) {
          toast(ok ? '存档码已复制 · 存到备忘录，换设备时粘贴恢复' : '存档码已生成，请手动全选复制');
          /* 复制失败时把码显示在弹框里，不让玩家对着按钮干瞪眼 */
          if (!ok && typeof window.prompt === 'function') window.prompt('请复制下面这串存档码：', code);
        };
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
          navigator.clipboard.writeText(code).then(function () { done(true); }, function () { done(false); });
        } else done(false);
      };
    }
    var sio = $('saveImportOpen');
    if (sio && !sio._bound) {
      sio._bound = true;
      sio.onclick = function () {
        var box = $('saveImportBox');
        if (!box) return;
        box.hidden = !box.hidden;
        if (!box.hidden) { $('saveImportText').value = ''; $('saveImportText').focus(); }
      };
    }
    /* .120 撤销上次导入：回到导入前的备份，且不自动推云 */
    var sr = $('saveRollback');
    if (sr && !sr._bound) {
      sr._bound = true;
      sr.onclick = function () {
        var txt;
        try { txt = localStorage.getItem(SAVE_BACKUP_KEY); } catch (e) {}
        if (!txt) return toast('没有可撤销的备份');
        var bak;
        try { bak = JSON.parse(txt); } catch (e) { return toast('备份已损坏，无法撤销'); }
        askConfirm('撤销导入', '将恢复到<b>导入之前</b>的进度（' + fmt(numOf(bak.bag)) + ' 坨）。<br>导入进来的这份会被丢弃，确认继续？').then(function (yes) {
          if (!yes) return;
          if (applyRemoteSave(bak, '已撤销导入 · 恢复到导入前进度')) {
            try { localStorage.removeItem(SAVE_BACKUP_KEY); } catch (e) {}
            sr.hidden = true;
          }
        });
      };
      try { sr.hidden = !localStorage.getItem(SAVE_BACKUP_KEY); } catch (e) { sr.hidden = true; }
    }
    var sic = $('saveImportCancel');
    if (sic && !sic._bound) {
      sic._bound = true;
      sic.onclick = function () { var b = $('saveImportBox'); if (b) b.hidden = true; };
    }
    var sd = $('saveImportDo');
    if (sd && !sd._bound) {
      sd._bound = true;
      sd.onclick = function () {
        var ta = $('saveImportText');
        var res = importSaveCode(ta ? ta.value : '');
        if (!res.ok) return toast(res.msg);
        var msg = '存档码累计 <b>' + fmt(res.bag) + '</b> 坨 · rev ' + res.rev + '<br>' +
          '当前进度 <b>' + fmt(bag) + '</b> 坨 · rev ' + saveRev + '<br><br>' +
          '当前进度会自动备份，导入后仍可找回。确认覆盖？';
        askConfirm('导入存档码', msg).then(function (yes) {
          if (!yes) return toast('已取消，当前进度没有改动');
          try { localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(buildSaveObj())); }
          catch (e) { return toast('备份失败，已取消导入'); }
          var ok = applyRemoteSave(res.save, '存档码导入成功 · 当前进度已备份');
          if (ok) {
            $('saveImportBox').hidden = true; ta.value = '';
            if ($('saveRollback')) $('saveRollback').hidden = false;
          }
          else toast('导入失败，当前进度未改动');
        });
      };
    }
    renderSyncState();
  }
  function isAdmin() {
    var m = window.CloudAuth && CloudAuth.me ? CloudAuth.me() : null;
    return !!(m && m.user && String(m.user).toLowerCase() === '管理猿');
  }
  function techSystemVisible() { return true; }   /* 科技树开局常驻，节点本身按前置/消耗解锁 */
  function craftSystemVisible() { return RECIPES.some(function (r) { return techUnlocked(r.tech); }); }
  function spiritSystemVisible() { return !!(sysSeen.spirit || (skinGranted && Object.keys(skinGranted).length)); }
  function panelUnlockLv(id) {
    if (id === 'equip') return SYSTEM_LV.equip;
    if (id === 'craft') return SYSTEM_LV.craft;
    if (id === 'skin') return SYSTEM_LV.spirit;
    if (id === 'wish') return SYSTEM_LV.wish;
    if (id === 'rank') return RANK_UNLOCK_LV;
    return 0;
  }
  function panelAllowed(p) {
    /* 渐进解锁：先只给核心入口，等级到了再逐块出现 */
    if (p.id === 'equip' && lv < SYSTEM_LV.equip) return false;
    if (p.id === 'craft' && lv < SYSTEM_LV.craft) return false;
    if (p.id === 'skin' && lv < SYSTEM_LV.spirit) return false;
    if (p.id === 'wish' && lv < SYSTEM_LV.wish) return false;
    if (p.id === 'rank' && lv < RANK_UNLOCK_LV) return false;
    if (p.id === 'tech' && !techSystemVisible()) return false;
    if (!p.need) return true;
    if (typeof p.need === 'function') return !!p.need();
    return techUnlocked(p.need);
  }
  /* 登录 / 退出 / 换账号后重排左侧导航（管理猿才会多出“调试台”） */
  function refreshRail() {
    if (typeof buildTabs === 'function') buildTabs();
    if (typeof buildRail !== 'function' || !$('menuRail')) return;
    buildRail();
    if ($('menuOverlay') && $('menuOverlay').classList.contains('show')) openMenu(curPanel);
  }
  var curPanel = 'bag';
  var menuHistoryActive = false;
  function panelById(id) {
    for (var i = 0; i < PANELS.length; i++) if (PANELS[i].id === id) return PANELS[i];
    return PANELS[0];
  }
  function openMenu(id) {
    var p = panelById(id || curPanel);
    if (!panelAllowed(p)) {
      var needLv = panelUnlockLv(p.id);
      if (needLv) toast(p.title + ' · Lv.' + needLv + ' 开放');
      p = panelById('bag');
    }

    var prevPanel = curPanel;
    curPanel = p.id;
    /* .117 任务中心智能落地：从别的面板点进来时，直接落到有达成未领奖励的周常 / 成就页，
       避免玩家只看到默认「新手任务」而错过藏在深处的小红点。
       新手引导期间不插手（引导要求落到签到页）；refreshRail 重开同一面板也不覆盖玩家手动切换。 */
    if (p.id === 'task' && prevPanel !== 'task' && (tutDone || tutReplay)) {
      var focus = taskReadyFocus();
      if (focus) {
        taskCat = focus.id;
        setTimeout(function () { toast(focus.name + ' · ' + focus.n + ' 个奖励可领'); }, 380);
      }
    }
    paintTabs();
    if (p.id === 'equip') { equipSlot = null; equipPopSlot = null; quickPickSlot = null; }
    $('menuTitle').textContent = p.title;
    if ($('menuIco')) $('menuIco').innerHTML = p.icon;
    Array.prototype.forEach.call($('menuRail').children, function (b) {
      var on = b.getAttribute('data-panel') === p.id;
      b.classList.toggle('on', on);
      if (on) {
        setTimeout(function () {
          var rail = $('menuRail');
          if (!rail) return;
          var left = b.offsetLeft, right = left + b.offsetWidth;
          if (right > rail.scrollLeft + rail.clientWidth + 12 || left < rail.scrollLeft) {
            rail.scrollLeft = Math.max(0, left - 64);
          }
          rail.classList.toggle('scrolled', rail.scrollLeft > 2);
          updateRailEdge();
        }, 0);
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.panel-pane'), function (el) {
      el.classList.toggle('on', el.id === 'panel-' + p.id);
    });
    $('panelScroll').scrollTop = 0;
    if (p.id === 'tower' && towerBattle && towerPendingResume) {
      towerPendingResume = false;
      towerTickStart();
      toast('上次的战斗已恢复，继续打');
    }
    p.render();
    renderQueueDock();
    if (p.id === 'set') syncFeedbackAdmin();
    $('menuOverlay').classList.add('show');
    if (!menuHistoryActive) {
      try { history.pushState({ lsMenu: 1 }, '', location.href); menuHistoryActive = true; } catch (e) {}
    }
    /* 面板打开时收起新手引导条，免得压住内容 */
    if (window.__gdHold) window.__gdHold(true);
    updBattleMini();
    if (tutDone && !tutReplay) showPanelTip(p.id);
  }
  /* 队列行跳转：开面板前先把面板定位到该任务的具体对象。
     kind+focus 决定落点：探索→具体地图详情、研究/制作→对应分组、战斗→战斗视图。
     只改视图状态，不改任何真实进度；未知 focus 安全退化为面板默认视图。 */
  /* 卡片 → 队列：从科技/制作卡片点击，直接打开队列面板看进行中的进度条 */
  function cardGotoQueue() {
    openMenu('queue');
    try { renderQueuePanel(true); } catch (e) {}
  }
  function queueGoto(target, kind, focus) {
    if (target === 'tower') {
      if (kind === 'explore' || kind === 'exploreq') {
        var r = focus ? regionById(focus) : null;
        if (r) {
          towerViewOpen = false; battlePeek = false;
          regionTab = 'over'; regionViewId = focus; forgeOpen = false;
        }
      } else if (kind === 'battle') {
        battlePeek = false;
      } else if (kind === 'coop' || focus === 'coop') {
        /* 组队行：展开挑战塔里的联机探索区，并滚到可见 */
        coopOpen = true;
        towerViewOpen = false; battlePeek = false;
      }
    } else if (target === 'tech' && focus) {
      var t = techById(focus);
      if (t) techActive = t.group;
    } else if (target === 'craft' && focus) {
      var cr = recipeById(focus);
      if (cr) craftTab = craftCat(cr);
    }
    openMenu(target || curPanel);
    /* 研究跳转：openMenu 触发的 renderTechPanel 会保留旧滚动位置，这里把目标分组滚入视野 */
    if (target === 'tech' && focus) {
      var tmap = $('techBody') ? $('techBody').querySelector('.tech-map') : null;
      var tact = tmap ? tmap.querySelector('.tm-node.active') : null;
      if (tmap && tact) tmap.scrollLeft = Math.max(0, tact.offsetLeft - 8);
    }
    if ((kind === 'coop' || focus === 'coop') && $('coopBody')) {
      try { $('coopBody').scrollIntoView({ block:'nearest' }); } catch (e) {}
    }
  }
  function updateRailEdge() {
    var rail = $('menuRail'), edge = $('railEdge'), edgeL = $('railEdgeL');
    if (!rail) return;
    var more = rail.scrollWidth - rail.clientWidth - rail.scrollLeft > 12;
    if (edge) edge.classList.toggle('show', more);
    if (edgeL) edgeL.classList.toggle('show', rail.scrollLeft > 12);
  }
  function queueNavIcon() {
    return '<span class="ic q-ic"><i class="q-ring"></i>' + ICONS.clock + '</span>';
  }
  function buildRail() {
    var readyN = taskReadyCount();
    $('menuRail').innerHTML = PANELS.filter(panelAllowed).map(function (p) {
      var q = p.id === 'queue';
      var isTask = p.id === 'task';
      var focus = isTask ? taskReadyFocus() : null;
      return '<button type="button" data-panel="' + p.id + '" aria-label="' + p.label + '"' +
        (isTask && taskReadyTitle() ? ' title="' + p.label + taskReadyTitle() + '"' : '') + '>' +
        (q ? queueNavIcon() : '<span class="ic">' + p.icon + '</span>') + p.label +
        (q ? '<b class="q-badge" hidden></b>' : '') +
        (isTask && readyN ? '<i class="rail-count">' + (readyN > 9 ? '9+' : readyN) + '</i>' : '') +
        (focus ? '<i class="rail-src ' + focus.cls + '">' + focus.short + '</i>' : '') +
        '</button>';
    }).join('');
    Array.prototype.forEach.call($('menuRail').children, function (b) {
      b.onclick = function () { openMenu(b.getAttribute('data-panel')); };
      b.classList.toggle('on', b.getAttribute('data-panel') === curPanel);
    });
    var mr = $('menuRail');
    if (mr && !mr._lsScrollBound) {
      mr._lsScrollBound = true;
      mr.addEventListener('scroll', function () {
        mr.classList.toggle('scrolled', mr.scrollLeft > 2);
        updateRailEdge();
      }, { passive: true });
      window.addEventListener('resize', updateRailEdge);
    }
    updateRailEdge();
  }
  if ($('menuBtn')) $('menuBtn').onclick = function () { openMenu(); };
  if ($('battleMini')) $('battleMini').onclick = function () { openMenu('tower'); };

  /* 底部主导航只放高频入口；其余系统统一收进「更多」，避免高等级一排小字 */
  var TAB_IDS = ['bag', 'tech', 'queue', 'tower', 'task'];
  function tabbarIds() {
    var out = TAB_IDS.slice();
    if (!tutDone) out.push('equip');   /* 新手引导需要从底部直接点装备 */
    return out;
  }
  /* 侧边栏只放最常用的六个入口，其余收进「更多」 */
  var RAIL_IDS = ['bag', 'equip', 'skin', 'tech', 'queue', 'task', 'craft', 'tower', 'wish', 'rank'];
  var TAB_INTRO = {};
  /* 任务入口红点：有签到可领，或任意新手/主线任务达标 */
  function taskReadyCount() {
    var n = (typeof signinReady === 'function' && signinReady()) ? 1 : 0;
    for (var i = 0; i < QUEST_DEFS.length; i++) {
      if (questReady(QUEST_DEFS[i])) n++;
    }
    n += achReadyCount() + weeklyReadyCount() + festReadyCount();
    return n;
  }
  function taskDotOn() { return taskReadyCount() > 0; }
  /* .117 可见性：总数角标之外，把「藏在任务中心深处」的可领来源单独拎出来。
     按过期紧迫性排序：周常（周）> 节庆（月）> 成就（永久）。签到与看视频是每日福利、
     天天都有，算进来会让角标永久常亮，反而淹没真正「达成未领」的来源。 */
  function taskReadySources() {
    var out = [];
    var w = weeklyReadyCount();  if (w) out.push({ id:'weekly', name:'周常活动', short:'周', cls:'k-weekly', n:w });
    var f = festReadyCount();    if (f) out.push({ id:'fest',   name:'节庆活动', short:'庆', cls:'k-fest',   n:f });
    var a = achReadyCount();     if (a) out.push({ id:'ach',    name:'成就墙',   short:'成', cls:'k-ach',    n:a });
    return out;
  }
  function taskReadyFocus() { var s = taskReadySources(); return s.length ? s[0] : null; }
  function taskReadyTitle() {
    var s = taskReadySources();
    return s.length ? ' · ' + s.map(function (x) { return x.name + ' ' + x.n + ' 个可领'; }).join(' / ') : '';
  }
  function railSourceBadge(btn) {
    if (!btn) return;
    var el = btn.querySelector('.rail-src');
    var f = taskReadyFocus();
    if (!f) { if (el) el.parentNode.removeChild(el); return; }
    if (!el) {
      el = document.createElement('i');
      el.className = 'rail-src';
      btn.appendChild(el);
    }
    el.className = 'rail-src ' + f.cls;
    el.textContent = f.short;
  }
  function updateRailTaskCount() {
    var btn = document.querySelector('#menuRail [data-panel="task"]');
    if (!btn) return;
    var n = taskReadyCount();
    var badge = btn.querySelector('.rail-count');
    if (!n) { if (badge) badge.parentNode.removeChild(badge); railSourceBadge(btn); return; }
    if (!badge) {
      badge = document.createElement('i');
      badge.className = 'rail-count';
      btn.appendChild(badge);
    }
    badge.textContent = n > 9 ? '9+' : String(n);
    railSourceBadge(btn);
  }
  function buildTabs() {
    var el = $('tabbar');
    if (!el) return;
    var html = '';
    var bare = false;   /* 图标 + 两字标签，新手不用先点一次才知道是什么 */
    var list = PANELS.filter(function (p) { return panelAllowed(p) && tabbarIds().indexOf(p.id) >= 0; });
    var dot = taskDotOn();
    list.forEach(function (p) {
      var q = p.id === 'queue';
      html += '<button type="button" data-tab="' + p.id + '" aria-label="' + p.label + '" title="' + p.label +
        '">' + (q ? queueNavIcon() : '<span class="ic">' + p.icon + '</span>') +
        (bare ? '' : '<span class="lb">' + p.label + '</span>') +
        (q ? '<b class="q-badge" hidden></b>' : '') +
        (p.id === 'task' && dot ? '<i class="tb-dot"></i>' : '') +
        '</button>';
    });
    html += '<button type="button" data-tab="more" aria-label="更多" title="更多"><span class="ic">' + ICONS.menu +
      '</span>' + (bare ? '' : '<span class="lb">更多</span>') + '</button>';
    el.innerHTML = html;
    Array.prototype.forEach.call(el.children, function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-tab');
        var p = panelById(id);
        if (bare && p && !TAB_INTRO[id]) { TAB_INTRO[id] = 1; toast(p.label); }
        if (id === 'more') {
          openMenu(curPanel);
          if (!TAB_INTRO.more) { TAB_INTRO.more = 1; toast('顶部一栏可以切换全部面板'); }
          return;
        }
        openMenu(id);
      };
    });
  }
  function paintTabs() {
    var el = $('tabbar');
    if (!el) return;
    Array.prototype.forEach.call(el.children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === curPanel);
    });
  }

  /* ===================== 版本 / 更新检查 ===================== */
  var LS_VER = '2026.12.9.126';
  /* 版本检查的静态兜底与「更新到新版」跳转：站点由 GitHub Pages 同源发布，不再依赖 CloudBase */
  var CLOUD_HOST = 'https://kegaiisyou.github.io/la-shi';
  var latestVer = '', latestMain = '';
  function showVer() {
    var note = $('verNote');
    if (note) note.textContent = '当前版本 ' + LS_VER;
  }
  showVer();
  function checkUpdate(silent) {
    var note = $('verNote');
    if (note) note.textContent = '当前版本 ' + LS_VER + ' · 检查中…';
    var done = false;
    var timer = setTimeout(function () {
      if (done) return; done = true;
      if (note) note.textContent = '当前版本 ' + LS_VER + '（云端响应超时，可稍后再试）';
    }, 6000);
    /* 先问数据库（不被 CDN 缓存），拿不到再退回静态 version.json */
    function verCmp(a, b) {
      var A = String(a || '').split('.'), B = String(b || '').split('.');
      var n = Math.max(A.length, B.length);
      for (var i = 0; i < n; i++) {
        var x = parseInt(A[i] || '0', 10) || 0, y = parseInt(B[i] || '0', 10) || 0;
        if (x !== y) return x > y ? 1 : -1;
      }
      return 0;
    }
    function applyVer(v) {
      if (!v || !v.v) return;
      /* 数据库可能还是旧值：只接受比当前候选更新的版本，避免旧 ls_meta 覆盖静态 version.json */
      if (latestVer && verCmp(v.v, latestVer) <= 0) return;
      latestVer = v.v; latestMain = v.main || '';
      var newer = verCmp(v.v, LS_VER) > 0;
      if (note) note.textContent = '当前版本 ' + LS_VER + ' · 云端 ' + v.v + (newer ? '（有新版本）' : '（已是最新）');
      if (newer) {
        var btn = $('verBtn');
        if (btn) btn.innerHTML = ICONS.upd + ' 更新到 ' + v.v;
        if (!silent) toast('有新版本 ' + v.v + '，去设置里点更新');
      }
    }
    function finish() { done = true; clearTimeout(timer); }
    var pending = 2;
    function settled() { pending--; if (pending <= 0) finish(); }
    function fromJson() {
      fetch(CLOUD_HOST + '/version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (v) { applyVer(v); settled(); })
        .catch(function () {
          settled();
          if (note && !latestVer) note.textContent = '当前版本 ' + LS_VER + '（无法连接云端）';
        });
    }
    function fromDb() {
      if (!(window.CloudAuth && CloudAuth.metaGet)) { settled(); return; }
      CloudAuth.metaGet('version').then(function (v) {
        if (v && v.v) applyVer(v);
        settled();
      }).catch(function () { settled(); });
    }
    fromJson();
    fromDb();
  }
  $('verBtn').addEventListener('click', function () {
    if (latestMain && latestVer && latestVer !== LS_VER) {
      location.href = CLOUD_HOST + latestMain + '?t=' + Date.now();
    } else {
      checkUpdate(false);
      toast('已是最新版本');
    }
  });
  setTimeout(function () { checkUpdate(true); }, 4000);
  var lastVerCheckAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    var t = Date.now();
    if (t - lastVerCheckAt < 60000) return;
    lastVerCheckAt = t;
    checkUpdate(true);
  });
  /* 从后台/后退恢复时浏览器可能直接复用内存里的旧页面（连 reload 都不走），
     这时强制重载一次，比“每次打开都强刷”温和得多 */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { try { location.reload(); } catch (err) {} }
  });

  /* 兜底：只在开局阶段出现致命错误时提示一次。绝不自动刷新，
     否则任何一张 404 的广告图都会把玩家的页面刷掉 */
  (function () {
    var deadline = Date.now() + 8000, shown = false;
    function showErr() {
      if (shown || Date.now() > deadline) return;
      shown = true;
      try {
        var t = document.getElementById('toast');
        if (t) { t.textContent = '加载出错了，点一下屏幕重开'; t.classList.add('show'); }
        document.addEventListener('click', function () { location.reload(); });
      } catch (e) {}
    }
    window.addEventListener('error', function (ev) {
      /* 单个资源挂了不算致命：脚本、图片、以及隐藏的同步桥 iframe（国内经常连不上） */
      if (ev && ev.target && ev.target.tagName &&
          (ev.target.tagName === 'SCRIPT' || ev.target.tagName === 'IFRAME' ||
           ev.target.tagName === 'IMG' || ev.target.tagName === 'LINK')) return;
      if (!ev || !ev.message) return;
      showErr();
    }, true);
  })();

  /* ===================== 云存档（防丢档 + 账号隔离） ===================== */
  var cloudSaveTimer = 0, curSyncUser = '', accWatchTimer = 0;
  var SAVE_OWNER_KEY = 'ls_save_owner';     /* 本地这份档属于哪个账号 */
  /* 启动时上一次登录的账号：用来区分“同一账号恢复”和“真换号”，避免把旧号进度错绑到新号 */
  var bootMeUser = (function () {
    try { var m = JSON.parse(localStorage.getItem('ls_me') || 'null'); return (m && m.user) ? m.user : ''; } catch (e) { return ''; }
  })();

  function cloudUser() {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    return (m && m.user) ? m.user : '';
  }
  function ownerGet() { try { return localStorage.getItem(SAVE_OWNER_KEY) || ''; } catch (e) { return ''; } }
  function ownerSet(u) { try { localStorage.setItem(SAVE_OWNER_KEY, u || ''); } catch (e) {} }
  /* 一份存档「有多全」的综合分：只看科技数量会漏掉材料、容器、修订号 */
  function saveScoreOf(o) {
    if (!o) return -1;
    return numOf(o.bag) + numOf(o.rawPoop) + numOf(o.toilet) * 4 +
      numOf(o.vesselLevel) * 8 + numOf(o.rev) * 2 +
      (o.tech ? Object.keys(o.tech).length * 20 : 0) +
      (o.items ? Object.keys(o.items).length * 4 : 0) +
      numOf(o.towerBest) * 6;
  }
  /* 空档判定不能看 rev / updatedAt：云端空档也会涨 rev。只看玩家真正拥有的东西。 */
  function saveHasProgress(o) {
    if (!o || typeof o !== 'object') return false;
    if (numOf(o.bag) > 0 || numOf(o.rawPoop) > 0 || numOf(o.toilet) > 0 || numOf(o.towerBest) > 0) return true;
    if (o.tech && Object.keys(o.tech).length) return true;
    if (o.items && Object.keys(o.items).some(function (k) { return numOf(o.items[k]) > 0; })) return true;
    if (o.acquired && Object.keys(o.acquired).length > 1) return true;
    if (o.equipped && Object.keys(o.equipped).length) return true;
    if (o.sg && numOf(o.sg.days) > 0) return true;
    return false;
  }
  function localRawSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; }
  }
  /* 存档时间：本地用 updatedAt，云端再用 _at（服务器写入时间）兜底，避免只认客户端时钟 */
  var SAVE_TIME_TOLERANCE = 2000;
  function saveTimeOf(o) { return Math.max(numOf(o && o.updatedAt), numOf(o && o._at)); }
  /* .115 第 4 条：优先用单调递增的 rev 判新旧（与 savePush 的 CAS 同一套序列），
     墙钟只作兜底。设备时钟漂移/休眠丢时钟会让"较新时间"指向错误的档。 */
  function chooseNewerSave(local, remote) {
    var lr = numOf(local && local.rev), rr = numOf(remote && remote.rev);
    if (lr > 0 || rr > 0) {
      if (lr > rr) return 'local';
      if (rr > lr) return 'remote';
      return 'close';
    }
    var lt = saveTimeOf(local), rt = saveTimeOf(remote);
    if (lt >= rt + SAVE_TIME_TOLERANCE) return 'local';
    if (rt >= lt + SAVE_TIME_TOLERANCE) return 'remote';
    return 'close';
  }
  /* .115 第 2 条：覆盖前把两份档的实际内容摆出来，别让玩家盲选 */
  function saveBrief(o, label) {
    if (!o) return '<b>' + label + '</b>：无存档';
    var t = saveTimeOf(o), ago = t ? Math.max(0, Math.round((Date.now() - t) / 1000)) : 0;
    return '<b>' + label + '</b>：累计 ' + fmt(numOf(o.bag)) + ' · 容器 ' + fmt(numOf(o.toilet)) +
      ' · 科技 ' + fmt(o.tech ? Object.keys(o.tech).length : 0) +
      ' · 塔 ' + fmt(numOf(o.towerBest)) + ' · rev ' + fmt(numOf(o.rev)) +
      (ago ? ' · ' + (ago < 60 ? ago + ' 秒前' : (ago < 3600 ? Math.round(ago / 60) + ' 分钟前' : Math.round(ago / 3600) + ' 小时前')) : '');
  }
  function localTechCount() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    return (o && o.tech) ? Object.keys(o.tech).length : 0;
  }
  /* 立刻把本地档推到云端（不等节流） */
  /* 多端同账号：直接覆盖会互相吃掉进度，所以推送前先拉云端做一次“只增不减”的合并 */
  var lastMergeAt = 0, mergingSave = false;
  function numOf(v) { return typeof v === 'number' && isFinite(v) ? v : (Number(v) || 0); }
  function mergeMap(a, b) {
    a = a || {}; b = b || {};
    var out = {}, k;
    for (k in b) out[k] = b[k];
    for (k in a) {
      if (!(k in out)) { out[k] = a[k]; continue; }
      var x = a[k], y = out[k];
      if (typeof x === 'number' || typeof y === 'number') out[k] = Math.max(numOf(x), numOf(y));
      else out[k] = x || y;
    }
    return out;
  }
  function mergeSave(local, remote) {
    local = local || {};
    if (!remote || typeof remote !== 'object') return local;
    /* 配置类字段跟最新主档（rev → updatedAt → bag），不跟材料余额走 */
    function authoritative(a, b) {
      var ra = numOf(a.rev), rb = numOf(b.rev);
      if (ra !== rb) return ra > rb ? a : b;
      var ta = numOf(a.updatedAt), tb = numOf(b.updatedAt);
      if (ta !== tb) return ta > tb ? a : b;
      return numOf(a.bag) >= numOf(b.bag) ? a : b;
    }
    function objNum(o, k) { var v = o && typeof o[k] === 'number' ? o[k] : 0; return isFinite(v) && v > 0 ? v : 0; }
    var w = authoritative(local, remote);
    var out = { v: 4 };
    out.bag = Math.max(numOf(local.bag), numOf(remote.bag));
    out.rev = Math.max(numOf(local.rev), numOf(remote.rev));
    out.updatedAt = Date.now();
    out.toilet = Math.max(numOf(local.toilet), numOf(remote.toilet));
    out.tb = (local && Array.isArray(local.tb) && local.tb.length) ? local.tb : ((remote && Array.isArray(remote.tb)) ? remote.tb : []);
    out.vesselLevel = Math.max(numOf(local.vesselLevel), numOf(remote.vesselLevel));
    var other = (w === local) ? remote : local;
    function pickNum(primary, secondary, k) {
      if (primary && typeof primary[k] === 'number' && isFinite(primary[k])) return primary[k];
      if (secondary && typeof secondary[k] === 'number' && isFinite(secondary[k])) return secondary[k];
      return 0;
    }
    out.autoOn = w.autoOn !== false;
    out.lastAutoAt = pickNum(w, other, 'lastAutoAt');
    out.autoOfflineMs = pickNum(w, other, 'autoOfflineMs');
    out.holdSince = pickNum(w, other, 'holdSince');
    var lfood = (local && local.food && typeof local.food === 'object') ? local.food : {};
    var rfood = (remote && remote.food && typeof remote.food === 'object') ? remote.food : {};
    out.food = (numOf(lfood.u) >= numOf(rfood.u)) ? lfood : rfood;
    var lcon = (local && local.consumables && typeof local.consumables === 'object') ? local.consumables : {};
    var rcon = (remote && remote.consumables && typeof remote.consumables === 'object') ? remote.consumables : {};
    out.consumables = {};
    ['potion1','potion2','food1','food2'].forEach(function (k) { out.consumables[k] = String((w === local ? lcon : rcon)[k] || (w === local ? rcon : lcon)[k] || ''); });
    /* 自动用药预设属于玩家偏好，跟随「较新的一方」整体继承，不做逐字段混合 */
    out.autoPotion = autoPotionFrom((w === local ? local : remote).autoPotion);
    /* 材料余额 = max(累计产出) - max(累计消耗)，旧档没有计数时把当前余额视作累计产出 */
    function resOf(o) { return (o && o.res && typeof o.res === 'object') ? o.res : {}; }
    var rl = resOf(local), rr = resOf(remote);
    function earnedOf(r, o) { return typeof r.earned === 'number' ? clampInt(r.earned, 0, RES_MAX) : objNum(o, 'rawPoop'); }
    function spentOf(r) { return typeof r.spent === 'number' ? clampInt(r.spent, 0, RES_MAX) : 0; }
    out.res = {
      earned: Math.max(earnedOf(rl, local), earnedOf(rr, remote)),
      spent: Math.max(spentOf(rl), spentOf(rr)),
      itemEarned: {},
      itemSpent: {}
    };
    out.rawPoop = clampInt(out.res.earned - out.res.spent, 0, RES_MAX);
    out.tech = mergeMap(local.tech, remote.tech);
    out.rf = mergeMap(local.rf, remote.rf);
    var ssa = (local && local.ss) || {}, ssb = (remote && remote.ss) || {};
    out.ss = { tech: (ssa.tech || ssb.tech) ? 1 : 0, craft: (ssa.craft || ssb.craft) ? 1 : 0, spirit: (ssa.spirit || ssb.spirit) ? 1 : 0 };
    function tnOf(o) { return (o && o.tn && typeof o.tn === 'object') ? o.tn : {}; }
    var tna = tnOf(local), tnb = tnOf(remote);
    out.tn = { gift: (tna.gift || tnb.gift) ? 1 : 0,
      stage: Math.max(numOf(tna.stage), numOf(tnb.stage)),
      claimed: mergeMap(tna.claimed, tnb.claimed) };
    out.research = (local && local.research && local.research.id) ? local.research : ((remote && remote.research && remote.research.id) ? remote.research : null);
    out.rq = (local && Array.isArray(local.rq)) ? local.rq : ((remote && Array.isArray(remote.rq)) ? remote.rq : []);
    out.rp = (local && local.rp) ? 1 : 0;
    /* 物品同样按累计产出/消耗合并，避免旧本地档把已花掉的材料带回来 */
    function mapOf(o, key) { return (o && o[key] && typeof o[key] === 'object') ? o[key] : {}; }
    var il = mapOf(local, 'items'), ir = mapOf(remote, 'items');
    var el = mapOf(rl, 'itemEarned'), er = mapOf(rr, 'itemEarned');
    var sl = mapOf(rl, 'itemSpent'), sr = mapOf(rr, 'itemSpent');
    var itemKeys = {};
    [il, ir, el, er, sl, sr].forEach(function (map) { Object.keys(map).forEach(function (k) { itemKeys[k] = 1; }); });
    out.items = {};
    Object.keys(itemKeys).forEach(function (k) {
      if (k === 'poop' || !/^[a-z0-9_-]+$/i.test(k)) return;
      function itemEarnedOf(map, o) { return typeof map[k] === 'number' ? clampInt(map[k], 0, RES_MAX) : objNum(o, k); }
      function itemSpentOf(map) { return typeof map[k] === 'number' ? clampInt(map[k], 0, RES_MAX) : 0; }
      var e = Math.max(itemEarnedOf(el, il), itemEarnedOf(er, ir));
      var s = Math.max(itemSpentOf(sl), itemSpentOf(sr));
      out.res.itemEarned[k] = e;
      out.res.itemSpent[k] = s;
      var bal = clampInt(e - s, 0, RES_MAX);
      if (bal) out.items[k] = bal;
    });
    out.equipped = {};
    [w, other].forEach(function (o) {
      if (!o || !o.equipped || typeof o.equipped !== 'object') return;
      Object.keys(o.equipped).forEach(function (s) { if (!out.equipped[s]) out.equipped[s] = o.equipped[s]; });
    });
    var da = (local.daily && typeof local.daily === 'object') ? local.daily : {};
    var db = (remote.daily && typeof remote.daily === 'object') ? remote.daily : {};
    function dailyNum(o, k, legacy) { return objNum(o, k) || (legacy ? objNum(o, legacy) : 0); }
    out.daily = { date: todayKey(),
      craft: Math.max(dailyNum(da, 'craft'), dailyNum(db, 'craft')),
      fullFlush: Math.max(dailyNum(da, 'fullFlush', 'flush'), dailyNum(db, 'fullFlush', 'flush')),
      combo: Math.max(dailyNum(da, 'combo'), dailyNum(db, 'combo')),
      autoFlush: Math.max(dailyNum(da, 'autoFlush'), dailyNum(db, 'autoFlush')),
      flavor: Math.max(dailyNum(da, 'flavor'), dailyNum(db, 'flavor')),
      variety: Math.max(dailyNum(da, 'variety'), dailyNum(db, 'variety')),
      sell: Math.max(dailyNum(da, 'sell'), dailyNum(db, 'sell')),
      flavorBy: (da.flavorBy || db.flavorBy || {}),
      plan: (da.plan || db.plan || null),
      bonusClaimed: !!(da.bonusClaimed || db.bonusClaimed),
      claimed: {} };
    [da, db].forEach(function (o) {
      if (o.claimed && typeof o.claimed === 'object') {
        Object.keys(o.claimed).forEach(function (k) { if (o.claimed[k]) out.daily.claimed[k] = true; });
        if (o.claimed.flush) out.daily.claimed.fullFlush = true;
      }
    });
    out.brilliant = Math.max(numOf(local.brilliant), numOf(remote.brilliant));
    /* 生涯任务计数取大，签到取进度更靠前的一份，避免换设备重复领同一天 */
    var lif = (local && local.life) || {}, lir = (remote && remote.life) || {};
    out.life = { craft: Math.max(objNum(lif, 'craft'), objNum(lir, 'craft')),
      battle: Math.max(objNum(lif, 'battle'), objNum(lir, 'battle')) };
    var sgl = (local && local.sg) || {}, sgr = (remote && remote.sg) || {};
    var dl = clampInt(sgl.days, 0, 7), dr = clampInt(sgr.days, 0, 7);
    out.sg = (dr > dl) ? { last: sgr.last || '', days: dr }
      : (dl > dr) ? { last: sgl.last || '', days: dl }
      : { last: String(sgl.last || '') >= String(sgr.last || '') ? (sgl.last || '') : (sgr.last || ''), days: dl };
    /* 回归礼包：领取日取更晚的一份（防跨设备重复领），资格档位只取更高的一份 */
    function rgOf(o) { return (o && o.rg && typeof o.rg === 'object') ? o.rg : {}; }
    var rla = rgOf(local), rlb = rgOf(remote);
    function tierMin(id) { var t = returnTierById(id); return t ? t.min : 0; }
    var pendA = returnTierById(rla.pending) ? rla.pending : '';
    var pendB = returnTierById(rlb.pending) ? rlb.pending : '';
    var pend = tierMin(pendA) >= tierMin(pendB) ? pendA : pendB;
    out.rg = {
      last: String(rla.last || '') >= String(rlb.last || '') ? String(rla.last || '') : String(rlb.last || ''),
      tier: tierMin(rla.tier) >= tierMin(rlb.tier) ? (returnTierById(rla.tier) ? rla.tier : '') : (returnTierById(rlb.tier) ? rlb.tier : ''),
      pending: pend
    };
    /* 领取记录一律取并集：任一设备领过就算领过，防换设备重复领同一份奖励 */
    out.acquired = mergeMap(local.acquired, remote.acquired);
    out.quests = mergeMap(local.quests, remote.quests);
    out.ach = mergeMap(local.ach, remote.ach);
    /* 周常 / 节庆：同档期合并 claimed 并集；base 取更小的（进度算多的那份），
       但档期 key 不同的整份取更晚的那期——上月的进度不能算到本月。 */
    function schedOf(o, key) { return (o && o[key] && typeof o[key] === 'object') ? o[key] : {}; }
    function mergeSched(la, lb, baseKeys, newKeyOf) {
      var ka = la.key || '', kb = lb.key || '';
      var win = ka >= kb ? la : lb, lose = ka >= kb ? lb : la;
      var base = {};
      if (ka === kb) {
        baseKeys.forEach(function (k) {
          var a = numOf(win.base && win.base[k]), b = numOf(lose.base && lose.base[k]);
          base[k] = (a && b) ? Math.min(a, b) : (a || b || 0);
        });
      } else {
        baseKeys.forEach(function (k) { base[k] = numOf(win.base && win.base[k]); });
      }
      return { key: ka >= kb ? ka : kb, base: base,
        claimed: (ka === kb) ? mergeMap(la.claimed, lb.claimed) : mergeMap(win.claimed, {}) };
    }
    var wla = schedOf(local, 'wk'), wlb = schedOf(remote, 'wk');
    var mergedWk = mergeSched({ key: wla.wk || '', base: wla.base, claimed: wla.claimed },
      { key: wlb.wk || '', base: wlb.base, claimed: wlb.claimed }, WEEK_BASE_KEYS);
    out.wk = { wk: mergedWk.key, base: mergedWk.base, claimed: mergedWk.claimed };
    out.fst = mergeSched(schedOf(local, 'fst'), schedOf(remote, 'fst'), FEST_BASE_KEYS);
    /* 运行记录按事件 id 取并集，避免冲突合并掉玩家离线期间发生过的事 */
    out.eventLog = normalizeEventLog(mergeRecordLists(local.eventLog, remote.eventLog, EVENT_LOG_MAX));
    out.offlineReports = normalizeOfflineReports(mergeRecordLists(local.offlineReports, remote.offlineReports, OFFLINE_REPORT_MAX));
    /* 轮回只能整份取新的那份：点数会被花掉，不能取 max */
    out.rb = (w === local ? local.rb : remote.rb) || (w.rb || null);
    return out;
  }
  function applySaveToMemory(d) {
    if (!d) return;
    /* 记录按 id 合并：云档整档覆盖时也不能洗掉刚在本地发生的离线事件 */
    eventLog = mergeRecordLists(eventLog, normalizeEventLog(d.eventLog), EVENT_LOG_MAX);
    offlineReports = mergeRecordLists(offlineReports, normalizeOfflineReports(d.offlineReports), OFFLINE_REPORT_MAX);
    /* 新手引导一旦在本机完成过，就不因为云端旧档缺失 tutDone 而重新弹出 */
    if (d.resetAt !== undefined) resetMarkerAt = numOf(d.resetAt);
    if (d.tutDone) markTutDone();
    if (typeof d.tutStep === 'number') tutStep = clampInt(d.tutStep, 0, 8);
    bag = numOf(d.bag); vesselLevel = numOf(d.vesselLevel);
    toilet = Math.min(numOf(d.toilet), currentVessel().cap + WARMUP_CAP_BONUS);
    toiletBatches = [];
    if (Array.isArray(d.tb)) d.tb.forEach(function (b) {
      if (!b || !b.n || b.n <= 0) return;
      var sid = typeof b.s === 'string' && skinById(b.s).id === b.s ? b.s : 'classic';
      toiletBatches.push({ s: sid, n: clampInt(b.n, 1, RES_MAX), w: Math.max(1, numOf(b.w) || skinWorth(sid)) });
    });
    if (toilet > 0 && !toiletBatches.length) toiletBatches.push({ s: curSkin, n: toilet, w: skinWorth(curSkin) });
    autoOn = d.autoOn !== false; lastAutoAt = numOf(d.lastAutoAt) || Date.now();
    autoOfflineMs = numOf(d.autoOfflineMs) || autoOfflineMs; holdSince = numOf(d.holdSince);
    var fd = d.food && typeof d.food === 'object' ? d.food : null;
    if (fd && numOf(fd.u) > 0 && numOf(fd.m) > 1) {
      foodBuff = { name: String(fd.n || '料理').slice(0, 24), mult: Math.max(1.01, Math.min(4, numOf(fd.m))),
        start: Math.max(0, numOf(fd.s)), until: Math.max(0, numOf(fd.u)) };
    } else { foodBuff = { name: '', mult: 1, start: 0, until: 0 }; }
    bagItems = d.items || {}; equipped = d.equipped || {}; equipLv = d.equipLv || {};
    consumables = { potion1: '', potion2: '', food1: '', food2: '' };
    if (d.consumables && typeof d.consumables === 'object') {
      Object.keys(consumables).forEach(function (k) { if (typeof d.consumables[k] === 'string') consumables[k] = d.consumables[k]; });
    }
    autoPotion = autoPotionFrom(d.autoPotion);
    if (d.equipV !== EQUIP_V && equipNeedsLegacyMig(d)) migrateLegacyEquipment();
    equipV = EQUIP_V;
    if (typeof d.skin === 'string' && skinById(d.skin).id === d.skin) {
      curSkin = d.skin;
      try { localStorage.setItem('ls_skin', curSkin); } catch (e) {}
    }
    if (d.skinOn !== undefined) {
      spiritOn = d.skinOn !== 0;
      try { localStorage.setItem('ls_skin_on', spiritOn ? '1' : '0'); } catch (e) {}
    }
    rawPoop = (d.rawPoop === undefined || d.rawPoop === null || d.rawPoop === '')
      ? bag : clampInt(numOf(d.rawPoop), 0, 1000000000000000);
    loadResCounters(d); tech = d.tech || {};
    recipeFlags = {};
    sysSeen = { tech: 0, craft: 0, spirit: 0 };
    if (d.ss && typeof d.ss === 'object') {
      sysSeen.tech = d.ss.tech ? 1 : 0; sysSeen.craft = d.ss.craft ? 1 : 0; sysSeen.spirit = d.ss.spirit ? 1 : 0;
    } else {
      sysSeen = { tech: 1, craft: 1, spirit: 1 };
    }
    if (d.rf && typeof d.rf === 'object') Object.keys(d.rf).forEach(function (k) { if (d.rf[k]) recipeFlags[k] = true; });
    towerNpc = { gift: 0, stage: 0, claimed: {} };
    if (d.tn && typeof d.tn === 'object') {
      towerNpc.gift = d.tn.gift ? 1 : 0;
      towerNpc.stage = clampInt(d.tn.stage, 0, TOWER_NPC_QUESTS.length);
      if (d.tn.claimed && typeof d.tn.claimed === 'object') towerNpc.claimed = d.tn.claimed;
    } else if (!d.rf && !d.tn) {
      recipeFlags.towerkey1 = true; towerNpc.gift = 1; towerNpc.stage = TOWER_NPC_QUESTS.length;
    }
    techResearch = null; researchPending = false;
    if (d.research && typeof d.research === 'object' && d.research.id) {
      var rt2 = techById(d.research.id);
      if (rt2 && !tech[rt2.id]) techResearch = { id: rt2.id, t0: numOf(d.research.t0) || Date.now(), dur: Math.max(5, numOf(d.research.dur) || researchDur(rt2)) };
    }
    researchPending = !!d.rp;
    actionQueue = [];
    if (Array.isArray(d.aq)) d.aq.forEach(function (a) {
      if (!a || !a.k || actionQueue.length >= queueCap()) return;
      if (a.k === 'craft' && recipeById(a.rid)) actionQueue.push({ k: 'craft', rid: a.rid, n: Math.max(1, numOf(a.n)), dur: Math.max(2, numOf(a.dur)), plan: !!a.plan });
      if (a.k === 'research' && techById(a.id) && !tech[a.id]) actionQueue.push({ k: 'research', id: a.id });
      if (a.k === 'explore' && regionById(a.id)) actionQueue.push({ k: 'explore', id: a.id });
      if (a.k === 'tower' && typeof a.fIdx === 'number') actionQueue.push({ k: 'tower', fIdx: a.fIdx, opts: a.opts || {} });
    });
    /* 旧版独立研究队列 rq：迁移进统一 actionQueue */
    if (Array.isArray(d.rq)) d.rq.forEach(function (id) {
      if (actionQueue.length < queueCap() && techById(id) && !tech[id] && !researchQueued(id)) actionQueue.push({ k: 'research', id: id });
    });
    craftPlan = normalizeCraftPlan(d.craftPlan);
    exploreData = { region:'', progress:{}, kills:{}, boss:{}, gather:{}, enteredAt:0, events:{}, autoOn:false, lastAt:Date.now(), bossDaily:freshBossDaily() };
    if (d.explore && typeof d.explore === 'object') {
      exploreData.progress = d.explore.pro || {};
      exploreData.kills = d.explore.kills || {};
      exploreData.boss = d.explore.boss || {};
      exploreData.gather = d.explore.gather || {};
      exploreData.events = d.explore.events || {};
      exploreData.region = d.explore.region || '';
      exploreData.autoOn = !!d.explore.autoOn;
      exploreData.lastAt = clampInt(numOf(d.explore.lastAt), 0, Date.now());
      exploreData.bossDaily = normalizeBossDaily(d.explore.bossDaily);
      exploreQueue = (d.explore.queue || []).filter(function (id) { return !!regionById(id); }).slice(0, 3);
    } else {
      exploreQueue = [];
    }
    brilliant = clampInt(numOf(d.brilliant), 0, RES_MAX);
    delete bagItems.brilliant;
    skinGranted = null;
    if (d.acquired && typeof d.acquired === 'object') {
      skinGranted = {};
      Object.keys(d.acquired).forEach(function (k) {
        if (skinById(k).id === k && d.acquired[k]) skinGranted[k] = true;
      });
    }
    lifeCraft = 0; lifeBattle = 0; lifeExploreKills = 0; lifeBossRepeat = 0; lifeAutoMs = 0;
    if (d.life && typeof d.life === 'object') {
      lifeCraft = clampInt(d.life.craft, 0, RES_MAX);
      lifeBattle = clampInt(d.life.battle, 0, RES_MAX);
      lifeExploreKills = clampInt(d.life.exploreKills, 0, RES_MAX);
      lifeBossRepeat = clampInt(d.life.bossRepeat, 0, RES_MAX);
      lifeAutoMs = clampInt(d.life.autoMs, 0, RES_MAX);
    }
    if (d.sg && typeof d.sg === 'object') {
      signin.last = typeof d.sg.last === 'string' ? d.sg.last : '';
      signin.days = clampInt(d.sg.days, 0, 7);
    }
    /* .119 回归礼包：云档整档覆盖时也只读领取记录，pending 资格只升不降 */
    if (d.rg && typeof d.rg === 'object') {
      var rgl = typeof d.rg.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.rg.last) ? d.rg.last : '';
      var rgt = returnTierById(d.rg.tier) ? d.rg.tier : '';
      var rgp = returnTierById(d.rg.pending) ? d.rg.pending : '';
      var curT = returnTierById(returnGift.pending);
      returnGift.last = rgl;
      returnGift.tier = rgt;
      returnGift.pending = (curT && (!rgp || curT.min > returnTierById(rgp).min)) ? curT.id : rgp;
    }
    /* .110 激励视频每日用量：仅当天的用量才认，跨天/云端旧档自动重置 */
    rewardDaily = { day: '', used: {} };
    if (d.rad && typeof d.rad === 'object' && d.rad.day === todayKey() && d.rad.used && typeof d.rad.used === 'object') {
      rewardDaily.day = d.rad.day;
      REWARD_SLOTS.forEach(function (s) { rewardDaily.used[s.id] = clampInt(d.rad.used[s.id], 0, s.limit); });
    }
    achClaimed = {};
    if (d.ach && typeof d.ach === 'object') {
      ACH_DEFS.forEach(function (a) { if (d.ach[a.id]) achClaimed[a.id] = true; });
    }
    weekly = freshWeekly();
    if (d.wk && typeof d.wk === 'object') {
      weekly.wk = typeof d.wk.wk === 'string' ? d.wk.wk : '';
      if (d.wk.base && typeof d.wk.base === 'object') {
        WEEK_BASE_KEYS.forEach(function (k) { weekly.base[k] = clampInt(d.wk.base[k], 0, RES_MAX); });
      }
      if (d.wk.claimed && typeof d.wk.claimed === 'object') {
        Object.keys(d.wk.claimed).forEach(function (k) { if (d.wk.claimed[k]) weekly.claimed[k] = true; });
      }
    }
    fest = { key: festKey(), base: freshFestBase(), claimed: {} };
    if (d.fst && typeof d.fst === 'object' && d.fst.key === festKey()) {
      if (d.fst.base && typeof d.fst.base === 'object') {
        FEST_BASE_KEYS.forEach(function (k) { fest.base[k] = clampInt(d.fst.base[k], 0, RES_MAX); });
      }
      if (d.fst.claimed && typeof d.fst.claimed === 'object') {
        Object.keys(d.fst.claimed).forEach(function (k) { if (d.fst.claimed[k]) fest.claimed[k] = true; });
      }
    }
    questClaimed = {};
    if (d.quests && typeof d.quests === 'object') {
      QUEST_DEFS.forEach(function (t) { if (d.quests[t.id]) questClaimed[t.id] = true; });
    }
    if (d.daily && d.daily.date === todayKey()) {
      daily = freshDaily();
      ['craft', 'fullFlush', 'combo', 'autoFlush', 'flavor', 'variety', 'sell'].forEach(function (k) { daily[k] = clampInt(d.daily[k], 0, 1000000); });
      daily.flavorBy = (d.daily.flavorBy && typeof d.daily.flavorBy === 'object') ? d.daily.flavorBy : {};
      daily.plan = (d.daily.plan && Array.isArray(d.daily.plan) && d.daily.plan.length) ? d.daily.plan : null;
      daily.bonusClaimed = !!d.daily.bonusClaimed;
      if (!daily.fullFlush && typeof d.daily.flush === 'number') {
        daily.fullFlush = Math.min(clampInt(d.daily.flush, 0, 1000000), 2);
      }
      if (d.daily.claimed && typeof d.daily.claimed === 'object') {
        Object.keys(d.daily.claimed).forEach(function (k) { daily.claimed[k] = !!d.daily.claimed[k]; });
        if (d.daily.claimed.flush) daily.claimed.fullFlush = true;
      }
    }
    best = bag; lv = levelFrom(bag);
    if (d && !d.rgmV) migrateRecipeGates();   /* 云端老档同样补正，避免拉档后锁回 */
    RB = rbFromSave(d.rb);
    towerBest = numOf(d.towerBest) || 0; towerStars = numOf(d.towerStars) || 0;
    towerCleared = (d.towerCleared && typeof d.towerCleared === 'object') ? d.towerCleared : {};
    /* 恢复没打完的塔战斗：不自动推进，等玩家重新打开战斗面板再续 */
    var tf = d.towerFight;
    if (tf && typeof tf === 'object' && numOf(tf.hp) > 0 && numOf(tf.playerHp) > 0 &&
        numOf(tf.floor) >= 0 && numOf(tf.floor) < TOWER_FLOORS.length) {
      towerBattle = tf; towerPendingResume = true;
    }
  }
  /* ===================== 存档自愈 + 云端唯一真相 =====================
     规则：云端是唯一真相，本地只是缓存；整档覆盖，不做字段合并；
     写入带 baseRev 走 CAS；同一账号同一时刻只允许一台设备写（设备锁）。 */
  var cloudBaseRev = 0, pushingSave = false, saveDirty = false, conflicting = false;
  /* .115 L0/L1/L2：身份未确认时禁止写空白档；同步状态对玩家可见 */
  var identityBroken = false, lastSyncAt = 0, lastSyncErr = '', syncBusy = false;
  function syncStateText() {
    if (identityBroken) return '账号需要验证';
    if (syncBusy) return '同步中…';
    if (lastSyncErr) return '上次同步失败';
    if (!lastSyncAt) return cloudUser() ? '尚未同步' : '未登录';
    var s = Math.max(0, Math.round((Date.now() - lastSyncAt) / 1000));
    return s < 60 ? s + ' 秒前已同步' : (s < 3600 ? Math.round(s / 60) + ' 分钟前已同步' : Math.round(s / 3600) + ' 小时前已同步');
  }
  function renderSyncState() {
    var el = $('syncState'), note = $('syncNote');
    if (el) el.textContent = syncStateText();
    if (note) note.textContent = identityBroken
      ? '云端存档暂时读不到，本机进度没有被改动。点「立即同步」重试，或退出后重新登录一次。'
      : (lastSyncErr ? '同步失败：' + lastSyncErr + '。进度仍在本机，联网后会自动补推。'
        : '云端是唯一正式存档。换设备前点「立即同步」，另一台设备点「刷新云端」。');
    var fs = $('forceSave'), cr = $('cloudRefresh');
    if (fs) fs.disabled = syncBusy || !cloudUser();
    if (cr) cr.disabled = syncBusy || !cloudUser();
  }
  setInterval(function () { try { renderSyncState(); } catch (e) {} }, 10000);

  var saveExtras = {};   /* 云端档里有、当前逻辑还不认识的字段，原样留着重推回去 */
  var SAVE_KNOWN_KEYS = ['v','rev','updatedAt','bag','toilet','vesselLevel','autoOn','lastAutoAt',
    'tb','jobs','autoOfflineMs','holdSince','items','equipped','equipLv','spiritLv','constel','rawPoop','tech','daily','brilliant','acquired','quests',
    'towerBest','towerStars','towerCleared','towerFight','res','healed','explore','npc','wish','skin','skinOn','rf','tn','ss',
    'tutDone','tutStep','life','sg','unlockV2','resetAt','rb','food','consumables','autoPotion','craftPlan','eventLog','offlineReports'];

  /* ---- 退出待同步队列：断网/超时没推上去的最后一次进度，登录后再补推 ---- */
  var PENDING_PUSH_KEY = 'ls_pending_push';
  function pendingPushGet() {
    try {
      var o = JSON.parse(localStorage.getItem(PENDING_PUSH_KEY) || 'null');
      return (o && o.u && o.save && typeof o.save === 'object') ? o : null;
    } catch (e) { return null; }
  }
  function pendingPushSet(u, save) {
    try { localStorage.setItem(PENDING_PUSH_KEY, JSON.stringify({ u: u, save: save, at: Date.now() })); } catch (e) {}
  }
  function pendingPushClear() { try { localStorage.removeItem(PENDING_PUSH_KEY); } catch (e) {} }
  /* 有同账号的待推档就 force 推上去；成功才清，失败保留等下次。
     在 doCloudPull 之前执行：推送的是退出前的完整档，不能让空档/旧云档把它洗掉。 */
  function flushPendingPush(u) {
    var p = pendingPushGet();
    if (!p || !u || p.u !== u || !window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud()) return Promise.resolve(false);
    return CloudAuth.savePush(p.save, { baseRev: -1, force: true }).then(function (r) {
      if (r && r.ok) {
        pendingPushClear();
        toast('上次未同步的进度已补上');
        return true;
      }
      return false;
    }, function () { return false; });
  }

  /* 版本迁移：按 v 逐级补默认值，只补不删 */
  function migrateSave(d) {
    if (!d || typeof d !== 'object') return null;
    var o = {}, k;
    for (k in d) if (Object.prototype.hasOwnProperty.call(d, k)) o[k] = d[k];
    for (k in o) if (SAVE_KNOWN_KEYS.indexOf(k) < 0) saveExtras[k] = o[k];
    var v = numOf(o.v);
    if (v < 4) {
      if (o.rawPoop === undefined || o.rawPoop === null || o.rawPoop === '') o.rawPoop = numOf(o.bag);
      o.tech = o.tech || {}; o.items = o.items || {}; o.equipped = o.equipped || {};
      o.daily = o.daily || null; o.v = 4;
    }
    /* 以后加新系统时在这里续：if (v < 5) { o.vesselMilestone = 0; o.v = 5; } */
    return o;
  }

  /* 自愈：类型纠正、范围夹紧、补缺失、清非法键；只修不删主体数据 */
  function selfHealSave(d) {
    if (!d) return d;
    var fixes = [];
    ['bag','toilet','vesselLevel','rawPoop','rev','updatedAt','lastAutoAt','autoOfflineMs','holdSince',
     'towerBest','towerStars'].forEach(function (k) {
      var n = clampInt(numOf(d[k]), 0, RES_MAX);
      if (d[k] !== n) { d[k] = n; fixes.push(k); }
    });
    if (!d.items || typeof d.items !== 'object' || Array.isArray(d.items)) { d.items = {}; fixes.push('items'); }
    if (numOf(d.items.brilliant) > 0) {
      d.brilliant = clampInt(numOf(d.brilliant) + numOf(d.items.brilliant), 0, RES_MAX);
      delete d.items.brilliant; fixes.push('items.brilliant');
    }
    Object.keys(d.items).forEach(function (k) {
      if (!/^[a-z0-9_-]+$/i.test(k) || numOf(d.items[k]) <= 0) { delete d.items[k]; fixes.push('items.' + k); }
    });
    if (typeof d.brilliant !== 'number') { d.brilliant = 0; fixes.push('brilliant'); }
    if (!d.food || typeof d.food !== 'object' || Array.isArray(d.food)) { d.food = { n: '', m: 1, s: 0, u: 0 }; fixes.push('food'); }
    if (!d.consumables || typeof d.consumables !== 'object' || Array.isArray(d.consumables)) { d.consumables = { potion1:'', potion2:'', food1:'', food2:'' }; fixes.push('consumables'); }
    if (!d.autoPotion || typeof d.autoPotion !== 'object' || Array.isArray(d.autoPotion)) { d.autoPotion = autoPotionFrom(null); fixes.push('autoPotion'); }
    if (d.acquired !== null && (!d.acquired || typeof d.acquired !== 'object' || Array.isArray(d.acquired))) {
      d.acquired = null; fixes.push('acquired');
    }
    if (!d.quests || typeof d.quests !== 'object' || Array.isArray(d.quests)) { d.quests = {}; fixes.push('quests'); }
    if (!d.tech || typeof d.tech !== 'object' || Array.isArray(d.tech)) { d.tech = {}; fixes.push('tech'); }
    if (!d.equipped || typeof d.equipped !== 'object' || Array.isArray(d.equipped)) { d.equipped = {}; fixes.push('equipped'); }
    var life0 = normalizeLife(d.life);
    if (!d.life || typeof d.life !== 'object') { d.life = life0; fixes.push('life'); }
    else if (life0.craft !== numOf(d.life.craft) || life0.battle !== numOf(d.life.battle) ||
             life0.exploreKills !== numOf(d.life.exploreKills) || life0.bossRepeat !== numOf(d.life.bossRepeat) ||
             life0.autoMs !== numOf(d.life.autoMs)) { d.life = life0; fixes.push('life'); }
    else d.life = life0;
    if (!d.explore || typeof d.explore !== 'object' || Array.isArray(d.explore)) {
      d.explore = { region:'', progress:{}, kills:{}, boss:{}, gather:{}, events:{}, queue:[],
        autoOn:false, lastAt:Date.now(), bossDaily:freshBossDaily() };
      fixes.push('explore');
    } else {
      d.explore.autoOn = !!d.explore.autoOn;
      d.explore.lastAt = clampInt(numOf(d.explore.lastAt), 0, Date.now());
      d.explore.bossDaily = normalizeBossDaily(d.explore.bossDaily);
    }
    var cp0 = normalizeCraftPlan(d.craftPlan);
    if (!d.craftPlan || typeof d.craftPlan !== 'object') { d.craftPlan = cp0; fixes.push('craftPlan'); }
    else if (cp0.rid !== d.craftPlan.rid || cp0.left !== numOf(d.craftPlan.left) || cp0.done !== numOf(d.craftPlan.done)) {
      d.craftPlan = cp0; fixes.push('craftPlan');
    } else d.craftPlan = cp0;
    var el0 = normalizeEventLog(d.eventLog);
    if (!Array.isArray(d.eventLog) || el0.length !== d.eventLog.length) { d.eventLog = el0; fixes.push('eventLog'); }
    else d.eventLog = el0;
    var or0 = normalizeOfflineReports(d.offlineReports);
    if (!Array.isArray(d.offlineReports) || or0.length !== d.offlineReports.length) { d.offlineReports = or0; fixes.push('offlineReports'); }
    else d.offlineReports = or0;
    var cap = 0;
    try { cap = currentVessel().cap + WARMUP_CAP_BONUS; } catch (e) { cap = 0; }
    if (cap && numOf(d.toilet) > cap) { d.toilet = cap; fixes.push('toilet>cap'); }
    if (!d.res || typeof d.res !== 'object') {
      d.res = { earned: numOf(d.rawPoop), spent: 0, itemEarned: {}, itemSpent: {} };
      fixes.push('res');
    }
    ['itemEarned','itemSpent'].forEach(function (k) {
      if (!d.res[k] || typeof d.res[k] !== 'object') { d.res[k] = {}; fixes.push('res.' + k); }
    });
    ['earned','spent'].forEach(function (k) {
      var n = clampInt(numOf(d.res[k]), 0, RES_MAX);
      if (d.res[k] !== n) { d.res[k] = n; fixes.push('res.' + k); }
    });
    if (numOf(d.res.spent) > numOf(d.res.earned)) { d.res.spent = numOf(d.res.earned); fixes.push('res.spent>earned'); }
    if (!d.towerCleared || typeof d.towerCleared !== 'object') { d.towerCleared = {}; fixes.push('towerCleared'); }
    else Object.keys(d.towerCleared).forEach(function (k) {
      if (!(numOf(k) >= 0 && numOf(k) < TOWER_CLIMB.length)) { delete d.towerCleared[k]; fixes.push('towerCleared.' + k); }
    });
    if (fixes.length) {
      d.healed = numOf(d.healed) + 1;
      try { console.warn('[save] 自愈修正:', fixes.join(', ')); } catch (e) {}
    }
    return d;
  }

  /* 把云端那份直接落成当前档（覆盖本地缓存），不做任何字段拼接 */
  function applyRemoteSave(d, msg) {
    var o = selfHealSave(migrateSave(d));
    if (!o) return false;
    cloudBaseRev = numOf(o.rev);
    saveRev = numOf(o.rev);
    saveAt = numOf(o.updatedAt) || saveAt;
    bootSaveAt = saveAt;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) {}
    applySaveToMemory(o);
    exploreSettleOffline(Date.now(), true);
    exploreResumeFromSave();
    pumpCraftPlan();
    refreshSaveView();
    if (msg) toast(msg);
    return true;
  }

  /* 推当前档：带 baseRev 做 CAS，冲突交给玩家决定 */
  function cloudPush(force) {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud()) return Promise.resolve(false);
    var u = cloudUser();
    if (!u) return Promise.resolve(false);
    /* 空白档（rev 0 / bag 0）永远不主动覆盖已有云档；真正重置走 resetCloudProgress */
    if (!force && numOf(bag) <= 0 && numOf(saveRev) <= 0 && numOf(cloudBaseRev) > 0) {
      saveDirty = false;
      return Promise.resolve(false);
    }
    /* .115 L0：身份未确认时不把本机状态推上云端，先由「立即同步」修身份 */
    if (identityBroken) { saveDirty = true; renderSyncState(); return Promise.resolve(false); }
    if (pushingSave) { saveDirty = true; return Promise.resolve(false); }
    pushingSave = true; syncBusy = true; renderSyncState();
    var payload = buildSaveObj();
    Object.keys(saveExtras).forEach(function (k) { if (!(k in payload)) payload[k] = saveExtras[k]; });
    ownerSet(u);
    function done(ok, err) {
      pushingSave = false; syncBusy = false;
      if (ok) { lastSyncAt = Date.now(); lastSyncErr = ''; identityBroken = false; }
      else if (err) lastSyncErr = String(err).slice(0, 60);
      renderSyncState();
      return ok;
    }
    return CloudAuth.savePush(payload, { baseRev: cloudBaseRev, force: !!force }).then(function (r) {
      if (r && r.ok) {
        cloudBaseRev = numOf(r.rev);
        if (numOf(r.rev) > saveRev) saveRev = numOf(r.rev);
        return done(true);
      }
      if (r && r.code === 'conflict') { done(false); onSaveConflict(r.remote); return false; }
      saveDirty = true;
      return done(false, (r && (r.msg || r.code)) || '网络异常');
    }).catch(function () { saveDirty = true; return done(false, '网络异常'); });
  }

  function onSaveConflict(remote) {
    if (!remote || conflicting) return;
    var now = localRawSave() || { updatedAt: saveAt, bag: bag, rev: saveRev };
    /* 本地是空档、云端有进度：直接载入云端，绝不把 0 覆盖上去 */
    if (numOf(remote.bag) > 0 && numOf(bag) <= 0 && numOf(saveRev) <= 0) {
      applyRemoteSave(remote, '已载入云端存档');
      return;
    }
    var choice = chooseNewerSave(now, remote);
    if (choice === 'remote') {
      applyRemoteSave(remote, '已按较新时间载入云端存档');
      return;
    }
    if (choice === 'local') {
      cloudPush(true);
      return;
    }
    conflicting = true;
    /* .115 第 2 条：写明将被覆盖的是哪份档，不让玩家盲选 */
    askConfirm('存档冲突 · 两份档已分叉',
      saveBrief(now, '本机') + '<br>' + saveBrief(remote, '云端') +
      '<br><br>点「载入云端」会丢弃本机这份；点「保留本机」会用本机覆盖云端。',
      '载入云端', '保留本机').then(function (useCloud) {
      conflicting = false;
      if (useCloud) applyRemoteSave(remote, '已载入云端最新存档');
      else cloudPush(true);
    });
  }

  function cloudSaveNow(force) { return cloudPush(force); }
  function cloudSaveSoon() {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud() || !cloudUser()) return;
    if (cloudSaveTimer) return;
    cloudSaveTimer = setTimeout(function () { cloudSaveTimer = 0; cloudPush(false); }, 8000);
  }
  /* 推失败（断网等）后每 30 秒补一次，联网就自动补上 */
  /* 研究台独立计时：打开面板时主循环不一定在渲染，不能靠 render 驱动 */
  setInterval(function () {
    tickResearch();
    if (techResearch) paintResearch();
    tickAssimilate();
  }, 1000);

  setInterval(function () {
    if (saveDirty && !pushingSave && cloudUser()) cloudPush(false);
  }, 30000);

  function reloadSoon(msg) {
    if (msg) toast(msg);
    setTimeout(function () { location.reload(); }, 1100);
  }
  /* 存档换人后就地重画：不再整页刷新，玩家只看到一次加载页 */
  function refreshSaveView() {
    try { clearLanded(); restorePile(); } catch (e) {}
    try { if (typeof tutRender === 'function') tutRender(); } catch (e) {}
    try { render(); } catch (e) {}
    try { renderSkins(); } catch (e) {}
    try { renderBagPanel(); } catch (e) {}
    try { renderTechPanel(); } catch (e) {}
    try { renderIdlePanel(); } catch (e) {}
    try { if (typeof refreshChat === 'function') refreshChat(true); } catch (e) {}
    try { renderSyncState(); } catch (e) {}
  }

  /* 拉云端：本地与云端都存在时，按更新时间选较新一方；时间接近且另一台设备刚写过才确认 */
  function doCloudPull(u, switching) {
    if (switching) ownerSet(u);
    /* 刚重置过：跳过旧云档，只把本机空档强制写回云端；推成功后再撤护栏 */
    try {
      if (localStorage.getItem(RESET_CLOUD_GUARD_KEY)) {
        /* 重置后首次启动：再删一次旧云行，再推完整空档（replace 模式，绝不回填旧字段） */
        return resetCloudProgress(resetEpoch).then(function (ok) {
          if (ok) { try { localStorage.removeItem(RESET_CLOUD_GUARD_KEY); } catch (e) {} }
          return 'reset-local';
        }, function () { return 'reset-local'; });
      }
    } catch (e) {}
    /* 先补推上一次退出时没同步成功的进度，再做常规拉档；
       否则空档/旧云档会把它当作过期数据覆盖。失败不影响后续拉档。 */
    return Promise.resolve(flushPendingPush(u)).then(function () {
      return CloudAuth.savePull();
    }).then(function (d) {
      if (d) {
        var lr = localRawSave();
        /* 主动重置优先：云端 resetAt 比本机新，说明另一台设备执行了“归零”，
           即使云端是空档或本机还有旧进度，也要按重置结果落档。 */
        var remoteResetAt = numOf(d.resetAt);
        var localResetAt = numOf(lr && lr.resetAt);
        if (remoteResetAt > localResetAt + 2000) {
          clearTutDone();
          applyRemoteSave(d, '账号已在另一台设备重置');
          return 'reset-pulled';
        }
        /* 云端是空档、本机有真实进度：绝不静默覆盖本机，直接强制推本机档。
           这是“登录后刷新反复归零 + 重新弹新手引导”的最后一道防线。 */
        if (saveHasProgress(lr) && !saveHasProgress(d)) {
          ownerSet(u);
          cloudBaseRev = numOf(d.rev);
          return cloudPush(true).then(function (ok) {
            if (ok) toast('云端是空档 · 已用本机进度覆盖');
            return ok ? 'local-protected' : 'local-protected-failed';
          }, function () { return 'local-protected-failed'; });
        }
        var sameOwner = !switching && ((ownerGet() === u) || (!ownerGet() && !!bootMeUser && bootMeUser === u));
        /* 用启动时读到的原时间，避免启动期间的自动保存把本地时间刷成“现在”，导致永远判本地新 */
        var localTime = { rev: numOf(lr && lr.rev), updatedAt: bootSaveAt || saveTimeOf(lr) };
        /* 空档绝不能覆盖有进度的云档：切号/启动期间产生的空白本地档一律以云端为准 */
        var localEmpty = !lr || numOf(lr.bag) <= 0;
        var choice = (lr && sameOwner && !(localEmpty && numOf(d.bag) > 0)) ? chooseNewerSave(localTime, d) : 'remote';
        /* 本机明显更新：直接覆盖云端，别让旧云档把刚玩的进度洗掉 */
        if (choice === 'local') {
          cloudBaseRev = numOf(d.rev);
          return cloudPush(true).then(function (ok) {
            if (ok) toast('本机存档较新 · 已同步到云端');
            return ok ? 'local-newer' : 'local-push-failed';
          });
        }
        /* 云端明显更新：直接载入，不再弹“另一台设备”确认 */
        if (choice === 'remote') {
          ownerSet(u);
          applyRemoteSave(d, '已同步较新的云端存档');
          return 'pulled';
        }
        /* 两边时间接近：保留原来的防抢档确认，避免两台设备同时在线对写 */
        var myDev = (window.CloudAuth.deviceId ? CloudAuth.deviceId() : '');
        var otherPlayed = d._dev && d._dev !== myDev && (Date.now() - numOf(d._at) < 300000);
        if (otherPlayed && !conflicting) {
          conflicting = true;
          /* 弹确认框必须先开闸，否则加载页盖在上面玩家点不到按钮 */
          bootGateResolve();
          return askConfirm('账号在别处游玩',
            saveBrief(d, '云端') + '<br>' + saveBrief(lr, '本机') +
            '<br><br>这个账号 5 分钟前还在另一台设备上玩。点「在这里继续」以云端进度为准；点「暂不打开」让那台设备照常保存。',
            '在这里继续', '暂不打开').then(function (go) {
            conflicting = false;
            if (!go) { toast('已暂停：先在另一台设备退出再进'); return 'hold'; }
            applyRemoteSave(d, '已加载云端存档');
            return 'pulled';
          });
        }
        applyRemoteSave(d, '已加载云端存档');
        return 'pulled';
      }
      var lr2 = localRawSave();
      if (lr2 && numOf(lr2.bag) > 0 && (ownerGet() === u || !ownerGet())) {
        cloudBaseRev = -1;
        return cloudPush(true).then(function () { return 'init'; });
      }
      /* 有记住的账号但还没完成静默重登：先别写空白档，等重登后补拉；
         否则会把“RLS 读空”误判成新账号，直接把本机进度清掉。 */
      var credWait = window.CloudAuth && window.CloudAuth.savedCred && window.CloudAuth.savedCred();
      if (credWait && !autoLoginTried) {
        ownerSet(u);
        return 'wait-login';
      }
      /* .115 L1：读空档时用权威 RPC 区分"真的没档"与"身份失效"，不再靠猜 */
      return Promise.resolve(CloudAuth.identityCheck ? CloudAuth.identityCheck()
        : { ok: true, matched: true, reason: 'legacy' }).then(function (id) {
        if (!(id && id.matched) || (id && id.reason === 'error')) return identityBlocked(u, id, lr2);
        /* 身份一致且云端确实没档：L0 仍要求玩家明确确认才写空白档 */
        bootGateResolve();
        conflicting = true;
        return askConfirm('云端还没有存档',
          saveBrief(lr2, '本机') + '<br><b>云端</b>：无存档' +
          '<br><br>账号 ' + u + ' 在云端还没有进度。点「用本机开始」保存当前状态；点「稍后再说」不作任何改动。',
          '用本机开始', '稍后再说').then(function (go) {
          conflicting = false;
          if (!go) { toast('已暂停同步，本机进度未改动'); return 'hold-blank'; }
          cloudSwitchTo(u);
          return 'blank-confirmed';
        });
      });
    });
  }

  /* .115 L0/L2：身份失效时停在可见状态，绝不写空白档；重试由玩家显式触发 */
  var identityRetrying = false;
  function identityBlocked(u, id, lr) {
    identityBroken = true; lastSyncErr = ''; renderSyncState();
    bootGateResolve();                     /* 确认框要先开闸，否则加载页盖住点不到 */
    if (identityRetrying) {
      toast('仍未读到云端存档，本机进度未改动，建议退出后重新登录一次');
      return 'identity-broken';
    }
    conflicting = true;
    return askConfirm('账号需要验证',
      '本机记着账号 <b>' + u + '</b>，但当前设备没能读到云端存档' +
      (id && id.bound ? '（服务端绑定的是 ' + id.bound + '）' : '（服务端未绑定账号）') + '。<br><br>' +
      saveBrief(lr, '本机') +
      '<br><br>本机进度没有被改动。点「重新验证」重试同步；点「开新号」才会清空本机（不可撤销）。',
      '重新验证', '开新号 · 清空').then(function (retry) {
      conflicting = false;
      if (!retry) {
        cloudSwitchTo(u);                 /* 玩家明确确认后允许写空白档 */
        identityBroken = false; renderSyncState();
        return 'blank-confirmed';
      }
      return retryIdentity(u);
    });
  }
  function retryIdentity(u) {
    syncBusy = true; identityRetrying = true; renderSyncState();
    toast('正在重新验证账号…');
    var cred = CloudAuth.savedCred && CloudAuth.savedCred();
    var p = CloudAuth.repairIdentity ? CloudAuth.repairIdentity(3)
      : (cred ? CloudAuth.login(cred.u, cred.p, true).then(function (r) { return !!(r && r.ok); })
              : Promise.resolve(false));
    function finish() { syncBusy = false; identityRetrying = false; renderSyncState(); }
    return Promise.resolve(p).then(function (ok) {
      if (!ok) {
        return Promise.resolve(CloudAuth.identityCheck ? CloudAuth.identityCheck() : null)
          .then(function (id) {
            finish();
            if (id && id.matched) { identityBroken = false; return doCloudPull(u, false); }
            identityBroken = true; renderSyncState();
            toast('请退出后重新登录一次该账号');
            return 'identity-still-broken';
          });
      }
      return doCloudPull(u, false).then(function (res) { finish(); identityBroken = false; renderSyncState(); return res; });
    }, function () { finish(); return 'identity-retry-failed'; });
  }

  /* 换账号：本机是上一个账号的缓存，先清掉，再按新账号拉云端 */
  function cloudSwitchTo(u) {
    ownerSet(u);
    var blank = { v: 4, rev: 0, bag: 0, toilet: 0, vesselLevel: 0,
      autoOn: true, lastAutoAt: Date.now(), autoOfflineMs: 600000, holdSince: 0,
      items: {}, equipped: {}, rawPoop: 0, tech: {}, daily: null,
      brilliant: 0, acquired: {}, quests: {},
      towerCleared: {}, towerBest: 0, towerStars: 0, explore: {}, npc: null, wish: { pity:0, total:0 },
      res: { earned: 0, spent: 0, itemEarned: {}, itemSpent: {} } };
    saveExtras = {};
    cloudBaseRev = -1;
    /* 关键：空档不是“刚更新”，否则切到老账号时会把空白当成较新存档推上云端 */
    saveRev = 0; saveAt = 0; bootSaveAt = 0;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(blank)); } catch (e) {}
    applySaveToMemory(blank);
    refreshSaveView();
    toast('新账号 · 从头开始');
  }

  /* 账号监听：只在账号变化时才动存档 */
  function syncAccount() {
    var u = cloudUser();
    if (u === curSyncUser) return;
    var prev = curSyncUser;
    curSyncUser = u;
    if (!u) { if (prev) ownerSet(prev); return; }
    var owner = ownerGet();
    if ((owner && owner !== u) || (!owner && bootMeUser && bootMeUser !== u)) {
      /* .115 L0：删本地档前先留一份备份；身份未确认时连删都不允许 */
      if (!identityBroken) {
        try {
          var bak = localStorage.getItem(SAVE_KEY);
          if (bak) localStorage.setItem('ls_save_backup', bak);
          localStorage.removeItem(SAVE_KEY);
          localStorage.removeItem('ls_spirit_guide');
        } catch (e) {}
      }
      saveExtras = {};
      /* 先别写空白档：先拉云端；云端有档就直接载入，只有确认没有档才新建 */
      ownerSet('');
      doCloudPull(u, true);
      return;
    }
    ownerSet(u);
    doCloudPull(u);
  }
  function watchAccount() { syncAccount(); }
  try { buildTabs(); } catch (e) {}
  setTimeout(watchAccount, 1600);
  accWatchTimer = setInterval(watchAccount, 2500);
  /* 页面被隐藏 / 关闭前，把还没推上去的那几秒进度补上 */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') cloudSaveNow();
  });
  window.addEventListener('pagehide', cloudSaveNow);

  /* ===================== 玩家反馈 ===================== */
  var FB_ADMIN = '管理猿', fbKind = 'bug', fbCache = [];

  function fbWho() {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    return m && m.user ? m.user : '';
  }
  function fbOpenPanel() {
    fbKind = 'bug';
    Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-kind') === 'bug');
    });
    $('fbBody').value = '';
    $('fbContact').value = '';
    $('fbOverlay').classList.add('show');
    setTimeout(function () { try { $('fbBody').focus(); } catch (e) {} }, 260);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (b) {
    b.addEventListener('click', function () {
      fbKind = b.getAttribute('data-kind');
      Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (x) {
        x.classList.toggle('on', x === b);
      });
    });
  });
  $('fbOpen').addEventListener('click', fbOpenPanel);
  $('fbCancel').addEventListener('click', function () { $('fbOverlay').classList.remove('show'); });
  $('fbOverlay').addEventListener('click', function (e) {
    if (e.target === this) this.classList.remove('show');
  });
  $('fbSend').addEventListener('click', function () {
    var btn = $('fbSend');
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = '……';
    CloudAuth.fbSend(fbKind, $('fbBody').value, $('fbContact').value).then(function (r) {
      btn.disabled = false;
      btn.textContent = '提交';
      if (r.ok) {
        $('fbOverlay').classList.remove('show');
        toast('收到了，谢谢你');
        if (fbWho() === FB_ADMIN) loadFeedback();
      } else {
        toast(r.msg || '提交失败');
      }
    });
  });

  function fbKindName(k) { return (k === 'idea' ? ICONS.idea + ' 想法' : (k === 'other' ? '其他' : ICONS.bug + ' 卡住')); }
  function loadFeedback() {
    var box = $('fbList');
    if (!box) return;
    box.innerHTML = '<div class="fb-item">加载中…</div>';
    CloudAuth.fbList(40).then(function (list) {
      fbCache = list;
      if (!list.length) { box.innerHTML = '<div class="fb-item">还没有人反馈</div>'; return; }
      box.innerHTML = list.map(function (f) {
        return '<div class="fb-item' + (f.handled ? ' handled' : '') + '" data-fb="' + f.id + '">' +
          '<div class="fb-h"><span><span class="fb-tag">' + fbKindName(f.kind) + '</span> ' +
            (f.name || '路人') + '</span><span>' + chatTime(f.t) + '</span></div>' +
          f.body.replace(/[<>]/g, '') +
          (f.contact ? '<div class="fb-h" style="margin-top:5px">联系：' + f.contact.replace(/[<>]/g, '') + '</div>' : '') +
          '<div class="fb-h" style="margin-top:6px"><span>' + (f.handled ? '已处理' : '点击标记已处理') + '</span></div>' +
          '</div>';
      }).join('');
      Array.prototype.forEach.call(box.children, function (el) {
        el.addEventListener('click', function () {
          var id = +el.getAttribute('data-fb');
          var cur = fbCache.filter(function (x) { return x.id === id; })[0];
          if (!cur) return;
          CloudAuth.fbHandle(id, !cur.handled).then(function (ok) { if (ok) loadFeedback(); });
        });
      });
    });
  }
  function syncFeedbackAdmin() {
    var box = $('fbInbox');
    if (!box) return;
    var isAdmin = fbWho() === FB_ADMIN;
    box.style.display = isAdmin ? '' : 'none';
    if (isAdmin) loadFeedback();
    fbBadge();
  }
  function fbBadge() {
    var btn = $('menuBtn');
    if (!btn) return;
    if (fbWho() !== FB_ADMIN) { btn.classList.remove('dot'); return; }
    CloudAuth.fbList(40).then(function (list) {
      var n = list.filter(function (f) { return !f.handled; }).length;
      btn.classList.toggle('dot', n > 0);
    });
  }
  setTimeout(fbBadge, 3200);
  $('fbRefresh').addEventListener('click', loadFeedback);

  /* ===================== 玩家卡片：资料 / 私聊 / 邀请组队 ===================== */
  var pcUid = '', pcName = '';
  function openPlayerCard(uid, name) {
    uid = String(uid || '');
    name = String(name || '玩家');
    if (!uid) { toast('这位玩家没有可用的账号身份'); return; }
    if (uid === chatMyUid) { toast('这是你自己'); return; }
    pcUid = uid; pcName = name;
    renderPlayerCard('loading');
    if ($('playerCard')) $('playerCard').classList.add('show');
    if (window.CloudAuth && CloudAuth.profileGet) {
      CloudAuth.profileGet(uid).then(function (d) { if (pcUid === uid) renderPlayerCard(d); })
        .catch(function () { if (pcUid === uid) renderPlayerCard(null); });
    } else renderPlayerCard(null);
  }
  function pcSkinName(id) { return skinById(id || 'classic').name; }
  function renderPlayerCard(d) {
    var box = $('pcBody'); if (!box) return;
    var mem = null;
    if (coopRoom) coopRoom.members.forEach(function (m) { if (m.uid === pcUid) mem = m; });
    var lv = d ? d.lv : (mem ? mem.lv : 0);
    var atk = d ? d.atk : (mem ? mem.atk : 0);
    var hp = d ? d.hp : (mem ? mem.hp : 0);
    var def = d ? d.def : (mem ? mem.def : 0);
    var skin = d ? d.skin : (mem ? mem.skin : 'classic');
    var has = !!(d || mem);
    var pcAva = d && d.skin ? skinIcon(skinById(d.skin)) : esc(pcName[0] || '玩');
    var html = '<div class="pc-top"><span class="pc-ava' + (d && d.skin ? ' pc-ava-sk' : '') + '">' + pcAva + '</span>' +
      '<div class="pc-id"><b>' + esc(pcName) + '</b><span class="set-sub">' + (has ? pcSkinName(skin) + ' · Lv.' + (lv || 1) : '暂无公开资料') + '</span></div>' +
      '<button type="button" class="pc-x" id="pcClose" aria-label="关闭">×</button></div>';
    html += '<div class="pc-grid">' +
      '<div><b>' + fmt(atk || 0) + '</b><span>攻击</span></div>' +
      '<div><b>' + fmt(hp || 0) + '</b><span>生命</span></div>' +
      '<div><b>' + fmt(def || 0) + '</b><span>防御</span></div>' +
      '<div><b>' + (d ? fmt(d.best || 0) : '—') + '</b><span>最高分</span></div>' +
      '<div><b>' + (d ? (d.tower || 0) + ' 层' : '—') + '</b><span>爬塔</span></div></div>';
    var inRoom = !!(coopRoom && coopRoom.members.some(function (m) { return m.uid === pcUid; }));
    html += '<div class="pc-acts"><button type="button" class="sm" id="pcDm">私聊</button>' +
      '<button type="button" class="sm primary" id="pcInvite"' + (inRoom ? ' disabled' : '') + '>' + (inRoom ? '已在队伍' : '邀请组队') + '</button></div>';
    if (!has) html += '<p class="panel-note" style="margin:8px 2px 0">对方没有云端资料。</p>';
    box.innerHTML = html;
    var cl = box.querySelector('#pcClose'); if (cl) cl.onclick = closePlayerCard;
    var dm = box.querySelector('#pcDm'); if (dm) dm.onclick = function () { closePlayerCard(); chatTab = 'dm'; startDm(pcUid, pcName); };
    var inv = box.querySelector('#pcInvite'); if (inv) inv.onclick = function () { pcInvite(); };
  }
  function closePlayerCard() { if ($('playerCard')) $('playerCard').classList.remove('show'); }
  if ($('playerCard')) $('playerCard').addEventListener('click', function (e) { if (e.target === this) closePlayerCard(); });
  function pcInvite() {
    if (!coopRoom) return toast('先创建或加入一个队伍，才能邀请别人');
    if (coopRoom.members.some(function (m) { return m.uid === pcUid; })) return toast('TA 已经在队伍里');
    if (coopRoom.hostUid !== coopUid) return toast('只有房主能邀请人');
    var meUid = chatMyUid || coopUid || '';
    if (!meUid) return toast('先登录再邀请');
    var txt = '邀请你组队，房间码 ' + coopRoom.code;
    CloudAuth.chatSend(txt, 'dm:' + [meUid, pcUid].sort().join('|')).then(function (r) {
      if (!r || !r.ok) return toast((r && r.msg) || '邀请发送失败');
      toast('已把邀请发到 ' + pcName + ' 的私聊');
      closePlayerCard();
    });
  }
  function joinFromInvite(code) {
    code = String(code || '').toUpperCase();
    if (!code) return;
    if (coopRoom && coopRoom.code === code) { toast('你已经在这个队伍里'); return; }
    var go = function () {
      if ($('chatPage')) $('chatPage').classList.remove('show');
      coopOpen = true; towerViewOpen = false; regionViewId = '';
      openMenu('tower');
      setTimeout(function () { coopApply(code); }, 260);
    };
    if (!coopRoom) { go(); return; }
    askConfirm('先离开当前队伍', '你已在队伍「' + esc(coopRoom.code) + '」，先离开再申请加入 ' + esc(code) + '？', '离开并申请', '算了')
      .then(function (yes) { if (!yes) return; coopLeave(true); go(); });
  }

  /* ===================== 世界频道 ===================== */
  var CHAT_COOL_KEY = 'ls_chat_last', CHAT_GAP = 12;
  var CHAT_PEERS_KEY = 'ls_dm_peers';
  var chatTab = 'world', chatPeer = null, chatMyUid = '';
  var chatPollTimer = 0, chatCoolTick = 0, chatMine = '', chatMaxId = 0;
  var chatAnonId = '', chatLogged = false;
  var CHAT_SEEN_KEY = 'ls_chat_seen';
  function chatSeenId() { try { return parseInt(localStorage.getItem(CHAT_SEEN_KEY) || '0', 10) || 0; } catch (e) { return 0; } }
  function chatMarkSeen(id) { if (id > 0) { try { localStorage.setItem(CHAT_SEEN_KEY, String(id)); } catch (e) {} } }

  /* ===== 组队邀请主动通知 =====
     邀请本质是私聊文本「邀请你组队，房间码 XXXXX」。过去对方必须主动打开聊天→切私聊→点进会话才看得到，
     全局红点又只统计世界频道，所以离线/挂机时完全无感。这里轻量轮询私聊收件箱，识别近期邀请：
       - 胶囊常驻显示「XXX 邀请你组队」并亮红点，首次弹一次 toast；
       - 点胶囊直达该私聊会话（「加入队伍」按钮已在）。
     不弹模态框、不打断挂机/战斗。纯前端，不碰数据库/云端接口/发送逻辑。 */
  var INVITE_SEEN_KEY = 'ls_invite_seen', INVITE_READ_KEY = 'ls_invite_read';
  var inviteSeen = 0, inviteRead = 0, inviteSeenInit = false;
  var pendingInvite = null, invitePollBusy = false;
  try {
    var _sv = localStorage.getItem(INVITE_SEEN_KEY);
    inviteSeenInit = (_sv !== null);
    inviteSeen = parseInt(_sv || '0', 10) || 0;
    inviteRead = parseInt(localStorage.getItem(INVITE_READ_KEY) || '0', 10) || 0;
  } catch (e) {}
  function inviteSeenSet(id) { if (id > inviteSeen) { inviteSeen = id; try { localStorage.setItem(INVITE_SEEN_KEY, String(id)); } catch (e) {} } }
  function inviteReadSet(id) { if (id > inviteRead) { inviteRead = id; try { localStorage.setItem(INVITE_READ_KEY, String(id)); } catch (e) {} } }
  function inviteFresh(t) {
    if (!t) return false;
    var ms = Date.parse(String(t).replace(' ', 'T'));
    var age = Date.now() - ms;
    return isFinite(ms) && age > -60000 && age < 7 * 86400000;
  }
  function pollInvites() {
    if (invitePollBusy || !chatCloudOk() || !chatMyUid || !window.CloudAuth || !CloudAuth.chatInbox) return;
    invitePollBusy = true;
    CloudAuth.chatInbox(chatMyUid).then(function (list) {
      invitePollBusy = false;
      var best = null;
      (list || []).forEach(function (m) {
        if (chatIsSystem(m)) return;
        if (m.uid && String(m.uid) === chatMyUid) return;   /* 自己发的跳过 */
        if (!inviteFresh(m.created_at)) return;
        var iv = /房间码\s*([A-Z0-9]{5})/.exec(String(m.body || ''));
        if (!iv) return;
        var id = m.id || 0;
        if (!best || id > best.id) best = { id: id, uid: m.uid || '', name: m.name || '玩家', code: iv[1], t: m.created_at };
      });
      if (!best) {
        if (pendingInvite) { pendingInvite = null; updateChatPill(null, true); }
        return;
      }
      if (best.id > inviteSeen) {
        /* 首次装机：只把很新的邀请（5 分钟内）当实时邀请弹 toast，旧的不打扰 */
        var freshNow = false;
        if (!inviteSeenInit && best.t) {
          var ms = Date.parse(String(best.t).replace(' ', 'T'));
          freshNow = isFinite(ms) && (Date.now() - ms < 5 * 60000 && Date.now() - ms > -60000);
        }
        inviteSeenSet(best.id);
        pendingInvite = best;
        updateChatPill(null, true);
        if (inviteSeenInit || freshNow) toast(best.name + ' 邀请你组队 · 点聊天条加入');
      } else if (best.id > inviteRead && !pendingInvite) {
        /* 刷新过但还没点进去看：继续亮胶囊提醒，但不重复弹 toast */
        pendingInvite = best;
        updateChatPill(null, true);
      }
    }).catch(function () { invitePollBusy = false; });
  }

  function chatCloudOk() {
    return !!(window.CloudAuth && CloudAuth.isCloud && CloudAuth.isCloud());
  }
  function chatCoolLeft() {
    var t = 0;
    try { t = parseInt(localStorage.getItem(CHAT_COOL_KEY) || '0', 10) || 0; } catch (e) { t = 0; }
    return Math.max(0, CHAT_GAP - Math.floor((Date.now() - t) / 1000));
  }
  function chatMarkSent() { try { localStorage.setItem(CHAT_COOL_KEY, String(Date.now())); } catch (e) {} }
  function chatSyncBtn() {
    var btn = $('chatBtn'), left = chatCoolLeft();
    if (!btn) return;
    btn.disabled = left > 0;
    btn.textContent = left > 0 ? left + 's' : '发送';
  }
  var CHAT_AV_CACHE = {}, chatAvBusy = {}, chatAvRefreshTimer = 0;
  function chatProfileSkin(uid) {
    var p = uid && CHAT_AV_CACHE[uid];
    return p && p.skin ? p.skin : '';
  }
  function chatAvRefresh() {
    if (chatAvRefreshTimer) clearTimeout(chatAvRefreshTimer);
    chatAvRefreshTimer = setTimeout(function () {
      chatAvRefreshTimer = 0;
      if (!$('chatPage') || !$('chatPage').classList.contains('show')) return;
      if (chatTab === 'dm' && !chatPeer) renderDmList();
      else refreshChat();
    }, 140);
  }
  function primeChatAvatars(uids) {
    if (!window.CloudAuth || !CloudAuth.profileGet) return;
    var need = [];
    (uids || []).forEach(function (uid) {
      uid = String(uid || '');
      if (!uid || uid === chatMyUid || uid === chatAnonId || CHAT_AV_CACHE[uid] || chatAvBusy[uid]) return;
      if (need.indexOf(uid) < 0) need.push(uid);
    });
    if (!need.length) return;
    need.slice(0, 8).forEach(function (uid) {
      chatAvBusy[uid] = 1;
      CloudAuth.profileGet(uid).then(function (d) {
        chatAvBusy[uid] = 0;
        CHAT_AV_CACHE[uid] = { skin: (d && d.skin) ? String(d.skin) : '', ts: Date.now() };
        chatAvRefresh();
      }).catch(function () {
        chatAvBusy[uid] = 0;
        CHAT_AV_CACHE[uid] = { skin: '', ts: Date.now() };
      });
    });
  }
  function chatAv(name, uid) {
    var self = (name && chatMine && name === chatMine) ||
      (uid && ((chatMyUid && uid === chatMyUid) || (chatAnonId && uid === chatAnonId)));
    var a = self && typeof avatarGet === 'function' ? avatarGet() : null;
    var emoji = a ? a.e : '', bg = a ? (a.b || '#F3E7CF') : '';
    var skinId = (!self && uid) ? chatProfileSkin(uid) : '';
    if (!emoji) {
      var seed = String(uid || name || '?'), h = 0;
      for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
      var es = (typeof AVA_EMOJI !== 'undefined' ? AVA_EMOJI : ['🙂','😎','🐼','🐸','🦊','💩']);
      var bs = (typeof AVA_BGS !== 'undefined' ? AVA_BGS : ['#F2DFC2','#F7C948','#7EC8E3','#8FD694','#B79CED','#FF8C69']);
      emoji = es[h % es.length];
      bg = bs[(h >>> 5) % bs.length];
    }
    var attr = (!self && uid) ? ' tap" data-uid="' + esc(uid) + '" data-nm="' + esc(name) + '" title="私聊 ' + esc(name) : '';
    if (skinId) {
      var sk = skinById(skinId);
      return '<span class="cav cav-sk' + attr + '" style="background:' + bg + '">' + skinIcon(sk) + '</span>';
    }
    return '<span class="cav' + attr + '" style="background:' + bg + '">' + emoji + '</span>';
  }
  function chatPeers() {
    try { var l = JSON.parse(localStorage.getItem(CHAT_PEERS_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function rememberPeer(p) {
    var l = chatPeers().filter(function (x) { return x.uid !== p.uid; });
    l.unshift({ uid: p.uid, name: p.name });
    if (l.length > 8) l.length = 8;
    try { localStorage.setItem(CHAT_PEERS_KEY, JSON.stringify(l)); } catch (e) {}
  }
  function chatRoomKey() {
    if (chatTab === 'team') return 'team';
    if (chatTab === 'room') return coopRoom ? ('dm:coop:' + coopRoom.code) : null;
    if (chatTab === 'dm') {
      if (!chatPeer) return null;
      var a = chatMyUid || chatAnonId, b = chatPeer.uid;
      return 'dm:' + [a, b].sort().join('|');
    }
    return 'world';
  }
  function syncChatTabs() {
    var tabs = $('chatTabs');
    if (tabs) Array.prototype.forEach.call(tabs.children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-ctab') === chatTab);
    });
    var t = $('chatTitle');
    if (t) {
      var label = chatTab === 'world' ? '世界频道' : chatTab === 'team' ? '招募' :
        chatTab === 'room' ? ('队伍频道' + (coopRoom ? ' · ' + coopRoom.code : '')) :
        (chatPeer ? '私聊 · ' + chatPeer.name : '私聊会话');
      var lead = t.querySelector('svg');
      t.textContent = label;
      if (lead) t.insertBefore(lead, t.firstChild);
    }
    var inp = $('chatInput');
    if (inp) inp.placeholder = chatTab === 'team' ? '发个招募：缺 2 人 · 刷下水道…' :
      chatTab === 'room' ? (coopRoom ? '只有队伍里的人能看到…' : '先创建或加入一个队伍') :
      chatTab === 'dm' ? (chatPeer ? '和 ' + chatPeer.name + ' 说点什么…' : '先选一个会话') : '说点什么…';
  }
  function startDm(uid, name) {
    if (!uid || !name) return;
    if (uid === chatMyUid) return toast('这是你自己');
    chatPeer = { uid: uid, name: name };
    rememberPeer(chatPeer);
    chatTab = 'dm';
    syncChatTabs();
    refreshChat(true);
    toast('私聊 · ' + name);
  }
  var dmInboxOn = false;
  function pullChatInbox(cb) {
    if (dmInboxOn || !chatMyUid || !window.CloudAuth || !CloudAuth.chatInbox) { if (cb) cb(false); return; }
    dmInboxOn = true;
    CloudAuth.chatInbox(chatMyUid).then(function (list) {
      dmInboxOn = false;
      var before = JSON.stringify(chatPeers()), changed = false;
      (list || []).forEach(function (m) {
        var room = String(m.room || '');
        if (room.indexOf('dm:') !== 0 || room.indexOf('dm:coop:') === 0) return;
        if (chatIsSystem(m)) return;   /* 系统事件不进私聊会话列表 */
        var other = room.slice(3).split('|').filter(function (x) { return x && x !== chatMyUid; })[0];
        if (!other || !m.name) return;
        var have = chatPeers().some(function (p) { return p.uid === other; });
        if (!have) { rememberPeer({ uid: other, name: m.name }); changed = true; }
      });
      if (changed && JSON.stringify(chatPeers()) !== before) { if (cb) cb(true); }
      else if (cb) cb(false);
    }).catch(function () { dmInboxOn = false; if (cb) cb(false); });
  }
  function renderDmList() {
    var box = $('chatList');
    if (!box) return;
    pullChatInbox(function (changed) { if (changed && chatTab === 'dm' && !chatPeer) renderDmList(); });
    var peers = chatPeers();
    primeChatAvatars(peers.map(function (p) { return p.uid; }));
    box.innerHTML = '<div class="chat-note">私聊记录</div>' + (peers.length ? '<div class="dm-list">' + peers.map(function (p) {
        return '<div class="dm-item" data-dm="' + esc(p.uid) + '" data-nm="' + esc(p.name) + '">' +
          chatAv(p.name, p.uid) + '<b>' + esc(p.name) + '</b><span style="color:#A8763E">进入 ›</span></div>';
      }).join('') + '</div>' : '');
    Array.prototype.forEach.call(box.querySelectorAll('.dm-item'), function (el) {
      el.onclick = function () { startDm(el.getAttribute('data-dm'), el.getAttribute('data-nm')); };
    });
  }
  function chatTime(t) {
    var s = String(t || '');
    var m = /(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s);
    if (!m) return '';
    var now = new Date();
    var sameDay = (+m[1] === now.getFullYear() && +m[2] === now.getMonth() + 1 && +m[3] === now.getDate());
    var hhmm = m[4] + ':' + m[5];
    if (sameDay) return hhmm;
    var yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (+m[1] === yest.getFullYear() && +m[2] === yest.getMonth() + 1 && +m[3] === yest.getDate()) return '昨天 ' + hhmm;
    return (+m[2]) + '-' + (+m[3]) + ' ' + hhmm;
  }
  function chatIsSystem(m) { return !!(m && m.kind === 'system'); }
  function chatBubbles(list) {
    if (!list.length) return '<div class="chat-note">还没人说话，来第一句？</div>';
    primeChatAvatars(list.filter(function (m) { return !chatIsSystem(m); }).map(function (m) { return m.uid; }));
    /* 一堆历史邀请只让最新那条能点，旧的留文字，免得点进过期房 */
    var lastIv = 0;
    list.forEach(function (m) {
      if (chatIsSystem(m)) return;
      if (/房间码\s*[A-Z0-9]{5}/.test(m.body || '')) lastIv = Math.max(lastIv, m.id || 0);
    });
    return list.map(function (m) {
      /* 系统事件：居中提示条，不显示头像、不可点资料卡、不可私聊、不带加入按钮 */
      if (chatIsSystem(m)) {
        return '<div class="cm-system"><div class="cbd"><span class="ctx">' + esc(m.body) + '</span><i class="ct">' + chatTime(m.t) + '</i></div></div>';
      }
      /* 登录后把本机匿名期发的消息归到自己名下，看起来不割裂 */
      var mine = chatLogged && chatAnonId && m.uid === chatAnonId;
      var nm = mine ? chatMine : m.name;
      var self = nm === chatMine;
      return '<div class="cm' + (self ? ' me' : '') + '">' + chatAv(nm, self ? '' : (m.uid || '')) +
        '<div class="cbd"><span class="cnm"><button type="button" class="cnm-btn" data-pc="' + esc(self ? '' : (m.uid || '')) + '" data-nm="' + esc(nm) + '">' + esc(nm) + '</button><i class="ct">' + chatTime(m.t) + '</i></span>' +
        '<span class="ctx">' + esc(m.body) + '</span>' +
        (function () { var iv = /房间码\s*([A-Z0-9]{5})/.exec(m.body || ''); return (iv && (m.id || 0) === lastIv) ? '<button type="button" class="chat-join" data-joinroom="' + iv[1] + '">加入队伍</button>' : ''; })() +
        '</div></div>';
    }).join('');
  }
  function esc(t) {
    return String(t || '').replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  var chatBootTry = 0;
  function refreshChat(scroll) {
    if (!chatCloudOk()) {
      if (chatBootTry < 8) { chatBootTry++; setTimeout(function () { refreshChat(); }, 1200); }
      return;
    }
    var room = chatRoomKey();
    if (!room) {
      if (chatTab === 'room') {
        var rb = $('chatList');
        if (rb) rb.innerHTML = '<div class="chat-note">队伍频道仅队内可见</div>';
        return;
      }
      renderDmList(); return;       /* 私聊还没选人：先列会话 */
    }
    chatBootTry = 0;
    CloudAuth.chatList(30, room).then(function (list) {
      list = (list || []).slice().sort(function (a, b) { return (a.id || 0) - (b.id || 0); });
      var box = $('chatList');
      if (box) {
        var atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
        box.innerHTML = (chatTab === 'dm' && chatPeer ? '<span class="dm-back" id="dmBack">‹ 会话列表</span>' : '') +
          chatBubbles(list);
        if (scroll || atBottom || chatTab === 'dm') {
          box.scrollTop = box.scrollHeight;
          setTimeout(function () { if (box.isConnected) box.scrollTop = box.scrollHeight; }, 60);
        }
        Array.prototype.forEach.call(box.querySelectorAll('.cnm-btn'), function (el) {
          el.onclick = function () { openPlayerCard(el.getAttribute('data-pc'), el.getAttribute('data-nm')); };
        });
        Array.prototype.forEach.call(box.querySelectorAll('[data-joinroom]'), function (el) {
          el.onclick = function () { joinFromInvite(el.getAttribute('data-joinroom')); };
        });
        Array.prototype.forEach.call(box.querySelectorAll('.cav[data-uid]'), function (el) {
          el.onclick = function () { startDm(el.getAttribute('data-uid'), el.getAttribute('data-nm')); };
        });
        var bk = $('dmBack');
        if (bk) bk.onclick = function () { chatPeer = null; syncChatTabs(); renderDmList(); };
      }
      if (chatTab === 'world') {
        chatMaxId = list.length ? list[list.length - 1].id : 0;
        try { updateChatPill(list); } catch (e) {}
        var dot = $('ceDot');
        if (dot) {
          var unread = chatMaxId > chatSeenId() && chatMaxId > 0;
          dot.classList.toggle('on', unread && !$('chatPage').classList.contains('show'));
        }
      }
    });
  }
  function chatSyncWho(w) {
    var el = $('chatWho');
    if (!el || !w) return;
    var logged = String(w.uid || '').indexOf('u:') === 0;
    el.className = 'chat-who' + (logged ? '' : ' anon');
    el.innerHTML = '你：' + esc(w.name) + (logged ? '' : '<i> 未登录</i>');
  }
  /* 统一的“等登录态就绪”门：聊天、排行榜、设置都先过这道，
     否则自动登录还没回来时打开面板，会误显示“未登录” */
  function ensureLoggedIn(cb) {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    if (m || !window.CloudAuth) return cb(!!m);
    var cred = CloudAuth.savedCred && CloudAuth.savedCred();
    if (!cred) return cb(false);
    if (typeof refreshUser === 'function') refreshUser();   /* 先显示“恢复中”*/
    CloudAuth.login(cred.u, cred.p, true).then(function (r) {
      var ok = !!(r && r.ok);
      if (ok) { if (typeof refreshUser === 'function') refreshUser(); refreshChatWho(); }
      cb(ok);
    }).catch(function () { cb(false); });
  }
  function ensureChatIdentity(cb) { ensureLoggedIn(function () { cb(); }); }
  function refreshChatWho() {
    if (!$('chatPage').classList.contains('show') || !chatCloudOk()) return;
    window.CloudAuth.chatSelf().then(function (w) {
      chatMine = w.name; chatAnonId = w.anonId || ''; chatMyUid = w.uid || ''; chatLogged = !!w.logged;
      chatSyncWho(w);
    }).catch(function () {});
  }
  function openChat() {
    $('chatPage').classList.add('show');
    if (window.__gdHold) window.__gdHold(true);
    ensureChatIdentity(function () {
      if (!chatCloudOk()) return;
      CloudAuth.chatSelf().then(function (w) {
        chatMine = w.name;
        chatAnonId = w.anonId || '';
        chatMyUid = w.uid || '';
        chatLogged = !!w.logged;
        chatSyncWho(w);
        /* 有组队邀请：直达该私聊会话，玩家立刻看到「加入队伍」按钮 */
        if (pendingInvite) {
          var iv = pendingInvite;
          inviteReadSet(iv.id);
          pendingInvite = null;
          chatTab = 'dm';
          startDm(iv.uid, iv.name);
        } else syncChatTabs();
        refreshChat();
      });
    });
    $('ceDot').classList.remove('on');
    if ($('chatPeek')) $('chatPeek').classList.remove('unread', 'invited');
    chatSyncBtn();
    refreshChat(true);
    clearInterval(chatPollTimer);
    chatPollTimer = setInterval(function () {
      if (!document.hidden && $('chatPage').classList.contains('show')) refreshChat();
    }, 8000);
  }
  function closeChat() {
    $('chatPage').classList.remove('show');
    if (window.__gdHold) window.__gdHold(false);
    chatMarkSeen(chatMaxId);
    clearInterval(chatPollTimer);
    refreshChat();
  }
  $('chatPeek').addEventListener('click', openChat);
  $('chatClose').addEventListener('click', closeChat);
  $('chatPage').addEventListener('click', function (e) {
    if (e.target === this) closeChat();
  });
  $('chatInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); $('chatBtn').click(); }
  });
  $('chatBtn').addEventListener('click', function () {
    if (chatCoolLeft() > 0) return;
    var v = ($('chatInput').value || '').trim();
    if (!v) { toast('先说点什么'); return; }
    var room = chatRoomKey();
    if (!room) { toast('先在上面选一个私聊对象'); return; }
    $('chatBtn').disabled = true;
    $('chatBtn').textContent = '…';
    CloudAuth.chatSend(v, room).then(function (r) {
      if (r.ok) {
        $('chatInput').value = '';
        chatMine = r.name || chatMine;
        if (chatCloudOk()) CloudAuth.chatSelf().then(chatSyncWho);
        chatMarkSent();
        refreshChat(true);
      } else {
        toast(r.msg || '发送失败');
      }
      chatSyncBtn();
    });
  });
  (function () {
    var tabs = $('chatTabs');
    if (!tabs) return;
    Array.prototype.forEach.call(tabs.children, function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ctab');
        if (id === chatTab && id === 'dm') chatPeer = null;   /* 再点一次私聊＝回到列表 */
        chatTab = id;
        syncChatTabs();
        refreshChat(true);
      };
    });
  })();
  $('chatWho').addEventListener('click', function () {
    if (!this.classList.contains('anon')) return;
    closeChat();
    var btn = $('login');
    if (btn) btn.click();
  });
  $('chatInput').addEventListener('input', function () {
    if ($('chatBtn').textContent === '…') chatSyncBtn();
  });
  chatCoolTick = setInterval(chatSyncBtn, 1000);
  CloudAuth.chatSelf && CloudAuth.chatSelf().then(function (w) {
    chatMine = w.name; chatAnonId = w.anonId || ''; chatLogged = !!w.logged;
    chatMyUid = w.uid || '';   /* 组队邀请轮询需要自己的 uid，不必等打开聊天 */
    chatSyncWho(w);
    pollInvites();
  });
  setTimeout(function () { refreshChat(); }, 900);
  setInterval(function () { if (document.hidden || $('chatPage').classList.contains('show')) return; refreshChat(); }, 12000);

  /* 底栏聊天条：平时只显示最新一条，点开展开完整频道 */
  var chatPillHasMsg = false;
  function updateChatPill(list, force) {
    var el = $('chatPeekTxt');
    var pill0 = $('chatPeek');
    if (!el || !pill0) return;
    var open = $('chatPage') && $('chatPage').classList.contains('show');
    /* 组队邀请优先：常驻显示邀请人，红点强提醒，不被世界频道最新一条覆盖 */
    if (pendingInvite && !open) {
      chatPillHasMsg = true;
      pill0.classList.remove('empty');
      pill0.classList.add('unread', 'invited');
      var itxt = pendingInvite.name + ' 邀请你组队 · 点开加入';
      if (el.textContent !== itxt) el.textContent = itxt;
      var idot = $('ceDot'); if (idot) idot.classList.add('on');
      return;
    }
    pill0.classList.remove('invited');
    if (!list || !list.length) { if (!chatPillHasMsg && !force) pill0.classList.add('empty'); return; }
    chatPillHasMsg = true;
    pill0.classList.remove('empty');
    var m = list[list.length - 1];
    var txt = (m.name || '路人') + '：' + String(m.body || '');
    if (txt !== el.textContent) el.textContent = txt.slice(0, 46);
    var pill = $('chatPeek');
    var unread = chatMaxId > chatSeenId() && chatMaxId > 0 && !open;
    if (pill) pill.classList.toggle('unread', unread);
    var dot = $('ceDot');
    if (dot) dot.classList.toggle('on', unread);
  }
  setInterval(updateChatPill, 4000);
  setInterval(pollInvites, 15000);
  setTimeout(pollInvites, 2600);

  /* 点左下角后勤便灵 → 进便灵面板，直接看当前出战便灵的属性与后勤技能 */
  $('helper').addEventListener('click', function () {
    spiritDetail = curSkin;
    openMenu('skin');
    toast('便灵的后勤技能都在这里');
  });
  function closeMenuInternal(backToHistory) {
    var wasHistory = menuHistoryActive;
    menuHistoryActive = false;
    $('menuOverlay').classList.remove('show');
    equipPopSlot = null;
    if (window.__gdHold) window.__gdHold(false);
    updBattleMini();
    renderLive();
    paintTabs();
    if (backToHistory && wasHistory) {
      try { history.back(); } catch (e) {}
    }
  }
  $('menuClose').onclick = function () { closeMenuInternal(true); };
  $('menuOverlay').addEventListener('click', function (e) { if (e.target === this) closeMenuInternal(true); });
  window.addEventListener('popstate', function () {
    if ($('menuOverlay') && $('menuOverlay').classList.contains('show')) closeMenuInternal(false);
  });
  (function bindMenuSwipe() {
    var head = document.querySelector('.menu-head');
    if (!head) return;
    var startY = null;
    head.addEventListener('touchstart', function (e) {
      startY = e.touches.length === 1 ? e.touches[0].clientY : null;
    }, { passive: true });
    head.addEventListener('touchend', function (e) {
      if (startY == null) return;
      var y = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : startY;
      if (y - startY > 70) closeMenuInternal(true);
      startY = null;
    }, { passive: true });
  })();
  function showBagItem(id) {
    var d = bagDef(id);
    if (!d || (d.equip ? bagShowCount(id) : bagCount(id)) <= 0) return;
    bagDetailId = null;
    bagPopId = id;
    bagPopQty = 1;
    renderBagPanel();
  }
  $('bagBody').addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('bag-pop-mask')) {
      bagPopId = null; bagPopQty = 1; renderBagPanel(); return;
    }
    var popClose = t.closest ? t.closest('[data-bagpop-close]') : null;
    if (popClose) { bagPopId = null; bagPopQty = 1; renderBagPanel(); return; }
    var pg = t.closest ? t.closest('[data-panel-go]') : null;
    if (pg) { openMenu(pg.getAttribute('data-panel-go')); return; }
    var back = t.closest ? t.closest('[data-bag-back]') : null;
    if (back) { bagDetailId = null; renderBagPanel(); return; }
    var useBtn = t.closest ? t.closest('[data-bag-use]') : null;
    if (useBtn) { useBagItem(useBtn.getAttribute('data-bag-use')); return; }
    var upBtn = t.closest ? t.closest('[data-bagpop-up]') : null;
    if (upBtn) { openEquipUp(upBtn.getAttribute('data-bagpop-up')); return; }
    var goEquip = t.closest ? t.closest('[data-bag-equip]') : null;
    if (goEquip) {
      equipSlot = goEquip.getAttribute('data-bag-equip');
      bagDetailId = null;
      openMenu('equip');
      return;
    }
    var slot = t.closest ? t.closest('[data-item]') : null;
    if (slot) showBagItem(slot.getAttribute('data-item'));
  });
  $('bagBody').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var slot = e.target.closest ? e.target.closest('[data-item]') : null;
    if (slot) { e.preventDefault(); showBagItem(slot.getAttribute('data-item')); }
  });

  /* ============================================================
     12.5 支持作者（打赏入口：配置来自 config.js 的 SUPPORT）
     ============================================================ */
  var SUP = (window.LS_CONFIG && window.LS_CONFIG.SUPPORT) || {};
  function supEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var supBtn = $('supportBtn');
  if (supBtn && SUP.ENABLED === false) supBtn.style.display = 'none';
  if (supBtn) supBtn.onclick = function () {
    var html = '';
    if (SUP.AFDIAN) {
      html += '<a class="support-main" href="' + supEsc(SUP.AFDIAN) + '" target="_blank" rel="noopener">🙏 去爱发电支持作者</a>';
    }
    var qrs = '';
    if (SUP.WECHAT_QR) {
      qrs += '<div class="support-qr"><img src="' + supEsc(SUP.WECHAT_QR) + '" alt="微信收款码"><b>微信</b><small>长按保存 / 截图扫码</small></div>';
    }
    if (SUP.ALIPAY_QR) {
      qrs += '<div class="support-qr"><img src="' + supEsc(SUP.ALIPAY_QR) + '" alt="支付宝收款码"><b>支付宝</b><small>长按保存 / 截图扫码</small></div>';
    }
    if (qrs) html += '<div class="support-qrs">' + qrs + '</div>';
    if (!html) html = '<div class="support-empty">作者还没设置收款方式～<br>把游戏分享给朋友，就是最大的支持！</div>';
    $('supportNote').textContent = SUP.NOTE || '如果玩得开心，欢迎支持一下作者～';
    $('supportBody').innerHTML = html;
    $('supportOverlay').classList.add('show');
  };
  $('supportClose').onclick = function () { $('supportOverlay').classList.remove('show'); };
  $('supportOverlay').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('show'); });

  /* ============================================================
     12.6 内嵌广告位（配置来自 config.js 的 ADS）
     ============================================================ */
  var ADS = (window.LS_CONFIG && window.LS_CONFIG.ADS) || {};
  var adBurstCount = 0, adAfterClose = null;
  var AD_OPEN_KEY = 'ls_ad_open_shown';
  function adValid(cfg) { return ADS.ENABLED !== false && !!(cfg && cfg.IMAGE); }
  function adDismiss() {
    $('adOverlay').classList.remove('show');
    var f = adAfterClose; adAfterClose = null;
    if (f) f();
  }
  function showAd(cfg, fallbackClose) {
    if (!adValid(cfg) || $('adOverlay').classList.contains('show')) return false;
    $('adTitle').textContent = cfg.TITLE || '赞助';
    $('adText').textContent = cfg.TEXT || '';
    var img = $('adImg');
    img.onerror = function () { this.style.display = 'none'; };
    img.style.display = ''; img.src = cfg.IMAGE;
    var link = $('adLink');
    if (cfg.LINK) { link.href = supEsc(cfg.LINK); link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener'); }
    else { link.removeAttribute('href'); link.removeAttribute('target'); }
    $('adClose').textContent = cfg.CLOSE_TEXT || fallbackClose || '跳过';
    $('adOverlay').classList.add('show');
    return true;
  }
  $('adClose').onclick = adDismiss;
  $('adOverlay').addEventListener('click', function (e) { if (e.target === this) adDismiss(); });

  /* ============================================================
     12.7 .110 激励视频变现：平台适配层
     微信小游戏环境 → wx.createRewardedVideoAd（isEnded 才发奖）
     普通 H5 → 演示模式（倒计时完成后才能领取，防秒点）
     账号/广告位到位后：config.js 配 ADS.REWARD_UNITS + ADS.REWARD_ENABLED 即可切真实
     ============================================================ */
  var REWARD_UNITS = ADS.REWARD_UNITS || {};       /* { wish:'adunit-...', ... } */
  var REWARD_ENABLED = ADS.REWARD_ENABLED !== false;  /* 演示/真实广告总开关 */
  var wxRewardAds = {};                             /* slotId -> wx rewardedVideoAd 实例 */
  var tapRewardAd = null;                           /* TapTap H5：全局单例 */
  var rewardAdLastErr = 0;                          /* 归一化后的最近广告错误码，便于真机排查 */
  var tapAdReady = false;                           /* onLoad 已到：素材就绪，可立即 show */
  var rewardAdBusy = false;                         /* 播放/加载中锁：防连点触发 2004/2005 频控 */
  function hasWxRewardAd() {
    return typeof wx !== 'undefined' && wx && typeof wx.createRewardedVideoAd === 'function';
  }
  function hasTapRewardAd() {
    return typeof tap !== 'undefined' && tap && typeof tap.createRewardedVideoAd === 'function';
  }
  function hasRealRewardAd() {
    if (hasTapRewardAd()) return true;              /* H5 小游戏无需广告位 ID */
    if (!hasWxRewardAd()) return false;
    return !!(REWARD_UNITS.wish || REWARD_UNITS.idle || REWARD_UNITS.revive || REWARD_UNITS.signin);
  }
  function wxRewardAdFor(slotId) {
    if (!hasWxRewardAd()) return null;
    if (wxRewardAds[slotId]) return wxRewardAds[slotId];
    var unitId = REWARD_UNITS[slotId];
    if (!unitId) return null;                       /* 没配广告位就不走真实，避免报错 */
    try {
      var ad = wx.createRewardedVideoAd({ adUnitId: unitId });
      wxRewardAds[slotId] = ad;
      return ad;
    } catch (e) { return null; }
  }
  function tapRewardAdFor() {
    if (!hasTapRewardAd()) return null;
    if (tapRewardAd) return tapRewardAd;
    try {
      /* H5 / TapTap 制造无需广告位 ID；单例，多次 create 返回同一实例 */
      tapRewardAd = tap.createRewardedVideoAd({ orientation: 'portrait' });
    } catch (e) { return null; }
    /* 官方：实例创建后会自动拉取素材，onLoad 到达即可 show。
       只绑一次常驻监听（单例），别在每次播放时重复注册。 */
    if (tapRewardAd.onLoad) tapRewardAd.onLoad(function () { tapAdReady = true; });
    return tapRewardAd;
  }
  /* 统一工厂：TapTap 容器优先，避免审核/玩家看到演示层；否则按广告位走微信 */
  function rewardAdFor(slotId) {
    return tapRewardAdFor() || wxRewardAdFor(slotId);
  }
  /* 进游戏就创建实例触发自动拉素材，把等素材的时间从「点击后」挪到「进游戏后」。
     不做主动 load()：官方创建即自动拉取，重复 load 可能触发 2004/2005 频控。 */
  function rewardAdWarmup() {
    if (hasTapRewardAd()) tapRewardAdFor();
  }
  var rewardDemoTimer = null;
  function rewardDemoClose() {
    if (rewardDemoTimer) { clearInterval(rewardDemoTimer); rewardDemoTimer = null; }
    var ov = $('rewardOverlay'); if (ov) ov.classList.remove('show');
  }
  function rewardDemoPlay(slot, onComplete) {
    var ov = $('rewardOverlay'); if (!ov) { onComplete(false); return; }
    var name = $('rewardDemoName'), tip = $('rewardDemoTip'), btn = $('rewardDemoClaim');
    if (name) name.textContent = slot.name;
    if (tip) tip.textContent = '视频播放中 · 请稍候';
    if (btn) { btn.disabled = true; btn.textContent = '播放中…'; }
    ov.classList.add('show');
    var sec = 5;                                    /* 演示观看时长，防秒点 */
    if (tip) tip.textContent = '视频播放中 · ' + sec + ' 秒后可领取';
    rewardDemoTimer = setInterval(function () {
      sec--;
      if (sec > 0) { if (tip) tip.textContent = '视频播放中 · ' + sec + ' 秒后可领取'; return; }
      clearInterval(rewardDemoTimer); rewardDemoTimer = null;
      if (tip) tip.textContent = '观看完成 · 可以领取了';
      if (btn) { btn.disabled = false; btn.textContent = '领取奖励'; }
    }, 1000);
    btn.onclick = function () {
      if (btn.disabled) return;
      rewardDemoClose();
      onComplete(true);
    };
  }
  /* 统一入口：播放激励视频；只有确认看完才回调 credited=true */
  function rewardAdPlay(slotId, onDone) {
    /* 官方错误码 2004/2005 = 频控或重复调用：点一下没反应就连点是卡顿的主因之一 */
    if (rewardAdBusy) { onDone(false, '广告正在加载，稍等一下'); return; }
    var slot = rewardSlot(slotId);
    if (!slot || !REWARD_ENABLED) { onDone(false, '暂不可用'); return; }
    if (rewardAdLeft(slotId) <= 0) { onDone(false, '今日次数已用完，明天再来'); return; }
    /* 签到翻倍前置：今天必须已签到 */
    if (slotId === 'signin' && (signin.last !== todayKey() || signin.days < 1)) {
      onDone(false, '今天还没签到，先领签到再来翻倍'); return;
    }
    var finish = function (credited) {
      if (!credited) { onDone(false, '未看完视频，奖励未发放'); return; }
      if (!rewardAdConsume(slotId)) { onDone(false, '今日次数已用完'); return; }
      var got = rewardGrant(slotId);
      if (got === '__NEED_SIGNIN__') { onDone(false, '今天还没签到，先领签到再来翻倍'); return; }
      if (!got) { onDone(false, '发放失败，请重试'); return; }
      persist(); renderSkins(); renderBagPanel(); renderTaskPanel(); renderStatPanel(); renderLive(); updateRailTaskCount();
      sfxUnlock();
      onDone(true, got);
    };
    var ad = rewardAdFor(slotId);
    if (ad) {
      /* 平台真实激励视频（微信小游戏 / TapTap H5 小游戏同构） */
      rewardAdBusy = true;
      var release = function () { rewardAdBusy = false; };
      var closeHandler = null, settled = false;
      var errorHandler = null;
      closeHandler = function (res) {
        if (settled) return;
        settled = true;
        release();
        if (ad.offClose) ad.offClose(closeHandler);
        if (ad.offError && errorHandler) ad.offError(errorHandler);
        finish(!!(res && res.isEnded));
      };
      if (ad.onClose) ad.onClose(closeHandler);
      var fail = function () {
        if (settled) return;
        settled = true;
        release();
        if (ad.offClose && closeHandler) ad.offClose(closeHandler);
        if (ad.offError && errorHandler) ad.offError(errorHandler);
        onDone(false, '广告暂时不可用，请稍后再试');
      };
      if (ad.onError) {
        /* 具名 + offError 解绑：单例复用时不再逐次累积监听 */
        errorHandler = function (err) {
          /* 端侧错误码归一：iOS errCode 为字符串，Android/PC 为数字且 errno=-1 */
          var n = Number(err && (err.errCode != null ? err.errCode : err.errno));
          if (!isNaN(n)) rewardAdLastErr = n;
          tapAdReady = false;
          if (!settled) fail();
        };
        ad.onError(errorHandler);
      }
      var showNow = function () {
        var p = ad.show();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            tapAdReady = false;
            if (ad.load && typeof ad.load === 'function') {
              var lp = ad.load();
              if (lp && typeof lp.then === 'function') lp.then(function () { return ad.show(); })['catch'](fail);
              else fail();
            } else fail();
          });
        }
      };
      if (tapAdReady || !hasTapRewardAd()) {
        showNow();                                  /* 预热已完成：点击即播，无等待 */
      } else {
        /* 预热还没回来：给明确反馈，素材到位再 show，别表现为「点了没反应」 */
        toast('广告加载中，稍等一下…');
        var lp = ad.load && ad.load();
        if (lp && typeof lp.then === 'function') lp.then(function () { return showNow(); })['catch'](fail);
        else showNow();
      }
    } else {
      /* H5 演示模式 */
      rewardDemoPlay(slot, finish);
    }
  }
  $('rewardDemoCancel').onclick = rewardDemoClose;
  $('rewardOverlay').addEventListener('click', function (e) { if (e.target === this) rewardDemoClose(); });
  (function () {
    var el = $('adBanner'), cfg = ADS.BANNER;
    if (!adValid(cfg)) { el.style.display = 'none'; return; }
    el.innerHTML = '<img src="' + supEsc(cfg.IMAGE) + '" alt="广告">' +
      (cfg.TEXT ? '<span class="ab-text">' + supEsc(cfg.TEXT) + '</span>' : '');
    if (cfg.LINK) { el.href = supEsc(cfg.LINK); el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
    el.style.display = 'block';
  })();

  /* ============================================================
     13. 启动
     ============================================================ */
  /* 手机长按不选中文字 / 不弹 iOS 菜单（输入框除外） */
  document.addEventListener('selectstart', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.preventDefault) e.preventDefault();
  });

  /* iOS 长按会弹富文本选择：游戏舞台内吞掉 touchstart 默认行为，别影响按压 */
  (function () {
    var st = $('stage');
    if (!st) return;
    st.addEventListener('touchstart', function (e) {
      var t = e.target;
      /* 小屎崽 / 频道入口是点按目标，别把它们的 click 一起吞掉 */
      if (t && t.closest && t.closest('.helper, .burst-btn, .side-rail, .battle-mini')) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    st.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  })();
  document.addEventListener('contextmenu', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    e.preventDefault();
  });

  rarEl = $('rarFx');
  gglEl = $('groundGlow');
  $('poop').innerHTML = charMarkup() + liveMarkup(skinById(curSkin));
  /* 主体纯色填充（不用渐变）：渐变在软体缩放时会随每层包围盒重算，看着会跳 */
  buildRig();
  applySkin(false);
  fitCanvas();
  loadSave();
  offlineReportBegin();                   /* 本次离线纪事归档窗口：从上次挂机/探索时间开始 */
  /* 老玩家已经有存货：不需要「这里按住」的提示，环直接淡下去 */
  (function () {
    var h = $('hint');
    if (h && (bag > 0 || toilet > 0)) h.classList.add('learned');
  })();
  buildRail();                          /* 存档读完后按已解锁技术渲染导航 */
  setInterval(craftTick, 400);           /* 制作队列按时间推进 */
  setInterval(renderLive, 1000);         /* 首页「进行中」刷新 */
  tutInit();                            /* 新手引导：老玩家按存档自动跳过 */
  /* 离线补算延到云端同步完成：登录态没就绪时结算会把收益吃掉、账号信息也是空的 */
  var offlineRes = { made: 0, deferred: true };
  exploreSettleOffline(Date.now(), true); /* 探索离线补算：只结算普通事件，不离线打 Boss */
  exploreResumeFromSave();               /* 上次在探索中刷新/关闭：按存档续跑 */
  pumpCraftPlan();                       /* 上次留下的自动制作计划：队列空闲时续跑 */
  restorePile();
  setInterval(coopCheckRevive, 5000);    /* 组队复活倒计时检查：每 5 秒一次 */
  /* 离线卡与代挤动画在 bootGate 打开后统一补，见 bootGateThen */
  function settleOfflineAfterBoot() {
    var autoFrom = lastAutoAt;
    var res = settleAuto();
    /* .119 回归资格必须在 settleAuto 改写 lastAutoAt 之前用它的 awayMs 判定，别用墙钟重算 */
    var pend = returnGiftOnBoot(res.awayMs);
    if (pend) { persist(); setTimeout(function () { toast('欢迎回来 · 回归礼包已放到「每日任务」'); }, 1500); }
    if (res.made > 0) { helperPop('💪'); applyAuto(res, true); }
    if (res.awayMs >= 60000 || res.made > 0 || res.clamped || res.full || res.paused) {
      var parts = ['离线 ' + fmtAway(res.awayMs), '计入 ' + fmtAway(res.countedMs), '自动产出 ' + fmt(res.made) + ' 坨'];
      if (res.clamped) parts.push('已达 ' + fmtCap(res.capMs) + ' 上限');
      if (res.full) parts.push('容器已满，暂停产出');
      if (res.clipped) parts.push('背包已满，零散收益未保留');
      if (res.paused) parts.push('便灵未就位或引导未完成，本次未产出');
      var aEv = eventPush('auto', '离线自动产出', parts.join(' · '),
        { made: res.made, awayMs: res.awayMs, countedMs: res.countedMs, clamped: !!res.clamped, full: !!res.full, clipped: !!res.clipped, paused: !!res.paused },
        'auto:' + autoFrom + ':' + res.awayMs);
      offlineReportAdd('auto', eventRecordEntry(aEv));
    }
    lastOfflineRes = res;
    renderOfflineCard();
    maybeShowOfflineCard(res);        /* 离线归来：结算卡统一交代时长/产量/上限 */
    offlineReportFinish(res);         /* 写入本次离线纪事，再落盘 */
    renderOfflineCard();              /* 归档数量在卡片上同步刷新 */
  }
  $('autoToggle').addEventListener('click', function () {
    autoOn = !autoOn;
    if (autoOn) settleAuto(); else { holdSince = Date.now(); persist(); }
    render();
    toast(autoOn ? '自动产出已开' : '自动产出已关');
  });
  setInterval(autoTick, 1000);          /* 墙钟轮询，后台标签页被节流也不影响补算 */
  requestAnimationFrame(tick);
  window.addEventListener('resize', function () { fitCanvas(); });
  window.addEventListener('orientationchange', function () { setTimeout(fitCanvas, 180); });

  /* 云端 SDK 异步加载：首屏不等 CDN，SDK 就绪后补启用云账号 */
  var autoLoginTried = false;
  function tryAutoLogin(cred) {
    if (!cred || autoLoginTried || !window.CloudAuth) return;
    autoLoginTried = true;
    var epoch = resetEpoch, hadMe = !!window.CloudAuth.me();
    /* .115 L2：有限次退避重试，覆盖 SDK 刚就绪 / 网络抖动导致的单次重登失败 */
    function attempt(k) {
      function again(k2, res) {
        if (k2 <= 1) return Promise.resolve(res || { ok: false, msg: '网络异常' });
        return new Promise(function (r) { setTimeout(r, 700 * (4 - k2)); })
          .then(function () { return attempt(k2 - 1); });
      }
      return window.CloudAuth.login(cred.u, cred.p, true).then(function (res) {
        if (res && res.ok) return res;
        var hard = res && (res.msg === '密码错误' || res.msg === '用户不存在');
        return hard ? res : again(k, res);
      }, function () { return again(k, null); });
    }
    attempt(3).then(function (res) {
      if (epoch !== resetEpoch) {
        /* 重置期间登录完成：只清云榜，绝不能把旧分数拉回来 */
        if (res.ok && window.CloudAuth.resetBest) window.CloudAuth.resetBest(res.me.user);
        return;
      }
      if (res.ok) {
        refreshUser();
        setTimeout(function () { profileSoon(true); }, 800);
        /* 重登成功先补拉一次云存档：刷新后匿名 uid 变了，早先的启动拉档会被 RLS 挡成空档 */
        var saveP = doCloudPull(res.me.user, true);
        var syncP = hadMe ? Promise.resolve() : pullCloudBest(res.me);
        Promise.all([saveP, syncP]).then(function () { bootGateResolve(); }, function () { bootGateResolve(); });
      } else if (res.msg === '密码错误' || res.msg === '用户不存在') {
        bootGateResolve();
        window.CloudAuth.clearCred();
        if (!hadMe) toast('记住的账号已失效，请重新登录');
      }
      /* 网络类错误保留凭据，下次启动再试 */
      if (!res.ok) bootGateResolve();
    }, function () { bootGateResolve(); });
  }
  function pullCloudBest(m) {
    var epoch = resetEpoch;
    /* 排行榜只用于显示，不能决定首屏闸门：拉档没完成就放人，会看到「累计便便 0」一闪。
       闸门一律等云存档（doCloudPull）或超时兜底。 */
    if (!m || !m.user) { return Promise.resolve(); }
    if (lv < RANK_UNLOCK_LV) { return Promise.resolve(); }   /* 低等级不拉榜，避免旧榜分数灌回背包 */
    try {
      if (localStorage.getItem(RESET_GUARD_KEY)) {
        /* 重置后：不导入旧最高分；等排行榜真正清掉再撤护栏 */
        if (window.CloudAuth.resetBest) {
          return window.CloudAuth.resetBest(m.user).then(function (ok) {
            if (ok) { try { localStorage.removeItem(RESET_GUARD_KEY); } catch (e) {} }
          }, function () {});
        }
        return Promise.resolve();
      }
    } catch (e) {}
    return window.CloudAuth.pullBest(m.user).then(function (b) {
      if (epoch !== resetEpoch) return;
      if (b > bag) { var add = b - bag; bag = b; best = bag; rawPoop += add; lv = levelFrom(bag); persist(); render(); renderSkins(); renderBagPanel(); }
      else if (b < bag) scheduleSave();
    }).catch(function () {});
  }
  var bootGateDone = false, bootGateCbs = [];
  function bootGateResolve() {
    if (bootGateDone) return;
    bootGateDone = true;
    bootSyncing = false;                 /* 云同步结束：现在结算离线收益才算真实状态 */
    var cbs = bootGateCbs.splice(0);
    cbs.forEach(function (f) { try { f(); } catch (e) {} });
    try { settleOfflineAfterBoot(); } catch (e) {}
  }
  function bootGateThen(fn) {
    if (bootGateDone) { try { fn(); } catch (e) {} return; }
    bootGateCbs.push(fn);
  }

  function bootCloud() {
    if (cloudOn) return;
    if (!window.CloudAuth || !window.CloudAuth.init()) { bootGateResolve(); return; }
    cloudOn = true;
    var epoch = resetEpoch;
    var m = window.CloudAuth.me();
    refreshUser();
    /* 有记住的凭据就静默重登一次：闸门在 tryAutoLogin 的 doCloudPull 完成时打开。
       静默重登会换匿名 uid，必须用新身份拉档，所以不能在这里提前拉一次。 */
    var cred = window.CloudAuth.savedCred && window.CloudAuth.savedCred();
    if (cred) { tryAutoLogin(cred); return; }
    /* 没有记住的凭据、但已有登录态（短地址 iframe 首帧注入）：等云存档拉完再开闸，
       否则首屏会先闪一下本地空档的「累计便便 0」。排行榜 best 只是旁支，不决定闸门。 */
    if (m && epoch === resetEpoch && m.user) {
      var saveP = doCloudPull(m.user, false);
      Promise.resolve(saveP).then(bootGateResolve, bootGateResolve);
      pullCloudBest(m);                         /* 旁支：拉到就更新显示，不阻塞闸门 */
      return;
    }
    bootGateResolve();                          /* 完全没登录：本地玩，直接放人 */
  }
  window.addEventListener('ls-cred-changed', function (e) {
    var c = e && e.detail && e.detail.cred, prev = e && e.detail && e.detail.prev;
    if (!c) return;
    if (prev && (prev.u !== c.u || prev.p !== c.p)) autoLoginTried = false;
    if (!cloudOn) bootCloud();
    else tryAutoLogin(c);
  });
  /* 原型验证钩子：控制台/自动化可模拟离线与调快节奏，正式版可删 */
  window.LS_AUTO_DEBUG = {
    get: function () {
      return { autoOn: autoOn, lastAutoAt: lastAutoAt, holdSince: holdSince, toilet: toilet, bag: bag,
               interval: autoIntervalMs, offlineCap: autoOfflineMs, vesselCap: vesselCap() };
    },
    simulate: function (ms) {
      lastAutoAt -= Math.max(0, Number(ms) || 0);
      var res = settleAuto(); applyAuto(res); return res;
    },
    setInterval: function (ms) { autoIntervalMs = cfgNum(ms, 120000, 1000, 86400000); render(); },
    setOfflineCap: function (ms) { autoOfflineMs = cfgNum(ms, 600000, 0, 604800000); persist(); render(); },
    rewind: function (ms) { lastAutoAt -= Math.max(0, Number(ms) || 0); return lastAutoAt; },
    offlineCard: function (ms) {
      lastAutoAt -= Math.max(0, Number(ms) || 0);
      var res = settleAuto(); maybeShowOfflineCard(res); return res;
    }
  };
  bootCloud();
  best = bag;
  render(); renderSkins();

  /* ===== 启动闸门：有记住的账号时，先把云端进度拉下来再放玩家进来 =====
     没记住账号 → 立刻放行；有账号 → 等自动登录 + 拉榜完成，最多等 4 秒（超时也放行，不卡死） */
  var BOOT_T0 = Date.now();
  /* .111 兜底 8 秒（原来 4 秒太短，云档常在后到导致空数据闪一下）。
     放行前强制刷新存档视图，确保玩家看到的是已落档的数据而非启动瞬间的"假空"。 */
  setTimeout(function () {
    try { refreshSaveView(); } catch (e) {}
    bootGateResolve();
  }, 8000);
  /* 加载页排队：3→2→1 由 CSS 动画自己走（不依赖脚本，脚本晚到也不会卡住进度） */
  function bootQueueDone() {
    var kids = Array.prototype.slice.call(document.querySelectorAll('#boot .qkid'));
    kids.forEach(function (k) {
      k.style.transition = 'opacity .28s ease';
      k.style.opacity = '0';
    });
    var q = document.querySelector('#boot .boot-q');
    if (q) { q.style.transition = 'opacity .25s ease'; q.style.opacity = '0'; }
    var tip = document.querySelector('#boot .boot-tip');
    if (tip) tip.textContent = '轮到你啦';
  }
  function hideBoot() {
    var el = document.getElementById('boot');
    if (!el || el.getAttribute('data-gone')) return;
    /* 还没同步完：停在加载页，文案换成同步中，队列小人先定格（别让 CSS 把它们排完） */
    if (!bootGateDone) {
      if (el.getAttribute('data-waiting') !== '1') {
        el.setAttribute('data-waiting', '1');
        var tipEl = el.querySelector('.boot-tip');
        if (tipEl) tipEl.textContent = identityBroken ? '账号需要验证…' : '正在同步云端存档…';
        Array.prototype.forEach.call(el.querySelectorAll('#boot .qkid, .qkid'), function (k) {
          k.style.animation = 'none'; k.style.opacity = '1';
        });
      }
      bootGateThen(function () { hideBoot(); });
      return;
    }
    el.setAttribute('data-gone', '1');
    window.__LS_BOOT_OK = 1;
    bootQueueDone();
    var wait = Math.max(0, 700 - (Date.now() - BOOT_T0));
    setTimeout(function () {
      el.style.animation = 'none';
      el.style.transition = 'opacity .42s ease';
      el.style.opacity = '0';
      setTimeout(function () { el.style.display = 'none'; }, 460);
    }, wait);
  }
  /* 激励视频预热：进游戏即创建单例触发自动拉素材，首次点击不再现场等加载 */
  rewardAdWarmup();
  hideBoot();
  window.addEventListener('load', hideBoot);
  setTimeout(hideBoot, 3000);
  window.addEventListener('cloudbase-ready', bootCloud);

  /* 云端组件没起来时，玩家至少要知道“现在只能本地玩”，而不是点了登录没反应 */
  setTimeout(function () {
    if (cloudOn) return;
    var failed = !!window.__sdkFailed;
    toast(failed ? '云端组件没加载出来，先本地玩，刷新可重试' : '云端连不上，进度先存本机');
  }, 8000);
  /* 事件可能在监听注册前触发，用标志兜底 */
  if (window.__sdkReady || typeof window.cloudbase !== 'undefined') bootCloud();
  /* 开屏广告：会话内只弹一次，不阻塞首屏 */
  if (adValid(ADS.OPEN)) {
    var showOpen = true;
    if (ADS.OPEN.ONCE_PER_SESSION !== false) {
      try { showOpen = sessionStorage.getItem(AD_OPEN_KEY) !== '1'; } catch (e) {}
    }
    if (showOpen) {
      try { sessionStorage.setItem(AD_OPEN_KEY, '1'); } catch (e) {}
      setTimeout(function () { showAd(ADS.OPEN, '跳过'); }, 600);
    }
  }
})();