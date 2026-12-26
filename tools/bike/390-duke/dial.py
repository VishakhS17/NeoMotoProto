# dial.py: draws the TFT picture that sits on the screen glass (own drawing, laid out like the bike's street view)
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
W,H=1664,1100; K=2; X=lambda x:(x-205)/580*W*K; Y=lambda y:(y-780)/400*H*K; P=lambda L:[(X(a),Y(b)) for a,b in L]; Z=W*K/580
im=Image.new("RGB",(W*K,H*K),(7,8,10)); d=ImageDraw.Draw(im)
def F(s,w="Regular"): f=ImageFont.truetype("C:/Windows/Fonts/bahnschrift.ttf",int(s*Z)); f.set_variation_by_name(w); return f
def T(x,y,s,t,c=(236,240,242),w="Regular",a="mm"): d.text((X(x),Y(y)),t,font=F(s,w),fill=c,anchor=a)
def cur(Q,n=24):
    Q=[np.array(q,float) for q in Q]; Q=[2*Q[0]-Q[1]]+Q+[2*Q[-1]-Q[-2]]; o=[]
    for i in range(1,len(Q)-2):
        a,b,c,e=Q[i-1:i+3]
        for k in range(n): t=k/n; o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3)))
    return o+[tuple(Q[-2])]
d.rectangle(P([(262,838),(722,1118)]),fill=(9,11,13))
out=cur([(331,1045),(318,1000),(318,955),(334,912),(366,884),(410,876)]); inn=cur([(376,1020),(368,985),(376,948),(400,924),(440,915)])
d.polygon(P(out+[(660,876),(612,915)]+inn[::-1]),fill=(27,38,45))
d.line(P(out[:int(len(out)*.62)]),fill=(240,244,246),width=int(5*Z),joint="curve"); d.line(P([(578,874),(660,874)]),fill=(255,66,34),width=int(3*Z))
for t in(.22,.42,.62): a=out[int(len(out)*t)]; d.line(P([a,(a[0]+9,a[1]+2)]),fill=(9,11,13),width=int(2*Z))
for k,(x,y) in enumerate([(351,1003),(351,972),(361,944),(383,919),(412,903),(447,898),(481,898),(515,898),(549,898),(583,898)]): T(x,y,15,str(k+1),(255,72,40) if k==9 else (104,118,126),"SemiBold")
T(320,879,17,"11:48",w="SemiBold",a="rm") if 0 else T(357,880,16,"11:48 am",w="SemiBold",a="rm"); T(320,1042,17,"190",w="SemiBold",a="rm"); T(323,1045,9,"km",(190,198,202),a="lm")
T(688,899,60,"N",(38,214,62),"SemiBold")
# slashed zero
d.rounded_rectangle(P([(544,942),(606,1006)]),radius=int(12*Z),outline=(244,247,248),width=int(8*Z)); d.line(P([(560,991),(591,956)]),fill=(244,247,248),width=int(6*Z)); T(595,1014,10,"km/h",(200,206,210))
for y,t in((956,"O.K."),(990,"Street")): d.rounded_rectangle(P([(622,y-15),(711,y+15)]),radius=int(5*Z),fill=(24,33,41)); T(674 if y<970 else 667,y,16,t,w="SemiBold")
d.line(P([(646,947),(646,960)]),fill=(214,222,226),width=int(3*Z)); d.line(P([(639,963),(654,963)]),fill=(214,222,226),width=int(2*Z)); d.line(P([(647,950),(652,950)]),fill=(214,222,226),width=int(2*Z)); d.line(P([(647,955),(652,955)]),fill=(214,222,226),width=int(2*Z))
for x,a,b in((413,"ABS","ROAD"),(568,"MTC","ON")): d.ellipse([X(x)-15*Z,Y(1043)-15*Z,X(x)+15*Z,Y(1043)+15*Z],fill=(150,186,204)); T(x,1043,11,a,(10,16,20),"Bold"); T(x+22,1043,17,b,w="SemiBold",a="lm")
d.line(P([(268,1066),(714,1066)]),fill=(58,84,98),width=int(1.6*Z))
for x in(377,490,602): d.line(P([(x,1069),(x,1108)]),fill=(44,60,70),width=int(1.4*Z))
for x,a,b,u in((321,"Odometer","1088","km"),(434,"Battery","12.9","V"),(546,"Ø Speed 1","51","km/h"),(659,"Trip 1","38.9","km")): T(x,1080,15,a,(176,188,194)); T(x-5,1099,17,b,w="SemiBold"); T(x+(26 if len(b)>2 else 17),1101,9,u,(176,188,194),a="lm")
# oil lamp
d.line(P([(314,858),(320,853),(330,853),(338,857)]),fill=(226,44,30),width=int(2.4*Z)); d.line(P([(316,860),(332,860),(338,856)]),fill=(226,44,30),width=int(2.4*Z))
im.resize((W,H),3).save("tex/dial_screen.png")
