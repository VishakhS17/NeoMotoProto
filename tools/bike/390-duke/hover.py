from PIL import Image,ImageOps,ImageFilter,ImageChops
R=Image.open("hr.png").convert("RGB"); W=R.width; H=(R.height-10)//2; s=Image.new("RGB",(W*2,H*2+10),"white")
for k,n in enumerate("rl"):
    m=Image.open(f"o/hs_{n}.png").convert("RGB").resize((W,H)); m=ImageOps.mirror(m) if n=="r" else m
    e=m.convert("L").filter(ImageFilter.GaussianBlur(1)).filter(ImageFilter.FIND_EDGES).point(lambda v:255 if v>14 else 0); p=R.crop((0,k*(H+10),W,k*(H+10)+H)); p.paste((0,90,255),(0,0),e); s.paste(p,(0,k*(H+10))); s.paste(m,(W,k*(H+10)))
s.save("hov.png")
