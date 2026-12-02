# -*- coding: utf-8 -*-
import io, os

# ---------------- HTML ----------------
p = "game.html"
s = io.open(p, encoding="utf-8-sig", newline="").read()

old_peek = """    <div class="chat-peek" id="chatPeek" role="button" aria-label="世界频道">
      <div class="cp-top"><span class="dot"></span><span>世界频道</span></div>
      <div class="cp-msg" id="cpMsg">还没人说话，来第一句？</div>
    </div>
"""
assert old_peek in s
s = s.replace(old_peek, "", 1)

old_bag = """      <span class="bag">🎒 <span id="best">0</span></span>
"""
new_bag = """      <span class="right">
        <span class="chat-entry" id="chatPeek" role="button" aria-label="世界频道">
          <i class="ce-dot" id="ceDot"></i>世界频道
        </span>
        <span class="bag">🎒 <span id="best">0</span></span>
      </span>
"""
assert old_bag in s
s = s.replace(old_bag, new_bag, 1)

i = s.find("  /* ---------- 世界频道：一条飘在环上方的公告行 ---------- */")
j = s.find("  .chat-page { position: fixed; inset: 0; z-index: 80;")
assert i > 0 and j > i
new_css = """  /* ---------- 世界频道：底部状态行上的一个小入口 ---------- */
  .statline .right { display: flex; align-items: center; gap: 9px; }
  .chat-entry {
    display: flex; align-items: center; gap: 5px; padding: 4px 9px;
    border-radius: 12px; background: rgba(255,252,244,.82);
    border: 1px solid rgba(203,169,126,.34);
    font-size: 10.5px; color: #8A6A46; letter-spacing: .3px;
    cursor: pointer; -webkit-tap-highlight-color: transparent;
    transition: transform .14s ease;
  }
  .chat-entry:active { transform: scale(.95); }
  .ce-dot { width: 6px; height: 6px; border-radius: 50%; background: #CBB394; }
  .ce-dot.on { background: #E4703E; box-shadow: 0 0 0 3px rgba(228,112,62,.16); }
"""
s = s[:i] + new_css + s[j:]

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)

# ---------------- JS ----------------
p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

a = """    if (!chatCloudOk()) {
      if (chatBootTry < 8) {
        chatBootTry++;
        $('cpMsg').textContent = '连接世界频道…';
        setTimeout(function () { refreshChat(); }, 1200);
      } else {
        $('cpMsg').textContent = '云端没连上，点这里重试';
      }
      return;
    }"""
b = """    if (!chatCloudOk()) {
      if (chatBootTry < 8) { chatBootTry++; setTimeout(function () { refreshChat(); }, 1200); }
      return;
    }"""
assert a in s
s = s.replace(a, b, 1)

a = """      $('cpMsg').textContent = list.length
        ? list[list.length - 1].name + '：' + list[list.length - 1].body
        : '还没人说话，来第一句？';"""
b = """      chatMaxId = list.length ? list[list.length - 1].id : 0;
      var dot = $('ceDot');
      if (dot) {
        var unread = chatMaxId > chatSeenId() && chatMaxId > 0;
        dot.classList.toggle('on', unread && !$('chatPage').classList.contains('show'));
      }"""
assert a in s
s = s.replace(a, b, 1)

a = """  var chatPollTimer = 0, chatCoolTick = 0, chatMine = '';"""
b = """  var chatPollTimer = 0, chatCoolTick = 0, chatMine = '', chatMaxId = 0;
  var CHAT_SEEN_KEY = 'ls_chat_seen';
  function chatSeenId() { try { return parseInt(localStorage.getItem(CHAT_SEEN_KEY) || '0', 10) || 0; } catch (e) { return 0; } }
  function chatMarkSeen(id) { if (id > 0) { try { localStorage.setItem(CHAT_SEEN_KEY, String(id)); } catch (e) {} } }"""
assert a in s
s = s.replace(a, b, 1)

a = """    $('chatPeek').style.visibility = 'hidden';"""
b = """    $('ceDot').classList.remove('on');"""
assert a in s
s = s.replace(a, b, 1)

a = """    $('chatPeek').style.visibility = '';
    clearInterval(chatPollTimer);"""
b = """    chatMarkSeen(chatMaxId);
    clearInterval(chatPollTimer);"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
