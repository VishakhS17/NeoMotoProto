import bpy
s=open("tlook.py").read(); i=s.index("enumerate(["); j=s.index("]):",i)
s=s[:i]+'enumerate([("f1",-112,40,(-.14,.18,.29),.75,85),("f2",112,40,(-.14,-.18,.29),.75,85)'+s[j:]; exec(s)
dg=bpy.context.evaluated_depsgraph_get(); cam=sc.camera; import collections; H=collections.Counter()
fr=[cam.matrix_world@v for v in cam.data.view_frame(scene=sc)]; o0=cam.matrix_world.translation
for a in range(200):
    for b in range(180):
        u,w=a/199,b/179; p=fr[0]*(u*w)+fr[1]*(u*(1-w))+fr[2]*((1-u)*(1-w))+fr[3]*((1-u)*w); h=sc.ray_cast(dg,o0,(p-o0).normalized())
        if h[0] and h[4].name.startswith(("liner","shroud","tank_wing")) and abs(h[1].z-.29)<.02 and -.22<h[1].x<-.02 and h[4].name!="shroud": H[h[4].name,round(h[1].x,2)]+=1
print("WHO",sorted(H.items()))
