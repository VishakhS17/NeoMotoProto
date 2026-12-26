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
dp=spl([(-.150,.0,-.020),(-.205,.0,-.022),(-.246,.002,-.045),(-.2600,.004,-.095),(-.2620,.008,-.160),(-.2600,.014,-.205),(-.2460,.026,-.243),(-.2200,.040,-.271),(-.2020,.049,-.284)],9); ex.append(tube("down",dp,.0215,PIPED,36)); ex.append(tube("flange",[V3(-.160,0,-.0205),V3(-.170,0,-.0207)],.0330,STEEL,36))
K=[((-.2060,.047,-.2815),(1,.55,-.75),.0225,.0225,2),((-.1950,.053,-.2895),(1,.5,-.68),.0245,.0245,2),((-.1780,.060,-.3010),(1,.4,-.60),.0270,.0275,2.1),((-.1560,.066,-.3130),(1,.2,-.48),.0285,.0280,2.3),((-.1300,.069,-.3240),(1,.1,-.32),.0290,.0265,2.7),((-.1000,.070,-.3315),(1,0,-.15),.0292,.0248,3.2),((-.0780,.070,-.3345),(1,0,-.04),.0292,.0236,3.6)]
ex.append(loft("bend",K,PIPE,48))
for c,d,w,h,e in K[1:4]: c,d=Vector(c),Vector(d).normalized(); ex.append(loft("bead",[(c-d*.0013,d,w,h,e),(c,d,w+.0016,h+.0016,e),(c+d*.0013,d,w,h,e)],PIPE,48))
for x0,x1,g in((-.0785,.0080,0),(.0090,.0820,0)): ex.append(loft("box",[((x0,.070,-.3345),(1,0,0),.0282,.0226,3.8),((x0+.003,.070,-.3345),(1,0,0),.0296,.0240,3.8),((x1-.003,.070,-.3350),(1,0,0),.0296,.0242,3.8),((x1,.070,-.3350),(1,0,0),.0282,.0228,3.8)],PIPE,52))
ex.append(loft("tail",[((.0780,.070,-.3350),(1,0,0),.0270,.0215,3.2),((.1500,.070,-.3310),(1,0,.05),.0270,.0225,2.6)],PIPED,40)); cd=(1,0,.18)
ex.append(loft("clamp",[((.1010,.070,-.3345),cd,.0300,.0310,3),((.1030,.070,-.3342),cd,.0325,.0335,3),((.1190,.070,-.3313),cd,.0325,.0335,3),((.1210,.070,-.3310),cd,.0300,.0310,3)],PIPE,44)); ex.append(rb((.1110,.100,-.3080),(.020,.014,.012),.002,PIPE)); ex.append(tube("cb",[V3(.0960,.100,-.3080),V3(.1270,.100,-.3080)],.0042,BOLT,14))
ex+=[tube("lam",[V3(-.1240,.078,-.3080),V3(-.1235,.080,-.2960),V3(-.1235,.080,-.2955),V3(-.1230,.081,-.2860)],[.0110,.0110,.0088,.0088],PIPE,6),tube("lam2",[V3(-.1230,.081,-.2865),V3(-.1220,.082,-.2560)],[.0072,.0066],PIPE,20),tube("lamc",spl([(-.1220,.082,-.2570),(-.1205,.083,-.2300),(-.1240,.082,-.2050),(-.1330,.078,-.1850)],8),.0040,BLK,12)]
join("exhaust_pipe",ex)
