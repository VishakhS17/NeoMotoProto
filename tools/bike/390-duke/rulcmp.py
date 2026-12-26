from PIL import Image,ImageDraw,ImageOps
R=Image.open("ruler.png").convert("RGB"); w=960
for n,y0,flip in(("r",0,True),("l",658,False)):
    m=Image.open(f"o/m_{n}.png").convert("RGB"); m=ImageOps.mirror(m) if flip else m; d=ImageDraw.Draw(m)
    for k in range(-14,80,2):
        t=k/100; col=(0,120,255) if k%10==0 else (190,205,225); x=(t+.02)*1200; d.line((x,0,x,648),fill=col); z=(.40-t)*1200; d.line((0,z,960,z),fill=col)
    s=Image.new("RGB",(1920,648)); s.paste(R.crop((0,y0,960,y0+648)),(0,0)); s.paste(m,(960,0)); s.save(f"cmp_{n}.png")
a,b=Image.open("cmp_r.png"),Image.open("cmp_l.png"); s=Image.new("RGB",(1920,1300)); s.paste(a,(0,0)); s.paste(b,(0,652)); s.save("cmp.png")
