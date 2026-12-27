# rear.py: what sits between the side panels, the shock and the rear tyre. Outlines read off the side photos on a ruler (mine.py, rulcmp.py)
RR_=[]; WC=V3(.661,0,-.250)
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
# tray that closes the space between the two side panels: tucked up inside them, so it only shows from low in front
RR_.append(slab([(.140,.080),(.330,.080),(.317,.044),(.296,.021),(.262,.016),(.200,.043)],-.108,.108,TR_,.004))
join("rear_fill",RR_)
