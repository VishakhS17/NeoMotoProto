# compare.py: photo beside model
from PIL import Image,ImageDraw
import numpy as np
D="reference/bikes/390-duke/owner-photos/"; W="reference/3d/duke390-build/web/"; bg=(242,241,236)
def crop(m,web):
    a=np.array(m).astype(int); h,w=a.shape[:2]; k=np.abs(a-a[3,3]).max(2)>70; web and k[int(h*.6):,int(w*.84):].fill(False); y,x=np.nonzero(k); p=12; return m.crop((max(0,x.min()-p),max(0,y.min()-p),min(w,x.max()+p),min(h,y.max()+p)))
s=Image.new("RGB",(1660,1640),bg); d=ImageDraw.Draw(s)
for i,(a,b) in enumerate((("orange-front-left.png","cmp0"),("orange-right-side.webp","cmp1"),("blue-left-side.webp","cmp2"))):
    p=Image.open(D+a).convert("RGBA"); q=Image.new("RGBA",p.size,bg+(255,)); q.alpha_composite(p); p=q.convert("RGB")
    if "right-side" in a: p.paste(bg,(0,0,250,170))
    for j,m in enumerate((crop(p,0),crop(Image.open(W+b+".png").convert("RGB"),1))):
        k=min(800/m.width,515/m.height); m=m.resize((int(m.width*k),int(m.height*k)),1); s.paste(m,(25+j*825,30+i*535))
        if i==1: a_=np.array(m).astype(int); z=a_[int(m.height*.22):int(m.height*.40),int(m.width*.45):int(m.width*.62)].reshape(-1,3); print(("photo","model")[j],np.median(z[(z[:,0]>180)&(z[:,2]<120)],0))
d.text((30,8),"PHOTO",fill="black"); d.text((855,8),"OUR MODEL",fill="black"); s.save("screenshots/d7-configurator/duke-photo-beside-model.png")
