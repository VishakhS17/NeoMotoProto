# ekit.py: tools and materials for the engine: cast pads with draft and rounded edges, pockets, real bolts, ribbed hoses
from mathutils.geometry import tessellate_polygon as _tess
def _cast(name,rgb,metal,rough,ns,tex="grain_cast.png"):      # metal with the fine pebble of a sand or die casting
    m=mat(name,rgb,metal,rough); nt=m.node_tree; q=nt.nodes.new('ShaderNodeTexImage'); q.image=teximg(tex,True); k=nt.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value=ns; nt.links.new(q.outputs[0],k.inputs[1]); nt.links.new(k.outputs[0],next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED').inputs['Normal']); return m
EG=_cast("case_engine",(172,171,168),0.42,0.42,.36); EGL=_cast("case_engine_bright",(206,205,202),0.5,0.36,.30); EGD=_cast("case_engine_dark",(104,105,108),0.3,0.48,.36); EB=_cast("case_black",(74,74,76),0.1,0.46,.46); EBF=_cast("case_black_face",(100,101,104),0.12,0.5,.55); EBR=_cast("case_black_smooth",(92,93,96),0.18,0.4,.18); EL_=_cast("case_cover_left",(74,75,78),0.18,0.44,.35); PLG=_cast("engine_plastic",(74,74,76),0,0.52,.40); HNG=_cast("hanger_grey",(84,85,88),0.1,0.47,.40)
BSL=mat("bolt_silver",(206,206,204),.95,.26); BBK=mat("bolt_black",(48,48,51),.55,.34); HOL=mat("hole_dark",(7,7,8),0,.7); HOSE=mat("hose_black",(38,38,40),0,.50); COP=mat("sensor_copper",(196,128,66),.95,.30); COB=mat("sensor_blued",(122,86,112),.95,.30); SIL=mat("sensor_steel",(196,192,184),.95,.24); ORR=mat("oring_orange",(232,92,26),0,.45); WHM=mat("level_white",(232,232,230),0,.4); GLS=mat("oil_window",(58,34,10),.1,.12)
def _ccw(L): L=np.array([tuple(p)[:2] for p in L],float); a=.5*np.sum(L[:,0]*np.roll(L[:,1],-1)-np.roll(L[:,0],-1)*L[:,1]); return L if a>0 else L[::-1]
def off_(L,d):      # move an outline out by d
    e=np.roll(L,-1,0)-L; e/=np.maximum(np.linalg.norm(e,axis=1),1e-12)[:,None]; n=np.stack([e[:,1],-e[:,0]],1); m=n+np.roll(n,1,0); m/=np.maximum((m*m).sum(1)/2,.45)[:,None]; return L+m*d
def _open(L):      # drop doubled points
    k=np.linalg.norm(L-np.roll(L,1,0),axis=1)>2e-5; return L[k]
def pad(O,y0,y1,m,s=1,r=.0014,draft=.06,holes=(),rr=.004,seg=4,fil=0):
    """A cast pad: outline O (x,z) from y0 out to y1 (a number or a function of x,z). holes: (outline, depth or None for a through hole[, corner radius])"""
    Y=y1 if callable(y1) else (lambda x,z:y1); L=_open(_ccw(rr_([tuple(p) for p in O],rr,5) if rr else O)); h=abs(Y(*L.mean(0))-y0); V=[];F=[]; n=len(L)
    def ring(P,f): o=len(V); V.extend([(x,s*f(x,z),z) for x,z in P]); return o
    def wall(a,b,n): F.extend([(a+i,a+(i+1)%n,b+(i+1)%n,b+i) for i in range(n)])
    R=[]; b0=ring(off_(L,draft*h+fil),lambda x,z:y0); R.append(b0)
    if fil:
        for t in(.35,.7,1.): R.append(ring(off_(L,draft*h+fil*(1-math.sin(t*pi/2))),lambda x,z,t=t:y0+fil*(1-math.cos(t*pi/2))))
    for a in np.linspace(0,pi/2,seg+1): R.append(ring(off_(L,-r*(1-math.cos(a))),lambda x,z,a=a:Y(x,z)-r+r*math.sin(a)))
    R.append(ring(off_(L,-r-.0007),Y)); [wall(a,b,n) for a,b in zip(R,R[1:])]; top=[(R[-1],n)]; bot=[(b0,n)]
    for q in holes:
        H=_open(_ccw(rr_([tuple(p) for p in q[0]],q[2] if len(q)>2 else .003,5) if (len(q)<3 or q[2]) else q[0])); k=len(H); D=q[1]; T=[ring(off_(H,r+.0007),Y)]
        for a in np.linspace(pi/2,0,seg+1): T.append(ring(off_(H,r*(1-math.cos(a))),lambda x,z,a=a:Y(x,z)-r+r*math.sin(a)))
        top.append((T[0],k))
        if D is None: T.append(ring(off_(H,-draft*h),lambda x,z:y0)); bot.append((T[-1],k))
        else:
            f=min(.0012,D*.3); T.append(ring(off_(H,-draft*D*2),lambda x,z:Y(x,z)-D+f)); T.append(ring(off_(H,-draft*D*2-f*.4),lambda x,z:Y(x,z)-D+f*.3)); T.append(ring(off_(H,-draft*D*2-f),lambda x,z:Y(x,z)-D)); T.append(ring(off_(H,-draft*D*2-f-.0006),lambda x,z:Y(x,z)-D)); o=T[-1]
            idx=list(range(o,o+k)); F.extend([tuple(idx[i] for i in t) for t in _tess([[Vector((V[i][0],V[i][2],0)) for i in idx]])])
        [wall(a,b,k) for a,b in zip(T,T[1:])]
    for g in(top,bot):
        idx=[i for o,k in g for i in range(o,o+k)]; F.extend([tuple(idx[i] for i in t) for t in _tess([[Vector((V[i][0],V[i][2],0)) for i in range(o,o+k)] for o,k in g])])
    return fixn(obj("pad",V,F,m,32))
def arc(cx,cz,r,a0,a1,n=24): return [(cx+r*math.cos(math.radians(a)),cz+r*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
def cdisc(cx,cz,r,n=48): return arc(cx,cz,r,0,360-360/n,n)
def rib(a,b,w0,w1,y0,y1,m,s=1,r=.0010,draft=.12):      # raised rib from a to b, w0 wide at a and w1 at b
    a,b=np.array(a,float),np.array(b,float); d=(b-a)/np.linalg.norm(b-a); n=np.array((-d[1],d[0])); r=min(r,min(w0,w1)*.24); return pad([a+n*w0/2,b+n*w1/2,b-n*w1/2,a-n*w0/2],y0,y1,m,s,r,draft,rr=min(w0,w1)*.45)
def yd(prof,x,z,m,s=1,seg=48): return ydisc(prof,(x,z),m,s,seg)      # turned about the sideways axis: (radius, distance out)
def hexp(x,z,r,a=0,n=6): return [(x+r*math.cos(a+2*pi*i/n),z+r*math.sin(a+2*pi*i/n)) for i in range(n)]
_bn=[0]
def bolt_(x,z,y,s=1,R=.0047,m=None,boss=None,bh=.004):      # flanged hex bolt with a chamfered, dished head; boss = material of the raised seat under it
    m=m or BSL; _bn[0]+=1; g=[]
    if boss: g.append(yd([(R*1.95,y-.012),(R*1.85,y-.0012),(R*1.62,y),(0,y)],x,z,boss,s,28))
    g.append(yd([(R*1.42,y-.0004),(R*1.42,y+.0007),(R*1.18,y+.0015),(R*.9,y+.0016)],x,z,m,s,28)); a=.13+(_bn[0]*.37)%1.04
    g.append(pad(hexp(x,z,R,a),y+.0010,y+bh+.0016,m,s,.0007,0,rr=.0003,seg=3)); t=y+bh+.0016; g.append(yd([(R*.66,t-.0003),(R*.62,t+.0004),(R*.50,t+.0004),(R*.42,t+.00005),(0,t+.00005)],x,z,m,s,24)); return g
def sock_(x,z,y,s=1,R=.0062,m=None,cup=None):      # black socket screw sunk in a cup
    m=m or BBK; g=[]
    if cup: g.append(yd([(R*1.75,y-.004),(R*1.75,y+.0008),(R*1.55,y+.0014),(R*1.22,y+.0014),(R*1.18,y-.0012),(0,y-.0012)],x,z,cup,s,36)); y=y-.0010
    g.append(pad(cdisc(x,z,R,28),y-.0005,y+.0030,m,s,.0006,0,[(hexp(x,z,R*.56),.0022,0)],rr=0,seg=3)); return g
def hosec(P,r,m=None,n=10,seg=14,pitch=0,dep=.12):      # hose; pitch>0 gives a ribbed conduit
    Q=spl(P,n)
    if not pitch: return tube("hose",Q,r,m or HOSE,seg)
    q=np.array([p[:] for p in Q]); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; k=max(4,int(l[-1]/pitch*4)); t=np.linspace(0,l[-1],k+1); X=np.stack([np.interp(t,l,q[:,i]) for i in range(3)],1); return tube("hose",[V3(*p) for p in X],[r*(1-dep*(i%4>=2)) for i in range(k+1)],m or HOSE,seg)
def stub(P,R,m,seg=32): return tube("stub",[V3(*p) for p in P],R,m,seg)      # stepped round part along a line; repeat points for steps
def along(a,b,steps,m,seg=28):      # turned part from a to b; steps: (fraction, radius)
    a,b=V3(*a),V3(*b); d=b-a; return tube("al",[a+d*t+d*1e-5*i for i,(t,_) in enumerate(steps)],[r for _,r in steps],m,seg,axis=d)
def nut(a,b,r,m): return along(a,b,[(0,r*.9),(.12,r),(.88,r),(1,r*.9)],m,6)
def words(t,c,u,v,n,size,m,h=.0003,e=.0004,font="C:/Windows/Fonts/bahnschrift.ttf"):      # raised lettering
    cu=bpy.data.curves.new("t",'FONT'); cu.body=t; cu.font=bpy.data.fonts.load(font,check_existing=True); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=3; cu.extrude=e; ob=bpy.data.objects.new("t",cu); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); c,u,v,n=[Vector(q) for q in(c,u,v,n)]; u=u.normalized(); n=n.normalized()
    for w in me.vertices: w.co=c+u*w.co.x+v*w.co.y+n*(h+w.co.z)
    me.update(); me.materials.clear(); me.materials.append(m); ob=bpy.data.objects.new("t",me); col.objects.link(ob); return fixn(ob)
def boxuv(o,k=.036):
    me=o.data; U=me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        a=max(range(3),key=lambda i:abs(p.normal[i])); i,j=[q for q in(0,1,2) if q!=a]
        for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; U.data[l].uv=(c[i]/k,c[j]/k)
