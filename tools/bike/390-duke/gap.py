# gap.py: the space between tank and fork: frame spars into the steering head, ignition cover, inner panels. Closes the view through the bike
FC=[]; FO_=M_["frame"]
_o=bpy.data.objects["tank_top"]; bm=bmesh.new(); bm.from_mesh(_o.data)      # straight front edge on the tank, instead of the ragged one
for s in(1,-1):
    g=[f for f in bm.faces if f.calc_center_median().y*s>.02]; g=list({v for f in g for v in f.verts}|{e for f in g for e in f.edges})+g
    bmesh.ops.bisect_plane(bm,geom=g,plane_co=(-.2000,s*.1455,.3),plane_no=V3(-.949,-s*.314,0),clear_outer=True)
_n=V3(-.949,-.314,0).normalized(); _e=sorted({tuple(round(c,4) for c in v.co) for v in bm.verts if v.co.y>.02 and abs((v.co-V3(-.2000,.1455,.3)).dot(_n))<2e-4},key=lambda p:p[1]); bm.to_mesh(_o.data); bm.free()
_k=np.array(_e); _k=_k[(_k[:,2]>.27)]; _y=np.linspace(_k[0,1],_k[-1,1],40); _f=np.polyfit(_k[:,1],_k[:,2],4); _x=np.interp(_y,_k[:,1],_k[:,0]); print("INFO seam",len(_k),_k[0],_k[-1])
for s in(1,-1): FC.append(tube("bead",[V3(x,s*y,float(np.polyval(_f,y))+.0004) for x,y in zip(_x,_y)],.0034,TR_,14))
_o=bpy.data.objects['tank_flank']; bm=bmesh.new(); bm.from_mesh(_o.data); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(-.2640,0,.3),plane_no=V3(-1,0,0),clear_outer=True); bm.to_mesh(_o.data); bm.free()      # and no torn tip on the flank
YP=lambda y,w,h:V3(fax(.3720),0,.3720)+V3(0,y,0)+bk_*w+ax_*h
for s in(1,-1):
    q=lambda x,y,z:(x,s*y,z)
    # cast spar from the steering head back under the tank, with a sunk panel and its bolts
    FC.append(hull([q(-.3900,.0180,.3420),q(-.3900,.0380,.3380),q(-.3900,.0180,.2360),q(-.3900,.0400,.2400),q(-.2450,.0640,.3080),q(-.2450,.0860,.3000),q(-.2450,.0640,.2120),q(-.2450,.0900,.2180)],FO_,.0060,4))
    FC.append(hull([q(-.2470,.0640,.3060),q(-.2470,.0855,.2990),q(-.2470,.0640,.2140),q(-.2470,.0895,.2190),q(-.1300,.0900,.3150),q(-.1300,.1080,.3080),q(-.1300,.0900,.2300),q(-.1300,.1100,.2340)],FO_,.0050,3))
    n=V3(.33,s*.94,.02).normalized()*-1 if 0 else V3(-.315*1,s*.949,0).normalized(); c=V3(-.3230,s*.0632,.2700); t=V3(.949,s*.315,0).normalized(); B_=Matrix((t,V3(0,0,1),n)).transposed()
    pt=lambda u,v,w:c+t*u+V3(0,0,v)+n*w; O4=[(-.0440,-.0230),(.0420,-.0330),(.0420,.0200),(-.0440,.0360)]
    FC.append(hull([pt(u,v,w) for u,v in O4 for w in(-.0060,.0014)],FO_,.0012,2)); FC.append(hull([pt(u*.80,v*.74,w) for u,v in O4 for w in(-.0040,.0020)],TR_,.0008,2))
    # black infill below the spar, down to the main tube
    FC.append(hull([q(-.4000,.0260,.2500),q(-.2350,.0760,.2300),q(-.2250,.0980,.0800),q(-.4350,.0260,.1550),q(-.4000,.0180,.2500),q(-.2350,.0660,.2300),q(-.2250,.0880,.0800),q(-.4350,.0180,.1550)],TR_,.0030,3))
    # inner panel: from the spar, dipping, up to the shroud's black wing
    R=[[(-.150,.1170,.2700),(-.150,.1220,.3000),(-.150,.1300,.3260)],[(-.2450,.0960,.2050),(-.2450,.1130,.2500),(-.2450,.1380,.2890)],[(-.2900,.0820,.2000),(-.2900,.1020,.2180),(-.2900,.1390,.2620)],[(-.3450,.0600,.1880),(-.3450,.0920,.1850),(-.3450,.1450,.2220)],[(-.4000,.0350,.1680),(-.4000,.0900,.1420),(-.4000,.1560,.1840)],[(-.4250,.0350,.1450),(-.4250,.0940,.1200),(-.4250,.1600,.1660)],[(-.5000,.1100,.0800),(-.5000,.1300,.0800),(-.5000,.1640,.1080)],[(-.5650,.1120,.0320),(-.5650,.1320,.0320),(-.5650,.1620,.0530)]]
    FC.append(bake_(skin_("inner",[[q(*p) for p in r] for r in R],TR_,16,6,mirror=False,thick=.0030)))
for s in(1,-1): FC.append(bake_(skin_("strip",[[(x,s*y,z) for x,y,z in r] for r in([(-.150,.1080,.3700),(-.150,.1400,.3300)],[(-.2000,.1130,.3520),(-.2000,.1420,.3180)],[(-.2400,.1140,.3280),(-.2400,.1440,.2980)],[(-.2720,.1180,.2920),(-.2720,.1430,.2760)])],TR_,6,6,mirror=False,smooth=False,thick=.0016)))
FC.append(tube("headset",[V3(fax(z),0,z) for z in(.3000,.3010,.3570,.3640)]+[V3(fax(.3641),0,.3641)],[.0330,.0345,.0345,.0330,.0050],TR_,48,axis=ax_))
# ignition cover round the lock, tapering to the steering head, and the wall under the tank cover's front edge
FC.append(hull([YP(s*y,w,h) for y,w,h in((.0200,.0490,-.0020),(.0290,.0740,-.0020),(.0560,.1300,-.0010),(.0250,.0470,-.0140),(.0340,.0740,-.0140),(.0620,.1320,-.0140),(.0240,.0480,-.0600),(.0580,.1300,-.0600)) for s in(1,-1)],TR_,.0030,4))
FC+=[tube("lockring",[YP(0,.0760,h) for h in(-.0030,.0000,.0016)],[.0275,.0275,.0250],TR_,56),hull([(x,y,z) for x in(-.2580,-.2300) for y in(-.0980,.0980) for z in(.2550,.3680)],TR_,.0030,2)]
FC.append(hull([(x,y,z+(x+.44)*-.3) for x in(-.4900,-.3950) for y in(-.0480,.0480) for z in(.2950,.3300)],TR_,.0040,3))
FC.append(hull([(x,y,z) for x,z in((-.3600,.3360),(-.4120,.3360),(-.4480,.3020),(-.3600,.3560),(-.4060,.3560),(-.4480,.3260)) for y in(-.0460,.0460)],TR_,.0030,3))
FC.append(slab([(-.2500,.3000),(-.3700,.2500),(-.4200,.1450),(-.4000,.1050),(-.2700,.1150)],-.0340,.0340,TR_,.0040))
join("front_core",FC)
