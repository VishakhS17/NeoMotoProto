# colour-option artwork: round badge, outlined lettering, 120th crest, panel graphic, brass emblem
import math,sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT=sys.argv[1]; F=lambda s,f:ImageFont.truetype("C:/Windows/Fonts/"+f,s)
def save(im,n):
    im.save(f"art/{n}.png")
    if not n.endswith("120"): im.save(f"{OUT}/{n}.webp",quality=88,alpha_quality=95,method=6)   # the 120th art is packed inside the model
def sm(a,lo,hi): t=np.clip((a-lo)/(hi-lo),0,1); return t*t*(3-2*t)
# --- round badge, straightened from the green tank photo
im=Image.open("col/20.png").convert("L"); c0=(655+845/1.391-600/1.391,829+234/1.391); g=np.asarray(im).astype(np.float32); pts=[]
for i in range(360):
    a=math.radians(i); 
    for r in np.arange(140,60,-.5):
        x,y=c0[0]+r*math.cos(a),c0[1]+r*math.sin(a)
        if all(g[int(y-k*math.sin(a)),int(x-k*math.cos(a))]<62 for k in(0,2,4)): pts.append((x,y)); break
P=np.array(pts); 
for _ in range(6):
    X=P-P.mean(0); s_=80; M=np.stack([X[:,0]**2,X[:,0]*X[:,1],X[:,1]**2,X[:,0],X[:,1]],1)/s_; k=np.linalg.lstsq(M,np.ones(len(X)),rcond=None)[0]; e=np.abs(M@k-1); mn=P.mean(0); P=P[e<np.quantile(e,.93)]
A=np.array([[k[0],k[1]/2],[k[1]/2,k[2]]])/s_; b=k[3:]/s_; ce=-np.linalg.solve(2*A,b); q=1+ce@A@ce; w,V=np.linalg.eigh(A/q); T=V@np.diag(1/np.sqrt(w))@V.T; ce=ce+mn; print("badge ellipse",ce.round(1),(1/np.sqrt(w)).round(1),len(P))
lt=np.array([655+(718-600)/1.391,829+100/1.391]); rt=np.array([655+(980-600)/1.391,829+240/1.391]); Ti=np.linalg.inv(T); u=Ti@(rt-lt); an=math.atan2(u[1],u[0])+math.radians(2.2); Rm=np.array([[math.cos(an),-math.sin(an)],[math.sin(an),math.cos(an)]]); B=T@Rm
if np.linalg.det(B)<0: print("flip")
n=1024; rr=n/2*.925; s=B/rr; o=ce-s@np.array([n/2,n/2]); W=np.asarray(im.transform((n,n),Image.AFFINE,(s[0,0],s[0,1],o[0],s[1,0],s[1,1],o[1]),Image.BICUBIC)).astype(np.float32)
W=np.asarray(Image.fromarray(np.clip(W,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32); m=sm(W,88,132); yy,xx=np.mgrid[0:n,0:n]; rad=np.hypot(xx-n/2,yy-n/2); m=np.where(rad>rr*.985,1,m); al=np.clip((n/2-3-rad)/1.5+.5,0,1)
for nm,lite,dark in(("badge-silver",(226,227,226),(17,17,19)),("badge-gold",(190,132,62),(17,17,22))):
    o_=np.zeros((n,n,4),np.uint8); o_[...,:3]=(np.array(dark)*(1-m[...,None])+np.array(lite)*m[...,None]); o_[...,3]=al*255; pd=Image.new('RGBA',(544,544),(*lite,0)); pd.paste(Image.fromarray(o_).resize((512,512),Image.LANCZOS),(16,16)); save(pd,nm)   # clear border, so the edge never smears
# --- lettering, plain and with the black surround
L=Image.open("tex/logo.png"); a=np.asarray(L)[...,3]; h,w_=a.shape; D=Image.new("L",(w_,h),0); D.paste(Image.fromarray(a)); 
o_=np.zeros((h,w_,4),np.uint8); o_[...,:3]=255; o_[...,3]=a; save(Image.fromarray(o_),"lettering")
pad=40; big=Image.new("L",(w_+2*pad,h+2*pad),0); big.paste(Image.fromarray(a),(pad,pad)); dl=big.filter(ImageFilter.GaussianBlur(1))
from scipy.ndimage import distance_transform_edt as edt, binary_closing, binary_fill_holes
msk=np.asarray(big)>127; ds=edt(~msk); solid=binary_fill_holes(ds<21); ds2=edt(solid)-edt(~solid); ol=np.clip(ds2+.5,0,1); wh=np.asarray(big)/255.
o_=np.zeros((*msk.shape,4),np.uint8); o_[...,:3]=(np.array([14,14,16])*(1-wh[...,None])+np.array([243,242,238])*wh[...,None]); o_[...,3]=ol*255; save(Image.fromarray(o_),"lettering-outline"); print("outline size",msk.shape,"plain",(h,w_))
# --- 120th crest, straightened from the tank-top photo
im=Image.open("col/02.png").convert("RGB"); z=2.045; c=np.array([270+310/z,486+(1135-950)/z]); rv=np.array([130,42])/z; uv=np.array([177,-132])/z; W_,H_=720,1000; aa,bt,bb=1.75,1.15,1.72
M=np.stack([rv*2*aa/W_,-uv*(bt+bb)/H_],1); o0=c-rv*aa+uv*bt; C=np.asarray(im.transform((W_,H_),Image.AFFINE,(M[0,0],M[0,1],o0[0],M[1,0],M[1,1],o0[1]),Image.BICUBIC)).astype(np.float32)
m=sm(C[...,0]-.35*C[...,2],70,135); Image.fromarray(C.clip(0,255).astype(np.uint8)).save("art/crest_raw.png"); Image.fromarray((m*255).astype(np.uint8)).save("art/crest_m.png")
m[826:]=0; cr_=Image.fromarray((m*255).astype(np.uint8)); ImageDraw.Draw(cr_).text((357,858),"LIMITED EDITION",font=F(32,"georgia.ttf"),fill=255,anchor="mm"); cr_=cr_.crop((100,40,620,880)); o_=np.zeros((840,520,4),np.uint8); o_[...,:3]=(222,158,52); o_[...,3]=np.asarray(cr_); save(Image.fromarray(o_),"crest-120")
# --- side-panel graphic
n=1024; I=Image.new("L",(n*2,int(n*1.42)),0); d=ImageDraw.Draw(I); cx=n; 
d.text((cx,130),"ROYAL ENFIELD",font=F(168,"georgiab.ttf"),fill=255,anchor="mm")
def path(p,wd): 
    for col_,w2 in((255,wd),(0,wd*.80),(255,wd*.60),(0,wd*.38),(255,wd*.18)):
        d.line(p,fill=col_,width=int(w2),joint="curve")
        for q_ in(p[0],p[-1]): d.ellipse([q_[0]-w2/2,q_[1]-w2/2,q_[0]+w2/2,q_[1]+w2/2],fill=col_)
def arc(x,y,r,a0,a1,n_=30): return [(x+r*math.cos(math.radians(t)),y+r*math.sin(math.radians(t))) for t in np.linspace(a0,a1,n_)]
t0,b0=300,760; path([(cx-330,t0+10),(cx-260,t0),(cx-260,b0)],130)
path(arc(cx-10,t0+105,105,180,360)+[(cx+95,t0+170),(cx-105,b0-90),(cx-105,b0),(cx+105,b0)],130)
path(arc(cx+290,t0+100,100,180,360)+arc(cx+290,b0-100,100,0,180)+[(cx+190,t0+100)],130)
for y in(690,745,800): d.rectangle([90,y,cx-400,y+26],fill=255); d.rectangle([cx+470,y,2*n-90,y+26],fill=255)
d.text((cx,985),"Year Edition",font=F(250,"BRUSHSCI.TTF"),fill=255,anchor="mm"); d.text((cx,1190),"CONTINENTAL",font=F(130,"arialbd.ttf"),fill=255,anchor="mm"); d.rounded_rectangle([cx+170,1275,cx+490,1385],16,fill=255); d.text((cx+330,1330),"GT 650",font=F(84,"arialbd.ttf"),fill=0,anchor="mm")
I=I.resize((1024,int(512*1.42)),Image.LANCZOS); o_=np.zeros((I.height,I.width,4),np.uint8); a_=np.asarray(I)/255.; yy,xx=np.mgrid[0:I.height,0:I.width]; dk=np.clip((246-np.hypot(xx-512,yy-302))/22,0,1); al_=a_+dk*(1-a_); o_[...,:3]=(np.array([13,13,14])*(dk*(1-a_))[...,None]+np.array([228,182,74])*a_[...,None])/np.maximum(al_,1e-3)[...,None]+np.array([228,182,74])*(al_<1e-3)[...,None]; o_[...,3]=al_*255   # dark disc hides the standard badge underneath
save(Image.fromarray(o_),"panel-120"); print("panel",I.size)
# --- brass emblem: sun ring round an RE monogram
n=1024; c=n/2; I=Image.new("L",(n,n),70); d=ImageDraw.Draw(I); cir=lambda r,f,w=0:d.ellipse([c-r,c-r,c+r,c+r],**({"outline":f,"width":w} if w else {"fill":f}))
cir(508,225); cir(478,90); cir(470,175); cir(392,235); cir(376,60)
pt=lambda r,a:(c+r*math.cos(math.radians(a)),c+r*math.sin(math.radians(a)))
for i in range(12):
    a=i*30; d.polygon([pt(372,a),pt(238,a-15),pt(238,a+15)],fill=228); d.polygon([pt(330,a),pt(262,a-7),pt(262,a+7)],fill=80); d.polygon([pt(376,a+8),pt(376,a+22),pt(318,a+15)],fill=205)
cir(248,232); cir(228,66)
for t,m_,sp,fl in(("ROYAL ENFIELD",-90,9.5,0),("SINCE 1901",90,9.5,1)):
    for i,ch in enumerate(t):
        q=m_+(i-(len(t)-1)/2)*sp*(-1 if fl else 1); T_=Image.new("L",(120,120),0); ImageDraw.Draw(T_).text((60,60),ch,font=F(66,"georgiab.ttf"),fill=255,anchor="mm"); T_=T_.rotate(-(q+90) if not fl else -(q-90),resample=Image.BICUBIC); x,y=pt(431,q); I.paste(60,(int(x-60),int(y-60)),T_)
d.text((c-70,c),"R",font=F(300,"georgia.ttf"),fill=238,anchor="mm"); d.text((c+92,c),"E",font=F(300,"georgia.ttf"),fill=238,anchor="mm")
g=np.asarray(I.filter(ImageFilter.GaussianBlur(1.5)).resize((512,512),Image.LANCZOS))/255.; o_=np.stack([22+g**1.7*200,15+g**1.7*166,8+g**1.7*98],-1).clip(0,255).astype(np.uint8); Image.fromarray(o_).save("tex/emblem.png")
# --- leather grain
rng=np.random.default_rng(5); n=512; Pn=rng.random((1500,2))*n; from scipy.spatial import cKDTree
T3=np.concatenate([Pn+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)]); yy,xx=np.mgrid[0:n,0:n]; dd,_=cKDTree(T3).query(np.stack([xx,yy],-1).reshape(-1,2),k=2); hgt=np.clip((dd[:,1]-dd[:,0]).reshape(n,n)/5,0,1)**.6; hgt=np.asarray(Image.fromarray((hgt*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))/255.
gx=np.roll(hgt,-1,1)-np.roll(hgt,1,1); gy=np.roll(hgt,-1,0)-np.roll(hgt,1,0); N=np.stack([-gx*.9,gy*.9,np.ones_like(gx)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).save("tex/leather_n.png"); Image.fromarray(np.repeat((33+9*hgt)[...,None],3,-1).astype(np.uint8)).save("tex/leather.png")
v=Image.new("RGB",(1800,1300),(90,110,130)); x=y=0
for i,f in enumerate(("art/badge-silver.png","art/badge-gold.png","art/lettering-outline.png","art/panel-120.png","tex/emblem.png","art/crest_raw.png","art/crest_m.png","tex/leather_n.png")):
    im=Image.open(f).convert("RGBA"); im.thumbnail((440,620)); v.paste(im,((i%4)*450,i//4*640),im)
v.save("v.png")
