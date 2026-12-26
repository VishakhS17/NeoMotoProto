# cockpit.py: handlebar, grips, switches, levers, yokes, fork tubes, dash housing, mirrors, indicators, number-plate carrier
RUB=M_["rubber"]; TR_=M_["trim"]; AL_=M_["alu"]; REDP=mat("switch_red",(206,20,22),0,.38); ck=[]
BL_=BOLT if "BOLT" in globals() else CHR
fax=lambda z:-.565-.46*(-.055-z)
clear_(("trim","alu","dark","rubber"),lambda c:(c.x<-.17 and c.z>.432) or (c.z>.325 and c.x<-.305 and abs(c.y)<.26) or (c.z>-.032 and c.z<.40 and ((c.x-fax(c.z))*.908)**2+(abs(c.y)-.088)**2<.047**2) or (c.x<-.40 and c.z>.115 and abs(c.y)<.145) or (c.x<-.17 and c.z>.385 and abs(c.y)>.13) or (c.x>.77 and c.z>.04 and abs(c.y)<.20) or (.56<c.x<=.77 and abs(c.y)<.060 and c.z>.190 and c.z<.30))
for n_ in("scan_rubber","scan_glass"): n_ in bpy.data.objects and bpy.data.objects.remove(bpy.data.objects[n_])
NS_=dict(globals()); exec(open("bars.py").read(),NS_); globals().update({k:NS_[k] for k in("FY","ax_","bk_","YO","yoke","cy_","half","bar")})      # its own names stay its own
# indicators: a slim black leaf with a clear ribbed lens let into its face, on a ribbed rubber neck
IL=mat("lens_amber_leaf",(170,174,178),0,.10)
def indic(name,x0,f,ya,yb,z0,stalk):
    ob=[]; L=yb-ya; hh=lambda t:float(np.interp(t,[0,.12,.36,.60,.85,.96,1],[.0072,.0098,.0124,.0112,.0062,.0030,.0008])); dd=lambda t:float(np.interp(t,[0,.2,.45,.8,1],[.0080,.0130,.0140,.0080,.0015]))
    TT=[0,.05,.12,.2,.28,.36,.45,.55,.65,.75,.85,.92,.97,1]; K=24
    for s in(1,-1):
        V=[];F=[]
        for t in TT:
            for k in range(K): a=2*pi*k/K; c,q=math.cos(a),math.sin(a); V.append((x0+f*(dd(t)*(c*.45 if c>0 else c)+.0040*(1-t)),s*(ya+L*t),z0+hh(t)*math.copysign(abs(q)**.8,q)))
        F=[(r*K+i,r*K+(i+1)%K,(r+1)*K+(i+1)%K,(r+1)*K+i) for r in range(len(TT)-1) for i in range(K)]+[tuple(range(K)),tuple(range((len(TT)-1)*K,len(TT)*K))]; ob.append(fixn(obj("pod",V,F,TR_,50)))
        N=48; M=6; face=lambda t:x0+f*(dd(t)*.45+.0040*(1-t))
        for nm,m,lo,t0,t1,k_ in(("rim",TR_,.0006,.07,.955,.90),("lens",IL,.0014,.11,.925,.74)):
            V=[];F=[]
            for a in range(N+1):
                t=t0+(t1-t0)*a/N; e=min(1,8*min(a/N,1-a/N))**.5; w=hh(t)*k_*e
                for b in range(M+1): u=b/M*2-1; V.append((face(t)-f*.0016*u*u+f*(lo+(.0007*abs(math.sin(math.pi*a/3)) if nm=="lens" else 0)),s*(ya+L*t),z0+w*u))
            F=[(a*(M+1)+b,a*(M+1)+b+1,(a+1)*(M+1)+b+1,(a+1)*(M+1)+b) for a in range(N) for b in range(M)]; o_=obj(nm,V,F,m,30)
            if sum(p.normal.x*p.area for p in o_.data.polygons)*f<0: o_.data.flip_normals()
            ob.append(o_)
        P=[V3(x,s*y,z) for x,y,z in stalk]; e_=P[-1]; ob.append(tube("stalk",P,.0088,TR_,20)); y1=ya+.004; ob.append(tube("neck",[V3(e_.x,e_.y,e_.z),V3(x0,s*y1,z0)],.0052,M_["rubber"],16)); n_=4; g_=abs(y1)-abs(e_.y)
        for k in range(n_): y=abs(e_.y)+g_*(k+.6)/n_; q_=(y-abs(e_.y))/g_; ob.append(tube("nring",[V3(e_.x+(x0-e_.x)*q_,s*(y-g_*.05),e_.z+(z0-e_.z)*q_),V3(e_.x+(x0-e_.x)*q_,s*(y+g_*.10),e_.z+(z0-e_.z)*q_)],.0074,M_["rubber"],16))
    for n_ in(name,): n_ in bpy.data.objects and bpy.data.objects.remove(bpy.data.objects[n_])
    join(name,ob)
indic("front_indicators",-.4560,-1,.1500,.2330,.3548,[(-.4180,.0900,.3480),(-.4300,.1120,.3515),(-.4500,.1360,.3548)]); indic("rear_indicators",.8860,1,.0880,.1640,.2130,[(.8860,.0550,.2130),(.8860,.0760,.2130)])
# number-plate carrier
SX=[(.5950,.2620,.2000,.0400),(.6600,.2720,.2150,.0400),(.7040,.2735,.2260,.0380),(.7800,.2560,.2220,.0360),(.8480,.2360,.2060,.0360),(.8600,.2335,.1990,.0640),(.9120,.2315,.1980,.0660),(.9600,.2290,.2040,.0520),(.9780,.2270,.2120,.0380)]; V=[]
for x,t_,b_,w in SX: V+=[(x,0,t_),(x,w*.62,t_-.0005),(x,w,t_-(t_-b_)*.38),(x,w*.90,b_+.002),(x,0,b_)]
n=len(SX); F=[(i*5+j,i*5+j+1,i*5+j+6,i*5+j+5) for i in range(n-1) for j in range(4)]+[(0,1,2,3,4),tuple((n-1)*5+k for k in range(5))]; tc=[cage("carrier",V,F,TR_,.0030,4)]
for s in(1,-1): tc+=[tube("leg",[V3(.9000,s*.0480,.2030),V3(.9200,s*.0620,.1700),V3(.9420,s*.0750,.1250),V3(.9600,s*.0775,.0800),V3(.9640,s*.0775,.0700)],[.0150,.0135,.0118,.0108,.0090],TR_,8),rod(V3(.9430,s*.0760,.1180),V3(.9580,s*.0760,.1220),.0065,BL_,24)]+hexbolt(.7350,.0385,.2440,s,.0050)
tc+=[rb((.9240,0,.1740),(.0340,.1160,.0440),.0060,TR_),rb((.9700,0,.2060),(.0120,.0460,.0100),.0030,TR_)]
join("plate_carrier",tc)
