# quick.py: the handlebar and cockpit rebuilt against the saved bike (stage.blend); VW=views
import os
b=open("base.py").read(); b=b[:b.index("for k in json.load(open(\"raw/meta.json\"))")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)",'bpy.ops.wm.open_mainfile(filepath=os.path.abspath("stage.blend"))'); exec(b)
_m=mat
def mat(name,*a,**k): return bpy.data.materials.get(name) or _m(name,*a,**k)
_h=open("helpers.py").read(); exec(_h); f=open("facet.py").read(); exec(f)
[print("OBJ",o.name) for o in bpy.data.objects if o.type=="MESH"] if os.environ.get("LS") else 0
for n in("cockpit","mirrors_stock","mirror_plugs","screen"): n in bpy.data.objects and bpy.data.objects.remove(bpy.data.objects[n])
SEAM=mat("panel_gap",(5,5,6),0,.8); SCR=mat("dial_screen",(255,255,255),0,.16); [i.reload() for i in bpy.data.images if "dial_screen" in i.name]
V=lambda *a:Vector(a); c0=V(-.315,0,.4963); nn=V(.874,0,.486).normalized(); upv=V(-.486,0,.874).normalized()
s=open("front.py").read(); i=s.index("def rr_("); j=s.index("\ndef ",i+5) if "\ndef " in s[i+5:] else len(s); exec(s[i:i+s[i:].index("\n",s[i:].index("return"))]); i=s.index("def text("); exec(s[i:s.index("WHT=mat(",i)])
RUB=M_["rubber"]; TR_=M_["trim"]; AL_=M_["alu"]; BL_=bpy.data.materials.get("bolt") or AL_; ck=[]; fax=lambda z:-.565-.46*(-.055-z); acc_=[o for o in bpy.data.objects if o.name.startswith("acc_") or o.name in("flyscreen","mirrors_bar_end","crash_guard")]; [setattr(o,"hide_render",True) for o in acc_]
exec(open("bars.py").read(),dict(globals()))
t=open("tt.py").read(); i=t.index('r=sc.render'); os.environ["EE"]="1"
for l in[o for o in bpy.data.objects if o.type in("LIGHT","CAMERA")]: bpy.data.objects.remove(l)
exec(t[i:])
