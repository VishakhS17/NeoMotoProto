import sys; from PIL import Image,ImageDraw
o,cols,*L=sys.argv[1:]; cols=int(cols); I=[Image.open(f"o/g_{n}.png").convert("RGB") for n in L]; w,h=I[0].size; s=Image.new("RGB",(w*cols,h*((len(I)+cols-1)//cols))); d=ImageDraw.Draw(s)
for k,i in enumerate(I): s.paste(i,(k%cols*w,k//cols*h)); d.text((k%cols*w+10,k//cols*h+8),L[k],fill=(255,255,255),font_size=26)
s.thumbnail((1960,2000)); s.save(o)
