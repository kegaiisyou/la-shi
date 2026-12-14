# -*- coding: utf-8 -*-
"""生成 TapTap 宣传图 1620x1080：真实游戏截图 + 标题卖点，规避货不对板。"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1620, 1080
SHOT = 'assets/taptap-shots/submit/01-主界面.png'
OUT = 'assets/taptap-shots/submit/00-宣传图-1620x1080.png'
FONT_BD = 'C:/Windows/Fonts/msyhbd.ttc'
FONT_RG = 'C:/Windows/Fonts/msyh.ttc'

# 画布：暖色渐变底
canvas = Image.new('RGB', (W, H), '#F6E7C8')
d = ImageDraw.Draw(canvas)
for y in range(H):
    t = y / H
    r = int(250 - 18 * t); g = int(238 - 26 * t); b = int(210 - 34 * t)
    d.line([(0, y), (W, y)], fill=(r, g, b))

# 左侧：游戏实截图（缩到合适高度，加圆角白边和阴影）
shot = Image.open(SHOT).convert('RGB')
sw, sh = shot.size
target_h = 900
target_w = int(sw * target_h / sh)
shot = shot.resize((target_w, target_h), Image.LANCZOS)

# 圆角遮罩
radius = 34
mask = Image.new('L', shot.size, 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle((0, 0, shot.width - 1, shot.height - 1), radius=radius, fill=255)
# 阴影
pad = 22
sx = 150
sy = (H - target_h) // 2
shadow = Image.new('RGBA', (shot.width + pad * 2, shot.height + pad * 2), (0, 0, 0, 0))
sd = ImageDraw.Draw(shadow)
sd.rounded_rectangle((pad, pad, pad + shot.width - 1, pad + shot.height - 1), radius=radius + 6, fill=(90, 60, 30, 70))
shadow = shadow.filter(ImageFilter.GaussianBlur(18))
canvas.paste(shadow, (sx - pad, sy - pad), shadow)
# 白边
frame = Image.new('RGB', (shot.width + 14, shot.height + 14), '#FFFFFF')
fmask = Image.new('L', frame.size, 0)
ImageDraw.Draw(fmask).rounded_rectangle((0, 0, frame.width - 1, frame.height - 1), radius=radius + 7, fill=255)
canvas.paste(frame, (sx - 7, sy - 7), fmask)
canvas.paste(shot, (sx, sy), mask)

# 右侧文案
tx = sx + target_w + 110
fb_t = ImageFont.truetype(FONT_BD, 92)   # 主标题
fb_s = ImageFont.truetype(FONT_BD, 54)   # 副标题
fr = ImageFont.truetype(FONT_RG, 40)     # 正文
fr_s = ImageFont.truetype(FONT_RG, 32)   # 小字

def text(x, y, s, font, fill):
    d.text((x, y), s, font=font, fill=fill)

ty = 250
text(tx, ty, '便便放置物语', fb_t, '#5A3A20'); ty += 118
text(tx, ty, '按住挤一挤 · 挂机躺收', fb_s, '#8A5A32'); ty += 96

# 分隔线
d.rounded_rectangle((tx, ty, tx + 400, ty + 6), radius=3, fill='#D9A860')
ty += 44

for line in ['挤便便 · 攒币升级', '科技树 · 装备收集', '探索挑战 · 组队同行', '周常活动 · 丰厚奖励']:
    text(tx, ty, line, fr, '#6B4A2A')
    # 小圆点
    d.ellipse((tx - 30, ty + 14, tx - 16, ty + 28), fill='#C98A40')
    ty += 66

# 底部标签
tag_y = H - 150
tags = ['放置挂机', '休闲养成', '轻松解压']
txx = tx
for tag in tags:
    tw = d.textlength(tag, font=fr_s)
    bw = int(tw) + 44
    d.rounded_rectangle((txx, tag_y, txx + bw, tag_y + 58), radius=29, outline='#C98A40', width=3)
    text(txx + 22, tag_y + 10, tag, fr_s, '#8A5A32')
    txx += bw + 18

canvas.save(OUT, quality=95)
print('输出:', OUT, canvas.size)
