from lib3d import *
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
D=np.load("face.npz"); c,n,col=D['c'],D['n'],D['col']; fw=np.load("cc.npz")['fw']; k=np.load("cut0.npz"); P=np.load("pipes.npz")
x,y,z=c.T; ay=np.abs(y); lab=np.zeros(len(c),np.uint8) # 0 body 1 tyreF 2 tyreR 9 drop
lab[k['ch']]=9
for m,cx,cz,t in ((k['wf'],-.6833,-.2384,1),(k['wr'],.6745,-.2318,2)):
    r=np.hypot(x-cx,z-cz); lab[m&(r<.21)]=9; lab[m&(r>=.21)]=t
lab[k['hl']]=9
for s in 'LR':
    R=P[s]; ok=R[:,5]<.003; q=R[ok]; t=np.linspace(0,len(q)-1,len(q)*12); i=np.arange(len(q))
    L=np.stack([np.interp(t,i,q[:,j]) for j in range(5)],1)
    a=np.array([.6036,-.2299,-.1826]); b=np.array([.8230,-.2594,-.0869]); 
    if s=='R': a[1]*=-1;b[1]*=-1
    e=np.stack([a+(b-a)*u for u in np.linspace(.95,1.56,60)]); er=np.interp(e[:,0],[.80,.83,.96],[.0585,.0595,.050])
    L=np.vstack([L[L[:,0]<.80],np.c_[e,er,er]])
    d,j=cKDTree(L[:,:3]).query(c,workers=8); rr=np.maximum(L[j,3],L[j,4]); rr=np.minimum(rr,np.interp(L[j,0],[.30,.42,.50,.60,.84],[.0245,.034,.050,.0585,.0605])); lab[(d<rr+.0035)&(x>-.34)&~((x>-.226)&(z>-.03)&(x<0))]=9
# drop small floating leftovers of the body
b=lab==0; e=np.concatenate([fw[b][:,:2],fw[b][:,1:]]); N=fw.max()+1
_,l=connected_components(coo_matrix((np.ones(len(e),bool),(e[:,0],e[:,1])),shape=(N,N)),directed=False); fl=l[fw[b][:,0]]; cnt=np.bincount(fl); ids=np.where(b)[0]
big=[(i,cnt[i]) for i in np.argsort(-cnt)[:25] if cnt[i]>0]
for i,q in big:
    p=c[ids[fl==i]]; print(q,p.min(0).round(3),p.max(0).round(3))
for i,q in big:
    if q<40000:
        p=c[ids[fl==i]]; m=(p.min(0)+p.max(0))/2; ext=np.ptp(p,axis=0)
        for t,cx,cz in ((1,-.6833,-.2384),(2,.6745,-.2318)):
            if np.abs(m[1])<.062 and ext[0]>.25 and np.hypot(m[0]-cx,m[2]-cz)<.33: lab[ids[fl==i]]=t; print('->tyre',t,q)
lab[ids[(cnt[fl]<4000)&(lab[ids]==0)]]=9
print(np.bincount(lab)); np.save("lab.npy",lab)
