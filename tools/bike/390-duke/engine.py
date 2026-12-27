# engine.py: builds the engine (lc4c.py and the parts it calls) with its own names, so nothing in it can disturb the other modules
CC=COV; AM=M_["alu"]; _g=dict(globals()); exec(open("lc4c.py").read(),_g); EG,EB,PLG,HNG=[_g[k] for k in("EG","EB","PLG","HNG")]
