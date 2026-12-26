# trace_ktm.py: KTM's logo, traced from the flat studio picture and pinned to where it sits on the radiator covers
import numpy as np,json
from PIL import Image,ImageFilter
from matplotlib import pyplot as plt
from trace import dp
im=Image.open("../../bikes/390-duke/oem-parts/radiator-spoilers-96035933044.jpg").convert("L").crop((580,560,830,740)).resize((2500,1800),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)); a=np.asarray(im).astype(float); cs=plt.contour(a,[165]); G=[]
for s in cs.allsegs[0]:
    if len(s)<60 or np.hypot(*(s[0]-s[-1]))>2 or s[:,0].min()<60: continue
    A=abs(.5*np.sum(s[:-1,0]*s[1:,1]-s[1:,0]*s[:-1,1])); k=int(np.hypot(*(s-s[0]).T).argmax())
    if A>4000: G.append(np.r_[dp(s[:k+1],9)[:-1],dp(s[k:],9)[:-1]]/10)
plt.close(); src=np.array([(47,171),(348,106),(675,273),(765,371),(620,473)],float)/3.2; sR=lambda q:(-(q[0]-100)/4000-.36,.05-(q[1]-600)/4000); sL=lambda q:((q[0]-1050)/4000-.48,.05-(q[1]-600)/4000)
def pin(dst): A=np.c_[src,np.ones(5)]; M=np.linalg.lstsq(A,np.array(dst),rcond=None)[0]; return [(np.c_[g,np.ones(len(g))]@M).tolist() for g in G]
KTM=dict(R=pin([sR(q) for q in((236,698),(315,655),(433,690),(472,729),(442,771))]),L=pin([sL(q) for q in((1181,787),(1221,699),(1336,664),(1391,676),(1393,722))]))
