from lib3d import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D=np.load("face.npz"); c,n,col,mr=D['c'],D['n'],D['col'].astype(int),D['mr']; fw=np.load("cc.npz")['fw']; lab=np.load("lab1.npy").copy(); x,y,z=c.T; ay=np.abs(y); b=lab==0
def drop(m,s): print(s,(m&(lab==0)).sum()); lab[m&(lab==0)]=9
# tyres and rims are modelled now
lab[(lab==1)|(lab==2)]=9
# right-hand front caliper, bracket and hose (the real bike has one disc, on the left)
a=np.array([-.69,-.25]); e=np.array([-.535,.10]); d=(e-a)/np.linalg.norm(e-a); dist=np.abs((x-a[0])*d[1]-(z-a[1])*d[0]); fork=(dist<.036)&(y>.06)
drop((y>.02)&(x>-.66)&(x<-.44)&(z<-.07)&~fork&~((ay<.07)&(np.hypot(x+.6833,z+.2384)>.325)),"caliper"); drop((y>.02)&(x>-.535)&(x<-.44)&(z>.03)&(z<.14)&(ay<.12),"hose")
blk=col.max(1)<75
drop((ay>.098)&(x>.475)&(x<.80)&(z<.135)&(z>-.197)&~(blk&(x<.53)),"shocks")
drop((y<0)&(x>.665)&(x<.78)&(z>-.195)&(z<-.085),"left blob")
w=z-(x+.107)*np.tan(np.radians(10)); q=np.clip((w+.05)/.08,0,1); hx=.108+.018*q; hy=.128+.038*q
ins=((np.abs(x+.105)/hx)**2.6+(ay/hy)**2.6)<1.12
drop(ins&(w>-.088)&(w<.060)&(x>-.226)&(x<.010),"fins")
red=(col[:,0]>110)&(col[:,1]<90)&(col[:,2]<100)
zt=np.interp(x,[-.36,-.32,-.28,-.22,-.1,0,.1,.17],[.33,.345,.353,.363,.366,.355,.32,.27])
tank=(x>-.405)&(x<.169)&(z>.146)&(ay<.19)&(z<zt); logo=(x>-.275)&(x<-.125)&(z>.205)&(z<.285)&(ay>.10); cap=(np.hypot(x+.179,y)<.0455)&(z>.33)
stripe=(ay<.06)&(x>-.36)&(n[:,2]>.05)&~((x<-.312)&(ay<.026)); tail=(x>.50)&(x<.735)&(z>.168)
p=(lab==0)&((tank&(red|logo|stripe)&~cap)|(tail&red)); lab[p]=3; print("paint",p.sum())
for L in(0,3):
    m=lab==L; e2=np.concatenate([fw[m][:,:2],fw[m][:,1:]]); N=fw.max()+1; _,l=connected_components(coo_matrix((np.ones(len(e2),bool),(e2[:,0],e2[:,1])),shape=(N,N)),directed=False); fl=l[fw[m][:,0]]; cnt=np.bincount(fl); ids=np.where(m)[0]; small=cnt[fl]<(2500 if L==0 else 400); lab[ids[small]]=9 if L==0 else 0; print(L,"small",small.sum())
np.save("lab.npy",lab); print(np.bincount(lab))
