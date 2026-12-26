# the side photos and our bike on one ruler (model units)
import sys; from PIL import Image,ImageDraw
R=sys.argv[1]+"/"; X0,X1,Z0,Z1=-.02,.78,-.14,.40; K=1200
def put(f,ax,az,fx,flip,s):
    i=Image.open(f).convert("RGBA"); bg=Image.new("RGBA",i.size,"white"); bg.alpha_composite(i); i=bg.convert("RGB")
    px=lambda x:ax+(x-.661)*(fx-ax)/(-.6555-.661); S=abs(fx-ax)/1.3165; a,b=px(X0),px(X1); y0,y1=az-(Z1+.25)*S,az-(Z0+.25)*S
    c=i.crop((int(min(a,b)),int(y0),int(max(a,b)),int(y1))).resize((int((X1-X0)*K),int((Z1-Z0)*K)),Image.LANCZOS)
    if a>b: c=c.transpose(Image.FLIP_LEFT_RIGHT)
    d=ImageDraw.Draw(c)
    for k in range(-14,80,2):
        t=k/100; col=(0,120,255) if k%10==0 else (185,205,225)
        if X0<=t<=X1: x=(t-X0)*K; d.line((x,0,x,c.height),fill=col); k%10==0 and d.text((x+2,2),f"{t:.1f}",fill=(220,0,0),font_size=18)
        if Z0<=t<=Z1: z=(Z1-t)*K; d.line((0,z,c.width,z),fill=col); k%10==0 and d.text((2,z+2),f"{t:.1f}",fill=(220,0,0),font_size=18)
    return c
A=put(R+"Orange Right.png",180,487,768,0,0); B=put(R+"Orange Left.png",743,487,160,0,0); s=Image.new("RGB",(A.width,A.height*2+10)); s.paste(A,(0,0)); s.paste(B,(0,A.height+10)); s.save("ruler.png")
