from PIL import Image
s=Image.new("RGB",(2000,1800)); [s.paste(Image.open(f"o/g_h{i+1}.png").convert("RGB"),(i%2*1000,i//2*900)) for i in range(4)]; s.save("hb.png")
