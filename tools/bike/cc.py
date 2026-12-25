import numpy as np,sys
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=np.load(sys.argv[1]+"/bike.npz"); v,f=d['v'],d['f']
q=np.round(v/1e-5).astype(np.int64); _,w=np.unique(q,axis=0,return_inverse=True); w=w.ravel(); fw=w[f]; n=w.max()+1
e=np.concatenate([fw[:,:2],fw[:,1:]]); 
k,l=connected_components(coo_matrix((np.ones(len(e),bool),(e[:,0],e[:,1])),shape=(n,n)),directed=False)
fl=l[fw[:,0]]; c=np.bincount(fl,minlength=k); print("welded",n,"components",k)
np.savez(sys.argv[1]+"/cc.npz",fl=fl,fw=fw)
P=v[f]
for i in np.argsort(-c)[:45]:
    p=P[fl==i].reshape(-1,3); print(i,c[i],p.min(0).round(3),p.max(0).round(3))
