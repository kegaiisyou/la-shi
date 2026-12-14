# -*- coding: utf-8 -*-
"""生成 TapTap 宣传图：1920x1080 横版。

注意（2026-12-14）：此脚本产物是【实机截图构图】，后台实际上传并通过预审的
16:9 宣传图是【插画版】（艺术字标题 + 角色群 + 浅黄绿背景），见
assets/promo-src/promo-16x9-source.jpg。两者构图不同，本脚本产物未被采用，
仅作历史留存。1:1 方形版请用 scripts/make-taptap-promo-square.py，它基于
后台真实采用的插画版生成，保证两种尺寸核心视觉一致。

平台规范 + 两轮智能预审反馈（2026-12-14）：
  - 第1版：单图偏小 + 留白 → 预审："实机画面不够清晰直观"
  - 第2版：4图平铺 → 预审："多图直接平铺拼接、排版简单、视觉质量不足"
  - 本版：单张实机画面放大居中为绝对主体，背景同图模糊铺满做氛围，
    标题叠在画面底部——满足"视觉中心 + 整体美感 + 实机画面清晰直观"。
  硬规范：1920x1080、<4MB、无游戏图标、仅游戏标题一处文字。
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

W, H = 1920, 1080
OUT = 'assets/taptap-shots/submit/00-宣传图-1920x1080.png'
FONT_BD = 'C:/Windows/Fonts/msyhbd.ttc'
SHOT = 'assets/taptap-shots/submit/01-主界面.png'

src = Image.open(SHOT).convert('RGB')

# 背景：同图放大铺满 + 高斯模糊 + 压暗，做氛围底（不是纯色/大字报）
sw, sh = src.size
scale = max(W / sw, H / sh)
bg = src.resize((int(sw * scale), int(sh * scale)), Image.LANCZOS)
bx = (bg.width - W) // 2
by = (bg.height - H) // 2
bg = bg.crop((bx, by, bx + W, by + H)).filter(ImageFilter.GaussianBlur(28))
bg = Image.blend(bg, Image.new('RGB', (W, H), '#3A2A18'), 0.35)
canvas = bg.convert('RGBA')

# 前景：单张实机截图等比放大到接近满高，居中，白边圆角 + 投影
fh = 1000
fw = int(sw * fh / sh)
fg = src.resize((fw, fh), Image.LANCZOS)
radius = 30
fx = (W - fw) // 2
fy = (H - fh) // 2 - 10

pad = 20
shadow = Image.new('RGBA', (fw + pad * 2, fh + pad * 2), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (pad, pad, pad + fw - 1, pad + fh - 1), radius=radius + 6, fill=(20, 12, 6, 150))
shadow = shadow.filter(ImageFilter.GaussianBlur(26))
canvas.alpha_composite(shadow, (fx - pad, fy - pad))

frame = Image.new('RGB', (fw + 12, fh + 12), '#FFFFFF')
fmask = Image.new('L', frame.size, 0)
ImageDraw.Draw(fmask).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), radius=radius + 6, fill=255)
canvas.paste(frame, (fx - 6, fy - 6), fmask)
gmask = Image.new('L', fg.size, 0)
ImageDraw.Draw(gmask).rounded_rectangle((0, 0, fw - 1, fh - 1), radius=radius, fill=255)
canvas.paste(fg, (fx, fy), gmask)

# 标题叠在前景画面底部（唯一文字，简单搭配）
fb = ImageFont.truetype(FONT_BD, 60)
d = ImageDraw.Draw(canvas)
title = '便便放置物语'
tw = d.textlength(title, font=fb)
ty = fy + fh - 108
strip = Image.new('RGBA', (fw, 96), (40, 26, 14, 175))
canvas.alpha_composite(strip, (fx, ty - 8))
d = ImageDraw.Draw(canvas)
d.text((fx + (fw - tw) // 2, ty + 8), title, font=fb, fill=(255, 250, 240, 255))

canvas.convert('RGB').save(OUT, quality=95)
print('输出:', OUT, canvas.size, os.path.getsize(OUT), 'bytes')
