# photogrid.py side x0 x1 z0 z1 out: a side photo on the model's grid
import sys,numpy as np
from PIL import Image
from maps import grid
import os
s,x0,x1,z0,z1,out=sys.argv[1],*map(float,sys.argv[2:6]),sys.argv[6]
B="../../bikes/390-duke/owner-photos/"; C_=os.environ.get("COL","orange"); f={"R":(B+""+C_+"-right-side.webp",(163.0,483.2),(776.0,487.0)),"L":(B+""+C_+"-left-side.webp",(163.0,485.0),(742.0,481.0))}
def rims(im):
    a=np.asarray(im).astype(int); h,w,_=a.shape; o=(a[...,0]>215)&(a[...,2]<70)&(a[...,1]<140); r=[]
    for p,q in((0,w//2),(w//2,w)):
        m=o[int(h*.53):,p:q]; P=np.array([(x,m[:,x].nonzero()[0].max()) for x in range(m.shape[1]) if m[:,x].sum()>3],float); P=P[P[:,1]>P[:,1].max()*.72]
        for _ in range(8): A=np.c_[2*P,np.ones(len(P))]; g=np.linalg.lstsq(A,(P**2).sum(1),rcond=None)[0]; R=np.sqrt(g[2]+g[0]**2+g[1]**2); e=abs(np.hypot(*(P-g[:2]).T)-R); P=P[e<=max(1,np.percentile(e,85))]
        r.append((g[0]+p,g[1]+int(h*.53),R))
    return r
m=Image.open(f[s][0]).convert("RGBA"); q=Image.new("RGBA",m.size,"white"); q.alpha_composite(m); m=q.convert("RGB"); a,b=rims(m); print("rims",np.round(a,1),np.round(b,1)); k=(b[0]-a[0])/1.3165; FX,RX=-.656,.6605; X=(lambda x:a[0]+(RX-x)*k) if s=="R" else (lambda x:a[0]+(x-FX)*k); zc=(a[1]+b[1])/2; Z=lambda z:zc-(z+.255)*k
W=1300; H=int(W*(z1-z0)/abs(x1-x0)); im=m.transform((W,H),Image.AFFINE,((X(x1)-X(x0))/W,0,X(x0),0,(Z(z0)-Z(z1))/H,Z(z1)),Image.BICUBIC); grid(im,(x0,x1,z0,z1),.02,5).save(out)
