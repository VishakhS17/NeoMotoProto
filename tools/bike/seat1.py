# ---------- single seat: the scan gives the smooth outline, then a pleated panel, a seam loop and stitching are modelled on it
from mathutils.bvhtree import BVHTree as BV_
SL=texmat("seat_leather","leather.png",.60,0,"leather_n.png",.50); sc_=bpy.data.objects["seat_scan"]; bv_=BV_.FromPolygons([v.co[:] for v in sc_.data.vertices],[p.vertices[:] for p in sc_.data.polygons])
def gs(A,sg,ax):
    r=int(3*sg)+1; w=np.exp(-.5*(np.arange(-r,r+1)/sg)**2); w/=w.sum(); return np.apply_along_axis(lambda v:np.convolve(np.r_[2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]],w,'valid'),ax,A)
nS_,nP_=120,121; ss=np.linspace(0,1,nS_); ph=np.linspace(0,pi/2,nP_); k_=np.clip((ss-.42)/.58,0,1); tilt=math.radians(27.6)*k_*k_*(3-2*k_); O=np.stack([.1660+ss*(.5125-.1660),0*ss,0*ss+.1875],1); Uu=np.stack([np.sin(tilt),0*ss,np.cos(tilt)],1)
Rr=np.full((nS_,nP_),np.nan)
for i in range(nS_):
    for j in range(nP_):
        q=[]
        for sg in(1,-1):
            D_=Vector((Uu[i,0]*math.sin(ph[j]),sg*math.cos(ph[j]),Uu[i,2]*math.sin(ph[j]))); h=bv_.ray_cast(Vector(O[i])+D_*.30,-D_,.29)
            if h[0] is not None and abs(h[1].dot(D_))>.15: q.append(.30-h[3])
        if q: Rr[i,j]=np.mean(q)
ok_=np.isfinite(Rr); print("INFO seat rays",ok_.mean().round(3))
for _ in range(2):      # fill the odd gap, drop outliers against the local median
    for j in range(nP_):
        g_=np.isfinite(Rr[:,j]); g_[int(nS_*.975):]=False; Rr[:,j]=np.interp(ss,ss[g_],Rr[g_,j]) if g_.sum()>8 else np.nan
    md_=np.stack([np.nanmedian(Rr[max(0,i-5):i+6],0) for i in range(nS_)]); Rr=np.where(np.abs(Rr-md_)>.004,np.nan,Rr)
for j in range(nP_): g_=np.isfinite(Rr[:,j]); Rr[:,j]=np.interp(ss,ss[g_],Rr[g_,j])
sl_=(Rr[108,:]-Rr[84,:])/(ss[108]-ss[84]); 
Rr=gs(gs(Rr,4.0,0),2.6,1); f_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); Rr=Rr-.0055*f_(.70,.95,ss)[:,None]*f_(.7,1.3,ph)[None,:]
SEC=O[:,None,:]+Rr[:,:,None]*(np.sin(ph)[None,:,None]*Uu[:,None,:]+np.cos(ph)[None,:,None]*np.array([0,1,0])[None,None,:]); SEC=SEC[:,::-1]; SEC[:,0,1]=0      # from the centre line outwards
nF=161; fr_=np.linspace(0,1,nF); Bt=np.zeros(nS_); TB=np.zeros((nS_,nF,3))
for i in range(nS_):
    l_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(SEC[i],axis=0),axis=1))]; Bt[i]=l_[-1]
    for c_ in range(3): TB[i,:,c_]=np.interp(fr_*l_[-1],l_,SEC[i,:,c_])
Aa=np.r_[0,np.cumsum(np.linalg.norm(np.diff(TB[:,0],axis=0),axis=1))]; aE=Aa[-1]; ae=aE-.0165
def P_(a,b):      # b signed: across the seat, metres from the centre line
    s_=np.interp(a,Aa,range(nS_)); i=min(int(s_),nS_-2); t=s_-i; f=min(1,abs(b)/(Bt[i]*(1-t)+Bt[i+1]*t))*(nF-1); j=min(int(f),nF-2); u=f-j; p=(TB[i,j]*(1-u)+TB[i,j+1]*u)*(1-t)+(TB[i+1,j]*(1-u)+TB[i+1,j+1]*u)*t; return np.array([p[0],p[1]*(1 if b>=0 else -1),p[2]])
def N_n(a,b):
    e=.0025; a0,a1=max(0,a-e),min(aE,a+e); w=float(np.interp(a,Aa,Bt)); b=min(b,w-e); n=np.cross(P_(a1,b)-P_(a0,b),P_(a,b+e)-P_(a,b-e)); n/=max(np.linalg.norm(n),1e-9); c=P_(a,b)-np.array([P_(a,b)[0]-.02*0,0,.19]); return n if n@c>0 else -n
zs=lambda x:np.interp(x,[.166,.30,.40,.45,.50,.53,.548,.558,.566,.570],[.2285,.2245,.2235,.2265,.2410,.2640,.2880,.3080,.3300,.3600])
Ws=np.zeros(nS_)
for i in range(nS_):
    g_=TB[i,:,2]-zs(TB[i,:,0]); k=np.where(g_[::-1]>=0)[0]; Ws[i]=Bt[i]*fr_[nF-1-k[0]] if len(k) and k[0]>0 else 0
W0=float(np.interp(ae-.050,Aa,Ws)); t_=np.clip((Aa-(ae-.050))/.050,0,1); cap_w=np.where(Aa>ae-.050,W0*(1-t_**2.6)**(1/2.4),9); Ws=np.minimum(gs(np.where(Aa<ae-.02,Ws,np.interp(ae-.02,Aa,Ws)),2.5,0),cap_w); Ws=np.where(Aa>=ae,0,Ws); print("INFO seat length",round(aE,4),"panel",Ws[::17].round(4),"Bt",Bt[::17].round(4),"crest",TB[-1,0].round(4))
dn=np.r_[np.linspace(0,ae-.05,160),ae-.05+.05*np.sin(np.linspace(0,pi/2,70))[1:]]; CV=np.stack([dn,np.interp(dn,Aa,Ws)],1); cw=dn>=ae-.05; CV[cw,1]=W0*(1-np.clip((dn[cw]-(ae-.05))/.05,0,1)**2.6)**(1/2.4)
def dist(a,b):
    A_,B_=CV[:-1],CV[1:]; e=B_-A_; t=np.clip(((a-A_[:,0])*e[:,0]+(b-A_[:,1])*e[:,1])/np.maximum((e*e).sum(1),1e-14),0,1); return np.hypot(a-A_[:,0]-t*e[:,0],b-A_[:,1]-t*e[:,1]).min()
PL_=[.040+.0372*i for i in range(20) if .040+.0372*i<ae-.022]
def H_(a,b):
    b=abs(b); d=dist(a,b); ins=a<ae and b<np.interp(a,CV[:,0],CV[:,1]); h=-.0017*math.exp(-(d/.0017)**2)
    if ins: m=1-math.exp(-(d/.007)**2); h+=.0014*m-sum(.0014*math.exp(-((a-p)/.0014)**2) for p in PL_)*m
    return h+(.0008*(1-math.exp(-(d/.006)**2)) if not ins else 0)
def Q_(a,b,lift=0): sg=1 if b>=0 else -1; n=N_n(a,abs(b)); n=n*[1,sg,1]; return P_(a,b)+n*(H_(a,b)+lift)
As=[.004,.010]+[p+o for p in PL_ for o in(-.0080,-.0030,-.0012,0,.0012,.0030,.0080)]+[p+.0186 for p in PL_ if p+.0186<ae-.012]+list(ae-.012+.012*np.sin(np.linspace(0,pi/2,7)))+[ae+.0014,ae+.0035,ae+.0070,ae+.0115,aE]; As=sorted(a for a in As if a<=aE); As=[a for i,a in enumerate(As) if i==0 or a-As[i-1]>.0006]
def bs(a):
    w=float(np.interp(a,CV[:,0],CV[:,1])) if a<ae else 0; T_=float(np.interp(a,Aa,Bt)); r=[w*u for u in np.linspace(0,.84,12)]+[max(w-o,w*f) for o,f in((.0070,.88),(.0034,.94),(.0013,.98))]+[w]; k0=max(T_-w,.01); r+=[w+min(o,k0*f) for o,f in((.0013,.05),(.0034,.10),(.0070,.16))]; r+=[r[-1]+(T_-r[-1])*u for u in np.linspace(0,1,10)[1:]]; return r
V=[];UVq=[]; rows=[]
for a in As: b=bs(a); b=[-x for x in b[:0:-1]]+b; rows.append((a,b))
nC_=len(rows[0][1])
def row(f):
    V.extend(f)
a,b=rows[0]; q=[Q_(a,x) for x in b]; c_=np.array([0,0,.2060]); row([np.array([p[0]-.0030,p[1]*.90,c_[2]+(p[2]-c_[2])*.86]) for p in q]); UVq+=[(-.01,x) for x in b]; row([np.array([p[0]-.0026,p[1]*.965,c_[2]+(p[2]-c_[2])*.955]) for p in q]); UVq+=[(-.004,x) for x in b]
for a,b in rows: row([Q_(a,x) for x in b]); UVq+=[(a,x) for x in b]
a,b=rows[-1]; dr_=np.array([math.cos(tilt[-1]),0,-math.sin(tilt[-1])])
for go,dn_ in((.0014,.0012),(.0030,.0046)): row([Q_(a,x)+dr_*go-N_n(a,abs(x))*[1,1 if x>=0 else -1,1]*dn_ for x in b]); UVq+=[(a+go,x) for x in b]
nR=len(V)//nC_; F=[(i*nC_+j,(i+1)*nC_+j,(i+1)*nC_+j+1,i*nC_+j+1) for i in range(nR-1) for j in range(nC_-1)]+[tuple(range(nC_)),tuple(range((nR-1)*nC_,nR*nC_))[::-1]]
sk=obj("skin1",V,F,SL,sharp=70); U=sk.data.uv_layers.new(name="UVMap")
for l in sk.data.loops: u,v=UVq[l.vertex_index]; U.data[l.index].uv=(u/.085,v/.085)
s1=[fixn(sk)]; tn=np.gradient(CV,axis=0); tn/=np.maximum(np.linalg.norm(tn,axis=1),1e-9)[:,None]; tn[-1]=[0,-1]; nr=np.stack([-tn[:,1],tn[:,0]],1)
for o_ in(.0046,-.0046):
    c=CV+nr*o_; c=c[(c[:,0]>.006)&(c[:,0]<aE-.001)]; j=np.where(c[:,1]<=0)[0]; c=c[:j[0]] if len(j) else c; full=[(x,-y) for x,y in c]+[(c[-1,0]+abs(o_)*0,0)]+[(x,y) for x,y in c[::-1]]; pts=[]
    for (x0,y0),(x1,y1) in zip(full[:-1],full[1:]):
        m_=max(1,int(math.hypot(x1-x0,y1-y0)/.0025)); pts+=[(x0+(x1-x0)*i/m_,y0+(y1-y0)*i/m_) for i in range(m_)]
    pts=[Vector(Q_(x,y,.0003)) for x,y in pts]; pts=[p for i,p in enumerate(pts) if i==0 or (p-pts[i-1]).length>1e-5]; s1.append(stitches(pts))
hw_=lambda x:float(np.interp(x,O[:,0],Rr[:,0])); rx=[*np.linspace(.170,.520,40),.56,.60,.632]; q=[(float(x),-(hw_(min(x,.51))*.955 if x<.53 else .100-(x-.53)*.20)) for x in rx]; q=q+[(x,-y) for x,y in q[::-1]]; V=[(x,y,z) for z in(.1790,.1890) for x,y in q]; m_=len(q); s1.append(fixn(obj("base1",V,[tuple(range(m_))[::-1],tuple(range(m_,2*m_))]+[(i,(i+1)%m_,m_+(i+1)%m_,m_+i) for i in range(m_)],SBASE,sharp=40)))
bpy.data.objects.remove(sc_); S1=join("seat_stock",s1); print("INFO single seat",sum(len(p.vertices)-2 for p in S1.data.polygons))
