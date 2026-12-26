# 실사 낱말카드 만들기: 통합판에서 꺼낸 사진·소리 폴더(meta.json, img/, snd/) → photos/*.js
# 쓰는 법: python3 만들기.py <꺼낸 폴더> <앱 폴더>
import json,sys,os,base64,io
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from importlib import import_module
T=import_module('고른사진').T
from PIL import Image
SRC,APP=sys.argv[1],sys.argv[2];OUT=APP+'/photos';m=json.load(open(SRC+'/meta.json'))
# 낱말을 바로잡은 카드: (한국어, 영어). None 이면 원래 것과 원래 녹음을 씀
FIX={607:('치타','cheetah'),1078:(0,'polar bear'),461:(0,'blocks'),1146:(0,'soccer ball'),1076:(0,'mallard duck'),962:(0,'jeans'),936:(0,'necklace'),1309:(0,'pudding'),2065:(0,'churros'),1437:(0,'cruise ship'),1904:(0,'windmill'),1055:(0,'pot'),1027:(0,'sweater'),980:(0,'stroller'),1094:(0,'diaper'),1468:(0,'flashlight'),772:(0,'eggplant'),650:(0,'zoo'),967:(0,'fountain'),263:(0,'owl'),1639:(0,'triangle'),2811:(0,'lynx'),266:(0,'pine tree'),841:(0,'carnation'),1116:(0,'lotus'),896:(0,'dice'),770:(0,'chopsticks'),59:(0,'soup'),42:(0,'rice'),1067:(0,'green onion'),1163:(0,'bell pepper'),442:(0,'turtle'),1538:(0,'crescent moon'),800:(0,'ribbon'),1005:(0,'headband'),1023:(0,'sunglasses'),871:(0,'cereal'),1373:(0,'hippo'),940:(0,'cotton candy'),288:('배','pear'),634:(0,'toy bricks'),1304:(0,'fishbowl'),2814:('여우원숭이','lemur'),1277:(0,'pickle'),2947:(0,'corn puffs'),1401:(0,'tire'),944:(0,'gas station'),2324:(0,'cargo truck'),2724:(0,'quad bike'),570:(0,'elevator'),1292:(0,'laptop'),929:(0,'coins'),1589:(0,'doorbell'),914:(0,'trash can'),2477:(0,'amusement park'),872:(0,'hair salon'),745:(0,'eraser'),831:(0,'notebook'),734:(0,'tape'),963:(0,'ladder'),1748:(0,'shovel'),1342:(0,'fire extinguisher'),978:(0,'button'),1962:(0,'saw'),564:(0,'jump rope'),2745:('반달','half moon'),1080:(0,'typhoon'),1529:('로켓 발사','rocket launch'),2606:(0,'banana tree'),2614:(0,'baobab tree'),827:(0,'spider web'),466:(0,'soccer'),1125:('물감','paint'),1128:(0,'hill'),913:(0,'valley'),93:(0,0)}
CROP={53:(0,0,.55,1),52:(.13,0,.82,1)}
b64=lambda b:base64.b64encode(b).decode()
def img(p):
    raw=open(f'{SRC}/img/{p}.webp','rb').read();im=Image.open(io.BytesIO(raw));w,h=im.size
    c=CROP.get(int(p))
    if not c and w/h>1.9:c=(.5-.95*h/w,0,.5+.95*h/w,1)   # 너무 긴 사진은 가운데만
    if c:
        im=im.convert('RGB').crop((int(w*c[0]),int(h*c[1]),int(w*c[2]),int(h*c[3])));o=io.BytesIO();im.save(o,'WEBP',quality=84);raw=o.getvalue();w,h=im.size
    return b64(raw),round(w/h,3)
for f in os.listdir(OUT):os.remove(OUT+'/'+f)
index=[];covers={};credit={};n=0
for k,ko,en,ids,cv in T:
    cards=[];seen=set()
    for x in ids.split():
        w,p=x.split(':') if ':' in x else (x,x)
        if w in seen:continue
        seen.add(w);f=FIX.get(int(w),(0,0));c=m[w];s=lambda l:b64(open(f'{SRC}/snd/{w}.{l}.mp3','rb').read())
        i,a=img(p);cards.append(dict(i=int(w),k=f[0] or c['ko'],e=f[1] or c['en'],a=a,p=i,sk='' if f[0] else s('ko'),se='' if f[1] else s('en')))
        q=m[p];credit[p]=[f[0] or c['ko'],q.get('title') or '',q.get('author') or '',q.get('license') or '',q.get('source') or '',q.get('licenseUrl') or '']
    for j in range(0,len(cards),8):
        open(f'{OUT}/{k}{j//8+1}.js','w').write('ML.PHOTO.put('+json.dumps(f'{k}{j//8+1}')+','+json.dumps(cards[j:j+8],ensure_ascii=False,separators=(',',':'))+');\n')
    im=Image.open(f'{SRC}/img/{cv}.webp').convert('RGB');w,h=im.size;r=4/3;c=CROP.get(cv)
    if c:im=im.crop((int(w*c[0]),int(h*c[1]),int(w*c[2]),int(h*c[3])));w,h=im.size
    if w/h>r:z=h*r;im=im.crop((int((w-z)/2),0,int((w+z)/2),h))
    else:z=w/r;t=(h-z)*.35;im=im.crop((0,int(t),w,int(t+z)))
    im=im.resize((400,300));o=io.BytesIO();im.save(o,'WEBP',quality=74);covers[k]=b64(o.getvalue());index.append([k,ko,en,len(cards)]);n+=len(cards)
open(OUT+'/cover.js','w').write('ML.PHOTO.cover('+json.dumps(index,ensure_ascii=False,separators=(',',':'))+','+json.dumps(covers,separators=(',',':'))+');\n')
open(OUT+'/credits.js','w').write('ML.PHOTO.credit('+json.dumps([credit[p] for p in credit],ensure_ascii=False,separators=(',',':'))+');\n')
print(len(index),'주제',n,'장',len(credit),'사진',sum(os.path.getsize(OUT+'/'+f) for f in os.listdir(OUT))//1024,'KB',len(os.listdir(OUT)),'파일')
