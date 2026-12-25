# ---------- the two 7-inch headlights. Front-view coordinates: u right, v up, both in units of the glass radius G,
# measured on photos flattened to a square front view (photo_lamp.py). x = depth, - is towards the viewer.
G=.0894; HV=.010
CHR=mat("led_reflector",(238,240,243),1,.06); DCHR=mat("led_mirror_dark",(186,190,196),1,.30); FROST=mat("led_frosted",(208,209,211),1,.30); DARKM=mat("led_emblem",(34,35,37),.85,.32)
CLEAR=mat("led_lens",(150,160,170),0,.02,alpha=.06); PCB=mat("led_board",(16,17,18),0,.45); CHIP=mat("led_chip",(236,236,226),.2,.3); PHOS=mat("led_phosphor",(238,208,62),0,.4); LAMB=mat("lamp_amber",(226,104,12),0,.12)
XF=-.036; RI=.955      # front of the reflector frame, and where the toothed edge ring starts
P3=lambda u,v,x:Vector((x,-u*G,v*G))
def face(o):           # open sheets: turn them to the viewer
    me=o.data
    if sum(f.normal.x*f.area for f in me.polygons)>0: me.flip_normals()
    return o
def sheet(name,P,ni,nj,m,sharp=40):
    V=[P(i/ni,j/nj) for i in range(ni+1) for j in range(nj+1)]; w=nj+1
    return face(obj(name,V,[(i*w+j,i*w+j+1,(i+1)*w+j+1,(i+1)*w+j) for i in range(ni) for j in range(nj)],m,sharp=sharp))
def tiles(name,D,X,cb,rb,amp,m,ns=6,nw=6,tilt=0,cross=0,ampv=0):
    # D(s,w)->(u,v); X(u,v)->depth; cb and rb are the column and row edges in 0..1. Every tile is a small hollow mirror.
    V=[];F=[]; e=.004
    def base(s,w): u,v=D(s,w); return P3(u,v,X(u,v))
    for a0,a1 in zip(cb,cb[1:]):
        for b0,b1 in zip(rb,rb[1:]):
            k=len(V)
            for i in range(ns+1):
                for j in range(nw+1):
                    a,b=i/ns,j/nw; s=a0+(a1-a0)*a; w=b0+(b1-b0)*b; p=base(s,w)
                    s_,w_=min(max(s,e),1-e),min(max(w,e),1-e); n=(base(s_+e,w_)-base(s_-e,w_)).cross(base(s_,w_+e)-base(s_,w_-e)); n=n.normalized() if n.length>1e-12 else Vector((-1,0,0))
                    if n.x>0: n=-n
                    V.append(p+n*(amp*(2*a-1)**2+ampv*(2*b-1)**2+tilt*(1-b)+cross*(2*a-1)*(2*b-1)))
            w1=nw+1; F+=[(k+i*w1+j,k+i*w1+j+1,k+(i+1)*w1+j+1,k+(i+1)*w1+j) for i in range(ns) for j in range(nw)]
    return face(obj(name,V,F,m,sharp=60))
def wall(name,L,X,m,x0=XF):      # a side wall from the frame down to the reflector along the line L of (u,v)
    V=[]; 
    for u,v in L: V+=[P3(u,v,x0),P3(u,v,max(X(u,v),x0+.0002))]
    return obj(name,V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(L)-1)],m,sharp=40)
lin=lambda a,b,n:[a+(b-a)*i/n for i in range(n+1)]
circ_v=lambda u,r=RI:math.sqrt(max(r*r-u*u,0))
def housing(L):      # bowl, chrome rim, rubber seal, side reflectors and screws: the same for both lamps
    L.append(lathe("bowl",[(.1020,-.012),(.1036,-.0095),(.1036,.004),(.1022,.022),(.0988,.042),(.0925,.062),(.082,.081),(.066,.0985),(.046,.111),(.024,.118),(0,.120)],LSHELL,128,'x'))
    L.append(lathe("rim",[(.1030,-.0085),(.1052,-.0088),(.1060,-.0100),(.1064,-.0130),(.1068,-.0140),(.1069,-.0300),(.1064,-.0370),(.1050,-.0425),(.1028,-.0465),(.1004,-.0487),(.0986,-.0492),(.0976,-.0484),(.0973,-.0465)],LRIM,160,'x'))
    L.append(lathe("seal",[(.0975,-.0460),(.0968,-.0476),(.0945,-.0482),(.0915,-.0478),(.0898,-.0466),(.0892,-.0445),(.0892,-.040)],BLK,128,'x'))
    L.append(lathe("lens",[(.0895*i/30,-.0456-.0170*(1-(i/30)**2.15)) for i in range(31)],CLEAR,128,'x'))
    for s in(-1,1):
        L.append(tube("bush",[(.0305,s*.095,-.0017),(.0305,s*.1127,-.0017)],.0098,BLK,28))      # rubber bush that meets the bracket arm
        d=Vector((0,s,0)); c=Vector((.0045,s*.1030,0)); L.append(tube("refl_base",[c,c+d*.0022,c+d*.0030],[.0066,.0066,.0058],CHROME,32)); L.append(tube("refl",[c+d*.0028,c+d*.0042,c+d*.0056,c+d*.0062],[.0054,.0052,.0036,.0014],LAMB,32))
        d=Vector((0,s*.826,-.563)); c=Vector((.0095,0,0))+d*.1022; L.append(tube("screw",[c,c+d*.0016,c+d*.0024],[.0056,.0056,.0044],STEEL,28))
        t=Vector((1,0,0)); w=d.cross(t)
        for a in(t,w): L.append(tube("slot",[c+d*.00245-a*.0028,c+d*.00245+a*.0028],.0006,BLK,6))
    L.append(tube("scr",[(-.022,.012,-.1112),(-.022,-.018,-.1112)],.0019,STEEL,12)); L.append(tube("nut",[(-.022,-.0085,-.1112),(-.022,-.0125,-.1112)],.0036,BLK,6))
    for y in(.0045,-.0045): L.append(tube("tab",[(-.022,y-.0012,-.1100),(-.022,y+.0012,-.1100)],.0052,BLK,16))
    V=[];F=[];n=300      # fine teeth around the edge of the reflector
    for i in range(n):
        a=2*pi*i/n; z=.00016*(i%2)
        for r,x in((RI,XF-.0045+z),(.9985,-.0440+z)): V.append(P3(r*math.cos(a),r*math.sin(a),x))
    for i in range(n): j=(i+1)%n; F.append((2*i,2*i+1,2*j+1,2*j))
    L.append(face(obj("teeth",V,F,DCHR,False)))
led=[]; housing(led)
led.append(lathe("side",[(RI*G,XF-.0045),(RI*G,.028)],DCHR,96,'x')); led.append(lathe("back",[(RI*G,.027),(0,.027)],PCB,64,'x'))
even=lambda n:lin(0,1,n)
# centre blocks, above and below the bar: deep at the bar, curving out to the frame at the edge
BD=.046
def Xb(u,v):
    t=min(max((abs(v)-.10)/.86,0),1); return XF+BD*math.sqrt(max(1-t*t,0))
be=lambda v:.298-.050*max(0,(v-.2)/.73) if v>0 else (.262+.010*math.sin(pi*min(max((-v-.15)/.6,0),1))-.050*max(0,(-v-.55)/.38)**1.5)
def Db(sg):
    def D(s,w):
        x=2*s-1; vt=.905+.030*(1-x*x); v=sg*(.12+(vt-.12)*w); return (be(v)*x,v)
    return D
rows=lambda L:[(v-.12)/(.92-.12) for v in L]
R_=rows([.12,.30,.475,.635,.82]); led.append(tiles("upblock",Db(1),Xb,even(6),R_+[1],.0011,CHR,8,8,tilt=-.0010,ampv=.0002))
R_=rows([.12,.30,.46,.62,.78]); led.append(tiles("lowblock",Db(-1),Xb,even(7),R_+[1],.0015,CHR,8,8,tilt=-.0016,ampv=.0009,cross=.0005))
for sg in(1,-1): led.append(sheet("blockback",lambda s,w,sg=sg:P3(*Db(sg)(s,w),Xb(*Db(sg)(s,w))+.0022),12,16,DCHR))
for q in(-1,1):
    for sg in(1,-1): led.append(wall("bwall",[(q*be(sg*v),sg*v) for v in lin(.12,.905,28)],Xb,DCHR))
    # upper side reflector: a round fluted cup, cut off by the centre block and by the edge ring
    uc,a_,vb,h_=.57,.42,.16,.51; ar=lambda u:vb+h_*math.sqrt(max(1-abs((u-uc)/a_)**2.3,0)); top=lambda u:min(ar(u),circ_v(u,.953))
    Xc=lambda u,v:XF+.042*max(1-abs((abs(u)-uc)/a_)**2.3-max((v-vb)/h_,0)**2,0)**.5
    U0,U1=.305,.938; Dc=lambda s,w,q=q:(q*(U0+(U1-U0)*s),vb+(top(U0+(U1-U0)*s)-vb)*math.sin(w*pi/2))
    led.append(tiles("cup",Dc,Xc,even(10),[0,.17,.29,1],.0012,CHR,8,12,tilt=-.0006)); led.append(sheet("cupback",lambda s,w:P3(*Dc(s,w),Xc(*Dc(s,w))+.0020),20,14,DCHR))
    led.append(wall("cw",[(q*U0,v) for v in lin(vb,top(U0),16)],Xc,DCHR)); led.append(wall("cw2",[(q*u,top(u)) for u in lin(U0,U1,40)],Xc,DCHR))
    led.append(sheet("strip",lambda s,w:P3(q*(be(.14+(top(U0)-.14)*w)*(1-s)+U0*s),.14+(top(U0)-.14)*w,XF),1,14,CHR))
    # lower side reflector
    uc2,a2,vb2,h2=.535,.33,-.12,.60; ar2=lambda u:-(-vb2+h2*max(1-abs((u-uc2)/a2)**2.6,0)**(1/2.6)); bot=lambda u:max(ar2(u),-circ_v(u,.953))
    Xd=lambda u,v:XF+.044*max(1-abs((abs(u)-uc2)/a2)**2.6-max((vb2-v)/h2,0)**2.2,0)**.5
    W0,W1=.275,.800; Dd=lambda s,w,q=q:(q*(W0+(W1-W0)*s),vb2+(bot(W0+(W1-W0)*s)-vb2)*math.sin(w*pi/2))
    led.append(tiles("cup2",Dd,Xd,even(9),[0,.21,.40,1],.0014,CHR,8,12,tilt=-.0007)); led.append(sheet("cup2back",lambda s,w:P3(*Dd(s,w),Xd(*Dd(s,w))+.0022),18,14,DCHR))
    for u_ in(W0,W1): led.append(wall("cw3",[(q*u_,v) for v in lin(vb2,bot(u_),16)],Xd,DCHR))
    led.append(wall("cw4",[(q*u,bot(u)) for u in lin(W0,W1,36)],Xd,DCHR))
    led.append(sheet("strip2",lambda s,w:P3(q*(be(-.12+(bot(W0)+.12)*w)*(1-s)+W0*s),-.12+(bot(W0)+.12)*w,XF),1,14,CHR))
    # corner plates: a plain inner part and two rows of ribs that run out to the edge
    for sg,lo,E in((1,lambda u:top(max(u,U0)),.80),(-1,lambda u:bot(max(u,W0)),.795)):
        Xs=lambda u,v:XF-.0042*min(max((math.hypot(u,v)-.72)/.235,0),1)**1.5
        def Ds(s,w,q=q,sg=sg,lo=lo,E=E):
            u=be(sg*.75)+(E-be(sg*.75))*s; hi=circ_v(u); l=abs(lo(u)); l=min(l,hi-.001); return (q*u,sg*(l+(hi-l)*w))
        led.append(sheet("plate",lambda s,w:(lambda c:P3(c[0],c[1],Xs(*c)))(Ds(s,w*.42)),24,4,CHR)); led.append(tiles("ribs",Ds,Xs,even(9),[.42,.70,1],.0011,CHR,6,5,tilt=.0016,ampv=.0006))
    # daytime-light board: two columns of small square LEDs
    XP=-.031; led.append(sheet("board",lambda s,w:(lambda v:P3(q*(W1+(circ_v(v)-W1)*s),v,XP))(-.13-(.5216-.13)*w),4,12,PCB))
    led.append(wall("bw",[(q*circ_v(v),v) for v in lin(-.13,-.52,12)],lambda u,v:XP,DCHR,XF-.004))
    for i in range(2):
        for j in range(5):
            u,v=.838+i*.062,-.198-j*.074
            if math.hypot(u,v)>RI-.012: continue
            for du,dv,x_,m_ in((.0245,.0225,XP-.0012,CHIP),(.0135,.0125,XP-.0015,PHOS)): led.append(face(obj("chip",[P3(q*(u+a*du),v+b*dv,x_) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3)],m_,False)))
            led.append(tube("chipbody",[P3(q*u,v,XP),P3(q*u,v,XP-.0011)],.0030,CHIP,4))
# the row of beads over the top of the centre block, and under the lower one
for sg in(1,-1):
    for i in range(15):
        a=math.radians(90+(i-7)*2.15); c=P3(.945*math.cos(a),sg*.945*math.sin(a),XF-.0030); led.append(tube("bead",[c,c+Vector((-.0008,0,0)),c+Vector((-.0013,0,0))],[.0014,.0012,.0004],CHR,8))
# ---------- crossbar in two layers with the stepped outline
def loft(name,ST,m):      # stations: (u,v bottom,v top,front x,chamfer,chamfer depth,back x)
    V=[]
    for u,b,t,x,c,d,k in ST: V+=[P3(u,HV+b,k),P3(u,HV+b,x+d),P3(u,HV+b+c,x),P3(u,HV+t-c,x),P3(u,HV+t,x+d),P3(u,HV+t,k)]
    n=len(ST); F=[(6*i+j,6*i+j+1,6*i+j+7,6*i+j+6) for i in range(n-1) for j in range(5)]+[tuple(6*(n-1)+j for j in range(6))]
    o=face(obj(name,V,F,m,sharp=14)); bv=o.modifiers.new("b",'BEVEL'); bv.width=.00035; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=math.radians(14); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=me; return o
xb=lambda u:-.0442-.0072*(1-u*u)
for q in(-1,1):
    led.append(loft("bar",[(q*u,b,t,xb(u)+dx,.062,.0042,-.030) for u,b,t,dx in((.15,-.128,.140,0),(.30,-.128,.140,0),(.535,-.128,.140,0),(.605,-.165,.182,0),(.75,-.165,.182,0),(.905,-.165,.182,0),(.948,-.140,.157,.0040))],FROST))
    led.append(loft("shelf",[(q*u,-.172,.192,xb(u)+.0062,.012,.0010,-.020) for u in(.15,.35,.55,.75,.945)],FROST))
# hub: a turned cone with a flat brushed ring and a sunk badge
hb=lathe("hub",[(.288*G,-.030),(.286*G,-.0425),(.279*G,-.0452),(.262*G,-.0478),(.240*G,-.0505),(.224*G,-.0528),(.215*G,-.0540),(.209*G,-.0545),(.172*G,-.0547),(.165*G,-.0543),(.161*G,-.0525),(.158*G,-.0518),(0,-.0518)],FROST,128,'x'); led.append(mv(hb,z=HV*G))
def solid(cu,x,m):
    o=bpy.data.objects.new("e",cu); col.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.transform(Matrix(((0,0,-1,x),(-1,0,0,0),(0,1,0,HV*G),(0,0,0,1)))); me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new("e",me); col.objects.link(o); return fixn(o)
def flat(loops,x,t,m,bev=0):      # outlines in glass-radius units
    cu=bpy.data.curves.new("e",'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=t/2; cu.bevel_depth=bev; cu.bevel_resolution=1
    for L in loops:
        s=cu.splines.new('POLY'); s.points.add(len(L)-1); s.use_cyclic_u=True
        for p,(a,b) in zip(s.points,L): p.co=(a*G,b*G,0,1)
    return solid(cu,x,m)
XE=-.0520; EMB=mat("led_badge",(226,226,222),1,.28)
led.append(flat([circ(.157,64)],XE,.0006,DARKM)); led.append(flat([circ(.157,64),circ(.148,64)],XE-.0008,.0012,EMB,.0002))
led.append(flat([[(0,.146),(.030,.136),(.096,.088),(.096,-.088),(.030,-.136),(0,-.146),(-.030,-.136),(-.096,-.088),(-.096,.088),(-.030,.136)]],XE-.0008,.0010,EMB,.0002))
for q in(-1,1):      # wings: three dark feathers a side with bright gaps
    led.append(flat([[(q*.050,-.040),(q*.112,-.040),(q*.146,.062),(q*.050,.062)]],XE-.0013,.0008,EMB,.0002))
    for v0,u1 in((.034,.140),(.002,.129),(-.030,.117)):
        L=[(q*.052,v0),(q*(u1-.010),v0),(q*u1,v0+.021),(q*.052,v0+.021)]; led.append(flat([L],XE-.0018,.0008,DARKM))
def letter(size,x,ext,off,m):
    tx=bpy.data.curves.new("R",'FONT'); tx.body="R"; tx.font=bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf"); tx.size=size; tx.align_x='CENTER'; tx.align_y='CENTER'; tx.extrude=ext; tx.offset=off; tx.resolution_u=6; return solid(tx,x,m)
led.append(letter(.0172,XE-.0019,.0007,.0008,EMB)); led.append(letter(.0172,XE-.0026,.0006,.0002,DARKM))
join("headlight_led",[mv(o,Hc[1],Hc[0],Hc[2]) for o in led],Hc)
# ---------- halogen: the same housing with a clear glass, a faceted mirror and an H4 bulb with a black tip
hd=[]; housing(hd)
XH=lambda u,v:-.0385+.078*max(1-(math.hypot(u,v)/.957)**2,0)**1.0
def Dz(v0,v1):      # straight columns, cut off by the round edge
    if v0*v1<0: return lambda s,w:(lambda v:((2*s-1)*circ_v(v,.955),v))(v0+(v1-v0)*w)
    sg=1 if v1>0 else -1; lo,hi=sorted((abs(v0),abs(v1))); U=circ_v(lo,.955)*.9995
    def D(s,w): u=(2*s-1)*U; w=w if sg>0 else 1-w; return (u,sg*(lo+(max(min(hi,circ_v(u,.955)),lo+.0005)-lo)*w))
    return D
hd.append(sheet("mirror",lambda s,w:(lambda r,a:P3(r*math.cos(a),r*math.sin(a),XH(r,0)+.0016))(.957*s,2*pi*w),24,96,DCHR))
for v0,v1,nc,amp,tl in((.62,.954,7,.0012,-.0012),(.24,.62,5,.0009,-.0010),(-.13,.24,7,.0009,.0006),(-.46,-.13,11,.0012,.0010),(-.74,-.46,9,.0013,.0011),(-.954,-.74,6,.0012,.0010)): hd.append(tiles("facets",Dz(v0,v1),XH,even(nc),[0,1],amp,REFL,10,8,tilt=tl,ampv=.0004))
hd.append(lathe("collar",[(.0215,.0430),(.0200,.0330),(.0165,.0310),(.0095,.0310)],CHROME,48,'x')); hd.append(lathe("bulb",[(.0080,.036),(.0080,.006),(.0076,.000),(.0070,-.003)],BULB,32,'x')); hd.append(lathe("bulbtip",[(.0083,.0055),(.0083,-.0005),(.0070,-.0045),(.0040,-.0068),(0,-.0075)],BLK,32,'x'))
join("headlight",[mv(o,Hc[1],Hc[0],Hc[2]) for o in hd],Hc)
