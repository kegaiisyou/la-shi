# -*- coding: utf-8 -*-
import io, os

p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

# ---------- 1. 合并分组 ----------
a = """    { id: 'vessel', name: '🚽 容器扩容' },
    { id: 'flush', name: '🚿 冲水疏通' },
    { id: 'craft', name: '🧱 压缩与制作' },
    { id: 'rare', name: '✨ 发酵与稀有' }"""
b = """    { id: 'vessel', name: '🚽 容器与冲水' },
    { id: 'craft', name: '🧪 制作与稀有' }"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 2. 节点归并到新组 ----------
a = "group: 'rare' }"
n = s.count(a)
assert n >= 2, n
s = s.replace(a, "group: 'craft' }")
a = "group: 'flush' }"
n = s.count(a)
assert n >= 1, n
s = s.replace(a, "group: 'vessel' }")

# ---------- 3. 渲染重构 ----------
old_start = "      var prog = '';\n      if (g.id === 'vessel') prog = 'Lv.' + (vesselLevel + 1);"
i = s.find(old_start)
assert i > 0
j = s.find("      if (!cards) cards = '<div class=\"tech-empty\">暂无科技</div>';\n      return '<div class=\"tech-group'", i)
assert j > i
j_end = s.find("    }).join('');\n    $('techBody').innerHTML = html;", j)
assert j_end > j

new_block = """      var done = all.filter(function (t) { return techUnlocked(t.id); }).length;
      var prog = all.length ? ('Lv.' + done + '/' + all.length) : '';
      var title = '<div class="tech-group-title" data-group="' + g.id + '" role="button" aria-expanded="' + (!collapsed ? 'true' : 'false') + '">' +
        '<span class="group-name"><i class="tech-caret">' + (collapsed ? '▶' : '▼') + '</i>' + g.name + '</span>' +
        (prog ? '<span class="gn">' + prog + '</span>' : '') + '</div>';

      if (g.id === 'idle') {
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
        (collapsed ? '' : techGroupCards(all)) + '</div>';
"""
s = s[:i] + new_block + s[j_end:]

# ---------- 4. 抽出的卡片渲染函数 ----------
a = """  function renderTechPanel() {"""
b = """  /* 组内渐进：已解锁的全列出来，锁住的只露第一张，别一屏堆一堆灰卡 */
  function techGroupCards(all) {
    var shown = [], lockedShown = false;
    all.forEach(function (t) {
      if (techUnlocked(t.id)) shown.push(t);
      else if (!lockedShown) { lockedShown = true; shown.push(t); }
    });
    var cards = shown.map(function (t) {
      var done = techUnlocked(t.id), reason = done ? '' : techLockReason(t);
      return '<div class="tech-card' + (done ? ' done' : ' locked') + '">' +
        '<span class="tech-ico">' + t.icon + '</span>' +
        '<div class="tech-info"><b>' + t.name + '</b><span>' + t.desc + '</span></div>' +
        (done ? '<span class="tech-tag">✓</span>' :
          '<button type="button" class="tech-btn ' + (reason ? 'pay' : 'primary') +
          '" data-tech="' + t.id + '"' + (reason ? ' disabled' : '') +
          '>💩' + fmt(t.cost || 0) + '</button>') +
        '</div>';
    }).join('');
    return cards || '<div class="tech-empty">暂无科技</div>';
  }

  function renderTechPanel() {"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
