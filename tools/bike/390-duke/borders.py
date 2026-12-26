# borders.py: the colour borders come from the scan's own blotchy picture, so they look torn. Blur which part each spot belongs to, then slice the surface exactly where two parts are equal.
import numpy as np
from scipy.sparse import csr_matrix
from seg_labels import L
d=np.load("face.npz"); F,q=d["F"].astype(np.int64),d["q"].astype(np.float64); lab=np.load("lab.npy").astype(np.int64); n=len(q); S=[L[k] for k in("paint","stripe","panel","seat","trim")]
c=q[F].mean(1); near=np.isin(lab,S)&(c[:,0]>-.64)&(c[:,0]<.82)&(c[:,2]>-.02); f=F[near]; l=lab[near]
e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; ln=np.median(np.linalg.norm(q[e[:,0]]-q[e[:,1]],axis=1)); A=csr_matrix((np.ones(len(e)*2,np.float32),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()
X=np.zeros((n,len(S)),np.float32); ar=np.linalg.norm(np.cross(q[f[:,1]]-q[f[:,0]],q[f[:,2]]-q[f[:,0]]),axis=1)
for j,s in enumerate(S): X[:,j]=sum(np.bincount(f[l==s][:,k],ar[l==s],n) for k in range(3))
X/=np.maximum(X.sum(1),1e-20)[:,None]; it=int((.0052/ln)**2*2); print("edge",round(float(ln),5),"rounds",it)
on=dg>0; u=np.nonzero(on)[0]; A=A[u][:,u]; X=X[u]; g=dg[u][:,None]
for _ in range(it): X=.5*X+.5*(A@X)/g
X/=np.maximum(X.sum(1),1e-20)[:,None]; Y=np.zeros((n,len(S)),np.float64); Y[u]=X; inS=on
P=[q]; N=n
def split(j):      # cut every triangle that field j crosses, neighbours included so no crack opens
    global F,lab,Y,q,N,inS
    o=np.delete(Y,j,1).max(1); h=np.where(inS,Y[:,j]-o,np.nan); h=np.where(np.abs(h)<1e-4,1e-4,h); hf=h[F]; ok=~np.isnan(hf).any(1)
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; fi=np.tile(np.arange(len(F)),3); es=np.sort(e,1); cr=(h[es[:,0]]*h[es[:,1]]<0); K=es[:,0]*N+es[:,1]; near_=np.zeros(len(F),bool); near_[np.isin(lab,S)&ok]=True
    want=np.unique(K[cr&near_[fi]]); w=np.isin(K,want); a,b=want//N,want%N; t=h[a]/(h[a]-h[b]); t=np.clip(t,.04,.96); q=np.r_[q,q[a]+(q[b]-q[a])*t[:,None]]; Y=np.r_[Y,Y[a]+(Y[b]-Y[a])*t[:,None]]; inS=np.r_[inS,np.ones(len(want),bool)]
    m=w.reshape(3,-1).T; M=np.where(m,N+np.searchsorted(want,K).reshape(3,-1).T,-1); cnt=m.sum(1); out=[F[cnt==0]]; ol=[lab[cnt==0]]
    for r in range(3):
        k=(cnt==1)&m[:,r]; a_,b_,c_=F[k,r],F[k,(r+1)%3],F[k,(r+2)%3]; p=M[k,r]; out+=[np.c_[a_,p,c_],np.c_[p,b_,c_]]; ol+=[lab[k]]*2
        k=(cnt==2)&~m[:,r]; a_,b_,c_=F[k,r],F[k,(r+1)%3],F[k,(r+2)%3]; p,s=M[k,(r+1)%3],M[k,(r+2)%3]; out+=[np.c_[a_,b_,p],np.c_[a_,p,s],np.c_[s,p,c_]]; ol+=[lab[k]]*3
    F=np.concatenate(out); lab=np.concatenate(ol); N=len(q)
for j in(0,1,3,2): split(j)
c=q[F].mean(1); near=np.isin(lab,S)&(c[:,0]>-.64)&(c[:,0]<.82)&(c[:,2]>-.02)&inS[F].all(1); new=np.array(S)[Y[F[near]].mean(1).argmax(1)]; print("faces that changed part",int((new!=lab[near]).sum()),"of",int(near.sum())); lab[near]=new
np.savez("face2.npz",F=F.astype(np.int32),q=q); np.save("lab2.npy",lab.astype(np.int8)); print(len(F),"faces")
