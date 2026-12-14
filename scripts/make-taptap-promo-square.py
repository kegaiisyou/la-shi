# -*- coding: utf-8 -*-
"""生成 TapTap 1:1 宣传图：1440x1440（竖版实机录屏的视频封面）。

重要：后台实际已上传的 16:9 宣传图是【插画版】（艺术字标题 + 角色群 +
浅黄绿背景），不是实机截图。按平台「不同尺寸宣传图核心视觉元素应保持一致」
的要求，1:1 必须沿用同一张插画，不能换成实机截图构图。

平台要求：
  - 图中只能有游戏标题，不得出现标题以外的宣传性文字
  - 不得出现游戏图标
  - 高清精美，不得直接使用游戏截图或简单拼贴
  - 与 16:9 宣传图核心视觉元素保持一致
  - 仅 JPG/PNG，<4MB，尺寸不低于 1440x1440

做法：以同一张 1920x1080 插画为唯一素材，做「中央清晰 + 四周柔和虚化」的
方形延展——中央层完整保留标题与全部角色（不裁切、不缩放变形），上下用
同一张图的放大模糊版铺底并羽化融合，再点缀从原图抠出的星星。整体是一张
连续的方形海报，没有框中框、没有多图平铺拼接。

源图：assets/promo-src/promo-16x9-source.jpg（后台已上传的 16:9 件，入库保存）
产出：assets/taptap-shots/submit/00-宣传图-1440x1440.png（提审素材，不入库）
"""
from PIL import Image, ImageDraw, ImageFilter
import os

W = H = 1440
SRC = 'assets/promo-src/promo-16x9-source.jpg'
OUT = 'assets/taptap-shots/submit/00-宣传图-1440x1440.png'
GREEN = (216, 231, 162)   # 原图背景主色，采样自四角

src = Image.open(SRC).convert('RGB')
assert src.size == (1920, 1080), '源图应为后台已上传的 1920x1080 插画，实际 %s' % (src.size,)
os.makedirs(os.path.dirname(OUT), exist_ok=True)

# 中央清晰层：等比缩放到满宽，完整保留标题与全部角色
mh = round(W * src.height / src.width)  # 810
mid = src.resize((W, mh), Image.LANCZOS)
my = (H - mh) // 2

# 背景层：同一张图放大铺满 + 高斯模糊，与浅绿混合保持明亮氛围
scale = max(W / src.width, H / src.height)
bg = src.resize((int(src.width * scale), int(src.height * scale)), Image.LANCZOS)
bx = (bg.width - W) // 2
by = (bg.height - H) // 2
bg = bg.crop((bx, by, bx + W, by + H)).filter(ImageFilter.GaussianBlur(48))
bg = Image.blend(bg, Image.new('RGB', (W, H), GREEN), 0.26)
canvas = bg.convert('RGBA')

# 中央层上下羽化，与模糊背景自然融合（避免硬接缝 / 框中框）
feather = 90
alpha = Image.new('L', (W, mh), 255)
ad = ImageDraw.Draw(alpha)
for y in range(feather):
    v = int(255 * y / feather)
    ad.line([(0, y), (W, y)], fill=v)
    ad.line([(0, mh - 1 - y), (W, mh - 1 - y)], fill=v)
mid.putalpha(alpha)
canvas.alpha_composite(mid, (0, my))

# 点缀：从原图抠出星星（颜色键去浅绿底），散落在上下虚化区
def cut_star(cx, cy, half, size, opacity):
    s = src.crop((cx - half, cy - half, cx + half, cy + half)).convert('RGBA')
    px = s.load()
    for yy in range(s.height):
        for xx in range(s.width):
            r, g, b = px[xx, yy][:3]
            dist = abs(r - GREEN[0]) + abs(g - GREEN[1]) + abs(b - GREEN[2])
            if dist < 55:
                px[xx, yy] = (r, g, b, 0)
            elif dist < 115:
                px[xx, yy] = (r, g, b, int(255 * (dist - 55) / 60))
    s = s.resize((size, size), Image.LANCZOS)
    s.putalpha(s.getchannel('A').point(lambda a: int(a * opacity)))
    return s

stars = [
    (1102, 178, 82, 96, (270, 92, 0.62)),    # 大金星
    (1653, 178, 82, 88, (1130, 168, 0.55)),  # 大金星
    (1084, 320, 68, 70, (210, 1250, 0.50)),  # 蓝星
    (1724, 320, 68, 78, (1170, 1290, 0.48)), # 蓝星
]
for cx, cy, half, size, (dx, dy, op) in stars:
    st = cut_star(cx, cy, half, size, op)
    canvas.alpha_composite(st, (dx, dy))

canvas.convert('RGB').save(OUT)
size = os.path.getsize(OUT)
assert canvas.size == (W, H)
assert size < 4 * 1024 * 1024, '超过 4MB 上限'
print('输出:', OUT, canvas.size, '%.2f MB' % (size / 1048576.0))
print('校验通过：1440x1440 PNG / <4MB / 与 16:9 同一张源插画')
