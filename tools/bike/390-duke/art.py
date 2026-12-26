# art.py: the five paint schemes, drawn on the x,z side view: right side in the top half, left side in the bottom half
import json,numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter,ImageChops
from trace_ktm import KTM
X0,X1,Z0,Z1=-.66,.82,-.10,.44; W=4096; K=W/(X1-X0); H=int(round((Z1-Z0)*K)); S=2; m=json.load(open("marks.json"))
def T(P,k=1): return [((x-X0)*K*k,(Z1-z)*K*k) for x,z in P]
def mask(polys,holes=()):      # even-odd, supersampled
    a=Image.new("1",(W*S,H*S),0)
    for p in polys: q=Image.new("1",a.size,0); ImageDraw.Draw(q).polygon(T(p,S),fill=1); a=ImageChops.logical_xor(a,q)
    return a.convert("L").resize((W,H),Image.LANCZOS)
def lay(im,mk,c):      # c: a colour, or two colours with the x where each starts
    if len(c)==3 and not isinstance(c[0],tuple): im.paste(tuple(c),(0,0),mk); return
    (a,xa),(b,xb)=c; x=np.linspace(X0,X1,W); t=np.clip((x-xa)/(xb-xa),0,1)[None,:,None]; g=(np.array(a)*(1-t)+np.array(b)*t).repeat(H,0); im.paste(Image.fromarray(g.astype(np.uint8)),(0,0),mk)
CREASE=[(.135,.262),(.085,.268),(.047,.302),(-.091,.2765),(-.200,.300),(-.262,.3115),(-.262,.50),(.135,.50)]      # above it: the tank's shoulders
SUBF=[(.788,.372),(.545,.306),(.505,.288),(.452,.222),(.415,.206),(.155,.150),(.170,.146),(.262,.158),(.318,.171),(.352,.146),(.300,.012),(.285,-.030),(.352,-.010),(.63,.215),(.70,.282)]
SUBH=[[(.668,.335),(.610,.300),(.615,.278),(.548,.262),(.470,.232),(.443,.190),(.498,.172),(.560,.222),(.630,.272),(.655,.300)],[(.492,.168),(.440,.180),(.400,.138),(.360,.082),(.378,.078),(.425,.112)]]
SWEEP=[(.272,.157),(.165,.140),(.150,.146),(.035,.128),(.028,.108),(.115,.098),(.195,.116)]; LINE=[(.150,.1465),(.034,.1270),(.034,.1225),(.142,.1405)]
# the 2026 "390", drawn in the same slanted frame as DUKE
O,U,V=np.array([-.1230,.2700]),np.array([-.1330,-.0640]),np.array([-.0740,.0178])
def dig(ps): return [[tuple(O+U*u+V*v) for u,v in p] for p in ps]
D3=[[(.03,1),(.94,1),(.94,.0),(.03,0),(.03,.20),(.70,.20),(.70,.40),(.16,.40),(.16,.60),(.70,.60),(.70,.80),(.03,.80)]]
D9=[[(1.05,1),(1.96,1),(1.96,0),(1.05,0),(1.05,.20),(1.72,.20),(1.72,.38),(1.05,.38)],[(1.29,.58),(1.72,.58),(1.72,.80),(1.29,.80)]]
D0=[[(2.07,1),(2.98,1),(2.98,.0),(2.07,0)],[(2.31,.20),(2.74,.20),(2.74,.80),(2.31,.80)]]
BIG=lambda:dig(D3+D9+D0)
def small(side):      # the little 390 under the lettering
    o,u,v=(np.array([-.4180,.1020]),np.array([-.0405,-.0165]),np.array([-.0075,.0135])) if side=="R" else (np.array([-.5490,.0530]),np.array([.0345,.0152]),np.array([.0035,.0145])); return [[tuple(o+u*a+v*b) for a,b in p] for p in D3+D9+D0]
flip=lambda ps,side:ps
def bigL(): o,u,v=np.array([-.5650,.0660]),np.array([.1215,.0600]),np.array([.0300,.0500]); return [[tuple(o+u*a+v*b) for a,b in p] for p in D3+D9+D0]
def word(side,o,u,k):      # DUKE again, small: the traced letters moved and scaled
    P=[np.array(p) for p in m["duke_"+side]]; A=np.array([-.125,.274]) if side=="R" else np.array([-.560,.068]); return [((p-A)*k+np.array(o)).tolist() for p in clean(P,side)]
def clean(L,side): return [p for p in L if not (max(q[0] for q in p)<-.50 and min(q[1] for q in p)>.17)]
SLOT=[(-.332,.158),(-.352,.152),(-.392,.092),(-.386,.088)]
WEDGE=[(-.352,.0905),(-.470,.0760),(-.588,.0400),(-.625,-.02),(-.40,.04)]
Sx={
 "orange":dict(top=(255,112,6),low=(255,100,4),band=((150,14,22),-.30,(26,24,28),-.52),word=None,small=(30,28,32),panel=(27,27,29),sub=(30,30,32),sweep=((212,38,26),(40,28,29)),line=(255,120,10),stripe=(255,104,6)),
 "blue":dict(top=(126,133,150),low=(0,84,104),deep=(8,36,54),org=(255,88,4),word=(244,245,246),small=(255,150,20),panel=(34,35,38),sub=(142,145,150),sweep=((0,92,116),(0,84,106)),line=(255,150,20),stripe=(255,104,6)),
 "atlantic-blue":dict(top=(52,62,128),low=(26,34,86),big=(246,247,249),wedge=(255,84,14),panel=(26,26,28),sub=(58,59,62),sweep=None,line=(255,88,14),stripe=(34,34,36)),
 "liquid-carbon":dict(top=(168,170,174),low=(24,24,27),big=(222,40,16),wedge=((255,110,40),(255,72,10)),tag=(246,246,246),pin=(236,236,238),panel=(24,24,26),sub=(72,73,77),sweep=((255,96,20),(236,60,14)),line=(255,120,40),stripe=(34,34,36)),
 "slate-grey":dict(top=(255,112,24),low=(92,94,98),big=(176,28,16),wedge=((236,236,236),(255,92,60)),tag=(255,72,30),panel=(28,28,30),sub=(60,61,64),sweep=None,line=(255,96,30),stripe=(34,34,36)),
}
if __name__=="__main__":
    for n,c in Sx.items():
        out=Image.new("RGB",(W,H*2))
        for i,side in enumerate("RL"):
            im=Image.new("RGB",(W,H),c["panel"]); body=mask([[(.135,.55),(.135,.262),(.012,.080),(-.02,.060),(-.262,.060),(-.262,.095),(-.40,.03),(-.66,-.05),(-.66,.55)]]); lay(im,body,c["low"]); lay(im,mask([CREASE]),c["top"])
            lay(im,mask([[(-.262,.075),(-.295,-.12),(-.40,-.12),(-.53,.015),(-.462,.040)]]),(26,26,28)); lay(im,mask([SUBF]+SUBH),c["sub"])
            if c["sweep"]: a,b=c["sweep"]; lay(im,mask([SWEEP]),((a,.26),(b,.05)) if n=="orange" else ((a,.24),(b,.05)))
            lay(im,mask([LINE]),c["line"]); duke=clean(m["duke_"+side],side); org=[p for p in m["org_"+side] if max(q[0] for q in p)-min(q[0] for q in p)>.2]
            if n=="orange": a,xa,b,xb=c["band"]; g=((a,xa),(b,xb)); lay(im,mask(duke),g); lay(im,mask(org),g); lay(im,mask(small(side)),c["small"])
            if n=="blue":
                deep=mask([[(-.105,.281),(-.205,.300),(-.262,.3115),(-.535,.150),(-.575,.066),(-.545,.084),(-.24,.222)]]); lay(im,deep,c["deep"]); lay(im,mask(org),c["org"]); lay(im,mask(duke),c["word"]); lay(im,mask(small(side)),c["small"])
            if "big" in c:
                if n=="liquid-carbon": lay(im,mask([[(.135,.268),(.085,.274),(.047,.308),(-.091,.2825),(-.200,.306),(-.262,.3175),(-.262,.3115),(-.200,.300),(-.091,.2765),(.047,.302),(.085,.268),(.135,.262)]]),c["pin"])
                lay(im,mask(BIG() if side=="R" else bigL()),c["big"]); w=c["wedge"]; lay(im,mask([WEDGE]),w if not isinstance(w[0],tuple) else ((w[0],-.42),(w[1],-.58)))
                if "tag" in c: lay(im,mask(word(side,(-.415,.0700) if side=="R" else (-.545,.0140),0,.30)),c["tag"])
            out.paste(im,(0,H*i))
        out.save(f"tex/livery-{n}.png")
    json.dump(dict(X0=X0,X1=X1,Z0=Z0,Z1=Z1),open("tex/livery.json","w"))
    if len(sys.argv)>1:
        s=Image.new("RGB",(1900,2150))
        for k,n in enumerate(Sx): q=Image.open(f"tex/livery-{n}.png"); q.thumbnail((945,700)); s.paste(q,(k%2*950,k//2*710))
        s.save("v.png")
