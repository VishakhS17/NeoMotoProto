# tint.py: heat colours along a steel header, from plain steel (left) through straw and purple to blue-grey (right)
import numpy as np; from PIL import Image
K=[(0,(196,186,174)),(.10,(190,176,160)),(.20,(186,164,140)),(.30,(172,146,128)),(.38,(150,122,116)),(.43,(120,108,112)),(.50,(102,104,113)),(.60,(98,102,114)),(.68,(112,106,108)),(.71,(150,132,122)),(.80,(172,154,142)),(1,(160,146,138))]
R=np.random.default_rng(3); w,h=1024,256; x=np.linspace(0,1,w); from scipy.ndimage import gaussian_filter as g
n=g(R.standard_normal((h,w)),(26,34),mode=("wrap","nearest")); n/=n.std(); f=g(R.standard_normal((h,w)),(1,9),mode="wrap"); f/=f.std(); X=np.clip(x[None]+n*.016,0,1); a=np.stack([np.interp(X,[k for k,_ in K],[c[i] for _,c in K]) for i in range(3)],-1)*(1+.018*n[...,None]+.012*f[...,None]); Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save("tex/pipe_tint.png")
