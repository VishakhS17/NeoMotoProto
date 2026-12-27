# holder.py: rear carrier. Deep wedge out of the tail under the lamp, slim beam with a slot and two bolts, indicator arms, reflector, plate legs.
# Outline read off the left side photo on the model grid (photogrid.py L .56 1.0 .04 .40); widths and the four fins from the rear photos. Runs inside tail3.py.
for q in("plate_carrier","rear_reflector"):
    if q in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[q])
_ip=lambda P:(lambda x:float(np.interp(x,*zip(*P))))
HT=_ip([(.56,.222),(.60,.257),(.63,.277),(.66,.286),(.685,.2830),(.705,.2835),(.72,.2830),(.74,.2785),(.80,.2635),(.85,.2520),(.90,.2435),(.944,.2325),(.98,.2310)])      # top line
HB=_ip([(.56,.2050),(.575,.2095),(.64,.2250),(.70,.2360),(.76,.2310),(.81,.2260),(.845,.2130),(.87,.2040),(.95,.2030)])      # bottom line
HW=_ip([(.56,.0600),(.62,.0530),(.66,.0400),(.70,.0315),(.78,.0265),(.85,.0250),(.88,.0300),(.944,.0285)])      # half width
PC=[]
def loft(name,xs,sec,bev=.0014,m=TRM_):      # hard-edged solid through cross sections (right half), closed at both ends
    S=[[(x,)+tuple(p) for p in sec(x)] for x in xs]; k=len(S[0]); V=[p for r in S for p in r]; F=[(i*k+j,i*k+j+1,i*k+k+j+1,i*k+k+j) for i in range(len(S)-1) for j in range(k-1)]+[tuple(range(k))[::-1],tuple((len(S)-1)*k+j for j in range(k))]
    return suv(cage(name,V,F,m,bev,3),.06)
PC.append(loft("hood",[.56,.60,.63,.66,.69,.715,.74,.78,.82,.866],lambda x:[(0,HT(x)+.0022),(HW(x)*.60,HT(x)),(HW(x),HT(x)-.0060),(HW(x),HT(x)-.0150),(HW(x)-.0060,HT(x)-.0185),(0,HT(x)-.0185)]))
xs=np.linspace(.565,.872,26); web=[(x,HT(x)-.0150) for x in xs]+[(x,HB(x)) for x in xs[::-1]]; SLOT=[(.7430,.2445),(.7600,.2560),(.8020,.2470),(.8170,.2430),(.8130,.2360),(.7460,.2415)]
for s in(1,-1):
    PC.append(suv(drape("web",web,[SLOT[::-1]],.0050,TRM_,s,lambda x,z:HW(x)-.0050,.0008,.0022),.06))
    for x,z in((.7225,.2515),(.8330,.2365)): y=HW(x)-.0050; PC+=[suv(rod(V3(x,s*(y-.002),z),V3(x,s*(y+.0022),z),.0088,TRM_,36),.06),rod(V3(x,s*(y+.0021),z),V3(x,s*(y+.0025),z),.0066,SEAM,30),rod(V3(x,s*(y+.0010),z),V3(x,s*(y+.0032),z),.0040,M_["alu"] if 0 else TRM_,6)]
PC.append(loft("sole",list(np.linspace(.565,.872,14)),lambda x:[(0,HB(x)+.0050),(HW(x)-.0060,HB(x)+.0050),(HW(x)-.0060,HB(x)+.0004),(0,HB(x)+.0004)],.0006))
PC.append(loft("block",[.860,.885,.915,.9440],lambda x:[(0,HT(x)+.0022),(HW(x)*.60,HT(x)),(HW(x),HT(x)-.0070),(HW(x)-.0010,.2060),(HW(x)-.0050,.2030),(0,.2030)]))
CP=[(0,.2325),(.0170,.2315),(.0255,.2275),(.0240,.2130),(.0180,.2095),(0,.2090)]; k=len(CP); V=[(x+(z-.2325)*sl,y*w,z) for x,w,sl in((.9455,1,0),(.9780,.94,.32)) for y,z in CP]; PC.append(suv(cage("cap",V,[(j,j+1,k+j+1,k+j) for j in range(k-1)]+[tuple(range(k))[::-1],tuple(range(k,2*k))],TRM_,.0014,3),.06))
PC.append(suv(rb((.9440,0,.2200),(.0060,.0440,.0180),.0010,SEAM),.06))
for s in(1,-1):      # indicator arms: soft horns growing out of the block
    N_=28; R=[(.0100,.0340,.0195,.8850,.2235),(.0300,.0320,.0185,.8860,.2215),(.0480,.0240,.0155,.8870,.2175),(.0640,.0175,.0128,.8865,.2145),(.0760,.0140,.0112,.8860,.2130),(.0775,.0125,.0100,.8860,.2130)]
    V=[(cx+rx*math.cos(2*pi*j/N_),s*y,cz+rz*math.sin(2*pi*j/N_)) for y,rx,rz,cx,cz in R for j in range(N_)]; PC.append(suv(fixn(obj("horn",V,[(i*N_+j,i*N_+(j+1)%N_,(i+1)*N_+(j+1)%N_,(i+1)*N_+j) for i in range(len(R)-1) for j in range(N_)]+[tuple((len(R)-1)*N_+j for j in range(N_))],TRM_,40)),.06))
def slab4(name,a,b,c,d,t,bev=.0007): q=[np.array(p,float) for p in(a,b,c,d)]; n=np.cross(q[1]-q[0],q[3]-q[0]); n=n/np.linalg.norm(n)*t/2; return suv(cage(name,[p+n for p in q]+[p-n for p in q],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],TRM_,bev,2),.06)
PC+=[slab4("fin",(.7740,.0200,.2610),(.8060,.0200,.2525),(.7980,.0815,.2550),(.7760,.0785,.2610),.0034),slab4("fin",(.8300,.0180,.2460),(.8660,.0180,.2370),(.8530,.0825,.2400),(.8280,.0790,.2465),.0034)]
# plate legs: one shaped plate each side, splayed outwards, a flange down the front edge and two bosses for the plate bolts
LG=[(.8680,.2120),(.8630,.1990),(.9000,.1520),(.9560,.0830),(.9750,.0700),(.9890,.0700),(.9870,.0940),(.9760,.1040),(.9690,.1300),(.9560,.1330),(.9440,.1580),(.9350,.1880),(.9270,.2120)]; LY=lambda z:.0440+max(0,.2000-z)*.265
k=len(LG); V=[(x,LY(z)+d*(.0068+max(0,z-.07)*.022),z) for d in(1,-1) for x,z in LG]; PC.append(suv(cage("leg",V,[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,k+i,k+(i+1)%k,(i+1)%k) for i in range(k)],TRM_,.0014,3),.06))
fl=[(.8630,.1985),(.9000,.1510),(.9560,.0820),(.9740,.0695)]; V=[(x+dx,LY(z)+dy,z+dz) for x,z in fl for dx,dz,dy in((0,0,-.0125),(0,0,.0125),(.0026,.0022,.0125),(.0026,.0022,-.0125))]; PC.append(suv(cage("flange",V,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(3) for j in range(4)]+[(3,2,1,0),(12,13,14,15)],TRM_,.0007,2),.06))
for s in(1,-1):
    for x,z in((.9630,.1210),(.9790,.0860)): y=s*LY(z); a=np.array((x-.004,y,z-.0015)); d=np.array((.93,0,.36)); PC+=[suv(tube("boss",[V3(*(a+d*q)) for q in(0,.0120,.0135)],[.0085,.0078,.0066],TRM_,28),.06),rod(V3(*(a+d*.0134)),V3(*(a+d*.0175)),.0048,M_["alu"],6)]
PC.append(suv(rb((.8950,0,.2010),(.0560,.0960,.0120),.0030,TRM_),.06)); PC.append(suv(rb((.9320,0,.1850),(.0260,.0560,.0300),.0030,TRM_),.06))
join("plate_carrier",PC)
join("rear_reflector",[rb((.9490,0,.1825),(.0090,.0880,.0340),.0025,BLK),rb((.9540,0,.1825),(.0050,.0810,.0275),.0018,mat("reflector_red",(196,16,18),0,.2))])
print("INFO holder built")
