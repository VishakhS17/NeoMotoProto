# hcmp.py: reference photos on top, ours below
import glob,sys; from PIL import Image,ImageOps
R=sys.argv[1]; P=[glob.glob(f"{R}/Headlight Reference - {k}.*")[0] for k in(2,3,8,9)]; s=Image.new("RGB",(2000,1100),"white")
for i,(f,n) in enumerate(zip(P,("h1","h2","h3","h4"))):
    a=Image.open(f).convert("RGBA"); b=Image.new("RGBA",a.size,"white"); b.alpha_composite(a); a=b.convert("RGB"); w,h=a.size
    if i==0: a=a.crop((int(w*.2),0,int(w*.8),int(h*.93)))
    if i==2: a=a.crop((int(w*.1),int(h*.38),int(w*.98),int(h*.9)))
    s.paste(ImageOps.contain(a,(496,540)),(i*500,0)); s.paste(ImageOps.contain(Image.open(f"o/g_{n}.png").convert("RGB"),(496,540)),(i*500,560))
s.save("hc.png")
