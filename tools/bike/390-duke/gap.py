# gap.py: the space between tank and fork: frame spars into the steering head, ignition cover, inner panels. Closes the view through the bike
FC=[]; FO_=M_["frame"]
_o=bpy.data.objects["tank_top"]; bm=bmesh.new(); bm.from_mesh(_o.data)      # straight front edge on the tank, instead of the ragged one
for s in(1,-1):
    g=[f for f in bm.faces if f.calc_center_median().y*s>.02]; g=list({v for f in g for v in f.verts}|{e for f in g for e in f.edges})+g
    bmesh.ops.bisect_plane(bm,geom=g,plane_co=(-.2000,s*.1455,.3),plane_no=V3(-.949,-s*.314,0),clear_outer=True)
_n=V3(-.949,-.314,0).normalized(); _e=sorted({tuple(round(c,4) for c in v.co) for v in bm.verts if v.co.y>.02 and abs((v.co-V3(-.2000,.1455,.3)).dot(_n))<2e-4},key=lambda p:p[1]); bm.to_mesh(_o.data); bm.free()
_k=np.array(_e); _k=_k[(_k[:,2]>.27)]; _y=np.linspace(_k[0,1],_k[-1,1],40); _f=np.polyfit(_k[:,1],_k[:,2],4); _x=np.interp(_y,_k[:,1],_k[:,0]); print("INFO seam",len(_k),_k[0],_k[-1])
for s in(1,-1): FC.append(tube("bead",[V3(x,s*y,float(np.polyval(_f,y))+.0004) for x,y in zip(_x,_y)],.0034,TR_,14))
_o=bpy.data.objects['tank_flank']; bm=bmesh.new(); bm.from_mesh(_o.data); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(-.2640,0,.3),plane_no=V3(-1,0,0),clear_outer=True)      # and no torn tip on the flank
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5); bm.normal_update(); _w=[f for f in bm.faces if abs(f.normal.y)>.25 and f.normal.y*f.calc_center_median().y<0]; bmesh.ops.reverse_faces(bm,faces=_w); print("INFO flank faces turned the right way out",len(_w),"of",len(bm.faces)); bm.to_mesh(_o.data); bm.free(); _o.data.polygons.foreach_set("use_smooth",[True]*len(_o.data.polygons)); [_o.data.attributes.remove(_o.data.attributes[k]) for k in [k.name for k in _o.data.attributes] if k=="custom_normal"]; _o.data.set_sharp_from_angle(angle=.6)
YP=lambda y,w,h:V3(fax(.3720),0,.3720)+V3(0,y,0)+bk_*w+ax_*h
for s in(1,-1):
    q=lambda x,y,z:(x,s*y,z)
    # trellis: a thick tube back from the top of the steering head, a second up from its foot, meeting in a V (side photos, headlight photos 3 and 5)
    UT=[q(-.3820,.0230,.3200),q(-.3300,.0540,.2860),q(-.2700,.0830,.2470),q(-.2000,.1020,.2040),q(-.1300,.1060,.1640)]; LT_=[q(-.4320,.0200,.2020),q(-.3500,.0520,.2210),q(-.2660,.0830,.2420)]
    FC.append(tube("trellis_up",spl(UT,9),.0190,FO_,32)); FC.append(tube("trellis_lo",spl(LT_,9),.0148,FO_,28))
    def bead(a,b,at,r): a,b=V3(*a),V3(*b); d=(b-a).normalized(); a=a+d*at; FC.append(tube("weld",[a,a+d*.0010,a+d*.0036,a+d*.0046],[r+.0002,r+.0019,r+.0019,r+.0002],FO_,32))
    bead(UT[0],UT[1],.0170,.0190); bead(LT_[0],LT_[1],.0170,.0148); bead(LT_[2],LT_[1],.0215,.0148)
    # pressed plate standing on the upper tube, with the groove down its middle
    uy=lambda x:float(np.interp(x,[-.3820,-.3300,-.2700,-.2000],[.0230,.0540,.0830,.1020])); uz=lambda x:float(np.interp(x,[-.3820,-.3300,-.2700,-.2000],[.3200,.2860,.2470,.2040])); PLT=[(-.3560,.0290),(-.3480,.0390),(-.2900,.0530),(-.2580,.0560),(-.2580,.0060),(-.3560,.0060)]
    GR=[(-.3230,.0430),(-.3110,.0450),(-.3110,.0270),(-.3150,.0230),(-.3190,.0230),(-.3230,.0270)]
    FC.append(drape("plate",[(x,uz(x)+v) for x,v in PLT],[[(x,uz(x)+v) for x,v in GR]],.0050,FO_,s,lambda x,z:uy(x)+.0100,.0016,.006)); FC.append(drape("groove",[(x+(.004 if x>-.317 else -.004),uz(x)+v+(.004 if v>.03 else -.004)) for x,v in GR],[],.0024,FO_,s,lambda x,z:uy(x)+.0068,.0008,.003))
    # black infill set back between the two tubes, with a raised field, and the darkness below it
    IN=[(-.4060,.0060,.2960),(-.2700,.0650,.2400),(-.4280,.0040,.2130)]; FC.append(hull([q(x,y+d,z) for x,y,z in IN for d in(0,.0060)],TR_,.0012,2)); cx,cz=np.mean([p[0] for p in IN]),np.mean([p[2] for p in IN]); cy=np.mean([p[1] for p in IN]); FC.append(hull([q(cx+(x-cx)*.66,cy+(y-cy)*.66+d,cz+(z-cz)*.66) for x,y,z in IN for d in(.0040,.0092)],TR_,.0016,3))
    FC.append(hull([q(-.4200,.0140,.2040),q(-.2660,.0640,.2360),q(-.2250,.0880,.0800),q(-.4350,.0180,.1550),q(-.4200,.0040,.2040),q(-.2660,.0540,.2360),q(-.2250,.0780,.0800),q(-.4350,.0080,.1550)],TR_,.0030,3))
    FC.append(hull([q(-.2350,.0600,.2960),q(-.2350,.0600,.2140),q(-.2350,.0800,.2200),q(-.2350,.0800,.2900),q(-.1300,.0880,.3080),q(-.1300,.1020,.3020),q(-.1300,.0880,.2300),q(-.1300,.1020,.2340)],TR_,.0050,3))
    # inner panel: from the spar, dipping, up to the shroud's black wing
    R=[[(-.150,.1170,.2700),(-.150,.1220,.3000),(-.150,.1300,.3260)],[(-.2450,.0960,.2050),(-.2450,.1130,.2500),(-.2450,.1380,.2890)],[(-.2900,.0820,.2000),(-.2900,.1020,.2180),(-.2900,.1390,.2620)],[(-.3450,.0600,.1880),(-.3450,.0920,.1850),(-.3450,.1450,.2220)],[(-.4000,.0350,.1680),(-.4000,.0900,.1420),(-.4000,.1560,.1840)],[(-.4250,.0350,.1450),(-.4250,.0940,.1200),(-.4250,.1600,.1660)],[(-.5000,.1100,.0800),(-.5000,.1300,.0800),(-.5000,.1640,.1080)],[(-.5650,.1120,.0320),(-.5650,.1320,.0320),(-.5650,.1620,.0530)]]
    FC.append(bake_(skin_("inner",[[q(*p) for p in r] for r in R],TR_,16,6,mirror=False,thick=.0030)))
for s in(1,-1): FC.append(bake_(skin_("strip",[[(x,s*y,z) for x,y,z in r] for r in([(-.150,.1080,.3700),(-.150,.1400,.3300)],[(-.2000,.1130,.3520),(-.2000,.1420,.3180)],[(-.2400,.1140,.3280),(-.2400,.1440,.2980)],[(-.2720,.1180,.2920),(-.2720,.1430,.2760)])],TR_,6,6,mirror=False,smooth=False,thick=.0016)))
FC.append(tube("head_tube",[V3(fax(z)+.0120,0,z) for z in(.1840,.1850,.1930,.1940,.3100)],[.0310,.0325,.0325,.0292,.0292],FO_,48,axis=ax_))
FC.append(tube("headset",[V3(fax(z),0,z) for z in(.3000,.3010,.3570,.3640)]+[V3(fax(.3641),0,.3641)],[.0330,.0345,.0345,.0330,.0050],TR_,48,axis=ax_))
# ignition cover round the lock, tapering to the steering head, and the wall under the tank cover's front edge
FC.append(hull([YP(s*y,w,h) for y,w,h in((.0200,.0490,-.0020),(.0290,.0740,-.0020),(.0560,.1300,-.0010),(.0250,.0470,-.0140),(.0340,.0740,-.0140),(.0620,.1320,-.0140),(.0240,.0480,-.0600),(.0580,.1300,-.0600)) for s in(1,-1)],TR_,.0030,4))
FC+=[tube("lockring",[YP(0,.0760,h) for h in(-.0030,.0000,.0016)],[.0275,.0275,.0250],TR_,56),hull([(x,y,z) for x in(-.2580,-.2300) for y in(-.0980,.0980) for z in(.2550,.3680)],TR_,.0030,2)]
FC.append(hull([(x,y,z+(x+.44)*-.3) for x in(-.4900,-.3950) for y in(-.0480,.0480) for z in(.2950,.3300)],TR_,.0040,3))
FC.append(hull([(x,y,z) for x,z in((-.3600,.3360),(-.4120,.3360),(-.4480,.3020),(-.3600,.3560),(-.4060,.3560),(-.4480,.3260)) for y in(-.0460,.0460)],TR_,.0030,3))
FC.append(slab([(-.2500,.3000),(-.3700,.2500),(-.4200,.1450),(-.4000,.1050),(-.2700,.1150)],-.0340,.0340,TR_,.0040))
join("front_core",FC)
