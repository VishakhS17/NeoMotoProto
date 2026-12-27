# wlook.py: the black cover's front corner with the handlebar parts hidden, from stage3.blend (never saved). PART=0|1
import bpy
s=open("tlook.py").read(); i=s.index("enumerate(["); j=s.index("]):",i)
s=s[:i]+'enumerate([("w1",-35,25,(-.25,.14,.33),.6,85),("w2",-70,20,(-.25,.14,.33),.6,85)'+s[j:]
s=s.replace("r.resolution_x,r.resolution_y=1000,900","r.resolution_x,r.resolution_y=1000,900\nfor o in bpy.data.objects:\n    if o.type=='MESH' and o.name.split('.')[0] in ('cockpit','mirrors_stock','headlight','front_indicators'): o.hide_render=True",1); exec(s)
