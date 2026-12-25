# ---------- wheels (18-inch stock): lathe-built tyres with a tread texture, black rims, one front disc
def teximg(f,data=False,ext='REPEAT'):
    i=bpy.data.images.load(bpy.path.abspath("//tex/"+f)); 
    if data: i.colorspace_settings.name='Non-Color'
    return i
def texmat(name,color,rough,metal=0,normal=None,ns=1,alpha=False,ext='REPEAT',coat=0):
    m=mat(name,(255,255,255),metal,rough); nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=teximg(color); t.extension=ext; nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if alpha: nt.links.new(t.outputs[1],b.inputs['Alpha']); m.surface_render_method='BLENDED'
    if normal: q=nt.nodes.new('ShaderNodeTexImage'); q.image=teximg(normal,True); k=nt.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value=ns; nt.links.new(q.outputs[0],k.inputs[1]); nt.links.new(k.outputs[0],b.inputs['Normal'])
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    return m
TYRE=texmat("tyre","tread_c.png",.62,0,"tread_n.png",1.0); TYRER=texmat("tyre_rear","treadr_c.png",.62,0,"treadr_n.png",1.0); TXT=mat("tyre_text",(72,72,74),0,.40); CARR=mat("carrier_black",(44,44,47),.35,.40); RIM=mat("rim_black",(46,46,49),.62,.27); HUBB=mat("hub_black",(20,20,22),.3,.38); BOLT=mat("bolt",(188,188,191),.80,.42); PDISC=mat("disc_steel2",(226,226,228),.62,.34); SPR=mat("spring_black",(18,18,19),0,.3); GOLD=mat("canister_gold",(206,184,138),.92,.3); FALU=mat("fin_alu",(204,203,201),1,.27); FBLK=mat("fin_black",(17,17,18),0,.4)
def tyre(R,hw,rep,txt,tm):
    from math import pi
    pr=[(.2235,-.0335),(.2300,-.0385),(.2400,hw*-.90),(.2560,-hw*.985),(.2720,-hw),(R-.030,-hw*.975),(R-.0215,-hw*.90)]
    crown=[(R-.0215*abs(t)**2.3,hw*.90*t) for t in np.linspace(-1,1,25)][1:-1]; pr=pr+crown+[(r,-h) for r,h in pr[::-1]]
    # smooth resample
    p=np.array(pr); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; seg=168; k=len(p); V=[];F=[];UV=[]
    cr=[i for i in range(k) if p[i,0]>R-.0216]; s0,s1=s[cr[0]],s[cr[-1]]; v=np.clip(.05+.90*(s-s0)/(s1-s0),.012,.988)
    for i in range(seg+1):
        a=2*pi*i/seg
        for r,h in p: V.append((r*math.cos(a),h,r*math.sin(a)))
    for i in range(seg):
        for q in range(k-1): F.append((i*k+q,i*k+q+1,(i+1)*k+q+1,(i+1)*k+q)); UV+=[(rep*i/seg,v[q]),(rep*i/seg,v[q+1]),(rep*(i+1)/seg,v[q+1]),(rep*(i+1)/seg,v[q])]
    o=obj("tyre",V,F,tm,sharp=60); u=o.data.uv_layers.new(name="UVMap"); u.data.foreach_set("uv",np.array(UV,np.float32).ravel())
    if o.data.polygons[len(p)//2].normal.dot(Vector(o.data.polygons[len(p)//2].center).normalized())<0: o.data.flip_normals()
    out=[o]
    for r in(.2475,.2505): 
        for sd in(-1,1): h=float(np.interp(r,[a_[0] for a_ in pr[:6]],[-a_[1] for a_ in pr[:6]])); out.append(lathe("rib",[(r-.0008,sd*(h-.0004)),(r,sd*(h+.0006)),(r+.0008,sd*(h-.0002))],TXT,96))
    for sd in(-1,1):
        for w_,a0,sz in txt:
            c=bpy.data.curves.new("t",'FONT'); c.body=w_; c.font=bpy.data.fonts.load("C:/Windows/Fonts/georgiab.ttf" if sz>.015 else "C:/Windows/Fonts/arialbd.ttf"); c.size=sz; c.align_x='CENTER'; c.align_y='CENTER'; c.resolution_u=1; c.space_character=1.12
            ob=bpy.data.objects.new("t",c); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); rt=.2675
            for q in me.vertices:
                r=rt+q.co.y; a=a0-q.co.x/rt; h=float(np.interp(r,[.2400,.2560,.2720,R-.030],[hw*.90,hw*.985,hw,hw*.975]))+.0010
                q.co=(r*math.cos(a)*(1 if sd<0 else -1),sd*h,r*math.sin(a))
            me.materials.clear(); me.materials.append(TXT); ob=bpy.data.objects.new("t",me); col.objects.link(ob); me.update()
            if sum(f.normal.y*f.area for f in me.polygons)*sd<0: me.flip_normals()
            out.append(ob)
    return out
def rimring(w):
    p=[(.2045,0),(.2055,w*.42),(.2095,w*.62),(.2135,w*.86),(.2255,w*.93),(.2325,w*.98),(.2335,w*1.03),(.2315,w*1.09),(.2240,w*1.06)]
    return lathe("rim",[(r,-h) for r,h in p[::-1]]+p[1:],RIM,144)
def spokes(hr,hy,rr,n=36):
    out=[]
    for i in range(n):
        s=1 if i%2 else -1; a=2*pi*i/n; d=(1 if (i//2)%2 else -1)*1.02; ha=a+d
        p=Vector((hr*math.cos(ha),s*(hy+(.0022 if (i//2)%2 else -.0022)),hr*math.sin(ha))); q=Vector((rr*math.cos(a),s*.007,rr*math.sin(a)))
        out.append(tube("s",[p,p.lerp(q,.5),q],.0016,CHROME,8)); e=(q-p).normalized(); out.append(tube("nip",[q-e*.0150,q-e*.0140,q-e*.004],[.0019,.0027,.0029],STEEL,8)); out.append(tube("seat",[q-e*.0052,q-e*.0036,q+e*.003],[.0042,.0060,.0085],RIM,10,cap="no"))
    return out
def hub(fl,hy,w,core,m):
    p=[(0,-w),(.0105,-w),(.0105,-w+.006),(.019,-w+.006),(.019,-hy-.012),(fl*.72,-hy-.008),(fl+.006,-hy-.004),(fl+.0072,-hy),(fl+.006,-hy+.004),(core+.004,-hy+.007),(core,-hy+.014)]
    return lathe("hub",p+[(r,-h) for r,h in p[::-1]],m,72)
def rotor(ro,ri,t,y,rows,waves,hole,per):
    inner=[((ri+.0035*math.cos(waves*a))*math.cos(a),(ri+.0035*math.cos(waves*a))*math.sin(a)) for a in np.linspace(0,2*pi,180,endpoint=False)]; H=[circ(ro,180),inner]
    for r,ph in rows:
        for i in range(per): a=2*pi*(i+ph)/per; H.append(circ(hole,12,r*math.cos(a),r*math.sin(a)))
    return mv(plate("disc",H,t,PDISC,.0004),y)
def spider(ro,ri,t,y,arms,m):
    out=[]; N=arms*28
    for i in range(N): a=2*pi*i/N; c=max(0,math.cos(a*arms)); r=ro-.020*(1-c**.6); out.append((r*math.cos(a),r*math.sin(a)))
    H=[out,circ(ri,48)]
    for i in range(arms): a=2*pi*(i+.5)/arms; rm=ri+(ro-.02-ri)*.55; H.append(circ((ro-.02-ri)*.30,20,rm*math.cos(a),rm*math.sin(a)))
    b=[mv(plate("sp",H,t,m),y)]
    for i in range(arms):
        a=2*pi*i/arms; o=lathe("bob",[(0,-.0046),(.0050,-.0036),(.0060,-.0028),(.0060,.0028),(.0050,.0036),(0,.0036)],BOLT,16); b.append(mv(o,y,(ro-.001)*math.cos(a),(ro-.001)*math.sin(a)))
    return b
def bolts(n,r,y,sd,rad=.0042): return [tube("b",[(r*math.cos(2*pi*i/n),y,r*math.sin(2*pi*i/n)),(r*math.cos(2*pi*i/n),y+sd*.005,r*math.sin(2*pi*i/n))],rad,BOLT,6) for i in range(n)]
def absring(r0,r1,y,n):
    H=[circ(r1,120),circ(r0,72)]
    for i in range(n): a=2*pi*i/n; w_=.36*2*pi/n; H.append([(q*math.cos(a+b_),q*math.sin(a+b_)) for q,b_ in((r0+.0022,-w_/2),(r1-.0022,-w_/2),(r1-.0022,w_/2),(r0+.0022,w_/2))])
    return mv(plate("abs",H,.0018,STEEL,.0002),y)
F0=(-.6833,0,-.2384); R0=(.6745,0,-.2350)
FS=[hub(.036,.0215,.062,.024,HUBB),rimring(.0305),*spokes(.0365,.0215,.2050)]      # spoked centre; the cast one is in alloy.py
f=[*tyre(.3085,.0490,18,(("VREDESTEIN",pi*.5,.0200),("CENTAURO",-pi*.5,.0200),("100/90-18  M/C 56H",0,.0085),("TUBE TYPE",pi,.0085)),TYRE)]
# front brake: a floating disc on ten buttons, held by a slotted black carrier
def fdisc(y):
    N=200; tab=lambda a:max(0,math.cos(10*a))**2.2; inn=[((.1185-.0125*tab(a))*math.cos(a),(.1185-.0125*tab(a))*math.sin(a)) for a in np.linspace(0,2*pi,N,endpoint=False)]; H=[circ(.1530,144),inn]
    for r_,ph,n_ in((.1245,.5,20),(.1312,.12,30),(.1382,.62,30),(.1455,.12,30)):
        for i in range(n_):
            a=2*pi*(i+ph)/n_
            if r_<.125: a=2*pi*(i//2+.36+.28*(i%2))/10
            H.append(circ(.0034,9,r_*math.cos(a),r_*math.sin(a)))
    return mv(plate("disc",H,.0046,PDISC,0),y)
def fcarrier(y):
    lob=lambda a:max(0,math.cos(10*a))**3; o=[((.0985+.0165*lob(a))*math.cos(a),(.0985+.0165*lob(a))*math.sin(a)) for a in np.linspace(0,2*pi,200,endpoint=False)]; H=[o,circ(.030,40)]
    for i in range(10):      # one long rounded slot between each pair of arms
        a0=2*pi*(i+.5)/10; L=[]
        for r_,w_,c0 in((.0915,.0205,0),(.0650,.0105,pi)):
            for q in np.linspace(-pi/2,pi/2,7): L.append((r_+(.0052*math.cos(q) if not c0 else -.0040*math.cos(q)),(w_-.004)*math.sin(q)/1.0*(1 if not c0 else -1)))
        H.append([(x*math.cos(a0)-z*math.sin(a0),x*math.sin(a0)+z*math.cos(a0)) for x,z in L])
    return mv(plate("carrier",H,.0062,CARR,.0006),y)
f+=[fdisc(-.0335),fcarrier(-.0345),absring(.0475,.0590,-.0395,48)]
for i in range(10):
    a=2*pi*i/10; f.append(mv(lathe("button",[(0,-.0062),(.0022,-.0062),(.0030,-.0052),(.0052,-.0052),(.0074,-.0044),(.0078,-.0030),(.0078,.0034),(0,.0034)],BOLT,16),-.0335,.1112*math.cos(a),.1112*math.sin(a)))
for i in range(5):
    a=2*pi*(i+.25)/5; f.append(mv(lathe("hubbolt",[(0,-.0100),(.0030,-.0098),(.0056,-.0082),(.0062,-.0062),(.0084,-.0058),(.0084,0)],BOLT,14),-.0370,.0385*math.cos(a),.0385*math.sin(a)))
FS+=[lathe("cover",[(.0105,.0540),(.0200,.0535),(.0260,.0490),(.0300,.0465),(.0560,.0440),(.0680,.0415),(.0760,.0370),(.0805,.0300),(.0820,.0220),(.0815,.0140),(.0700,.0110),(.0200,.0110)],HUBB,96)]
for i in range(20): a=2*pi*i/20; FS.append(tube("rb",[(.034*math.cos(a),.0452,.034*math.sin(a)),(.056*math.cos(a),.0438,.056*math.sin(a)),(.071*math.cos(a),.0390,.071*math.sin(a)),(.0790*math.cos(a),.0318,.0790*math.sin(a))],[.0022,.0026,.0026,.0018],HUBB,8))
RS=[hub(.044,.027,.074,.03,HUBB),rimring(.0335),*spokes(.0445,.027,.2050)]
r=[*tyre(.3120,.0620,14,(("VREDESTEIN",pi*.5,.0200),("CENTAURO",-pi*.5,.0200),("130/70-18  M/C 63H",0,.0085),("TUBE TYPE",pi,.0085)),TYRER)]
r+=[rotor(.1165,.0800,.0046,.0675,[(.0925,0),(.1020,.36),(.1095,.68)],0,.0030,14),*spider(.0790,.024,.0045,.0675,6,GLOSS),absring(.036,.045,.0715,38)]
r.append(lathe("drum",[(.030,-.0530),(.0555,-.0530),(.0585,-.0500),(.0585,-.0130),(.0555,-.0090),(.030,-.0090)],HUBB,64))
r.append(mv(plate("ringc",[circ(.0850,96),circ(.0660,72)],.0042,CARR,.0005),.0675))
