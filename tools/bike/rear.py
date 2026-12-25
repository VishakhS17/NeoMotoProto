GR=mat("guard_rear",(24,24,26),0,.38)
# ---------- tail light, plate, rear indicators, undertray
tl=[]; TAILR=texmat("lens_red","tail_c.png",.10,0,"tail_n.png",.7,coat=1)
def hexa(k,h): return [(-.0745*k,-.016*h),(-.0745*k,.015*h),(-.066*k,.0195*h),(-.031*k,.0295*h),(.031*k,.0295*h),(.066*k,.0195*h),(.0745*k,.015*h),(.0745*k,-.016*h),(.066*k,-.0205*h),(.031*k,-.0295*h),(-.031*k,-.0295*h),(-.066*k,-.0205*h)]
zc=.2215
def loft(rings,m,name="loft",cap=True,sharp=32,uv=None):      # rings: (x, k, h, dz)
    V=[];F=[];n=12
    for x_,k,h,dz in rings: V+=[(x_,a,zc+dz+b) for a,b in hexa(k,h)]
    for i in range(len(rings)-1): F+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
    if cap: F+=[tuple(range(n))[::-1],tuple(range((len(rings)-1)*n,len(rings)*n))]
    o=fixn(obj(name,V,F,m,sharp=sharp)); uv and planar(o.data,uv); return o
tl.append(loft([(.9195,.985,.98,0),(.9560,.965,.95,0),(.9620,.945,.90,0),(.9655,.900,.80,0),(.9665,.84,.68,0)],TAILR,"lens")); U_=tl[-1].data.uv_layers.new(name="UVMap")
for l in tl[-1].data.loops: v=tl[-1].data.vertices[l.vertex_index].co; U_.data[l.index].uv=(v.y/.160+.5+(v.x-.9665)*.9*(1 if v.y>0 else -1),(v.z-zc)/.068+.5)
tl.append(loft([(.9030,.93,.90,0),(.9060,1.0,1.0,0),(.9190,1.025,1.04,0),(.9205,1.010,1.02,0)],CHROME,"collar"))
tl.append(loft([(.8800,.55,.62,0),(.8835,.78,.82,0),(.8900,.90,.93,0),(.9035,.975,.985,0)],CAST,"shell"))
for w0,m,dz in((.040,GLOSS,0),(.034,BLK,-.012)):   # curved arm that carries the lamp
    P=spl([(.8960,0,.2300+dz),(.8720,0,.2290+dz),(.8500,0,.2180+dz),(.8300,0,.2000+dz)],8); V=[];F=[]; k=len(P)
    for i,p in enumerate(P):
        w=w0*(1.15-.5*i/k); T=(P[min(i+1,k-1)]-P[max(i-1,0)]).normalized(); N_=Vector((T.z,0,-T.x)); N_=N_ if N_.z>0 else -N_
        for u,h in((-1,-.012),(-1,-.003),(-.8,.002),(0,.004),(.8,.002),(1,-.003),(1,-.012)): V.append(p+V3(0,u*w,0)+N_*h)
    F=[(i*7+j,i*7+(j+1)%7,(i+1)*7+(j+1)%7,(i+1)*7+j) for i in range(k-1) for j in range(7)]+[tuple(range(7)),tuple(range((k-1)*7,k*7))[::-1]]; tl.append(fixn(obj("arm",V,F,m,sharp=40)))
tray=[(.74,.176),(.80,.182),(.845,.196),(.872,.203),(.895,.198),(.910,.180),(.914,.160),(.903,.148),(.921,.130),(.918,.111),(.905,.102),(.885,.098),(.868,.101),(.820,.127),(.780,.144),(.74,.156)]
tl.append(plate("tray",[tray],.110,GR,.004)); 
for s in(1,-1):
    tl.append(tube("rail",spl([(.770,s*.1010,.177),(.815,s*.1000,.1795),(.855,s*.0900,.181),(.884,s*.0660,.182),(.892,s*.030,.182)],8),.0118,CASTB,20))
    tl.append(rod(V3(.893,s*.050,.182),V3(.893,s*.098,.182),.0088,BLK,20)); tl.append(tube("coll",[V3(.893,s*.095,.182),V3(.893,s*.108,.182)],[.0105,.0135],CHROME,24))
    tl+=pod((.8960,s*.1370,.182),1,s); tl.append(tube('grom',[V3(.8965,s*.0650,.2235),V3(.8965,s*.0735,.2235)],.0068,BLK,20)); tl.append(rod(V3(.883,s*.054,.116),V3(.883,s*.0585,.116),.0050,BOLT,12))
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
F+=[((k-1)*34+j,(k-1)*34+j+1,(k-1)*34+18+j,(k-1)*34+17+j) for j in range(16)]; tl.append(fixn(obj("fender",V,F,GR,sharp=50)))
join("tail_light",tl)
# ---------- polished engine covers laid over the soft originals
import bisect
def carve(o,ks):
    bpy.ops.object.select_all(action='DESELECT')
    for k in ks: k.select_set(True)
    bpy.context.view_layer.objects.active=ks[0]; bpy.ops.object.join() if len(ks)>1 else None; k=ks[0]
    md=o.modifiers.new("b",'BOOLEAN'); md.operation='DIFFERENCE'; md.object=k; md.solver='EXACT'; dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); m_=o.data.materials[0]; o.data=me; bpy.data.objects.remove(k)
    me.materials.clear(); me.materials.append(m_); me.polygons.foreach_set("material_index",[0]*len(me.polygons)); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(38)); w_=o.modifiers.new("w",'WEIGHTED_NORMAL'); w_.keep_sharp=True; w_.weight=80
    me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me2; print("INFO carved",o.name,len(me2.polygons))
def shoulder(out,D,p,q):      # height 0..1 by distance from the edge: a flat face with rounded shoulders, creases blurred away
    g=.001; x0,z0=out.min(0)-.012; nx,nz=[int(v/g)+2 for v in (out.max(0)-out.min(0)+.024)]; X,Z=np.meshgrid(x0+g*np.arange(nx),z0+g*np.arange(nz)); A=out; B=np.roll(out,-1,0); d=np.full(X.shape,9.); ins=np.zeros(X.shape,bool)
    for (ax_,az_),(bx_,bz_) in zip(A,B):
        ex,ez=bx_-ax_,bz_-az_; k=np.clip(((X-ax_)*ex+(Z-az_)*ez)/max(ex*ex+ez*ez,1e-14),0,1); d=np.minimum(d,np.hypot(X-ax_-k*ex,Z-az_-k*ez))
        if az_!=bz_: ins^=((az_>Z)!=(bz_>Z))&(X<ex*(Z-az_)/ez+ax_)
    d=np.where(ins,d,-d); w_=np.exp(-.5*(np.arange(-15,16)/5.5)**2); w_/=w_.sum(); b=d
    for ax in(0,1): b=np.apply_along_axis(lambda v:np.convolve(np.pad(v,15,mode='edge'),w_,'valid'),ax,b)
    k=np.clip(d/.014,0,1); k=k*k*(3-2*k); u=np.clip((d*(1-k)+b*k)/D,0,None); u=np.where(u<1,u,1); h=np.clip(1-(1-u)**p,0,1)**q; e=h
    w2=np.exp(-.5*(np.arange(-6,7)/2.2)**2); w2/=w2.sum()
    for ax in(0,1): e=np.apply_along_axis(lambda v:np.convolve(np.pad(v,6,mode='edge'),w2,'valid'),ax,e)
    h=h*(1-k)+e*k
    def f(x,z):
        u_=np.clip((np.asarray(x)-x0)/g,0,nx-1.001); v_=np.clip((np.asarray(z)-z0)/g,0,nz-1.001); i=v_.astype(int); j=u_.astype(int); a=u_-j; c_=v_-i; return h[i,j]*(1-a)*(1-c_)+h[i,j+1]*a*(1-c_)+h[i+1,j]*(1-a)*c_+h[i+1,j+1]*a*c_
    return f
def pillow(name,out,s,y0,H,p,q,m,wall=.030,flange=None,pockets=None,J=None,pr_=.0078,D=None):
    c=out.mean(0); a=np.arctan2(out[:,1]-c[1],out[:,0]-c[0]); R=np.hypot(*(out-c).T); o_=np.argsort(a); A_,R_=a[o_],R[o_]
    rho=lambda X,Z:np.hypot(X-c[0],Z-c[1])/np.interp(np.arctan2(Z-c[1],X-c[0]),A_,R_,period=2*pi)
    surf=lambda r:y0+H*np.clip(1-np.clip(r,0,1)**p,0,1)**q
    if D: hf=shoulder(out,D,p,q); surf_=lambda X,Z:y0+H*hf(X,Z)
    else: surf_=lambda X,Z:surf(rho(X,Z))
    rs=[0]+list(1-(1-np.linspace(0,1,26)[1:])**1.9); n=len(out); V=[(c[0],s*float(surf_(np.array(c[0]),np.array(c[1]))),c[1])]
    for r_ in rs[1:]: L_=c+(out-c)*r_; V+=[(X,s*(y_ if r_<1 else y0),Z) for (X,Z),y_ in zip(L_,np.atleast_1d(surf_(L_[:,0],L_[:,1])))]
    V+=[(X,s*(y0-wall),Z) for X,Z in out]; k=len(rs); F=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for j in range(k-1): F+=[(1+j*n+i,1+(j+1)*n+i,1+(j+1)*n+(i+1)%n,1+j*n+(i+1)%n) for i in range(n)]
    F.append(tuple(1+(k-1)*n+i for i in range(n))); P_=[fixn(obj(name,V,F,m,sharp=50))]; c0_=J if J else y0-.004
    if pockets:      # bolts sit in scoops cut into the edge of the cover
        carve(P_[0],[tube("k",[(x,s*(c0_+.0050),z),(x,s*.32,z)],pr_,m,20) for x,z in pockets])
        for x,z in pockets: P_+=[tube("bs",[(x,s*(c0_-.012),z),(x,s*(c0_+.0052),z),(x,s*(c0_+.0062),z)],[pr_*.97,pr_*.97,pr_*.80],CAST,20),tube("bw",[(x,s*(c0_+.006),z),(x,s*(c0_+.0072),z)],.0056,BOLT,18),rod((x,s*(c0_+.007),z),(x,s*(c0_+.0118),z),.0043,BOLT,6)]
    if flange: w,mf=flange; fo=c+(out-c)*(1+w/R[:,None]); P_.append(mv(plate("fl",[[tuple(v) for v in fo]],.0080,mf,.0014),s*(c0_-.0010)))
    B_=bpy.data.objects["body"].data; co=np.empty(len(B_.vertices)*3,np.float32); B_.vertices.foreach_get("co",co); co=co.reshape(-1,3); r_=rho(co[:,0],co[:,2]); lim=surf(r_)-.004-.02*np.clip(r_-.97,0,1); h=(r_<1.05)&(co[:,1]*s>lim)&(co[:,1]*s>.08); co[h,1]=s*lim[h]; B_.vertices.foreach_set("co",co.ravel()); B_.update(); print("INFO tucked",name,h.sum()); return P_,surf_
POL=mat("polished",(222,221,219),1,.10)
ell=cr([(.1700,-.1860),(.1625,-.1427),(.1340,-.1040),(.0950,-.0835),(.0380,-.0770),(-.0196,-.0812),(-.0870,-.0995),(-.1570,-.1290),(-.1890,-.1610),(-.1985,-.1920),(-.1920,-.2230),(-.1590,-.2510),(-.0915,-.2770),(-.0290,-.2905),(.0330,-.2945),(.0950,-.2835),(.1385,-.2577),(.1625,-.2190)],8)
PR=[(.107,-.0885),(.0356,-.0785),(-.0277,-.0835),(-.0890,-.1015),(-.1565,-.1310),(-.1885,-.1905),(-.1590,-.2480),(-.0935,-.2745),(-.0270,-.2895),(.0365,-.2930),(.1080,-.2790),(.1530,-.1290),(.1690,-.1840),(.1600,-.2280)]
P,sy=pillow("cover",ell,1,.186,.0500,2.25,.60,POL,wall=.018,flange=(.0050,BLK),pockets=PR,J=.176)
def letters(t,x0,z0,size,sd,raise_,m,bold="georgiab.ttf"):
    cu=bpy.data.curves.new("t",'FONT'); cu.body=t.title() if t.isupper() else t; cu.small_caps_scale=.74; [setattr(b_,'use_small_caps',True) for b_ in cu.body_format]; cu.font=bpy.data.fonts.load("C:/Windows/Fonts/"+bold); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=raise_; cu.bevel_depth=.0003; cu.bevel_resolution=0; cu.resolution_u=3; cu.space_character=1.05; o=bpy.data.objects.new("t",cu); col.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    for v in me.vertices: X=x0-sd*v.co.x; Z=z0+v.co.y; v.co=(X,sd*(float(sy(np.array(X),np.array(Z)))+v.co.z),Z)
    me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new("t",me); col.objects.link(o); return fixn(o)
P.append(letters("ROYAL ENFIELD",.030,-.1790,.0265,1,.0019,POL)); xs,zs=.0107,-.2660; Y=float(sy(np.array(xs),np.array(zs)))+.0012; n0_=len(P)
P+=[tube("eye",[(xs,Y-.012,zs),(xs,Y+.0004,zs),(xs,Y+.0010,zs),(xs,Y+.0010,zs),(xs,Y+.0002,zs)],[.0185,.0185,.0175,.0135,.0125],CAST,40),tube("eyeg",[(xs,Y-.01,zs),(xs,Y+.0006,zs)],.0100,BLK,28)]
for i in range(3): a_=i*pi/3; P.append(rb((xs,Y+.0010,zs),(.0150,.0014,.0050),.0004,CAL,Matrix.Rotation(a_,3,'Y')))
tl_=math.atan((float(sy(np.array(xs),np.array(zs+.008)))-float(sy(np.array(xs),np.array(zs-.008))))/.016)      # lie flush on the curved cover
for o_ in P[n0_:]: o_.data.transform(Matrix.Translation((xs,Y,zs))@Matrix.Rotation(-tl_,4,'X')@Matrix.Translation((-xs,-Y,-zs)))
Yc=float(sy(np.array(.0715),np.array(-.1120)))-.0030      # clutch release column, its cap and lever
P+=[tube("col",[(.0715,Yc-.004,-.0660),(.0715,Yc-.004,-.0680),(.0715,Yc,-.1050),(.0715,Yc+.0010,-.1210),(.0715,Yc,-.1290),(.0715,Yc-.002,-.1325)],[.0115,.0130,.0125,.0105,.0065,.0015],POL,32),tube("colc",[(.0715,Yc-.004,-.0665),(.0715,Yc-.004,-.0560),(.0715,Yc-.004,-.0545)],[.0098,.0098,.0080],BOLT,24),rod((.0715,Yc-.004,-.055),(.0715,Yc-.004,-.0470),.0056,BOLT,6)]
la=Vector((.0715,Yc-.004,-.0530)); lb_=Vector((.0320,.1560,-.0600)); P.append(tube("cla",[la,lb_],.0042,BOLT,10))
P.append(mv(plate("drain",[[tuple(p) for p in cr([(.0050,-.2900),(-.0100,-.3020),(-.0300,-.3090),(-.0480,-.3060),(-.0640,-.2960),(-.0800,-.2780),(-.0400,-.2820)],5)]],.0220,CAST,.0030),.1720)); P.append(rod((-.0320,.182,-.3000),(-.0320,.1875,-.3000),.0050,BOLT,6))
join("cover_right",P)
oa=cr([(-.160,-.130),(-.152,-.119),(-.120,-.112),(-.060,-.107),(-.012,-.101),(.012,-.086),(.032,-.068),(.052,-.064),(.069,-.076),(.070,-.100),(.058,-.138),(.043,-.185),(.034,-.235),(.028,-.272),(.014,-.288),(-.025,-.293),(-.062,-.291),(-.083,-.280),(-.103,-.243),(-.134,-.190),(-.158,-.150)])
PL=[(-.1420,-.1210),(-.0800,-.1130),(-.0120,-.1050),(-.1440,-.1640),(-.1130,-.2180),(-.0850,-.2690),(-.0330,-.2885),(.0220,-.2740),(.0370,-.2150),(.0520,-.1480),(.0655,-.0980)]
Q,sy=pillow("coverA",oa,-1,.1490,.0500,2.1,.62,POL,D=.046,wall=.030,flange=(.0042,CAST),pockets=PL,J=.1290,pr_=.0066); xr,zr=-.0470,-.1860; yy=-float(sy(np.array(xr),np.array(zr)))
Q+=[tube("ring",[(xr,yy+.004,zr),(xr,yy-.0045,zr),(xr,yy-.0055,zr),(xr,yy-.0055,zr),(xr,yy-.0040,zr)],[.0285,.0285,.0275,.0232,.0222],POL,56),tube("ring2",[(xr,yy+.002,zr),(xr,yy-.0050,zr),(xr,yy-.0060,zr),(xr,yy-.0060,zr),(xr,yy-.0030,zr),(xr,yy-.0030,zr)],[.0185,.0185,.0175,.0100,.0092,.0001],CAST,48)]
Q.append(rod((xr,yy-.002,zr),(xr,yy-.0036,zr),.0062,BLK,6)); join("cover_left",Q)
ob_=cr([(.060,-.250),(.057,-.222),(.063,-.182),(.078,-.143),(.096,-.116),(.120,-.104),(.152,-.101),(.167,-.112),(.172,-.160),(.171,-.210),(.164,-.246),(.148,-.259),(.110,-.262),(.074,-.261)])
Q,sy=pillow("coverB",ob_,-1,.1240,.0380,2.1,.62,POL,D=.040,flange=(.0036,CAST),pockets=[(.0860,-.1330),(.1580,-.1070),(.1640,-.2440),(.0700,-.2520)],J=.1120,pr_=.0068); join("cover_sprocket",Q)
