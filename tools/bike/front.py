# ---------- front end, modelled to the factory side and front photographs
import bmesh
rng_=np.random.default_rng(1)
RED=texmat("lens_red","lens_r.png",.10,0,"lens_n.png",.6,coat=1); AMB=texmat("lens_amber","lens_a.png",.10,0,"lens_n.png",.6,coat=1); CASTB=mat("cast_black",(24,24,26),0,.38); RUB=mat("rubber",(24,24,25),0,.68); MIR=mat("mirror",(225,228,232),1,.02); CAST=mat("cast_silver",(188,188,190),1,.33); REDB=mat("switch_red",(190,16,16),0,.35); CAL=mat("caliper_gold",(186,150,84),.85,.32)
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
    fk.append(tube("leg",[fp(z,s) for z in(.082,.080,.058,.054,.030,.024,-.175,-.200,-.238,-.258,-.262)],[.0225,.0270,.0275,.0262,.0258,.0238,.0232,.0222,.0220,.0205,.0170],CASTB,40))
    fk.append(tube("lug",[V3(-.6833,s*.072,-.2384),V3(-.6833,s*.074,-.2384),V3(-.6833,s*.116,-.2384),V3(-.6833,s*.118,-.2384)],[.0190,.0210,.0210,.0190],CASTB,32)); fk.append(rod(V3(-.6833,s*.116,-.2384),V3(-.6833,s*.1245,-.2384),.0120,BOLT,6)); fk.append(rod(V3(-.6833,s*.116,-.2384),V3(-.6833,s*.120,-.2384),.0150,STEEL,24))
    for z0,z1,m in((.212,.170,CASTB),): fk.append(tube("clamp",[fp(z0,s),fp(z0-.0015,s),fp(z1+.0015,s),fp(z1,s)],[.0290,.0308,.0308,.0290],m,36))
    # headlight bracket and front indicator
    fk.append(tube("ear",[fp(.308,s),fp(.3065,s),fp(.2465,s),fp(.245,s)],[.0225,.0240,.0240,.0225],CAST,36))
    # the arm runs inwards from the fork to a bolt on the side of the lamp bowl
    ar=plate("arm",[[(-.432,.306),(-.545,.3110),(-.5555,.3088),(-.5600,.3015),(-.5555,.2942),(-.545,.2910),(-.520,.2830),(-.500,.2710),(-.479,.2520),(-.468,.247),(-.452,.247),(-.436,.285)]],.013,CAST,.002)
    for v in ar.data.vertices: t_=(-.432-v.co.x)/.1185; v.co.y=v.co.y*(1-.3*t_)-s*.011*t_
    fk.append(mv(ar,s*.1130))
    fk.append(rod(V3(-.5505,s*.104,.3015),V3(-.5505,s*.1080,.3015),.0088,STEEL,28)); fk.append(rod(V3(-.5505,s*.107,.3015),V3(-.5505,s*.1125,.3015),.0062,BOLT,6)); fk.append(rod(V3(-.525,s*.103,.288),V3(-.525,s*.160,.288),.0088,BLK,20)); fk.append(tube("coll",[V3(-.523,s*.158,.288),V3(-.523,s*.172,.288)],[.0105,.0135],CHROME,24))
    fk.append(rb((-.5145,s*.2010,.288),(.034,.064,.0350),.0115,CHROME)); fk.append(rb((-.5360,s*.2010,.288),(.0220,.0645,.0355),.0100,AMB,uv=.026))
    for dx in(-.033,.033): fk.append(rb(fp(.062,s,dx)+V3(0,-s*.006,0),(.044,.022,.015),.004,CAST,Rf))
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
    t=.5-.5*math.cos(pi*i/nA); a=math.radians(24+90*t); w=max(.026,.0635*(1-abs(2*t-1)**12)**.42)
    for k in range(2):
        for j in range(nB+1):
            u=2*j/nB-1; r_=.3385-.0250*(abs(u)*w/.0635)**2.4-(.0022 if k else 0); V.append((-.6833+r_*math.cos(a),u*(w-(.0008 if k else 0)),-.2384+r_*math.sin(a)))
W2=2*(nB+1)
for i in range(nA):
    for j in range(nB): a_=i*W2+j; b_=a_+W2; F+=[(a_,b_,b_+1,a_+1)]; a_+=nB+1; b_+=nB+1; F+=[(a_,a_+1,b_+1,b_)]
    for j in(0,nB): F.append((i*W2+j,i*W2+nB+1+j,(i+1)*W2+nB+1+j,(i+1)*W2+j))
for i in(0,nA): F+=[(i*W2+j,i*W2+j+1,i*W2+nB+2+j,i*W2+nB+1+j) for j in range(nB)]
fk.append(fixn(obj("guard",V,F,mat("guard_black",(13,13,14),0,.24),sharp=60)))
join("fork",fk)
# ---------- front caliper (left only)
cp=[(-.505,-.128),(-.530,-.121),(-.553,-.134),(-.565,-.160),(-.560,-.190),(-.543,-.214),(-.522,-.222),(-.505,-.212),(-.497,-.188),(-.498,-.152)]
ca=[mv(plate("c1",[cp],.0230,CAL,.0035),-.0535),mv(plate("c2",[cp],.0130,CAL,.002),-.0215),mv(plate("c3",[[(-.499,-.150),(-.514,-.146),(-.514,-.196),(-.499,-.190)]],.040,CAL,.002),-.040)]
for X,Z in((-.536,-.150),(-.533,-.190)): ca+=[tube("pis",[V3(X,-.064,Z),V3(X,-.0665,Z),V3(X,-.0675,Z)],[.0135,.0135,.0120],CAL,28),rod(V3(X,-.066,Z),V3(X,-.0685,Z),.0070,BLK,24)]
for X,Z in((-.512,-.136),(-.512,-.206)): ca.append(rod(V3(X,-.064,Z),V3(X,-.069,Z),.0046,BOLT,6))
ca.append(mv(plate("br",[[(-.545,-.112),(-.575,-.082),(-.604,-.070),(-.625,-.105),(-.625,-.150),(-.592,-.205),(-.560,-.210),(-.572,-.165)],circ(.009,18,-.590,-.112),circ(.008,18,-.590,-.152)],.008,CASTB,.001),-.0680)); ca+=[rod(V3(-.566,-.062,z),V3(-.566,-.077,z),.0060,BOLT,6) for z in(-.128,-.192)]
ca.append(cable([(-.512,-.060,-.128),(-.500,-.066,-.085),(-.488,-.070,-.02),(-.470,-.068,.06),(-.455,-.055,.15),(-.445,-.05,.20)],.0036)); join("caliper_front",ca)
# ---------- instruments
GN=Vector((.700,0,.714)).normalized()
exec(open("cockpit.py").read())
# ---------- bars, controls, mirrors
exec(open("bars.py").read())
