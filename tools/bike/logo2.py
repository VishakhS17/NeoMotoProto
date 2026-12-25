import numpy as np
from PIL import Image,ImageFilter
I=Image.open("ref/tank.jpg").convert("RGB"); print(I.size); s=I.size[0]/1200
q=[(163,742),(152,890),(436,922),(405,774)]; q=[(a*s,b*s) for a,b in q]   # tl, bl, br, tr on the photo
T=I.transform((2048,1160),Image.QUAD,[v for p in q for v in p],Image.BICUBIC); a=np.asarray(T).astype(np.float32); w=np.clip((np.minimum(a[...,1],a[...,2])-70)/110,0,1)
m=Image.fromarray((w*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)); w=np.clip((np.asarray(m)/255.-.5)*8+.5,0,1); ys,xs=np.where(w>.5); print(xs.min(),xs.max(),ys.min(),ys.max())
w=w[ys.min()-14:ys.max()+14,xs.min()-14:xs.max()+14]; o=np.full((*w.shape,4),255,np.uint8); o[...,:3]=(246,245,241); o[...,3]=w*255; im=Image.fromarray(o); pd=Image.new("RGBA",(int(im.size[0]*1.12),int(im.size[1]*1.2)),(246,245,241,0)); pd.paste(im,((pd.size[0]-im.size[0])//2,(pd.size[1]-im.size[1])//2)); im=pd; print(im.size); im.resize((1024,int(1024*im.size[1]/im.size[0])),Image.LANCZOS).save("tex/logo.png")
bg=Image.new("RGBA",(1024,600),(186,10,18,255)); l=Image.open("tex/logo.png"); bg.alpha_composite(l); bg.save("v.png"); print(l.size)
# tank paint: stripes only, mapped from above
W,H=64,2048; t=np.zeros((H,W,3),np.float32); t[:]=(178,7,15); y=np.linspace(-.19,.19,H); e=lambda a,b:np.clip(.5+(y-a)/.0002,0,1)*np.clip(.5+(b-y)/.0002,0,1); k=(e(-.0405,-.0135)+e(-.0062,.0062)+e(.0135,.0405))[:,None,None]
t=t*(1-k)+np.array([243,242,238])*k; Image.fromarray(t.astype(np.uint8)[::-1]).save("tex/paint.png")
