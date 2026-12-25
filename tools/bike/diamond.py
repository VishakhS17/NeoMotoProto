# ---------- the bench seat with a quilted rider half: diamonds between the seams, three pleats at the step, plain passenger half
THD=mat("quilt_thread",(74,74,76),0,.7); nQ,nW=38,5; LX,LW=.0350,.0300; X0,X1=.1500,.4895; PLT_=.0135
def sectQ(x):      # like sect(), with fewer points on the plain side and evenly spaced ones across the crown
    w,b,s,t=float(HW(x)),float(BOT(x)),float(SEAM(x)),float(TOP(x)); s=min(s,t-.0004); b=min(b,s-.0005); q=min(1,w/.09); ws=w-.0125*q; P=[(w-.010*q,b-.004*q),(w-.0025*q,b-.0025*q)]
    for u in np.linspace(0,1,nW): P.append((w+(ws-w)*u**2.4+.0022*math.sin(pi*u)*q,b+(s-b)*u))
    yy=ws*np.cos(np.linspace(0,pi/2,400))**.92; yy[-1]=0; zz=s+(t-s)*(1-(yy/max(ws,1e-6))**2.5); l=np.r_[0,np.cumsum(np.hypot(np.diff(yy),np.diff(zz)))]; e=np.linspace(0,l[-1],nQ+1)[1:]
    return P+list(zip(np.interp(e,l,yy),np.interp(e,l,zz)))
f01=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
xq=np.r_[np.linspace(.140,X1,122),np.linspace(X1,X1+3*PLT_,28)[1:],np.linspace(X1+3*PLT_,.70,20)[1:],.70+(.8033-.70)*np.sin(np.linspace(0,pi/2,24))[1:]]; G=[]; g_=[]
for x in xq:
    P=np.array(sectQ(x)); full=np.r_[P*[-1,1],P[-2::-1]]; l=np.r_[0,np.cumsum(np.hypot(*np.diff(full,axis=0).T))]; G.append(np.c_[np.full(len(full),x),full]); g_.append(l-l[len(P)-1])
G=np.array(G); g_=np.array(g_); m_,n_=g_.shape; i0=2+nW-1; NM=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); NM/=np.maximum(np.linalg.norm(NM,axis=2),1e-9)[...,None]; NM*=np.sign(((G-np.array([0,0,.21]))*[0,1,1]*NM).sum(2))[...,None]
Gm=np.abs(g_[:,i0]); X_=xq[:,None]*np.ones(n_); a_=(X_-X0)/LX+g_/LW; b_=(X_-X0)/LX-g_/LW
edge=f01(.001,.010,Gm[:,None]-np.abs(g_)); puff=(np.abs(np.sin(pi*a_/1))*np.abs(np.sin(pi*b_/1)))**.55
H=.0036*(puff-.35)*edge*f01(X0-.006,X0+.004,X_)*(X_<=X1)+.0034*(np.abs(np.sin(pi*(X_-X1)/PLT_))**.55-.3)*edge*((X_>X1)&(X_<X1+3*PLT_)); S_=G+NM*H[...,None]
F=[(i*n_+j,(i+1)*n_+j,(i+1)*n_+j+1,i*n_+j+1) for i in range(m_-1) for j in range(n_-1)]+[tuple(range(n_)),tuple(range((m_-1)*n_,m_*n_))[::-1]]+[(i*n_,i*n_+n_-1,(i+1)*n_+n_-1,(i+1)*n_) for i in range(m_-1)]
sq=obj("quilt",S_.reshape(-1,3),F,LTH,sharp=70); U=sq.data.uv_layers.new(name="UVMap")
for l in sq.data.loops: i,j=divmod(l.vertex_index,n_); U.data[l.index].uv=(float(xq[i])/.085,float(g_[i,j])/.085)
bnD.append(fixn(sq))
def sp(x,g):      # a point on the quilted crown, a hair above the leather
    f=np.interp(x,xq,range(m_)); i=min(int(f),m_-2); t=f-i; q=lambda k:np.array([np.interp(g,g_[k],S_[k,:,c]+NM[k,:,c]*.0004) for c in range(3)]); return Vector(q(i)*(1-t)+q(i+1)*t)
gmax=lambda x:float(np.interp(x,xq,Gm))-.0055
def thread(P,**k):
    if len(P)>6: o=stitches(P,**k); o.data.materials.clear(); o.data.materials.append(THD); bnD.append(o)
for sg in(1,-1):
    for k in range(-9,20):
        P=[]
        for x in np.linspace(X0,X1,150):
            g=sg*(k-(x-X0)/LX)*LW
            if abs(g)<gmax(x): P.append(sp(x,g))
        thread(P,pitch=.0056,ln=.0038)
for k in range(4): x=X1+k*PLT_; thread([sp(x,g) for g in np.linspace(-gmax(x),gmax(x),60)],pitch=.0056,ln=.0038)
SD=join("seat_diamond",bnD); print("INFO quilt",len(SD.data.polygons))
