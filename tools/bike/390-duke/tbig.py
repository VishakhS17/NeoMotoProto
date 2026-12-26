# tbig.py: six tank views on one sheet -> tb.png
from PIL import Image
s=Image.new("RGB",(2100,1260)); [s.paste(Image.open(f"o/g_t{n}.png").convert("RGB").resize((700,630)),((n-1)%3*700,(n-1)//3*630)) for n in range(1,7)]; s.save("tb.png")
