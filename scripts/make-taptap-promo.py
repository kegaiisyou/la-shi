# -*- coding: utf-8 -*-
"""生成 TapTap 宣传图：1920x1080 横版。

平台规范 + 智能预审反馈（2026-12-14）：
  1. 分辨率 1920x1080 (16:9)，JPG/PNG，<4MB
  2. 不得出现游戏图标
  3. 需游戏标题，但不得有标题外宣传文字
  4. 智能预审要求：清晰直观展示"游戏实机画面"、简单搭配文字标题、
     具有视觉中心与游戏特色 —— 所以实机截图必须占画面绝对主体，
     标题只是底部一行小字。
"""
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 1920, 1080
OUT = 'assets/taptap-shots/submit/00-宣传图-1920x1080.png'
FONT_BD = 'C:/Windows/Fonts/msyhbd.ttc'

# 4 张真实游戏截图横向并排铺满画布
shots = [
    'assets/taptap-shots/submit/01-主界面.png',
    'assets/taptap-shots/submit/02-任务中心.png',
    'assets/taptap-shots/submit/03-科技树.png',
    'assets/taptap-shots/submit/04-装备栏.png',
]
canvas = Image.new('RGB', (W, H), '#F6E7C8')
gap = 6
col_w = (W - gap * (len(shots) - 1)) // len(shots)
for i, p in enumerate(shots):
    im = Image.open(p).convert('RGB')
    sw, sh = im.size
    nw = col_w
    nh = int(sh * nw / sw)
    im = im.resize((nw, nh), Image.LANCZOS)
    if nh > H:
        top = (nh - H) // 2
        im = im.crop((0, top, nw, top + H))
    else:
        pad = (H - nh) // 2
        bg = Image.new('RGB', (nw, H), '#E8D3A8')
        bg.paste(im, (0, pad))
        im = bg
    canvas.paste(im, (i * (col_w + gap), 0))
d = ImageDraw.Draw(canvas)

# 底部半透明色带 + 游戏标题（唯一文字，简单搭配）
fb = ImageFont.truetype(FONT_BD, 62)
bar_h = 128
canvas_rgba = canvas.convert('RGBA')
bar = Image.new('RGBA', (W, bar_h), (60, 40, 24, 190))
canvas_rgba.alpha_composite(bar, (0, H - bar_h))
d = ImageDraw.Draw(canvas_rgba)
title = '便便放置物语'
tw = d.textlength(title, font=fb)
d.text(((W - tw) // 2, H - bar_h + 26), title, font=fb, fill=(255, 250, 240, 255))

canvas_rgba.convert('RGB').save(OUT, quality=95)
print('输出:', OUT, canvas_rgba.size, os.path.getsize(OUT), 'bytes')
