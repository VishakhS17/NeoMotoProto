import bmesh
BLK=mat("black_satin",(20,20,22),0,.42)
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
def teximg(f,data=False,ext='REPEAT'):
    i=bpy.data.images.load(os.path.abspath("tex/"+f)); 
    if data: i.colorspace_settings.name='Non-Color'
    return i
def texmat(name,color,rough,metal=0,normal=None,ns=1,alpha=False,ext='REPEAT',coat=0):
    m=mat(name,(255,255,255),metal,rough); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=teximg(color); t.extension=ext; nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if alpha: nt.links.new(t.outputs[1],b.inputs['Alpha']); m.surface_render_method='BLENDED'
    if normal: q=nt.nodes.new('ShaderNodeTexImage'); q.image=teximg(normal,True); k=nt.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value=ns; nt.links.new(q.outputs[0],k.inputs[1]); nt.links.new(k.outputs[0],b.inputs['Normal'])
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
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
def cable(P,r=.0036,m=None): return tube("cb",spl(P),r,m,10)
def rod(a,b,r,m,seg=24): return tube("rod",[a,b],r,m,seg)
