# ---------- clocks: chrome bezels, black cups on one shaped plate
gc=[]; UPg=Vector((-.714,0,.700)).normalized(); GM=V3(-.4970,0,.4640); NDL=mat("needle",(214,30,26),0,.4); HUBS=mat("needle_hub",(196,197,198),.8,.34); YOK=mat("yoke_black",(15,15,16),0,.27)
def slab_n(o2,t,b,m,c,R):       # outline (forward/up, y), extruded along the first axis of R
    o=plate("p",[[tuple(p) for p in o2]],t,m,b); o.data.transform(Matrix(((0,-1,0,0),(0,0,1,0),(1,0,0,0),(0,0,0,1)))); o.data.transform(Matrix.Translation(c)@R.to_4x4()); return fixn(o)
def face_disc(name,tex,c,n,up,r,rough=.45,coat=.2):
    m=texmat(name,tex,rough,0,coat=coat); n=Vector(n).normalized(); up=(Vector(up)-n*Vector(up).dot(n)).normalized(); rt=up.cross(n)
    o=obj(name,[c]+[c+(rt*math.cos(2*pi*i/64)+up*math.sin(2*pi*i/64))*r for i in range(64)],[(0,1+i,1+(i+1)%64) for i in range(64)],m,False); U=o.data.uv_layers.new(name="UVMap")
    if o.data.polygons[0].normal.dot(n)<0: o.data.flip_normals()
    for l in o.data.loops: i=l.vertex_index; U.data[l.index].uv=(.5,.5) if i==0 else (.5+.5*math.cos(2*pi*(i-1)/64),.5+.5*math.sin(2*pi*(i-1)/64))
    return o
for s in(1,-1):
    c=GM+V3(0,s*.0535,0)
    gc.append(turned([(0,-.0540),(.0330,-.0540),(.0395,-.0522),(.0432,-.0480),(.0448,-.0420),(.0462,-.0120),(.0464,-.0040)],c,GN,CASTB,96))
    gc.append(turned([(.0462,-.0060),(.0486,-.0052),(.0498,-.0030),(.0500,-.0004),(.0492,.0022),(.0474,.0038),(.0452,.0036),(.0434,.0018),(.0424,-.0016),(.0420,-.0058)],c,GN,CHROME,128))
    # needle rests on zero, lower left
    n=GN; rt=UPg.cross(n); a=math.radians(205); dr=(rt*math.cos(a)+UPg*math.sin(a)); sd=n.cross(dr); q=c-n*.0030
    gc.append(obj("needle",[q-dr*.0150-sd*.0012,q-dr*.0150+sd*.0012,q+dr*.0300+sd*.0004,q+dr*.0300-sd*.0004]+[p+n*.0007 for p in(q-dr*.0150-sd*.0012,q-dr*.0150+sd*.0012,q+dr*.0300+sd*.0004,q+dr*.0300-sd*.0004)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],NDL,False)); fixn(gc[-1])
    gc.append(turned([(.0072,-.0050),(.0074,-.0016),(.0068,-.0004),(0,-.0001)],c,GN,HUBS,40))
    for dy,du in((s*.020,.012),(-s*.022,-.018)):      # rubber-mounted studs under the plate
        b=c-GN*.0590+V3(0,dy,0)+UPg*du; gc+=[turned([(0,-.0050),(.0075,-.0050),(.0082,-.0035),(.0082,0)],b,GN,RUB,24),rod(b-GN*.004,b-GN*.0100,.0052,BOLT,6),rod(b-GN*.0095,b-GN*.0150,.0028,BOLT,12)]
half=[(.012,0),(.014,.012),(.026,.026),(.039,.045),(.040,.062),(.030,.082),(.010,.0925),(-.012,.091),(-.030,.078),(-.038,.058),(-.040,.036),(-.044,.018),(-.046,0)]
gc.append(slab_n(cr(half+[(u,-v) for u,v in half[-2:0:-1]],6),.0040,.0012,CASTB,GM-GN*.0570,Matrix((GN,(0,1,0),UPg)).transposed()))
gc.append(slab_n([(.018,-.020),(.022,-.012),(.022,.012),(.018,.020),(-.036,.024),(-.040,.018),(-.040,-.018),(-.036,-.024)],.010,.003,CASTB,GM-GN*.0130-UPg*.004,Matrix((GN,(0,1,0),UPg)).transposed()))
k=GM-GN*.0080-UPg*.014; gc+=[turned([(.0092,0),(.0092,.0040),(.0080,.0052),(.0066,.0048),(.0064,.0030),(0,.0036)],k,GN,RUB,32)]
# the stay from the plate down to the yoke
YZ=.384; YO=V3(fx(YZ),0,YZ); YU=-fd; YF=Vector((YU.z*-1,0,YU.x)).normalized(); YF=YF if YF.x<0 else -YF; RY=Matrix((YU,(0,1,0),YF)).transposed(); yp=lambda h,u,v:YO+YU*h+YF*u+V3(0,v,0)
a_=GM-GN*.0590-UPg*.036; b_=yp(-.004,.056,0); 
for sy in(-.024,.024): gc.append(tube("stay",spl([a_+V3(0,sy,0),a_.lerp(b_,.5)+V3(-.004,sy,0),b_+V3(0,sy*.9,0)],6),.0058,CASTB,12))
# folded steel bracket and the wiring that fills the space behind the lamp
br=[(-.546,.4130),(-.514,.3930),(-.476,.3800),(-.446,.3820),(-.452,.3960),(-.474,.4080),(-.500,.4290),(-.520,.4340)]
for sy in(-.034,.034): gc.append(mv(plate("side",[br],.0050,CASTB,.0012),sy))
gc.append(tube("fold",[V3(-.503,-.034,.402),V3(-.503,.034,.402)],.0080,CASTB,16)); gc.append(rb((-.478,0,.394),(.006,.066,.040),.002,CASTB,basis((.45,0,1))))
for dy,r_ in((-.046,.0046),(-.030,.0040),(-.012,.0052),(.010,.0046),(.030,.0040),(.046,.0046)): gc.append(cable([(-.528,dy,.420),(-.516,dy*.9,.392),(-.500,dy*.7,.372),(-.494,dy*.6,.345),(-.488,dy*.5,.315)],r_))
for s in(1,-1): gc.append(turned([(.0428,-.0050),(.0424,-.0085)],GM+V3(0,s*.0535,0),GN,CASTB,64))
join("clocks",gc)
join("dial_glass",[turned([(.0436,.0012),(.0360,.0024),(.0240,.0034),(.0120,.0039),(0,.0040)],GM+V3(0,s*.0535,0),GN,GLASS,64) for s in(1,-1)])
PM_dials=[face_disc("dial_speedo","speedo.png",GM+V3(0,-.0535,0)-GN*.0046,GN,UPg,.0424),face_disc("dial_tacho","tacho.png",GM+V3(0,.0535,0)-GN*.0046,GN,UPg,.0424)]
# ---------- top yoke: one sculpted casting
yk=[]; half=[(.054,0),(.051,.016),(.036,.030),(.022,.046),(.022,.064),(.030,.084),(.028,.106),(.014,.122),(-.006,.126),(-.024,.116),(-.031,.098),(-.034,.076),(-.046,.054),(-.066,.034),(-.077,.016),(-.079,0)]
out=cr(half+[(u,-v) for u,v in half[-2:0:-1]],8); yk.append(slab_n(out,.0200,.0045,YOK,yp(0,0,0),RY)); ctr=out.mean(0); yk.append(slab_n(ctr+(out-ctr)*[.62,.70],.0060,.0025,YOK,yp(.0105,0,0),RY))
for s in(1,-1):
    yk.append(turned([(.0300,-.0100),(.0305,.0080),(.0300,.0125),(.0285,.0140),(.0235,.0140)],yp(0,0,s*FY),YU,YOK,64)); yk.append(turned([(.0212,.0120),(.0212,.0205),(.0202,.0218),(0,.0218)],yp(0,0,s*FY),YU,STEEL,64)); yk.append(rod(yp(.0210,0,s*FY),yp(.0268,0,s*FY),.0160,STEEL,6)); yk.append(rod(yp(.0262,0,s*FY),yp(.0276,0,s*FY),.0128,STEEL,6))
    yk.append(rod(yp(.000,-.034,s*.083),yp(.000,-.044,s*.083),.0048,BOLT,6))
yk.append(turned([(.0190,.0120),(.0190,.0160),(.0176,.0176),(.0052,.0182),(.0048,.0172)],yp(0,-.053,0),YU,CAST,48)); yk.append(turned([(.0050,.0174),(.0050,.0160),(0,.0160)],yp(0,-.053,0),YU,BLK,6))
yk.append(turned([(.0300,.004),(.0300,.0150),(.0288,.0166),(.0252,.0170),(.0252,.0268),(.0242,.0288),(.0222,.0294),(.0214,.0286)],yp(0,.026,0),YU,CASTB,64)); yk.append(turned([(.0216,.0280),(.0214,.0292),(.0202,.0294)],yp(0,.026,0),YU,STEEL,48))
kd=(YF*math.cos(.55)+V3(0,1,0)*math.sin(.55)).normalized(); kM=Matrix((kd,YU.cross(kd),YU)).transposed().to_4x4()      # the key: blade in the lock, moulded black head
bw=plate("key",[[(.0098*math.copysign(abs(math.cos(a))**.8,math.cos(a)),.0275+.0165*math.sin(a)) for a in np.linspace(0,2*pi,32,endpoint=False)],[(.0026*math.cos(a),.0375+.0020*math.sin(a)) for a in np.linspace(0,2*pi,14,endpoint=False)]],.0070,mat("key_black",(20,20,21),0,.42),.0016); bl=plate("blade",[[(-.0036,-.004),(.0036,-.004),(.0036,.014),(-.0036,.014)]],.0020,STEEL,.0003)
for o_ in(bw,bl): o_.data.transform(Matrix.Translation(yp(.0290,.026,0))@kM); yk.append(fixn(o_))

yk.append(turned([(.0126,.0130),(.0126,.0146),(.0118,.0152)],yp(0,-.010,-.048),YU,STEEL,40))
join("yoke",yk); face_disc("ignition","ignition.png",yp(.0291,.026,0),YU,YF,.0204); face_disc("yoke_badge","yoke_badge.png",yp(.0150,-.010,-.048),YU,YF,.0120)
