# solver.py: the sparse maths for facet.py, run as a helper process (Blender's own numpy is far too slow for it)
import sys,pickle,struct,numpy as np
from scipy.sparse import csr_matrix,diags,identity
from scipy.sparse.linalg import splu
I_,O_=sys.stdin.buffer,sys.stdout.buffer
def lap(q,T):
    n=len(q); R=[];C=[];D=[]; A=np.zeros(n)
    for a,b,c in((0,1,2),(1,2,0),(2,0,1)): i,j,k=T[:,a],T[:,b],T[:,c]; x,y=q[i]-q[k],q[j]-q[k]; cr=np.abs(x[:,0]*y[:,1]-x[:,1]*y[:,0]); ct=np.clip((x*y).sum(1)/np.maximum(cr,1e-14),-8,8)/2; R+=[i,j];C+=[j,i];D+=[ct,ct]; np.add.at(A,i,cr/6)
    L=csr_matrix((np.concatenate(D),(np.concatenate(R),np.concatenate(C))),shape=(n,n)); return (L-diags(np.asarray(L.sum(1)).ravel())).tocsr(),np.maximum(A,1e-9)
def harm(q,T,inn,bw):
    L,A=lap(q,T); I=np.nonzero(inn)[0]; B=np.nonzero(~inn)[0]; w=bw.copy()
    if len(I): w[I]=splu((L[I][:,I]-identity(len(I))*1e-12).tocsc()).solve(-(L[I][:,B]@bw[B]))
    return w
def bend(q,T,rows):      # second derivatives at each point from a local quadratic fit: like a thin steel sheet, and exact whatever the triangles look like
    from scipy.spatial import cKDTree
    e=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]; n=len(q); k=min(16,n-1); dd,nb=cKDTree(q).query(q[rows],k=k+1); h=dd[:,-1:]; X=(q[nb]-q[rows][:,None])/h[:,:,None]; w=np.exp(-2*(dd/h)**2)
    A=np.stack([np.ones_like(X[...,0]),X[...,0],X[...,1],X[...,0]**2/2,X[...,0]*X[...,1],X[...,1]**2/2],-1)*w[...,None]; P=np.linalg.pinv(A,rcond=1e-4)*w[:,None,:]; m=len(rows); out=[]
    for c,s in((3,1),(4,2**.5),(5,1)): out.append(csr_matrix(((P[:,c]*s/h**2).ravel(),(np.repeat(np.arange(m),k+1),nb.ravel())),shape=(m,n)))
    return out
def fair(q,T,inn,bw,s,ell,w0,fixed):
    n=len(q); A=np.zeros(n); x=q[T[:,1]]-q[T[:,0]]; y=q[T[:,2]]-q[T[:,0]]; a=np.abs(x[:,0]*y[:,1]-x[:,1]*y[:,0])/6; [np.add.at(A,T[:,c],a) for c in range(3)]; A=np.maximum(A,1e-8)
    I=np.nonzero(inn)[0]; B=np.nonzero(~inn)[0]; ok=~np.isnan(s); y=np.where(ok,s,0); al=np.arange(n); D=diags(A/1e-5); H=sum((K.T@D@K) for K in bend(q,T,al))*ell**4; g=ok*A/1e-5; w=w0
    for it in range(10):
        G=(H+diags(g)).tocsr(); r=g*y
        if fixed: w=bw.copy(); w[I]=splu((G[I][:,I]+identity(len(I))*1e-9).tocsc()).solve(r[I]-G[I][:,B]@bw[B])
        else: w=splu((G+identity(n)*1e-7).tocsc()).solve(r+1e-7*w0)
        g=ok*A/1e-5/(1+((w-y)/max(.0009,.012*.5**it))**2)
    return w,float(np.median(np.abs(w-y)[ok])) if ok.any() else 0.
while True:
    h=I_.read(8)
    if len(h)<8: break
    f,a=pickle.loads(I_.read(struct.unpack("Q",h)[0])); r=pickle.dumps({"harm":harm,"fair":fair}[f](*a)); O_.write(struct.pack("Q",len(r))+r); O_.flush()
