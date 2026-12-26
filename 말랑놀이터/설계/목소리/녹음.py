# 말랑 목소리 녹음: 대사 목록(json: [[언어, 글], …]) → 소리 폴더(mp3) + index.json
# 쓰는 법: python3 녹음.py <대사.json> <소리 폴더> <일꾼 번호> <일꾼 수> [쓰레드]
# 목소리: Supertonic 3 (MIT, 기기 안에서 만드는 합성 목소리), 3번. 만든 소리를 받아쓰기 프로그램으로 다시 들어 보고 글과 다르면 다시 녹음합니다.
import sys,json,os,re,hashlib,subprocess,difflib
import numpy as np
sys.path.insert(0,'/home/user/tts/src')
from v import tts,gen
from b import rec,hear,sim
LIST,OUT,ME,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);TH=int(sys.argv[5]) if len(sys.argv)>5 else 2
SID=3;os.makedirs(OUT,exist_ok=True)
SINO='영일이삼사오육칠팔구십';NAT=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열']
ABC=dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ','에이 비 씨 디 이 에프 지 에이치 아이 제이 케이 엘 엠 엔 오 피 큐 알 에스 티 유 브이 더블유 엑스 와이 지'.split()))
def spoken(l,s):
    s=re.sub(r'[…~]+',' ',s).replace('·',', ').strip()
    if l=='ko':
        s=re.sub(r'1번째','첫 번째',s);s=re.sub(r'(\d+)(번째|마리|개|장)',lambda m:NAT[int(m[1])]+' '+m[2] if 0<int(m[1])<=10 else m[0],s)
        s=re.sub(r'(\d+)단계',lambda m:SINO[int(m[1])]+' 단계' if int(m[1])<=10 else m[0],s)
        s=re.sub(r'\d',lambda m:SINO[int(m[0])],s);s=re.sub(r'(?<![A-Za-z])[A-Z](?![A-Za-z])',lambda m:ABC[m[0]],s)
    return s if re.search(r'[.!?]$',s) else s+'!'
key=lambda l,s:('k' if l=='ko' else 'e')+re.sub(r'[\W_]','',s).lower()
name=lambda k:hashlib.sha1(k.encode()).hexdigest()[:16]
def polish(x,sr):
    n=int(.01*sr);e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));m=e.max();on=np.where(e>max(.012,m*.035))[0]
    if len(on)==0:return None
    x=x[max(0,on[0]-int(.03*sr)):on[-1]+int(.11*sr)].copy();f=int(.012*sr);x[:f]*=np.linspace(0,1,f);t=int(.07*sr);x[-t:]*=np.linspace(1,0,t)
    e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));v=np.sqrt((x[e>e.max()*.12]**2).mean());x=x*(10**(-14.5/20)/v)
    a=np.abs(x);x=np.where(a>.6,np.sign(x)*(.6+.36*np.tanh((a-.6)/.36)),x);return x.astype(np.float32)
T=tts(TH);RK,RE=rec(TH)
L=[x for i,x in enumerate(json.load(open(LIST))) if i%N==ME];idx=OUT+f'/i{ME}.jsonl';have=set()
for f in os.listdir(OUT):
    if f.endswith('.jsonl'):have|={json.loads(q)['k'] for q in open(OUT+'/'+f)}
fo=open(idx,'a')
for l,s in L:
    k=key(l,s)
    if k in have or len(k)<2:continue
    have.add(k);t=spoken(l,s);short=len(re.sub(r'\W','',t))<=(5 if l=='ko' else 8);best=None
    base=.74 if short else .92
    for j,(sp,tx) in enumerate([(base,t),(base*.93,t),(base,re.sub('!$','.',t)),(base*1.08,t)]):
        x,sr=gen(T,tx,SID,l,sp,8);x=polish(x,sr)
        if x is None:continue
        h=hear(RK if l=='ko' else RE,x,sr);q=max(sim(t,h),sim(s,h));d=len(x)/sr
        if best is None or q>best[0]:best=(q,x,sr,h,d)
        if q>=(.8 if l=='ko' else .74):break
    if not best:continue
    q,x,sr,h,d=best;subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0',OUT+'/'+name(k)+'.mp3'],input=x.tobytes(),check=True)
    fo.write(json.dumps(dict(k=k,l=l,s=s,q=round(q,3),d=round(d,2),h=h,f=name(k)),ensure_ascii=False)+'\n');fo.flush()
print('끝',ME)
