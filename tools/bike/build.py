import bpy,math,numpy as np
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath="parts.blend"); sc=bpy.context.scene; col=sc.collection
for n_ in("body","tyre_front","tyre_rear"):
    if n_!="body": bpy.data.objects.remove(bpy.data.objects[n_]); continue
    m0=bpy.data.objects[n_].data.materials[0]; bpy.data.objects.remove(bpy.data.objects[n_]); bpy.ops.import_scene.gltf(filepath=bpy.path.abspath("//lo_"+n_+".glb")); o_=[o for o in bpy.context.selected_objects if o.type=='MESH'][0]; o_.name=n_; o_.data.materials.clear(); o_.data.materials.append(m0); o_.data.uv_layers[0].name="UVMap"
bpy.ops.import_scene.gltf(filepath=bpy.path.abspath("//lo_paint.glb")); o_=[o for o in bpy.context.selected_objects if o.type=="MESH"][0]; o_.name="paint"; bpy.context.view_layer.update()
import os; DRAFT=bool(os.environ.get("DRAFT"))
for n_ in("body","paint"):      # correct Meshy's proportions: everything above the engine sat 17 mm low, the tail was 18 mm long
    me_=bpy.data.objects[n_].data; me_.transform(bpy.data.objects[n_].matrix_world); bpy.data.objects[n_].matrix_world=Matrix.Identity(4); nn_=np.empty(len(me_.loops)*3,np.float32); me_.corner_normals.foreach_get("vector",nn_)
    c_=np.empty(len(me_.vertices)*3,np.float32); me_.vertices.foreach_get("co",c_); c_=c_.reshape(-1,3); ss=lambda v,a,b:(lambda k:k*k*(3-2*k))(np.clip((v-a)/(b-a),0,1)); z0_=c_[:,2].copy()
    c_[:,2]+=.017*ss(z0_,-.08,.05); c_[:,0]-=.018*ss(c_[:,0],.52,.72)*ss(z0_,.165,.20); me_.vertices.foreach_set("co",c_.ravel()); me_.update(); me_.normals_split_custom_set(nn_.reshape(-1,3))
pi=math.pi
def cutfaces(f):      # delete leftover Meshy scraps by position
    import bmesh; me_=bpy.data.objects["body"].data; bm=bmesh.new(); bm.from_mesh(me_); d_=[p for p in bm.faces if f(p.calc_center_median())]; bmesh.ops.delete(bm,geom=d_,context='FACES'); bm.to_mesh(me_); bm.free(); print("INFO scraps",len(d_))
cutfaces(lambda c:c.x<-.180 and .068<abs(c.y)<.160 and -.045<c.z<.050)
cutfaces(lambda c:-.24<c.x<.008 and -.068<c.z-(c.x+.102)*.1763<.062 and (abs(c.x+.102)/.108)**2.6+(abs(c.y)/.150)**2.6<1.35 and (abs(c.x+.102)/.090)**2.6+(abs(c.y)/.118)**2.6>1)
def cut_engine():      # the scan's engine, intake, pegs and heel plates are one melted lump: remove them, keep the black frame behind
    import bmesh; me_=bpy.data.objects["body"].data; im=bpy.data.images.load(bpy.path.abspath("//tex/color.png")); W,H=im.size; px=np.empty(W*H*4,np.float32); im.pixels.foreach_get(px); px=px.reshape(H,W,4)[:,:,:3].mean(2); bpy.data.images.remove(im)
    bm=bmesh.new(); bm.from_mesh(me_); uv=bm.loops.layers.uv.active; d_=[]
    for f in bm.faces:
        c=f.calc_center_median(); x,y,z=c; ay=abs(y)
        if x<-.28: d_.append(f); continue
        if x>.60 or z>.200: continue
        u=sum((l[uv].uv for l in f.loops),Vector((0,0)))/len(f.loops); silver=px[int(u.y%1*H)%H,int(u.x%1*W)%W]>.22
        panel=.20<x<.40 and -.10<z<.16 and ay>.115
        if (silver and not panel and z<.165) or x<min(.165,.105+.3*(.14-z)) or (z<-.262 and .10<x<.48) or (x>.24 and z<-.17 and ay>.142) or (x>.26 and z<-.19 and ay>.105 and x<.40): d_.append(f)
    bmesh.ops.delete(bm,geom=d_,context='FACES'); bm.to_mesh(me_); bm.free(); print("INFO engine cut",len(d_))
cut_engine()
# ---------- materials
def mat(name,rgb,metal,rough,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*[(c/255)**2.2 for c in rgb],1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items():
        b.inputs[{'coat':'Coat Weight','coatr':'Coat Roughness','alpha':'Alpha','es':'Emission Strength'}.get(a,a)].default_value=v
    if 'alpha' in k: m.surface_render_method='BLENDED'
    return m
CHROME=mat("chrome",(236,236,238),1,.07); STEEL=mat("steel_brushed",(205,206,210),1,.3); ALU=mat("alu_cast",(196,197,200),1,.38)
DISC=mat("disc_steel",(178,180,184),1,.27); BLK=mat("black_satin",(20,20,22),0,.42); GLOSS=mat("black_gloss",(12,12,13),0,.2,coat=1.0,coatr=.05)
CHAIN=mat("chain",(120,112,98),1,.36); INNER=mat("pipe_inner",(14,13,12),0,.8); EXH=mat("exhaust_steel",(226,219,211),1,.12)
GLASS=mat("lamp_glass",(150,160,170),0,.04,alpha=.10); REFL=mat("lamp_reflector",(240,240,242),1,.13); BULB=mat("lamp_bulb",(255,244,222),0,.25)
base=bpy.data.objects['body'].data.materials[0]; nt=base.node_tree
for n in nt.nodes:
    if n.type=='TEX_IMAGE':
        k={'Image_0':'color','Image_1':'mr_noao','Image_2':'normal'}[n.image.name]; im=bpy.data.images.load(bpy.path.abspath("//tex/"+k+".png")); im.name="bike_"+k
        if k!='color': im.colorspace_settings.name='Non-Color'
        n.image=im
base.name="bike"
# ---------- mesh helpers
def obj(name,V,F,m,smooth=True,sharp=35):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); me.validate(); me.materials.append(m)
    o=bpy.data.objects.new(name,me); col.objects.link(o)
    if smooth:
        me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(sharp))
    return o
def fixn(o):
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def lathe(name,prof,m,seg=96,axis='y',closed=False):   # prof: (r, h)
    V=[];F=[];k=len(prof)
    for i in range(seg):
        a=2*pi*i/seg
        for r,h in prof:
            u,w=r*math.cos(a),r*math.sin(a); V.append((u,h,w) if axis=='y' else (h,u,w))
    for i in range(seg):
        j=(i+1)%seg
        for q in range(k if closed else k-1):
            p=(q+1)%k; F.append((i*k+q,i*k+p,j*k+p,j*k+q))
    return fixn(obj(name,V,F,m))
def plate(name,loops,t,m,bev=.0006,res=1):      # 2D outline + holes in xz plane, thickness along y
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=t/2-bev; cu.bevel_depth=bev; cu.bevel_resolution=0
    for L in loops:
        s=cu.splines.new('POLY'); s.points.add(len(L)-1); s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,L): p.co=(x,y,0,1)
    o=bpy.data.objects.new(name,cu); col.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.transform(Matrix.Rotation(pi/2,4,'X')); me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new(name,me); col.objects.link(o)
    me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(30)); return o
def circ(r,n,cx=0,cy=0,ph=0): return [(cx+r*math.cos(ph+2*pi*i/n),cy+r*math.sin(ph+2*pi*i/n)) for i in range(n)]
def tube(name,pts,rad,m,seg=20,cap=True,axis=None):
    pts=[Vector(p) for p in pts]; n=len(pts); V=[];F=[]; T=[(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized() for i in range(n)]
    if axis: T=[Vector(axis).normalized()]*n
    u=T[0].orthogonal().normalized()
    for i,p in enumerate(pts):
        u=(u-T[i]*u.dot(T[i])).normalized(); w=T[i].cross(u); r=rad[i] if hasattr(rad,'__len__') else rad
        V+=[p+(u*math.cos(2*pi*j/seg)+w*math.sin(2*pi*j/seg))*r for j in range(seg)]
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; F.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    if cap=="end": F+=[tuple(range((n-1)*seg,n*seg))]
    elif cap: F+= [tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]
    return fixn(obj(name,V,F,m))
def join(name,obs,origin=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=obs[0]; o.name=name; o.data.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if origin: o.data.transform(Matrix.Translation(-Vector(origin))); o.location=origin
    return o
def mv(o,y=0,x=0,z=0): o.data.transform(Matrix.Translation((x,y,z))); return o
def rot(o,a): o.data.transform(Matrix.Rotation(a,4,'Y')); return o
exec(open("wheels2.py").read())
YC=-.0675; nT=38; pr=.104; sp=[]
for i in range(nT):
    a=2*pi*i/nT; w=2*pi/nT
    for q,rr in ((-.5,pr-.0045),(-.22,pr-.003),(-.1,pr+.0065),(.1,pr+.0065),(.22,pr-.003)): sp.append((rr*math.cos(a+q*w),rr*math.sin(a+q*w)))
H=[sp,circ(.028,48)]
for i in range(6): a=2*pi*i/6; H.append(circ(.017,24,.068*math.cos(a),.068*math.sin(a)))
r.append(mv(plate("sprocket",H,.005,STEEL),YC)); r+=bolts(6,.045,YC-.002,-1)
r.append(lathe("cush",[(.028,-.064),(.05,-.062),(.05,-.034),(.03,-.030)],HUBB,48))
def shift(obs,o): 
    for q in obs: q.data.transform(Matrix.Translation(o))
    return obs
WF=join("wheel_front",shift(f,F0),F0); WR=join("wheel_rear",shift(r,R0),R0)
# ---------- chain (open loop between hidden front sprocket and rear)
cf=Vector((.10,-.215)); cr=Vector((R0[0],R0[2])); rf,rr=.040,pr; dv=cr-cf; L=dv.length; th=math.atan2(dv.y,dv.x); be=math.acos((rf-rr)/L)
pt=lambda c,r,a:(c.x+r*math.cos(a),c.y+r*math.sin(a)); path=[pt(cf,rf,th+be)]
path+=[pt(cr,rr,a) for a in np.linspace(th+be,th-be,60)]+[pt(cf,rf,a) for a in np.linspace(th-be,th+be-2*pi,30)]
path=np.array(path); seg=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]; nL=int(round(seg[-1]/.0154/2))*2; s_=np.linspace(0,seg[-1],nL,endpoint=False); C=np.stack([np.interp(s_,seg,path[:,i]) for i in(0,1)],1)
ch=[]
for i in range(nL):
    a,b=C[i],C[(i+1)%nL]
    if max(a[0],b[0])<.27: continue
    d=(b-a); l=np.linalg.norm(d); an=math.atan2(d[1],d[0]); mid=(a+b)/2; R=.0062; o=[]
    for q in np.linspace(-pi/2,pi/2,7): o.append((l/2+R*math.cos(q),R*math.sin(q)))
    o+=[(0,R*.72)]
    for q in np.linspace(pi/2,3*pi/2,7): o.append((-l/2+R*math.cos(q),R*math.sin(q)))
    o+=[(0,-R*.72)]; w=.0068 if i%2 else .0050
    for s in(-1,1):
        V=[];n=len(o)
        for y in(-.0008,.0008): V+=[(mid[0]+x*math.cos(an)-z*math.sin(an),YC+s*w+y,mid[1]+x*math.sin(an)+z*math.cos(an)) for x,z in o]
        ch.append(fixn(obj("lk",V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)],CHAIN)))
    ch.append(tube("rl",[(a[0],YC-.0084,a[1]),(a[0],YC+.0084,a[1])],.0034,CHAIN,8))
join("chain",ch)
# ---------- exhaust
Z=np.load("pipes.npz")
A=(Z['L']*[1,-1,1,1,1,1]+Z['R'])/2 if len(Z['L'])==len(Z['R']) else Z['R']
ok=(Z['R'][:len(A),5]<.003); A=A[ok]
for s,T in((1,'right'),(-1,'left')):
    q=A[A[:,0]<.352] if True else A; q=np.vstack([q[:40],q[40:]]); pts=[(x,s*y,z) for x,y,z in q[:,:3]]
    d=(Vector(pts[0])-Vector(pts[3])).normalized(); d0=[tuple(Vector(pts[0])+d*.022)]
    h=[tube("hd",d0+pts,.0229,EXH,36)]
    t0=(Vector(pts[2])-Vector(pts[0])).normalized(); c0=Vector(pts[0]); 
    h.append(tube("fl",[c0-t0*.006,c0-t0*.005,c0+t0*.007,c0+t0*.008],[.026,.030,.030,.026],STEEL,36))
    join("header_"+T,h)
    a=Vector((.6036,s*.2299,-.1826)); b=Vector((.8230,s*.2594,-.0869)); ax=(b-a)/(b.x-a.x)
    P0=[(Vector((x,s*y,z)),rr) for x,y,z,rr in zip(A[:,0],A[:,1],A[:,2],np.minimum(A[:,3],A[:,4])) if .335<x<.50]
    xs=[x for x in np.arange(.53,.835,.03)]; rx=lambda x:np.interp(x,[.33,.352,.387,.4227,.459,.495,.531,.567,.604,.64,.676,.713,.75,.786,.823,.84],[.0232,.0238,.0258,.0308,.0385,.0452,.0493,.0520,.0537,.0545,.0552,.0558,.0564,.0570,.0578,.0581])
    ln=lambda x:a+ax*(x-a.x)
    pp=[p for p,_ in P0]+[ln(x) for x in xs]+[ln(.838)]; rrr=[float(rx(p.x)) for p in pp]
    # smooth the join of measured curve and straight axis
    for _ in range(4): pp=[pp[0]]+[(pp[i-1]+pp[i]*2+pp[i+1])/4 for i in range(1,len(pp)-1)]+[pp[-1]]
    g=[tube("sb",pp,rrr,EXH,56,cap=False)]
    g.append(tube("band",[ln(.834),ln(.8345),ln(.8365),ln(.842),ln(.844),ln(.8445)],[.0578,.0592,.0600,.0600,.0592,.0570],CHROME,56,cap=False))
    e=[(.8445,.0572),(.875,.0535),(.905,.0480),(.925,.0432),(.930,.0412),(.931,.0385),(.929,.0360),(.924,.0345)]
    g.append(tube("cap",[ln(x) for x,_ in e],[r for _,r in e],EXH,56,cap=False,axis=ax))
    g.append(tube("in",[ln(.924),ln(.9235),ln(.80)],[.0345,.0225,.0215],INNER,40,cap="end",axis=ax)); g.append(tube("tip",[ln(.80),ln(.934),ln(.9345),ln(.934),ln(.80)],[.0235,.0235,.0225,.0212,.0212],STEEL,40,cap=False,axis=ax))
    c1=pp[1]; t1=(pp[3]-pp[0]).normalized(); g.append(tube("cl",[c1-t1*.012,c1-t1*.0115,c1+t1*.0115,c1+t1*.012],[.0238,.0262,.0262,.0238],STEEL,36)); g.append(tube("bolt",[c1+Vector((0,-.012,.028)),c1+Vector((0,.012,.028))],.0042,STEEL,6))
    join("silencer_"+T,g)
# ---------- headlight
LSHELL=mat("lampshell",(12,12,13),0,.2,coat=1.0,coatr=.05); LRIM=mat("lamprim",(236,236,238),1,.05)      # the configurator recolours these two per paint scheme
Hc=(-.577,0,.303); hd=[]
hd.append(lathe("bowl",[(.1035,0),(.1025,.022),(.0965,.05),(.085,.075),(.066,.098),(.04,.113),(.018,.119),(0,.12)],LSHELL,96,'x'))
hd.append(lathe("ring",[(.1035,.002),(.1062,0),(.1066,-.012),(.1062,-.030),(.1035,-.041),(.0985,-.0465),(.0935,-.0475),(.0905,-.0455),(.0898,-.041)],LRIM,96,'x'))
hd.append(lathe("refl",[(.0902,-.040),(.088,-.034),(.079,-.012),(.066,.012),(.048,.034),(.028,.049),(.013,.055)],REFL,96,'x'))
hd.append(lathe("bulb",[(0,-.004),(.006,-.002),(.009,.006),(.009,.03),(.012,.034),(.012,.056)],BULB,24,'x')); hd.append(lathe("shield",[(0,-.018),(.010,-.0165),(.0135,-.012),(.0135,-.004)],CHROME,32,'x'))
# fluted glass lens
n=72;V=[];F=[];R=.0905
for i in range(n+1):
    for j in range(n*2+1):
        r=R*i/n; a=pi*j/n; y,z=r*math.cos(a),r*math.sin(a); dome=-.049-.011*(1-(r/R)**2); fl=.0007*abs(math.sin(y*pi/.0075)) if r<R*.95 else 0
        V.append((dome+fl,y,z))
for i in range(n):
    for j in range(2*n): k=2*n+1; F.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
hd.append(obj("lens",V,F,GLASS,sharp=180))
for s in(-1,1): hd.append(tube("mt",[(.0305,s*.095,-.0017),(.0305,s*.1127,-.0017)],.0098,BLK,24))      # rubber bush that meets the bracket arm
join("headlight",[mv(o,Hc[1],Hc[0],Hc[2]) for o in hd],Hc)
exec(open("led.py").read())
for n_ in("headlight","headlight_led"): bpy.data.objects[n_].data.transform(Matrix.Scale(.87,4))      # 7-inch lamp: 188 mm over the rim
exec(open("front.py").read())
exec(open("rear.py").read())
PM=texmat("paint","paint.png",.3,0,coat=1); pt=bpy.data.objects["paint"]; pt.data.materials.clear(); pt.data.materials.append(PM)
while pt.data.uv_layers: pt.data.uv_layers.remove(pt.data.uv_layers[0])
U=pt.data.uv_layers.new(name="UVMap"); co=np.empty(len(pt.data.vertices)*3,np.float32); pt.data.vertices.foreach_get("co",co); co=co.reshape(-1,3); vi=np.empty(len(pt.data.loops),np.int32); pt.data.loops.foreach_get("vertex_index",vi); q=co[vi]
v_=np.clip((q[:,1]+.19)/.38,.01,.99); nz_=np.array([v.normal.z for v in pt.data.vertices],np.float32)[vi]; pl_=((q[:,0]>.3)|(nz_<-.05)|(np.array([v.normal.x for v in pt.data.vertices],np.float32)[vi]<-.72)|(q[:,2]<.182)); v_=np.where(np.repeat(pl_.reshape(-1,3).any(1),3),.02,v_); U.data.foreach_set("uv",np.stack([q[:,0]*0+.5,v_],1).astype(np.float32).ravel())
# the tank nose was torn where Meshy fused it to the frame: lay a fitted painted skin over it
cutfaces(lambda c:-.42<c.x<-.27 and abs(c.y)<.075 and c.z>.318)
w_=np.empty(len(pt.data.vertices)*3,np.float32); pt.data.vertices.foreach_get("co",w_); w_=w_.reshape(-1,3); nz2=np.array([v.normal.z for v in pt.data.vertices]); X_,Y_,Z_=w_.T
zone=(X_>-.385)&(X_<-.195)&(np.abs(Y_)<.105)&(nz2>.45)&(Z_>.30); good=zone&~((X_<-.285)&(np.abs(Y_)<.050))
terms=lambda x,y:np.stack([(x+.3)**i*(y*8)**j for i in range(5) for j in(0,2,4)],1)
wt=np.ones(good.sum())
for _ in range(6): cf=np.linalg.lstsq(terms(X_[good],Y_[good])*wt[:,None],Z_[good]*wt,rcond=None)[0]; rs=Z_[good]-terms(X_[good],Y_[good])@cf; wt=1/(1+(rs/.0012)**2)
print("INFO nose fit mm",round(float(np.median(np.abs(rs)))*1030,2),"front x",round(float(X_[good].min()),3))
gx=np.linspace(-.372,-.212,45); gy=np.linspace(-.0408,.0408,61); V=[];F=[]
for a in gx:
    for b in gy: e_=min((a_:=(-.212-a)/.012),(.0408-abs(b))/.004,1); V.append((a,b,float((terms(np.array([a]),np.array([b]))@cf)[0])+.0008*max(e_,0)-.0002))
F=[(i*61+j,(i+1)*61+j,(i+1)*61+j+1,i*61+j+1) for i in range(44) for j in range(60)]
ns=obj("paint_nose",V,F,PM,sharp=180); ns.data.polygons[0].normal.z<0 and ns.data.flip_normals(); U=ns.data.uv_layers.new(name="UVMap")
for l in ns.data.loops: U.data[l.index].uv=(.5,min(max((ns.data.vertices[l.vertex_index].co.y+.19)/.38,.01),.99))
q_=(X_<-.222)&(X_>-.375)&(np.abs(Y_)<.0385)&(Z_>.30); lim=terms(X_[q_],Y_[q_])@cf-.0016; w_[q_,2]=np.minimum(Z_[q_],lim); pt.data.vertices.foreach_set("co",w_.ravel()); pt.data.update()
exec(open("fairuse.py").read())
cap_=lathe("cap",[(0,.0262),(.026,.0258),(.0325,.0245),(.0352,.0220),(.0362,.0190),(.0362,.0125),(.0375,.0118),(.0430,.0112),(.0452,.0090),(.0460,.0050),(.0478,.0035),(.0482,.0010),(.0482,-.014)],CHROME,96)
cap_.data.transform(Matrix.Rotation(pi/2,4,'X')); cap_.data.transform(Matrix.Rotation(math.radians(-1.5),4,'Y')); mv(cap_,0.0003,-.179,.3745); lk=lathe("lk",[(0,.0285),(.0085,.0285),(.0098,.0273),(.0098,.024)],STEEL,32); lk.data.transform(Matrix.Rotation(pi/2,4,'X')); mv(lk,.0003,-.179,.3745)
join("fuel_cap",[cap_,lk])
exec(open("parts2.py").read())
exec(open("seat.py").read())
tot=0
for o in bpy.data.objects:
    if o.type=='MESH': k=sum(len(p.vertices)-2 for p in o.data.polygons); tot+=k; print("INFO",o.name,k)
print("INFO total tris",tot); bpy.ops.wm.save_as_mainfile(filepath="bike2.blend",compress=False)

for o in list(bpy.data.objects):
    if o.type!='MESH': bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=bpy.path.abspath("//bike-parts.glb"),export_format='GLB',export_image_format='AUTO',export_yup=True,export_apply=True,export_cameras=False,export_lights=False,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False); print("INFO exported")
