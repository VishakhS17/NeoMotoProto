# under.py: rear shock, exhaust pipe with its clamp and sensor
SPR=mat("spring_white",(238,238,236),0,.30); SHB=mat("shock_black",(22,22,24),.3,.38); GOLDA=mat("anodised_gold",(222,150,40),.95,.28); REDA=mat("anodised_red",(196,26,24),.9,.30); PIPE=mat("pipe_steel",(204,186,170),1,.30); PIPED=mat("pipe_dark",(98,94,96),1,.36)
sh=[]; A=V3(.3230,.0600,-.0765); B=V3(.0700,.0520,.0620); ax=(B-A).normalized(); at=lambda x:A+(B-A)*((A.x-x)/(A.x-B.x)); up=(V3(0,0,1)-ax*ax.z).normalized(); sdv=ax.cross(up); RS,WR=.0310,.0058
xs=np.array([.3020,.2860,.2590,.2250,.1960,.1760,.1595,.1470]); T_=np.arange(len(xs)); t=np.linspace(0,len(xs)-1,340); sx=np.interp(t,T_,xs)      # spring: closed at the top, open below, read off the photo
sh.append(tube("spring",[at(x_)+up*RS*math.cos(2*pi*q+2.2)+sdv*RS*math.sin(2*pi*q+2.2) for x_,q in zip(sx,t)],WR,SPR,14))
cy=lambda x0,x1,r,m,sg=40:tube("c",[at(x0),at(x0)+(at(x1)-at(x0)).normalized()*.0010,at(x1)-(at(x1)-at(x0)).normalized()*.0010,at(x1)],[r-.0012,r,r,r-.0012],m,sg)
sh+=[cy(.3120,.3040,.0355,SHB),cy(.3040,.2960,.0230,SHB),cy(.2960,.1450,.0062,STEEL,20),cy(.2850,.2670,.0190,GOLDA),cy(.2530,.2460,.0200,REDA),cy(.2460,.1450,.0205,SHB),cy(.1420,.1340,.0365,SHB)]
for k in range(7): sh.append(cy(.1335-.0042*k,.1307-.0042*k,.0265 if k<5 else .0285,SHB))
sh+=[cy(.1040,.0820,.0240,SHB),cy(.1000,.0970,.0250,mat("band_orange",(255,96,10),0,.4)),cy(.0830,.0720,.0150,SHB)]
Y=V3(0,1,0); sh+=[tube("eyeB",[A-Y*.016,A+Y*.016],.0155,SHB,28),tube("ringB",[A+Y*.0155,A+Y*.0190],.0105,GOLDA,24),rod(A+Y*.018,A+Y*.0215,.0062,BOLT,6),tube("eyeT",[B-Y*.017,B+Y*.017],.0150,SHB,28),rod(B-Y*.03,B+Y*.032,.0060,BOLT,16),tube("ht",[B+Y*.030,B+Y*.037],.0095,BOLT,6)]
join("shock",sh)
# exhaust: round down-pipe, a flared ribbed bend, then a flat-sided box section to the clamp at the silencer
ex=[]
def loft(name,S,m,seg=40):      # S: (centre, direction, half width across, half height, squareness)
    V=[]
    for c,d,w,h,e in S:
        d=Vector(d).normalized(); u=Y-d*d.dot(Y); u.normalize(); v=d.cross(u)
        for j in range(seg): a=2*pi*j/seg; ca,sa=math.cos(a),math.sin(a); V.append(Vector(c)+u*w*abs(ca)**(2/e)*(1 if ca>0 else -1)+v*h*abs(sa)**(2/e)*(1 if sa>0 else -1))
    n=len(S); F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]+[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]; return fixn(obj(name,V,F,m,38))
# the header itself is built in pipe.py, with the engine
