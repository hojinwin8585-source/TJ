"""python 만들기.py 음식 [이름 ...] → 나온것/음식.json. 이름을 주면 그것만 다시 만들어 끼움"""
import sys,os,json,time,importlib;D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D)
import traceback,틀 as L;from 틀 import *
pk,only=sys.argv[1],sys.argv[2:];M=importlib.import_module(pk);out={};B=json.load(open(D+'/크기.json'));os.makedirs(D+'/나온것',exist_ok=True)
for k,f in M.F.items():
    if only and k not in only:continue
    t=time.time()
    fit=None if k in M.FACE or k not in B else B[k]
    try:
        pack(k,f(),out,fit)
        if pk=='음식':L.LOW=900;pack(k+'~',f(),out,fit)
    except Exception:print('X',k);traceback.print_exc()
    L.LOW=0
    if time.time()-t>8:print('   느림',k,round(time.time()-t,1))
p=f'{D}/나온것/{pk}{"_"+os.environ["PART"]if"PART"in os.environ else""}.json';json.dump(out,open(p,'w'))
