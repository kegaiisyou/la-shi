from PIL import Image, ImageFilter
import sys, os
from collections import deque

def cut(src, dst, tol=18, white_loose=False):
    im = Image.open(src).convert('RGBA')
    w, h = im.size
    px = im.load()
    # 边缘平均色作为背景基准
    samples = [px[x, y][:3] for x in range(0, w, 8) for y in [0, h-1]] + [px[x, y][:3] for y in range(0, h, 8) for x in [0, w-1]]
    br = sum(s[0] for s in samples)/len(samples); bg = sum(s[1] for s in samples)/len(samples); bb = sum(s[2] for s in samples)/len(samples)
    seen = bytearray(w*h)
    q = deque()
    for x in range(w):
        for y in (0, h-1): q.append((x,y))
    for y in range(h):
        for x in (0, w-1): q.append((x,y))
    while q:
        x, y = q.popleft()
        i = y*w+x
        if seen[i]: continue
        seen[i] = 1
        r,g,b,a = px[x,y]
        if a == 0: continue
        # 距离背景色
        d = max(abs(r-br), abs(g-bg), abs(b-bb))
        if d > tol: continue
        px[x,y] = (r,g,b,0)
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx, ny = x+dx, y+dy
            if 0 <= nx < w and 0 <= ny < h: q.append((nx,ny))
    bbox = im.getbbox()
    if not bbox: return None
    im = im.crop(bbox)
    # 留 6% 边距
    side = max(im.size)
    pad = int(side*0.06)
    canvas = Image.new('RGBA', (side+pad*2, side+pad*2), (0,0,0,0))
    canvas.paste(im, ((canvas.size[0]-im.size[0])//2, (canvas.size[1]-im.size[1])//2), im)
    canvas = canvas.resize((512,512), Image.LANCZOS)
    canvas.save(dst, 'WEBP', quality=92, method=6)
    return os.path.getsize(dst)

if __name__ == '__main__':
    jobs = {
      'diaper': ('_tmp/mon/diaper.png', 22),
      'soap': ('_tmp/mon/soap.png', 26),
      'spore': ('_tmp/mon/spore.png', 18),
      'worm': ('_tmp/mon/worm.png', 18),
      'orbitpoop': ('_tmp/mon/orbitpoop.png', 20),
      'scroll': ('_tmp/mon/scroll.png', 12),
      'lava_worm': ('_tmp/mon/lava_worm.png', 22),
      'hound': ('_tmp/mon/hound.png', 20),
      'scribe': ('_tmp/mon/scribe.png', 16),
      'spider': ('_tmp/mon/spider.png', 18),
      'cloudpuff': ('_tmp/mon/cloudpuff.png', 10),
      'eye': ('_tmp/mon/eye.png', 20),
    }
    for name, (src, tol) in jobs.items():
        out = 'assets/art/%s.webp' % name
        size = cut(src, out, tol)
        print(name, size)
