import subprocess,json,urllib.request,os
from PIL import Image
keys=['brilliant','moss','ore','beetle']
out=[]
for k in keys:
    src='_art_raw/%s.png'%k
    r=subprocess.run(['mediakit-cli','image','remove-image-background','--image-url',os.path.abspath(src),'--scene','general','--output-format','png'],capture_output=True,text=True)
    try:
        j=json.loads(r.stdout)
        u=j.get('image_url') or j.get('data',{}).get('image_url')
    except Exception:
        print(k,'RAW',r.stdout[:300],r.stderr[:200]); continue
    req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    d=urllib.request.urlopen(req,timeout=60).read()
    p='_art_cut/%s.png'%k
    os.makedirs('_art_cut',exist_ok=True); open(p,'wb').write(d)
    im=Image.open(p).convert('RGBA')
    bb=im.getbbox(); im=im.crop(bb)
    side=max(im.size); canvas=Image.new('RGBA',(side,side),(0,0,0,0))
    canvas.paste(im,((side-im.width)//2,(side-im.height)//2),im)
    size=512 if k in ('brilliant','beetle') else 384
    canvas.resize((size,size),Image.LANCZOS).save('assets/art/%s.webp'%k,'WEBP',quality=88,method=6)
    out.append((k,size,round(os.path.getsize('assets/art/%s.webp'%k)/1024)))
print(out)
