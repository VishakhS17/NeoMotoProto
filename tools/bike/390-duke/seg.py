# seg.py: labels every face of the scan by where it is and what colour it is. Writes lab.npy. Labels in L.
import numpy as np
from matplotlib.path import Path
from scipy.sparse import coo_matrix,csr_matrix
from scipy.sparse.csgraph import connected_components
d=np.load("face.npz"); C,N,A,col,F=d["C"],d["N"],d["A"],d["col"].astype(int),d["F"]; x,y,z=C.T; ay=abs(y); n=len(C)
L=dict(drop=0,paint=1,stripe=2,frame=3,trim=4,seat=5,alu=6,dark=7,gold=8,lens=9,red=10,glass=11,rubber=12,panel=13,guard=14,lampglass=15,blink=16,tail=17)
r_,g_,b_=col.T; mx,mn=col.max(1),col.min(1); sat=mx-mn
orange=(r_>150)&(sat>95)&(g_<r_*.68); red=(r_>70)&(sat>45)&(g_<r_*.45); light=(mn>110)&(sat<70); mid=(mx>62)&(mx<=150)&(sat<40)
FW=(-.6560,-.2600,.2870); RW=(.6605,-.2500,.2970); rf=np.hypot(x-FW[0],z-FW[1]); rr=np.hypot(x-RW[0],z-RW[1])
inside=lambda P:Path(P).contains_points(np.c_[x,z])
# outermost skin seen from each side
B=900; ix=np.clip(((x+1)*B/2).astype(int),0,B-1); iz=np.clip(((z+.6)*B/2).astype(int),0,B-1); key=ix*B+iz; skin=np.zeros(n,bool)
for s in(1,-1): m=np.full(B*B,-9.); k=(y*s>0)&(y*s*0+1>0); np.maximum.at(m,key[k],(y*s)[k]); skin|=k&(y*s>m[key]-.010)
lab=np.full(n,L["trim"],np.int8)
lab[mid]=L["dark"]; lab[light]=L["alu"]; lab[orange]=L["frame"]
# paint: tank and shrouds, with their dark graphics
TANK=[(.115,.255),(.065,.350),(-.075,.424),(-.235,.372),(-.262,.330),(-.225,.312),(-.40,.232),(-.545,.142),(-.612,-.008),(-.590,-.010),(-.440,.052),(-.335,.088),(-.300,.111),(-.200,.126),(-.155,.116),(-.085,.081),(-.005,.077),(.010,.083),(.060,.150),(.050,.165)]
t=inside(TANK); shroud=t&skin&(ay>.095); lab[t&orange&(ay>.02)]=L["paint"]; top=(x>-.10)&(x<.12)&(z>.20)&orange; lab[top]=L["paint"]
upper=z<(.312+(x+.225)*.52+.004); lab[shroud&(red|orange|(upper&(x<-.115)&(z>.312+(x+.225)*.52-.15)&(ay>.150)))]=L["paint"]
# seat: rider and pillion pads, and the orange trim beside them
lab[(x>.02)&(x<.44)&(z>.165+.27*np.clip(x-.05,0,1))&(ay<.125)&~orange&~light]=L["seat"]; lab[(x>.36)&(x<.76)&(z>.285+.20*(x-.44))&(ay<.105)&~orange&~light]=L["seat"]
lab[orange&(x>-.03)&(x<.50)&(z>.128+.17*np.clip(x,0,.3))&(lab!=L["paint"])]=L["stripe"]; lab[orange&(x>.13)&(lab==L["frame"])]=L["trim"]
inner=(np.sign(y)*N[:,1]<np.where(x<-.33,.25,.02))&(N[:,2]<.35)&(ay>.085)&(x<-.20) 
lab[orange&(x<-.27)&(x>-.62)&(z<.14)&(ay>.130)&(z>-.02)&(z<.165+.29*(x+.27)+.03)]=L["paint"]
# melted parts that get modelled again
drop=((rf<.2945)&(ay<np.where(rf>.215,.0640,.0560)))|((rf<.243)&(ay<.080)&(orange|light|red))|((rr<.3085)&(ay<np.where(rr>.215,.0860,.0760)))|((rr<.250)&(ay<.095)&(orange|light|red))
drop|=light&(y<-.055)&inside([(.10,-.10),(.80,-.10),(.80,-.38),(.55,-.38),(.10,-.25)])                       # chain
drop|=inside([(.115,.015),(.170,.075),(.300,.040),(.345,-.030),(.330,-.105),(.215,-.105),(.130,-.055)])&(light|((r_>150)&(g_>110)))      # spring and the block round it
pink=(r_>120)&(r_-b_>22)&(b_>70)&(z<-.20); PIPE=[(.155,-.255),(.155,-.365),(-.155,-.365),(-.290,-.300),(-.300,-.030),(-.225,-.030),(-.235,-.225),(-.170,-.262),(.05,-.285)]
drop|=(pink&inside([(.17,-.24),(.17,-.37),(-.30,-.37),(-.30,-.24)]))|(inside(PIPE)&(y>.02)&(x<-.215)&(ay<.135))
drop|=((rr<.121)&(y<-.076)&(y>-.1185))|((rf<.162)&(y>.036)&(y<.0600))|((abs(z-(-.3425-.19*(x-.55)))<.014)&(x>.40)&(x<.66)&(y<-.076)&(y>-.126))
SIDE=[(-.035,.158),(-.012,.068),(.10,.052),(.22,.042),(.300,-.022),(.335,-.010),(.47,.105),(.63,.222),(.705,.280),(.790,.368),(.735,.378),(.545,.318),(.505,.292),(.445,.218),(.30,.198)]; COOL=[(-.262,.070),(-.295,-.088),(-.392,-.088),(-.505,.020),(-.455,.050)]
lab[(x<-.45)&(z>-.03)&(z<.06)&(ay<.090)&(lab==L['alu'])&(rf>.285)]=L['trim']; light=light&~((x<-.57)&(z>-.03)&(z<.06)&(ay<.090))
lab[(lab==L['paint'])&inner]=L['trim']
mo=np.full(B*B,-9.); np.maximum.at(mo,key,ay); lab[(lab==L['paint'])&(x<-.30)&(z<.24)&(ay<mo[key]-.006)]=L['trim']
dk=~light&~orange; lab[dk&inside(SIDE)&(ay>.060)]=L["panel"]; lab[dk&inside(COOL)&(ay>.100)]=L["panel"]
gd=((z<=-.02)&(z>-.235)&(x<-(.612+.30*(-.02-z)))&(ay>.076)&(x>-.735))|((z>-.02)&(z<.052)&(x>-.79)&((x<-.580)|((ay<.056)&(x<-.47)))&(rf>.2895)); lab[gd&~drop]=L["guard"]
lab[drop]=0; DROP=drop
lab[np.isin(lab,[L["frame"],L["stripe"],L["paint"]])&(x<-.40)&(z>.06)&(ay<.112)&(z>.20+.0*x)]=L["trim"]
# headlight glass and daytime strips, mirror glass, screen, reflectors
HL=(x<-.42)&(z>.155)&(z<.385)&(ay<.135); lab[HL&light]=L["trim"]; lab[(z>.555)&light&(ay>.2)]=L["glass"]; lab[(x>.90)&red&~drop]=L["red"]
lab[(r_>150)&(g_>90)&(b_<110)&(g_>r_*.52)&(x<-.45)&(z<-.10)&(lab!=0)]=L["gold"]
lab[(ay>.235)&(z>.40)&(z<.47)&(x>-.36)&~light]=L["rubber"]
# clear lamp glass: the front skin between the two wings
fr=np.full(400*400,9.); ky=np.clip(((y+.2)*1000).astype(int),0,399)*400+np.clip((z*1000).astype(int),0,399); kk=(x<-.38)&(z>0)&(z<.4)&(ay<.2); np.minimum.at(fr,ky[kk],x[kk]); front=kk&(x<fr[ky]+.007)
GL=[(0,.166),(.040,.172),(.060,.192),(.0665,.225),(.0640,.262),(.0540,.300),(.0400,.322),(.0215,.312),(.0095,.288),(0,.284)]; g2=Path(GL).contains_points(np.c_[ay,z])
lab[(x<-.42)&(z>.155)&(z<.385)&(ay<.0670)&(lab==L["lens"])]=L["trim"]; 
lab[(lab==L["alu"])&(x<-.44)&(x>-.53)&(ay>.150)&(z>.33)&(z<.38)]=L["trim"]; lab[(lab==L["alu"])&(x>.645)&(z>.25)&(z<.38)]=L["panel"]
FK=(np.isin(lab,[L["alu"],L["frame"],L["dark"]]))&(x<-.535)&(x>-.655)&(z<-.028)&(z>-.200)&(ay>.045)&(ay<.110)&(abs(x-(-.565-.46*(-.055-z)))<.030); print("fork y",np.percentile(ay[FK],[3,50,97]).round(4)); lab[FK]=0; DROP|=FK
np.save("lab0.npy",lab)
# tidy: majority of the neighbours, then drown small islands
e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1); fi=np.tile(np.arange(n),3); K=e[:,0].astype(np.int64)*(F.max()+1)+e[:,1]; o=np.argsort(K,kind="stable"); same=K[o][1:]==K[o][:-1]; a,b=fi[o][:-1][same],fi[o][1:][same]
G=csr_matrix((np.ones(len(a)*2,np.float32),(np.r_[a,b],np.r_[b,a])),shape=(n,n)); G2=G+csr_matrix((np.full(n,.5,np.float32),(np.arange(n),np.arange(n))),shape=(n,n)); np.savez("adj.npz",a=a,b=b); nl=len(L)
for it in range(14): one=csr_matrix((np.ones(n,np.float32),(np.arange(n),lab)),shape=(n,nl)); s=np.asarray((G2@one).todense()); new=s.argmax(1); lab=np.where((s.max(1)>s[np.arange(n),lab]+.01)&~DROP&(new!=0),new,lab)
for it in range(3):
    k=lab[a]==lab[b]; nc,cc=connected_components(coo_matrix((np.ones(k.sum()),(a[k],b[k])),shape=(n,n)),directed=False); size=np.bincount(cc,A,nc); small=size[cc]<np.where(np.isin(lab,[L["alu"],L["gold"],L["red"],L["blink"],L["tail"],L["lampglass"]]),6e-6,2.5e-5)
    d_=lab[a]!=lab[b]; P=np.r_[a[d_],b[d_]]; Q=np.r_[b[d_],a[d_]]; s=small[P]&~small[Q]; v=np.zeros((nc,nl),np.float32); np.add.at(v,(cc[P[s]],lab[Q[s]]),1); v[:,0]=0; w=v.argmax(1); ok=v.max(1)>0; lab=np.where(small&ok[cc]&~DROP,w[cc],lab)
lab[DROP]=0; np.save("lab.npy",lab.astype(np.int8)); print({k:int((lab==i).sum()) for k,i in L.items()})
