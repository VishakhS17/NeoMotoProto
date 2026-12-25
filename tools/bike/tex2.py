import numpy as np,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None; rng=np.random.default_rng(3); H=4096
P=np.load("Position.npy"); N=np.load("Normal.npy").astype(np.float32); x,y,z=P[...,0],P[...,1],P[...,2]; ay=np.abs(y); ok=np.abs(P).max(-1)<2
A=np.asarray(Image.open("Image_0.png").convert("RGB").resize((H,H),Image.LANCZOS)).astype(np.float32); M=np.asarray(Image.open("Image_1.png").convert("RGB")).astype(np.float32); met=M[...,2]/255; ro=M[...,1].copy()/255
r,g,b=A[...,0],A[...,1],A[...,2]; lum=A.mean(-1); mx=A.max(-1); mn=A.min(-1); sat=mx-mn
def blurn(s,k):
    a=rng.normal(size=(H//s,H//s)).astype(np.float32); im=Image.fromarray(a).resize((H,H),Image.BICUBIC); return np.asarray(im)*k
fine=rng.normal(size=(H,H)).astype(np.float32); mid=blurn(4,1); big=blurn(24,1)
C=A.copy(); MT=met.copy(); R=ro.copy()
def put(m,col,mt,rg,keep=0,nz=0):   # keep = how much of the original shading survives
    l=lum[m][:,None]/max(float(np.median(lum[m])) if m.any() else 1,1); C[m]=np.array(col,np.float32)*(1+keep*(np.clip(l,.3,1.8)-1))+(nz*fine[m])[:,None]; MT[m]=mt; R[m]=rg
red=(r>95)&(g<95)&(b<100)&(sat>50); gold=(r>g+6)&(g>b+14)&(r>95)&(met>.3); amber=(r>120)&(g>35)&(g<150)&(b<70)&(r>g*1.35)&~red
black=(mx<78)&ok; metal=(met>.45)&~black&~gold&ok
from scipy.ndimage import gaussian_filter   # drop flecks: a texel follows the majority around it
cand=(metal|black); w_=gaussian_filter(cand.astype(np.float32),7); fr=gaussian_filter(metal.astype(np.float32),7)/np.maximum(w_,1e-3); metal=cand&(fr>.5); black=cand&~metal
# --- metals: remove reflections that were painted into the texture, then finish by part
put(metal,(206,206,207),1,.24,.18)
crank=metal&(z<-.07)&(z>-.40)&(x>-.26)&(x<.20); put(crank,(162,160,157),1,.44,.45,3)
cover=metal&(z<-.075)&(z>-.325)&(x>-.215)&(x<.172)&(ay>.118); put(cover,(214,213,211),1,.19,.10)
top=metal&(z>.02)&(z<.16)&(x>-.26)&(x<.09); put(top,(212,211,209),1,.18,.15)
low=metal&(z<-.18)&(x>.14)&(x<.45); put(low,(168,168,170),1,.38,.45,3)
fork=metal&(x<-.38)&(z<.45); put(fork,(222,222,224),1,.13,.08)
ear=metal&(x<-.38)&(z>.20)&(z<.36)&(ay>.06); put(ear,(196,196,198),1,.30,.1)
put(gold&(x<-.4),(178,150,96),.85,.34,.35); put(gold&(x>.1)&~((x<.36)&(z>0)),(172,146,96),.85,.36,.3)
# --- blacks
put(black,(22,22,23),0,.42,.25)
put(black&(x<-.36)&(z<.09)&(ay<.085),(11,11,12),0,.16)                      # front mudguard, gloss
put(black&(x>.12)&(x<.47)&(z>-.15)&(z<.145)&(ay>.075),(12,12,13),0,.17,.1)      # side panels, gloss
put(black&(x>.66)&(z<.21)&(ay<.10),(15,15,16),0,.24,.1)
frame=black&(ay>.05)&(x>.10)&(z>.135)&(z<.185); put(frame,(20,20,21),0,.30)
sw=ok&(x>.30)&(x<.78)&(z>-.30)&(z<-.085)&(ay<.125)&~((np.hypot(x-.675,z+.243)<.022)&(ay>.095))&~gold&~((x<.43)&(ay>.085)&metal); put(sw,(21,21,22),0,.36)
fl=black&(x<-.40)&(z<.06)&(ay>.062); put(fl,(17,17,18),0,.33)
rub=black&(x<-.24)&(z>.33)&(ay>.17); put(rub,(26,26,27),0,.62,.2,1)
coil=black&(x<-.24)&(x>-.40)&(z<.14)&(z>-.07)&(ay<.06); put(coil,(20,20,21),0,.5,.2)
seat=ok&(x>.150)&(x<.60)&(z>.168)&~red&(lum<110); put(seat,(40,40,42),0,.56,.18); g_=(1+.03*mid+.02*big+.05*fine)[seat]; C[seat]*=g_[:,None]; R[seat]=np.clip(.56+.02*mid[seat]+.03*fine[seat],.4,.8)
leg=ok&(np.abs((x+.69)*.914-(z+.25)*.405)<.036)&(ay>.062)&(ay<.128)&(z<.05)&(z>-.262)&~((np.hypot(x+.69,z+.25)<.020)&(ay>.105)); put(leg,(17,17,18),0,.33)
rf=np.hypot(x+.6833,z+.2384); put(ok&(rf>.323)&(rf<.37)&(ay<.078)&(z>-.13)&(x<-.36)&(z<.10)&~leg,(11,11,12),0,.16)
mount=ok&(x<-.225)&(x>-.42)&(ay<.10)&(z<.02)&(z>-.40)&~cover; put(mount,(20,20,21),0,.40)
# --- red: painted reflections on the switchgear go black; bodywork gets one even colour
put(red&(x<-.28)&(z>.33)&(ay>.09),(20,20,21),0,.45); put(red&~((x>-.42)&(x<.74)&(z>.13))&(x<.85)&(x>-.42),(24,24,25),0,.42); put(red&(x<-.40)&(x>-.6),(200,200,202),1,.25)
pods=ok&(x<-.27)&(x>-.42)&(z>.335)&(z<.44)&(ay>.150)&(lum<140)&~(metal&(fr>.85)); put(pods,(22,22,23),0,.45)
neck=ok&(x<-.298)&(x>-.40)&(ay<.034)&(z>.18)&(z<.362); put(neck,(20,20,21),0,.4)
paint=ok&(((x>-.415)&(x<.170)&(z>.145)&(ay<.19))|((x>.50)&(x<.735)&(z>.168)))&(red)
put(paint,(186,10,18),0,.26)
put(amber,(255,122,8),0,.14,.25); ind=ok&(x<-.5145)&(ay>.158)&(z>.235)&(z<.325); put(ind,(255,120,6),0,.12,.15); ind2=ok&(x>.915)&(ay>.085)&(z>.150)&(z<.212)&(x<.96)&(sat>40); put(ind2,(255,120,6),0,.12,.15)
stalk=ok&(x<-.40)&(ay>.118)&(ay<=.158)&(z>.25)&(z<.31); put(stalk,(20,20,21),0,.4)
tail=(x>.86)&red; put(tail,(176,8,14),0,.12,.45)
np.clip(C,0,255,C)
Image.fromarray(C.astype(np.uint8)).save("tex/color.png")
o=np.stack([np.full_like(R,1),np.clip(R+.018*mid*(R>.15),.05,1),np.clip(MT,0,1)],-1); Image.fromarray((o*255).astype(np.uint8)).resize((2048,2048),Image.LANCZOS).save("tex/mr_noao.png")
nm=np.asarray(Image.open("Image_2.png").convert("RGB")).astype(np.float32).copy()
gx=mid-np.roll(mid,1,1); gy=mid-np.roll(mid,1,0); nm[seat]+=np.stack([gx,gy,gx*0],-1)[seat]*5
fx=fine-np.roll(fine,2,1); fy=fine-np.roll(fine,2,0); q=crank|low; nm[q]+=np.stack([fx,fy,fx*0],-1)[q]*4.5
flat=cover|(black&(x>.12)&(x<.47)&(z>-.15)&(z<.145)&(ay>.075)); nm[flat]=nm[flat]*.35+np.array([128,128,255])*.65
Image.fromarray(np.clip(nm,0,255).astype(np.uint8)).resize((2048,2048),Image.LANCZOS).save("tex/normal.png")
# --- GT badge
n=1024; B=Image.new("RGBA",(n,n),(0,0,0,0)); d=ImageDraw.Draw(B); c=n/2; G=(214,172,84,255); K=(16,17,20,255)
d.ellipse([18,18,n-18,n-18],fill=G); d.ellipse([34,34,n-34,n-34],fill=K)
F=lambda s,f="arialbd.ttf":ImageFont.truetype("C:/Windows/Fonts/"+f,s)
def arc(t,rad,mid_,size,sp,flip=False):
    k=len(t)
    for i,ch in enumerate(t):
        an=mid_+(i-(k-1)/2)*sp*(-1 if flip else 1); T=Image.new("RGBA",(160,160),(0,0,0,0)); ImageDraw.Draw(T).text((80,80),ch,font=F(size),fill=(240,226,190,255),anchor="mm"); T=T.rotate(-(an+90) if not flip else -(an-90),resample=Image.BICUBIC)
        B.alpha_composite(T,(int(c+rad*math.cos(math.radians(an))-80),int(c+rad*math.sin(math.radians(an))-80)))
arc("CONTINENTAL",412,-90,96,14.2)
for s in(-1,1):
    for i in range(8):
        a=math.radians(90+s*(27+i*9.5)); px,py=c+405*math.cos(a),c+405*math.sin(a); T=Image.new("RGBA",(120,120),(0,0,0,0)); ImageDraw.Draw(T).ellipse([42,8,78,112],fill=G); T=T.rotate(-math.degrees(a)+s*35,resample=Image.BICUBIC); B.alpha_composite(T,(int(px-60),int(py-60)))
d=ImageDraw.Draw(B); d.ellipse([190,190,n-190,n-190],outline=G,width=16); d.text((c,c-12),"GT",font=F(390,"georgiab.ttf"),fill=G,anchor="mm")
d.rounded_rectangle([c-150,n-205,c+150,n-95],18,fill=G); d.text((c,n-150),"TWIN",font=F(92),fill=K,anchor="mm"); B2=Image.new("RGBA",(1160,1160),(16,17,20,0)); B2.paste(B,(68,68)); B2.resize((640,640),Image.LANCZOS).save("tex/badge.png")
# --- tyre tread tile (u = around, v = across): height map -> normal, colour
W,V=512,1024; h=Image.new("L",(W*3,V),255); d=ImageDraw.Draw(h)
for k in range(-1,4):
    for s in(0,1):
        X=k*W+s*W/2; pts=[]
        for t in np.linspace(0,1,40): pts.append((X+210*t**1.6,(V/2-26-395*t) if s==0 else (V/2+26+395*t)))
        d.line(pts,fill=0,width=38,joint="curve"); d.ellipse([pts[-1][0]-19,pts[-1][1]-19,pts[-1][0]+19,pts[-1][1]+19],fill=0)
        q=[(px+W*.27,py) for px,py in pts[13:]]; d.line(q,fill=0,width=27,joint="curve")
        e=[(px+W*.12,py) for px,py in pts[27:]]; d.line(e,fill=0,width=17,joint="curve")
h=np.asarray(h.filter(ImageFilter.GaussianBlur(2)).crop((W,0,2*W,V))).astype(np.float32)/255
gx=(np.roll(h,-1,1)-np.roll(h,1,1)); gy=(np.roll(h,-1,0)-np.roll(h,1,0)); ns=rng.normal(size=h.shape)*.05
nn=np.stack([-gx*3+ns,gy*3+ns.T[:1].mean(),np.ones_like(h)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).save("tex/tread_n.png")
ao_=np.clip(.10+.90*h,0,1); Image.fromarray((np.repeat(ao_[...,None],3,-1)*255).astype(np.uint8)).save("tex/tread_ao.png")
t=(50*(.16+.84*h)+rng.normal(size=h.shape)*1.5)[...,None]*np.array([1,.99,.985]); Image.fromarray(np.clip(t,0,255).astype(np.uint8)).save("tex/tread_c.png")
# --- cooler mesh tile
g2=Image.new("L",(256,256),16); d=ImageDraw.Draw(g2)
for i in range(-8,24): d.line([(i*32,0),(i*32+256,256)],fill=225,width=9); d.line([(i*32,0),(i*32-256,256)],fill=225,width=9)
g2.convert("RGB").save("tex/mesh.png")
