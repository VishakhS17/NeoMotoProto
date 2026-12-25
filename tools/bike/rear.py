# ---------- tail light, plate, rear indicators, undertray
tl=[]
def hexa(k,h): return [(-.0745*k,-.016*h),(-.0745*k,.015*h),(-.066*k,.0195*h),(-.031*k,.0295*h),(.031*k,.0295*h),(.066*k,.0195*h),(.0745*k,.015*h),(.0745*k,-.016*h),(.066*k,-.0205*h),(.031*k,-.0295*h),(-.031*k,-.0295*h),(-.066*k,-.0205*h)]
zc=.2215
def loft(rings,m,name="loft",cap=True,sharp=32,uv=None):      # rings: (x, k, h, dz)
    V=[];F=[];n=12
    for x_,k,h,dz in rings: V+=[(x_,a,zc+dz+b) for a,b in hexa(k,h)]
    for i in range(len(rings)-1): F+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
    if cap: F+=[tuple(range(n))[::-1],tuple(range((len(rings)-1)*n,len(rings)*n))]
    o=fixn(obj(name,V,F,m,sharp=sharp)); uv and planar(o.data,uv); return o
tl.append(loft([(.9195,.985,.98,0),(.9560,.965,.95,0),(.9620,.945,.90,0),(.9655,.900,.80,0),(.9665,.84,.68,0)],RED,"lens",uv=.030))
tl.append(loft([(.9030,.93,.90,0),(.9060,1.0,1.0,0),(.9190,1.025,1.04,0),(.9205,1.010,1.02,0)],CHROME,"collar"))
tl.append(loft([(.8860,.60,.72,0),(.8960,.80,.84,0),(.9035,.94,.92,0)],CAST,"shell"))
for w0,m,dz in((.040,CAST,0),(.034,BLK,-.012)):   # curved arm that carries the lamp
    P=spl([(.8960,0,.2300+dz),(.8720,0,.2290+dz),(.8500,0,.2180+dz),(.8300,0,.2000+dz)],8); V=[];F=[]; k=len(P)
    for i,p in enumerate(P):
        w=w0*(1.15-.5*i/k); T=(P[min(i+1,k-1)]-P[max(i-1,0)]).normalized(); N_=Vector((T.z,0,-T.x)); N_=N_ if N_.z>0 else -N_
        for u,h in((-1,-.012),(-1,-.003),(-.8,.002),(0,.004),(.8,.002),(1,-.003),(1,-.012)): V.append(p+V3(0,u*w,0)+N_*h)
    F=[(i*7+j,i*7+(j+1)%7,(i+1)*7+(j+1)%7,(i+1)*7+j) for i in range(k-1) for j in range(7)]+[tuple(range(7)),tuple(range((k-1)*7,k*7))[::-1]]; tl.append(fixn(obj("arm",V,F,m,sharp=40)))
tray=[(.74,.176),(.80,.182),(.845,.196),(.872,.203),(.895,.198),(.910,.180),(.914,.160),(.903,.148),(.921,.130),(.918,.111),(.905,.102),(.885,.098),(.868,.101),(.820,.127),(.780,.144),(.74,.156)]
tl.append(plate("tray",[tray],.110,CASTB,.004)); 
for s in(1,-1):
    tl.append(tube("rail",spl([(.770,s*.1010,.177),(.815,s*.1000,.1795),(.855,s*.0900,.181),(.884,s*.0660,.182),(.892,s*.030,.182)],8),.0118,CASTB,20))
    tl.append(rod(V3(.893,s*.050,.182),V3(.893,s*.098,.182),.0088,BLK,20)); tl.append(tube("coll",[V3(.893,s*.095,.182),V3(.893,s*.108,.182)],[.0105,.0135],CHROME,24))
    tl.append(rb((.8915,s*.1370,.182),(.0320,.064,.0340),.0115,CHROME)); tl.append(rb((.9120,s*.1370,.182),(.0215,.0645,.0345),.0100,AMB,uv=.026)); tl.append(rod(V3(.883,s*.054,.116),V3(.883,s*.0585,.116),.0050,BOLT,12))
pc=V3(.9415,0,.1310); pd=Vector((.055,0,-.080)).normalized(); Rp=basis(Vector((.080,0,.055)))      # number plate with the winged R
tl.append(rb(pc,(.0030,.194,.097),.0014,CASTB,Rp)); PL=texmat("plate","plate.png",.35,0)
q=[pc+Rp@Vector((.0017,a*.0955,b*.047)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; o=obj("pl",q,[(0,1,2,3)],PL,False); U=o.data.uv_layers.new(name="UVMap")
for l,uv_ in zip(U.data,((0,0),(1,0),(1,1),(0,1))): l.uv=uv_
if o.data.polygons[0].normal.x<0: o.data.flip_normals()
tl.append(o); tl.append(rb(V3(.908,0,.168),(.026,.060,.010),.003,CASTB,basis((1,0,.4))))
for s in(1,-1): tl.append(rod(pc+Rp@V3(.001,s*.078,.034),pc+Rp@V3(.004,s*.078,.034),.0040,BOLT,12))
V=[];F=[]; st_=[(.640,.2130,.100),(.690,.2160,.104),(.730,.2140,.103),(.780,.2080,.099),(.825,.2020,.092),(.858,.1985,.080),(.875,.1960,.060),(.880,.1930,.035)]
P=spl([(a,b,c_) for a,b,c_ in st_],6); k=len(P)
for p in P:
    for dn in(0,1):
        for j in range(17): u=j/8-1; V.append((p.x,u*(p.z-.0015*dn),p.y-.016*abs(u)**3.2-.003*dn))
for i in range(k-1):
    for j in range(16): a_=i*34+j; F+=[(a_,a_+34,a_+35,a_+1),(a_+17,a_+18,a_+52,a_+51)]
    for j in(0,16): F.append((i*34+j,i*34+17+j,i*34+51+j,i*34+34+j))
F+=[((k-1)*34+j,(k-1)*34+j+1,(k-1)*34+18+j,(k-1)*34+17+j) for j in range(16)]; tl.append(fixn(obj("fender",V,F,CASTB,sharp=50)))
join("tail_light",tl)
# ---------- polished engine covers laid over the soft originals
import bisect
def cr(P,n=8):
    P=[np.array(p,float) for p in P]; k=len(P); out=[]
    for i in range(k):
        a,b,c_,d=P[i-1],P[i],P[(i+1)%k],P[(i+2)%k]
        for j in range(n): t=j/n; out.append(.5*(2*b+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    return np.array(out)
def pillow(name,out,s,y0,H,p,q,m,wall=.030,flange=None):
    c=out.mean(0); a=np.arctan2(out[:,1]-c[1],out[:,0]-c[0]); R=np.hypot(*(out-c).T); o_=np.argsort(a); A_,R_=a[o_],R[o_]
    rho=lambda X,Z:np.hypot(X-c[0],Z-c[1])/np.interp(np.arctan2(Z-c[1],X-c[0]),A_,R_,period=2*pi)
    surf=lambda r:y0+H*np.clip(1-np.clip(r,0,1)**p,0,1)**q
    rs=[0]+list(1-(1-np.linspace(0,1,26)[1:])**1.9); n=len(out); V=[(c[0],s*surf(0),c[1])]
    for r_ in rs[1:]: V+=[(X,s*surf(r_),Z) for X,Z in c+(out-c)*r_]
    V+=[(X,s*(y0-wall),Z) for X,Z in out]; k=len(rs); F=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for j in range(k-1): F+=[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+(i+1)%n,1+j*n+(i+1)%n) for i in range(n)]
    P_=[fixn(obj(name,V,F,m,sharp=50))]
    if flange:   # gasket flange with bolts
        w,nb,mf=flange; fo=c+(out-c)*(1+w/R[:,None]); P_.append(mv(plate("fl",[[tuple(v) for v in fo]],.016,mf,.002),s*(y0-.006))); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([fo,fo[:1]]),axis=0).T))]
        for i in range(nb):
            k_=bisect.bisect(L_,L_[-1]*(i+.5)/nb)-1; X,Z=c+(out[k_%n]-c)*(1+w*.45/R[k_%n]); P_+=[tube("bs",[(X,s*(y0-.010),Z),(X,s*(y0+.004),Z),(X,s*(y0+.005),Z)],[.0066,.0066,.0055],CAST,16),rod((X,s*(y0+.004),Z),(X,s*(y0+.0075),Z),.0038,BOLT,6)]
    B_=bpy.data.objects["body"].data; co=np.empty(len(B_.vertices)*3,np.float32); B_.vertices.foreach_get("co",co); co=co.reshape(-1,3); r_=rho(co[:,0],co[:,2]); lim=surf(r_)-.004-.02*np.clip(r_-.97,0,1); h=(r_<1.05)&(co[:,1]*s>lim)&(co[:,1]*s>.08); co[h,1]=s*lim[h]; B_.vertices.foreach_set("co",co.ravel()); B_.update(); print("INFO tucked",name,h.sum()); return P_,(lambda X,Z:surf(rho(X,Z)))
POL=mat("polished",(222,221,219),1,.10)
th=np.linspace(0,2*pi,120,endpoint=False); ell=np.stack([-.012+.184*np.sign(np.cos(th))*np.abs(np.cos(th))**(2/2.15),-.1925+.004*np.cos(th)+.1035*np.sign(np.sin(th))*np.abs(np.sin(th))**(2/2.15)],1)
P,sy=pillow("cover",ell,1,.188,.0475,2.3,.62,POL,flange=(.010,12,CAST))
def letters(t,x0,z0,size,sd,raise_,m,bold="georgiab.ttf"):
    cu=bpy.data.curves.new("t",'FONT'); cu.body=t; cu.font=bpy.data.fonts.load("C:/Windows/Fonts/"+bold); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=raise_; cu.bevel_depth=.0003; cu.space_character=1.05; o=bpy.data.objects.new("t",cu); col.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v in me.vertices: X=x0-sd*v.co.x; Z=z0+v.co.y; v.co=(X,sd*(float(sy(np.array(X),np.array(Z)))+v.co.z),Z)
    me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new("t",me); col.objects.link(o); return fixn(o)
P.append(letters("ROYAL ENFIELD",.028,-.1830,.0205,1,.0014,CAST)); Y=float(sy(np.array(.008),np.array(-.2720)))+.0045
P+=[tube("eye",[(.008,Y-.012,-.272),(.008,Y+.001,-.272),(.008,Y+.0015,-.272)],[.0125,.0125,.0110],STEEL,32),rod((.008,Y,-.272),(.008,Y+.0025,-.272),.0072,CAL,24)]
P.append(rb((.0690,.2130,-.1050),(.0190,.0100,.0600),.0045,POL,Matrix.Rotation(math.radians(-14),3,'X')))
join("cover_right",P)
oa=cr([(-.186,-.160),(-.172,-.139),(-.145,-.124),(-.090,-.119),(-.045,-.112),(-.020,-.095),(-.002,-.080),(.018,-.076),(.032,-.088),(.032,-.112),(.020,-.150),(.010,-.200),(.005,-.262),(-.004,-.288),(-.025,-.294),(-.070,-.294),(-.094,-.286),(-.120,-.252),(-.158,-.205)])
Q,sy=pillow("coverA",oa,-1,.176,.034,4.2,.55,POL,flange=(.006,9,CAST)); yy=-float(sy(np.array(-.052),np.array(-.1950)))
for r_,h in((.0270,.0012),(.0215,.0022)): Q.append(tube("ring",[(-.052,yy+.004,-.195),(-.052,yy-h,-.195),(-.052,yy-h-.0006,-.195)],[r_,r_,r_-.0008],POL if r_>.025 else CAST,48))
Q.append(rod((-.052,yy,-.195),(-.052,yy-.0045,-.195),.0085,BOLT,6)); join("cover_left",Q)
ob_=cr([(.043,-.262),(.040,-.225),(.047,-.180),(.060,-.143),(.080,-.121),(.112,-.114),(.140,-.119),(.156,-.140),(.164,-.180),(.162,-.222),(.150,-.254),(.115,-.267),(.070,-.276)])
Q,sy=pillow("coverB",ob_,-1,.136,.022,5,.6,POL,flange=(.004,4,CAST)); join("cover_sprocket",Q)
