# rect.py: the user's two right-side engine photos laid on the model's grid. rect.py which x0 x1 z0 z1 out [w]
import sys,numpy as np
from PIL import Image
from maps import grid
import os; I=os.environ["ENGINE_PHOTOS"]+"/"      # folder with the two photos
G=[(.0935,-.1835),(.0935,-.1495),(-.234,-.175),(-.2092,.0155),(-.2646,.048),(-.022,-.2068),(-.101,-.240),(-.126,.0665),(-.184,-.214)]
Q={"A":("119.webp",[(262,643),(258,586),(749,608),(703,332),(786,283),(435,665),(556,714),(577,266),(690,675)]),"B":("116.webp",[(423,660),(423,613),(855,645),(820,397),(898,355),(578,692),(683,732),(712,332),(797,685)])}
f,P=Q[sys.argv[1]]; x0,x1,z0,z1=map(float,sys.argv[2:6]); W=int(sys.argv[7]) if len(sys.argv)>7 else 1300; H=int(W*(z1-z0)/abs(x1-x0))
A=[];b=[]
for (x,z),(u,v) in zip(G,P): A+=[[x,z,1,0,0,0,-u*x,-u*z],[0,0,0,x,z,1,-v*x,-v*z]]; b+=[u,v]
h=np.linalg.lstsq(np.array(A),np.array(b),rcond=None)[0]; r=np.array(A)@h-b; print("resid px",np.round(np.hypot(r[::2],r[1::2]),1)); M=np.append(h,1).reshape(3,3)
T=M@np.array([[(x1-x0)/W,0,x0],[0,-(z1-z0)/H,z1],[0,0,1]]); T/=T[2,2]
m=Image.open(I+f).convert("RGB").transform((W,H),Image.PERSPECTIVE,tuple(T.ravel()[:8]),Image.BICUBIC,fillcolor="white"); st=.01 if abs(x1-x0)<.3 else .02
grid(m,(x0,x1,z0,z1),st,5 if st>.01 else 2).save(sys.argv[6])
