import json,subprocess,urllib.request,io,os
from PIL import Image
keys=["slime","guard","rat","ghost","knight","beast","plunger","gold","alien","alchemy","queen",
      "poop","compressed","dry","fertilizer","goldpoop","shards","essence"]
os.makedirs('assets/art',exist_ok=True)
for k in keys:
    src='_art_raw/%s.png'%k
    out=subprocess.run(['mediakit-cli','image','remove-image-background','--image-url',src,
        '--scene','general','--output-format','png'],capture_output=True,text=True)
    txt=out.stdout
    i=txt.find('{')
    try:
        d=json.loads(txt[i:])
        url=d['image_url']
    except Exception as e:
        print(k,'FAIL',out.stdout[-200:],out.stderr[-200:]); continue
    data=urllib.request.urlopen(url).read()
    im=Image.open(io.BytesIO(data)).convert('RGBA')
    bb=im.getbbox()
    if bb: im=im.crop(bb)
    w,h=im.size; s=max(w,h)
    canvas=Image.new('RGBA',(s,s),(0,0,0,0))
    canvas.paste(im,((s-w)//2,(s-h)//2),im)
    canvas=canvas.resize((512,512),Image.LANCZOS)
    canvas.save('assets/art/%s.webp'%k,'WEBP',quality=88,method=6)
    print(k,'ok',os.path.getsize('assets/art/%s.webp'%k)//1024,'KB')
