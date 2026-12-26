# quick_gap.py: the space behind the fork rebuilt against the saved bike (stage2.blend); VW=views
import os
b=open("base.py").read(); b=b[:b.index("for k in json.load(open(\"raw/meta.json\"))")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)",'bpy.ops.wm.open_mainfile(filepath=os.path.abspath("stage2.blend"))'); exec(b)
_m=mat
def mat(name,*a,**k): return bpy.data.materials.get(name) or _m(name,*a,**k)
_h=open("helpers.py").read(); exec(_h); f=open("facet.py").read(); exec(f)
[print("OBJ",o.name) for o in bpy.data.objects if o.type=="MESH"] if os.environ.get("LS") else 0
TR_=M_["trim"]; fax=lambda z:-.565-.46*(-.055-z); ax_=V3(.4177,0,.9086); bk_=V3(.9086,0,-.4177); i=open("internals.py").read(); exec(i[i.index("def hull("):i.index("Kk=lambda")])
SEAM=mat('panel_gap',(5,5,6),0,.8); TRM=TR_; BLT=BL_=BOLT=bpy.data.materials.get('bolt') or M_['alu']; c_=open('chassis.py').read(); k_=c_.index('def hexbolt'); import re; e_=re.search(r'\n(?=\S)',c_[k_:]).start(); exec(c_[k_:k_+e_])
rr_src='def rr_(P,r,n=5):      # round the corners of an outline\n    P=[Vector(p) for p in P]; out=[]\n    for i,p in enumerate(P):\n        a,b=P[i-1]-p,P[(i+1)%len(P)]-p; k=min(r,a.length*.45,b.length*.45); a=p+a.normalized()*k; b=p+b.normalized()*k\n        out+=[((1-t)**2*a+2*t*(1-t)*p+t*t*b)[:] for t in [j/(n-1) for j in range(n)]]\n    return out\n'; exec(rr_src)
for m_ in os.environ.get("GM","gap.py").split(","): exec(open(m_).read())
t=open("tt.py").read(); i=t.index('r=sc.render'); os.environ["EE"]="1"
for l in[o for o in bpy.data.objects if o.type in("LIGHT","CAMERA")]: bpy.data.objects.remove(l)
exec(t[i:])
