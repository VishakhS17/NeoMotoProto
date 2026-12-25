# Fits one smooth, left-right symmetrical surface to the scanned tank and to the seat hump (run once, outside Blender).
# The shape is r(direction) from a centre, on a flat grid of directions, solved as a thin plate through the scan.
import numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import splu
import sys
SPEC={"tank":dict(c=(-.11,0,.19),s=(.28,.15,.185),n=341,lim=1.72,L=float(sys.argv[1]) if len(sys.argv)>1 else 3.6,crease=float(sys.argv[2]) if len(sys.argv)>2 else .0006),"hump":dict(c=(.575,0,.18),s=(.135,.115,.15),n=241,lim=1.72,L=5.0,crease=.003)}
rng=np.random.default_rng(1)
def samples(f,N,drop=None,cen=np.array([-.11,0,.19])):
    g=np.load(f); v,t=g["v"].astype(float),g["t"]; a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; cr=np.cross(b-a,c-a); ar=np.linalg.norm(cr,axis=1)+1e-15; k=rng.choice(len(t),N,p=ar/ar.sum()); r1,r2=np.sqrt(rng.random(N)),rng.random(N); p=a[k]*(1-r1)[:,None]+b[k]*(r1*(1-r2))[:,None]+c[k]*(r1*r2)[:,None]
    n=cr[k]/ar[k][:,None]; k_=~drop(p,n) if drop else np.ones(N,bool); d=p-cen; k_&=(d*n).sum(1)>.25*np.linalg.norm(d,axis=1); return p[k_]
def uv(p,S): d=(p-np.array(S["c"]))/np.array(S["s"]); r=np.linalg.norm(d,axis=1); d/=r[:,None]; th=np.arccos(np.clip(d[:,2],-1,1)); h=np.maximum(np.hypot(d[:,0],d[:,1]),1e-12); return th*d[:,0]/h,th*d[:,1]/h,r
def fit(p,S):
    p=np.concatenate([p,p*[1,-1,1]]); u,v,r=uv(p,S); n,lim=S["n"],S["lim"]; h=2*lim/(n-1); ok=np.hypot(u,v)<lim-2*h; u,v,r=u[ok],v[ok],r[ok]
    fu,fv=(u+lim)/h,(v+lim)/h; i,j=fu.astype(int),fv.astype(int); a,b=fu-i,fv-j; m=len(u); R=np.repeat(np.arange(m),4); C=np.stack([i*n+j,(i+1)*n+j,i*n+j+1,(i+1)*n+j+1],1).ravel(); W=np.stack([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],1).ravel(); A=sp.csr_matrix((W,(R,C)),(m,n*n))
    D=sp.diags([1,-2,1],[0,1,2],(n-2,n)); E=sp.diags([-1,1],[0,1],(n-1,n)); I=sp.identity(n); T=[sp.kron(D,I),sp.kron(I,D),np.sqrt(2)*sp.kron(E,E)]; lam0=S["L"]**4*2*(m/ (np.pi*lim**2/h**2)); g=np.linspace(-lim,lim,n); rr=np.hypot(*np.meshgrid(g,g,indexing="ij")).ravel()
    w=np.ones(m); b_=[np.ones(t.shape[0]) for t in T]; cs=(.08,.05,.03,.02,.02,.02,.02)
    for it in range(7):
        K=sum(t.T@sp.diags(q)@t for t,q in zip(T,b_))
        x=splu((A.T@sp.diags(w)@A+lam0*K+1e-9*sp.identity(n*n)).tocsc()).solve(A.T@(w*r)); e=r-A@x; w=1/(1+(e/cs[it])**2)**2
        if it>1:      # bend freely where the scan has a real crease, stay stiff everywhere else
            k2=[(t@x)**2 for t in T[:2]]; b_=[1/(1+(np.abs(t@x)/S["crease"])**2)**1.0 for t in T]
    x=x.reshape(n,n); x=(x+x[:,::-1])/2; mm=np.abs(e)*np.mean(S["s"])*1030; print("fit error mm: median %.2f  95%% %.2f"%(np.median(mm),np.quantile(mm,.95)),"samples",m); return x
bad=lambda p,n:(p[:,2]<.1925+.033*p[:,0]+.0085)|((p[:,0]<-.27)&(np.abs(p[:,1])<.045)&(p[:,2]>.24))|((np.hypot(p[:,0]+.179,p[:,1])<.034))|(np.abs(p[:,2]-.17)<.006)
tank=np.concatenate([samples("raw/g_paint.npz",260000,bad),samples("raw/g_paint_nose.npz",16000,lambda p,n:p[:,0]>-.22)])
hump=samples("raw/g_cowl.npz",120000,lambda p,n:p[:,2]<.197,np.array([.575,0,.18]))
import os; out={}
for k,p in(("tank",tank),("hump",hump)): S=SPEC[k]; out[k]=fit(p,S); out[k+"_m"]=np.array([*S["c"],*S["s"],S["lim"]])
np.savez(os.environ.get("OUT","fair.npz"),**out)
