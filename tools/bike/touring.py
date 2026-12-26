# touring.py: art for the touring seat. Run once, after logo.py: grippy cloth, the pressed-in logo and the side tag.
import json,numpy as np
from PIL import Image,ImageChops,ImageDraw,ImageFont,ImageFilter
rng=np.random.default_rng(5); n=256
def tile(sig): f=np.fft.fft2(rng.standard_normal((n,n))); k=np.hypot(np.fft.fftfreq(n)[:,None],np.fft.fftfreq(n)[None]); a=np.fft.ifft2(f*np.exp(-2*(np.pi*k*sig)**2)).real; return (a-a.mean())/a.std()
h=tile(.75)+.35*tile(1.6); w=4.0*h+1.0*tile(20); Image.fromarray(np.clip(np.stack([36+w,39+w,38+w],-1),0,255).astype(np.uint8)).save("tex/cloth.png")
gx,gy=np.roll(h,-1,1)-np.roll(h,1,1),np.roll(h,-1,0)-np.roll(h,1,0); N=np.stack([-gx*.30,gy*.30,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).save("tex/cloth_n.png")
def logo(S,R,cx,cy):
    m=Image.new("1",S,0)
    for L in json.load(open("logo.json")): q=Image.new("1",S,0); ImageDraw.Draw(q).polygon([(cx+a*R,cy-b*R) for a,b in L],fill=1); m=ImageChops.logical_xor(m,q)
    return m.convert("L")
m=logo((1024,1024),440,512,512); d=ImageDraw.Draw(m); d.ellipse([40,40,984,984],outline=255,width=26); m=m.filter(ImageFilter.GaussianBlur(3)); lit=ImageChops.offset(m,9,13).filter(ImageFilter.GaussianBlur(5))
o=Image.new("RGBA",(1024,1024),(88,88,91,0)); o.putalpha(lit.point(lambda v:int(v*.42))); k=Image.new("RGBA",(1024,1024),(5,5,6,0)); k.putalpha(m.point(lambda v:int(v*.86))); o.alpha_composite(k); o.resize((256,256),Image.LANCZOS).save("tex/seat-logo.png")
W,H=1320,480; T=Image.new("RGB",(W,H),(14,14,15)); d=ImageDraw.Draw(T); g=(236,150,46); T.paste(g,(0,0),logo((W,H),165,215,225)); f=ImageFont.truetype("C:/Windows/Fonts/ariblk.ttf",178); q=Image.new("L",(W+200,H),0); ImageDraw.Draw(q).text((430,225),"TOURING",font=f,fill=255,anchor="lm"); b=q.getbbox(); q=q.crop((430,0,b[2]+4,H)); q=q.resize((860,H)); q=q.transform(q.size,Image.AFFINE,(1,.20,-50,0,1,0),Image.BICUBIC); T.paste((232,96,30),(405,0),q); d.line([(420,350),(1235,350)],fill=g,width=16); T.resize((440,160),Image.LANCZOS).save("tex/touring-tag.png")
