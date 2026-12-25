# ---------- cylinder: separate cooling fins (polished head, black barrel), leaning forward like the engine
cx=-.106; TL=math.tan(math.radians(10))
def slab(w,hx,hy,t,m,inset=.0011,e=2.6,n=112):
    V=[];F=[]
    for dz,ins in((-t/2,inset),(-t/2+inset*.8,0),(t/2-inset*.8,0),(t/2,inset)):
        for i in range(n):
            a=2*pi*i/n; c,s=math.cos(a),math.sin(a); X=(hx-ins)*math.copysign(abs(c)**(2/e),c); Y=(hy-ins)*math.copysign(abs(s)**(2/e),s); V.append((cx+X,Y,w+dz+X*TL))
    for k in range(3):
        for i in range(n): j=(i+1)%n; F.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    F+=[tuple(range(n))[::-1],tuple(range(3*n,4*n))]; return fixn(obj("fin",V,F,m,sharp=40))
fn=[slab(-.045,.098,.112,.090,FBLK),slab(.026,.106,.136,.064,FALU)]
for i in range(10): fn.append(slab(-.0835+i*.0079,.1085+.0006*i,.1235+.0008*i,.0026,FBLK))
for i in range(8): q=min(i,7-i)/3.5; fn.append(slab(-.0005+i*.0080,.1165+.004*min(1,q*2),.150+.012*min(1,q*2),.0027,FALU))
fn.append(slab(.0635,.108,.140,.0045,FALU))
join("cylinder",fn)
# ---------- rear shocks: black springs, cast bodies, gold canisters
for s,T_ in((1,"right"),(-1,"left")):
    T0=Vector((.487,s*.133,.128)); B0=Vector((.672,s*.152,-.187)); d=(B0-T0).normalized(); Lh=(B0-T0).length; at=lambda t:T0+d*t; pv=Vector((-d.z,0,d.x)); pv=(pv-d*pv.dot(d)).normalized(); Y=Vector((0,1,0)); g=[]
    pv=pv if pv.x>0 else -pv
    for c in(T0,B0): g+=[tube("eye",[c-Y*.0135,c+Y*.0135],.0135,ALU,24),tube("bush",[c-Y*.0150,c+Y*.0150],.0070,BLK,16),tube("bolt",[c+Y*s*.013,c+Y*s*.021],.0062,BOLT,6)]
    g.append(tube("head",[at(.006),at(.018),at(.030),at(.052),at(.058)],[.0115,.0150,.0185,.0200,.0195],ALU,32)); g.append(tube("perch",[at(.058),at(.059),at(.064),at(.065)],[.0225,.0238,.0238,.0225],BLK,40))
    g.append(tube("damper",[at(.05),at(.262)],.0118,BLK,24)); n=9.0; t0,t1=.0690,.2540; u=d.orthogonal().normalized(); w=d.cross(u); N=int(n*22)
    g.append(tube("spring",[at(t0+(t1-t0)*(i/N))+(u*math.cos(2*pi*n*i/N)+w*math.sin(2*pi*n*i/N))*.0192 for i in range(N+1)],.0034,SPR,9))
    g.append(tube("perch",[at(.2570),at(.258),at(.2635),at(.2645)],[.0225,.0238,.0238,.0225],ALU,40)); g.append(tube("adj",[at(.2645),at(.2780)],.0190,ALU,14)); g.append(tube("leg",[at(.278),at(.290),at(.330),at(Lh-.008)],[.0165,.0150,.0120,.0110],ALU,28))
    c0=T0+d*.018+pv*.0475; c1=c0+d*.108
    g.append(tube("can",[c0+d*.008,c0+d*.009,c1-d*.009,c1-d*.008],[.0212,.0222,.0222,.0212],GOLD,40)); g.append(tube("cap",[c0,c0+d*.0015,c0+d*.0090],[.0195,.0212,.0214],ALU,40)); g.append(tube("cap2",[c1-d*.009,c1-d*.002,c1],[.0214,.0212,.0190],BLK,40)); g.append(tube("knob",[c1,c1+d*.006],.0085,BOLT,12))
    g.append(tube("bridge",[at(.030),at(.030)+pv*.030],[.0120,.0105],ALU,20)); join("shock_"+T_,g)
# ---------- oil cooler
MESH=texmat("cooler_mesh","mesh.png",.45,.25); top=Vector((-.413,0,.112)); bot=Vector((-.373,0,-.046)); ax_=(bot-top); nrm=Vector((ax_.z,0,-ax_.x)).normalized(); nrm=nrm if nrm.x<0 else -nrm
def boxq(hw,a,b,d0,d1,m,name):
    V=[p+nrm*dd+Vector((0,yy,0)) for dd in(d0,d1) for p,yy in((a,-hw),(a,hw),(b,hw),(b,-hw))]; return fixn(obj(name,V,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m,False))
co_=[boxq(.074,top,bot,-.010,.0085,BLK,"core")]; e=ax_.normalized()
fr=boxq(.0665,top+e*.008,bot-e*.008,.0085,.0098,MESH,"mesh"); uv_=fr.data.uv_layers.new(name="UVMap")
for l in fr.data.loops: v_=fr.data.vertices[l.vertex_index].co; uv_.data[l.index].uv=(v_.y/.030,v_.z/.030)
co_.append(fr)
for sd in(-1,1): co_.append(boxq(.0035,top,bot,-.011,.0115,FALU,"side")); mv(co_[-1],y=sd*.0745)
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
decal("paint","logo",LOGO,(-.198,.2455),.1389,.0782,.08); decal("body","badge",BADGE,(.282,.0715),.0793,.0793,.05,.0009)
# ---------- ambient occlusion: textures for the body, vertex colours for the rest, a contact shadow for the floor
p_=bpy.context.preferences.addons['cycles'].preferences; p_.compute_device_type='OPTIX'; p_.get_devices()
for d_ in p_.devices: d_.use=d_.type=='OPTIX'
sc.render.engine='CYCLES'; sc.cycles.device='GPU'; sc.world=sc.world or bpy.data.worlds.new("w"); sc.world.light_settings.distance=.22
for o in bpy.data.objects: o.hide_render=o.type!='MESH' or o.name.startswith(("logo","badge","dial","headlight_led")) or o.name=="tmp"
def sel(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
FL=obj("floor",[(-1.225,-.6,-.5603),(1.225,-.6,-.5603),(1.225,.6,-.5603),(-1.225,.6,-.5603)],[(0,1,2,3)],BLK.copy(),False); FL.data.materials[0].name="floor"; L=FL.data.uv_layers.new(name="UVMap")
for l,uv_ in zip(L.data,((0,0),(1,0),(1,1),(0,1))): l.uv=uv_
def bakeimg(o,m,w,h,s,f):
    im=bpy.data.images.new("ao",w,h); im.colorspace_settings.name='Non-Color'; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im
    for n_ in m.node_tree.nodes: n_.select=False
    t.select=True; m.node_tree.nodes.active=t; sc.cycles.samples=s; sel(o); bpy.ops.object.bake(type='AO',margin=5); im.filepath_raw=bpy.path.abspath("//tex/"+f); im.file_format='PNG'; im.save(); m.node_tree.nodes.remove(t); print("INFO baked",f,flush=True)
bd=bpy.data.objects['body']; bakeimg(bd,bd.data.materials[0],2048,2048,96,"ao.png"); sc.world.light_settings.distance=.34; bakeimg(FL,FL.data.materials[0],1024,502,256,"floor.png"); sc.world.light_settings.distance=.22; bpy.data.objects.remove(FL)
sc.cycles.samples=48
for o in [o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(("paint","wheel","cylinder","shock","oil","fuel","header","silencer","chain","headlight"))]:
    if o.name=="headlight_led": 
        continue
    a_=o.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=a_; o.data.color_attributes.render_color_index=0; sel(o); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); q[:,:3]=.22+.78*np.clip(q[:,:3],0,1); q[:,3]=1; a_.data.foreach_set("color",q.ravel())
print("INFO vertex AO done")
