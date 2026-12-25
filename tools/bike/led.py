# ---------- LED headlight (front view coords: u right, v up, in photo pixels from the ring centre; x = depth, - is forward)
K=.1062/312; RL=.0912
CHR=mat("led_reflector",(238,240,243),1,.07); FROST=mat("led_frosted",(214,216,219),1,.34); DARKM=mat("led_emblem",(46,47,50),.9,.35); LEDW=mat("led_dot",(250,250,244),0,.3); CLEAR=mat("led_lens",(150,160,170),0,.02,alpha=.07); BACK=mat("led_back",(120,122,126),1,.25)
def pp(u,v,x,lim=RL):
    y,z=-u*K,v*K; r=math.hypot(y,z)
    if r>lim: y*=lim/r; z*=lim/r
    return (x,y,z)
def patch(name,u0,u1,v0,v1,nu,nv,f,m,skirt=.03,taper=None,sharp=28,fit=None):
    V=[];F=[]
    for j in range(nv+1):
        t=j/nv
        for i in range(nu+1):
            s=i/nu; a,b=(u0,u1) if taper is None else (u0+(taper[0]-u0)*t,u1+(taper[1]-u1)*t)
            u=a+(b-a)*s; v=v0+(v1-v0)*t; L=(RL-.0004)/K
            if fit=='v':   # follow the round edge: squeeze each column to the circle
                e=math.sqrt(max(L*L-u*u,0)); lo,hi=max(v0,-e),min(v1,e); v=lo+(hi-lo)*t
            elif fit=='u':
                e=math.sqrt(max(L*L-v*v,0)); lo,hi=max(a,-e),min(b,e); u=lo+(hi-lo)*s
            V.append(pp(u,v,f(2*s-1,2*t-1)))
    w=nu+1
    for j in range(nv):
        for i in range(nu): F.append((j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i))
    rim_=[i for i in range(w)]+[j*w+nu for j in range(1,nv+1)]+[nv*w+i for i in range(nu-1,-1,-1)]+[j*w for j in range(nv-1,0,-1)]
    if skirt:
        b0=len(V); V+=[(V[k][0]+skirt,V[k][1],V[k][2]) for k in rim_]; n=len(rim_)
        F+=[(rim_[k],b0+k,b0+(k+1)%n,rim_[(k+1)%n]) for k in range(n)]
    return fixf(obj(name,V,F,m,sharp=sharp))
def fixf(o):   # make the front face the viewer (-x)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if sum(f.normal.x*f.calc_area() for f in bm.faces)>0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=math.radians(28)); return o
bowl=lambda front,deep,ex=2:(lambda s,t:front+deep*(1-abs(s)**ex)*(1-abs(t)**ex))
def flutes(base,n,amp): return lambda s,t:base(s,t)-amp*abs(math.sin((s+1)/2*n*pi))
led=[]
led.append(lathe("bowl",[(.1035,0),(.1025,.022),(.0965,.05),(.085,.075),(.066,.098),(.04,.113),(.018,.119),(0,.12)],LSHELL,96,'x'))
led.append(lathe("ring",[(.1035,.002),(.1062,0),(.1068,-.012),(.1068,-.030),(.1056,-.040),(.1030,-.0465),(.0985,-.0495),(.0955,-.0490),(.0938,-.0465),(.0930,-.041)],LRIM,128,'x'))
led.append(lathe("groove",[(.1069,-.0135),(.1078,-.015),(.1078,-.019),(.1069,-.0205)],LRIM,128,'x'))
led.append(lathe("sidewall",[(.0932,-.042),(.0922,-.034),(.0915,-.012),(.0915,.016)],CHR,128,'x')); led.append(lathe("back",[(.0915,.014),(.05,.018),(0,.02)],BACK,64,'x'))
# upper reflectors: one wide bowl, smooth in the middle and fluted towards the sides
DCHR=mat("led_mirror_dark",(120,124,130),1,.06)
led.append(patch("upmid",-112,112,54,190,48,30,lambda s,t:-.012+.026*(1-s*s*.55)*(1-((t+1)/2)**2),CHR))
for q in(-1,1):
    a,b=sorted((q*112,q*236)); led.append(patch("upwing",a,b,54,190,96,22,flutes(lambda s,t,q=q:-.0145+.022*(1-(q*s*.5+.5)**2)*(1-((t+1)/2)**2),9,.0010),CHR,fit='u'))
    a,b=sorted((q*68,q*200)); led.append(patch("upcorner",a,b,190,275,36,12,lambda s,t,q=q:-.0215+.005*(t+1)/2+.0035*(q*s+1)/2,CHR,fit='v'))
    a,b=sorted((q*236,q*275)); led.append(patch("ribs",a,b,54,150,6,72,lambda s,t:-.0225-.0009*abs(math.sin((t+1)*19)),CHR,fit='u'))
    a,b=sorted((q*70,q*214)); base=bowl(-.0175,.034,2.0); led.append(patch("low",a,b,-176,-16,84 if q>0 else 40,34,flutes(base,7,.0007) if q>0 else base,DCHR))
    a,b=sorted((q*70,q*205)); led.append(patch("lowcorner",a,b,-275,-176,36,12,lambda s,t,q=q:-.0230+.006*(1-t)/2+.003*(q*s+1)/2,CHR,fit='v'))
    a,b=sorted((q*214,q*272)); led.append(patch("drl",a,b,-150,-16,8,24,lambda s,t:-.016,BACK,fit='u'))
    for i in range(3):
        for j in range(8):
            u=q*(223+i*12); v=-34-j*12.5
            if math.hypot(u,v)*K<RL-.003:
                y,z=-u*K,v*K; led.append(obj("d",[(-.0175,y+a_*.0014,z+b_*.0014) for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3)],LEDW,False)); fixf(led[-1])
led.append(patch("topblock",-68,68,184,268,96,10,lambda s,t:-.030-.0013*abs(math.sin((s+1)/2*8*pi))+.004*(t+1)/2,CHR,fit="v"))
led.append(patch("lowback",-70,70,-270,-16,16,8,lambda s,t:-.012,DCHR,fit="v"))
# prism grid
nc,nr=6,7; cw,chh=138/nc,196/nr
for i in range(nc):
    for j in range(nr):
        u=-69+cw*(i+.5); v=-50-chh*(j+.5); a_,b_=cw*.485,chh*.48; x0=-.017; pk=-.0275
        V=[pp(u-a_,v-b_,x0),pp(u+a_,v-b_,x0),pp(u+a_,v+b_,x0),pp(u-a_,v+b_,x0),pp(u-a_*.35,v+b_*.25,pk),pp(u+a_*.35,v+b_*.25,pk),pp(u,v-b_*.55,pk+.003)]
        o=obj("gem",V,[(0,1,6),(1,5,6),(1,2,5),(2,3,4,5),(3,0,4),(0,6,4),(4,6,5)],CHR,False); led.append(fixf(o))
# crossbar and hub
hv=30
for q in(-1,1):
    V=[];sec=[(-1,-.022),(-.92,-.0345),(-.25,-.0375),(.45,-.0375),(.92,-.0345),(1,-.022)]; st=[(58,30),(120,33),(200,39),(276,45)]
    for u,h in st: V+=[pp(q*u,20+h*c,x) for c,x in sec]
    F=[(i*6+j,i*6+j+1,(i+1)*6+j+1,(i+1)*6+j) for i in range(3) for j in range(5)]; led.append(fixf(obj("bar",V,F,FROST)))
hb=lathe("hub",[(.0278,-.018),(.0272,-.036),(.0262,-.0400),(.0246,-.0415),(.0238,-.0415),(.0232,-.0405),(0,-.0405)],FROST,72,'x'); led.append(mv(hb,z=hv*K))
# winged R emblem, raised on the hub
def flat(loops,x,t,m):
    cu=bpy.data.curves.new("e",'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=t/2
    for L in loops:
        s=cu.splines.new('POLY'); s.points.add(len(L)-1); s.use_cyclic_u=True
        for p,(a,b) in zip(s.points,L): p.co=(a,b,0,1)
    return solid(cu,x,m)
def solid(cu,x,m):
    o=bpy.data.objects.new("e",cu); col.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.transform(Matrix(((0,0,-1,x),(-1,0,0,0),(0,1,0,hv*K),(0,0,0,1)))); me.materials.clear(); me.materials.append(m); o=bpy.data.objects.new("e",me); col.objects.link(o); return fixn(o)
arc=lambda r,a0,a1,n=26:[(r*math.cos(a),r*math.sin(a)) for a in np.linspace(math.radians(a0),math.radians(a1),n)]
ex=-.0409; led+= [flat([arc(.0168,28,152)+arc(.0150,152,28)],ex,.0012,DARKM),flat([arc(.0168,208,332)+arc(.0150,332,208)],ex,.0012,DARKM)]
for q in(-1,1):
    for k_,(v,u1) in enumerate(((.0050,.0212),(.0012,.0200),(-.0026,.0182))): L=[(q*.0088,v-.0012),(q*(u1-.0016),v-.0012),(q*u1,v+.0012),(q*.0088,v+.0012)]; led.append(flat([L if q>0 else L[::-1]],ex,.0012,DARKM))
tx=bpy.data.curves.new("R",'FONT'); tx.body="R"; tx.font=bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf"); tx.size=.0215; tx.align_x='CENTER'; tx.align_y='CENTER'; tx.extrude=.0007; tx.resolution_u=5; led.append(solid(tx,ex,DARKM))
# clear outer lens
n=28;V=[];F=[]
led.append(lathe("lens",[(.0936*i/n,-.0465-.0115*(1-(i/n)**2.4)) for i in range(n+1)],CLEAR,96,'x'))
# clamp screw and lower lugs
led.append(tube("scr",[(-.017,.012,-.1118),(-.017,-.018,-.1118)],.0019,STEEL,12)); 
for y in(.0045,-.0045): led.append(tube("tab",[(-.017,y-.0012,-.1105),(-.017,y+.0012,-.1105)],.0052,BLK,16))
led.append(tube("nut",[(-.017,-.0085,-.1118),(-.017,-.0125,-.1118)],.0036,BLK,6))
for s in(-1,1): led.append(tube("lug",[(.012,s*.050,-.0820),(.012,s*.0522,-.0905),(.012,s*.0525,-.0915)],[.0062,.0062,.0050],STEEL,24)); led.append(tube("mt",[(.0305,s*.095,-.0017),(.0305,s*.1127,-.0017)],.0098,BLK,24))
join("headlight_led",[mv(o,Hc[1],Hc[0],Hc[2]) for o in led],Hc)
