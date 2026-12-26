exec(open("base.py").read()); exec(open("helpers.py").read())
if not os.environ.get("FAST"): exec(open("wheels.py").read()); exec(open("under.py").read())
exec(open("front.py").read()); exec(open("acc.py").read()); exec(open("shots.py").read())
S=dict(tr=((2.0,0.25,.62),(.78,0,.26),120),eng=VIEWS['eng'],engl=((-.5,-2.4,.05),(-.02,-.05,-.14),95),ts=((1.6,2.2,.75),(.72,.05,.31),130),fr=VIEWS["fr"],R=VIEWS["R"],L=VIEWS["L"],tank=VIEWS["tank"],lamp=((-2.6,.0,.34),(-.6,0,.26),170),l34=((-1.9,-1.0,.5),(-.55,0,.27),150),dash=((.45,.1,1.05),(-.36,0,.46),90),tail=((2.4,-1.3,.8),(.76,0,.26),130),fl=((-1.6,-2.2,.7),(-.3,-.05,.12),70)); 
S.update(lr=((-1.7,1.1,.55),(-.57,0,.26),170),gd=((-2.0,1.5,.25),(-.66,0,-.05),130),st=((-.9,1.3,.95),(-.30,.15,.47),170),lg=((-1.0,1.6,.1),(-.42,.12,.03),170),rr=((1.7,1.6,.1),(.28,.05,-.12),105),af=((-3.0,2.7,1.0),(-.02,0,.05),78),ar=((3.0,2.6,1.1),(.10,0,.06),74),al=((-2.9,-2.7,.8),(-.02,0,.04),78),sil=((1.2,2.2,.1),(.27,.09,-.28),125),bars=((-1.3,1.5,.95),(-.30,.02,.44),75),seat=((2.3,2.0,1.35),(.62,0,.42),105),gri=((-2.4,1.2,-.05),(-.40,.0,.0),120))
SETS=dict(stock=[],a=["crash_guard","flyscreen","mirrors_bar_end","acc_akrapovic","acc_clutch_cover","acc_ignition_cover","acc_pillion_cover","acc_radiator_grille","acc_bungs_front","acc_bungs_rear","acc_orange_caps","acc_rim_stickers_front","acc_rim_stickers_rear","acc_wave_disc"],b=["acc_bar_ends","acc_exhaust_cover","acc_ergo_seat","acc_grab_handles","acc_rack","acc_top_case","acc_tank_bag","acc_bungs_swingarm","crash_guard"],c=["acc_seat_bag","acc_akrapovic"])
fit_=SETS[os.environ.get("SET","stock")]; OFF={"mirrors_bar_end":["mirrors_stock"],"acc_akrapovic":["silencer_cover"],"acc_exhaust_cover":["silencer_cover"],"acc_pillion_cover":["seat_pillion"],"acc_ergo_seat":["seat_pillion"],"acc_wave_disc":["disc_front"]}
for o in list(bpy.data.objects):
    if (o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end")) and o.name not in fit_: o.hide_render=True
    if any(o.name in OFF.get(q,[]) for q in fit_): o.hide_render=True
k=os.environ.get("ONLY"); shots("c_"+LIV+"_",{n:S[n] for n in k.split(",")} if k else S)
