import json,subprocess,urllib.request,io,os
from PIL import Image
keys=["s_classic","s_gold","s_jade","s_ice","s_grape","s_lava","s_rainbow","s_shades","s_super",
"s_candy","s_neon","s_galaxy","s_diamond","s_mecha","s_dragon","s_ghost","s_void"]
for k in keys:
    r=subprocess.run(['mediakit-cli','image','remove-image-background','--image-url','_art_raw/%s.png'%k,
        '--scene','general','--output-format','png'],capture_output=True,text=True)
    t=r.stdout; i=t.find('{')
    try: url=json.loads(t[i:])['image_url']
    except Exception: print(k,'FAIL'); continue
    im=Image.open(io.BytesIO(urllib.request.urlopen(url).read())).convert('RGBA')
    bb=im.getbbox()
    if bb: im=im.crop(bb)
    w,h=im.size; s=max(w,h)
    c=Image.new('RGBA',(s,s),(0,0,0,0)); c.paste(im,((s-w)//2,(s-h)//2),im)
    c.resize((512,512),Image.LANCZOS).save('assets/art/%s.webp'%k,'WEBP',quality=88,method=6)
    print(k,os.path.getsize('assets/art/%s.webp'%k)//1024,'KB')
