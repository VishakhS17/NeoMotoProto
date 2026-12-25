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
    fk.append(tube("stan",[fp(.374,s),fp(.05,s)],.0195,CHROME,40)); pass
    fk.append(tube("leg",[fp(z,s) for z in(.082,.080,.058,.054,.030,.024,-.175,-.200,-.238,-.258,-.262)],[.0225,.0270,.0275,.0262,.0258,.0238,.0232,.0222,.0220,.0205,.0170],CASTB,40))
    fk.append(tube("lug",[V3(-.6833,s*.072,-.2384),V3(-.6833,s*.074,-.2384),V3(-.6833,s*.116,-.2384),V3(-.6833,s*.118,-.2384)],[.0190,.0210,.0210,.0190],CASTB,32)); fk.append(rod(V3(-.6833,s*.116,-.2384),V3(-.6833,s*.1245,-.2384),.0120,BOLT,6)); fk.append(rod(V3(-.6833,s*.116,-.2384),V3(-.6833,s*.120,-.2384),.0150,STEEL,24))
    for z0,z1,m in((.212,.170,CASTB),): fk.append(tube("clamp",[fp(z0,s),fp(z0-.0015,s),fp(z1+.0015,s),fp(z1,s)],[.0290,.0308,.0308,.0290],m,36))
    fk.append(tube("clipon",[fp(.3610,s),fp(.3600,s),fp(.3330,s),fp(.3320,s)],[.0250,.0265,.0265,.0250],CAST,36))
    # headlight bracket and front indicator
    fk.append(tube("ear",[fp(.308,s),fp(.3065,s),fp(.2465,s),fp(.245,s)],[.0225,.0240,.0240,.0225],CAST,36))
    fk.append(mv(plate("arm",[[(-.432,.302),(-.545,.3065),(-.553,.301),(-.553,.290),(-.546,.284),(-.512,.276),(-.482,.258),(-.470,.247),(-.452,.247),(-.436,.285)]],.013,CAST,.002),s*.1130))
    fk.append(rod(V3(-.543,s*.102,.2985),V3(-.543,s*.1235,.2985),.0085,BOLT,6)); fk.append(rod(V3(-.525,s*.117,.288),V3(-.525,s*.160,.288),.0088,BLK,20)); fk.append(tube("coll",[V3(-.523,s*.158,.288),V3(-.523,s*.172,.288)],[.0105,.0135],CHROME,24))
    fk.append(rb((-.5145,s*.2010,.288),(.034,.064,.0350),.0115,CHROME)); fk.append(rb((-.5360,s*.2010,.288),(.0220,.0645,.0355),.0100,AMB,uv=.026))
    for dx in(-.033,.033): fk.append(rb(fp(.062,s,dx)+V3(0,-s*.006,0),(.044,.022,.015),.004,CAST,Rf))
    for z in(.200,.184): fk.append(rod(fp(z,s,-.036)+V3(0,-s*.004,0),fp(z,s,-.036)+V3(0,s*.012,0),.0052,BOLT,6))
# yokes, steering head, stem nut
for z,m in((.191,CASTB),):
    cx_=fx(z)+.034; fk.append(rb((cx_,0,z+.004),(.026,.150,.052),.006,m,basis(-fd)))
    fk.append(rb((fx(z)+.012,0,z-.002),(.024,.165,.030),.006,m,Rf))
st0=V3(fx(.375)+.055,0,.375); fk.append(tube("stem",[st0+fd*q for q in(.028,.029,.178,.180)],[.026,.030,.030,.026],CASTB,36))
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
hb=[]
for s in(1,-1):
    # clip-on: cast riser off the fork clamp, split clamp on top, straight bar through it
    C=V3(-.388,s*.148,.444); b=V3(-.2835,s*.3680,.3620); d=(b-C).normalized(); on=lambda k:C+d*k; L0=(b-C).length; a=on(L0-.128); L=.128
    up_=(V3(0,0,1)-d*d.z).normalized(); bk=d.cross(up_); bk=bk if bk.x>0 else -bk
    rs=spl([fp(.3465,s)+V3(0,s*.012,0),(-.4245,s*.1260,.3490),(-.4170,s*.1385,.3700),(-.4040,s*.1440,.4050),C-up_*.010],8); n=len(rs)
    hb.append(tube("riser",rs,[.0165-.0045*math.sin(pi*min(1,i/(n-1)*1.05))**2 for i in range(n)],CAST,32)); hb.append(rod(fp(.3465,s,.022)+V3(0,s*.006,0),fp(.3465,s,.034)+V3(0,s*.006,0),.0050,BOLT,6))
    hb.append(tube("bar",[on(-.016),on(L0)],.0110,STEEL,28)); hb.append(turned([(0,-.0205),(.0135,-.0205),(.0160,-.0195),(.0182,-.0165),(.0186,-.0150),(.0186,.0150),(.0176,.0172),(.0110,.0172)],C,d,CAST,64))
    hb.append(rb(C+bk*.0165,(.032,.014,.020),.004,CAST,Matrix((d,bk,up_)).transposed()))
    for k in(-.0085,.0085): hb.append(rod(C+bk*.0175+d*k+up_*.0085,C+bk*.0175+d*k+up_*.0125,.0042,BOLT,6))
    pr=[(0,.0150),(.0015,.0205),(.0055,.0205),(.0075,.0176),(.0110,.0168)]
    for i in range(24): t=.013+i*.0036; pr+=[(t,.0168),(t+.0024,.0168),(t+.0027,.0164),(t+.0033,.0164)]
    pr+=[(.1010,.0168),(.1060,.0172),(.1075,.0188),(.1105,.0188),(.1120,.0172),(.1165,.0172),(.1180,.0190),(.1250,.0190),(.1280,.0165)]
    hb.append(tube("grip",[a+d*t for t,_ in pr],[r for _,r in pr],RUB,40)); hb.append(tube("end",[b,b+d*.002,b+d*.010,b+d*.012],[.0150,.0165,.0165,.0140],STEEL,40))
    q=on(L0-.128-.029); Q=basis(d); hb.append(rb(q+V3(.004,0,.002),(.052,.050,.044),.011,CASTB,Q)); hb.append(rb(q+V3(.024,s*.002,.012),(.026,.018,.018),.005,CASTB,Q)); hb.append(rb(q+V3(.030,-s*.004,.016),(.014,.010,.012),.003,REDB if s>0 else RUB,Q))
    pv=V3(-.4230,s*.192,.4130); k_=on(.047); hb.append(tube('perch',[k_-d*.009,k_-d*.008,k_+d*.008,k_+d*.009],[.0150,.0165,.0165,.0150],CAST,32)); hb.append(tube('arm',[k_,k_.lerp(pv,.6),pv],[.0115,.0100,.0092],CAST,20)); hb.append(rod(pv-up_*.0095,pv+up_*.0105,.0085,CAST,24)); hb.append(rod(pv+up_*.0105,pv+up_*.0125,.0045,BOLT,6))    # lever perch and lever
    lv=spl([pv,(-.4360,s*.225,.4060),(-.4330,s*.290,.3830),(-.4170,s*.345,.3520),(-.4040,s*.3780,.3370)],8); n=len(lv); hb.append(tube("lever",lv,[.0072-.0022*i/n for i in range(n)],CAST,16)); hb.append(turned([(0,-.0085),(.0050,-.0070),(.0082,-.0025),(.0082,.0025),(.0050,.0070),(0,.0085)],lv[-1],(0,s,-.4),CAST,24))
    hd_=V3(-.2760,s*.3560,.5210); nm=Vector((.90,-s*.42,.04)).normalized()
    stm=spl([on(.047)+V3(-.004,0,.012),(-.3620,s*.1990,.4680),(-.3530,s*.2200,.4950),(-.3360,s*.2700,.5070),(-.3110,s*.3150,.5180),hd_-nm*.026],8); hb.append(tube("stem",stm,.0062,CASTB,16)); hb.append(tube("boot",[stm[0],stm[3],stm[7]],[.0120,.0110,.0080],RUB,20))
    hb.append(turned([(0,-.032),(.012,-.0305),(.025,-.0255),(.038,-.0170),(.047,-.0075),(.0515,0),(.0520,.0030),(.0505,.0042),(.0490,.0032)],hd_,nm,CASTB,72)); hb.append(turned([(.0492,.0030),(0,.0030)],hd_,nm,MIR,64))
    # cables
    hb.append(cable([pv+V3(0,s*.002,-.002),pv+V3(-.010,-s*.014,-.003),(-.452,s*.150,.396),(-.470,s*.110,.352),(-.462,s*.070,.300),(-.420,s*.050,.240),(-.385,s*.045,.19)])); hb.append(cable([q+V3(-.006,0,-.010),(-.440,s*.140,.375),(-.455,s*.075,.335),(-.405,s*.040,.290),(-.37,s*.035,.25)],.0045))
rc=V3(-.4350,.1700,.4190); hb+=[tube("res",[rc,rc+V3(0,0,.002),rc+V3(0,0,.040),rc+V3(0,0,.0405),rc+V3(0,0,.050),rc+V3(0,0,.052)],[.0220,.0240,.0250,.0268,.0268,.0245],CASTB,48),rod(rc+V3(.004,.004,-.002),V3(-.3770,.1890,.4290),.0105,CASTB,20)]
hb.append(rod(rc+V3(-.0238,.004,.022),rc+V3(-.0258,.004,.022),.0085,CAL,32))
for a in(0,1): hb.append(rod(rc+V3((-1)**a*.017,0,.051),rc+V3((-1)**a*.017,0,.0532),.0032,BOLT,12))
hb.append(cable([rc+V3(-.012,-.02,.004),(-.462,.120,.400),(-.478,.090,.35),(-.468,.055,.26),(-.455,.02,.215),(-.445,-.05,.200)]))
join("controls",hb)
for s in(1,-1): C=V3(-.388,s*.148,.444); d=(V3(-.2835,s*.3680,.3620)-C).normalized(); face_disc("clamp_badge","yoke_badge.png",C-d*.0208,-d,(0,0,1),.0118)
