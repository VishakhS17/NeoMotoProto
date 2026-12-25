import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S="."  # run from the work folder (reference/3d/work)
def load():
    d=np.load(S+"/bike.npz"); v,f,uv=d['v'],d['f'],d['uv']
    P=v[f]; c=P.mean(1); n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); a=np.linalg.norm(n,axis=1); n/=np.maximum(a,1e-20)[:,None]
    u=uv.mean(1)%1
    def samp(i):
        im=np.asarray(Image.open(f"{S}/{i}.png").convert("RGB")); h,w,_=im.shape
        return im[np.clip(((1-u[:,1])*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1)]
    return v,f,uv,c,n,a/2,samp("Image_0"),samp("Image_1")
def splat(c,col,sel,ax,ay,depth,sign,box,px=700):
    x0,x1,y0,y1=box; h=int(round(px*(y1-y0)/(x1-x0))); im=np.full((h,px,3),(120,160,200),np.uint8)
    p=c[sel]; k=col[sel]; m=(p[:,ax]>x0)&(p[:,ax]<x1)&(p[:,ay]>y0)&(p[:,ay]<y1); p=p[m];k=k[m]
    o=np.argsort(sign*p[:,depth]); p=p[o];k=k[o]
    im[(h-1-(p[:,ay]-y0)/(y1-y0)*(h-1)).astype(int),((p[:,ax]-x0)/(x1-x0)*(px-1)).astype(int)]=k
    return im
