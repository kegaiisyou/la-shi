# -*- coding: utf-8 -*-
"""生成 TapTap 宣传图：1920x1080 横版。

平台规范（2026-12-14 用户截图确认）：
  1. 分辨率不得低于 1920x1080 (16:9)
  2. JPG/PNG，不超过 4MB
  3. 不得出现游戏图标
  4. 需添加游戏标题，但不得出现标题以外的宣传性文字
  5. 不得是纯色/渐变/大字报类简陋图片（所以必须有真实游戏画面）
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

W, H = 1920, 1080
SHOT = 'assets/taptap-shots/submit/01-主界面.png'
OUT = 'assets/taptap-shots/submit/00-宣传图-1920x1080.png'
FONT_BD = 'C:/Windows/Fonts/msyhbd.ttc'

# 暖色渐变底（仅作留白背景，主体是真实游戏画面）
canvas = Image.new('RGB', (W, H), '#F6E7C8')
d = ImageDraw.Draw(canvas)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(250 - 18 * t), int(238 - 26 * t), int(210 - 34 * t)))

# 左侧：真实游戏实机截图，高占比放主体
shot = Image.open(SHOT).convert('RGB')
sw, sh = shot.size
target_h = 990
target_w = int(sw * target_h / sh)
shot = shot.resize((target_w, target_h), Image.LANCZOS)
radius = 36

# 阴影
pad = 24
sx, sy = 190, (H - target_h) // 2
shadow = Image.new('RGBA', (shot.width + pad * 2, shot.height + pad * 2), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (pad, pad, pad + shot.width - 1, pad + shot.height - 1), radius=radius + 6, fill=(90, 60, 30, 70))
shadow = shadow.filter(ImageFilter.GaussianBlur(20))
canvas.paste(shadow, (sx - pad, sy - pad), shadow)

# 白边 + 圆角截图
frame = Image.new('RGB', (shot.width + 16, shot.height + 16), '#FFFFFF')
fmask = Image.new('L', frame.size, 0)
ImageDraw.Draw(fmask).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), radius=radius + 8, fill=255)
canvas.paste(frame, (sx - 8, sy - 8), fmask)
mask = Image.new('L', shot.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), radius=radius, fill=255)
canvas.paste(shot, (sx, sy), mask)

# 右侧：只放游戏标题，不加任何其它宣传文字（平台硬性要求）
fb_t = ImageFont.truetype(FONT_BD, 96)
tx = sx + target_w + 110
title = '便便放置物语'
ty = H // 2 - 70
d.text((tx, ty), title, font=fb_t, fill='#5A3A20')
# 标题下方一条细装饰线（非文字，合规）
d.rounded_rectangle((tx, ty + 132, tx + 560, ty + 140), radius=4, fill='#D9A860')

canvas.save(OUT, quality=95)
print('输出:', OUT, canvas.size, os.path.getsize(OUT), 'bytes')
