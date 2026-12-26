# full.py: the whole bike without the slow light bake, saved for previews
for f in("base.py","helpers.py","facet.py","wheels.py","under.py","tank.py","front.py","seat.py","chassis.py","cockpit.py","engine.py","internals.py","gap.py","rear.py","finish.py","fill.py"): exec(open(f).read(),dict(globals()) if f in("gap.py","rear.py","fill.py") else globals())
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("stage3.blend")); print("INFO full")
