# 녹음한 소리(녹음.py 의 폴더들)를 앱의 voice/*.js 와 photos/*.js 로 묶음
# 쓰는 법: python3 묶기.py <놀이별 대사.json: {묶음: [[언어, 글], …]}> <앱 폴더> <소리 폴더> …
import sys,json,os,re,base64,glob
P=json.load(open(sys.argv[1]));APP=sys.argv[2];C={}
for d in sys.argv[3:]:
    for f in sorted(glob.glob(d+'/*.jsonl')):
        for q in open(f):
            q=json.loads(q);C[q['k']]=(d+'/'+q['f']+'.mp3',q['q'],q['l'],q['s'])
key=lambda l,s:('k' if l=='ko' else 'e')+re.sub(r'[\W_]','',s).lower()
b=lambda k:base64.b64encode(open(C[k][0],'rb').read()).decode()
os.makedirs(APP+'/voice',exist_ok=True)
for f in glob.glob(APP+'/voice/*.js'):os.remove(f)
use={}
for p,l in P.items():
    for g,s in l:
        k=key(g,s)
        if k in C:use.setdefault(k,set()).add(p)
VX=open(APP+'/vox.js',encoding='utf-8').read();FILE=dict(re.findall(r"(\w+3d):'(\w+)'",VX));FOOD=set(re.findall(r"'(\w+)'",re.search(r"FOOD=\[([^\]]*)",VX)[1]));out={}
fam=lambda p:FILE.get(p,p)
for k,ps in use.items():
    fs={fam(p) for p in ps}
    # 한 놀이만 쓰는 말은 그 놀이 묶음, 같은 파일의 여러 놀이가 쓰면 파일 묶음, 요리 놀이들이 함께 쓰면 food, 그 밖은 base
    t='first' if 'first' in ps else 'base' if 'base' in ps else next(iter(ps)) if len(ps)==1 else next(iter(fs)) if len(fs)==1 else 'food' if fs<=FOOD|{'food'} else None if len(fs)<4 else 'base'
    for p in ([t] if t else ps):out.setdefault(p,{})[k]=1
tot=0
for p,ks in sorted(out.items()):
    t='ML_VOX.put('+json.dumps(p)+','+json.dumps({k:b(k) for k in sorted(ks)},ensure_ascii=False,separators=(',',':'))+');\n';open(f'{APP}/voice/{p}.js','w',encoding='utf-8').write(t);tot+=len(t);print(p,len(ks),len(t)//1024,'KB')
open(APP+'/vox.js','w',encoding='utf-8').write(re.sub(r"HAVE='[^']*'","HAVE='"+' '.join(sorted(out))+"'",VX))
print('모두',len(use),'마디',tot//1024,'KB')
# 사진 낱말: 같은 목소리로 다시 녹음한 것이 맞게 들리면 바꿔 넣음
n=m=0;up=lambda s:s[:1].upper()+s[1:]
for f in sorted(glob.glob(APP+'/photos/*.js')):
    if 'cover' in f or 'credits' in f:continue
    t=open(f,encoding='utf-8').read();i=t.index(',')+1;c=json.loads(t[i:t.rindex(')')])
    for x in c:
        for l,w,z in(('ko',x['k'],'sk'),('en',up(x['e']),'se')):
            k=key(l,w);m+=1
            if k in C and (C[k][1]>=.6 or not x.get(z)):x[z]=b(k);n+=1
    open(f,'w',encoding='utf-8').write(t[:i]+json.dumps(c,ensure_ascii=False,separators=(',',':'))+');\n')
print('사진 낱말',n,'/',m)
