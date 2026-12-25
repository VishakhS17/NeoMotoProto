import numpy as np
from PIL import Image,ImageDraw
def warp(src,p0,p1,out,q0=(325.5,831.8),q1=(1683.3,838.4)):   # similarity: image rear/front hub -> ortho frame
    a=complex(*p0);b=complex(*p1);A=complex(*q0);B=complex(*q1); m=(b-a)/(B-A); t=a-m*A
    im=Image.open(src).convert("RGB").transform((2000,1200),Image.AFFINE,(m.real,-m.imag,t.real,m.imag,m.real,t.imag),Image.BICUBIC,fillcolor=(255,255,255)); im.save(out); print(1/abs(m)); return im
def gridit(im,sx):
    im=im.copy(); d=ImageDraw.Draw(im)
    for i in range(-19,20):
        x=1000+i*50*sx; d.line([x,0,x,1200],fill=(0,150,255) if i%2==0 else (150,215,255)); 
        if i%2==0: d.text((x+2,2),f"{i/20:.1f}",fill=(200,0,200))
    for i in range(-11,12):
        y=600-i*50; d.line([0,y,2000,y],fill=(0,150,255) if i%2==0 else (150,215,255)); 
        if i%2==0: d.text((2,y+2),f"{i/20:.1f}",fill=(200,0,200))
    return im
if __name__=="__main__":
    r=warp("ref2/08.png",(280+240,150+583),(280+1165,150+589),"refR.png"); m=Image.open("ov_R.png").convert("RGB")
    s=Image.new("RGB",(2000,2000)); s.paste(gridit(r,-1).crop((0,100,2000,1200)),(0,0)); s.paste(gridit(m,-1).crop((0,200,2000,1100)),(0,1100)); s.save("v.png")
    # red = model only, cyan = photo only
    g=lambda i:np.asarray(i.convert("L")).astype(np.uint8); Image.merge("RGB",[Image.fromarray(g(r)),Image.fromarray(g(m)),Image.fromarray(g(m))]).save("ovR.png")
