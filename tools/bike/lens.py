import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
n=256; u=np.linspace(0,1,n,endpoint=False); X,Y=np.meshgrid(u,u); c=8; fx=(X*c)%1-.5; fy=(Y*c)%1-.5   # moulded prism tile
nx=np.sign(fx)*.45*(np.abs(fx)>.06); ny=np.sign(fy)*.45*(np.abs(fy)>.06); N=np.stack([nx,ny,np.ones_like(nx)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).save("tex/lens_n.png")
h=np.clip(1.05-1.1*np.maximum(np.abs(fx),np.abs(fy)),.5,1)[...,None]
Image.fromarray(np.clip(np.array([214,12,16])*h,0,255).astype(np.uint8)).save("tex/lens_r.png"); Image.fromarray(np.clip(np.array([255,132,10])*(.35+.65*h),0,255).astype(np.uint8)).save("tex/lens_a.png")
W,H=1024,504; P=Image.new("RGB",(W,H),(26,27,29)); d=ImageDraw.Draw(P); w=(222,222,220); d.rounded_rectangle([10,10,W-10,H-10],22,outline=(60,61,64),width=5); cx,cy=W//2,H//2
R=190; d.ellipse([cx-R,cy-R,cx+R,cy+R],outline=w,width=15)
for s in(-1,1):
    for k,(yy,l) in enumerate(((-46,150),(-8,140),(30,118))): d.polygon([(cx+s*70,cy+yy),(cx+s*(l+14),cy+yy),(cx+s*l,cy+yy+24),(cx+s*70,cy+yy+24)],fill=w)
d.text((cx,cy-4),"R",font=ImageFont.truetype("C:/Windows/Fonts/georgiab.ttf",210),fill=w,anchor="mm",stroke_width=2,stroke_fill=w)
d.polygon([(cx-70,cy-120),(cx,cy-168),(cx+70,cy-120)],fill=w); d.polygon([(cx-70,cy+118),(cx,cy+166),(cx+70,cy+118)],fill=w); P.save("tex/plate.png")
