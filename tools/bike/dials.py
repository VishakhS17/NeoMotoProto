# clock faces, ignition ring and yoke badge, drawn after the owner's close-up photos
import math,json
from PIL import Image,ImageChops,ImageDraw,ImageFont
n=2048; c=n/2; W=(232,232,228); RD=(206,34,30); BG=(13,13,15); f=lambda s,k="bahnschrift.ttf":ImageFont.truetype("C:/Windows/Fonts/"+k,s)
P=lambda r,a:(c+r*math.cos(math.radians(a)),c-r*math.sin(math.radians(a))); ang=lambda t:205-230*t
def emblem(im,cx,cy,R,w):      # the winged R traced by logo.py, inside a thin ring
    d=ImageDraw.Draw(im); d.ellipse([cx-R,cy-R,cx+R,cy+R],outline=w,width=max(2,int(R*.055))); m=Image.new("1",im.size,0)
    for L in json.load(open("logo.json")): q=Image.new("1",im.size,0); ImageDraw.Draw(q).polygon([(cx+a*R*.915,cy-b*R*.915) for a,b in L],fill=1); m=ImageChops.logical_xor(m,q)
    im.paste(w,(0,0),m)
def face(name,labels,minor,major):
    im=Image.new("RGB",(n,n),BG); d=ImageDraw.Draw(im); d.arc([c-930,c-930,c+930,c+930],-ang(0),-ang(1),fill=W,width=7)
    N=(len(labels)-1)*minor
    for i in range(N+1):
        a=ang(i/N); M=i%minor==0; H=i%(minor//2)==0; hot=name=="tacho" and i/N>7.5/9-1e-6; d.line([P(930,a),P(930-(105 if M else 72 if H else 48),a)],fill=RD if hot else W,width=17 if M else 9)
    if name=="tacho": d.arc([c-972,c-972,c+972,c+972],-ang(7.5/9),-ang(1),fill=RD,width=30)
    for i,t in enumerate(labels): d.text(P(728,ang(i/(len(labels)-1))),t,font=f(128),fill=W,anchor="mm")
    if name=="speedo":
        d.text((c,c-430),"km/h",font=f(76),fill=W,anchor="mm"); d.text((c,c+372),"ROYAL ENFIELD",font=f(108,"georgiab.ttf"),fill=W,anchor="mm")
        d.rounded_rectangle([c-420,c+490,c+420,c+735],20,fill=(118,134,122),outline=(48,50,50),width=10); d.text((c+385,c+612),"006500",font=f(150),fill=(38,46,42),anchor="rm"); d.text((c-385,c+660),"ODO km",font=f(64),fill=(38,46,42),anchor="lm")
    else: d.text((c,c-430),"R.P.M. x 1000",font=f(76),fill=W,anchor="mm"); emblem(im,c,c+440,175,W)
    im.resize((1024,1024),Image.LANCZOS).save(f"tex/{name}.png")
face("speedo",[str(i) for i in range(0,201,20)],10,0); face("tacho",[str(i) for i in range(10)],10,0)
m=1024; K=Image.new("RGB",(m,m),(17,17,18))
for t,a in(("OFF",150),("ON",90),("PARK",28),("LOCK",215)):
    for i,ch in enumerate(t):
        q=a-(i-(len(t)-1)/2)*15; T=Image.new("L",(200,200),0); ImageDraw.Draw(T).text((100,100),ch,font=f(112),fill=255,anchor="mm"); T=T.rotate(q-90,resample=Image.BICUBIC); x,y=m/2+398*math.cos(math.radians(q)),m/2-398*math.sin(math.radians(q)); K.paste((226,226,222),(int(x-100),int(y-100)),T)
d=ImageDraw.Draw(K); d.ellipse([m/2-268,m/2-268,m/2+268,m/2+268],fill=(150,151,154)); d.ellipse([m/2-175,m/2-175,m/2+175,m/2+175],fill=(186,187,190)); d.rounded_rectangle([m/2-26,m/2-120,m/2+26,m/2+120],20,fill=(16,16,17)); K.resize((512,512),Image.LANCZOS).save("tex/ignition.png")
E=Image.new("RGB",(m,m),(16,16,17)); emblem(E,m/2,m/2,430,(228,228,226)); E.resize((256,256),Image.LANCZOS).save("tex/yoke_badge.png")
