# flyart.py: brushed steel and the engraved name for the flyscreen plate. Run once.
import numpy as np
from PIL import Image,ImageChops,ImageFilter
rng=np.random.default_rng(3); n=512; a=rng.standard_normal((n,n)); k=np.hanning(141); k/=k.sum(); f=np.fft.irfft(np.fft.rfft(a,axis=1)*np.fft.rfft(np.r_[k,np.zeros(n-len(k))])[None],n,axis=1); f=f/f.std(); f=np.roll(f,1,0)*.25+f*.75
Image.fromarray(np.clip(np.stack([(192+5*f),(192+5*f),(194+5*f)],-1),0,255).astype(np.uint8)).resize((512,512)).save("tex/brushed.png")
L=Image.open("tex/lettering.png").convert("RGBA"); A=np.asarray(L)[...,3]; rows=np.where(A.max(1)>40)[0]; gap=np.where(np.diff(rows)>3)[0]; print("rows",rows[0],rows[-1],"gaps",[(int(rows[g]),int(rows[g+1])) for g in gap])
cut=(rows[gap[0]]+rows[gap[0]+1])//2 if len(gap) else (rows[0]+rows[-1])//2
def word(a): r=np.where(a.max(1)>40)[0]; c=np.where(a.max(0)>40)[0]; return Image.fromarray(a[r[0]:r[-1]+1,c[0]:c[-1]+1])
w1,w2=word(A[:cut]),word(A[cut:]); H=150; w1,w2=[w.resize((int(w.width*H/w.height),H),3) for w in(w1,w2)]; W=w1.width+w2.width+62; m=Image.new("L",(W+60,H+50),0); m.paste(w1,(30,25)); m.paste(w2,(30+w1.width+62,25))
hi=ImageChops.subtract(ImageChops.offset(m,5,6),m).filter(ImageFilter.GaussianBlur(1.5)); o=Image.new("RGBA",m.size,(250,250,250,0)); o.putalpha(hi.point(lambda v:int(v*.95))); d=Image.new("RGBA",m.size,(38,38,40,0)); d.putalpha(m.point(lambda v:int(v*.50))); o.alpha_composite(d); o=o.resize((512,int(512*m.height/m.width)),Image.LANCZOS); o.save("tex/fly-name.png"); print("name",o.size,round(o.width/o.height,3))
