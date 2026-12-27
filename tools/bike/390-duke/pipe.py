# pipe.py: exhaust header: blued elbow, weld rings, ribbed cone, flat-sided box and clamp, with both oxygen sensors
en=[]; A=en.append; en_=en
PT=texmat("pipe_steel","pipe_tint.png",.26,1); WE=mat("pipe_weld",(158,150,146),1,.40)
def sweep_(P,seg=56,name="pipe"):      # P: centre, direction, half width, half height, squareness, place on the heat-tint strip (0..1)
    V=[];F=[];T=[]; n=len(P)
    for c,d,w,h,e,t in P:
        d=Vector(d).normalized(); u=Y-d*d.dot(Y); u.normalize(); v=d.cross(u)
        for j in range(seg+1): a=2*pi*j/seg; ca,sa=math.cos(a),math.sin(a); V.append(Vector(c)+u*w*abs(ca)**(2/e)*(1 if ca>0 else -1)+v*h*abs(sa)**(2/e)*(1 if sa>0 else -1)); T.append((t,j/seg))
    F=[(i*(seg+1)+j,i*(seg+1)+j+1,(i+1)*(seg+1)+j+1,(i+1)*(seg+1)+j) for i in range(n-1) for j in range(seg)]
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in V],[],F); me.materials.append(PT); me.polygons.foreach_set("use_smooth",[True]*len(F)); U=me.uv_layers.new(name="UVMap")
    for l in me.loops: U.data[l.index].uv=T[l.vertex_index]
    o=bpy.data.objects.new(name,me); col.objects.link(o); p=me.polygons[0]; k=Vector(P[0][0])
    if p.normal.dot(p.center-k)<0: me.flip_normals()
    me.set_sharp_from_angle(angle=math.radians(40)); return o
def run_(K,n):      # smooth run through key sections
    K=[(np.array(c,float),*r) for c,*r in K]; q=np.array([[*c,w,h,e,t] for c,w,h,e,t in K]); Q=np.vstack([q[:1]*2-q[1:2],q,q[-1:]*2-q[-2:-1]]); out=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n): x=k/n; out.append(.5*((2*b)+(c-a)*x+(2*a-5*b+4*c-d)*x*x+(3*b-a-3*c+d)*x**3))
    out=np.array(out+[q[-1]]); D=np.gradient(out[:,:3],axis=0); return [(o[:3],d,o[3],o[4],o[5],o[6]) for o,d in zip(out,D)]
def bead_(p,g=.0016,w=.0022):      # a weld: a rounded, slightly rippled ring
    c,d,rw,rh,e,t=p; c=Vector(c); d=Vector(d).normalized(); u=(Y-d*d.dot(Y)).normalized(); v=d.cross(u); V=[];F=[]; S=120; R=[(-w,-.0003),(-w*.7,g*.7),(0,g),(w*.7,g*.7),(w,-.0003)]
    for a_,b_ in R:
        for j in range(S): a=2*pi*j/S; ca,sa=math.cos(a),math.sin(a); k=.00022*math.sin(a*38+a_*900); V.append(c+d*a_+u*(rw+b_+k)*abs(ca)**(2/e)*(1 if ca>0 else -1)+v*(rh+b_+k)*abs(sa)**(2/e)*(1 if sa>0 else -1))
    for i in range(4): F+=[(i*S+j,i*S+(j+1)%S,(i+1)*S+(j+1)%S,(i+1)*S+j) for j in range(S)]
    o=mesh_("weld",V,F,WE); p0=o.data.polygons[0]
    if p0.normal.dot(p0.center-c)<0: o.data.flip_normals()
    return o
dn=run_([((-.150,0,-.020),.0205,.0205,2,.96),((-.205,0,-.020),.0205,.0205,2,.92),((-.245,.002,-.040),.0205,.0205,2,.86),((-.2625,.004,-.090),.0205,.0205,2,.80),((-.2640,.007,-.160),.0205,.0205,2,.76),((-.2635,.012,-.232),.0205,.0205,2,.72)],10); A(sweep_(dn)); A(bead_(dn[-1]))
el=run_([((-.2635,.012,-.232),.0212,.0212,2,.70),((-.2590,.017,-.2540),.0230,.0230,2,.62),((-.2460,.026,-.2730),.0262,.0262,2,.55),((-.2270,.037,-.2870),.0300,.0300,2,.48),((-.2080,.047,-.2965),.0330,.0330,2,.42)],12); A(sweep_(el)); A(bead_(el[-1],.0020,.0026))
co_=run_([((-.2070,.0475,-.2970),.0332,.0332,2,.34),((-.1850,.056,-.3075),.0318,.0318,2,.30),((-.1600,.063,-.3185),.0296,.0288,2.1,.24),((-.1330,.0675,-.3290),.0275,.0250,2.4,.18),((-.1080,.070,-.3345),.0275,.0222,2.9,.12),((-.0790,.070,-.3355),.0280,.0215,3.3,.08)],14)
RB=[.10,.19,.28,.37]; N=len(co_); co2=[]
for i,(c,d,w,h,e,t) in enumerate(co_):
    x=i/(N-1); b=sum(math.exp(-((x-q)/.016)**2) for q in RB)*.0017; co2.append((c,d,w+b,h+b,e,t+.05*min(1,b/.0017)))
A(sweep_(co2)); A(bead_(co_[-1],.0012,.0018))
bx=[]
for x0,x1 in((-.0785,.0090),(.0100,.0830)):
    P=[((x,.070,-.3355),(1,0,0),.0280-g,.0215-g,3.4,t) for x,g,t in((x0,.0008,.10),(x0+.0020,0,.07),((x0+x1)/2,-.0004,.04),(x1-.0020,0,.06),(x1,.0008,.09))]; A(sweep_(P))
A(bead_(((.0095,.070,-.3355),(1,0,0),.0278,.0213,3.4,0),.0012,.0018)); A(pad([(-.0460,-.3440),(-.0230,-.3440),(-.0230,-.3520),(-.0460,-.3520)],.0960,.0988,WE,1,.0007,.1,rr=.0038))
ex=en; ex.append(loft("tail",[((.0800,.070,-.3355),(1,0,0),.0268,.0210,3.2),((.1500,.070,-.3310),(1,0,.05),.0270,.0225,2.6)],PIPED,40)); cd=(1,0,.18); ex.append(tube("flange",[V3(-.160,0,-.0205),V3(-.170,0,-.0207)],.0330,BOLT,36))
ex.append(loft("clamp",[((.1000,.070,-.3345),cd,.0302,.0312,3),((.1014,.070,-.3343),cd,.0326,.0336,3),((.1070,.070,-.3334),cd,.0326,.0336,3),((.1078,.070,-.3333),cd,.0312,.0322,3),((.1142,.070,-.3322),cd,.0312,.0322,3),((.1150,.070,-.3320),cd,.0326,.0336,3),((.1206,.070,-.3311),cd,.0326,.0336,3),((.1220,.070,-.3308),cd,.0302,.0312,3)],WE,52)); ex.append(rb((.1110,.100,-.3060),(.0200,.0130,.0110),.0020,WE)); A(along((.0940,.1010,-.3060),(.1280,.1010,-.3060),[(0,.0060),(.13,.0060),(.14,.0036),(.88,.0036),(.89,.0060),(1,.0060)],BSL,6))
def lambda_(b,t,s=1):      # weld-in boss, hex, copper body blued at the root, steel collar, plug
    b,t=V3(*b),V3(*t); at=lambda k:tuple(b+(t-b)*k); A(along(at(-.10),at(.16),[(0,.0165*s),(.5,.0150*s),(.8,.0125*s),(1,.0122*s)],WE,32)); A(nut(at(.15),at(.30),.0122*s,WE)); A(along(at(.30),at(.44),[(0,.0080*s),(1,.0080*s)],COB,28)); A(along(at(.44),at(.80),[(0,.0080*s),(.50,.0080*s),(.51,.0072*s),(.56,.0072*s),(.57,.0078*s),(1,.0076*s)],COP,28)); A(along(at(.80),at(1),[(0,.0074*s),(.3,.0074*s),(.32,.0064*s),(.5,.0064*s),(.52,.0072*s),(1,.0066*s)],SIL,28))
lambda_((-.1185,.0880,-.3140),(-.1215,.1250,-.2570)); lambda_((-.2650,.0240,-.2140),(-.2690,.0470,-.1620),.92); A(hosec([(-.2688,.0465,-.1630),(-.2705,.0520,-.1400),(-.2720,.0540,-.1100),(-.2700,.0560,-.0700)],.0046,None,10,16,.0021)); 
A(yd([(.0068,.099),(.0068,.1005),(0,.1010)],-.0560,-.3180,WE,1,24)) if 0 else None
join("exhaust_pipe",en)
for o in [bpy.data.objects["exhaust_pipe"]]: o.data.uv_layers[0].name="UVMap"
