import sys
from PIL import Image,ImageDraw,ImageFont
M=sys.argv[1]; F=ImageFont.truetype("arial.ttf",20)
P=[("Front tyre, wheel, brake","28",(387,538,753,990)),("Front wheel side, caliper","08",(1226,499,1657,940)),("Rear tyre, brake","33",(645,495,904,1000)),("Engine left","28",(731,462,1097,840)),("Engine right cover","08",(850,607,1162,843)),("Cylinder, head","08",(925,445,1205,693)),("Oil cooler, horn, frame","28",(690,440,880,680)),("Rear shock, footrest","28",(1130,430,1430,740)),("Swingarm, rear hub","08",(480,456,840,800)),("Silencer end","33",(480,570,1040,860)),("Tail, lights, plate","33",(570,409,850,570)),("Seat, cowl","28",(1010,300,1330,500)),("Clocks, top yoke","33",(1000,195,1220,390)),("Side panel, badge","08",(660,470,880,680)),("Tank","28",(740,300,1050,490)),("Fork, mudguard","43",(980,440,1260,760))]
W,H=480,440
for k in range(2):
    s=Image.new("RGB",(4*W+12,4*(H+26)),"white"); d=ImageDraw.Draw(s)
    for i,(n,v,b) in enumerate(P[8*k:8*k+8]):
        X,Y=(i%2)*(2*W+12),i//2*(H+26); d.text((X+4,Y+2),f"{8*k+i+1}. {n}  (photo, ours)",fill="black",font=F)
        for j,(im,z) in enumerate(((Image.open(f"ref2/{v}.png").convert("RGB"),1),(Image.open(f"{M}/f_{v}.png").convert("RGB"),2))):
            c=im.crop(tuple(q*z for q in b)); r=min((W-6)/c.width,H/c.height); s.paste(c.resize((int(c.width*r),int(c.height*r)),3),(X+j*W,Y+24))
    s.save(f"{M}/p{k}.png")
