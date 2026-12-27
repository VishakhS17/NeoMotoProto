# panel3.py: the DUKE side panels, drawn as five clean faces that share their folds, instead of patches fitted to the scan.
# Outline measured off both side photos on the ruler (trul.py). Every fold is a real line in the mesh with a tight highlight; the edge folds over into a strip and turns in
from mathutils.geometry import delaunay_2d_cdt as _cdt
for o_ in(SHR,BAND,LIP,WG,SLOT): bpy.data.objects.remove(o_)
Q=dict(f=(-.5805,.1665,.0565),e2=(-.5270,.1905,.1330),d=(-.2610,.2275,.3085),s1=(-.1100,.1690,.2785),b0=(.0150,.0990,.3012),a0=(.0800,.0632,.2680),a=(.0960,.0555,.2520),l=(-.0080,.1160,.0845),n=(-.0230,.1315,.0790),k=(-.3040,.2520,.0895),g2=(-.6010,.1860,-.0045),g=(-.6110,.1775,.0050),ap=(-.2150,.1850,.2230),cm=(.0680,.0835,.2390))
ED={("f","e2"):[(-.5610,.1745,.0885)],("e2","d"):[(-.4870,.2020,.1625),(-.4000,.2125,.2150),(-.3000,.2235,.2830)],("d","s1"):[(-.2360,.2235,.3045),(-.1950,.2120,.2945),(-.1500,.1935,.2842)],("s1","b0"):[(-.0850,.1545,.2785),(-.0300,.1225,.2905)],
 ("b0","a0"):[(.0360,.0815,.3040),(.0480,.0735,.2990),(.0620,.0675,.2860)],("a0","a"):[],("a","l"):[(.0470,.0850,.1630),(.0200,.1010,.1290)],("l","n"):[],("n","k"):[(-.0730,.1500,.0840),(-.1270,.1720,.1065),(-.1670,.1870,.1215),(-.2130,.2050,.1205),(-.2670,.2310,.1070)],
 ("k","g2"):[(-.4000,.2390,.0575),(-.5000,.2140,.0270)],("g2","g"):[],("g","f"):[],("ap","k"):[(-.2500,.2060,.1760),(-.2800,.2310,.1300)],("ap","e2"):[(-.3000,.1880,.1980),(-.4150,.1935,.1640)],("ap","s1"):[(-.1620,.1815,.2540)],("b0","cm"):[],("a0","cm"):[],("cm","n"):[(.0380,.1015,.1900),(.0030,.1205,.1330)]}
LINE={}
for (p,q),mid_ in ED.items():
    c=[Q[p]]+mid_+[Q[q]]; L=sum(np.linalg.norm(np.subtract(c[i+1],c[i])) for i in range(len(c)-1)); LINE[(p,q)]=crv(c,max(2,int(round(L/.0050))))
def seg(p,q): return LINE[(p,q)] if (p,q) in LINE else LINE[(q,p)][::-1]
FACE=dict(strip=(["e2","d","s1","ap"],.4),side=(["s1","b0","cm","n","k","ap"],.9),corner=(["b0","a0","cm"],0),chamfer=(["a0","a","l","n","cm"],0),plate=(["ap","k","g2","g","f","e2"],.5))
VV=[];NN=[];KEY={};FF=[];ACC={}
def key(p): return tuple(np.round(p,6))
def inpoly(P,L):
    x,z=P[:,0],P[:,1]; r=np.zeros(len(P),bool); A=L; Bq=np.roll(L,-1,0)
    for (x0,z0),(x1,z1) in zip(A,Bq):
        c=(z0>z)!=(z1>z); r^=c&(x<(x1-x0)*(z-z0)/((z1-z0) if z1!=z0 else 1e-12)+x0)
    return r
def sdist(P,L):
    A=L;Bq=np.roll(L,-1,0); D=np.full(len(P),9.)
    for a_,b_ in zip(A,Bq): ab=b_-a_; t_=np.clip(((P-a_)@ab)/max(ab@ab,1e-15),0,1); D=np.minimum(D,np.linalg.norm(P-a_-t_[:,None]*ab,axis=1))
    return D
for fn_,(cs,crown) in FACE.items():
    bd=np.vstack([seg(cs[i],cs[(i+1)%len(cs)])[:-1] for i in range(len(cs))]); L=bd[:,[0,2]]; nb=len(L)
    area=.5*np.sum(L[:,0]*np.roll(L[:,1],-1)-np.roll(L[:,0],-1)*L[:,1])
    # a thin row just inside every fold keeps the faces flat right up to the line
    tg=np.roll(L,-1,0)-np.roll(L,1,0); nr=np.stack([-tg[:,1],tg[:,0]],1)*np.sign(area); nr/=np.linalg.norm(nr,axis=1,keepdims=True); half=L+.5*(np.roll(L,-1,0)-L); pts=[L]
    for dd in(.0011,.0040):
        c=np.vstack([L+nr*dd]); k=inpoly(c,L)&(sdist(c,L)>dd*.72); pts.append(c[k])
    h=.0068; X,Z=np.meshgrid(np.arange(L[:,0].min(),L[:,0].max(),h),np.arange(L[:,1].min(),L[:,1].max(),h*.866)); X[1::2]+=h/2; g_=np.stack([X.ravel(),Z.ravel()],1); g_=g_[inpoly(g_,L)]; pts.append(g_[sdist(g_,L)>.0078]); P=np.vstack(pts)
    r_=_cdt([_V((float(x),float(z))) for x,z in P],[(i,(i+1)%nb) for i in range(nb)],[list(range(nb)) if area>0 else list(range(nb))[::-1]],1,1e-7); P2=np.array([v[:] for v in r_[0]]); T=[tuple(f) for f in r_[2] if len(f)==3]; org=[o__[0] if o__ else -1 for o__ in r_[3]]
    m=len(P2); yb=np.full(m,np.nan)
    for i,o__ in enumerate(org):
        if 0<=o__<nb: yb[i]=bd[o__,1]
    W_=np.zeros((m,m)); Ar=np.zeros(m)
    for tri in T:
        for q_ in range(3):
            i,j,k=tri[q_],tri[(q_+1)%3],tri[(q_+2)%3]; u_,v_=P2[i]-P2[k],P2[j]-P2[k]; cr=abs(u_[0]*v_[1]-u_[1]*v_[0]); ct=np.clip((u_@v_)/max(cr,1e-12),-2,8)*.5; W_[i,j]+=ct; W_[j,i]+=ct; Ar[i]+=cr/6
    Lp=np.diag(W_.sum(1))-W_; fx=~np.isnan(yb); fr=~fx; yb[fr]=np.linalg.solve(Lp[np.ix_(fr,fr)],crown*Ar[fr]-Lp[np.ix_(fr,fx)]@yb[fx]); P3=np.stack([P2[:,0],yb,P2[:,1]],1)
    for i,o__ in enumerate(org):
        if 0<=o__<nb: P3[i]=bd[o__]
    N=np.zeros((m,3))
    for tri in T:
        a_,b_,c_=P3[list(tri)]; n_=np.cross(b_-a_,c_-a_); n_=n_ if n_[1]>0 else -n_
        for i in tri: N[i]+=n_
    N/=np.linalg.norm(N,axis=1,keepdims=True); ids=[]
    for i in range(m):
        kk=key(P3[i]) if fx[i] else (fn_,i)
        if kk not in KEY: KEY[kk]=len(VV); VV.append(P3[i]); NN.append(np.zeros(3))
        ids.append(KEY[kk]); NN[ids[-1]]=NN[ids[-1]]+N[i]
    for tri in T:
        a_,b_,c_=P3[list(tri)]; w=np.cross(b_-a_,c_-a_)[1]; tri=tri if w>0 else tri[::-1]; FF.append(tuple(ids[i] for i in tri))
    print("INFO face",fn_,len(T),"y",round(float(P3[:,1].min()),3),round(float(P3[:,1].max()),3))
VV=np.array(VV); NN=np.array(NN); NN/=np.linalg.norm(NN,axis=1,keepdims=True); FL_=len(FF)
# the edge: folds over into a strip (wide at the front corner, thin beside the tank), then turns down
RIM=["f","e2","d","s1","b0","a0","a","l","n","k","g2","g"]; OUT=np.vstack([seg(RIM[i],RIM[(i+1)%len(RIM)])[:-1] for i in range(len(RIM))]); no=len(OUT); cum=np.cumsum([0]+[len(seg(RIM[i],RIM[(i+1)%len(RIM)]))-1 for i in range(len(RIM))]); at=dict(zip(RIM,cum))
tg=np.roll(OUT,-1,0)-np.roll(OUT,1,0); IN_=np.stack([tg[:,2],0*tg[:,0],-tg[:,0]],1); IN_/=np.linalg.norm(IN_,axis=1,keepdims=True); IN_*=np.sign(((np.array([-.2,0,.15])-OUT)*IN_).sum(1).sum())
xs=[-.5805,-.527,-.40,-.300,-.262,-.236,-.195,-.150,-.110,-.03,.036,.096]; top=np.arange(no)<=at["a"]; wd=np.where(top,np.interp(OUT[:,0],xs,[.0040,.0090,.0140,.0175,.0200,.0185,.0125,.0075,.0058,.0050,.0050,.0045]),.0040); up=np.where(top,np.interp(OUT[:,0],xs,[.0006,.0025,.0050,.0078,.0095,.0085,.0040,.0012,.0003,0,0,0]),0)
oid=np.array([KEY[key(p)] for p in OUT]); PN=NN[oid].copy(); INS=np.cross(PN,np.roll(OUT,-1,0)-np.roll(OUT,1,0)); INS/=np.linalg.norm(INS,axis=1,keepdims=True); INS*=np.sign((INS*IN_).sum(1,keepdims=True))      # the way in along the panel itself, so the turned-in edge never cuts through it
z0=0*wd; INE=OUT+np.stack([z0,-wd,up],1); bdir=(INE-OUT)/np.linalg.norm(INE-OUT,axis=1,keepdims=True)
rows=[OUT,OUT+bdir*.0011-IN_*.0002,INE-bdir*.0009,INE+INS*.0009-np.array([0,.0001,0]),INE+INS*.0090-np.array([0,.0010,0])]
def rn(a_,b_): t_=np.roll(OUT,-1,0)-np.roll(OUT,1,0); n_=np.cross(t_,b_-a_); n_/=np.linalg.norm(n_,axis=1,keepdims=True); return n_
bn=rn(rows[1],rows[2]); bn*=np.sign((bn*-IN_).sum(1,keepdims=True)); dn=rn(rows[3],rows[4]); dn*=np.sign((dn*np.array([0,-1,0])).sum(1,keepdims=True))
NN[oid]=NN[oid]+bn; NN[oid]/=np.linalg.norm(NN[oid],axis=1,keepdims=True)
BV=np.vstack([OUT]+rows[1:]); BN=np.vstack([NN[oid],bn,bn,dn,dn]); BF=[]
for r0 in range(4):
    for i in range(no): BF.append((r0*no+i,r0*no+(i+1)%no,(r0+1)*no+(i+1)%no,(r0+1)*no+i))
def both(name,V_,N_,F_,m_):      # right side as drawn, left side mirrored, with the directions given
    V_=np.array(V_); N_=np.array(N_); nv=len(V_); F2=[]
    for f in F_:
        p=V_[list(f)]; n_=np.cross(p[1]-p[0],p[2]-p[0]); f=tuple(f) if n_@N_[list(f)].sum(0)>0 else tuple(f)[::-1]; F2.append(f)
    A=np.vstack([V_,V_*(1,-1,1)]); G_=F2+[tuple(i+nv for i in f)[::-1] for f in F2]; me=bpy.data.meshes.new(name); me.from_pydata(A.tolist(),[],G_); me.update(); me.materials.append(m_); o=bpy.data.objects.new(name,me); col.objects.link(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.vstack([N_,N_*(1,-1,1)]).tolist()); return o
SHR=both("shroud",VV,NN,FF,P_); BAND=both("shroud_band",BV,BN,BF,P_)
# dark back of the panel, kept clear of the edge
near=np.clip(np.array([np.linalg.norm(OUT-v,axis=1).min() for v in VV])/.0120,0,1)[:,None]; used=list(FF);      # the dark back runs right out to the edge and thins there, so its border is never ragged
ii=sorted({i for f in used for i in f}); rm={i:j for j,i in enumerate(ii)}
BACK=both("panel_back",VV[ii]-NN[ii]*(.0010+.0024*near[ii]),-NN[ii],[tuple(rm[i] for i in f) for f in used],K_)
# the line the tank follows: the inner edge of the strip
TOPI=INE[at["d"]:at["a"]+1]; inn_at=lambda x:np.array([np.interp(x,TOPI[:,0],TOPI[:,k]) for k in range(3)])
# black insert between the strip and the tank: one flat face from under the strip
wi=rows[4][:at["s1"]-6]; inn=[(-.1500,.1100,.2860),(-.2130,.1400,.2960),(-.3000,.1330,.2620),(-.4250,.1480,.1760),(-.5000,.1540,.1120),(-.5700,.1560,.0550)]; ow=crv([tuple(p) for p in wi[::-1]],56); iw=crv(inn,56); WG=skin_("tank_wing",[ow,ow*.5+iw*.5+(0,0,-.0015),iw],DOT,56,6)
_m=WG.data; _u=_m.uv_layers.get("UVMap") or _m.uv_layers.new(name="UVMap")
for p in _m.polygons:
    for l in p.loop_indices: c=_m.vertices[_m.loops[l].vertex_index].co; _u.data[l].uv=((c.x*.86-c.z*.51)/.0085,abs(c.y)*1.15/.0085)
_bv=_B.FromPolygons([v.co.copy() for v in SHR.data.vertices],[tuple(p.vertices) for p in SHR.data.polygons]); SLOT=ribbon("vent",[[on_(_bv,*(a*(1-u)+b*u),1,.0007) for a,b in zip(_L,_Rr)] for u in(0,.36,1)],M_["case_hole"] if "case_hole" in M_ else M_["trim"])
# black seal behind the joint: from under the strip, in below the tank and round the corner by the seat, so no daylight shows through
_g=rows[4][at["d"]+4:at["a"]+3]; _g0=rows[3][at["d"]+4:at["a"]+3]; _k=np.clip((_g[:,0:1]-.02)/.05,0,1); _w=np.clip(np.arange(len(_g))/9,.22,1)[:,None]*np.clip(np.arange(len(_g))[::-1]/9,.22,1)[:,None]; SEAL=ribbon("shut_seal",[_g0*.65+_g*.35+(0,-.0004,0),_g0*.45+_g*.55+np.array([0,-.0060,-.0010]),_g+np.array([0,-.0200,-.0060])*(1-.25*_k)*_w,_g+np.array([0,-.0330,-.0240])*(1-.25*_k)*_w],K_)
print("INFO panel3 built")
