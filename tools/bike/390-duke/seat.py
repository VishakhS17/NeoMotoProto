# seat.py: rider seat, pillion seat, the orange strip, side panels and the tail frame
S_,ST=M_["seat"],M_["stripe"]; PN=M_["panel"]; SRC2=[bpy.data.objects["scan_"+k] for k in("trim","panel","seat","stripe","paint") if "scan_"+k in bpy.data.objects]
def dashes(C,m,L=.0042,gap=.0030,r=.00050,up=.0004):      # stitching along a line
    C=np.array(C); q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; at=lambda d:np.array([np.interp(d,q,C[:,k]) for k in range(3)]); V=[];F=[]; d=.004
    while d+L<q[-1]-.004:
        a,b=at(d),at(d+L); t_=(b-a)/np.linalg.norm(b-a); s_=np.cross(t_,(0,0,1)); s_/=max(np.linalg.norm(s_),1e-9); n_=np.cross(s_,t_); o=len(V)
        for p,h in((a,0),(a*.75+b*.25,1),(a*.25+b*.75,1),(b,0)): V+=[p-s_*r,p+n_*(up+r)*h*1.3,p+s_*r]
        F+=[(o+i*3+j,o+i*3+j+1,o+i*3+j+4,o+i*3+j+3) for i in range(3) for j in range(2)]; d+=L+gap
    V,F=_mir(V,F); return normals_(mesh_("stitch",V,F,m))
THR=mat("seat_thread",(58,58,62),0,.7)
def seam(C,w,bv,m,up=.00025):
    C=np.array(C)[:,[0,2]]; t_=np.gradient(C,axis=0); t_/=np.linalg.norm(t_,axis=1)[:,None]; nn=np.stack([-t_[:,1],t_[:,0]],1); hit=lambda q:on_h(bv,q[0],q[1],up); A_=[hit(p+n*w) for p,n in zip(C,nn)]; B_=[hit(p-n*w) for p,n in zip(C,nn)]; k=[i for i in range(len(C)) if A_[i] is not None and B_[i] is not None]; return ribbon("seam",[[A_[i] for i in k],[B_[i] for i in k]],m)
def on_h(bv,x,z,d): r=bv.ray_cast(_V((x,1.5,z)),_V((0,-1,0))); return None if r[0] is None else np.array(r[0]+r[1]*(d if r[1].y>0 else -d))
SEAM=mat("panel_gap",(5,5,6),0,.8)
_g3=dict(globals()); exec(open("tail3.py").read(),_g3); PS=_g3["PS"]; Yt=_g3["Yt"]
