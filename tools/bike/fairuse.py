# Puts the painted parts on the fitted surface from fair.py: positions and, more important for gloss, exact normals.
_fz=np.load(bpy.path.abspath("//fair.npz"))
def _bs(t): return np.stack([(1-t)**3,3*t**3-6*t**2+4,-3*t**3+3*t**2+3*t+1,t**3],1)/6
def fsurf(k,u,v):
    G=_fz[k]; m=_fz[k+"_m"]; n=len(G); lim=m[6]; h=2*lim/(n-1); a=np.clip((u+lim)/h,1,n-3.001); b=np.clip((v+lim)/h,1,n-3.001); i,j=a.astype(int),b.astype(int); A,B=_bs(a-i),_bs(b-j); r=sum(A[:,p]*B[:,q]*G[i+p-1,j+q-1] for p in range(4) for q in range(4))
    th=np.hypot(u,v)+1e-9; d=np.stack([np.sin(th)*u/th,np.sin(th)*v/th,np.cos(th)],1); return m[:3]+d*m[3:6]*r[:,None]
def fair_eval(k,p):
    m=_fz[k+"_m"]; d=(p-m[:3])/m[3:6]; d=d/np.linalg.norm(d,axis=1)[:,None]; th=np.arccos(np.clip(d[:,2],-1,1)); h=np.maximum(np.hypot(d[:,0],d[:,1]),1e-9); u,v=th*d[:,0]/h,th*d[:,1]/h; e=.006
    n=np.cross(fsurf(k,u+e,v)-fsurf(k,u-e,v),fsurf(k,u,v+e)-fsurf(k,u,v-e)); n/=np.linalg.norm(n,axis=1)[:,None]; return fsurf(k,u,v),n,th
def _get(o): c=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get("co",c); return c.reshape(-1,3).astype(float)
ss_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fair_apply(o,k,move=True,z0=.199,z1=.209,keep=None,lift=None):
    m=o.data; p=_get(o); s,n,th=fair_eval(k,p); w=ss_(z0,z1,p[:,2])*(1-ss_(1.60,1.68,th)); vn=np.empty(len(p)*3,np.float32); m.vertices.foreach_get("normal",vn); vn=vn.reshape(-1,3); w=w*(np.einsum("ij,ij->i",vn,n)>.3); wp=w if keep is None else w*~keep
    if move:
        dl=s-p; q=p+dl*wp[:,None]
        if lift is not None: q=s+n*lift[:,None]
        m.vertices.foreach_set("co",q.astype(np.float32).ravel()); m.update(); m.vertices.foreach_get("normal",_t:=np.empty(len(p)*3,np.float32)); vn=_t.reshape(-1,3); print("INFO fair",o.name,"moved mm median %.2f max %.2f"%(np.median(np.linalg.norm(dl,axis=1)[wp>.5])*1030,(np.linalg.norm(dl,axis=1)*wp).max()*1030))
    nn=vn*(1-w)[:,None]+n*w[:,None]; nn/=np.linalg.norm(nn,axis=1)[:,None]; m.polygons.foreach_set("use_smooth",np.ones(len(m.polygons),bool)); m.normals_split_custom_set_from_vertices(nn.astype(np.float32)); m.update()
def refine(o,L,box):      # split long edges so big flat triangles can follow the curve
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if box(v.co)],dist=1e-5)      # weld first, or splitting opens pinholes along the seams
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().x>.40 and f.calc_center_median().z<.197 and f.normal.z>.8],context='FACES')      # flat scrap lying on the frame rail
    for _ in range(4):
        es=[e for e in bm.edges if e.calc_length()>L and box(e.verts[0].co)]
        if not es: break
        bmesh.ops.subdivide_edges(bm,edges=es,cuts=1,use_grid_fill=False); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3])
    bm.to_mesh(o.data); bm.free(); o.data.update(); print("INFO refined",o.name,len(o.data.polygons))
# --- tank: a clean, even skin over the fitted surface, with the rolled seam along its bottom edge
zl=lambda x:.1925+.033*x                         # height of the seam's widest point, rising to the back
NP,NT=360,104; ph=np.arange(NP)*2*pi/NP; cu,su=np.cos(ph),np.sin(ph); lo_,hi_=np.full(NP,.6),np.full(NP,1.66)
for _ in range(30):                              # where each spoke of the grid meets the seam
    md=(lo_+hi_)/2; q=fsurf("tank",md*cu,md*su); up=q[:,2]>zl(q[:,0])+.0095; lo_=np.where(up,md,lo_); hi_=np.where(up,hi_,md)
tm=lo_; R_=[];N_=[]
for r_ in np.linspace(0,1,NT)[1:]:
    q=fsurf("tank",tm*r_*cu,tm*r_*su); _,n,_=fair_eval("tank",q); R_.append(q); N_.append(n)
B=R_[-1]; h=N_[-1].copy(); h[:,2]=0; h/=np.linalg.norm(h,axis=1)[:,None]
sm=lambda a,k:np.real(np.fft.ifft(np.fft.fft(a,axis=0)*np.exp(-(np.fft.fftfreq(NP)*NP/k)**2)[:,None],axis=0)); h=sm(h,40); h/=np.linalg.norm(h,axis=1)[:,None]
LP=[(.0001,-.0010),(.0003,-.0017),(.0010,-.0021),(.0026,-.0023),(.0033,-.0026),(.0037,-.0033),(.0040,-.0060),(.0040,-.0112),(.0036,-.0126),(.0026,-.0135),(.0008,-.0139),(-.0040,-.0144),(-.0090,-.0165),(-.0120,-.0300)]      # a shut groove, a crisp step out, a flat band and a rolled edge
for a,b in LP: R_.append(B+h*a+np.array([0,0,b]))
ap=fsurf("tank",np.zeros(1),np.zeros(1))[0]; V=[ap]+[p for r in R_ for p in r]; nr=len(R_); F=[(0,1+j,1+(j+1)%NP) for j in range(NP)]
F+=[(1+i*NP+j,1+(i+1)*NP+j,1+(i+1)*NP+(j+1)%NP,1+i*NP+(j+1)%NP) for i in range(nr-1) for j in range(NP)]
bot=R_[-1].mean(0); V.append(bot); F+=[(len(V)-1,1+(nr-1)*NP+(j+1)%NP,1+(nr-1)*NP+j) for j in range(NP)]
tk_=obj("tank_new",V,F,PM,sharp=180); tk_.data.polygons[0].normal.z<0 and tk_.data.flip_normals(); tk_.data.update()
UL=tk_.data.uv_layers.new(name="UVMap"); ns_=1+(NT-1)*NP
for p_ in tk_.data.polygons:
    pl=max(p_.vertices)>=ns_
    for li in p_.loop_indices: UL.data[li].uv=(.5,.02 if pl else min(max((tk_.data.vertices[tk_.data.loops[li].vertex_index].co.y+.19)/.38,.01),.99))
import bmesh; bm=bmesh.new(); bm.from_mesh(pt.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.x<.40],context='VERTS'); bm.to_mesh(pt.data); bm.free(); pt.data.update()
bpy.data.objects.remove(ns); bpy.ops.object.select_all(action='DESELECT'); tk_.select_set(True); pt.select_set(True); bpy.context.view_layer.objects.active=pt; bpy.ops.object.join(); print("INFO tank skin",len(pt.data.polygons),"seam z",B[:,2].min().round(3),B[:,2].max().round(3))
refine(pt,.0045,lambda c:c.x>.40)
m=pt.data; p=_get(pt); hm=p[:,0]>.40; vn=np.empty(len(p)*3,np.float32); m.vertices.foreach_get("normal",vn); vn=vn.reshape(-1,3).astype(float)
s1,n1,t1=fair_eval("tank",p); s2,n2,t2=fair_eval("hump",p); d2=np.linalg.norm(s2-p,axis=1); ok=np.einsum("ij,ij->i",vn,n2)>.3
wh=ss_(.190,.200,p[:,2])*(1-ss_(1.62,1.70,t2))*ok*(d2<.010)*hm; wt_=(~hm)*ss_(-.0005,.0005,p[:,2]-zl(p[:,0])-.0094)
m.vertices.foreach_set("co",(p+(s2-p)*wh[:,None]).astype(np.float32).ravel()); m.update(); m.vertices.foreach_get("normal",_v:=np.empty(len(p)*3,np.float32)); vn=_v.reshape(-1,3).astype(float)
nn=vn*(1-wh-wt_)[:,None]+n2*wh[:,None]+n1*wt_[:,None]; nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12; m.polygons.foreach_set("use_smooth",np.ones(len(m.polygons),bool)); m.normals_split_custom_set_from_vertices(nn.astype(np.float32)); m.update(); print("INFO hump moved mm median %.2f"%(np.median(d2[wh>.5])*1030))
