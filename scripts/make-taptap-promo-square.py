# -*- coding: utf-8 -*-
"""生成 TapTap 1:1 宣传图：1440x1440（竖版实机录屏的视频封面）。

平台要求（版本发布页提示）：
  - 竖版游戏实机录屏需额外上传一张 1:1 宣传图
  - 图中只能有游戏标题，不得出现标题以外的宣传性文字
  - 不得出现游戏图标
  - 高清精美，不得直接使用游戏截图或简单拼贴
  - 与 16:9 宣传图核心视觉元素保持一致
  - 仅 JPG/PNG，<4MB，尺寸不低于 1440x1440

做法：与 scripts/make-taptap-promo.py 完全相同的视觉语言——
  同一张实机主界面截图放大居中为绝对主体、同图模糊铺底压暗做氛围、
  白边圆角 + 投影、底部标题条只放「便便放置物语」。
仅画布改为 1440x1440，前景高度随画布增高，其余参数（模糊半径/压暗/
白边/圆角/阴影/字体/字号/标题条配色）与 16:9 版逐项对齐。
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

W, H = 1440, 1440
OUT = 'assets/taptap-shots/submit/00-宣传图-1440x1440.png'
FONT_BD = 'C:/Windows/Fonts/msyhbd.ttc'
SHOT = 'assets/taptap-shots/submit/01-主界面.png'

# —— 以下参数与 16:9 版保持一致（改动需同步两个脚本）——
BG_BLUR = 28
BG_DARK_ALPHA = 0.35
BG_DARK_RGB = '#3A2A18'
FRAME_PAD = 12
FRAME_RGB = '#FFFFFF'
RADIUS = 30
SHADOW_PAD = 20
SHADOW_RGBA = (20, 12, 6, 150)
SHADOW_BLUR = 26
TITLE = '便便放置物语'
TITLE_SIZE = 60
TITLE_STRIP = (40, 26, 14, 175)
TITLE_STRIP_H = 96
TITLE_RGBA = (255, 250, 240, 255)
# ————————————————————————————————————————

src = Image.open(SHOT).convert('RGB')
sw, sh = src.size

# 背景：同图放大铺满 + 高斯模糊 + 压暗
scale = max(W / sw, H / sh)
bg = src.resize((int(sw * scale), int(sh * scale)), Image.LANCZOS)
bx = (bg.width - W) // 2
by = (bg.height - H) // 2
bg = bg.crop((bx, by, bx + W, by + H)).filter(ImageFilter.GaussianBlur(BG_BLUR))
bg = Image.blend(bg, Image.new('RGB', (W, H), BG_DARK_RGB), BG_DARK_ALPHA)
canvas = bg.convert('RGBA')

# 前景：同一张实机截图等比放大居中（方形画布更高，前景随之放大）
fh = 1240
fw = int(sw * fh / sh)
fg = src.resize((fw, fh), Image.LANCZOS)
fx = (W - fw) // 2
fy = (H - fh) // 2 - 10

pad = SHADOW_PAD
shadow = Image.new('RGBA', (fw + pad * 2, fh + pad * 2), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle(
    (pad, pad, pad + fw - 1, pad + fh - 1), radius=RADIUS + 6, fill=SHADOW_RGBA)
shadow = shadow.filter(ImageFilter.GaussianBlur(SHADOW_BLUR))
canvas.alpha_composite(shadow, (fx - pad, fy - pad))

frame = Image.new('RGB', (fw + FRAME_PAD, fh + FRAME_PAD), FRAME_RGB)
fmask = Image.new('L', frame.size, 0)
ImageDraw.Draw(fmask).rounded_rectangle(
    (0, 0, frame.width - 1, frame.height - 1), radius=RADIUS + 6, fill=255)
canvas.paste(frame, (fx - FRAME_PAD // 2, fy - FRAME_PAD // 2), fmask)
gmask = Image.new('L', fg.size, 0)
ImageDraw.Draw(gmask).rounded_rectangle((0, 0, fw - 1, fh - 1), radius=RADIUS, fill=255)
canvas.paste(fg, (fx, fy), gmask)

# 标题：唯一文字，叠在前景画面底部
fb = ImageFont.truetype(FONT_BD, TITLE_SIZE)
d = ImageDraw.Draw(canvas)
tw = d.textlength(TITLE, font=fb)
ty = fy + fh - 108
strip = Image.new('RGBA', (fw, TITLE_STRIP_H), TITLE_STRIP)
canvas.alpha_composite(strip, (fx, ty - 8))
ImageDraw.Draw(canvas).text(
    (fx + (fw - tw) // 2, ty + 8), TITLE, font=fb, fill=TITLE_RGBA)

canvas.convert('RGB').save(OUT)
size = os.path.getsize(OUT)
print('输出:', OUT, canvas.size, '%.2f MB' % (size / 1048576.0))
assert canvas.size == (W, H)
assert size < 4 * 1024 * 1024, '超过 4MB 上限'
print('校验通过：1440x1440 PNG / <4MB')
