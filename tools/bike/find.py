from lib3d import *
D=np.load("face.npz"); c,n,col,mr,a=D['c'],D['n'],D['col'].astype(int),D['mr'],D['a']; uv=np.load("bike.npz")['uv'].mean(1)
lum=col.mean(1); sat=col.max(1)-col.min(1)
b=np.where((lum<30)&(lum>14)&(mr[:,2]<30)&(mr[:,1]>90)&(c[:,2]>.15)&(np.abs(c[:,1])<.05))[0]; print("black",len(b),uv[b[0]],col[b[0]],mr[b[0]]); np.save("black.npy",uv[b[0]]%1)
red=(col[:,0]>120)&(col[:,1]<70); print("red median",np.median(col[red],0),"mr",np.median(mr[red],0))
met=mr[:,2]>150; print("metal rough pct",np.percentile(mr[met,1],[5,25,50,75,95]))
for s in(-1,1):
    m=(c[:,0]>-.66)&(c[:,0]<-.42)&(c[:,2]>.33)&(c[:,1]*s>0)&(c[:,1]*s<.14)&(lum>110)&(n[:,0]>.3)&(n[:,2]>.3)
    p=c[m]; N=(n[m]*a[m][:,None]).sum(0); N/=np.linalg.norm(N); k=(n[m]@N)>.97; h=np.histogram(p[k]@N,60,weights=a[m][k]); print("dial",s,m.sum(),N.round(3)); o=np.argsort(-h[0])[:3]; print(h[1][o],h[0][o])
    q=p[k][np.abs(p[k]@N-h[1][o[0]])<.006]; print(" bbox",q.min(0).round(4),q.max(0).round(4),"ctr",np.median(q,0).round(4))
t=(np.abs(c[:,1])<.16)&(c[:,0]>-.45)&(c[:,0]<.25)&(c[:,2]>.2)&(n[:,2]>.2)&~((np.abs(c[:,1])<.03)&(c[:,0]<-.36))
Image.fromarray(splat(c,D['col'],t,0,1,2,1,(-.45,.25,-.16,.16),1600)).save("tanktop.png")
m=(c[:,0]<-.4)&(c[:,2]>.3); u=c@np.array([-.6,0,.8])  
Image.fromarray(splat(c,(D['col']*(.4+.6*np.abs(n@np.array([.6,0,.8])))[:,None]).astype(np.uint8),m,0,2,1,1,(-.72,-.4,.28,.56),900)).save("dialside.png")
