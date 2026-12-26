# place.py <vertices.npy>: finds both wheels of the Meshy model and prints the scale and shift that put it in the GT 650's model space
# (1 unit = 1.03 m, wheelbase 1357 mm, ground at -0.547). Blender axes: the bike faces -x, z is up.
import sys,json,numpy as np
V=np.load(sys.argv[1]); mid=np.abs(V[:,1])<.05; z0=V[mid,2].min(); out=[]
for lo,hi in((V[:,0].min(),0),(0,V[:,0].max())):
    s=V[mid&(V[:,0]>lo)&(V[:,0]<hi)&(V[:,2]<z0+.12)]; b=np.linspace(s[:,0].min(),s[:,0].max(),70); i=np.digitize(s[:,0],b); P=np.array([s[i==k][np.argmin(s[i==k][:,2])][[0,2]] for k in range(1,70) if (i==k).sum()>3])
    for _ in range(8): A=np.c_[2*P,np.ones(len(P))]; q=np.linalg.lstsq(A,(P**2).sum(1),rcond=None)[0]; r=np.sqrt(q[2]+q[0]**2+q[1]**2); e=np.abs(np.hypot(*(P-q[:2]).T)-r); P=P[e<=max(.0015,np.percentile(e,88))]
    out.append((q[0],q[1],r))
(fx,fz,fr),(rx,rz,rr)=out; k=1.357/1.03/(rx-fx); print(json.dumps(dict(scale=k,x=-(fx+rx)/2*k,y=-.547-z0*k)),file=sys.stdout); print("front",np.round(out[0],4),"rear",np.round(out[1],4),"tyre radius mm",[round(o[2]*k*1030) for o in out],file=sys.stderr)
