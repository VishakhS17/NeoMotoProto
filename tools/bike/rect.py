from PIL import Image,ImageDraw
import numpy as np
H={}  # hub px (rear, front) in source px
A=((246/900*1920,346/900*1920),(676.5/900*1920,346/900*1920))
B=lambda r,f:((r[0]/1.0667,r[1]/1.0667),(f[0]/1.0667,f[1]/1.0667))
for q in(6,16,25,44,50): H[q]=A
H[10]=H[21]=B((188,463),(696,464)); H[31]=B((188*1.115,415*1.115),(625*1.115,415*1.115)); H[1]=B((214,460),(695,460)); H[38]=B((193,438),(696,438)); H[62]=B((193,438),(692,438))
H[56]=((165/900*746,356/900*746),(746/900*746,357/900*746)); H[0]=((346,490),(963,492))
def rect(q,x0=.22,x1=-.44,z0=.14,z1=.40,out=1350):
    im=Image.open(f"col/{q:02d}.png"); (rx,ry),(fx,fy)=H[q]; k=(fx-rx)/1.3578; hz=-.2367; w=int((x0-x1)*out); h=int((z1-z0)*out); s=k/out
    return im.transform((w,h),Image.AFFINE,(s,0,rx+(.6745-x0)*k,0,s,ry-(z1-hz)*k),Image.BICUBIC,fillcolor=(255,255,255))
def grid(I,x0=.22,z1=.40,out=1350):
    d=ImageDraw.Draw(I); w,h=I.size
    for i in range(-60,60):
        x=i*.02; X=(x0-x)*out
        if 0<=X<w: d.line([X,0,X,h],fill=(255,0,255) if i%5==0 else (150,150,255)); d.text((X+1,0),f"{x:.2f}",fill=(255,0,0),font_size=13)
        z=i*.02; Y=(z1-z)*out
        if 0<=Y<h: d.line([0,Y,w,Y],fill=(255,0,255) if i%5==0 else (150,150,255)); d.text((0,Y),f"{z:.2f}",fill=(255,0,0),font_size=13)
    return I
if __name__=="__main__":
    m=Image.open("ov_R.png").convert("RGB"); 
    M=m.transform((891,351),Image.AFFINE,(1000/1350,0,1000-220,0,1000/1350,600-400),Image.BICUBIC)
    L=[("model",M)]+[(q,rect(q)) for q in(6,16,25,50,10,21,31,1,38,62,56)]; s=Image.new("RGB",(1782,357*6))
    for i,(n,I) in enumerate(L): I=grid(I); ImageDraw.Draw(I).text((700,320),str(n),fill=(255,0,0),font_size=26); s.paste(I,((i%2)*891,i//2*357))
    s.save("v.png")
    I=grid(rect(0,.86,.10,.14,.34,2300),.86,.34,2300); I.save("v2.png")
    import crops; crops.g("mix",[(7,(.36,.33,.62,.55)),(8,(.24,.32,.48,.52)),(41,(.35,.35,.68,.65)),(3,(.38,.35,.62,.66)),(3,(.4,.72,.6,.95)),(47,(0,.2,.6,.75)),(27,(.4,.2,.75,.5)),(37,(0,.35,.85,.6)),(19,(.3,.2,1,.45)),(2,(.25,.45,.52,.68))])
