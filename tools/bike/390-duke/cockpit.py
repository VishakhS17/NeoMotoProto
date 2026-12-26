# cockpit.py: handlebar, grips, switches, levers, yokes, fork tubes, dash housing, mirrors, indicators, number-plate carrier
RUB=M_["rubber"]; TR_=M_["trim"]; AL_=M_["alu"]; REDP=mat("switch_red",(206,20,22),0,.38); ck=[]
BL_=BOLT if "BOLT" in globals() else CHR
fax=lambda z:-.565-.46*(-.055-z)
clear_(("trim","alu","dark","rubber"),lambda c:(c.x<-.17 and c.z>.432) or (c.z>.325 and c.x<-.305 and abs(c.y)<.26) or (c.z>-.032 and c.z<.40 and ((c.x-fax(c.z))*.908)**2+(abs(c.y)-.088)**2<.047**2) or (c.x<-.40 and c.z>.115 and abs(c.y)<.145) or (c.x<-.17 and c.z>.385 and abs(c.y)>.13) or (c.x>.77 and c.z>.04 and abs(c.y)<.20) or (.56<c.x<=.77 and abs(c.y)<.060 and c.z>.190 and c.z<.30))
for n_ in("scan_rubber","scan_glass"): n_ in bpy.data.objects and bpy.data.objects.remove(bpy.data.objects[n_])
NS_=dict(globals()); exec(open("bars.py").read(),NS_); globals().update({k:NS_[k] for k in("FY","ax_","bk_","YO","yoke","cy_","half","bar")})      # its own names stay its own
# indicators: slim arrow bodies with a clear lens
def indic(name,x0,f,ya,yb,z0,stalk):
    ob=[]
    for s in(1,-1):
        ym=ya+(yb-ya)*.45; sec=[(ya,.0110,.0140,.0085),(ym,.0165,.0170,.0125),(yb,.0070,.0080,.0060)]; V=[];F=[]
        for y,a,b,h in sec: V+=[(x0+f*a,s*y,z0+h*.70),(x0+f*a,s*y,z0-h*.70),(x0-f*b*.3,s*y,z0-h),(x0-f*b,s*y,z0-h*.35),(x0-f*b,s*y,z0+h*.35),(x0-f*b*.3,s*y,z0+h)]
        F=[(r*6+i,r*6+(i+1)%6,(r+1)*6+(i+1)%6,(r+1)*6+i) for r in range(2) for i in range(6)]+[tuple(range(6)),tuple(range(12,18))]; ob.append(cage("ind",V,F,TR_,.0018,3,mirror=False))
        LQ=[];q0=ya+(yb-ya)*.10; q1=yb-(yb-ya)*.05
        for y in(q0,ym,q1): a=float(np.interp(y,[ya,ym,yb],[.0110,.0165,.0070])); h=float(np.interp(y,[ya,ym,yb],[.0085,.0125,.0060]))*.62; LQ+=[(x0+f*(a+.0012),s*y,z0+h),(x0+f*(a+.0012),s*y,z0-h),(x0+f*(a-.003),s*y,z0-h*1.05),(x0+f*(a-.003),s*y,z0+h*1.05)]
        ob.append(cage("lens",LQ,[(0,1,5,4),(4,5,9,8),(1,2,6,5),(5,6,10,9),(3,0,4,7),(7,4,8,11),(0,3,2,1),(8,9,10,11)],IL,.0008,2,mirror=False)); ob.append(tube("stalk",[V3(x,s*y,z) for x,y,z in stalk],.0068,TR_,18))
    for n_ in(name,): n_ in bpy.data.objects and bpy.data.objects.remove(bpy.data.objects[n_])
    join(name,ob)
indic("front_indicators",-.4560,-1,.1500,.2330,.3548,[(-.4180,.0900,.3480),(-.4300,.1180,.3520),(-.4540,.1540,.3548)]); indic("rear_indicators",.8860,1,.0880,.1640,.2130,[(.8860,.0550,.2130),(.8860,.0920,.2130)])
# number-plate carrier
SX=[(.5950,.2620,.2000,.0400),(.6600,.2720,.2150,.0400),(.7040,.2735,.2260,.0380),(.7800,.2560,.2220,.0360),(.8480,.2360,.2060,.0360),(.8600,.2335,.1990,.0640),(.9120,.2315,.1980,.0660),(.9600,.2290,.2040,.0520),(.9780,.2270,.2120,.0380)]; V=[]
for x,t_,b_,w in SX: V+=[(x,0,t_),(x,w*.62,t_-.0005),(x,w,t_-(t_-b_)*.38),(x,w*.90,b_+.002),(x,0,b_)]
n=len(SX); F=[(i*5+j,i*5+j+1,i*5+j+6,i*5+j+5) for i in range(n-1) for j in range(4)]+[(0,1,2,3,4),tuple((n-1)*5+k for k in range(5))]; tc=[cage("carrier",V,F,TR_,.0030,4)]
for s in(1,-1): tc+=[tube("leg",[V3(.9000,s*.0480,.2030),V3(.9200,s*.0620,.1700),V3(.9420,s*.0750,.1250),V3(.9600,s*.0775,.0800),V3(.9640,s*.0775,.0700)],[.0150,.0135,.0118,.0108,.0090],TR_,8),rod(V3(.9430,s*.0760,.1180),V3(.9580,s*.0760,.1220),.0065,BL_,24)]+hexbolt(.7350,.0385,.2440,s,.0050)
tc+=[rb((.9240,0,.1740),(.0340,.1160,.0440),.0060,TR_),rb((.9700,0,.2060),(.0120,.0460,.0100),.0030,TR_)]
join("plate_carrier",tc)
