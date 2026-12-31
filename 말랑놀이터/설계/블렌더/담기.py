"""나온것/*.json → 앱이 읽는 bl-<묶음>.js. 같은 이름은 가장 새로 만든 것을 씀"""
import json,glob,os,sys;D=os.path.dirname(os.path.abspath(__file__));A=os.path.abspath(D+'/../..')
P={}
for p in sorted(glob.glob(D+'/나온것/*.json'),key=os.path.getmtime):P.setdefault(os.path.basename(p)[:-5].split('_')[0],{}).update(json.load(open(p)))
N={'음식':'food','디저트':'sweet','자연':'land'}
for k,d in P.items():
    f=f'{A}/bl-{N[k]}.js';open(f,'w').write("/* 말랑 놀이터 - 블렌더로 만든 모양(설계/블렌더). 손으로 고치지 않음 */\nObject.assign(window.MLBL=window.MLBL||{},"+json.dumps(dict(sorted(d.items())),separators=(',',':'))+");\n");print(f,len(d),'개',os.path.getsize(f)//1024,'KB',sum(x['f']for x in d.values()),'면')
