# facet.py: turns a chipped scan into clean panels. You name the real corners and edges; each face between them becomes one fair surface, and the edges come out crisp with a thin rounded highlight.
import bpy,bmesh,math,numpy as np
from mathutils import Vector as _V
from mathutils.geometry import delaunay_2d_cdt as _cdt
from mathutils.bvhtree import BVHTree as _B
_DIR={"R":((0,1,0),(1,0,0),(0,0,1)),"T":((0,0,1),(1,0,0),(0,1,0)),"F":((-1,0,0),(0,1,0),(0,0,1)),"B":((1,0,0),(0,1,0),(0,0,1))}
def frame_(d):
    if isinstance(d,str): return [np.array(q,float) for q in _DIR[d]]
    d=np.array(d,float); d/=np.linalg.norm(d); u=np.array((1.,0,0)) if abs(d[0])<.8 else np.array((0,1.,0)); u-=d*(u@d); u/=np.linalg.norm(u); v=np.cross(d,u); v=v if v[2]>-1e-9 else -v; return [d,u,v]
import subprocess,pickle,struct
_W=None
def _ask(f,*a):
    global _W
    if _W is None: _W=subprocess.Popen(["C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe","solver.py"],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    b=pickle.dumps((f,a)); _W.stdin.write(struct.pack("Q",len(b))+b); _W.stdin.flush(); n=struct.unpack("Q",_W.stdout.read(8))[0]; return pickle.loads(_W.stdout.read(n))
_SNAP={o.name:_B.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]) for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('scan_')}      # the scan as it was, however much gets cleared later
class Facets:
    def __init__(s,src,both=True,lip=.006,h=.006,fil=.0011):
        s.bv=[_SNAP[o.name] if o.name in _SNAP else _B.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]) for o in src]; s.both=both; s.P={}; s.E={}; s.F=[]; s.lip=lip; s.h=h; s.fil=fil
    def hits(s,p,d):      # every surface along the ray, from outside in
        out=[]
        for t in s.bv:
            q=_V(p); 
            for _ in range(8):
                r=t.ray_cast(q,-_V(d))
                if r[0] is None: break
                out.append(float(np.dot(r[0],d))); q=r[0]-_V(d)*2e-4
        return out
    def samp(s,fr,u,v,w0=None,tol=.03):
        d,U,W=fr; w=[]
        for m in((1,-1) if s.both else (1,)):
            k=np.array((1,m,1)); p=(U*u+W*v+d*1.5)*k; w+= [x for x in [s._pick(s.hits(p,d*k),w0,tol)] if x is not None]
        return float(np.mean(w)) if w else None
    def _pick(s,h,w0,tol):
        if not h: return None
        if w0 is None: return max(h)
        b=min(h,key=lambda x:abs(x-w0)); return b if abs(b-w0)<tol else None
    def pts(s,view,**k):      # corners seen in a view: R (x,z), T (x,y), F/B (y,z); three numbers are the exact place
        for n,c in k.items(): s.P[n]=(view,c)
    def edge(s,a,b,via=(),view="R",deg=3,smooth=True,near=None,tol=.02,soft=False,own=True):
        s.E[(a,b)]=dict(via=list(via),view=view,deg=deg,smooth=smooth,near=near,tol=tol,soft=soft,own=own)
    def patch(s,name,loop,mat,view="R",ell=.014,tol=.06,plain=False,h=None,flat=0,data=True,holes=()): s.F.append(dict(name=name,loop=loop,mat=mat,view=view,ell=ell,tol=tol,plain=plain,h=h or s.h,flat=flat,data=data,holes=list(holes)))
    def _c3(s,n):
        view,c=s.P[n]
        if len(c)==3: return np.array(c,float)
        d,U,W=frame_(view); w=[s.samp((d,U,W),c[0]+a,c[1]+b) for a in(0,.006,-.006) for b in(0,.006,-.006)]; w=[x for x in w if x is not None]; w=max(w) if w else None
        if w is None: raise ValueError(f"no surface under point {n} {c}")
        return U*c[0]+W*c[1]+d*w
    def _curve(s,C,h,smooth):
        C=[np.array(c,float) for c in C]
        if smooth and len(C)>2:
            Q=[C[0]*2-C[1]]+C+[C[-1]*2-C[-2]]; out=[]
            for i in range(1,len(Q)-2):
                a,b,c,d=Q[i-1:i+3]; t=np.linspace(0,1,24,endpoint=False)[:,None]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            L=np.vstack(out+[C[-1][None]])
        else: L=np.array(C)
        q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; n=max(1,int(round(q[-1]/h))); T=np.linspace(0,q[-1],n+1)
        if not smooth:      # keep the corners of a straight-sided line
            for z in q[1:-1]: T[np.argmin(abs(T-z))]=z
        return np.stack([np.interp(T,q,L[:,k]) for k in range(L.shape[1])],1)
    def _edges(s):
        s.C={n:s._c3(n) for n in s.P}
        for (a,b),e in s.E.items():
            if e["via"] and len(e["via"][0])==3 or all(len(s.P[k][1])==3 for k in(a,b)) and not e["via"]: e["p"]=s._curve([s.C[a]]+e["via"]+[s.C[b]],s.h,e["smooth"]); e["fix"]=True; continue
            d,U,W=frame_(e["view"]); A,B=s.C[a],s.C[b]; L=s._curve([(A@U,A@W)]+e["via"]+[(B@U,B@W)],s.h,e["smooth"]); wa,wb=A@d,B@d; n=len(L); t=np.linspace(0,1,n); w0=wa+(wb-wa)*t
            g_=np.gradient(L,axis=0); g_/=np.maximum(np.linalg.norm(g_,axis=1),1e-12)[:,None]; g_=np.stack([-g_[:,1],g_[:,0]],1)*.0055      # look a little to both sides: right on an edge the scan is rounded off
            w=[(lambda z:max(z) if z else None)([x for x in[s.samp((d,U,W),*(q+o*k),e["near"],e["tol"]) for k in(1,-1)] if x is not None]) for q,o in zip(L,g_)]; k=np.array([x is not None for x in w]); y=np.array([x if x is not None else 0 for x in w])
            if k.sum()>e["deg"]+3 and n>4:
                T=np.stack([t**j for j in range(e["deg"]+1)],1); g=k.astype(float)
                for _ in range(12): cf=np.linalg.lstsq(T*g[:,None],y*g,rcond=None)[0]; g=k/np.maximum(1,abs(y-T@cf)/.0012)
                f=T@cf
            else: f=w0
            e["p"]=L[:,:1]*U+L[:,1:2]*W+f[:,None]*d; e["fix"]=False
    def _corners(s,move=True):      # edges that meet must meet in one point
        acc={}
        for (a,b),e in s.E.items(): acc.setdefault(a,[]).append((e["p"][0],e["fix"],e.get("wt",1))); acc.setdefault(b,[]).append((e["p"][-1],e["fix"],e.get("wt",1)))
        for n,q in acc.items(): fx=[(p,1) for p,f,_ in q if f] or [(p,w) for p,_,w in q]; s.C[n]=np.array(s.P[n][1],float) if len(s.P[n][1])==3 else np.average([p for p,_ in fx],axis=0,weights=[w for _,w in fx])
        for (a,b),e in s.E.items(): t=np.linspace(0,1,len(e["p"]))[:,None]; e["p"]=e["p"]+(s.C[a]-e["p"][0])*(1-t)+(s.C[b]-e["p"][-1])*t
    def _loop(s,L):
        ids=[];P=[];S=[]
        for a,b in zip(L,L[1:]+L[:1]):
            k=(a,b) if (a,b) in s.E else (b,a); p=s.E[k]["p"]; r=range(len(p)-1) if k==(a,b) else range(len(p)-1,0,-1)
            for i in r: ids.append((k,i) if 0<i<len(p)-1 else ("c",k[0] if i==0 else k[1])); P.append(p[i]); S.append(s.E[k]["soft"])
        return ids,np.array(P),S
    def _mesh(s,f):
        d,U,W=frame_(f["view"]); ids=[];B=[];soft=[];nx=[];rg=[]; h=f["h"]
        for li,L in enumerate([f["loop"]]+f["holes"]):
            a_,p_,s_=s._loop(L); o=len(ids); n=len(a_); ids+=a_; B.append(p_); soft+=s_; nx+=[o+(i+1)%n for i in range(n)]; b=np.stack([p_@U,p_@W],1); ar=.5*np.sum(b[:,0]*np.roll(b[:,1],-1)-np.roll(b[:,0],-1)*b[:,1]); sg=(1 if ar>0 else -1)*(1 if li==0 else -1)
            e=np.roll(b,-1,0)-b; e/=np.maximum(np.linalg.norm(e,axis=1),1e-12)[:,None]; nn=np.stack([-e[:,1],e[:,0]],1)*sg; m=nn+np.roll(nn,1,0); m/=np.maximum((m*m).sum(1)/2,.35)[:,None]; so=np.array(s_); rg.append((b+m*s.fil)[~(so&np.roll(so,1))])
        B=np.vstack(B); b=np.stack([B@U,B@W],1); n=len(b); ring=np.vstack(rg); soft=np.array(soft); nx=np.array(nx)
        lo,hi=b.min(0),b.max(0); g=[(x+(j%2)*h/2,y) for j,y in enumerate(np.arange(lo[1],hi[1],h*.866)) for x in np.arange(lo[0],hi[0],h)]; g=np.array(g) if g else np.zeros((0,2))
        def ins(q):
            c=np.zeros(len(q),bool)
            for i in range(n): x0,y0=b[i]; x1,y1=b[nx[i]]; k=(y0>q[:,1])!=(y1>q[:,1]); c^=k&(q[:,0]<x0+(q[:,1]-y0)/(y1-y0 if y1!=y0 else 1e-12)*(x1-x0))
            return c
        def dist(q,skip=False):
            r=np.full(len(q),9.)
            for i in range(n):
                if skip and soft[i]: continue
                a=b[i]; v=b[nx[i]]-a; t=np.clip(((q-a)@v)/max(v@v,1e-18),0,1); r=np.minimum(r,np.linalg.norm(q-a-t[:,None]*v,axis=1))
            return r
        ring=ring[ins(ring)&(dist(ring)>s.fil*.6)]; g=g[ins(g)]; g=g[dist(g)>h*.55] if len(g) else g; Q=np.vstack([b,ring,g]); vo,_,fo,orig,_,_=_cdt([_V(q) for q in Q],[(i,int(nx[i])) for i in range(n)],[],1,1e-7)
        vo=np.array([v[:] for v in vo]); o=[(min(x) if x else -1) for x in orig]; T=np.array([t for t in fo]); cen=vo[T].mean(1); T=T[ins(cen)]; nb=len(b); 
        new=np.full(len(vo),-1); bi=[-1]*len(vo)
        for i,x in enumerate(o): bi[i]=x if 0<=x<nb else -1
        ringn=np.array([nb<=x<nb+len(ring) for x in o]); return dict(ids=ids,B=B,bi=np.array(bi),q=vo,T=T,ring=ringn,hd=(np.min([np.linalg.norm(vo-h_,axis=1) for h_ in b[len(s._loop(f["loop"])[0]):]],axis=0) if f["holes"] else np.full(len(vo),9.)),dist=dist(vo,True),fr=(d,U,W),nx=nx)
    def _solve(s,f,M,fixed):
        q,T,bi=M["q"],M["T"],M["bi"]; n=len(q); d,U,W=M["fr"]; inn=bi<0; bw=np.zeros(n); bw[~inn]=(M["B"]@d)[bi[~inn]]; w0=_ask("harm",q,T,inn,bw)
        if "hit" not in M: M["hit"]=[[] if (M["dist"][i]<.0045 or M["hd"][i]<.012 or not f["data"]) else [[float(x) for x in s.hits((U*q[i][0]+W*q[i][1]+d*1.5)*k,d*k)] for k in([np.array((1,m,1)) for m in((1,-1) if s.both else (1,))])] for i in range(n)]
        def pick(w,tol): return np.array([(lambda z:np.mean(z) if z else np.nan)([x for x in[s._pick(h,w[i],tol) for h in M["hit"][i]] if x is not None]) for i in range(n)])
        w=w0
        for tol in((f["tol"],.02,.008) if f["data"] else ()): M["s"]=pick(w,tol); w,M["res"]=_ask("fair",q,T,inn,bw,M["s"],f["ell"],w,fixed)
        if f["data"]: return w
        M["s"]=np.full(n,np.nan)
        w,M["res"]=_ask("fair",q,T,inn,bw,M["s"],f["ell"],w0,fixed); return w
    def build(s,name,uv=None,mirror=True,say=True):
        for f in s.F:
            for a,b in [q for L in[f["loop"]]+f["holes"] for q in zip(L,L[1:]+L[:1])]:
                if (a,b) not in s.E and (b,a) not in s.E: s.edge(a,b)
        s._edges(); s._corners(); est={}
        for f in s.F:      # let every face run out to its edges on its own, then let neighbours agree
            M=s._mesh(f); f["M"]=M; d,U,W=M["fr"]
            if not f["data"]: continue
            w=s._solve(f,M,False); vw=f["view"]
            for i,k in enumerate(M["bi"]):
                if k>=0: est.setdefault(M["ids"][k],[]).append((vw,M["q"][i][0]*U+M["q"][i][1]*W+w[i]*d))
        hole={q for f in s.F for L in f["holes"] for a,b in zip(L,L[1:]+L[:1]) for q in((a,b),(b,a))}
        for (k,e) in s.E.items():
            if e["fix"]: continue
            n=len(e["p"]); d,_,_=frame_(e["view"]); D=np.zeros(n); g=np.zeros(n)
            for i in range(n):
                z=[p@d for vw,p in est.get((k,i) if 0<i<n-1 else ("c",k[0] if i==0 else k[1]),[]) if vw==e["view"]]; z=[x for x in z if k in hole or abs(x-e['p'][i]@d)<.020]
                if z: D[i]=np.mean(z)-e['p'][i]@d; g[i]=1
            if k in hole and g.sum()>1: e["p"]=e["p"]+D[:,None]*d; e["wt"]=n; continue
            if g.sum()>9:
                t=np.linspace(-1,1,n); j=min(5,int(g.sum()//4)); X=np.stack([t**q for q in range(j+1)],1); r=g.copy()
                for _ in range(10): cf=np.linalg.lstsq(X*r[:,None],D*r,rcond=None)[0]; r=g/np.maximum(1,abs(D-X@cf)/.0008)
                e["p"]=e["p"]+(X@cf)[:,None]*d
            elif g.sum()>1: t=np.linspace(-1,1,n); X=np.stack([t**0,t],1); cf=np.linalg.lstsq(X*g[:,None],D*g,rcond=None)[0]; e["p"]=e["p"]+(X@cf)[:,None]*d
            e["wt"]=n if g.sum()>1 else .01
        s._corners(); [f['M'].__setitem__('w0',0) for f in s.F]; GV={};V=[];N=[];F=[];MI=[];PL=[];mats=[];use={}; cres={}
        for f in s.F:
            M0=f["M"]; M=s._mesh(f); 
            w=s._solve(f,M,True); d,U,W=M["fr"]; X=M["q"][:,:1]*U+M["q"][:,1:]*W+w[:,None]*d; T=M["T"]; 
            fn=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]); fl=(fn@d)<0; T=np.where(fl[:,None],T[:,::-1],T); fn=np.where(fl[:,None],-fn,fn); vn=np.zeros_like(X); [np.add.at(vn,T[:,c],fn) for c in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1),1e-20)[:,None]
            f["mats"]=f["mat"]; f["mat"] in mats or mats.append(f["mat"]); mi=mats.index(f["mat"]); idx=[]
            for i in range(len(X)):
                k=M["bi"][i]
                if k>=0:
                    key=M["ids"][k]
                    if key not in GV: GV[key]=len(V); V.append(M["B"][k]); N.append(np.zeros(3))
                    N[GV[key]]=N[GV[key]]+vn[i]; idx.append(GV[key])
                else: idx.append(len(V)); V.append(X[i]); N.append(vn[i])
            idx=np.array(idx); F+=[tuple(int(idx[j]) for j in t) for t in T]; MI+=[mi]*len(T); PL+=[f["plain"]]*len(T)
            for t in T:
                for a,b in((0,1),(1,2),(2,0)):
                    ia,ib=t[a],t[b]
                    if M["bi"][ia]>=0 and M["bi"][ib]<0: cres.setdefault(int(idx[ia]),[]).append(X[ib]) if M["ring"][ib] else None
                    if M["bi"][ib]>=0 and M["bi"][ia]<0 and M["ring"][ia]: cres.setdefault(int(idx[ib]),[]).append(X[ia])
            for i in range(len(M["B"])):
                a,b=GV.get(M["ids"][i]),GV.get(M["ids"][M["nx"][i]])
                if a is not None and b is not None and a!=b: use.setdefault((min(a,b),max(a,b)),[]).append((mi,f["plain"],f["name"]))
            if say: print("INFO face",name,f["name"],len(X),"fit mm",round(M["res"]*1030,2),"seen",round(float(np.mean(~np.isnan(M["s"]))),2))
        V=[np.array(v) for v in V]; N=[v/max(np.linalg.norm(v),1e-12) for v in N]
        he={}
        for t in F:
            for a,b in zip(t,t[1:]+t[:1]): he[(a,b)]=1
        ctr={q for q in range(len(V)) if abs(V[q][1])<1e-6}; rim=[k for k,u in use.items() if len(u)==1 and not(k[0] in ctr and k[1] in ctr)]; inwd={}
        for (a,b) in rim: 
            for q in(a,b): inwd[q]=1
        for q,c in cres.items(): V[q]=V[q]*.45+np.mean(c,0)*.55
        for q in ctr: V[q]=V[q]*(1,0,1)
        if s.lip:      # turned-in edge
            L1={};nb={}
            for q in inwd: L1[q]=(len(V),len(V)+1); V+= [V[q]-N[q]*s.fil*1.1,V[q]-N[q]*s.lip]; N+=[N[q]*0,N[q]*0]
            for (a,b) in rim:
                if (a,b) in he: a,b=b,a      # wall winds the other way round
                mi,pl,_=use[(min(a,b),max(a,b))][0]; a1,a2=L1[a]; b1,b2=L1[b]; F+=[(a,b,b1,a1),(a1,b1,b2,a2)]; MI+=[mi]*2; PL+=[pl]*2; c=np.cross(V[b]-V[a],V[a2]-V[a]); c=c/max(np.linalg.norm(c),1e-12)
                for q in(a1,a2,b1,b2): N[q]=N[q]+c
                for q in(a,b): N[q]=N[q]+c*.6
            N=[v/max(np.linalg.norm(v),1e-12) for v in N]
        for q in ctr: N[q]=N[q]*(1,0,1); N[q]=N[q]/max(np.linalg.norm(N[q]),1e-12)
        V,N=np.array(V),np.array(N); s.V,s.N,s.Fc=V,N,F
        if mirror: n=len(V); V=np.vstack([V,V*(1,-1,1)]); N=np.vstack([N,N*(1,-1,1)]); F=F+[tuple(i+n for i in t[::-1]) for t in F]; MI=MI*2; PL=PL*2
        me=bpy.data.meshes.new(name); me.from_pydata(V.tolist(),[],F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set("material_index",MI); me.polygons.foreach_set("use_smooth",[True]*len(F)); me.update(); me.normals_split_custom_set_from_vertices(N.tolist()); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o["plain"]=[int(p) for p in PL]; return o

def mesh_(name,V,F,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,v)) for v in V],[],F); me.materials.append(m); me.polygons.foreach_set("use_smooth",[smooth]*len(F)); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def normals_(o):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def _mir(V,F): k=len(V); V=np.array(V); return np.vstack([V,V*(1,-1,1)]),F+[tuple(i+k for i in f[::-1]) for f in F]
def ribbon(name,rows,m,mirror=True):      # flat strips between rows of points, creased between rows
    V=[];F=[]
    for a,b in zip(rows,rows[1:]):
        o=len(V); n=len(a); V+=list(a)+list(b); F+=[(o+i,o+i+1,o+n+i+1,o+n+i) for i in range(n-1)]
    if mirror: V,F=_mir(V,F)
    return normals_(mesh_(name,V,F,m))
def crv(C,n,smooth=True):      # a line through points, cut into n equal steps
    C=[np.array(c,float) for c in C]; S=Facets.__new__(Facets); L=Facets._curve(S,C,1e-3,smooth) if len(C)>1 else np.array(C); q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; T=np.linspace(0,q[-1],n+1); return np.stack([np.interp(T,q,L[:,k]) for k in range(L.shape[1])],1)
def skin_(name,rows,m,n=48,k=6,mirror=True,smooth=True,thick=0,closed=False,caps=False,crease=()):      # skin through rows of control points; rows listed in crease stay sharp
    R=np.array([crv(r,n,smooth) for r in rows]); G=[]; cut=[0]+sorted(c for c in crease if 0<c<len(R)-1)+[len(R)-1]; V=[];F=[]
    for a,b in zip(cut,cut[1:]):
        P=R[a:b+1]
        if len(P)>2: Q=np.concatenate([P[:1]*2-P[1:2],P,P[-1:]*2-P[-2:-1]]); S=np.concatenate([[.5*((2*Q[i])+(Q[i+1]-Q[i-1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(3*Q[i]-Q[i-1]-3*Q[i+1]+Q[i+2])*t**3) for t in np.arange(k)/k] for i in range(1,len(Q)-2)]+[P[-1:]])
        else: S=np.array([P[0]+(P[1]-P[0])*t for t in np.linspace(0,1,k+1)])
        o=len(V); r,c=S.shape[:2]; V+=list(S.reshape(-1,3)); F+=[(o+i*c+j,o+i*c+j+1,o+(i+1)*c+j+1,o+(i+1)*c+j) for i in range(r-1) for j in range(c-1)]; G.append(S)
        if caps:
            for i in((0,) if a==0 else ())+((r-1,) if b==len(R)-1 else ()): o2=len(V); V+=list(S[i]); F.append(tuple(range(o2,o2+c-1)) )
    if mirror: V,F=_mir(V,F)
    o=normals_(mesh_(name,V,F,m))
    if closed:
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); [setattr(e,"smooth",not(len(e.link_faces)==2 and e.calc_face_angle(0)>.6)) for e in bm.edges]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if thick: z=o.modifiers.new("s","SOLIDIFY"); z.thickness=thick; z.offset=-1
    return o

def retire(new,names,d=.012,box=None,crumbs=60):      # throw out the scan pieces that a new panel replaces
    B=[_B.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]) for o in new]
    for n in names:
        o=bpy.data.objects.get("scan_"+n)
        if not o: continue
        bm=bmesh.new(); bm.from_mesh(o.data); K=[]
        for f in bm.faces:
            c=f.calc_center_median()
            if box and not all(a<=x<=b for x,(a,b) in zip((c.x,abs(c.y),c.z),box)): continue
            if any(b.find_nearest(c,d)[0] is not None for b in B): K.append(f)
        nk=len(K); bmesh.ops.delete(bm,geom=K,context="FACES"); bm.faces.ensure_lookup_table(); seen=set(); S=[]
        for f in bm.faces:
            if f in seen: continue
            q=[f]; seen.add(f); g=[]
            while q:
                x=q.pop(); g.append(x)
                for e in x.edges:
                    for y in e.link_faces:
                        if y not in seen: seen.add(y); q.append(y)
            if len(g)<crumbs and any(b.find_nearest(g[0].calc_center_median(),d*3)[0] is not None for b in B): S+=g
        bmesh.ops.delete(bm,geom=S,context="FACES"); bm.to_mesh(o.data); bm.free(); print("INFO retired",n,nk,"crumbs",len(S),"left",len(o.data.polygons))
def cage(name,V,F,m,bev=.0016,seg=3,mirror=True,weld=1e-5,sub=0,ang=.35):      # a low, hard-edged solid with a fine rounded edge on every fold
    V=[tuple(map(float,v)) for v in V]; F=[tuple(f) for f in F]
    if mirror: k=len(V); V=V+[(x,-y,z) for x,y,z in V]; F=F+[tuple(i+k for i in f[::-1]) for f in F]
    o=mesh_(name,V,F,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=weld); bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=weld); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if bev: b=o.modifiers.new("b","BEVEL"); b.width=bev; b.segments=seg; b.limit_method="ANGLE"; b.angle_limit=ang; b.harden_normals=True; b.use_clamp_overlap=True
    return bake_(o)
def bake_(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old=o.data; o.modifiers.clear(); o.data=me; bpy.data.meshes.remove(old); return o
def bil(q,u,v): a,b,c,d=[np.array(p,float) for p in q]; return (a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v      # a point on a four-cornered face: u across a-b, v from a-b to d-c
def plane_y(P,deg=1):      # side-to-side position as a smooth function of (x,z), from measured points
    P=np.array(P,float); c=P[:,:2].mean(0); T=lambda x,z:np.stack([np.ones_like(x),x,z]+([x*x,x*z,z*z] if deg>1 else []),-1); k=np.linalg.lstsq(T(P[:,0]-c[0],P[:,1]-c[1]),P[:,2],rcond=None)[0]; return lambda x,z:float(T(np.array(x-c[0]),np.array(z-c[1]))@k)
def drape(name,out,holes,t,m,s,Y,bev=.0012,r=.004,off=0):      # a flat part cut from plate, laid against the bike's side; Y gives its outer face
    dens=lambda L:[tuple(np.array(L[i])+(np.array(L[(i+1)%len(L)])-L[i])*q) for i in range(len(L)) for q in np.linspace(0,1,max(2,int(np.hypot(*(np.array(L[(i+1)%len(L)])-L[i]))/.014)),endpoint=False)]
    rr=lambda L:rr_(L,r,4) if r else L
    o=plate(name,[dens(rr(out))]+[dens(rr(h)) for h in holes],t,m,bev)
    for v in o.data.vertices: v.co.y=s*(Y(v.co.x,v.co.z)-t/2+off)+v.co.y
    return o
def clear_(names,test):      # remove scan faces by position
    for n in names:
        o=bpy.data.objects.get("scan_"+n)
        if not o: continue
        bm=bmesh.new(); bm.from_mesh(o.data); K=[f for f in bm.faces if test(f.calc_center_median())]; bmesh.ops.delete(bm,geom=K,context="FACES"); bm.to_mesh(o.data); bm.free()
def poly_(P):
    P=[tuple(p) for p in P]
    def f(x,z):
        c=False
        for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
            if (b>z)!=(e>z) and x<a+(z-b)/(e-b)*(d-a): c=not c
        return c
    return f
