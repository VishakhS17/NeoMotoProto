# eq.py: only the engine, rebuilt inside the saved preview (stage3.blend), saved as engine.blend. Seconds instead of a minute
import os
b=open("base.py").read(); b=b[:b.index("for k in json.load(open(\"raw/meta.json\"))")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)",'bpy.ops.wm.open_mainfile(filepath=os.path.abspath("stage3.blend"))'); exec(b)
_m=mat
def mat(name,rgb,metal,rough,**k):      # keep the colours in step with the script, keep textures
    m=bpy.data.materials.get(name)
    if m is None or name.startswith(("case_","engine_","hanger","bolt_s","bolt_b","pipe_","hose","sensor","sticker","oil_","hole","oring","level")): 
        if m: m.name=name+"_was"
        m=_m(name,rgb,metal,rough,**k)
    return m
exec(open("helpers.py").read()); exec(open("facet.py").read())
s=open("front.py").read(); i=s.index("def rr_("); exec(s[i:s.index("\n",s.index("return",i))]); i=s.index("def ydisc("); exec(s[i:s.index("\n",i)]); i=s.index("def text("); exec(s[i:s.index("GLY=",i)])
u=open("under_v4.py").read(); Y=V3(0,1,0); i=u.index("def loft("); exec(u[i:u.index("dp=spl(",i)])
i=open("chassis.py").read(); BOLT=bpy.data.materials.get("bolt"); CHR=BOLT; BLT=BOLT; TRM=M_["trim"]; TR_=TRM; FR=M_["frame"]; FO_=FR; COV=mat("case_cover",(30,30,32),.2,.40); BLK=mat("black_satin",(20,20,22),0,.42); PIPED=mat("pipe_dark",(98,94,96),1,.36); STEEL=bpy.data.materials.get("steel") or BSL_ if 0 else BOLT
exec(i[i.index("def hexbolt("):i.index("MAIN=")]); i=open("internals.py").read(); exec(i[i.index("def hull("):i.index("Kk=lambda")])
D=[o for o in bpy.data.objects if o.name.startswith(("engine_","liner_engine","coolant","exhaust_pipe","liner_exhaust"))]; [bpy.data.objects.remove(o) for o in D]; bpy.data.objects.new("engine_covers",None); exec(open("engine.py").read())
[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=="EMPTY"]
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("engine.blend")); print("INFO eq",{o.name:len(o.data.polygons) for o in bpy.data.objects if o.name.startswith(("engine","exhaust"))})
