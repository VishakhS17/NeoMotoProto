# ---------- cylinder: separate cooling fins (polished head, black barrel), leaning forward like the engine
cx=-.102; TL=math.tan(math.radians(10))
def slab(w,hx,hy,t,m,inset=.0011,e=2.6,n=112):
    V=[];F=[]
    for dz,ins in((-t/2,inset),(-t/2+inset*.8,0),(t/2-inset*.8,0),(t/2,inset)):
        for i in range(n):
            a=2*pi*i/n; c,s=math.cos(a),math.sin(a); X=(hx-ins)*math.copysign(abs(c)**(2/e),c); Y=(hy-ins)*math.copysign(abs(s)**(2/e),s); V.append((cx+X,Y,w+dz+X*TL))
    for k in range(3):
        for i in range(n): j=(i+1)%n; F.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    F+=[tuple(range(n))[::-1],tuple(range(3*n,4*n))]; return fixn(obj("fin",V,F,m,sharp=40))
exec(open("engine.py").read())
exec(open("shock.py").read())
# ---------- decals: lettering on the tank, badge on the side panels
def decal(src,name,m,c,wd,ht,ylim,off=.0005):
    me=bpy.data.objects[src].data; k=len(me.polygons); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get("vertex_index",vi); vi=vi.reshape(-1,3); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get("co",co); co=co.reshape(-1,3); no=np.empty_like(co); me.vertices.foreach_get("normal",no.ravel()) if False else None
    no=np.array([v.normal[:] for v in me.vertices],np.float32); T=co[vi]; lo=T.min(1); hi=T.max(1); fnn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fnn/=np.maximum(np.linalg.norm(fnn,axis=1),1e-12)[:,None]
    for s,sd in((-1,"left"),(1,"right")):
        q=(hi[:,0]>c[0]-wd/2)&(lo[:,0]<c[0]+wd/2)&(hi[:,2]>c[1]-ht/2)&(lo[:,2]<c[1]+ht/2)&(fnn[:,1]*s>.45)&(T[:,:,1].mean(1)*s>ylim); u,inv=np.unique(vi[q],return_inverse=True); inv=inv.reshape(-1,3)
        o=obj(name+"_"+sd,co[u]+no[u]*off,[tuple(int(a) for a in f_) for f_ in inv],m,sharp=180); L=o.data.uv_layers.new(name="UVMap")
        for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; a=(v.x-c[0])/wd+.5; L.data[l.index].uv=(a if s<0 else 1-a,(v.z-c[1])/ht+.5)
LOGO=texmat("decal_logo","logo.png",.3,0,alpha=True,ext='EXTEND',coat=1); BADGE=texmat("decal_badge","badge.png",.35,.2,alpha=True,ext='EXTEND')
decal("paint","logo",LOGO,(-.198,.2625),.1389,.0782,.08); exec(open("frame.py").read()); decal("panels","badge",BADGE,(.293,.0800),.0700,.0700,.12,.0006)
# ---------- ambient occlusion: textures for the body, vertex colours for the rest, a contact shadow for the floor
if not DRAFT:
  exec(open("bake.py").read())
