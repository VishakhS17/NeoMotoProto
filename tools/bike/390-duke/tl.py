import sys
from PIL import Image
W=None
for i,n in enumerate(sys.argv[2:]):
    m=Image.open(f'o/s_t{n}.png').convert('RGB'); m=m.resize((800,int(800*m.height/m.width))); W=W or Image.new('RGB',(2400,((len(sys.argv)-3)//3+1)*m.height)); W.paste(m,(i%3*800,i//3*m.height))
W.save(sys.argv[1])
