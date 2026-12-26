# rim.py: close-ups of the side panel's edge, its rear tip and the lid, from stage3.blend -> o/g_r*.png. PART=0|1
import bpy
s=open("tlook.py").read(); i=s.index("enumerate(["); j=s.index("]):",i)
s=s[:i]+'enumerate([("r1",128,30,(.06,.07,.27),.55,85),("r2",165,50,(-.15,.02,.42),.6,85),("r3",105,30,(-.12,.17,.30),1.1,85),("r4",-150,42,(.07,-.06,.27),.6,85)'+s[j:]; exec(s)
