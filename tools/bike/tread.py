# Tyre tread tiles, drawn in millimetres from the photos: u runs around the tyre, v across it.
# Front: hooked crescents that start square at the shoulder and end near the centre in a taper and a dot. Rear: longer, slimmer sweeps.
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
rng=np.random.default_rng(5); W,V=768,1024
def tile(name,pitch,width,sets,sgn):
    kx,ky=W*2/pitch,V*2/width; h=Image.new("L",(W*2*3,V*2),255); d=ImageDraw.Draw(h)
    for side in(-1,1):
        for at,L,s0,s1,wd in sets:
            for k in range(-2,5):
                c0=(k+at+(.25 if side>0 else 0))*pitch; P=[]
                for t in np.linspace(0,1,70):
                    q=t*np.pi/2; P.append((c0+sgn*L*(1-np.cos(q)),s0-(s0-s1)*np.sin(q),wd*(.50+.50*np.sin(np.pi*min(1,t*1.5+.12)))*(1 if t<.6 else max(.10,1-(t-.6)/.40)**.8)))
                a=np.array(P); g=np.gradient(a[:,:2],axis=0); g/=np.linalg.norm(g,axis=1,keepdims=True); n=np.stack([-g[:,1],g[:,0]],1)*a[:,2:3]/2
                xy=np.r_[a[:,:2]+n,(a[:,:2]-n)[::-1]]; d.polygon([(x*kx,V+side*y*ky) for x,y in xy],fill=0)
                x,y=a[-1,0]+sgn*4.5,a[-1,1]; r=1.05; d.ellipse([(x-r)*kx,V+side*y*ky-r*ky,(x+r)*kx,V+side*y*ky+r*ky],fill=0)
    h=np.asarray(h.filter(ImageFilter.GaussianBlur(3)).crop((W*2,0,W*4,V*2)).resize((W,V),Image.LANCZOS)).astype(np.float32)/255
    gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); ns=rng.normal(size=(2,)+h.shape)*.035
    nn=np.stack([-gx*3.4+ns[0],gy*3.4+ns[1],np.ones_like(h)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    Image.fromarray(((nn*.5+.5)*255).astype(np.uint8)).save(f"tex/{name}_n.png")
    Image.fromarray((np.repeat(np.clip(.08+.92*h,0,1)[...,None],3,-1)*255).astype(np.uint8)).save(f"tex/{name}_ao.png")
    Image.fromarray(np.clip((41*(.12+.88*h)+rng.normal(size=h.shape)*1.2)[...,None]*np.array([1,1,1.01]),0,255).astype(np.uint8)).save(f"tex/{name}_c.png")
tile("tread",2*np.pi*308.5/18,104,[(0,84,48.5,7,5.4),(.5,56,48.5,19,4.8),(.80,9,48.5,40,3.4)],1)
tile("treadr",2*np.pi*312/14,134,[(0,128,62,7,4.6),(.34,104,62,22,4.2),(.67,70,62,37,3.8),(.90,12,62,50,3.2)],-1)
