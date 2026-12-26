from PIL import Image,ImageDraw,ImageOps
R=Image.open("hr.png").convert("RGB"); W=R.width; H=(R.height-10)//2; s=Image.new("RGB",(W*2,H*2+10))
for k,n in enumerate("rl"):
    m=Image.open(f"o/hs_{n}.png").convert("RGB").resize((W,H)); m=ImageOps.mirror(m) if n=="r" else m; d=ImageDraw.Draw(m)
    for t in range(-72,47,2): 
        x=(t/100+.72)*2280; z=(.46-t/100)*2280; col=(0,120,255) if t%10==0 else (110,125,150)
        if x<W: d.line((x,0,x,H),fill=col)
        if 0<z<H: d.line((0,z,W,z),fill=col)
    s.paste(R.crop((0,k*(H+10),W,k*(H+10)+H)),(0,k*(H+10))); s.paste(m,(W,k*(H+10)))
s.save("hsc.png")
