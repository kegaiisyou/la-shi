# -*- coding: utf-8 -*-
import io, os

p = "game.html"
s = io.open(p, encoding="utf-8-sig", newline="").read()

old_start = "  /* ---------- 世界频道 ---------- */\n  .chat-peek {"
old_end = "  .chat-page { position: fixed; inset: 0; z-index: 80;"
i = s.find(old_start)
j = s.find(old_end)
assert i > 0 and j > i, "anchor miss"

new = """  /* ---------- 世界频道：一条飘在环上方的公告行 ---------- */
  .chat-peek {
    position: absolute; left: 0; right: 0; top: 31.5%;
    z-index: 6; padding: 0 24px; display: flex; align-items: center; gap: 8px;
    cursor: pointer; -webkit-tap-highlight-color: transparent;
    transition: opacity .16s ease;
  }
  .chat-peek:active { opacity: .62; }
  .cp-top { display: flex; align-items: center; gap: 5px; flex: 0 0 auto;
    font-size: 10px; color: #B3926A; letter-spacing: .6px; }
  .cp-top .dot { width: 5px; height: 5px; border-radius: 50%; background: #8FCB9A;
    box-shadow: 0 0 0 3px rgba(143,203,154,.18); }
  .cp-msg { flex: 1 1 auto; min-width: 0; font-size: 11px; color: #8A6A46;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cp-msg::after { content: ' ›'; color: #B3926A; }
"""
s = s[:i] + new + s[j:]
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
