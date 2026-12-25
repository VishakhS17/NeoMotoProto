# Side panel badge, redrawn from the factory side photo: laurel, silver ring, CONTINENTAL, GT on yellow, TWIN plate. Run once: writes tex/badge.png
import math
from PIL import Image,ImageDraw,ImageFont
Z=4; S=640*Z; k=2.27*Z; cx,cy=S/2,.452*S; SI,YE,BK=(222,224,228,255),(250,206,48,255),(16,16,18,255); im=Image.new("RGBA",(S,S),(120,110,70,0)); d=ImageDraw.Draw(im); f=lambda n,s:ImageFont.truetype("C:/Windows/Fonts/"+n,int(s*k))
def leaf(a,r,l,w,t):
    g=Image.new("RGBA",(int(2*l*k)+8,)*2,(0,0,0,0)); q=ImageDraw.Draw(g); c=g.width/2; P=[(c+l*k*math.cos(u)*(1 if math.cos(u)>0 else .8),c+w*k*math.sin(u)*(1-.35*math.cos(u))) for u in [i*math.pi/24 for i in range(48)]]; q.polygon(P,fill=YE); g=g.rotate(t,resample=3); im.alpha_composite(g,(int(cx+r*k*math.cos(a)-c),int(cy-r*k*math.sin(a)-c)))
for s in(1,-1):
    for i in range(12):
        a=math.radians(-58+i*10.6); b=a if s>0 else math.pi-a; t=math.degrees(a)+90
        leaf(b,121,13,5.2,(t-32) if s>0 else 180-(t-32)); leaf(b+s*.05,113,11,4.6,(t+14) if s>0 else 180-(t+14))
disc=lambda r,c:d.ellipse([cx-r*k,cy-r*k,cx+r*k,cy+r*k],fill=c)
disc(109,SI); disc(102,BK); disc(76,SI); disc(70,BK); disc(66,YE)
for i,ch in enumerate("CONTINENTAL"):
    a=math.radians(196-i*21.2); F=f("ariblk.ttf",27); g=Image.new("RGBA",(int(44*k),)*2,(0,0,0,0)); ImageDraw.Draw(g).text((g.width/2,g.height/2),ch,font=F,fill=SI,anchor="mm"); g=g.rotate(math.degrees(a)-90,resample=3); im.alpha_composite(g,(int(cx+89*k*math.cos(a)-g.width/2),int(cy-89*k*math.sin(a)-g.height/2)))
for x,t in((-7,1),(7,0)): pass
g=ImageDraw.Draw(im)
for ch,x,y,s in(("G",-34,3,100),("T",24,-1,128)): g.text((cx+x*k,cy+y*k),ch,font=f("arialbi.ttf",s),fill=SI,anchor="mm",stroke_width=int(4.5*k),stroke_fill=BK)
g.rounded_rectangle([cx-74*k,cy+90*k,cx+74*k,cy+131*k],4*k,fill=SI); g.rounded_rectangle([cx-70*k,cy+94*k,cx+70*k,cy+127*k],2*k,fill=YE); g.text((cx,cy+111*k),"T W I N",font=f("arialbd.ttf",25),fill=BK,anchor="mm")
im.resize((640,640),Image.LANCZOS).save("tex/badge.png")
