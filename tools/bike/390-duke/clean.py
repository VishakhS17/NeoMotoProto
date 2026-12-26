# clean.py: irons the borders between parts, then writes each part as raw positions and indices for slim.mjs
import numpy as np,json,os
from scipy.sparse import csr_matrix
from seg_labels import L
d=np.load("face2.npz"); F,q=d["F"],d["q"].astype(np.float64); lab=np.load("lab2.npy"); n=len(q)
# border edges: shared by two faces of different parts (a cut-away neighbour counts too)
e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; e.sort(1); fi=np.tile(np.arange(len(F)),3); K=e[:,0].astype(np.int64)*n+e[:,1]; o=np.argsort(K,kind="stable"); s=K[o][1:]==K[o][:-1]; i,j=o[:-1][s],o[1:][s]; b=lab[fi[i]]!=lab[fi[j]]; E=np.unique(e[i[b]],axis=0)
W=csr_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)); deg=np.asarray(W.sum(1)).ravel(); on=deg==2; p=q.copy()
for it in range(60):
    for f in(.55,-.57): m=(W@p)/np.maximum(deg,1)[:,None]; p[on]+=f*(m[on]-p[on])
mv=np.linalg.norm(p-q,axis=1); k=np.minimum(1,.004/np.maximum(mv,1e-9))[:,None]; p=q+(p-q)*k; print("border verts",int((deg>0).sum()),"moved up to",round(float(mv[on].max()),4))
# spread the move into the nearby surface so no triangle folds over
e2=np.unique(e,axis=0); A=csr_matrix((np.ones(len(e2)*2,np.float32),(np.r_[e2[:,0],e2[:,1]],np.r_[e2[:,1],e2[:,0]])),shape=(n,n)); da=np.asarray(A.sum(1)).ravel(); D=p-q; fix=deg>0
for it in range(8): D=np.where(fix[:,None],D,(A@D)/np.maximum(da,1)[:,None])
p=q+D
# feature-preserving smoothing: flat faces go flat, creases stay sharp (bilateral normal filter, then move the points to suit)
S=[L[k] for k in("paint","panel","guard","stripe","frame","seat")]; fs=np.nonzero(np.isin(lab,S))[0]; f=F[fs]; lf=lab[fs]; m=len(fs); u,fi_=np.unique(f,return_inverse=True); fi_=fi_.reshape(-1,3); P=p[u]; VF=csr_matrix((np.ones(m*3,np.float32),(fi_.ravel(),np.repeat(np.arange(m),3))),shape=(len(u),m)); FF=(VF.T@VF).tocoo(); I,J=FF.row,FF.col; k=(I!=J)&(lf[I]==lf[J]); I,J=I[k],J[k]
def geo(P): T=P[fi_]; n_=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); a_=np.linalg.norm(n_,axis=1); return n_/np.maximum(a_,1e-20)[:,None],a_/2,T.mean(1)
Nf,Af,Cf=geo(P); sc_=np.median(np.linalg.norm(Cf[I]-Cf[J],axis=1)); wc=np.exp(-((Cf[I]-Cf[J])**2).sum(1)/(2*sc_**2))*Af[J]; M_=Nf.copy()
for it in range(30): w=wc*np.exp(-((M_[I]-M_[J])**2).sum(1)/(2*.22**2)); Q=np.stack([np.bincount(I,w*M_[J,c],m) for c in range(3)],1)+Af[:,None]*M_*.3; M_=Q/np.maximum(np.linalg.norm(Q,axis=1),1e-20)[:,None]
edge=np.zeros(len(u),bool); inv_=np.full(n,-1); inv_[u]=np.arange(len(u)); bb=np.nonzero(deg>0)[0]; bb=inv_[bb]; edge[bb[bb>=0]]=True; cnt=np.maximum(np.asarray(VF.sum(1)).ravel(),1); P0=P.copy()
for it in range(25): Cf=P[fi_].mean(1); s_=np.zeros_like(P); [np.add.at(s_,fi_[:,c],M_*((Cf-P[fi_[:,c]])*M_).sum(1)[:,None]) for c in range(3)]; P=P+np.where(edge[:,None],0,s_/cnt[:,None])
v0=P.copy()
for it in range(14):      # single points that stick out: their direction disagrees with the ring around them (on a real crease it does not)
    n_,a_,_=geo(P); vn=np.stack([np.bincount(fi_.ravel(),np.repeat(n_[:,c]*a_,3),len(u)) for c in range(3)],1); vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-20)[:,None]
    if it==0: r_=np.r_[fi_[:,[0,1]],fi_[:,[1,2]],fi_[:,[2,0]]]; RA=csr_matrix((np.ones(len(r_)*2),(np.r_[r_[:,0],r_[:,1]],np.r_[r_[:,1],r_[:,0]])),shape=(len(u),len(u))); rd=np.maximum(np.asarray(RA.sum(1)).ravel(),1)[:,None]
    mn=(RA@(RA@vn/rd))/rd; mn/=np.maximum(np.linalg.norm(mn,axis=1),1e-20)[:,None]; bad=((vn*mn).sum(1)<.990)&~edge; P=np.where(bad[:,None],(RA@P)/rd,P)
    if it in(0,13): print("points sticking out",int(bad.sum()))
print("smoothed",m,"faces, mean move",round(float(np.linalg.norm(P-P0,axis=1).mean()),5),"max",round(float(np.linalg.norm(P-P0,axis=1).max()),4)); p[u]=P; os.makedirs("raw",exist_ok=True); meta={}
for name,l in L.items():
    if l==0: continue
    f=F[lab==l]; u,inv=np.unique(f,return_inverse=True); p[u].astype(np.float32).tofile(f"raw/{name}.v"); inv.reshape(-1).astype(np.uint32).tofile(f"raw/{name}.i"); meta[name]=[len(u),len(f)]
json.dump(meta,open("raw/meta.json","w")); print(meta)
