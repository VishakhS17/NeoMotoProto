timeout 100 node lipshot.mjs; C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
m=[Image.open(f'o/s_l{n}.png').convert('RGB') for n in('off','on','up')]; W=Image.new('RGB',(sum(i.width for i in m),m[0].height)); x=0
for i in m: W.paste(i,(x,0)); x+=i.width
W.save('lp.png')"
