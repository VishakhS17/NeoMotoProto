# ---------- seven-spoke cast wheels for the blacked-out colours: same rims, tyres and discs as the spoked wheel, only the centre differs
ALY=mat("rim_alloy",(38,38,41),.30,.36)
def wround(P,R):      # round the four corners of a window; R holds one radius per corner index
    out=[]; n=len(P); A=[Vector((x,y,0)) for x,y in P]
    def walk(i,sgn,d):
        p=A[i]; j=i
        while True:
            q=A[(j+sgn)%n]; l=(q-p).length
            if l>=d: return p.lerp(q,d/l),(j+sgn)%n
            d-=l; p=q; j=(j+sgn)%n
    cut={}
    for i,r_ in R.items(): cut[i]=(walk(i,-1,r_),walk(i,1,r_))
    ks=sorted(R)
    for a,i in enumerate(ks):
        (p0,_),(p1,j1)=cut[i]; c=A[i]
        for t in np.linspace(0,1,7): q=p0*(1-t)**2+c*2*t*(1-t)+p1*t*t; out.append((q.x,q.y))
        nx=ks[(a+1)%len(ks)]; stop=cut[nx][0][1]; j=j1
        while True:
            if (A[j]-cut[nx][0][0]).length>1e-4: out.append((A[j].x,A[j].y))
            if j==stop: break
            j=(j+1)%n
    return out
def alloy(w,ph,hub_r,d0,d1,ridge,vk):      # w: rim half-width, d0/d1: half-depth of the web at the hub and at the rim
    ph=math.radians(ph); st=2*pi/7; r0,r1=.0655,.2040; hw=lambda r:np.interp(r,[r0,.110,.160,r1],[.0150,.0118,.0098,.0092]); G=[]; W=[]
    for k in range(7):
        a0=ph+k*st; a1=a0+st; sd=lambda a,s,r:(r*math.cos(a+s*math.asin(hw(r)/r)),r*math.sin(a+s*math.asin(hw(r)/r))); rs=np.linspace(r0,r1,8)
        P=[sd(a0,1,r) for r in rs]; c1=len(P)-1; b0=a0+math.asin(hw(r1)/r1); b1=a1-math.asin(hw(r1)/r1); P+=[(r1*math.cos(b),r1*math.sin(b)) for b in np.linspace(b0,b1,15)[1:-1]]
        c2=len(P); P+=[sd(a1,-1,r) for r in rs[::-1]]; c3=len(P)-1; b0=a0+math.asin(hw(r0)/r0); b1=a1-math.asin(hw(r0)/r0); P+=[(r0*math.cos(b),r0*math.sin(b)) for b in np.linspace(b1,b0,6)[1:-1]]
        W.append(wround(P,{0:.0060,c1:.0200,c2:.0200,c3:.0060}))
    o=plate("web",[circ(.2085,84),*W,circ(hub_r-.018,42)],2*d0,ALY,.0022)
    for v in o.data.vertices: r=math.hypot(v.co.x,v.co.z); v.co.y*=float(np.interp(r,[r0,r1],[1,d1/d0]))
    o.data.update(); G.append(o)
    for k in range(7):      # raised ridge down the middle of each spoke, both faces
        a=ph+k*st; u=Vector((math.cos(a),0,math.sin(a))); t=Vector((-math.sin(a),0,math.cos(a)))
        for s in(1,-1):
            V=[];F=[]; rs=[.0560,.0640,.120,.170,.1960,.2055]
            for i,r in enumerate(rs):
                d=float(np.interp(r,[r0,r1],[d0,d1])); e=ridge*(0 if i==len(rs)-1 else 1)-(0 if i else 0); b=hw(max(r,r0))*.66; f_=b*.42
                for x,h in((-b,-.0010),(-f_,e),(f_,e),(b,-.0010)): V.append(u*r+t*x+Vector((0,s*(d+h),0)))
            F=[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(len(rs)-1) for j in range(3)]+[(0,1,2,3)]; q=fixn(obj("ridge",V,F,ALY,sharp=25))
            if sum(p.normal.y*p.area for p in q.data.polygons)*s<0: q.data.flip_normals()
            G.append(q)
    pr=[(.2030,d1*.55),(.2032,d1-.0005),(.2050,d1+.0008),(.2075,d1+.0008),(.2092,w*.70),(.2140,w*.76),(.2158,w*.90),(.2235,w*.93),(.2325,w*.98),(.2335,w*1.03),(.2315,w*1.09),(.2240,w*1.06)]
    for s in(1,-1): G.append(lathe("rim",[(r,s*h) for r,h in pr],ALY,108))
    a=ph+st*vk; u=Vector((math.cos(a),0,math.sin(a))); G.append(tube("valve",[u*.2060,u*.1990,u*.1985,u*.1850,u*.1845,u*.1790],[.0062,.0055,.0036,.0034,.0042,.0040],HUBB,14)); return G
def hubface(y,s,ro,m,boss,by):      # open hub: a ring with five kidney windows round the axle boss
    K=[]
    for k in range(5):
        a=2*pi*k/5+.3; L=[(ro*.80,b) for b in np.linspace(-.40,.40,9)]+[(ro*.52,b) for b in np.linspace(.34,-.34,7)]; K.append([(r*math.cos(a+b),r*math.sin(a+b)) for r,b in L])
    return [mv(plate("hubface",[circ(ro,72),*K,circ(.0100,20)],.0100,m,.0016),y*s),lathe("boss",[(.0100,s*by),(boss,s*by),(boss+.0015,s*(by-.0015)),(boss+.0040,s*(y+.004)),(boss+.0070,s*(y+.002))],m,44),lathe("floor",[(.0100,s*(y-.012)),(ro-.004,s*(y-.012))],HUBB,48)]
FA=alloy(.0305,169.3,.0655,.0195,.0125,.0056,3.5); FA+=hubface(.0230,1,.0600,ALY,.0170,.0560); FA+=[lathe("core",[(.0105,-.0600),(.0190,-.0600),(.0190,-.0300),(.0560,-.0280),(.0600,-.0240),(.0600,.0190)],HUBB,60)]
RA=alloy(.0335,-4.6,.0700,.0240,.0150,.0060,6.5); RA+=[hub(.044,.027,.074,.03,HUBB)]; RA+=[lathe("flange",[(.0300,s*.0300),(.0560,s*.0290),(.0620,s*.0250),(.0640,s*.0180)],ALY,60) for s in(1,-1)]
