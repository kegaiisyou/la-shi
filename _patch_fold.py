# -*- coding: utf-8 -*-
import io, os

p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

# 1. 分组：删掉 team 组，idle 改名
a = """    { id: 'team', name: '🐣 小屎崽' },
    { id: 'idle', name: '🤖 挂机升级' },"""
b = """    { id: 'idle', name: '🤖 小屎崽' },"""
assert a in s, "g1"
s = s.replace(a, b, 1)

# 2. team 节点并进 idle 组
a = "cost: c, group: 'team', teamLv: lv };"
b = "cost: c, group: 'idle', teamLv: lv };"
assert a in s, "g2"
s = s.replace(a, b, 1)

# 3. 链卡通用化 + 折叠版 techGroupCards
old_i = s.find("  function renderIdleChainCard() {")
old_end = s.find("  function renderTechPanel() {", old_i)
assert old_i > 0 and old_end > old_i, "g3"
new_block = """  /* 单链垂直升级：只显示"当前档 → 下一档"一张卡，两条链共用 */
  function renderChainCard(list, label) {
    var idx = 0;
    while (idx < list.length && techUnlocked(list[idx].id)) idx++;
    var next = list[idx];
    if (!next) {
      return '<div class="tech-card done">' +
        '<span class="tech-ico">✅</span>' +
        '<div class="tech-info"><b>' + label + ' · 已满级</b><span>已经是最高档了</span></div>' +
        '<span class="tech-tag">已到最大</span></div>';
    }
    var reason = techLockReason(next);
    return '<div class="tech-card' + (reason ? ' locked' : '') + '">' +
      '<span class="tech-ico">' + next.icon + '</span>' +
      '<div class="tech-info"><b>' + next.name + '</b><span>' + next.desc + '</span></div>' +
      '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') + '" data-tech="' + next.id + '"' +
      (reason ? ' disabled' : '') + '>💩' + fmt(next.cost || 0) + '</button></div>';
  }

  function techCardHtml(t) {
    var done = techUnlocked(t.id), reason = done ? '' : techLockReason(t);
    return '<div class="tech-card' + (done ? ' done' : ' locked') + '">' +
      '<span class="tech-ico">' + t.icon + '</span>' +
      '<div class="tech-info"><b>' + t.name + '</b><span>' + t.desc + '</span></div>' +
      (done ? '<span class="tech-tag">✓</span>' :
        '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') +
        '" data-tech="' + t.id + '"' + (reason ? ' disabled' : '') +
        '>💩' + fmt(t.cost || 0) + '</button>') +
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

"""
s = s[:old_i] + new_block + s[old_end:]

# 4. 面板渲染适配
a = """      if (g.id === 'idle') {
        return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
          (collapsed ? '' : renderIdleChainCard()) + '</div>';
      }
      if (g.id === 'vessel') {
        var extra = all.filter(function (t) { return !t.vesselLevel; });
        return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
          (collapsed ? '' : renderVesselChainCard() + techGroupCards(extra)) + '</div>';
      }
      if (!all.length) return '';
      return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
        (collapsed ? '' : techGroupCards(all)) + '</div>';"""
b = """      if (g.id === 'idle') {
        return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
          (collapsed ? '' : renderChainCard(HELPER_CNT_TECH_NODES, '数量') +
            renderChainCard(IDLE_TECH_NODES, '时长')) + '</div>';
      }
      if (g.id === 'vessel') {
        var extra = all.filter(function (t) { return !t.vesselLevel; });
        return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
          (collapsed ? '' : renderVesselChainCard() + techGroupCards(extra, g.id)) + '</div>';
      }
      if (!all.length) return '';
      return '<div class="tech-group' + (collapsed ? ' collapsed' : '') + '">' + title +
        (collapsed ? '' : techGroupCards(all, g.id)) + '</div>';"""
assert a in s, "g4"
s = s.replace(a, b, 1)

# 5. techOpen 状态
a = """  var techCollapsed = {};"""
b = """  var techCollapsed = {}, techOpen = {};"""
assert a in s, "g5"
s = s.replace(a, b, 1)

# 6. 折叠事件
a = """    var btn = e.target.closest ? e.target.closest('[data-tech]') : null;"""
b = """    var fold = e.target.closest ? e.target.closest('[data-fold]') : null;
    if (fold) {
      var fg = fold.getAttribute('data-fold');
      techOpen[fg] = !techOpen[fg];
      renderTechPanel();
      return;
    }
    var btn = e.target.closest ? e.target.closest('[data-tech]') : null;"""
assert a in s, "g6"
s = s.replace(a, b, 1)

# 7. 游戏区禁止长按选择
a = """  $('poop').innerHTML = charMarkup();"""
b = """  /* iOS 长按会弹富文本选择：游戏舞台内吞掉 touchstart 默认行为，别影响按压 */
  (function () {
    var st = $('stage');
    if (!st) return;
    st.addEventListener('touchstart', function (e) {
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    st.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  })();
  document.addEventListener('contextmenu', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    e.preventDefault();
  });

  $('poop').innerHTML = charMarkup();"""
assert a in s, "g7"
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)

# ================= CSS =================
p = "game.html"
h = io.open(p, encoding="utf-8-sig", newline="").read()

a = """  .tech-group-title.flash {"""
b = """  .tech-fold {
    display: flex; align-items: center; justify-content: space-between; width: 100%;
    margin: 0 0 8px; padding: 7px 13px; font: inherit; font-size: 11px; color: #8A6A46;
    border: 1px dashed rgba(203,169,126,.65); border-radius: 12px;
    background: rgba(255,252,244,.55); cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .tech-fold i { font-style: normal; color: #B3926A; font-size: 10px; }
  .tech-group-title.flash {"""
assert a in h, "h1"
h = h.replace(a, b, 1)

a = "  input, textarea { -webkit-user-select: text; user-select: text; }"
b = ("  input, textarea { -webkit-user-select: text; user-select: text; }\n"
     "  svg, canvas, img { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }")
assert a in h, "h2"
h = h.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(h)
os.replace(p + ".tmp", p)
print("ok")
