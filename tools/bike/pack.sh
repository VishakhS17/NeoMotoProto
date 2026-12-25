cd gt && node finish.mjs ../bike-parts.glb ../tex/ao.png o.glb ../tex/tread_ao.png && npx gltf-transform webp o.glb a.glb --quality 82 | tail -1 && node calm.mjs a.glb b.glb && npx gltf-transform meshopt b.glb ../bike-web.glb --level medium --quantize-normal 14 | tail -1 && cp ../bike-web.glb "$1/public/models/gt650-parts.glb"
cd .. && py3d/Scripts/python.exe - "$1" <<'P'
import sys,numpy as np
from PIL import Image,ImageFilter
a=np.asarray(Image.open("tex/floor.png").convert("L").filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255; h,w=a.shape
yy,xx=np.mgrid[0:h,0:w]; e=np.minimum(np.minimum(xx,w-1-xx)/(w*.16),np.minimum(yy,h-1-yy)/(h*.3)).clip(0,1); e=e*e*(3-2*e)
base=np.percentile(a,97); o=np.zeros((h,w,4),np.uint8); o[...,:3]=(24,22,19); o[...,3]=(np.clip((base-a)/base,0,1)*e*.95*255); Image.fromarray(o).save(sys.argv[1]+"/public/models/gt650-shadow.webp",quality=88)
P
