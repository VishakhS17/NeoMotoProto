import sys
from PIL import Image,ImageDraw
from align import warp
A=complex(280+240,150+583);B=complex(280+1165,150+589);q0=complex(325.5,831.8);q1=complex(1683.3,838.4)
def crop(x0,x1,z0,z1,k,src="ref2/08.png",model=None):   # x0>x1 (R view), k px per .001
    m=(B-A)/(q1-q0); t=A-m*q0; ox,oy=1000-x0*1000,600-z1*1000; s=1/k; W,H=int((x0-x1)*1000*k),int((z1-z0)*1000*k)
    if model: im=Image.open(model).convert("RGB").transform((W,H),Image.AFFINE,(s,0,ox,0,s,oy),Image.BICUBIC)
    else:
        o=m*complex(ox,oy)+t; mm=m*s; im=Image.open(src).convert("RGB").transform((W,H),Image.AFFINE,(mm.real,-mm.imag,o.real,mm.imag,mm.real,o.imag),Image.BICUBIC,fillcolor=(255,255,255))
    d=ImageDraw.Draw(im); import math
    for i in range(math.ceil(x1/.02),int(x0/.02)+1):
        X=(x0-i*.02)*1000*k; d.line([X,0,X,H],fill=(0,140,255) if i%5==0 else (150,215,255)); d.text((X+1,1),f"{i*.02:.2f}",fill=(200,0,200))
    for i in range(math.ceil(z0/.02),int(z1/.02)+1):
        Y=(z1-i*.02)*1000*k; d.line([0,Y,W,Y],fill=(0,140,255) if i%5==0 else (150,215,255)); d.text((1,Y+1),f"{i*.02:.2f}",fill=(200,0,200))
    return im
def sheet(L,f,w=1980):
    x=y=h=0; P=[]
    for im in L:
        if x+im.width>w: x=0;y+=h+8;h=0
        P.append((im,x,y)); x+=im.width+8; h=max(h,im.height)
    s=Image.new("RGB",(w,y+h),"white")
    for im,a,b in P: s.paste(im,(a,b))
    s.save(f); print(s.size)
if __name__=="__main__":
    sheet([crop(-.22,-.64,.18,.62,2.3),crop(-.38,-.72,-.32,.24,1.95),crop(1.0,.66,.06,.32,3),crop(.70,.42,-.16,.16,2.6)],"v.png")
    sheet([crop(.20,-.36,-.36,.18,2.6)],"v2.png",1460)
