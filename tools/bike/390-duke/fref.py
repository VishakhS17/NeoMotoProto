import sys; from PIL import Image,ImageOps
R=sys.argv[1]+"/"; G=[("Headlight Reference - 3.jpg",(0,.1,.45,1)),("Headlight Reference - 5.webp",(0,.2,.36,1)),("Front End Reference - 2.jfif",(.45,.2,.95,.75)),("Front End Reference - 6.jpeg",(.55,.45,1,1)),("Orange Front Right.png",(.3,.1,.95,.6)),("Orange Front Left.png",(.05,.1,.7,.6)),("Blue Front Right.png",(.3,.1,.95,.6)),("Blue Front Left.png",(.05,.1,.7,.6))]
s=Image.new("RGB",(2000,1100),"white")
for k,(f,b) in enumerate(G):
    i=Image.open(R+f).convert("RGBA"); q=Image.new("RGBA",i.size,"white"); q.alpha_composite(i); i=q.convert("RGB"); w,h=i.size; i=i.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h))); r=min(496/i.width,545/i.height); s.paste(i.resize((int(i.width*r),int(i.height*r)),Image.LANCZOS),(k%4*500,k//4*550))
s.save("fref.png")
