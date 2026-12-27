# recolor.py: engine colours as they must be for the page's light. Writes them into ekit.py and recolor.json (for recolor.mjs)
import re,json
C={"case_engine":((172,171,168),.42,.42),"case_engine_bright":((206,205,202),.50,.36),"case_engine_dark":((104,105,108),.30,.48),"case_black_face":((100,101,104),.12,.50),"case_black":((74,74,76),.10,.46),"case_black_smooth":((92,93,96),.18,.40),"case_cover_left":((74,75,78),.18,.44),"engine_plastic":((74,74,76),0,.52),"hanger_grey":((84,85,88),.10,.47)}
s=open("ekit.py",encoding="utf8").read()
for n,(c,m,r) in C.items(): s,k=re.subn(r'_cast\("'+n+r'",\([\d,]+\),[\d.]+,[\d.]+,',f'_cast("{n}",({c[0]},{c[1]},{c[2]}),{m},{r},',s); assert k==1,n
for n,c in(("hose_black",(38,38,40)),("bolt_black",(48,48,51))): s,k=re.subn(r'mat\("'+n+r'",\([\d,]+\)',f'mat("{n}",({c[0]},{c[1]},{c[2]})',s); assert k==1; C[n]=(c,None,None)
open("ekit.py","w",encoding="utf8",newline="\n").write(s); json.dump(C,open("recolor.json","w")); print("EDIT OK")
