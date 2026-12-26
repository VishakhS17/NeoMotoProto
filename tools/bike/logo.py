# logo.py <logo.png>: traces the bright shapes of the round winged-R logo into outlines for the headlight badge (logo.json, in units of
# the disc radius, y up) and prints the number plate (tex/plate.png). Run once, before build.py.
import sys,json,numpy as np
from PIL import Image,ImageDraw
im=np.asarray(Image.open(sys.argv[1]).convert("L")).astype(float)/255; h,w=im.shape; cx,cy,R=w/2,h/2,min(w,h)/2
yy,xx=np.mgrid[0:h,0:w]; f=np.where(np.hypot(xx+.5-cx,yy+.5-cy)<R*.992,im,0); f=np.pad(f,1)
def contours(f,lv=.5):      # marching squares, joined into closed loops
    seg={}
    I,J=np.nonzero((np.minimum.reduce([f[:-1,:-1],f[1:,:-1],f[:-1,1:],f[1:,1:]])<lv)&(np.maximum.reduce([f[:-1,:-1],f[1:,:-1],f[:-1,1:],f[1:,1:]])>=lv))
    for i,j in zip(I,J):
        a,b,c,d=f[i,j],f[i,j+1],f[i+1,j+1],f[i+1,j]; k=(a>=lv)*8+(b>=lv)*4+(c>=lv)*2+(d>=lv)
        E={"t":(2*i,2*j+1),"r":(2*i+1,2*j+2),"b":(2*i+2,2*j+1),"l":(2*i+1,2*j)}
        P={"t":(j+(lv-a)/((b-a) or 1),i),"r":(j+1,i+(lv-b)/((c-b) or 1)),"b":(j+(lv-d)/((c-d) or 1),i+1),"l":(j,i+(lv-a)/((d-a) or 1))}
        for u,v in {1:["lb"],2:["br"],3:["lr"],4:["rt"],5:["rb","lt"],6:["bt"],7:["lt"],8:["tl"],9:["tb"],10:["tr","bl"],11:["tr"],12:["rl"],13:["rb"],14:["bl"]}[k]: seg[E[u]]=(E[v],P[u])
    L=[]
    while seg:
        s=k=next(iter(seg)); q=[]
        while k in seg: k,p=seg.pop(k); q.append(p)
        L.append(np.array(q))
    return L
def simp(P,e):      # Douglas-Peucker on a closed loop
    n=len(P); k=int(np.argmax(np.hypot(*(P-P[0]).T)))
    def dp(Q):
        a,b=Q[0],Q[-1]; d=b-a; l=np.hypot(*d) or 1; t=np.abs(d[0]*(Q[:,1]-a[1])-d[1]*(Q[:,0]-a[0]))/l; m=int(np.argmax(t)); return [a,b] if t[m]<e else dp(Q[:m+1])[:-1]+dp(Q[m:])
    return np.array(dp(P[:k+1])[:-1]+dp(np.r_[P[k:],P[:1]])[:-1])
L=[simp(q,.9) for q in contours(f) if len(q)>40]; out=[[[round((x-.5-cx)/R,5),round(-(y-.5-cy)/R,5)] for x,y in q] for q in L]; json.dump(out,open("logo.json","w")); print("INFO logo loops",[len(q) for q in out])
S=3; W,H=1024*S,504*S; P=Image.new("RGB",(W,H),(24,25,27)); d=ImageDraw.Draw(P); d.rounded_rectangle([10*S,10*S,W-10*S,H-10*S],22*S,outline=(60,61,64),width=5*S)
Rp=192*S; ring=207*S; c=(W//2,H//2); d.ellipse([c[0]-ring,c[1]-ring,c[0]+ring,c[1]+ring],fill=(226,226,224)); d.ellipse([c[0]-Rp,c[1]-Rp,c[0]+Rp,c[1]+Rp],fill=(24,25,27))
m=Image.fromarray((f[1:-1,1:-1]*255).astype(np.uint8)).resize((2*Rp,2*Rp),3); P.paste((226,226,224),(c[0]-Rp,c[1]-Rp),m); P.resize((1024,504),Image.LANCZOS).save("tex/plate.png")
