import json,subprocess,urllib.request,io,os
from PIL import Image
keys=["e_crown","e_hat","e_shades","e_goggles","e_spoon","e_sword","e_tee","e_coat","e_lid","e_mirror",
 "e_glove","e_boxing","e_pants","e_shorts","e_boots","e_sneaker","e_scarf","e_chain",
 "v_pot","v_toilet","v_sink","v_tub","v_pool","v_lake","v_sea","v_galaxy"]
for k in keys:
    src='_art_raw/%s.png'%k
    r=subprocess.run(['mediakit-cli','image','remove-image-background','--image-url',src,
        '--scene','general','--output-format','png'],capture_output=True,text=True)
    t=r.stdout; i=t.find('{')
    try: url=json.loads(t[i:])['image_url']
    except Exception: print(k,'FAIL'); continue
    data=urllib.request.urlopen(url).read()
    im=Image.open(io.BytesIO(data)).convert('RGBA'); bb=im.getbbox()
    if bb: im=im.crop(bb)
    w,h=im.size; s=max(w,h)
    c=Image.new('RGBA',(s,s),(0,0,0,0)); c.paste(im,((s-w)//2,(s-h)//2),im)
    c=c.resize((384,384),Image.LANCZOS)
    c.save('assets/art/%s.webp'%k,'WEBP',quality=88,method=6)
    print(k,os.path.getsize('assets/art/%s.webp'%k)//1024,'KB')
