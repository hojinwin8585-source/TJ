# 받아쓰기로 잘못 들리는 소리만 여러 빠르기로 다시 녹음해, 더 맞게 들리는 것으로 바꿈
# 쓰는 법: python3 다시녹음.py <소리 폴더> <일꾼 번호> <일꾼 수>
import sys,json,glob,subprocess,re,os
O,ME,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);sys.argv=['x','/dev/null',O,'0','1','1']
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'녹음.py')).read();exec(src[:src.index('L=[x for')])
q={}
for f in sorted(glob.glob(O+'/*.jsonl')):
    for x in open(f):x=json.loads(x);q[x['k']]=x
bad=[x for x in sorted(q.values(),key=lambda x:x['k']) if x['q']<.78];fo=open(f'{O}/z{ME}.jsonl','a');ok=0
for x in bad[ME::N]:
    t=spoken(x['l'],x['s']);b=None
    for sp in(.72,.8,.88,.97,1.05):
        for st,tx in((12,t),(16,re.sub('!$','.',t))):
            a,sr=gen(T,tx,SID,x['l'],sp,st);a=polish(a,sr)
            if a is None:continue
            h=hear(RK if x['l']=='ko' else RE,a,sr);s=max(sim(t,h),sim(x['s'],h))
            if b is None or s>b[0]+.02:b=(s,a,h,len(a)/sr)
        if b and b[0]>=.9:break
    if b and b[0]>x['q']+.04:
        subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0',O+'/'+x['f']+'.mp3'],input=b[1].tobytes(),check=True)
        x.update(q=round(b[0],3),h=b[2],d=round(b[3],2));fo.write(json.dumps(x,ensure_ascii=False)+'\n');fo.flush();ok+=1
print('나아진 것',ok,'/',len(bad[ME::N]))
