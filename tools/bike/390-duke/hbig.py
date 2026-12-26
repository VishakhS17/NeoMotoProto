from PIL import Image
s=Image.new("RGB",(2000,1800)); [s.paste(Image.open(f"o/g_h{n}.png").convert("RGB"),(k%2*1000,k//2*900)) for k,n in enumerate((4,5,6,2))]; s.save("hb.png")
