# drops every Meshy part that front.py / rear.py now model to measured size
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D=np.load("face.npz"); c=D['c']; fw=np.load("cc.npz")['fw']; lab=np.load("v3bak/lab.npy").copy(); x,y,z=c.T; ay=np.abs(y); rf=np.hypot(x+.6833,z+.2384)
def drop(m,s): m=m&(lab==0); print(s,m.sum()); lab[m]=9
drop(((x<-.225)&(z>.315))|((ay>.165)&(z>.30)&(x<-.12)),"cockpit"); drop(x<-.405,"fork, lamps, mudguard"); drop((rf>.30)&(rf<.40)&(x<-.345)&(z<.07)&(ay<.10),"mudguard tail")
drop((x<-.325+(.14-z)*.10)&(z<.15)&(z>-.08)&(ay<.095),"cooler sides"); drop(np.hypot(x+.179,y)*(1+9*(z<.33))<.05,"cap"); drop(x>.80,"tail")
m=lab==0; e2=np.concatenate([fw[m][:,:2],fw[m][:,1:]]); N=fw.max()+1; _,l=connected_components(coo_matrix((np.ones(len(e2),bool),(e2[:,0],e2[:,1])),shape=(N,N)),directed=False); fl=l[fw[m][:,0]]; cnt=np.bincount(fl); ids=np.where(m)[0]; lab[ids[cnt[fl]<2500]]=9
np.save("lab.npy",lab); print(np.bincount(lab))
