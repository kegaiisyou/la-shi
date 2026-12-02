# -*- coding: utf-8 -*-
import io, os

# ---------- game.html ----------
p = "game.html"
h = io.open(p, encoding="utf-8-sig", newline="").read()

# 1) heat 层 DOM
a = """  <div class="stage" id="stage">
    <div class="pool" aria-hidden="true"></div>"""
b = """  <div class="stage" id="stage">
    <div class="heat" id="heat" aria-hidden="true">
      <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
    </div>
    <div class="pool" aria-hidden="true"></div>"""
assert a in h
h = h.replace(a, b, 1)

# 2) CSS：热场 + 角色动画
a = "  /* 连击增益时的表情状态：害羞 / 上火 / 火力全开 */"
b = """  /* 连击增益时的舞台热场：越往上越烫，只在 buff 的 5 秒内出现 */
  .heat { position: absolute; inset: -12px; pointer-events: none; opacity: 0;
    transition: opacity .45s ease; z-index: 1; }
  .heat i { position: absolute; bottom: 4%; width: 5px; height: 5px; border-radius: 50%;
    opacity: 0; background: radial-gradient(circle, #FFD98A, #FF8A3C 62%, rgba(255,138,60,0)); }
  .heat i:nth-child(1) { left: 18%; animation-delay: .1s; }
  .heat i:nth-child(2) { left: 30%; animation-delay: .5s; }
  .heat i:nth-child(3) { left: 42%; animation-delay: .9s; }
  .heat i:nth-child(4) { left: 52%; animation-delay: .3s; }
  .heat i:nth-child(5) { left: 62%; animation-delay: .7s; }
  .heat i:nth-child(6) { left: 72%; animation-delay: 1.1s; }
  .heat i:nth-child(7) { left: 84%; animation-delay: .2s; }
  .heat i:nth-child(8) { left: 46%; animation-delay: 1.4s; }
  .stage.heat-1 .heat { opacity: 1; animation: heatBreath 3.2s ease-in-out infinite;
    background: radial-gradient(circle at 50% 66%, rgba(250,150,185,.26) 0%, rgba(250,150,185,0) 62%); }
  .stage.heat-2 .heat { opacity: 1; animation: heatBreath 1.8s ease-in-out infinite;
    background: radial-gradient(circle at 50% 66%, rgba(243,110,66,.30) 0%, rgba(243,110,66,0) 64%); }
  .stage.heat-3 .heat { opacity: 1; animation: heatBreath 1.05s ease-in-out infinite;
    background: radial-gradient(circle at 50% 68%, rgba(255,150,50,.46) 0%, rgba(255,120,40,.14) 45%, rgba(255,120,40,0) 70%); }
  .stage.heat-3 .heat i { animation: ember 1.5s ease-out infinite; }
  @keyframes heatBreath { 0%,100% { transform: scale(1); opacity: .7; } 50% { transform: scale(1.06); opacity: 1; } }
  @keyframes ember {
    0% { transform: translateY(0) scale(.5); opacity: 0; }
    18% { opacity: .95; }
    100% { transform: translateY(-190px) scale(1.15); opacity: 0; }
  }
  .m-fire-flame { animation: flameWob .5s ease-in-out infinite alternate; transform-origin: 121px 68px; }
  @keyframes flameWob { from { transform: translateY(0) scale(1); } to { transform: translateY(-4px) scale(1.12); } }
  .m-shy-heart { animation: heartFloat 1.1s ease-in-out infinite alternate; transform-origin: 152px 100px; }
  @keyframes heartFloat { from { transform: translateY(0) scale(1); } to { transform: translateY(-6px) scale(1.14); } }

  /* 连击增益时的表情状态：害羞 / 上火 / 火力全开 */"""
assert a in h
h = h.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(h)
os.replace(p + ".tmp", p)

# ---------- game.js ----------
p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

# 爱心/火焰加动画 class
a = """        '<path d="M148 92 c2.4-5.6 9.6-5.6 9.6 .6 0 4.4-5.2 8.8-9.6 12.2-4.4-3.4-9.6-7.8-9.6-12.2 0-6.2 7.2-6.2 9.6-.6z" fill="#F07A9A" opacity=".92"/>' +"""
b = """        '<path class="m-shy-heart" d="M148 92 c2.4-5.6 9.6-5.6 9.6 .6 0 4.4-5.2 8.8-9.6 12.2-4.4-3.4-9.6-7.8-9.6-12.2 0-6.2 7.2-6.2 9.6-.6z" fill="#F07A9A" opacity=".92"/>' +"""
assert a in s
s = s.replace(a, b, 1)

a = """        '<g transform="translate(104,2)">' +
          '<path d="M0 48 c4-15 13-19 17-9 3-9 13-10 15 0 1 7-4 12-9 15z" fill="#FF9A3C" opacity=".92"/>' +
          '<path d="M4 48 c3-9 9-12 11-5 2-5 8-4 9 2 -1 5-5 8-9 9z" fill="#FFD46B" opacity=".95"/>' +
        '</g>' +"""
b = """        '<g transform="translate(104,2)"><g class="m-fire-flame">' +
          '<path d="M0 48 c4-15 13-19 17-9 3-9 13-10 15 0 1 7-4 12-9 15z" fill="#FF9A3C" opacity=".92"/>' +
          '<path d="M4 48 c3-9 9-12 11-5 2-5 8-4 9 2 -1 5-5 8-9 9z" fill="#FFD46B" opacity=".95"/>' +
        '</g></g>' +"""
assert a in s
s = s.replace(a, b, 1)

# 上火：头顶蒸汽
a = """        '<path d="M96 147 Q105 139 114 147" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +"""
b = """        '<path d="M96 147 Q105 139 114 147" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M97 82 q5 -8 1 -15" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".7" stroke-linecap="round"/>' +
        '<path d="M113 82 q-5 -8 -1 -15" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".7" stroke-linecap="round"/>' +"""
assert a in s
s = s.replace(a, b, 1)

# setMood 里同时切换舞台热场
a = """  function setMood(lv) {
    var el = $('poop');
    if (!el) return;
    el.classList.remove('mood-shy', 'mood-angry', 'mood-fire');
    if (lv >= 3) el.classList.add('mood-fire');
    else if (lv === 2) el.classList.add('mood-angry');
    else if (lv === 1) el.classList.add('mood-shy');
  }"""
b = """  function setMood(lv) {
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
  }"""
assert a in s
s = s.replace(a, b, 1)

# 三档触发音效
a = """        banner('蓄力加速 +' + Math.round(comboBuffBonus() * 100) + '%');"""
b = """        if (combo === 3) { tone(540, 810, .2, 'sine', .07); }
        else if (combo === 8) { tone(430, 250, .24, 'triangle', .07); }
        else { tone(660, 990, .3, 'triangle', .07); setTimeout(function () { tone(880, 1320, .28, 'sine', .05); }, 130); }
        banner('蓄力加速 +' + Math.round(comboBuffBonus() * 100) + '%');"""
assert a in s
s = s.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
