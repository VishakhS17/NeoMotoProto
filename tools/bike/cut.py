from lib3d import *
d=np.load(S+"/bike.npz"); v,f,uv=d['v'],d['f'],d['uv']; D=np.load(S+"/face.npz"); c,n,col=D['c'],D['n'],D['col']; fw=np.load(S+"/cc.npz")['fw']
x,y,z=c.T; ay=np.abs(y); drop=np.zeros(len(c),bool)
def wheel(cx,cz,R,prof):
    r=np.hypot(x-cx,z-cz); Y=np.interp(r,*prof); return (r<R)&(ay<Y),r
wf,rf=wheel(-.6833,-.2384,.327,([0,.055,.06,.105,.11,.175,.21,.215,.25,.262,.285,.305,.322,.327],[.056,.056,.05,.05,.036,.036,.036,.034,.042,.05,.058,.053,.03,.012]))
wr,rr=wheel(.6745,-.2318,.333,([0,.125,.13,.21,.215,.25,.262,.29,.31,.327,.333],[.0765,.0765,.05,.05,.036,.045,.056,.067,.06,.034,.012]))
# lower chain runs, both sides
ch=(x>.33)&(x<.70)&(ay>.05)&(ay<.0765)&(z<-.225)&(z>-.36)
# headlight bowl: axis z=.287
hr=np.hypot(y,z-.287); H=np.interp(x,[-.635,-.60,-.585,-.56,-.52,-.49,-.468,-.462],[.105,.106,.104,.101,.09,.068,.03,.0]); hl=(x<-.462)&(hr<H+.002)
# silencers: axis per side, by PCA on a generous region
sil=np.zeros(len(c),bool); ax={}
for s in (-1,1):
    ys=y*s
    zl=-.30+(x-.36)*np.tan(np.radians(23.5))
    reg=(x>.40)&(x<.93)&(ys>.115)&(np.abs(z-zl)<.085)&(col.min(1)>70)
    ids=np.where(reg)[0]; p=c[ids]; bins=np.linspace(.45,.90,16); q=[]
    for a,b in zip(bins[:-1],bins[1:]):
        m=(p[:,0]>a)&(p[:,0]<b); pp=p[m]; q.append(((a+b)/2,(np.percentile(pp[:,1],1)+np.percentile(pp[:,1],99))/2,(np.percentile(pp[:,2],1)+np.percentile(pp[:,2],99))/2))
    ax[s]=np.array(q)
print("sil axis L\n",ax[-1].round(3)); print("sil axis R\n",ax[1].round(3))
np.savez("cut0.npz",wf=wf,wr=wr,ch=ch,hl=hl,axL=ax[-1],axR=ax[1])
for k,m in dict(wf=wf,wr=wr,ch=ch,hl=hl).items(): print(k,m.sum())
