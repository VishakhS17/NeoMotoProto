# trace.py: turns the graphics in the owner's side photos into straight-edged outlines in model units (x,z). Writes marks.json
import numpy as np,json,sys
from PIL import Image,ImageFilter,ImageDraw
from matplotlib import pyplot as plt
B="../../bikes/390-duke/owner-photos/"
CAM={"oR":("orange-right-side.webp",(185.4,482.5),(766.7,486.1),1),"oL":("orange-left-side.webp",(164.2,485.0),(733.7,482.7),-1),"bR":("blue-right-side.webp",(176.6,477.7),(767.5,481.1),1),"bL":("blue-left-side.webp",None,None,-1)}
def rims(im):
    a=np.asarray(im).astype(int); h,w,_=a.shape; o=(a[...,0]>215)&(a[...,2]<70)&(a[...,1]<140); r=[]
    for p,q in((0,w//2),(w//2,w)):
        m=o[int(h*.53):,p:q]; P=np.array([(x,m[:,x].nonzero()[0].max()) for x in range(m.shape[1]) if m[:,x].sum()>3],float); P=P[P[:,1]>P[:,1].max()*.72]
        for _ in range(8): A=np.c_[2*P,np.ones(len(P))]; g=np.linalg.lstsq(A,(P**2).sum(1),rcond=None)[0]; R=np.sqrt(g[2]+g[0]**2+g[1]**2); e=abs(np.hypot(*(P-g[:2]).T)-R); P=P[e<=max(1,np.percentile(e,85))]
        r.append((g[0]+p,g[1]+int(h*.53)))
    return r
FX,RX,SC=-.656,.6605,12
def view(k,box):      # crop in model units, 12x, and the pixel-to-model map
    f,a,b,s=CAM[k]; im=Image.open(B+f).convert("RGBA"); q=Image.new("RGBA",im.size,"white"); q.alpha_composite(im); im=q.convert("RGB"); a,b=rims(im) if a is None else (a,b); kk=(b[0]-a[0])/1.3165; X=(lambda x:a[0]+(RX-x)*kk) if s>0 else (lambda x:a[0]+(x-FX)*kk); zc=(a[1]+b[1])/2; Z=lambda z:zc-(z+.255)*kk
    x0,x1,z0,z1=box; L,R=sorted((X(x0),X(x1))); T,Bm=Z(z1),Z(z0); L,T,R,Bm=int(L),int(T),int(R)+1,int(Bm)+1; c=im.crop((L,T,R,Bm)).resize(((R-L)*SC,(Bm-T)*SC),Image.LANCZOS)
    def back(P): P=np.asarray(P,float)/SC+(L,T); return np.c_[RX-(P[:,0]-a[0])/kk if s>0 else FX+(P[:,0]-a[0])/kk,-.255-(P[:,1]-zc)/kk]
    return np.asarray(c.filter(ImageFilter.GaussianBlur(3))).astype(float),back
def dp(P,e):
    if len(P)<3: return P
    d=P[-1]-P[0]; l=np.hypot(*d) or 1; t=abs(d[0]*(P[:,1]-P[0,1])-d[1]*(P[:,0]-P[0,0]))/l; i=int(t.argmax()); return np.r_[dp(P[:i+1],e)[:-1],dp(P[i:],e)] if t[i]>e else P[[0,-1]]
def loops(f,lv,back,e=5.,amin=900):
    cs=plt.contour(f,[lv]); O=[]
    for s in cs.allsegs[0]:
        if len(s)<20 or np.hypot(*(s[0]-s[-1]))>2: continue
        A=.5*np.sum(s[:-1,0]*s[1:,1]-s[1:,0]*s[:-1,1])
        if abs(A)<amin: continue
        k=int(np.hypot(*(s-s[0]).T).argmax()); p=np.r_[dp(s[:k+1],e)[:-1],dp(s[k:],e)[:-1]]; O.append(back(p))
    plt.close(); return O
# photo-to-scan: the shroud is nearer the camera than the wheels, so pin three corners of it
def warp(src,dst): A=np.c_[np.array(src),np.ones(3)]; M=np.linalg.solve(A,np.array(dst)); return lambda P:np.c_[P,np.ones(len(P))]@M
W=warp([(-.620,.000),(-.545,.145),(-.262,.312)],[(-.606,-.004),(-.530,.140),(-.250,.314)])
if __name__=="__main__":
    out={}
    for k in("bR","bL"):
        im,bk=view(k,(-.62,-.08,.03,.33)); r,g,b=im[...,0],im[...,1],im[...,2]; white=np.minimum(np.minimum(r,g),b); out["duke_"+k[1]]=[W(p).round(5).tolist() for p in loops(white,186,bk)]
        org=r-b; out["org_"+k[1]]=[W(p).round(5).tolist() for p in loops(org,95,bk)]
        im,bk=view(k,(-.48,-.36,-.02,.06)); out["ktm_"+k[1]]=[p.round(5).tolist() for p in loops(im.min(2),120,bk,3.,400)]
    json.dump(out,open("marks.json","w"))
    fig=Image.new("RGB",(1900,1050),"white"); dr=ImageDraw.Draw(fig)
    for i,k in enumerate("RL"):
        sx=-1 if k=="R" else 1; tx=lambda p:[((p_[0]*sx+(-.06 if sx>0 else -.06)*0+(.64 if sx>0 else 0))*1450+(950*i if sx>0 else -80),(.34-p_[1])*1450+20) for p_ in p]
        for nm,c in(("org_",(255,110,0)),("duke_",(20,20,20))):
            for p in out[nm+k]: q=tx(p); dr.polygon(q,outline=c); [dr.ellipse([x-2,y-2,x+2,y+2],fill=(255,0,0)) for x,y in q]
        for p in out["ktm_"+k]: q=[((p_[0]*sx+(.36 if sx<0 else .48)*(-1 if sx<0 else 1)*(1))*4000+(100+950*i if sx>0 else 100+0),(.05-p_[1])*4000+600) for p_ in p]; dr.polygon(q,outline=(0,0,0))
    fig.save("v.png"); print({k:len(v) for k,v in out.items()})
