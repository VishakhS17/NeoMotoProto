from lib3d import *
from scipy.optimize import least_squares
D=np.load("face.npz"); c,n,col=D['c'],D['n'],D['col']
P0=np.array([(-.215,.14,0),(-.285,.14,-.015),(-.328,.14,-.09),(-.30,.14,-.17),(-.21,.14,-.315),(-.16,.14,-.348),(-.1,.14,-.355),(.2,.14,-.34),(.34,.165,-.29),(.5,.225,-.215),(.7,.243,-.155),(.93,.262,-.08)])
def resample(P,step):
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.arange(0,L[-1],step); return np.stack([np.interp(t,L,P[:,i]) for i in range(3)],1)
out={}
for s in (-1,1):
    Q=resample(P0*[1,s,1],.02); lab=np.full(len(c),False); res=[]
    near=(c[:,1]*s>.08); C=c[near]; N=n[near]
    for it in range(3):
        T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; res=[]
        for p,t in zip(Q,T):
            u=np.cross(t,[0,1,0]); u/=np.linalg.norm(u); w=np.cross(t,u); d=C-p; h=d@t; a=d@u; b=d@w
            big=p[0]>.36; R=.095 if big else .045
            m=(np.abs(h)<.006)&(np.hypot(a,b)<R)
            na=N[m]@u; nb=N[m]@w; aa,bb=a[m],b[m]; k=(na*aa+nb*bb)>.6*np.hypot(aa,bb); aa,bb=aa[k],bb[k]
            r0=np.median(np.hypot(aa,bb)) if len(aa)>20 else .024
            if len(aa)>20:
                g=least_squares(lambda g:np.sqrt(((aa-g[0])/g[2])**2+((bb-g[1])/g[3])**2)*(g[2]+g[3])/2-(g[2]+g[3])/2,[0,0,r0,r0],loss='soft_l1',f_scale=.0015,bounds=([-.03,-.03,.012,.012],[.03,.03,.1,.1])); x=g.x; e=np.median(np.abs(g.fun))
            else: x=[0,0,r0,r0]; e=9
            res.append((*(p+x[0]*u+x[1]*w),x[2],x[3],e))
        res=np.array(res); Q=res[:,:3].copy()
        for _ in range(2): Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
    out[f"{'L' if s<0 else 'R'}"]=res; print(s); print("\n".join(" ".join(f"{q:7.4f}" for q in r) for r in res[::2]))
np.savez("pipes.npz",**out)
