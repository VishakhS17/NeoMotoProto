from lib3d import *
v,f,uv,c,n,a,col,mr=load()
np.savez(S+"/face.npz",c=c.astype(np.float32),n=n.astype(np.float32),a=a.astype(np.float32),col=col,mr=mr)
sh=(col*(0.45+0.55*np.abs(n[:,1:2]))).astype(np.uint8)
from scipy.optimize import least_squares
for nm,x0,x1 in (("F",-1.0,-.3),("R",.3,1.0)):
    s=(c[:,0]>x0)&(c[:,0]<x1)&(np.abs(c[:,1])<.03)&(c[:,2]<-.2)
    p=c[s]; # outermost points below: iterate circle fit on bottom hull
    g=np.array([(x0+x1)/2 ,-.26,.3])
    ang=np.arctan2(p[:,2]+.26,p[:,0]-(x0+x1)/2)
    for it in range(5):
        r=np.hypot(p[:,0]-g[0],p[:,2]-g[1]); th=np.arctan2(p[:,2]-g[1],p[:,0]-g[0]); b=((th+np.pi)/(2*np.pi)*180).astype(int)
        q=np.array([p[b==i][np.argmax(r[b==i])] for i in range(8,82) if (b==i).any()])
        g=least_squares(lambda g:np.hypot(q[:,0]-g[0],q[:,2]-g[1])-g[2],g,loss='soft_l1',f_scale=.002).x
    print(nm,"centre x,z,r",g.round(4)); 
    B=(g[0]-.36,g[0]+.36,g[1]-.36,g[1]+.36)
    rows=[]
    for lo,hi in ((-.4,-.09),(-.09,-.06),(-.06,-.03),(-.03,0),(0,.03),(.03,.06),(.06,.09),(.09,.4)):
        rows.append(splat(c,sh,(c[:,1]>lo)&(c[:,1]<hi),0,2,1,-1 if hi<=0 else 1,B,480))
    Image.fromarray(np.vstack([np.hstack(rows[:4]),np.hstack(rows[4:])])).save(f"{S}/slab{nm}.png")
    # r-vs-y density section
    r=np.hypot(c[:,0]-g[0],c[:,2]-g[1]); z=c[:,2]<g[1]-.0
    q=np.stack([c[:,1],r,-c[:,0]],1); Image.fromarray(np.hstack([splat(q,col,s2,0,1,2,1,(-.25,.25,0,.36),700) for s2 in (z&(np.abs(c[:,0]-g[0])<.36),(~z)&(np.abs(c[:,0]-g[0])<.36))])).save(f"{S}/sec{nm}.png")
