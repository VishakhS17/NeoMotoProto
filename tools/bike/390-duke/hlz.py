# hlz.py: the headlight close up, one photo beside ours -> lz.png
from PIL import Image
s=Image.new("RGB",(1900,1560),"white")
def put(f,c,x,y,w,h):
    a=Image.open(f).convert("RGB").crop(c); t=min(w/a.width,h/a.height); s.paste(a.resize((int(a.width*t),int(a.height*t)),3),(x,y))
put("hc.png",(600,60,850,300),0,0,740,740); put("o/g_h2.png",(300,180,900,900),760,0,1140,900); put("o/g_h1.png",(255,60,745,820),0,760,600,790); put("o/g_h3.png",(150,100,800,780),760,910,1100,640)
s.save("lz.png")
