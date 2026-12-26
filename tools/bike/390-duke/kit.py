# kit.py: KTM's two graphics kits, lifted off the flat product pictures and laid on the tank and shrouds
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from art import W,H,T,X0,X1,Z0,Z1,K,mask,lay,CREASE,SUBF,SUBH
B="../../bikes/390-duke/oem-parts/"; f=.9422
def kit(src,ox,oy,scale,pieces,base,out):
    im=Image.open(B+src).convert("RGB"); a=np.asarray(im).astype(int); bg=(a.min(2)>236); l,n=nd.label(bg); s=nd.sum(bg,l,range(1,n+1)); bg=np.isin(l,[i+1 for i,v in enumerate(s) if v>1500]); a[bg]=0
    ink=~nd.binary_dilation(bg,iterations=2); idx=nd.distance_transform_edt(~ink,return_distances=False,return_indices=True); solid=np.asarray(im)[idx[0],idx[1]]; big=Image.new("RGB",(W,H*2))
    for i,side in enumerate("RL"):
        o=Image.new("RGB",(W,H),base["panel"]); lay(o,mask([[(.135,.55),(.135,.262),(.012,.080),(-.02,.060),(-.262,.060),(-.262,.095),(-.40,.03),(-.66,-.05),(-.66,.55)]]),base["low"]); lay(o,mask([CREASE]),base["top"]); lay(o,mask([[(-.262,.075),(-.295,-.12),(-.40,-.12),(-.53,.015),(-.462,.040)]]),(26,26,28)); lay(o,mask([SUBF]+SUBH),base["sub"])
        for name in("tank","shroud"):
            q=[((x-ox)/scale,(y-oy)/scale) for x,y in pieces[side][name]]; D=np.array(T(PLACE[name])); M=np.linalg.lstsq(np.c_[D,np.ones(len(D))],np.array(q),rcond=None)[0]; lab,_=nd.label(ink); g=np.array([((x-ox)/scale,(y-oy)/scale) for x,y in pieces[side]["gap"]]); g=g[g[:,0].argsort()]; yy,xx=np.mgrid[0:ink.shape[0],0:ink.shape[1]]; gl=np.interp(xx,g[:,0],g[:,1]); pts=np.array([((x-ox)/scale,(y-oy)/scale) for n_ in("tank","shroud") for x,y in pieces[side][n_]]); bx=(xx>pts[:,0].min()-9)&(xx<pts[:,0].max()+9)&(yy>pts[:,1].min()-9)&(yy<pts[:,1].max()+9); k=0; m=Image.fromarray(((ink&bx&((yy<gl) if name=="tank" else (yy>=gl)))*255).astype(np.uint8)); C=(M[0,0],M[1,0],M[2,0],M[0,1],M[1,1],M[2,1]); w=Image.fromarray(solid).transform((W,H),Image.AFFINE,C,Image.BICUBIC); mm=m.transform((W,H),Image.AFFINE,C,Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)).point(lambda v:max(0,min(255,(v-108)*7))); print(out,side,name,"piece",k,round(np.asarray(mm).mean()/255,3)); o.paste(w.filter(ImageFilter.UnsharpMask(6,120,2)),(0,0),mm)
        big.paste(o,(0,H*i))
    big.save(f"tex/livery-{out}.png"); return big
PLACE=dict(tank=[(.108,.250),(-.085,.425),(-.262,.318)],shroud=[(-.095,.165),(-.548,.152),(-.612,-.006),(-.205,.292)])
fac=dict(R=dict(tank=[(467,1365),(695,1268),(770,1340)],gap=[(592, 1374), (625, 1348), (660, 1331), (700, 1331), (775, 1343), (900, 1345)],shroud=[(592,1382),(868,1358),(770,1455),(690,1330)]),L=dict(tank=[(416,1362),(192,1258),(112,1328)],gap=[(290, 1368), (262, 1345), (225, 1330), (180, 1328), (110, 1333), (0, 1338)],shroud=[(290,1374),(12,1342),(102,1440),(190,1326)]))
sty=dict(R=dict(tank=[(1341,1364),(1548,1287),(1616,1347)],gap=[(1472, 1378), (1500, 1352), (1530, 1344), (1570, 1346), (1620, 1352), (1720, 1356)],shroud=[(1472,1381),(1709,1360),(1616,1453),(1550,1343)]),L=dict(tank=[(1327,1364),(1122,1287),(1054,1347)],gap=[(1196, 1378), (1168, 1352), (1138, 1344), (1100, 1346), (1050, 1352), (950, 1356)],shroud=[(1196,1381),(959,1360),(1050,1452),(1120,1343)]))
a=kit("factory-graphics-kit-96008999100.jpg",0,930,930/987,fac,dict(panel=(27,27,29),low=(255,100,4),top=(255,104,10),sub=(30,30,32)),"kit-factory")
b=kit("style-sticker-kit-96008999000.jpg",940,930,560/711,sty,dict(panel=(27,27,29),low=(20,20,22),top=(20,20,22),sub=(30,30,32)),"kit-style")
s=Image.new("RGB",(1900,1400))
for i,q in enumerate((a,b)): q=q.copy(); q.thumbnail((940,1400)); s.paste(q,(i*950,0))
s.save("v.png")
