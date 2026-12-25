from lib3d import *
from PIL import ImageDraw,ImageFont,ImageFilter
import math
D=np.load("face.npz"); c,n,col=D['c'],D['n'],D['col'].astype(int); uv=np.load("bike.npz")['uv']
nonred=~((col[:,0]>120)&(col[:,1]<90)&(col[:,2]<100))
ZV=[.325,.342,.350,.359]
ZT=lambda x:np.interp(x,[-.36,-.32,-.28,-.22],ZV)
m=nonred&(n[:,2]>.15)&(c[:,2]>.2)&(np.abs(c[:,1])<.075)&(c[:,2]<ZT(c[:,0]))&(((c[:,0]>-.318)&(c[:,0]<-.224))|((c[:,0]>-.36)&(c[:,0]<=-.318)&(np.abs(c[:,1])>.024)))
print("logo faces",m.sum())
im=np.asarray(Image.open("Image_0.png").convert("RGB")); H=im.shape[0]
mask=Image.new("L",(H,H)); d=ImageDraw.Draw(mask)
for t in uv[m]%1: d.polygon([(float(u*H),float((1-v)*H)) for u,v in t],fill=255,outline=255)
mask=mask.filter(ImageFilter.MaxFilter(7)); M=np.asarray(mask)>0
f=im.astype(np.float32)
f[M]=(208,31,40)
r,g,b=f[...,0],f[...,1],f[...,2]
red=np.clip((r-np.maximum(g,b)-60)/60,0,1)[...,None]   # paint only
f=f*(1-red)+np.stack([r*.86,g*.42,b*.42],-1)*red
A=Image.fromarray(np.clip(f,0,255).astype(np.uint8)).resize((4096,4096),Image.LANCZOS); A.save("tex/color.png")
mr=np.asarray(Image.open("Image_1.png").convert("RGB")).copy(); h=mr.shape[0]
m2=np.asarray(mask.resize((h,h)))>0; mr[m2]=(255,50,0)
met=mr[...,2]/255.; ro=mr[...,1].astype(np.float32)
lum=np.asarray(Image.fromarray(im).resize((h,h))).mean(-1)
tgt=np.where(lum>150,56,72)          # ~.22 bright metal, .28 dark metal
ro=ro*(1-met)+np.maximum(ro,tgt)*met
blk=lum<55; mr[...,2]=np.where(blk,0,mr[...,2]); met=mr[...,2]/255.; ro=np.where(blk,np.maximum(mr[...,1],80),ro)
mr[...,1]=np.clip(ro,0,255); Image.fromarray(mr).resize((2048,2048),Image.LANCZOS).save("tex/mr.png")
nm=np.asarray(Image.open("Image_2.png").convert("RGB")).copy(); nm[np.asarray(mask.filter(ImageFilter.MaxFilter(15)).resize(nm.shape[1::-1]))>0]=(128,128,255); Image.fromarray(nm).resize((2048,2048),Image.LANCZOS).save("tex/normal.png")
def dial(name,mx,step,unit,redfrom):
    N=1024; I=Image.new("RGB",(N,N),(12,13,15)); g=ImageDraw.Draw(I); C=N/2
    F=lambda s:ImageFont.truetype("C:/Windows/Fonts/bahnschrift.ttf",s)
    g.ellipse([14,14,N-14,N-14],outline=(70,72,76),width=5)
    P=lambda a,r:(C+r*math.cos(a),C+r*math.sin(a)); k=mx//step*5
    for i in range(k+1):
        a=math.radians(135+270*i/k); big=i%5==0; v=i/5*step; cl=(214,52,40) if v>=redfrom else (238,238,232)
        g.line([P(a,470),P(a,400 if big else 435)],fill=cl,width=13 if big else 6)
        if big and (mx//step<=12 or (i//5)%2==0): g.text(P(a,335),str(int(v)),font=F(66),fill=cl,anchor="mm")
    g.text((C,C+150),unit,font=F(46),fill=(180,182,186),anchor="mm")
    g.rounded_rectangle([C-105,C+215,C+105,C+285],10,fill=(150,160,148)); g.text((C,C+250),"006500" if unit=="km/h" else "N",font=F(46),fill=(25,28,26),anchor="mm")
    a=math.radians(135); q=[P(a,375),P(a+1.57,13),P(a+3.14,70),P(a-1.57,13)]; g.polygon(q,fill=(232,86,30)); g.ellipse([C-38,C-38,C+38,C+38],fill=(34,35,38),outline=(90,92,96),width=4)
    I.resize((512,512),Image.LANCZOS).save(f"tex/{name}.png")
dial("speedo",200,20,"km/h",999); dial("tacho",9,1,"x1000 rpm",7.5)
im2=Image.new("RGB",(1024,512)); im2.paste(Image.open("tex/speedo.png"),(0,0)); im2.paste(Image.open("tex/tacho.png"),(512,0)); im2.save("dials.png")
