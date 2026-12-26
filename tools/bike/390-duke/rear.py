# rear.py: the mudguard that hugs the front of the rear tyre, and the left side panel brought down to the arm as on the real bike
RR_=[]; WC=V3(.661,0,-.250)
def hug(a0,a1,n=44):
    V=[];F=[];S=None
    for i in range(n+1):
        t=i/n; a=math.radians(a0+(a1-a0)*t); d=V3(math.cos(a),0,math.sin(a)); e=max(0,(t-.72)/.28); sk=.248+.052*(e*e*(3-2*e)); w=.084-.010*e      # the skirt sweeps up to a point at the back
        P=[(sk,w),(.2*sk+.8*.300,w),(.3005,w-.001),(.3085,w-.007),(.3130,w-.018),(.3155,.034),(.3185,.026),(.3190,0)]; P=P+[(r,-y) for r,y in P[-2::-1]]
        Q=[(r-.0035,y*.962) for r,y in P]; ring=P+Q[::-1]; S=len(ring); V+=[WC+d*(r-(.010*e if abs(y)>.06 else 0))+V3(0,y,0) for r,y in ring]
    F=[(i*S+j,i*S+(j+1)%S,(i+1)*S+(j+1)%S,(i+1)*S+j) for i in range(n) for j in range(S)]; h=S//2
    for b in(0,n*S): F+=[(b+j,b+j+1,b+S-2-j,b+S-1-j) for j in range(h-1)]
    return fixn(obj("hugger",V,F,TR_,32))
RR_.append(hug(176,112))
for s in(1,-1):      # its two arms down to the swingarm
    RR_+=[hull([(x,s*y,z) for x,z in((.392,-.088),(.432,-.080),(.424,-.108),(.388,-.112)) for y in(.0835,.0890)],TR_,.0015),hull([(x,s*y,z) for x,z in((.396,-.098),(.424,-.092),(.420,-.106),(.394,-.110)) for y in(.086,.124)],TR_,.0015)]+hexbolt(.411,.0888,-.0900,s,.0042)
# left panel: one dark piece from the seat rail down to a point behind the frame
LP=[(.060,.066),(.186,.066),(.306,.052),(.320,.034),(.292,.010),(.243,-.022),(.178,-.064),(.166,-.069),(.124,-.069),(.112,-.056),(.088,-.018)]
LY=lambda x,z:.1335-.10*max(0,-.004-z)
RR_+=[drape("lpanel",LP,[],.005,TR_,-1,LY,.0018,.010),drape("lcrease",[(.104,.018),(.226,.010),(.262,.012),(.172,-.046),(.132,-.048)],[],.003,TR_,-1,lambda x,z:LY(x,z)+.0016,.0013,.008),slab([(.080,.060),(.300,.046),(.312,.034),(.240,-.016),(.176,-.058),(.128,-.062),(.112,-.045)],-.127,-.030,TR_,.004)]
for x,z in((.112,.040),(.262,.036)): RR_+=hexbolt(x,.1333,z,-1,.0040)
# inner fender ahead of the tyre, the tray behind the shock, and the block over the arm's pivot
RR_+=[slab([(.262,.090),(.268,.020),(.302,-.004),(.345,-.032),(.386,-.030),(.424,.020),(.480,.078),(.480,.100)],-.106,.106,TR_,.005),
 slab([(.110,.070),(.300,.050),(.322,-.006),(.262,-.050),(.186,-.072),(.112,-.074)],-.100,.012,TR_,.004),
 slab([(.108,-.060),(.196,-.064),(.232,-.092),(.224,-.128),(.100,-.128)],-.100,.050,TR_,.006)]
for x,z in((.352,-.004),(.392,.012)): RR_+=hexbolt(x,.1062,z,1,.0036)
# the point of the side panel, one crisp fold with straight edges
PY_=lambda x,z:.1652-.13*(x-.2)-.62*(.062-z)
for s in(1,-1): RR_.append(drape("tip",[(.160,.064),(.256,.020),(.291,-.006),(.324,.026),(.354,.064)],[],.004,TR_,s,PY_,.0014,.003))
join("rear_fill",RR_)
