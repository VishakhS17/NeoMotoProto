# ---------- front end, modelled to the factory side and front photographs
import bmesh
rng_=np.random.default_rng(1)
RED=texmat("lens_red","lens_r.png",.10,0,"lens_n.png",.6,coat=1); AMB=texmat("lens_amber","lens_a.png",.10,0,"lens_n.png",.6,coat=1); CASTB=mat("cast_black",(24,24,26),0,.38); RUB=mat("rubber",(24,24,25),0,.68); MIR=mat("mirror",(225,228,232),1,.02); CAST=mat("cast_silver",(188,188,190),1,.33); REDB=mat("switch_red",(190,16,16),0,.35); CAL=mat("caliper_gold",(201,170,98),.80,.34); CALT=mat("caliper_text",(236,235,230),0,.45)
V3=lambda *a:Vector(a)
def rb(c,sz,r,m,R=None,seg=4,uv=None):     # rounded box
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=sz,verts=bm.verts); r=min(r,min(sz)*.499)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES'); me=bpy.data.meshes.new("rb"); bm.to_mesh(me); bm.free()
    M=Matrix.Translation(c)@(R.to_4x4() if R else Matrix.Identity(4)); 
    if uv: planar(me,uv)
    me.transform(M); me.materials.append(m); o=bpy.data.objects.new("rb",me); col.objects.link(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(50)); return o
def planar(me,k,ax=(1,2)):
    U=me.uv_layers.new(name="UVMap")
    for l in me.loops: v=me.vertices[l.vertex_index].co; U.data[l.index].uv=(v[ax[0]]/k,v[ax[1]]/k)
def basis(n,up=(0,0,1)):      # columns: x->n
    n=Vector(n).normalized(); y=Vector(up).cross(n).normalized(); z=n.cross(y); return Matrix((n,y,z)).transposed()
def turned(prof,c,n,m,seg=72): o=lathe("t",prof,m,seg,'x'); o.data.transform(Matrix.Translation(c)@basis(n).to_4x4()); return o
def pod(c,fx,s):      # indicator: chrome bullet with a domed amber lens; fx is the way it shines
    def lf(st,m,uv=None):
        V=[];F=[];n=44
        for dx,ky,kz,dy in st:
            for i in range(n): a=2*pi*(i+.5)/n; x,y=math.cos(a),math.sin(a); V.append((c[0]+fx*dx,c[1]+s*dy+.0322*ky*math.copysign(abs(x)**(2/3.6),x),c[2]+.0174*kz*math.copysign(abs(y)**(2/3.0),y)))
        for i in range(len(st)-1): F+=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for j in range(n)]
        F+=[tuple(range(n))[::-1],tuple(range((len(st)-1)*n,len(st)*n))]; o=fixn(obj("pod",V,F,m,sharp=48)); uv and planar(o.data,uv); return o
    return [lf([(-.0240,.30,.34,-.012),(-.0225,.48,.56,-.010),(-.0180,.70,.78,-.006),(-.0110,.88,.92,-.002),(-.0030,.98,1.0,0),(.0060,1,1,0),(.0066,.985,.97,0)],CHROME),lf([(.0062,.96,.94,0),(.0068,.985,.975,0),(.0160,.97,.955,0),(.0215,.925,.90,0),(.0245,.85,.78,0),(.0256,.72,.58,0)],AMB,.026)]
def spl(P,n=10):
    P=[Vector(p) for p in P]; Q=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for i in range(1,len(Q)-2):
        a,b,c_,d=Q[i-1:i+3]
        for k in range(n): t=k/n; out.append(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    return out+[P[-1]]
def cr(P,n=8):
    P=[np.array(p,float) for p in P]; k=len(P); out=[]
    for i in range(k):
        a,b,c_,d=P[i-1],P[i],P[(i+1)%k],P[(i+2)%k]
        for j in range(n): t=j/n; out.append(.5*(2*b+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    return np.array(out)
def cable(P,r=.0036,m=RUB): return tube("cb",spl(P),r,m,10)
def rod(a,b,r,m,seg=24): return tube("rod",[a,b],r,m,seg)
fx=lambda z:-.428-.455*(.34-z); fd=Vector((-.455,0,-1)).normalized(); FY=.095
fp=lambda z,s,dx=0:Vector((fx(z)+dx,s*FY,z)); fk=[]
Rf=basis(-fd)     # x axis runs up the fork
for s in(1,-1):
    fk.append(tube("stan",[fp(.382,s),fp(.05,s)],.0195,CHROME,40)); pass
    fk.append(tube("leg",[fp(z,s) for z in(.084,.0835,.080,.064,.0625,.060,.0585,.030,.020,.010,-.100,-.195,-.205,-.212)],[.0225,.0258,.0272,.0274,.0264,.0264,.0272,.0270,.0250,.0236,.0230,.0230,.0226,.0205],CASTB,40))
    fk.append(tube("seal",[fp(z,s) for z in(.0835,.0880,.0890)],[.0238,.0236,.0205],RUB,32))
    # axle clamp at the foot of the leg, split and pinched by two bolts
    ax=V3(-.6865,s*.0935,-.2400); fk.append(rb(ax,(.0660,.0400,.0400),.0070,CASTB,Rf,5)); fk.append(rb(ax+fd*.0250+V3(0,s*.0004,0),(.0170,.0404,.0016),.0004,BLK,Rf))
    for q in(-.008,.008): fk.append(rod(ax+fd*.0250+V3(-.0195,s*q,.0),ax+fd*.0250+V3(-.0235,s*q,.0018),.0040,BOLT,6))
    fk.append(tube("lug",[V3(-.6833,s*.072,-.2384),V3(-.6833,s*.074,-.2384),V3(-.6833,s*.114,-.2384),V3(-.6833,s*.1165,-.2384)],[.0170,.0188,.0188,.0172],CASTB,32)); fk.append(turned([(.0160,.0),(.0160,.0022),(.0150,.0032),(.0122,.0034)],V3(-.6833,s*.1160,-.2384),(0,s,0),CASTB,32)); fk.append(turned([(.0120,.0),(.0120,.0052),(.0108,.0064),(.0040,.0066),(.0034,.0052),(0,.0052)],V3(-.6833,s*.1160,-.2384),(0,s,0),STEEL,32))
    for z0,z1,m in((.212,.170,CASTB),): fk.append(tube("clamp",[fp(z0,s),fp(z0-.0015,s),fp(z1+.0015,s),fp(z1,s)],[.0290,.0308,.0308,.0290],m,36))
    # headlight bracket and front indicator
    fk.append(tube("ear",[fp(.308,s),fp(.3065,s),fp(.2465,s),fp(.245,s)],[.0225,.0240,.0240,.0225],CAST,36))
    # the arm runs inwards from the fork to a bolt on the side of the lamp bowl
    ar=plate("arm",[[(-.432,.306),(-.545,.3110),(-.5555,.3088),(-.5600,.3015),(-.5555,.2942),(-.545,.2910),(-.520,.2830),(-.500,.2710),(-.479,.2520),(-.468,.247),(-.452,.247),(-.436,.285)]],.013,CAST,.002)
    for v in ar.data.vertices: t_=(-.432-v.co.x)/.1185; v.co.y=v.co.y*(1-.3*t_)-s*.011*t_
    fk.append(mv(ar,s*.1130))
    fk.append(rod(V3(-.5505,s*.104,.3015),V3(-.5505,s*.1080,.3015),.0088,STEEL,28)); fk.append(rod(V3(-.5505,s*.107,.3015),V3(-.5505,s*.1125,.3015),.0062,BOLT,6)); fk.append(rod(V3(-.525,s*.103,.288),V3(-.525,s*.160,.288),.0088,BLK,20)); fk.append(tube("coll",[V3(-.523,s*.158,.288),V3(-.523,s*.172,.288)],[.0105,.0135],CHROME,24))
    fk+=pod((-.5200,s*.2010,.288),-1,s)
    for dx in(-.033,.033): fk.append(rb(fp(.062,s,dx)+V3(0,-s*.006,0),(.044,.022,.015),.004,CAST,Rf)); fk.append(rod(fp(.066,s,dx)+V3(0,s*.0045,0),fp(.066,s,dx)+V3(0,s*.0090,0),.0052,BOLT,6)); fk.append(rod(fp(.050,s,dx*1.02)+V3(0,s*.0045,0),fp(.050,s,dx*1.02)+V3(0,s*.0072,0),.0036,BOLT,6))
    for z in(.200,.184): fk.append(rod(fp(z,s,-.036)+V3(0,-s*.004,0),fp(z,s,-.036)+V3(0,s*.012,0),.0052,BOLT,6))
# yokes, steering head, stem nut
for z,m in((.191,CASTB),):
    cx_=fx(z)+.034; fk.append(rb((cx_,0,z+.004),(.026,.150,.052),.006,m,basis(-fd)))
    fk.append(rb((fx(z)+.012,0,z-.002),(.024,.165,.030),.006,m,Rf))
st0=V3(fx(.375)+.055,0,.375); fk.append(tube("stem",[st0+fd*q for q in(.028,.029,.178,.180)],[.026,.030,.030,.026],CASTB,36))
# frame neck behind the stem, with the ID plate, and the wiring that runs from the lamp to it
nk=lambda q,b:(st0.x+fd.x*q+b,st0.z+fd.z*q)
for s in(1,-1):
    fk.append(mv(plate("neck",[[nk(.030,-.004),nk(.178,-.004),nk(.185,.060),nk(.120,.085),nk(.045,.062)]],.004,CASTB,.0015),s*.0290))
    pl=[nk(.062,.004),nk(.138,.004),nk(.138,.034),nk(.062,.034)]; fk.append(mv(plate("idplate",[pl],.0012,BLK,.0004),s*.0317))
    if s>0:
        for k in range(5): fk.append(mv(plate("idline",[[nk(.070+k*.013,.009),nk(.072+k*.013,.009),nk(.072+k*.013,.029-.006*(k%2)),nk(.070+k*.013,.029-.006*(k%2))]],.0005,STEEL,0),s*.0325))
for y0,y1,z0,z1,dz,r_ in((-.018,-.034,.318,.345,.012,.0048),(-.008,-.036,.309,.322,-.010,.0055),(.004,.035,.312,.338,.010,.0050),(.014,.036,.300,.300,-.014,.0055),(.020,.034,.291,.268,-.018,.0045),(-.016,-.035,.290,.262,-.016,.0045)):
    fk.append(cable([(-.482,y0,z0),(-.462,y0*1.3,z0+dz),(-.436,y1*.8,(z0+z1)/2+dz),(fx(z1)+.030,y1*.55,z1),(fx(z1)+.050,y1*.3,z1-.004)],r_))
fk.append(tube("loom",[V3(-.500,0,.303),V3(-.474,0,.303),V3(-.462,0,.303)],[.030,.030,.024],RUB,32))
# mudguard: a rolled steel strip
V=[];F=[];nA,nB=64,20
for i in range(nA+1):
    t=.5-.5*math.cos(pi*i/nA); a=math.radians(21.5+89*t); w=max(.026,.0635*(1-abs(2*t-1)**12)**.42)
    for k in range(2):
        for j in range(nB+1):
            u=2*j/nB-1; r_=.3385-.0250*(abs(u)*w/.0635)**2.4-(.0022 if k else 0); V.append((-.6833+r_*math.cos(a),u*(w-(.0008 if k else 0)),-.2384+r_*math.sin(a)))
W2=2*(nB+1)
for i in range(nA):
    for j in range(nB): a_=i*W2+j; b_=a_+W2; F+=[(a_,b_,b_+1,a_+1)]; a_+=nB+1; b_+=nB+1; F+=[(a_,a_+1,b_+1,b_)]
    for j in(0,nB): F.append((i*W2+j,i*W2+nB+1+j,(i+1)*W2+nB+1+j,(i+1)*W2+j))
for i in(0,nA): F+=[(i*W2+j,i*W2+j+1,i*W2+nB+2+j,i*W2+nB+1+j) for j in range(nB)]
fk.append(fixn(obj("guard",V,F,mat("guard_black",(13,13,14),0,.24),sharp=60)))
for s in(1,-1):      # rivets at the lower end of the mudguard
    a=math.radians(28); u=.80; r_=.3385-.0250*u**2.4; c=V3(-.6833+r_*math.cos(a),s*u*.0635,-.2384+r_*math.sin(a)); n=V3(math.cos(a),s*1.1,math.sin(a)).normalized(); fk.append(turned([(.0058,-.002),(.0058,.0010),(.0044,.0026),(0,.0032)],c,n,STEEL,20))
# wheel speed cable down the right leg, held by a bent wire clip
fk.append(cable([(-.474,.036,.205),(-.468,.044,.170),(-.476,.053,.135),(-.489,.064,.070),(-.498,.071,.000),(-.518,.073,-.055),(-.545,.074,-.125),(-.572,.073,-.180),(-.610,.066,-.214),(-.640,.060,-.226)],.0030))
fk.append(tube("clip",spl([(-.500,.0760,-.0475),(-.528,.0790,-.0370),(-.549,.0815,-.0290),(-.5575,.0825,-.0300),(-.5560,.0825,-.0370),(-.531,.0790,-.0465),(-.504,.0760,-.0555)],6),.0016,STEEL,10))
join("fork",fk)
# ---------- front caliper (left only)
cw=Vector((-.6833,0,-.2384)); cc_=cw+.1445*Vector((math.cos(math.radians(18.6)),0,math.sin(math.radians(18.6)))); ra=(cc_-cw).normalized(); ta=Vector((-ra.z,0,ra.x)); CP=lambda t,n,y:cc_+ta*(t*.001)+ra*(n*.001)+Vector((0,y,0))
def cshape(k,box,n=72):      # outline of a caliper half: two piston bosses joined by a block; t along, n outwards, in mm
    P=[]
    for i in range(n):
        a=2*pi*i/n; dx,dz=math.cos(a),math.sin(a); best=0
        t0,t1,n0,n1=box; best=min([q for q in((t1/dx if dx>1e-6 else 9e9),(t0/dx if dx<-1e-6 else 9e9),(n1/dz if dz>1e-6 else 9e9),(n0/dz if dz<-1e-6 else 9e9))])
        for tc,nc,rc in k:
            b=dx*tc+dz*nc; q=b*b-(tc*tc+nc*nc-rc*rc)
            if q>0: best=max(best,b+math.sqrt(q))
        p=CP(best*dx,best*dz,0); P.append((p.x,p.z))
    return P
LOB=((20,-4,20),(-20,-4,20)); BX_=(-34,34,-14,17); ca=[]
ring=lambda tc,nc,R_,n=24: [(CP(tc+R_*math.cos(q),nc+R_*math.sin(q),0).x,CP(tc+R_*math.cos(q),nc+R_*math.sin(q),0).z) for q in np.linspace(0,2*pi,n,endpoint=False)]
ca.append(mv(plate("c1",[cshape(LOB,BX_)],.0260,CAL,.0032),-.0560)); ca.append(mv(plate("c2",[cshape(LOB,BX_),ring(20,-4,12),ring(-20,-4,12)],.0120,CAL,.0020),-.0200))
for tc in(20,-20):
    ca.append(tube("boss",[CP(tc,-4,-.0680),CP(tc,-4,-.0725),CP(tc,-4,-.0738),CP(tc,-4,-.0738)],[.0182,.0182,.0170,.0001],CAL,28)); ca.append(tube("pist",[CP(tc,-4,-.0225),CP(tc,-4,-.0170)],.0118,BLK,24))
bas=Matrix((ta,ra,Vector((0,1,0)))).transposed()
def cb(t,n,y,sz,b,m): o=rb((0,0,0),sz,b,m); o.data.transform(bas.to_4x4()); o.data.transform(Matrix.Translation(CP(t,n,y))); return o
for t,w in((-26,.014),(0,.018),(26,.014)): ca.append(cb(t,14.5,-.0390,(w,.0095,.0440),.0018,CAL))      # bridge over the disc in three ribs
ca.append(cb(0,-3,-.0690,(.0400,.0200,.0070),.0022,CAL)); ca.append(cb(8,13,-.0660,(.0170,.0140,.0120),.0025,CAL))
def capsule(a,b,ra_,rb_,n=40):      # rounded arm between two points, in caliper mm
    A_,B_=np.array(a,float),np.array(b,float); d=(B_-A_)/np.linalg.norm(B_-A_); th_=math.atan2(d[1],d[0]); O=[]
    for c_,R_,s_ in((B_,rb_,-pi/2),(A_,ra_,pi/2)): O+=[(c_[0]+R_*math.cos(th_+s_+q),c_[1]+R_*math.sin(th_+s_+q)) for q in np.linspace(0,pi,14)]
    return [(CP(x,z,0).x,CP(x,z,0).z) for x,z in O]
ca.append(mv(plate("up",[capsule((26,-4),(54,-9),12,8)],.0180,CAL,.0020),-.0530))
ca.append(mv(plate("ear",[capsule((-32,2),(-47,5),9,7),ring(-47,5,2.6,14)],.0120,CAL,.0015),-.0600))
for i,ch_ in enumerate("BYBRE"):      # raised maker's name along the face
    c=bpy.data.curves.new("t",'FONT'); c.body=ch_; c.font=bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf"); c.size=.0125; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.0004; c.resolution_u=2
    ob=bpy.data.objects.new("t",c); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); me.transform(Matrix.Translation(((i-2)*.0094,0,0)))
    X_=-ta; Y_=ra; Z_=Vector((0,-1,0)); me.transform(Matrix((X_,Y_,Z_)).transposed().to_4x4()); me.transform(Matrix.Translation(CP(0,-3,-.0742))); me.materials.clear(); me.materials.append(CALT); ob=bpy.data.objects.new("t",me); col.objects.link(ob); ca.append(fixn(ob))
# black hanger, silver bolts, bleed valve, hose union and hose
for A_,B_ in(((-.612,-.128),(56,-14)),((-.606,-.168),(6,-24)),((-.602,-.188),(-10,-24))):
    b_=CP(*B_,0); d_=Vector((b_.x-A_[0],0,b_.z-A_[1])); L_=d_.length; o_=rb((0,0,0),(L_,.010,.020),.003,CASTB); o_.data.transform(Matrix.Rotation(-math.atan2(d_.z,d_.x),4,'Y')); o_.data.transform(Matrix.Translation(((b_.x+A_[0])/2,-.0520,(b_.z+A_[1])/2))); ca.append(o_)
for t,n in((55,-13),(5,-24),(-12,-23)): ca+=[tube("mb",[CP(t,n,-.0560),CP(t,n,-.0640),CP(t,n,-.0640),CP(t,n,-.0720),CP(t,n,-.0735)],[.0092,.0092,.0070,.0070,.0052],BOLT,18)]
ca+=[tube("bleed",[CP(34,10,-.0560),CP(38,22,-.0560),CP(38,22,-.0560),CP(41,31,-.0560)],[.0046,.0040,.0028,.0024],STEEL,10),tube("banjo",[CP(8,18,-.0660),CP(8,30,-.0660)],[.0062,.0062],STEEL,16),tube("eye",[CP(8,21,-.0660),CP(8,26,-.0660)],.0086,STEEL,20)]
ca+=[cable([tuple(CP(8,24,-.0660)),tuple(CP(18,25,-.0660)),tuple(CP(30,31,-.0660))],.0030,STEEL),tube("crimp",[CP(29,30.5,-.0660),CP(47,38,-.0660)],.0044,STEEL,12)]
ca.append(cable([tuple(CP(46,37.5,-.0660)),tuple(CP(62,46,-.0670)),(-.492,-.070,-.04),(-.470,-.068,.05),(-.455,-.055,.15),(-.445,-.05,.20)],.0034)); join("caliper_front",ca)
# ---------- instruments
GN=Vector((.700,0,.714)).normalized()
exec(open("cockpit.py").read())
# ---------- bars, controls, mirrors
exec(open("bars.py").read())
