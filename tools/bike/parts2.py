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
fn=[slab(-.086,.074,.092,.050,FBLK),slab(-.031,.080,.096,.078,FBLK),slab(.044,.096,.128,.072,FALU)]
for i in range(10):      # black barrel fins, tapering in towards the crankcase
    k=max(0,(4-i)/4)**1.6; fn.append(slab(-.0665+i*.0075,.1070-.034*k,.1240-.022*k,.0026,FBLK))
for i in range(9): q=min(1,(8-i)/1.5+.35); fn.append(slab(.0090+i*.0082,.1055+.003*q,.150+.010*q,.0026,FALU))
fn.append(slab(.0815,.098,.134,.0045,FALU))
join("cylinder",fn)
# ---------- rear shocks: black springs, cast bodies, gold canisters
for s,T_ in((1,"right"),(-1,"left")):
    T0=Vector((.500,s*.133,.124)); B0=Vector((.652,s*.152,-.187)); d=(B0-T0).normalized(); Lh=(B0-T0).length; at=lambda t:T0+d*t; pv=Vector((-d.z,0,d.x)); pv=(pv-d*pv.dot(d)).normalized(); Y=Vector((0,1,0)); g=[]
    pv=pv if pv.x>0 else -pv
    for c in(T0,B0): g+=[tube("eye",[c-Y*.0135,c+Y*.0135],.0135,ALU,24),tube("bush",[c-Y*.0150,c+Y*.0150],.0070,BLK,16),tube("bolt",[c+Y*s*.013,c+Y*s*.021],.0062,BOLT,6)]
    g.append(tube("head",[at(.006),at(.018),at(.030),at(.052),at(.058)],[.0115,.0150,.0185,.0200,.0195],ALU,32)); g.append(tube("perch",[at(.058),at(.059),at(.064),at(.065)],[.0225,.0238,.0238,.0225],BLK,40))
    g.append(tube("damper",[at(.05),at(.262)],.0128,ALU,24)); n=9.0; t0,t1=.0690,.2540; u=d.orthogonal().normalized(); w=d.cross(u); N=int(n*22)
    g.append(tube("spring",[at(t0+(t1-t0)*(i/N))+(u*math.cos(2*pi*n*i/N)+w*math.sin(2*pi*n*i/N))*.0200 for i in range(N+1)],.0031,SPR,9))
    g.append(tube("perch",[at(.2570),at(.258),at(.2635),at(.2645)],[.0225,.0238,.0238,.0225],ALU,40)); g.append(tube("adj",[at(.2645),at(.2780)],.0190,ALU,14)); g.append(tube("leg",[at(.278),at(.290),at(.330),at(Lh-.008)],[.0165,.0150,.0120,.0110],ALU,28))
    c0=T0+d*.0150+pv*.0725; c1=c0+d*.104
    g.append(tube("can",[c0+d*.008,c0+d*.009,c1-d*.009,c1-d*.008],[.0214,.0226,.0226,.0214],GOLD,40)); g.append(tube("cap",[c0,c0+d*.0015,c0+d*.0090],[.0195,.0212,.0214],ALU,40)); g.append(tube("cap2",[c1-d*.009,c1-d*.002,c1],[.0214,.0212,.0190],BLK,40)); g.append(tube("knob",[c1,c1+d*.006],.0085,BOLT,12))
    g.append(tube("bridge",spl([at(.022),at(.004)+pv*.026,at(-.006)+pv*.050,c0+d*.004]),.0095,ALU,20)); join("shock_"+T_,g)
# ---------- oil cooler
MESH=texmat("cooler_mesh","mesh.png",.45,.25); top=Vector((-.368,0,.150)); bot=Vector((-.338,0,-.012)); ax_=(bot-top); nrm=Vector((ax_.z,0,-ax_.x)).normalized(); nrm=nrm if nrm.x<0 else -nrm
def boxq(hw,a,b,d0,d1,m,name):
    V=[p+nrm*dd+Vector((0,yy,0)) for dd in(d0,d1) for p,yy in((a,-hw),(a,hw),(b,hw),(b,-hw))]; return fixn(obj(name,V,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m,False))
co_=[boxq(.074,top,bot,-.010,.0085,BLK,"core")]; e=ax_.normalized()
fr=boxq(.0665,top+e*.008,bot-e*.008,.0085,.0098,MESH,"mesh"); uv_=fr.data.uv_layers.new(name="UVMap")
for l in fr.data.loops: v_=fr.data.vertices[l.vertex_index].co; uv_.data[l.index].uv=(v_.y/.030,v_.z/.030)
co_.append(fr)
for sd in(-1,1):
    co_.append(boxq(.0035,top,bot,-.011,.0105,BLK,"side")); mv(co_[-1],y=sd*.0735)
    for i in range(19): co_.append(rb(top.lerp(bot,(i+.5)/19)+Vector((0,sd*.0800,0)),(.030,.013,.0042),.0012,BLK,basis(nrm)))
for p in(top,bot): co_.append(tube("tank",[p+Vector((0,-.076,0)),p+Vector((0,.076,0))],.0095,BLK,16))
join("oil_cooler",co_)
# ---------- decals: lettering on the tank, badge on the side panels
def decal(src,name,m,c,wd,ht,ylim,off=.0005):
    me=bpy.data.objects[src].data; k=len(me.polygons); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get("vertex_index",vi); vi=vi.reshape(-1,3); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get("co",co); co=co.reshape(-1,3); no=np.empty_like(co); me.vertices.foreach_get("normal",no.ravel()) if False else None
    no=np.array([v.normal[:] for v in me.vertices],np.float32); T=co[vi]; lo=T.min(1); hi=T.max(1); fnn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fnn/=np.maximum(np.linalg.norm(fnn,axis=1),1e-12)[:,None]
    for s,sd in((-1,"left"),(1,"right")):
        q=(hi[:,0]>c[0]-wd/2)&(lo[:,0]<c[0]+wd/2)&(hi[:,2]>c[1]-ht/2)&(lo[:,2]<c[1]+ht/2)&(fnn[:,1]*s>.45)&(T[:,:,1].mean(1)*s>ylim); u,inv=np.unique(vi[q],return_inverse=True); inv=inv.reshape(-1,3)
        o=obj(name+"_"+sd,co[u]+no[u]*off,[tuple(int(a) for a in f_) for f_ in inv],m,sharp=180); L=o.data.uv_layers.new(name="UVMap")
        for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; a=(v.x-c[0])/wd+.5; L.data[l.index].uv=(a if s<0 else 1-a,(v.z-c[1])/ht+.5)
LOGO=texmat("decal_logo","logo.png",.3,0,alpha=True,ext='EXTEND',coat=1); BADGE=texmat("decal_badge","badge.png",.35,.2,alpha=True,ext='EXTEND')
decal("paint","logo",LOGO,(-.198,.2625),.1389,.0782,.08); decal("body","badge",BADGE,(.285,.0880),.0793,.0793,.05,.0009)
# ---------- ambient occlusion: textures for the body, vertex colours for the rest, a contact shadow for the floor
if not DRAFT:
  exec(open("bake.py").read())
