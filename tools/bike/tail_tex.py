# tail-lamp lens: rings in the middle, prism columns either side (colour + normal map), and the cooler's expanded-metal grille
import numpy as np
from PIL import Image
W,H=640,256; x=(np.arange(W)+.5)/W*.160-.080; z=.034-(np.arange(H)+.5)/H*.068; X,Z=np.meshgrid(x,z); r=np.hypot(X,Z*1.0)
tri=lambda v:2*np.abs((v%1)-.5)
ring=.5+.5*np.cos(2*np.pi*r/.0040); grid=np.minimum(tri(X/.0042),tri(Z/.0058))**.6; k=np.clip((.0285-r)/.0006,0,1); h=ring*k+grid*(1-k)
glow=.62+.38*np.exp(-(r/.020)**2); bands=1-.30*(1-k)*(np.abs(((Z+.034)/.0170)%1-.5)>.42); c=(.42+.58*h)*glow*bands; rim=np.clip((.0745-np.abs(X))/.003,0.35,1)
rgb=np.stack([(70+185*c)*rim,c*c*26,c*c*28],-1); Image.fromarray(rgb.clip(0,255).astype(np.uint8)).save("tex/tail_c.png")
gx,gz=np.gradient(h,axis=1),np.gradient(h,axis=0); N=np.stack([-gx*1.5,gz*1.5,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).save("tex/tail_n.png")
n=256; u,v=np.meshgrid((np.arange(n)+.5)/n*2,(np.arange(n)+.5)/n*2)      # two diamonds each way per tile
d=np.minimum(np.abs(((u+v)%1)-.5),np.abs(((u-v)%1)-.5)); s=np.clip((.185-(.5-np.maximum(np.abs(((u+v)%1)-.5),np.abs(((u-v)%1)-.5))))/.03,0,1); up=np.clip(((u+v)%1)*1.2,0,1)
g=s*(196+44*up)+(1-s)*14; Image.fromarray(np.stack([g,g,g*1.02],-1).clip(0,255).astype(np.uint8)).save("tex/grille.png")
