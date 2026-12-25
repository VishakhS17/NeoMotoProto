from PIL import Image,ImageDraw
R=(.50,-.32,-.38,.18); out=1200
def ph(p,rh,fh,flip=False,r=R,out=out):
    im=Image.open(p).convert("RGB")
    if flip: W=im.width; im=im.transpose(0); rh=(W-rh[0],rh[1]); fh=(W-fh[0],fh[1])
    import math; k=(fh[0]-rh[0])/1.3578; t=(fh[1]-rh[1])/(fh[0]-rh[0]); w,h=int((r[0]-r[1])*out),int((r[3]-r[2])*out); s=k/out
    ox=(.6745-r[0])*k; oy=-(r[3]+.2367)*k
    return im.transform((w,h),Image.AFFINE,(s,0,rh[0]+ox,s*t,s,rh[1]+oy+t*ox),Image.BICUBIC)
def md(f,flip=False,r=R,out=out):
    m=Image.open(f).convert("RGB"); m=m.transpose(0) if flip else m; return m.transform((int((r[0]-r[1])*out),int((r[3]-r[2])*out)),Image.AFFINE,(1000/out,0,1000-r[0]*1000,0,1000/out,600-r[3]*1000),Image.BICUBIC)
def grid(I,r=R,out=out):
    d=ImageDraw.Draw(I); w,h=I.size
    for i in range(-60,60):
        x=i*.02; X=(r[0]-x)*out; Y=(r[3]-x)*out; c=(255,0,255) if i%5==0 else (110,140,255)
        if 0<=X<w: d.line([X,0,X,h],fill=c); d.text((X+1,0),f"{x:.2f}",fill=(255,0,0),font_size=12)
        if 0<=Y<h: d.line([0,Y,w,Y],fill=c); d.text((0,Y),f"{x:.2f}",fill=(255,0,0),font_size=12)
    return I
P08=("ref2/08.png",(525,738),(1443,738)); P29=("ref2/29.png",(867,472),(221,461),True)
if __name__=="__main__":
    a,b=grid(md("e0_R.png")),grid(ph(*P08)); s=Image.new("RGB",(a.width*2+6,a.height*2+6)); s.paste(a,(0,0)); s.paste(b,(a.width+6,0)); s.paste(grid(md("e0_L.png",True)),(0,a.height+6)); s.paste(grid(ph(*P29)),(a.width+6,a.height+6)); s.save("v.png"); print(s.size)
    q=Image.open("ref2/29.png").convert("RGB"); t=Image.new("RGB",(1300,560)); t.paste(q.crop((60,300,380,580)).resize((640,560)),(0,0)); t.paste(q.crop((740,300,1060,580)).resize((640,560)),(650,0)); t.save("v2.png")
