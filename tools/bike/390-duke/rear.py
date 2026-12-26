# rear.py: what sits between the side panels, the shock and the rear tyre. Outlines read off the side photos on a ruler (mine.py, rulcmp.py)
RR_=[]; WC=V3(.661,0,-.250)
# the point of each side panel: ragged edge trimmed to two straight cuts
for n_ in("side_panel",):
    o_=bpy.data.objects[n_]; bm=bmesh.new(); bm.from_mesh(o_.data)
    for p_,q_,x0 in(((.112,.0665),(.200,.0605),.112),((.200,.0605),(.285,.030),.200),((.2885,.008),(.3795,.116),.280)):
        d_=V3(q_[0]-p_[0],0,q_[1]-p_[1]).normalized(); nr=V3(d_.z,0,-d_.x); G_=[f for f in bm.faces if max(v.co.x for v in f.verts)>x0-.002 and (x0!=.112 or min(v.co.x for v in f.verts)<.202) and f.calc_center_median().z<.118]; G_=list({e for f in G_ for e in f.edges})+list({v for f in G_ for v in f.verts})+G_
        bmesh.ops.bisect_plane(bm,geom=G_,plane_co=V3(p_[0],0,p_[1]),plane_no=nr,dist=1e-6)
        K_=[f for f in bm.faces if (c:=f.calc_center_median()).x>x0 and (x0!=.112 or c.x<.201) and c.z<.116 and (c-V3(p_[0],c.y,p_[1])).dot(nr)>1e-6]; bmesh.ops.delete(bm,geom=K_,context="FACES")
    bm.to_mesh(o_.data); bm.free()
# mudguard: a smooth dome that stands further off the tyre towards its top, with a flat tongue reaching forward to the shock
def hug(a0,a1,n=52):
    V=[];S=0
    for i in range(n+1):
        t=i/n; a=math.radians(a0+(a1-a0)*t); d=V3(math.cos(a),0,math.sin(a)); u=.019*t*t; e=max(0,(t-.86)/.14); e=e*e*(3-2*e); sk=.252+.040*e; w=.0865-.012*e
        P=[(sk,w-.001),(.274+.016*e,w),(.294,w-.001),(.306,w-.0055),(.3150,w-.0150),(.3205,w-.0290),(.3235,.0400),(.3250,.0200),(.3255,0)]; P=[(r+u*min(1,max(0,(r-.28)/.03))-.004*e,y) for r,y in P]; P=P+[(r,-y) for r,y in P[-2::-1]]
        ring=P+[(r-.0032,y*.965) for r,y in P][::-1]; S=len(ring); V+=[WC+d*r+V3(0,y,0) for r,y in ring]
    h=S//2; F=[(i*S+j,i*S+(j+1)%S,(i+1)*S+(j+1)%S,(i+1)*S+j) for i in range(n) for j in range(S)]
    for b in(0,n*S): F+=[(b+j,b+j+1,b+S-2-j,b+S-1-j) for j in range(h-1)]
    o=fixn(obj("hugger",V,F,TR_,40)); bm=bmesh.new(); bm.from_mesh(o.data)
    if bm.calc_volume(signed=True)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces); bm.to_mesh(o.data)
    bm.free(); return o
RR_+=[hug(174,117),hull([(x,y*w,z) for x,z,w in((.350,-.0640,.052),(.350,-.0700,.052),(.380,-.0570,.066),(.380,-.0650,.066),(.412,-.0510,.074),(.412,-.0660,.074)) for y in(1,-1)],TR_,.0020)]
for s in(1,-1): RR_.append(hull([(x,s*y,z) for x,z in((.398,-.096),(.424,-.091),(.420,-.104),(.396,-.108)) for y in(.084,.124)],TR_,.0015))
# frame gusset the shock hangs from, and the slim black strut under it
RR_+=[drape("gusset",[(.022,.086),(.088,.080),(.098,.050),(.076,-.004),(.048,.016)],[],.007,M_["frame"],1,Kk(.0320),.0018,.006),hull([(x,y,z) for x,z in((.200,-.014),(.222,-.026),(.160,-.082),(.142,-.070)) for y in(-.012,.006)],TR_,.003)]
# left panel: one smooth dark face that carries on from the side panel down to a point behind the frame
LP=[(.060,.066),(.186,.070),(.334,.068),(.318,.052),(.255,.010),(.200,-.034),(.162,-.056),(.122,-.053),(.108,-.044),(.088,-.018)]
LY=lambda x,z:(lambda ye,ze:ye-.0030-.20*max(0,ze-z))(float(np.interp(x,[.085,.160,.200,.285,.340],[.133,.155,.155,.127,.118])),.0605-.359*max(0,x-.200))
# tray that closes the space between the two side panels: tucked up inside them, so it only shows from low in front
RR_.append(slab([(.140,.080),(.330,.080),(.317,.044),(.296,.021),(.262,.016),(.200,.043)],-.108,.108,TR_,.004))
RR_.append(drape("lpanel",LP,[],.005,TR_,-1,LY,.0016,.008))
join("rear_fill",RR_)
