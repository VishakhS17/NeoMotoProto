import rect,numpy as np
rect.H[31]=rect.H[21]
for q in(6,10,16,21,25,31,62,50):
    a=np.asarray(rect.rect(q).convert("RGB")).astype(int)
    for z in((.205,.225,.30,.345,.37) if q!=50 else (.22,.28)):
        y=int((.40-z)*1350); r=a[y]; X=[int((.22-x)*1350) for x in(-.06,-.285)]; seg=[]; s=X[0]; 
        for x in range(X[0]+1,X[1]):
            if np.abs(r[x]-r[max(s,x-3)]).max()>26 and x-s>2:
                seg.append((round(.22-s/1350,3),tuple(np.median(r[s:x],0).astype(int)))); s=x
        seg.append((round(.22-s/1350,3),tuple(np.median(r[s:X[1]],0).astype(int))))
        print(q,z," ".join(f"{p}:{'/'.join(map(str,c))}" for p,c in seg))
print("orig colours in bright, flat areas of the owner photos")
from PIL import Image
for q,b in((7,(.36,.36,.40,.42)),(17,(.3,.5,.36,.56)),(19,(.45,.3,.5,.35)),(57,(.4,.4,.45,.45)),(56,(.35,.4,.4,.44)),(62,(.35,.4,.4,.43)),(64,(.4,.4,.45,.45)),(50,(.3,.41,.35,.42))):
    I=Image.open(f"col/{q:02d}.png").convert("RGB"); w,h=I.size; c=np.asarray(I.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))).reshape(-1,3); print(q,np.median(c,0))
