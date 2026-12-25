# flat.py <folder> <out.png> v,y,x0,x1,z0,z1,step ... : photo (left) and our render through the same camera (right), both flattened on the plane y with a model-space grid
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
M,out=sys.argv[1:3]; c=np.load(M+"/cams.npz"); F=ImageFont.truetype("arial.ttf",13)
def rot(w):
    t=np.linalg.norm(w); k=w/t; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def proj(v,P):
    q=c[v]; f=np.exp(q[6]); p=np.asarray(P)@rot(q[:3]).T+q[3:6]; return np.stack([960+f*p[...,0]/p[...,2],540+f*p[...,1]/p[...,2]],-1)
def flat(src,z,v,y,x0,x1,z0,z1,st,W=960):
    h=int(W*(z1-z0)/(x1-x0)); xs=np.linspace(x0,x1,W); xs=xs[::-1] if y>0 else xs
    X,Z=np.meshgrid(xs,np.linspace(z1,z0,h)); uv=proj(v,np.stack([X,np.full_like(X,y),Z],-1))*z; a=np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
    u,w=uv[...,0].clip(0,a.shape[1]-2),uv[...,1].clip(0,a.shape[0]-2); i,j=w.astype(int),u.astype(int); fu,fw=(u-j)[...,None],(w-i)[...,None]
    im=Image.fromarray((a[i,j]*(1-fu)*(1-fw)+a[i,j+1]*fu*(1-fw)+a[i+1,j]*(1-fu)*fw+a[i+1,j+1]*fu*fw).astype(np.uint8)); d=ImageDraw.Draw(im)
    for k in range(-60,60):
        t=k*st; px=(t-x0)/(x1-x0)*W; px=W-px if y>0 else px; py=(z1-t)/(z1-z0)*h
        if st and 0<px<W: d.line([(px,0),(px,h)],fill=(255,0,90)); d.text((px+2,1),f"{t:.2f}",fill=(255,0,0),font=F)
        if st and 0<py<h: d.line([(0,py),(W,py)],fill=(0,130,255)); d.text((1,py),f"{t:.2f}",fill=(0,60,255),font=F)
    d.text((W-150,h-18),f"{v} y={y}",fill=(255,0,255),font=F); return im
R=[]
for a in sys.argv[3:]:
    q=a.split(","); k=list(map(float,q[1:])); R.append((flat(f"ref2/{q[0]}.png",1,q[0],*k),flat(f"{M}/f_{q[0]}.png",2,q[0],*k)))
s=Image.new("RGB",(1926,sum(r[0].height+6 for r in R)),"white"); y=0
for r in R: s.paste(r[0],(0,y)); s.paste(r[1],(966,y)); y+=r[0].height+6
s.save(out)
