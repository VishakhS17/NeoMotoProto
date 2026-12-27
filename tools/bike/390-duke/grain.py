# grain.py: two small tiling surface textures, moulded plastic and seat vinyl
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as g
R=np.random.default_rng(5); n=512
def nm(h,k,f):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; q=np.stack([-dx,dy,np.ones_like(h)],-1); q/=np.linalg.norm(q,axis=-1,keepdims=True); Image.fromarray(((q*.5+.5)*255).round().astype(np.uint8)).save(f)
a=g(R.standard_normal((n,n)),1.6,mode="wrap"); a/=a.std(); nm(np.tanh(a),.16,"tex/grain_plastic.png")
b=g(R.standard_normal((n,n)),2.6,mode="wrap"); b/=b.std(); c=g(R.standard_normal((n,n)),1.0,mode="wrap"); c/=c.std(); nm(np.minimum(abs(b),.55)*2.2+c*.10,.30,"tex/grain_seat.png")
# metal castings: fine pebble with a few broad, shallow dimples
c1=g(R.standard_normal((n,n)),1.9,mode="wrap"); c1/=c1.std(); c2=g(R.standard_normal((n,n)),5.0,mode="wrap"); c2/=c2.std(); nm(np.tanh(c1*.9)+.5*np.tanh(c2),.26,"tex/grain_cast.png")
