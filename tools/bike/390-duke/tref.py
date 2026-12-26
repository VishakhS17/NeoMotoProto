# tref.py: the tank out of every useful photo, on one sheet -> tref.png
import sys; from PIL import Image,ImageOps
I=sys.argv[1]; R=sys.argv[2]
L=[(f"{I}/76.png",(330,120,560,290)),(f"{I}/77.png",(450,130,690,300)),(f"{I}/69.jpg",(150,480,1090,795)),(f"{I}/75.jpg",(250,440,950,900)),(f"{I}/70.jpg",(40,170,387,516)),(f"{I}/71.webp",(200,90,400,215)),(f"{R}/Orange Left.png",None),(f"{R}/Orange Right.png",None),(f"{R}/Orange Front Left.png",None)]
s=Image.new("RGB",(2100,1800),"white")
for k,(f,c) in enumerate(L):
    a=Image.open(f).convert("RGBA"); b=Image.new("RGBA",a.size,"white"); b.alpha_composite(a); a=b.convert("RGB"); print(f[-24:],a.size)
    if c is None: w,h=a.size; c=(int(w*.28),int(h*.25),int(w*.78),int(h*.68))
    a=a.crop(c); t=min(700/a.width,600/a.height); s.paste(a.resize((int(a.width*t),int(a.height*t)),3),(k%3*700,k//3*600))
s.save("tref.png")
