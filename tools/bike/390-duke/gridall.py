import sys; from PIL import Image,ImageDraw,ImageFont
F=ImageFont.load_default(20); out=[]
for s in sys.argv[2].split(";"):
    n,a,u0,u1,v0,v1=s.split(","); u0,u1,v0,v1=map(float,(u0,u1,v0,v1)); im=Image.open(f"o/{n}.png").convert("RGB"); d=ImageDraw.Draw(im); w,h=im.size; f=a in"RF"
    st=.02
    for i in range(int(round(u0/st))-1,int(round(u1/st))+2):
        x=i*st; t=(x-u0)/(u1-u0); t=1-t if f else t; X=t*w
        if 0<=X<w: d.line([(X,0),(X,h)],fill=(255,60,60) if i%5==0 else (90,90,140)); i%2==0 and d.text((X+2,2),f"{x:.2f}",fill=(255,255,0),font=F)
    for i in range(int(round(v0/st))-1,int(round(v1/st))+2):
        y=i*st; Y=(1-(y-v0)/(v1-v0))*h
        if 0<=Y<h: d.line([(0,Y),(w,Y)],fill=(255,60,60) if i%5==0 else (90,90,140)); i%2==0 and d.text((2,Y+2),f"{y:.2f}",fill=(255,255,0),font=F)
    im.thumbnail((950,950)); out.append(im)
s=Image.new("RGB",(950*3,sum([max(i.height for i in out[k:k+3]) for k in range(0,len(out),3)]))); y=0
for k in range(0,len(out),3):
    for j,i in enumerate(out[k:k+3]): s.paste(i,(j*950,y))
    y+=max(i.height for i in out[k:k+3])
s.save(sys.argv[1])
