/* 말랑 놀이터 3D 놀이 — 숨은 그림 찾기(find3d) · 어질러진 집에서 찾기(mess3d) · 틀린 그림 찾기(diff3d)   (window.ML.FIND)
   부모 의견: 찾으면 팡! 하고 크게 나타나 낱말카드처럼 이름을 알려 주는 3D 놀이.
   숨은 그림: 꽃밭 · 우리 집 · 바닷속 · 눈나라 · 밤 숲. 배경과 비슷한 색으로 섞인 그림을 5 · 10 · 15 · 20개 찾습니다. 숨기는 곳과 물건은 할 때마다 바뀝니다.
   틀린 그림: 나란한 두 진열장에서 다른 곳을 찾습니다. 없어진 것 · 바뀐 것 · 색이 다른 것 · 크기가 다른 것 · 거꾸로 된 것. 어느 쪽을 눌러도 됩니다.
   찾으면 큰(): 폭죽과 함께 눈앞으로 크게 날아와 빙글 돌고, 이름표(한글 · 영어)와 함께 말해 줍니다.
   못 찾아도 괜찮게: 한참 못 찾으면 정답이 스스로 살랑살랑 움직이고, 더 지나면 손이 가리킵니다. 틀린 곳을 눌러도 그 물건이 재미있게 반응합니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT,B=M&&M.BG,W=M&&M.WILD,N5=M&&M.S15;if(!T||!C||!K||!B||!W||!N5||!N5.D)return;
const {S,SHAPE,clay,tex,TH,V3,snd,clamp,lerp}=T,PI=Math.PI,G0=()=>new TH.Group(),cap=K.cap,D5=N5.D;
const shuf=a=>a.slice().sort(()=>Math.random()-.5),pick=a=>a[Math.random()*a.length|0],gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));

/* ---------- 물건: [한국어, 영어, 한국어 설명, 영어 설명, 만들기(g, 색)] ---------- */
const an=k=>g=>C.animal(g,k,{quiet:true}).root,wd=k=>g=>W.beast(g,k,{quiet:true}).root,th=k=>()=>C.THING[k](),wear=k=>(g,c)=>D5[k].mk(c);
const balloon=(g,c)=>{const o=G0();S.ball(1,clay(c||'#EE5F62',{rough:.14,env:1.3}),[0,.5,0],{to:o,s:[.5,.58,.5]});S.cone(.09,.12,clay(c||'#EE5F62'),[0,-.1,0],{to:o});S.tube([[0,-.14,0],[.07,-.4,0],[-.05,-.68,0]],.018,clay('#8E7F86'),{to:o,cast:false});return o};
const butterfly=(g,c)=>{const o=G0(),m=clay(c||'#F58CB4',{rough:.5}),w=clay('#FFFDF4');for(const s of[-1,1]){const q=S.group([0,0,0],o);S.ball(1,m,[.4*s,.2,0],{to:q,s:[.4,.34,.07]});S.ball(1,m,[.3*s,-.24,0],{to:q,s:[.28,.25,.06]});S.ball(1,w,[.42*s,.22,.05],{to:q,s:[.19,.16,.05],cast:false});S.ball(1,w,[.31*s,-.24,.05],{to:q,s:[.12,.1,.04],cast:false});g.every(()=>{q.rotation.y=Math.sin(g.t*5)*.45*s});S.tube([[0,.36,0],[.1*s,.55,0],[.2*s,.6,0]],.022,clay('#6A5560'),{to:o,cast:false})}S.caps(.08,.55,clay('#6A5560'),[0,0,.03],{to:o});return o};
const tulip=(g,c)=>{const o=G0(),m=clay(c||'#EE5F62',{rough:.5});S.caps(.05,.75,clay('#6DB36B'),[0,.4,0],{to:o});for(const s of[-1,1])S.ball(1,clay('#8CC57A'),[.2*s,.3,0],{to:o,s:[.09,.32,.05],r:[0,0,-.55*s]});for(let i=0;i<5;i++){const a=i/5*PI*2;S.ball(1,m,[Math.cos(a)*.13,1.02,Math.sin(a)*.13],{to:o,s:[.17,.31,.17],r:[Math.sin(a)*.2,0,-Math.cos(a)*.2]})}return o};
const gift=(g,c)=>{const o=G0(),r=clay('#FFF6D8',{rough:.3});S.box(1,.8,1,clay(c||'#F58CB4',{rough:.5}),[0,.4,0],{to:o,round:.08});S.box(1.1,.22,1.1,clay(c||'#F58CB4',{rough:.5}),[0,.85,0],{to:o,round:.06});S.box(.2,1.0,1.13,r,[0,.47,0],{to:o,round:.03});S.box(1.13,1.0,.2,r,[0,.47,0],{to:o,round:.03});const b=M.P3.bow('#FFF1C2');b.scale.setScalar(1.7);b.position.set(0,1.12,.1);o.add(b);return o};
const fishy=(g,c)=>{const o=G0(),m=clay(c||'#F68E45',{rough:.35}),w=clay('#FFFDF7');S.ball(1,m,[0,0,0],{to:o,s:[.68,.48,.3]});for(const x of[-.12,.2])S.ball(1,w,[x,0,0],{to:o,s:[.07,.47,.315],cast:false});for(const s of[-1,1])S.ball(1,m,[-.76,.17*s,0],{to:o,s:[.24,.15,.07],r:[0,0,-.7*s]});S.ball(1,m,[-.02,.48,0],{to:o,s:[.26,.15,.06]});S.ball(.1,w,[.42,.12,.22],{to:o,cast:false});S.ball(.06,clay('#33231D',{rough:.2}),[.45,.12,.3],{to:o,cast:false});S.arc(.09,.02,PI,clay('#7A4A35'),[.52,-.08,.2],{to:o,r:[0,.7,PI],cast:false});return o};
const heart=(g,c)=>{const o=G0();S.cookie('heart',z=>SHAPE.heart(z),.25,clay(c||'#EE5F6B',{rough:.2,env:1.2}),[0,0,0],{to:o,s:[.6,.6,1.1]});return o};
const starfish=(g,c)=>{const o=G0(),m=clay(c||'#F9A66C',{rough:.8});for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2;S.caps(.17,.42,m,[Math.cos(a)*.34,Math.sin(a)*.34,0],{to:o,r:[0,0,a-PI/2],s:[1,1,.7]})}for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2;S.ball(.05,clay('#FFF3D6'),[Math.cos(a)*.42,Math.sin(a)*.42,.13],{to:o,cast:false})}C.face(o,.02,.17,1);return o};
const keyo=()=>{const o=G0(),m=C.fab('g#F7C948');S.ring(.28,.09,m,[0,.5,0],{to:o});S.cyl(.075,.075,.95,m,[0,-.2,0],{to:o});for(const y of[-.6,-.36])S.box(.28,.13,.12,m,[.16,y,0],{to:o,round:.03});S.cookie('heart',z=>SHAPE.heart(z),.25,clay('#EE5F8A'),[0,.86,.02],{to:o,s:[.12,.12,.3]});return o};
const bell=()=>{const o=G0();S.lathe('mbell',[[0,0],[.22,-.02],[.34,-.2],[.4,-.7],[.6,-1.08],[.54,-1.08],[.34,-.7],[0,-.12]],C.fab('g#F7C948'),[0,.6,0],{to:o});S.ball(.17,clay('#E5605A'),[0,-.48,0],{to:o});S.ring(.13,.045,clay('#E5605A'),[0,.7,0],{to:o});return o};
const book=()=>{const o=G0();S.box(.95,1.2,.12,clay('#6FB7E3'),[0,0,.12],{to:o,round:.04});S.box(.88,1.1,.2,clay('#FFFDF7'),[.03,0,0],{to:o,round:.02});S.box(.95,1.2,.12,clay('#6FB7E3'),[0,0,-.12],{to:o,round:.04});S.cookie('star',z=>SHAPE.star(z),.25,clay('#FBD35E'),[0,.05,.19],{to:o,s:[.28,.28,.2]});return o};
const clock=()=>{const o=G0(),i=clay('#4A3F4A',{rough:.4});S.cyl(.62,.62,.24,clay('#F07FA0',{rough:.35}),[0,0,0],{to:o,r:[PI/2,0,0]});S.cyl(.5,.5,.26,clay('#FFFDF7'),[0,0,.01],{to:o,r:[PI/2,0,0],cast:false});for(let k=0;k<12;k++){const a=k/12*PI*2;S.ball(k%3?.025:.045,i,[Math.cos(a)*.41,Math.sin(a)*.41,.15],{to:o,cast:false})}S.caps(.03,.24,i,[0,.13,.17],{to:o,cast:false});S.caps(.03,.16,i,[.1,.03,.17],{to:o,r:[0,0,-1.2],cast:false});for(const s of[-1,1]){S.ball(1,clay('#FBD35E'),[.36*s,.62,0],{to:o,s:[.22,.17,.17],r:[0,0,-.6*s]});S.caps(.06,.16,i,[.32*s,-.62,0],{to:o,r:[0,0,.4*s]})}return o};
const drum=()=>{const o=G0();S.cyl(.6,.6,.7,clay('#EE6A5F'),[0,0,0],{to:o});for(const y of[-.36,.36])S.cyl(.64,.64,.12,clay('#FBD35E'),[0,y,0],{to:o});S.cyl(.57,.57,.03,clay('#FFFDF7'),[0,.43,0],{to:o,cast:false});for(let i=0;i<8;i++){const a=i/8*PI*2;S.caps(.025,.62,clay('#FFFDF7'),[Math.cos(a)*.61,0,Math.sin(a)*.61],{to:o,r:[0,-a,i%2?.32:-.32],cast:false})}for(const s of[-1,1]){S.caps(.045,.8,clay('#C98A62'),[.2*s,.62,.12],{to:o,r:[.2,0,.9*s]});S.ball(.1,clay('#FFF3D6'),[-.16*s,.88,.2],{to:o})}return o};
const shell=()=>{const o=G0(),a=clay('#F7A6B8',{rough:.4}),b=clay('#FFE0E6',{rough:.4});for(let i=0;i<7;i++){const q=(i-3)*.32;S.ball(1,i%2?a:b,[Math.sin(q)*.42,Math.cos(q)*.42,0],{to:o,s:[.14,.46,.14],r:[0,0,-q]})}S.ball(1,a,[0,-.02,.05],{to:o,s:[.26,.16,.16]});return o};
const food=(k,ko,en)=>{const F=K.FOOD[k],f=K.FACT[k]||[];return[ko||F[0],en||F[1],f[0]||'',f[1]||'',()=>K.food(k,1)]};
const IT={
  bear:['곰','bear','꿀을 좋아해!','It loves honey!',an('bear')],cat:['고양이','cat','야옹야옹!','Meow, meow!',an('cat')],dog:['강아지','dog','멍멍! 꼬리를 흔들어!','Woof! It wags its tail!',an('dog')],duck:['오리','duck','꽥꽥! 헤엄을 잘 쳐!','Quack! It swims well!',an('duck')],pig:['돼지','pig','꿀꿀! 코가 동그래!','Oink! It has a round nose!',an('pig')],koala:['코알라','koala','나무에서 쿨쿨 자!','It sleeps in a tree!',an('koala')],
  lion:['사자','lion','어흥! 갈기가 멋져!','Roar! What a big mane!',wd('lion')],panda:['판다','panda','대나무를 아삭아삭!','It eats bamboo!',wd('panda')],fox:['여우','fox','꼬리가 복슬복슬!','It has a fluffy tail!',wd('fox')],monkey:['원숭이','monkey','나무를 잘 타!','It climbs trees!',wd('monkey')],penguin:['펭귄','penguin','뒤뚱뒤뚱 걸어!','It waddles!',wd('penguin')],reindeer:['순록','reindeer','머리에 뿔이 있어!','It has antlers!',wd('reindeer')],
  octopus:['문어','octopus','다리가 여덟 개야!','It has eight arms!',g=>W.octopus(g).root],dolphin:['돌고래','dolphin','물 위로 점프해!','It jumps out of the water!',g=>W.dolphin(g).root],whale:['고래','whale','푸우! 물을 뿜어!','It blows water!',g=>W.whale(g).root],
  fish:['물고기','fish','물속에서 살랑살랑 헤엄쳐!','It swims in the water!',fishy],starfish:['불가사리','starfish','별처럼 생겼어!','It looks like a star!',starfish],shell:['조개','seashell','바닷가에 많아!','You find it at the beach!',shell],crab:food('crab'),
  umbrella:['우산','umbrella','비 올 때 써!','We use it in the rain!',th('umbrella')],ball:['공','ball','데굴데굴 굴러가!','It rolls and rolls!',th('ball')],hat:['모자','hat','머리에 써!','We wear it on our head!',th('hat')],car:['자동차','car','부릉부릉!','Vroom, vroom!',th('car')],bus:['버스','bus','많은 사람이 함께 타!','Many people ride it!',th('bus')],train:['기차','train','칙칙폭폭!','Choo, choo!',th('train')],plane:['비행기','airplane','하늘을 슝 날아!','It flies in the sky!',th('plane')],boat:['배','boat','물 위에 둥둥 떠!','It floats on the water!',th('boat')],
  cup:['컵','cup','물을 담아 마셔!','We drink from it!',th('cup')],shoes:['신발','shoes','발에 신어!','We wear them on our feet!',th('shoes')],star:['별','star','밤하늘에 반짝반짝!','It twinkles at night!',th('star')],moon:['달','moon','밤에 떠!','It comes out at night!',th('moon')],sun:['해','sun','낮에 떠! 따뜻해!','It is warm and bright!',th('sun')],
  balloon:['풍선','balloon','둥실둥실 떠올라!','It floats up high!',balloon],butterfly:['나비','butterfly','팔랑팔랑 날아!','It flutters its wings!',butterfly],tulip:['튤립','tulip','봄에 피는 꽃이야!','It blooms in spring!',tulip],gift:['선물','present','안에 뭐가 들었을까?','What is inside?',gift],heart:['하트','heart','사랑해!','I love you!',heart],
  key:['열쇠','key','문을 찰칵 열어!','It opens the door!',keyo],bell:['종','bell','땡땡! 소리가 나!','Ding, dong!',bell],book:['책','book','이야기가 가득해!','It is full of stories!',book],clock:['시계','clock','똑딱똑딱! 시간을 알려 줘!','Tick, tock! It tells time!',clock],drum:['북','drum','둥둥둥! 두드려!','Boom, boom! We play it!',drum],
  crown:['왕관','crown','공주님이 써!','A princess wears it!',wear('crown')],wand:['요술봉','magic wand','얍! 마법을 부려!','It makes magic!',wear('wand')],candy:['지팡이 사탕','candy cane','빨강 하양 줄무늬!','Red and white stripes!',wear('candy')],beanie:['털모자','knit hat','추울 때 써! 따뜻해!','It keeps us warm!',wear('beanie')],snowflake:['눈꽃','snowflake','하늘에서 살살 내려와!','It falls from the sky!',wear('leaf')],broom:['빗자루','broom','쓱싹쓱싹 쓸어!','We sweep with it!',wear('broom')],
  mushroom:food('mushroom'),apple:food('apple'),banana:food('banana'),strawberry:food('strawberry'),carrot:food('carrot'),watermelon:food('watermelon'),grapes:food('grapes'),donut:food('donut'),icecorn:food('corn'),egg:food('egg'),pumpkin:food('pumpkin')
};
const COL={red:['#EE5F62','빨간','red'],yellow:['#F9C93E','노란','yellow'],green:['#6CC070','초록','green'],blue:['#57A8E8','파란','blue'],purple:['#A070D6','보라','purple'],pink:['#F58CB4','분홍','pink']},CK=Object.keys(COL),TINT=['balloon','butterfly','tulip','gift','heart','fish','beanie'],SIZE=['ball','star','mushroom','bear','starfish','apple','bell'],TURN=['cup','hat','tulip','car','bus','bell','duck','boat','gift','mushroom','bear','cat','umbrella','penguin','clock','drum'];
/* 가운데가 0, 가장 긴 쪽이 size 인 물건 */
function thing(g,k,size=1,c){const o=IT[k][4](g,c),h=G0();if(o.parent)o.parent.remove(o);o.position.set(0,0,0);o.rotation.set(0,0,0);h.add(K.norm(o,1));const w=G0();w.add(h);w.scale.setScalar(size);w.k=k;w.c=c||null;w.userData.mid=[0,0,.2];return w}

/* ---------- 이름표: 한글 크게, 영어 작게 ---------- */
const FONT='Jua,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
/* 글꼴은 글자 묶음마다 따로 받아지므로, 쓸 글자를 미리 받아 둠(안 그러면 '섯' 같은 글자만 다른 글꼴로 나옴) */
const ready=ks=>{try{document.fonts.load('700 118px Jua',ks.map(k=>IT[k][0]+IT[k][1]).join('')+'빨간노란초록파란보라분홍큰작은거꾸로')}catch(e){}};
const label=(ko,en)=>tex('fnd'+ko+en,768,224,(x,w,h)=>{x.fillStyle='#FFFDF7';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';const fit=(s,p,y,c)=>{do{x.font='700 '+p+'px '+FONT;p-=4}while(x.measureText(s).width>w*.92);x.fillStyle=c;x.fillText(s,w/2,y)};fit(ko,118,h*.37,'#5B4A55');fit(en,60,h*.8,'#8E6CC9')});
/* 팡! os 를 눈앞에 크게. words=[{ko,en,say:[한,영]}] 를 하나씩. 물건은 지금 자리에 그대로 두지 않으니 부른 쪽이 치웁니다 */
async function big(g,os,words){
  const dir=g.cam.getWorldDirection(new V3()),up=new V3(0,1,0).applyQuaternion(g.cam.quaternion),rt=new V3(1,0,0).applyQuaternion(g.cam.quaternion),D=8,H=2*D*Math.tan(g.cam.fov*PI/360),asp=g.cam.aspect||1.4,n=os.length,at=(x,y,d=D)=>g.cam.position.clone().addScaledVector(dir,d).addScaledVector(rt,x*H).addScaledVector(up,y*H);
  const h=K.halo();h.position.copy(at(0,.07,D+2.2));h.quaternion.copy(g.cam.quaternion);h.scale.setScalar(.01);g.scene.add(h);const z=H*(n>1?1.5:1.25);g.tw(h.scale,{x:z,y:z,z:1},.4,'out');const st=g.every(dt=>{h.rotateZ(dt*.25)});
  const c=at(0,.07,D+.6);snd.fx('pop1',{v:.7});K.burst(g,[c.x,c.y,c.z],{n:70,R:H*.44,life:1.7,size:.13,shape:pick(['ball','star','heart'])});
  const X=n>1?.25*Math.min(1,asp/1.35):0,sz=H*(n>1?.36:.5);
  await Promise.all(os.map((o,i)=>{const p=at(n>1?(i?X:-X):0,.085),s=sz*(o.k2||1);o.userData.base=null;g.tw(o.scale,{x:s,y:s,z:s},.45,'back');g.tw(o.rotation,{x:0,y:0,z:0},.3);return g.fly(o,p,.42,.35)}));
  const lb=S.group([0,0,0],g.scene),mat=new TH.MeshBasicMaterial({toneMapped:false,map:label(words[0].ko,words[0].en)});lb.position.copy(at(0,-.315,D-.6));lb.quaternion.copy(g.cam.quaternion);const lw=H*.62;S.box(lw*1.06,lw*.335,.1,clay('#FFFDF7',{rough:.5}),[0,0,-.07],{to:lb,round:.05,cast:false});const pl=new TH.Mesh(new TH.PlaneGeometry(lw*.98,lw*.98*224/768),mat);lb.add(pl);g.pop(lb,1,.35);
  const ro=os.map((o,i)=>g.every(()=>{o.rotation.y=Math.sin(g.t*1.7+i)*.42}));if(n===1)g.tw(os[0].rotation,{z:.12},.2).then(()=>g.tw(os[0].rotation,{z:0},.35,'back'));
  for(let i=0;i<words.length;i++){const w=words[i];if(i){mat.map=label(w.ko,w.en);mat.needsUpdate=true;g.squash(lb,.12)}g.squash(os[Math.min(i,n-1)],.14);if(i)snd.fx('pop1',{v:.45});g.puff('star',os[Math.min(i,n-1)],{n:5,size:.16,spread:.8});await g.tell(w.say[0],w.say[1],w.long?2.3:1.35)}
  ro.forEach(f=>f());st();g.tw(h.scale,{x:.01,y:.01},.3,'in').then(()=>g.scene.remove(h));g.tw(lb.scale,{x:.01,y:.01,z:.01},.25,'in').then(()=>{g.scene.remove(lb);mat.dispose()});os.forEach(o=>{o.rotation.y=0})}
const many=w=>/s$/.test(w)&&!/bus$|octopus$/.test(w),whereEn=w=>(many(w)?'Where are the ':'Where is the ')+w+'?';
const wordOf=(k,full=true)=>{const f=IT[k];return{ko:f[0],en:f[1],say:full&&f[2]?[f[0]+'! '+f[2],cap(f[1])+'! '+f[3]]:[f[0]+'!',cap(f[1])+'!'],long:full&&!!f[2]}};
const wCol=(k,c)=>({ko:COL[c][1]+' '+IT[k][0],en:COL[c][2]+' '+IT[k][1],say:[COL[c][1]+' '+IT[k][0]+'!',cap(COL[c][2])+' '+IT[k][1]+'!']});
const wTurn=k=>({ko:'거꾸로 '+IT[k][0],en:'upside-down '+IT[k][1],say:['거꾸로 '+IT[k][0]+'!','Upside-down '+IT[k][1]+'!']});
const wSize=(k,b)=>({ko:(b?'큰 ':'작은 ')+IT[k][0],en:(b?'big ':'little ')+IT[k][1],say:[(b?'큰 ':'작은 ')+IT[k][0]+'!',(b?'Big ':'Little ')+IT[k][1]+'!']});

/* ---------- 찾기: 서두르지 않는 콕. list 가운데 하나를 누르면 돌려줌 ----------
   next() 지금 물어본 것 · wig(o) 스스로 살랑살랑 움직여 알려 주기 */
function seek(g,list,o){return new Promise(res=>{let n=0,last=0;const t0=g.t;
  const wiggle=()=>{const q=o.next();if(!q)return;snd.fx('twinkle',{v:.25});(o.wig?o.wig(q):[q]).forEach(x=>{g.puff('star',x,{n:4,size:.13,spread:.5});if(x.wob)return;x.wob=1;const z=x.rotation.z;g.tw(x.rotation,{z:z+.22},.13).then(()=>g.tw(x.rotation,{z:z-.2},.2)).then(()=>g.tw(x.rotation,{z:z+.14},.18)).then(()=>g.tw(x.rotation,{z},.16)).then(()=>{x.wob=0})})};
  const ck=g.every(()=>{const w=o.calm||5;if(g.t-t0>w&&g.idle>2.6&&g.t-last>3.2){last=g.t;wiggle()}});
  const st={t0,type:'tap',pts:()=>[],hintAt:()=>o.next(),down:p=>{let h=T.under(list,p.x,p.y,o.near||105);if(h&&o.others){const q=T.under([...list,...o.others],p.x,p.y,o.near);if(q&&!list.includes(q.o)){const c=g.screen(T.center(h.o)),R=T.canvas.getBoundingClientRect();if(Math.hypot(c[0]+R.left-p.x,c[1]+R.top-p.y)>34)h=null}else if(q)h=q}if(h){ck();g.step=null;g.hand.stop();snd.plop();res(h.o);return true}
    n++;if(n>=(o.miss||3)&&g.t-last>2.5){last=g.t;n=0;wiggle()}return false}};
  g.step=st;g.hand.start({type:'tap',at:()=>{const q=o.next();return q?g.screen(T.center(q)):[-200,-200]},ko:o.line&&o.line[0],en:o.line&&o.line[1],after:o.after||9500});
  if(o.line&&!o.quiet)M.say(o.line[0],o.line[1]||'',g.talking())})}

/* ============================== 숨은 그림 찾기 ==============================
   5 · 10 · 15 · 20 개. 물건은 나무 · 바위 · 풀 · 벽과 비슷한 색으로 물들어 섞여 있고, 찾으면 제 색으로 팡! 하고 커집니다.
   쟁반에는 다섯 개씩. 하나 찾으면 다음 그림이 올라오고, 쟁반에 아직 없는 것을 먼저 찾아도 됩니다. 돋보기를 누르면 하나를 살짝 알려 줍니다. */
/* 숨을 곳: 만들어 놓고 숨길 자리 [x,y,z,물들일 색,크기 배수] 를 돌려줌 */
const HD={
  bush(g,x,y,z,k,p){const o=S.group([x,y,z],g.scene),c=p.b||['#8CCB7C','#7ABF72','#A0D88A'];[[-.75,.5,0,.62],[0,.72,.05,.78],[.78,.5,0,.6],[-.35,.35,.35,.5],[.4,.34,.35,.5]].forEach(([a,b,d,r],i)=>S.ball(r*k,clay(c[i%3],{rough:.9}),[a*k,b*k*.8,d*k],{to:o}));(p.dot||['#F78DB8','#FFFFFF','#FBD35E']).forEach((q,i)=>{for(let j=0;j<4;j++)S.ball(.075*k,clay(q),[(-.95+i*.36+j*.42)*k,(.45+((i+j)%3)*.22)*k,(.62+(j%2)*.14)*k],{to:o,cast:false})});K.bake(o);return{o,sp:[[-.72*k,.5*k,.72*k,c[0]],[.72*k,.5*k,.72*k,c[1]],[0,1.12*k,.42*k,c[1]]]}},
  rock(g,x,y,z,k,p){const o=S.group([x,y,z],g.scene),c=p.rock||['#CFC6D6','#DDD5E2','#BDB4C8'];[[0,.4,0,1,.72,.7],[.75,.22,.15,.5,.38,.45],[-.7,.2,.2,.45,.34,.42]].forEach(([a,b,d,r,s,t],i)=>S.ball(1,clay(c[i],{rough:.95}),[a*k,b*k,d*k],{to:o,s:[r*k,s*k,t*k]}));K.bake(o);return{o,sp:[[-.15*k,.55*k,.6*k,c[0]],[.8*k,.4*k,.5*k,c[1],.85]]}},
  tree(g,x,y,z,k,p){const c=p.leaf||'#8FC485',o=C.tree(k*1.75,c);o.position.set(x,y,z);g.scene.add(o);return{o,sp:[[.2*k,3.2*k,1.4*k,c],[-1.15*k,2.3*k,1.12*k,c],[1.1*k,2.35*k,1.12*k,c],[.1*k,4.25*k,.95*k,c],[0,.75*k,.42*k,'#A67C57',.78]]}},
  pine(g,x,y,z,k){const o=C.pine(k*1.7);o.position.set(x,y,z);g.scene.add(o);for(const[r,h]of[[.5,4.1],[.7,3.25],[.95,2.3]])S.cone(r*k,.36*k,clay('#FFFFFF',{rough:.9}),[0,h*k,0],{to:o,cast:false});return{o,sp:[[-.35*k,1.2*k,1.12*k,'#6FAE84'],[.5*k,1.25*k,1.05*k,'#6FAE84',.9],[0,2.25*k,.9*k,'#7DB98F',.9],[.05*k,3.25*k,.62*k,'#8CC59B',.8]]}},
  cloud(g,x,y,z,k){const o=C.cloud(1.5*k);o.position.set(x,y,z);g.scene.add(o);return{o,sp:[[-.7*k,-.05*k,.72*k,'#EAF2FC'],[.65*k,0,.72*k,'#EAF2FC']]}},
  log(g,x,y,z,k){const o=S.group([x,y,z],g.scene),s=x>0?-1:1;S.cyl(.62*k,.66*k,2.2*k,clay('#A67C57',{rough:.9}),[0,.6*k,0],{to:o,r:[0,0,PI/2]});for(let i=0;i<4;i++)S.caps(.05,1.5*k,clay('#8E6746'),[0,(.9+Math.sin(i)*.12)*k,(.25+i*.12)*k],{to:o,r:[0,0,PI/2],cast:false});S.cyl(.5*k,.5*k,.04,clay('#F0D3A6'),[1.1*k*s,.6*k,0],{to:o,r:[0,0,PI/2],cast:false});S.ball(.24*k,clay('#8CC57A'),[-.7*s,1.2*k,.2],{to:o,s:[1.6,.5,1]});K.bake(o);return{o,sp:[[-.5*k,.6*k,.62*k,'#A67C57',.95],[.55*k,.62*k,.62*k,'#A67C57',.95]]}},
  basket(g,x,y,z,k,p){const o=S.group([x,y,z],g.scene);S.lathe('fbask',[[0,0],[.62,0],[.78,.25],[.86,.85],[.78,.85],[.68,.2],[0,.08]],clay('#D9A06B',{rough:.9}),[0,0,0],{to:o,s:k});for(let i=0;i<3;i++)S.ring((.7+i*.07)*k,.045*k,clay('#C2854F'),[0,(.2+i*.26)*k,0],{to:o,r:[PI/2,0,0],cast:false});return{o,sp:[[0,.45*k,.74*k,'#D9A06B',.8],[0,1.05*k,0,'#C99059',.95]]}},
  pot(g,x,y,z,k){const o=S.group([x,y,z],g.scene);S.lathe('fpot',[[0,0],[.5,0],[.62,.8],[.72,.82],[.72,1],[.58,1],[.5,.7],[0,.7]],clay('#EE8C6B',{rough:.8}),[0,0,0],{to:o,s:k});for(let i=0;i<7;i++){const a=(i-3)*.36;S.tube([[0,.9*k,0],[Math.sin(a)*.5*k,1.6*k,.1],[Math.sin(a)*1.15*k,(2.3-Math.abs(a)*.7)*k,.15]],.05,clay('#6DB36B'),{to:o});S.ball(1,clay('#7FC27A'),[Math.sin(a)*1.1*k,(2.3-Math.abs(a)*.7)*k,.15],{to:o,s:[.3*k,.5*k,.12],r:[0,0,-a]})}K.bake(o);return{o,sp:[[0,.5*k,.6*k,'#EE8C6B',.8],[-.6*k,1.75*k,.35*k,'#7FC27A',.95],[.6*k,1.8*k,.35*k,'#7FC27A',.95]]}},
  sofa(g,x,y,z,k){const o=S.group([x,y,z],g.scene),c='#8FC9D6',m=clay(c,{rough:.85}),q=clay('#A9DBE5',{rough:.85});S.box(4.4*k,.9*k,1.5*k,m,[0,.6*k,0],{to:o,round:.2});S.box(4.4*k,1.7*k,.55*k,m,[0,1.35*k,-.7*k],{to:o,round:.24});for(const s of[-1,1]){S.box(.65*k,1.25*k,1.6*k,m,[2.1*s*k,.85*k,0],{to:o,round:.24});S.box(1.75*k,.36*k,1.3*k,q,[.9*s*k,1.12*k,.12*k],{to:o,round:.14})}const h=S.group([1*k,1.75*k,-.2*k],o);S.box(1.15*k,1.05*k,.36*k,clay('#F9B9CC',{rough:.8}),[0,0,0],{to:h,round:.2});h.rotation.set(-.2,0,.15);K.bake(o);return{o,sp:[[-1.2*k,1.8*k,-.4*k,c],[-.1*k,1.8*k,-.4*k,c],[1*k,1.78*k,.02,'#F9B9CC',.85],[-.9*k,.55*k,.78*k,c,.9],[.9*k,.55*k,.78*k,c,.9]]}},
  shelf(g,x,y,z,k){const o=S.group([x,y,z],g.scene);S.box(3.4*k,.18,.95,clay('#D9A878'),[0,0,0],{to:o,round:.05});const c=['#EE7C77','#6FB7E3','#FBD35E','#8FC48A','#B79BEB','#F6A04A'];for(let i=0;i<10;i++)if(i<3||i>6){const h=(.95+(i%3)*.18)*k;S.box(.27*k,h,.62,clay(c[(i*5)%6]),[(-1.45+i*.32)*k,h/2+.09,0],{to:o,round:.04})}K.bake(o);return{o,sp:[[0,.6*k,.12,'#E9C8A2',.95],[-1.1*k,.6*k,.38,'#EE8F85',.7],[1.1*k,.6*k,.38,'#A9A6E0',.7]]}},
  curtain(g,x,y,z,k){const o=S.group([x,y,z],g.scene);C.windowBox(o,[0,0,0],{w:2.2*k,h:2.4*k});const m=clay('#F9C6D8',{rough:.9});for(const s of[-1,1])for(let i=0;i<5;i++)S.caps(.18*k,2.3*k,m,[s*(1.5*k-i*.2*k),0,.32+(i%2)*.08],{to:o});S.cyl(.06,.06,4*k,clay('#C59A6C'),[0,1.45*k,.32],{to:o,r:[0,0,PI/2]});return{o,sp:[[-1.1*k,.55*k,.55,'#F9C6D8',.85],[-1.1*k,-.65*k,.55,'#F9C6D8',.85],[1.1*k,.6*k,.55,'#F9C6D8',.85],[1.1*k,-.6*k,.55,'#F9C6D8',.85]]}},
  drawer(g,x,y,z,k){const o=S.group([x,y,z],g.scene);S.box(2.4*k,2.6*k,1.2*k,clay('#F3C99A'),[0,1.3*k,-.1],{to:o,round:.1});for(let i=0;i<2;i++){const d=S.group([0,(1.85-i*1.15)*k,.5*k],o);S.box(2.15*k,1*k,.2,clay('#FFE1C2'),[0,0,.05],{to:d,round:.08});S.ball(.1*k,clay('#E58F6A'),[0,0,.2],{to:d})}K.bake(o);return{o,sp:[[-.55*k,1.85*k,.56*k,'#FFE1C2',.8],[.58*k,.72*k,.56*k,'#FFE1C2',.8],[.35*k,3*k,-.05,'#F3C99A',.8]]}},
  toybox(g,x,y,z,k){const o=S.group([x,y,z],g.scene);S.box(2.3*k,1.15*k,1.3*k,clay('#7FC8BE'),[0,.57*k,0],{to:o,round:.12});S.cookie('star',v=>SHAPE.star(v),.25,clay('#FBD35E'),[0,.6*k,.68*k],{to:o,s:.26*k});const l=S.group([0,1.1*k,-.65*k],o);S.box(2.4*k,.2,1.35*k,clay('#9AD7CE'),[0,0,.66*k],{to:l,round:.08});l.rotation.x=-1.35;K.bake(o);return{o,sp:[[-.72*k,.58*k,.66*k,'#7FC8BE',.75],[.72*k,.58*k,.66*k,'#7FC8BE',.75],[0,1.75*k,-.5*k,'#9AD7CE',.9]]}},
  coral(g,x,y,z,k,p,i){const o=S.group([x,y,z],g.scene),c=['#F58FA6','#F9A66C','#B79BEB'][i%3];for(let j=0;j<9;j++){const a=(j-4)*.27,l=(1.3+((j*7)%4)*.22)*k;S.tube([[0,0,0],[Math.sin(a)*l*.5,l*.55,.1],[Math.sin(a)*l*1.1,l*1.05,(j%2)*.25]],.18*k,clay(c,{rough:.85}),{to:o});S.ball(.25*k,clay(c,{rough:.85}),[Math.sin(a)*l*1.1,l*1.05,(j%2)*.25],{to:o})}K.bake(o);return{o,sp:[[-.5*k,.85*k,.32*k,c],[.5*k,1.05*k,.34*k,c],[0,1.75*k,.3*k,c,.9]]}},
  weed(g,x,y,z,k){const o=S.group([x,y,z],g.scene);for(let j=0;j<8;j++){const X=(j-3.5)*.3*k,h=(1.9+((j*5)%3)*.4)*k;S.tube([[X,0,(j%2)*.2],[X+.2*k,h*.35,.05],[X-.16*k,h*.7,0],[X+.1*k,h,.05]],.12*k,clay(['#4FB596','#6CC9A3','#3FA58B'][j%3],{rough:.8}),{to:o})}K.bake(o);return{o,sp:[[-.45*k,.8*k,.25,'#57BE9B'],[.45*k,1.35*k,.22,'#57BE9B']]}},
  chest(g,x,y,z,k){const o=S.group([x,y,z],g.scene),w=clay('#B97F4E',{rough:.8}),m=C.fab('g#F7C948');S.box(2.3*k,1.1*k,1.3*k,w,[0,.55*k,0],{to:o,round:.08});for(const X of[-.95,.95])S.box(.16*k,1.14*k,1.36*k,m,[X*k,.55*k,0],{to:o,round:.03});const l=S.group([0,1.05*k,-.62*k],o);S.cyl(.66*k,.66*k,2.3*k,w,[0,.1,.62*k],{to:l,r:[0,0,PI/2],s:[.62,1,1]});l.rotation.x=-1.25;for(let i=0;i<9;i++)S.ball(.17*k,m,[(-.9+i*.22)*k,(1.08+(i%2)*.06)*k,(.2-(i%3)*.16)*k],{to:o,cast:false});return{o,sp:[[-.42*k,.55*k,.68*k,'#B97F4E',.85],[.48*k,.55*k,.68*k,'#B97F4E',.85],[.1*k,1.4*k,.1,'#F7C948',.8]]}},
  bubble(g,x,y,z,k){const o=S.group([x,y,z],g.scene);S.ball(.95*k,clay('#EAF7FF',{alpha:.3,rough:.06,env:1.6,rim:.9}),[0,0,0],{to:o,cast:false});return{o,sp:[[0,0,0,'#BFE8F2',1,'pop']]}},
  igloo(g,x,y,z,k){const o=S.group([x,y,z],g.scene),m=clay('#F4FAFF',{rough:.8});S.ball(1.7*k,m,[0,.15,0],{to:o});for(let j=0;j<4;j++)S.ring(1.7*k*Math.cos(j*.36+.1),.03,clay('#C6DCF0'),[0,.15+1.7*k*Math.sin(j*.36+.1),0],{to:o,r:[PI/2,0,0],cast:false});const s=x>0?-1:1;S.cyl(.8*k,.8*k,1.1*k,m,[s*.6*k,.15*k,1.35*k],{to:o,r:[PI/2,0,0]});S.cyl(.58*k,.58*k,.05,clay('#7FA6CF'),[s*.6*k,.15*k,1.92*k],{to:o,r:[PI/2,0,0],cast:false});K.bake(o);return{o,sp:[[-s*.85*k,.85*k,1.28*k,'#E4EEF9'],[s*.95*k,1.35*k,.75*k,'#E4EEF9',.9],[-s*.1*k,1.65*k,.75*k,'#E4EEF9',.9]]}},
  pile(g,x,y,z,k){return HD.bush(g,x,y,z,k,{b:['#F4F9FF','#E6F0FA','#F6FAFF'],dot:['#EE7770','#D7E8F8','#EE7770']})}
};
const SCENE={
  garden:{say:['꽃밭에 그림이 숨었어!','Pictures are hiding in the garden!'],make(g){B.back(g,'castle',{z:-16,k:.8});C.ground(g,'#A9D98C');if(B.lush)B.lush(g,{kind:'meadow',back:[-5.4,-7.4],front:[7,7.8],x0:-13,x1:13,seed:5,fly:2})},
    at:[['tree',-5.3,0,-2.2,1.1],['tree',5.4,0,-2.4,1.15],['tree',.2,0,-5,1.05],['bush',-2.6,0,-1.2,1.15],['bush',2.7,0,-1.4,1.15],['bush',5.6,0,1.4,1],['rock',.2,0,.5,1.2],['log',-4.9,0,1.5,1.05],['cloud',-2.6,5.9,-4.5,1.05],['cloud',3,5.6,-4.5,1.05]],
    sp:[[-2.4,.5,1.9,'#A9D98C'],[2.7,.5,1.7,'#A9D98C']],bk:['whale','snowflake']},
  room:{say:['방 안에 그림이 숨었어!','Pictures are hiding in the room!'],make(g){C.room(g,{z:-3.6,wall:'#FBEBDD',lower:'#F6D6C4',lowerH:1.9});C.garland(g.scene,{y:7.9,z:-3.1});S.cyl(3.4,3.4,.08,clay('#F9D3DE',{rough:1}),[0,.05,1.5],{to:g.scene,cast:false,s:[1.35,1,.55]});S.cyl(2.7,2.7,.09,clay('#FFF3F6',{rough:1}),[0,.06,1.5],{to:g.scene,cast:false,s:[1.35,1,.55]})},
    at:[['sofa',.1,0,-1.9,1],['drawer',-5,0,-2,1.05],['curtain',-2.5,5.2,-3.1,1],['shelf',3.5,4.7,-2.9,1.1],['pot',5.5,0,-1.4,1.15],['toybox',4.2,0,1.5,.95],['basket',-3.9,0,1.5,1.1]],
    sp:[[.2,4.9,-3.4,'#FBEBDD'],[-5.4,5.6,-3.4,'#FBEBDD'],[6,6.6,-3.4,'#FBEBDD'],[3.6,3.4,-3.4,'#FBEBDD',.9],[-1.6,.35,1.5,'#FFF3F6',1,'flat'],[1.4,.35,1.6,'#FFF3F6',1,'flat']],bk:['whale','dolphin','snowflake']},
  sea:{say:['바닷속에 그림이 숨었어!','Pictures are hiding under the sea!'],make(g){B.back(g,'undersea',{z:-16,k:.8});C.ground(g,'#F2E2BC');if(B.seabed)B.seabed(g,{gap:7.4,front:false});B.rays(g);g.every(()=>{if(Math.random()<.02)g.puff('bubble',new V3((Math.random()-.5)*12,.5,-1),{n:1,size:.22,v:[0,1.6,0],life:3.4})})},
    at:[['coral',-5.3,0,-1.8,1.3],['weed',-2.7,0,-2,1.35],['chest',.2,0,-1.7,1.15],['weed',3.1,0,-2.2,1.35],['coral',5.6,0,-1.6,1.3],['rock',-4.2,0,1.3,1.2],['coral',4.6,0,1.6,.95],['rock',1.6,0,.9,1],['bubble',2.6,4.9,-1.5,1],['bubble',-2.5,5.1,-1.5,1],['bubble',.1,4.3,-2.5,.95],['bubble',5.6,4.6,-2,.9]],
    sp:[[-1.2,.5,1.2,'#F2E2BC'],[-6.3,.5,.2,'#F2E2BC'],[2.9,.45,2.4,'#F2E2BC',.9]],bk:['sun','cloud','snowflake']},
  snow:{say:['눈나라에 그림이 숨었어!','Pictures are hiding in the snow!'],make(g){B.back(g,'ice',{z:-16,k:.8});C.ground(g,'#DCEAF8');if(B.lush)B.lush(g,{kind:'snow',back:[-5.4,-7.4],front:[7,7.8],x0:-13,x1:13,seed:9});B.drift(g,'snow',{n:26})},
    at:[['igloo',-4.3,0,-2.2,1.1],['pine',5.5,0,-2.2,1.25],['pine',2.4,0,-3.4,1.15],['pine',-1.4,0,-4.2,1.05],['pile',0,0,-.7,1.15],['pile',4.4,0,1.3,1.05],['pile',-1.7,0,1.7,.85],['log',-5,0,1.5,1],['cloud',-3,6,-4.5,1],['cloud',1,6.1,-4.5,1]],
    sp:[[1.6,.5,1.7,'#DCEAF8']],bk:['sun','tulip']},
  night:{say:['밤 숲에 그림이 숨었어!','Pictures are hiding in the night forest!'],make(g){B.back(g,'night',{z:-16,k:.8});C.ground(g,'#8FB59C');if(B.lush)B.lush(g,{kind:'night',back:[-5.4,-7.4],front:[7,7.8],x0:-13,x1:13,seed:12});B.drift(g,'mote',{n:22})},pal:{b:['#7FA8B8','#8DB7A8','#7C98C0'],dot:['#FFF3C4','#F7A3C6','#C3A2F5'],leaf:'#7FAF9C'},
    at:[['tree',-5.4,0,-2.2,1.15],['tree',5.3,0,-2.5,1.1],['tree',.6,0,-5,1.05],['bush',-2.4,0,-1.1,1.15],['bush',2.8,0,-1.3,1.15],['bush',-4.8,0,1.5,1],['log',4.8,0,1.4,1.05],['rock',.2,0,.6,1.2],['cloud',-2.6,5.9,-4.5,1],['cloud',3.2,5.6,-4.5,1]],
    sp:[[-2,.5,1.9,'#8FB59C'],[2.6,.5,1.9,'#8FB59C']],bk:['sun','whale']}
};
const WHERE=Object.keys(SCENE),COUNT=[5,10,15,20,20,20,20,20],FIVE={5:['다섯 개 찾았다!','Five!'],10:['열 개 찾았다!','Ten!'],15:['열다섯 개 찾았다!','Fifteen!'],20:['스무 개 찾았다!','Twenty!']};
/* 같은 화면에 서로 헷갈리는 것은 함께 내지 않음 */
const TWIN=[['hat','beanie'],['star','starfish','snowflake'],['bear','koala'],['dog','fox'],['apple','heart'],['ball','balloon'],['bell','tulip'],['wand','broom','candy']],HARD=['sun','moon','cloud','egg','shell','icecorn','butterfly','watermelon'];
const choose=(l,n)=>{const out=[];for(const k of l)if(out.length<n&&!TWIN.some(t=>t.includes(k)&&out.some(x=>t.includes(x))))out.push(k);return out};
/* 만들면서 붙은 움직임을 떼어 낸, 가만히 있는 물건 */
const still=(g,f)=>{const was=new Set(g.upd),o=f();for(const q of[...g.upd])if(!was.has(q))g.upd.delete(q);return o};
/* 배경색으로 물들이기. 그물 여러 개를 하나로 합쳐 가볍게 */
let RM=null;function melt(o,c,keep){
  if(!RM){RM=clay('#FFFFFF',{own:1,rough:.78,rim:.3});RM.vertexColors=true}
  o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),tc=new TH.Color(c),P=[],N=[],L=[],kept=[],q=new TH.Color(),v=new V3();
  o.traverse(m=>{if(!m.isMesh||!m.visible)return;const mt=m.material;if(mt.map){const w=mt.clone();keep<1?w.color.copy(tc).lerp(new TH.Color('#FFFFFF'),keep*.6):0;if(keep<1&&w.emissive)w.emissive.set('#000000');w.userData.own=1;const z=new TH.Mesh(m.geometry,w);z.applyMatrix4(inv.clone().multiply(m.matrixWorld));z.castShadow=true;z.receiveShadow=true;kept.push(z);return}
    const G=m.geometry.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)),ix=G.index,p=G.attributes.position,r=G.attributes.normal,n=ix?ix.count:p.count;const bl=mt.userData.bl&&G.attributes.color,vc=new TH.Color();q.copy(tc).lerp(mt.color||tc,keep);for(let i=0;i<n;i++){const j=ix?ix.getX(i):i;P.push(p.getX(j),p.getY(j),p.getZ(j));N.push(r.getX(j),r.getY(j),r.getZ(j));if(bl){vc.setRGB(bl.getX(j),bl.getY(j),bl.getZ(j)).multiply(mt.color);q.copy(tc).lerp(vc,keep)}L.push(q.r,q.g,q.b)}G.dispose()});
  const w=G0();if(P.length){const G=new TH.BufferGeometry();G.setAttribute('position',new TH.BufferAttribute(new Float32Array(P),3));G.setAttribute('normal',new TH.BufferAttribute(new Float32Array(N),3));G.setAttribute('color',new TH.BufferAttribute(new Float32Array(L),3));G.setAttribute('uv',new TH.BufferAttribute(new Float32Array(P.length/3*2),2));const m=new TH.Mesh(G,RM);m.castShadow=m.receiveShadow=true;w.add(m)}
  kept.forEach(z=>w.add(z));w.userData.mid=[0,0,.2];return w}
const nudge=(g,q)=>{if(!q||q.wob)return;snd.fx('twinkle',{v:.35});q.wob=1;g.puff('star',q,{n:7,size:.16,spread:.6});const z=q.rotation.z,s=q.s0;g.tw(q.scale,{x:s*1.3,y:s*1.3,z:s*1.3},.25,'out');g.tw(q.rotation,{z:z+.3},.18).then(()=>g.tw(q.rotation,{z:z-.3},.28)).then(()=>g.tw(q.rotation,{z},.2)).then(()=>{if(!q.got)g.tw(q.scale,{x:s,y:s,z:s},.25);q.wob=0})};
const glass=()=>{const o=G0(),m=C.fab('g#F7C948');S.ring(.5,.1,m,[0,.2,0],{to:o});S.ball(1,clay('#DDF3FF',{alpha:.55,rough:.05,env:1.6}),[0,.2,0],{to:o,s:[.46,.46,.06],cast:false});S.caps(.11,.55,clay('#B97F4E'),[.52,-.42,0],{to:o,r:[0,0,.72]});return o};

T.game('find3d',{name:'숨은 그림 찾기',en:'Hidden pictures',flow:1,max:8,look:{sky:['#8FCFF2','#FFF6E4'],shadow:12},
  build(g){B.base(g)},
  async play(g,lv){
    const n=COUNT[lv-1],wh=(M.__findAt&&SCENE[M.__findAt])?M.__findAt:C.pickNew('find3d',WHERE),Q=SCENE[wh],keep=[.42,.34,.29,.25,.22,.19,.17,.15][lv-1],size=[1.25,1.12,1.02,.95,.93,.91,.89,.87][lv-1];
    const ks=choose(shuf(Object.keys(IT).filter(k=>!HARD.includes(k)&&!(lv>2&&(k==='ball'||k==='umbrella'))&&!(Q.bk||[]).includes(k))),n);let hid=[],toto;ready(ks);
    await B.scene(g,()=>{Q.make(g);const P=Q.pal||{},hd=[],sp=[];Q.at.forEach((a,i)=>{const h=HD[a[0]](g,a[1],a[2],a[3],a[4],P,i);hd.push(h.o);h.sp.forEach(q=>sp.push({p:[a[1]+q[0],a[2]+q[1],a[3]+q[2]],c:q[3],k:q[4]||1,m:q[5],h:h.o}))});(Q.sp||[]).forEach(q=>sp.push({p:q.slice(0,3),c:q[3],k:q[4]||1,m:q[5]}));
      hd.forEach(o=>g.react(o,()=>{snd.plop();g.squash(o,.06)}));
      /* 화면에 잘 보이는 자리인지 카메라에서 재 봄: 가리는 것이 없고, 단추 밑이 아니고, 서로 붙지 않게 */
      const cam=g.cam;cam.position.copy(g.camPos);cam.lookAt(g.camLook);cam.updateMatrixWorld(true);g.scene.updateMatrixWorld(true);const rc=new TH.Raycaster(),pr=new V3(),ok=[],rest=[],asp=cam.aspect||1.4;
      for(const s of shuf(sp)){pr.set(...s.p).project(cam);const x=pr.x,y=pr.y,near=ok.some(q=>Math.hypot((q.x-x)*asp,q.y-y)<.2);s.x=x;s.y=y;let see=Math.abs(x)<.93&&y<.9&&y>-.6&&!(y>.72&&(x>.42||x<-.8));
        if(see){const t=new V3(...s.p),d=t.clone().sub(cam.position),L=d.length();rc.set(cam.position,d.normalize());const h=rc.intersectObjects(hd,true)[0];see=!h||h.distance>L-1||s.m==='pop'}
        (see&&!near?ok:see?rest:[]).push(s);if(ok.length>=n)break}
      const use=[...ok,...rest].slice(0,n);
      hid=use.map((s,i)=>{const o=still(g,()=>thing(g,ks[i],1));o.rotation.y=(Math.random()-.5)*.5;const h=G0();h.add(o);const w=melt(h,s.c,keep);w.scale.setScalar(size*s.k);w.position.set(...s.p);w.rotation.z=(Math.random()-.5)*.9;if(s.m==='flat')w.rotation.x=-1.15;g.scene.add(w);w.k=ks[i];w.s0=size*s.k;if(s.m==='pop')w.pops=s.h;return w})},{eye:[0,5.4,16.2],look:[0,2.6,0]});
    /* 쟁반: 다섯 장씩, 찾은 만큼 구슬이 색칠됨 */
    const tray=S.group([0,.2,4.8],g.scene),gap=1.42,cards=[];S.box(8.9,.2,1.4,clay('#fff',{map:C.planks('#E3B889','#D7A877'),rough:.6}),[.45,-.02,0],{to:tray,round:.1});
    const beads=Array.from({length:n},(_,i)=>S.ball(n>10?.14:.17,clay('#FFF6EA'),[(i-(n-1)/2)*Math.min(.62,7.6/n)+.45,-.02,.76],{to:tray,cast:false}));
    let left=hid.slice();const spin=o=>o.scale.setScalar(.01);
    for(let i=0;i<5;i++){const c=S.group([(i-2)*gap-.35,.72,.05],tray);c.rotation.x=-.2;S.box(1.26,1.26,.14,clay('#FFFDF7',{rough:.6}),[0,0,-.08],{to:c,round:.16});g.react(c,()=>{if(c.h){const f=IT[c.h.k];g.say(f[0]+'!',cap(f[1])+'!');g.squash(c,.12)}});cards.push(c)}
    const deal=(c,h)=>{c.h=h||null;if(c.s)c.remove(c.s);c.s=null;if(!h)return;h.card=c;const s=still(g,()=>thing(g,h.k,.95));K.bake(s);s.position.z=.28;c.add(s);c.s=s;g.pop(s,.95)};
    cards.forEach((c,i)=>deal(c,left[i]));
    const mg=S.group([3.95,.68,.15],tray);mg.add(glass());g.pop(tray,.74);
    let nx=left[0];const hint=()=>nudge(g,nx);
    g.react(mg,()=>{g.squash(mg,.2);hint()});
    await g.tell(Q.say[0],Q.say[1],1);let got=0;
    while(left.length){const c0=cards.find(c=>c.h&&left.includes(c.h));nx=c0.h;const f=IT[nx.k];cards.forEach(c=>{c.position.y=c===c0?.9:.72});g.squash(c0,.14);
      const h=await seek(g,left,{next:()=>nx,wig:()=>{hint();return[]},near:58,miss:7,calm:[7,9,10,11][lv-1]||12,after:[12000,14000,16000,18000][lv-1]||20000,line:got%5===0||n<10?[K.josa(f[0],'은','는')+' 어디 숨었지?',whereEn(f[1])]:[f[0]+'! 어디 있을까?',cap(f[1])+(many(f[1])?'! Where are they?':'! Where is it?')]});
      h.got=1;got++;left=left.filter(x=>x!==h);if(h.pops){snd.fx('pop1',{v:.5});g.puff('bubble',h.pops,{n:8,size:.2,spread:.8});gone(g,[h.pops])}
      /* 제 색으로 바뀌며 팡! */
      const o=thing(g,h.k,h.s0);o.position.copy(h.position);o.rotation.copy(h.rotation);g.scene.add(o);h.visible=false;g.scene.remove(h);
      await big(g,[o],[wordOf(h.k,n<10)]);const b=beads[got-1],c=h.card&&h.card.h===h?h.card:null,p=(c||b).getWorldPosition(new V3());g.tw(o.scale,{x:.4,y:.4,z:.4},.32,'in');await g.fly(o,[p.x,p.y,p.z+.4],.32,.4);g.scene.remove(o);
      b.material=clay(C.RAIN?C.RAIN[(got-1)%7][0]:'#F7C948',{rough:.25});g.squash(b,.6);snd.sparkle();if(c){g.puff('star',c,{n:5,size:.13,spread:.5});g.squash(c,.16);deal(c,left.find(x=>!cards.some(q=>q.h===x)))}
      if(n>5&&got%5===0&&got<n){K.burst(g,[0,4.6,0],{n:70,R:2.4,shape:'star'});await g.tell(FIVE[got][0],FIVE[got][1],.9)}}
    /* 다 찾았다: 찾은 것이 모두 나와 폴짝 */
    gone(g,[tray]);const row=n<=5?5:n===15?8:10,sz=n<=5?1.6:1.12,sx=n<=5?1.9:1.3,rows=Math.ceil(n/row),all=ks.slice(0,n).map((k,i)=>{const r=i/row|0,m=Math.min(row,n-r*row),o=still(g,()=>thing(g,k,sz));K.bake(o);o.position.set((i%row-(m-1)/2)*sx+(n<=5?.9:0),(n<=5?1.4:1+(rows-1-r)*1.45),3.2-(rows-1-r)*.35);g.scene.add(o);g.pop(o,sz,.3+i*.03);return o});
    toto=C.animal(g,'bunny',{at:[n<=5?-4.7:0,0,n<=5?2.2:.6],s:.95,ry:n<=5?.5:0});if(n>5)toto.root.position.y=1.7;toto.hop(2,.5);all.forEach((o,i)=>{const y=o.position.y;g.every(()=>{o.position.y=y+Math.max(0,Math.sin(g.t*3.4-i*.5))*.2;o.rotation.y=Math.sin(g.t*2+i)*.3})});
    K.burst(g,[-3,5.4,-2],{n:80,R:2.4});g.wait(.35).then(()=>K.burst(g,[3.2,5.6,-2],{n:80,R:2.4,shape:'heart'}));await g.tell(FIVE[n][0],FIVE[n][1],1);await g.tell('와! 다 찾았다!','Wow! You found them all!',1.1);toto.clap(4);await K.earn(g,all[0],toto.head,lv>2?2:1);await g.tell('눈이 정말 좋구나!','You have sharp eyes!',2)}
});

/* ============================== 어질러진 집 찾아 담기 ==============================
   온갖 물건이 쌓인 방에서 바구니에 그려진 종류를 찾아 담습니다: 장갑 5개, 가방 5개 …  모두 5 · 10 · 15 · 20 개.
   바구니는 한 번에 둘. 하나가 차면 다음 바구니가 옵니다. 다른 물건을 누르면 폴짝 뛰며 제 이름을 말합니다. */
const MC=Object.assign({},COL,{orange:['#F68E45','주황','orange'],white:['#FFFDF8','하얀','white']}),MK=Object.keys(MC);
const dk=(c,k=.72)=>'#'+new TH.Color(c).multiplyScalar(k).getHexString();
const MB={
  glove(c){const o=G0(),m=clay(c,{rough:.8});S.box(.78,.72,.3,m,[0,0,0],{to:o,round:.14});[-.29,-.1,.1,.29].forEach((x,i)=>S.caps(.105,[.3,.42,.42,.3][i],m,[x,.52+[0,.06,.06,0][i],0],{to:o}));S.caps(.11,.3,m,[.5,.06,0],{to:o,r:[0,0,-.75]});S.box(.72,.26,.36,clay(dk(c),{rough:.9}),[0,-.45,0],{to:o,round:.1});S.cookie('heart',z=>SHAPE.heart(z),.25,clay('#FFFDF7'),[0,0,.17],{to:o,s:[.16,.16,.15]});return o},
  hat(c){const o=G0(),m=clay(c,{rough:.75});S.lathe('mhat',[[0,.68],[.3,.66],[.46,.5],[.5,.08],[.95,.02],[.98,-.05],[0,-.03]],m,[0,0,0],{to:o});S.ring(.5,.075,clay(dk(c,.6)),[0,.14,0],{to:o,r:[PI/2,0,0]});const b=M.P3.bow('#FFFDF7');b.scale.setScalar(.9);b.position.set(.2,.18,.5);o.add(b);return o},
  suit(c){const o=G0(),m=clay(c,{rough:.35}),d=clay('#5F5A68');S.box(1.25,1,.5,m,[0,0,0],{to:o,round:.14});for(const x of[-.4,-.13,.13,.4])S.box(.07,.8,.56,clay(dk(c,.86),{rough:.35}),[x,0,0],{to:o,round:.03});S.arc(.17,.045,PI,d,[0,.5,0],{to:o});for(const x of[-.42,.42])S.ball(.1,d,[x,-.56,0],{to:o});S.cookie('star',v=>SHAPE.star(v),.25,clay('#FFF3C4'),[0,0,.3],{to:o,s:[.2,.2,.2]});return o},
  bag(c){const o=G0(),m=clay(c,{rough:.5});S.box(1,.72,.42,m,[0,-.1,0],{to:o,round:.18});S.box(1.02,.34,.48,clay(dk(c,.85),{rough:.5}),[0,.12,0],{to:o,round:.14});S.ball(.09,clay('#FBD35E',{rough:.2}),[0,-.02,.27],{to:o});S.arc(.34,.05,PI,clay(dk(c,.7)),[0,.2,0],{to:o});return o},
  sock(c){const o=G0(),m=clay(c,{rough:.9}),w=clay('#FFFDF7',{rough:.9});S.caps(.24,.62,m,[0,.18,0],{to:o});S.caps(.24,.42,m,[.22,-.28,0],{to:o,r:[0,0,PI/2]});S.cyl(.275,.275,.2,w,[0,.55,0],{to:o});for(const y of[.28,.08])S.cyl(.25,.25,.07,w,[0,y,0],{to:o});S.ball(.2,w,[.5,-.28,0],{to:o});return o},
  shoe(c){const o=G0(),m=clay(c,{rough:.4}),w=clay('#FFFDF7');for(const s of[-1,1]){const h=S.group([.3*s,0,s*.05],o);S.ball(1,m,[0,.02,.22],{to:h,s:[.25,.22,.34]});S.box(.44,.42,.42,m,[0,.1,-.18],{to:h,round:.15});S.box(.52,.12,.98,w,[0,-.18,.04],{to:h,round:.06});for(const z of[.1,.24])S.caps(.025,.2,w,[0,.22,z],{to:h,r:[0,0,PI/2],cast:false})}return o},
  scarf(c){const o=G0(),m=clay(c,{rough:.95}),d=clay(dk(c,.75),{rough:.95});S.ring(.4,.17,m,[0,.2,0],{to:o,r:[PI/2.3,0,0]});for(const s of[-1,1]){const h=S.group([.13*s,-.22,.36],o);h.rotation.z=.22*s;S.box(.27,.78,.13,m,[0,-.1,0],{to:h,round:.06});for(const y of[-.12,-.32])S.box(.28,.09,.14,d,[0,y,0],{to:h,round:.03})}return o},
  bow(c){const o=M.P3.bow(c);o.scale.setScalar(2.4);const w=G0();w.add(o);return w},
  specs(c){const o=G0(),m=clay(c,{rough:.25});for(const s of[-1,1]){S.ring(.3,.075,m,[.37*s,0,0],{to:o});S.cyl(.29,.29,.03,clay('#BFE3F7',{rough:.05,env:1.4}),[.37*s,0,0],{to:o,r:[PI/2,0,0]});S.caps(.05,.5,m,[.68*s,.06,-.3],{to:o,r:[PI/2,0,0]})}S.arc(.09,.05,PI,m,[0,.03,0],{to:o});return o},
  umbr(c){const o=G0(),m=clay(c,{rough:.5}),d=clay(dk(c,.8),{rough:.5});S.lathe('mumb',[[0,.55],[.35,.5],[.68,.32],[.92,0],[.86,0],[.6,.24],[0,.44]],m,[0,.1,0],{to:o});for(let i=0;i<4;i++){const a=i/4*PI;S.box(1.5,.05,.06,d,[0,.42,0],{to:o,r:[0,a,0],round:.02})}S.cyl(.045,.045,1.2,clay('#B98A5E'),[0,-.05,0],{to:o});S.arc(.12,.045,PI,clay('#B98A5E'),[.12,-.65,0],{to:o,r:[0,0,PI]});return o},
  ball(c){const o=G0();S.ball(.55,clay(c,{rough:.35}),[0,0,0],{to:o});S.cyl(.562,.562,.16,clay('#FFFDF7'),[0,0,0],{to:o,r:[0,0,.5]});S.cookie('star',v=>SHAPE.star(v),.25,clay('#FFF3C4'),[-.12,.3,.45],{to:o,s:[.16,.16,.1],r:[-.55,-.25,0]});return o},
  car(c){const o=G0(),m=clay(c,{rough:.3}),k=clay('#4F4A58'),w=clay('#DDF1FB',{rough:.08,env:1.3});S.box(1.4,.4,.74,m,[0,0,0],{to:o,round:.17});S.box(.78,.4,.66,m,[-.05,.32,0],{to:o,round:.16});S.box(.6,.24,.68,w,[-.05,.34,0],{to:o,round:.06});for(const x of[-.42,.42])for(const z of[-.36,.36]){S.cyl(.2,.2,.14,k,[x,-.2,z],{to:o,r:[PI/2,0,0]});S.cyl(.09,.09,.16,clay('#FFFDF7'),[x,-.2,z],{to:o,r:[PI/2,0,0]})}for(const z of[-.2,.2])S.ball(.08,clay('#FFF3C4'),[.7,.03,z],{to:o});return o},
  block(c){const o=G0(),m=clay(c,{rough:.3});S.box(.86,.72,.86,m,[0,0,0],{to:o,round:.08});for(const x of[-.2,.2])for(const z of[-.2,.2])S.cyl(.14,.14,.16,m,[x,.42,z],{to:o});S.cookie('star',v=>SHAPE.star(v),.25,clay('#FFFDF7'),[0,0,.44],{to:o,s:[.22,.22,.12]});return o},
  book(c){const o=G0(),m=clay(c,{rough:.6});S.box(.95,1.2,.1,m,[0,0,.13],{to:o,round:.04});S.box(.88,1.1,.2,clay('#FFFDF7'),[.03,0,0],{to:o,round:.02});S.box(.95,1.2,.1,m,[0,0,-.13],{to:o,round:.04});S.cookie('heart',z=>SHAPE.heart(z),.25,clay('#FFF3C4'),[0,.05,.19],{to:o,s:[.26,.26,.15]});return o},
  cup(c){const o=G0();S.lathe('mcup',[[0,0],[.36,0],[.42,.06],[.48,.82],[.42,.82],[.37,.12],[0,.1]],clay(c,{rough:.25}),[0,-.4,0],{to:o});S.arc(.22,.065,PI*1.2,clay(c,{rough:.25}),[.5,0,0],{to:o,r:[0,0,-PI*.6]});S.cookie('heart',z=>SHAPE.heart(z),.25,clay('#FFFDF7'),[0,.02,.45],{to:o,s:[.15,.15,.12]});return o},
  pot(c){const o=G0(),m=clay(c,{rough:.25});S.cyl(.55,.5,.55,m,[0,0,0],{to:o});S.cyl(.6,.6,.08,clay(dk(c,.82)),[0,.3,0],{to:o});S.ball(1,m,[0,.3,0],{to:o,s:[.54,.2,.54]});S.ball(.11,clay('#FFF3C4'),[0,.55,0],{to:o});for(const s of[-1,1])S.arc(.14,.055,PI,clay(dk(c,.7)),[.56*s,.1,0],{to:o,r:[0,0,-PI/2*s]});return o},
  crown(c){const o=G0(),m=clay(c,{rough:.18,env:1.5}),y=clay('#FBD35E',{rough:.2,env:1.4});S.cyl(.52,.48,.34,m,[0,-.2,0],{to:o});S.ring(.52,.06,y,[0,-.36,0],{to:o,r:[PI/2,0,0]});for(let i=0;i<8;i++){const a=i/8*PI*2;S.cone(.2,.55,m,[Math.cos(a)*.42,.18,Math.sin(a)*.42],{to:o});S.ball(.085,y,[Math.cos(a)*.42,.5,Math.sin(a)*.42],{to:o});S.ball(.06,clay('#FFFDF7',{rough:.1}),[Math.cos(a+.2)*.52,-.18,Math.sin(a+.2)*.52],{to:o,cast:false})}return o},
  wand(c){const o=G0();S.cookie('star',v=>SHAPE.star(v),.25,clay(c,{rough:.18,env:1.5}),[0,.42,0],{to:o,s:[.52,.52,.6]});S.caps(.075,1.1,clay('#FFFDF7',{rough:.4}),[0,-.38,0],{to:o});const b=M.P3.bow(c);b.scale.setScalar(.9);b.position.set(0,-.06,.1);o.add(b);return o},
  gem(c){const o=G0(),m=clay(c,{rough:.06,env:2,rim:.9});S.cyl(.34,.6,.24,m,[0,.2,0],{to:o});S.cyl(.6,.02,.62,m,[0,-.23,0],{to:o});S.ball(.07,clay('#FFFFFF',{glow:'#FFFFFF',glowI:.4}),[-.2,.24,.4],{to:o,cast:false});return o},
  beads(c){const o=G0(),m=clay(c,{rough:.12,env:1.5}),w=clay('#FFFDF7',{rough:.15,env:1.3});for(let i=0;i<14;i++){const a=i/14*PI*2;S.ball(.12,i%2?m:w,[Math.cos(a)*.5,Math.sin(a)*.5,0],{to:o})}S.cookie('heart',z=>SHAPE.heart(z),.25,m,[0,-.62,.08],{to:o,s:[.2,.2,.3]});return o}
};
/* 종류: [한, 영(여럿), 영(하나), 만들기, 눕히기] · 색깔이 다른 것들 / 서로 다른 것들(l) */
const CAT={
  glove:['장갑','gloves','glove',.8],hat:['모자','hats','hat',.25],suit:['여행 가방','suitcases','suitcase',.1],bag:['가방','bags','bag',.1],sock:['양말','socks','sock',.8],shoe:['신발','shoes','shoes',.1],scarf:['목도리','scarves','scarf',.4],bow:['리본','ribbons','ribbon',.3],specs:['안경','glasses','glasses',.3],umbr:['우산','umbrellas','umbrella',.5],
  ball:['공','balls','ball',0],car:['자동차','cars','car',0],block:['블록','blocks','block',.1],book:['책','books','book',.9],cup:['컵','cups','cup',0],pot:['냄비','pots','pot',.1],crown:['왕관','crowns','crown',.1],wand:['요술봉','magic wands','magic wand',.6],gem:['보석','jewels','jewel',.2],beads:['목걸이','necklaces','necklace',.5],
  doll:['동물 인형','animal toys','',0,['bear','cat','dog','pig','koala','duck','lion','panda','fox','monkey','penguin']],
  fruit:['과일','fruits','',.1,['apple','banana','strawberry','watermelon','grapes','orange','lemon','pineapple','peach','cherry']],
  veg:['채소','vegetables','',.15,['carrot','tomato','corn','broccoli','onion','cucumber','potato','eggplant','pumpkin','mushroom','pepper']],
  snack:['간식','snacks','',.1,['donut','cookie','candy','cake','bread','icecream','pudding','cupcake','croissant','cheese','chocolate']]
};
const isFood=k=>k==='fruit'||k==='veg'||k==='snack',nmF=k=>K.FOOD[k];
for(const k in CAT)if(CAT[k][4]&&isFood(k))CAT[k][4]=CAT[k][4].filter(f=>K.FOOD[f]&&/^[가-힣 ]+$/.test(K.FOOD[f][0]));
for(const k in CAT)if(CAT[k][4]&&CAT[k][4].length<5)delete CAT[k];
const kindsOf=k=>CAT[k][4]||MK,mName=(k,v)=>{const q=CAT[k];if(!q[4])return[MC[v][1]+' '+q[0],MC[v][2]+' '+q[2]];return isFood(k)?[nmF(v)[0],nmF(v)[1]]:[IT[v][0]+' 인형','toy '+IT[v][1]]};
const mMake=(g,k,v)=>{const q=CAT[k];if(!q[4])return MB[k](MC[v][0]);if(isFood(k))return K.food(v,1);const o=IT[v][4](g);if(o.parent)o.parent.remove(o);return o};
const mWord=(k,v)=>{const w=mName(k,v);return{ko:w[0],en:w[1],say:[w[0]+'!',cap(w[1])+'!']}};
/* 방 넷. pal: 벽, 아래벽, 바닥, 나무, 깔개 */
const HOME={
  dress:{say:['옷방이 어질러졌네! 같이 찾자!','The dressing room is messy! Let us find things!'],cat:['glove','hat','suit','bag','sock','shoe','scarf','bow','specs','umbr'],w:'#FBE6DC',l:'#F3CDBF',f:['#E9C79E','#E0B98C'],t:'#D9A06B',r:['#F7C6D6','#FFF3F6'],prop(g){const o=S.group([-1.3,0,-3],g.scene);S.box(1.7,4.6,.14,clay('#D08A55'),[0,2.5,0],{to:o,round:.1});S.box(1.35,4.2,.16,clay('#D8ECFA',{rough:.05,env:1.8}),[0,2.5,.03],{to:o,round:.06});o.rotation.x=-.08;const q=S.group([2.1,0,-2.9],g.scene);for(const s of[-1,1])S.cyl(.07,.07,4.4,clay('#B9B4C6'),[1.5*s,2.2,0],{to:q});S.cyl(.07,.07,3.2,clay('#B9B4C6'),[0,4.3,0],{to:q,r:[0,0,PI/2]});['#F58CB4','#8CC1F0','#FBD35E','#A9D6B2','#B79BEB'].forEach((c,i)=>{const d=S.group([-1.1+i*.55,3.1,0],q);S.cone(.48,1.7,clay(c,{rough:.85}),[0,-.3,0],{to:d,s:[1,1,.55]});S.box(.5,.6,.3,clay(c,{rough:.85}),[0,.6,0],{to:d,round:.12});S.arc(.1,.025,PI*1.4,clay('#8E8798'),[0,1.05,0],{to:d})})}},
  play:{say:['놀이방이 어질러졌네! 같이 찾자!','The playroom is messy! Let us find things!'],cat:['doll','ball','car','block','book','umbr','hat','cup'],w:'#E3F1FA',l:'#C5E1F1',f:['#EBCB9F','#E2BD8C'],t:'#E0AC72',r:['#FBD35E','#FFF6D8'],prop(g){const o=S.group([0,0,-2.7],g.scene),cs=['#F58CB4','#FFFDF7','#8CC1F0','#FFFDF7','#FBD35E','#FFFDF7'];for(let i=0;i<12;i++){const a=i/12*PI*2;S.tube([[Math.cos(a)*2.1,0,Math.sin(a)*.6],[Math.cos(a)*1.25,2.7,Math.sin(a)*.4],[0,5.3,0]],.42,clay(cs[i%6],{rough:.85}),{to:o})}S.cookie('star',v=>SHAPE.star(v),.25,C.fab('g#F7C948'),[0,5.75,.1],{to:o,s:.42})}},
  kitchen:{say:['부엌이 어질러졌네! 같이 찾자!','The kitchen is messy! Let us find things!'],cat:['fruit','veg','snack','cup','pot','glove','book'],w:'#FFF3D6',l:'#CFE8D5',f:['#F6E4C8','#EED6B2'],t:'#D9A878',r:['#A9D6B2','#F1FAF2'],prop(g){const o=S.group([-1.9,0,-3],g.scene);S.box(2,4.8,1,clay('#9FD6CE',{rough:.3}),[0,2.4,0],{to:o,round:.2});S.box(2.04,.06,.4,clay('#7CBDB4'),[0,3.1,.34],{to:o});for(const y of[3.6,2.3])S.caps(.07,.6,clay('#FFFDF7'),[.75,y,.56],{to:o});const q=S.group([1.4,0,-3],g.scene);S.box(3.6,2.4,1.1,clay('#FFFDF7'),[0,1.2,0],{to:q,round:.1});S.box(3.8,.18,1.3,clay('#D9A878'),[0,2.45,.05],{to:q,round:.06});for(const x of[-.9,.9]){S.box(1.5,1.7,.1,clay('#F9C9A4'),[x,1.2,.56],{to:q,round:.08});S.ball(.09,clay('#FFFDF7'),[x,1.7,.66],{to:q})}}},
  princess:{say:['공주님 방이 어질러졌네! 같이 찾자!','The princess room is messy! Let us find things!'],cat:['crown','wand','gem','beads','bow','shoe','bag','doll'],w:'#F6E3F5',l:'#E6C8EA',f:['#F3DDE8','#EACDDC'],t:'#E9B8D0',r:['#C3A2F5','#F6EEFF'],prop(g){const o=S.group([0,0,-2.9],g.scene);S.box(3.6,1.1,1.4,clay('#FFFDF7'),[0,.6,.2],{to:o,round:.2});S.box(3.4,.4,1.3,clay('#F9B9D2',{rough:.9}),[0,1.3,.2],{to:o,round:.18});S.cookie('heart',z=>SHAPE.heart(z),.25,clay('#F58CB4',{rough:.6}),[0,2.7,-.2],{to:o,s:[1.7,1.5,.8]});for(const s of[-1,1])for(let i=0;i<4;i++)S.caps(.17,3.6,clay('#FBE4F0',{rough:.9}),[s*(2.1+i*.2),2.6,-.1+(i%2)*.1],{to:o});for(let i=0;i<9;i++){const x=(i-4)*.6;S.tube([[0,6.1,0],[x*.55,5.4,.15],[x*1.05,4.3,.1]],.27,clay(i%2?'#FBE4F0':'#F9B9D2',{rough:.9}),{to:o})}S.ball(.26,C.fab('g#F7C948'),[0,6.3,0],{to:o})}}
},HOMES=Object.keys(HOME);
const plaque=(ko,en)=>tex('mpl'+ko,512,190,(x,w,h)=>{x.fillStyle='#FFFDF7';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';let a=96;do{x.font='700 '+a+'px '+FONT;a-=4}while(x.measureText(ko).width>w*.94);x.fillStyle='#5B4A55';x.fillText(ko,w/2,h*.36);let b=52;do{x.font='600 '+b+'px '+FONT;b-=3}while(x.measureText(en).width>w*.94);x.fillStyle='#8E6CC9';x.fillText(en,w/2,h*.8)});
/* 바구니: 앞에 이름표와 그림, 담은 만큼 구슬 */
function crate(g,k,n){const o=S.group([0,0,0],g.scene),c=clay('#F7DDB6',{rough:.7}),d=clay('#E2B47E',{rough:.7});S.box(3.5,1.15,.12,c,[0,.6,.6],{to:o,round:.08});S.box(3.5,1.3,.12,d,[0,.65,-.6],{to:o,round:.08});for(const s of[-1,1])S.box(.12,1.2,1.2,d,[1.7*s,.6,0],{to:o,round:.06});S.box(3.4,.12,1.2,d,[0,.08,0],{to:o});
  const pl=new TH.Mesh(new TH.PlaneGeometry(1.95,.72),new TH.MeshBasicMaterial({toneMapped:false,map:plaque(CAT[k][0],CAT[k][1])}));pl.position.set(.62,.72,.675);o.add(pl);const ic=G0();ic.add(K.norm(still(g,()=>mMake(g,k,kindsOf(k)[k==='doll'?0:1])),.95));const w=melt(ic,'#FFFFFF',1);w.position.set(-1.05,.66,.95);o.add(w);
  o.beads=Array.from({length:n},(_,i)=>S.ball(.1,clay('#FFF6EA'),[.62+(i-(n-1)/2)*.3,.2,.7],{to:o,cast:false}));o.k=k;o.n=n;o.got=0;o.userData.mid=[0,.6,.6];return o}

T.game('mess3d',{name:'어질러진 집에서 찾기',en:'Messy house search',flow:1,max:8,look:{sky:['#FBE9D6','#FFF6EA'],shadow:12},
  build(g){B.base(g)},
  async play(g,lv){
    const wh=HOME[M.__findAt]?M.__findAt:C.pickNew('mess3d',HOMES),Q=HOME[wh],n=COUNT[lv-1],need=[[3,2],[5,5],[5,5,5]][lv-1]||[5,5,5,5],cats=shuf(Q.cat.filter(k=>CAT[k])),aim=cats.slice(0,need.length),oth=cats.slice(need.length),many=[24,34,44,52,54,56,58,60][lv-1];
    try{document.fonts.load('700 96px Jua',Object.values(CAT).flatMap(c=>[c[0],c[1]]).join('')+Object.values(MC).map(c=>c[1]).join('')+MK.join(''))}catch(e){}
    /* 물건 목록: 찾을 것 먼저, 나머지는 다른 종류로 채움 */
    const list=[];aim.forEach((k,i)=>shuf(kindsOf(k)).slice(0,need[i]).forEach(v=>list.push({k,v,b:i})));const bag=shuf(oth.flatMap(k=>kindsOf(k).map(v=>({k,v,b:-1}))));while(list.length<many&&bag.length)list.push(bag.pop());
    let it=[],toto;
    await B.scene(g,()=>{const tm=clay(Q.t,{rough:.65}),tl=clay(dk(Q.t,.85),{rough:.7}),fur=[];C.room(g,{z:-3.7,wall:Q.w,lower:Q.l,lowerH:2,floor:Q.f});C.garland(g.scene,{y:7.9,z:-3.2,w:20});
      S.cyl(3.6,3.6,.08,clay(Q.r[0],{rough:1}),[0,.05,1.6],{to:g.scene,cast:false,s:[1.55,1,.62]});S.cyl(3,3,.09,clay(Q.r[1],{rough:1}),[0,.06,1.6],{to:g.scene,cast:false,s:[1.55,1,.62]});Q.prop(g);
      const box=(w,h,d,x,y,z,m=tm,rd=.08)=>{const b=S.box(w,h,d,m,[x,y,z],{to:g.scene,round:rd});fur.push(b);return b};
      /* 넓은 탁자 */
      box(6.6,.24,2.7,0,1.75,-.7);for(const x of[-3,3])for(const z of[-1.8,.4])box(.3,1.65,.3,x,.82,z,tl,.06);box(6.1,.5,.14,0,1.4,.5,tl,.05);
      /* 양옆 선반장 */
      for(const s of[-1,1]){for(const y of[.16,2.05,3.95])box(3.3,.18,1.35,5.75*s,y,-2.7);for(const x of[4.1,7.4])box(.18,5.4,1.35,x*s,2.7,-2.7,tl,.05);box(3.4,.2,1.4,5.75*s,5.45,-2.7)}
      /* 놓을 자리 */
      const slot=[];const add=(x,y,z,s=1)=>slot.push({x:x+(Math.random()-.5)*.16,y,z:z+(Math.random()-.5)*.16,s});
      for(let i=0;i<7;i++){add(-2.75+i*.92,1.87,-1.7);add(-2.75+i*.92,1.87,-.8);add(-2.75+i*.92,1.87,.12)}
      for(const s of[-1,1])for(const y of[.25,2.14,4.04,5.55])for(let i=0;i<3;i++)add((4.72+i*1.04)*s,y,-2.45,.92);
      for(let i=0;i<12;i++)add(-6.3+i*1.145,.06,1.25);for(let i=0;i<11;i++)add(-5.75+i*1.15,.06,2.4);for(let i=0;i<4;i++)add([-6.3,-4.9,4.9,6.3][i],.06,-.1);
      const cam=g.cam;cam.position.copy(g.camPos);cam.lookAt(g.camLook);cam.updateMatrixWorld(true);const pr=new V3(),see=slot.filter(s=>{pr.set(s.x,s.y+.45,s.z).project(cam);s.X=pr.x;return Math.abs(pr.x)<.95&&pr.y>(Math.abs(pr.x)<.9?-.47:-.6)&&pr.y<.93&&!(pr.y>.74&&(pr.x>.42||pr.x<-.82))});
      const use=shuf(see).slice(0,list.length),dl=shuf(list.slice(0,n)).concat(list.slice(n)).slice(0,use.length);
      it=dl.map((q,i)=>{const s=use[i],h=G0();h.add(K.norm(still(g,()=>mMake(g,q.k,q.v)),1));const lay=CAT[q.k][3];h.children[0].rotation.set(-lay*(.7+Math.random()*.5),0,(Math.random()-.5)*.5*(lay>.3?2:.4));const w0=G0();w0.add(h);h.rotation.y=(Math.random()-.5)*(lay>.3?.9:.7);const w=melt(w0,'#FFFFFF',1),sz=(q.k==='gem'||q.k==='bow'?1.05:q.k==='suit'?1.42:1.25)*s.s;w.scale.setScalar(sz);w.position.set(s.x,0,s.z);w.updateMatrixWorld(true);const b=new TH.Box3().setFromObject(w);w.position.y=s.y-b.min.y;g.scene.add(w);const c=b.getCenter(new V3());w.userData.mid=[0,0,.1];Object.assign(w,q,{s0:sz,nm:mName(q.k,q.v)});return w});
      /* 찾을 것이 너무 가려졌으면 앞을 막은 다른 물건을 치움(물건이 반쯤은 보이게) */
      g.scene.updateMatrixWorld(true);const rc=new TH.Raycaster(),rt=new V3(1,0,0).applyQuaternion(cam.quaternion),up=new V3(0,1,0).applyQuaternion(cam.quaternion),own=o=>{while(o&&!it.includes(o))o=o.parent;return o};
      for(const t of it.filter(o=>o.b>=0))for(let k=0;k<3;k++){const c=new TH.Box3().setFromObject(t).getCenter(new V3()),hit=new Map();let me=0,al=0;for(const[a,b]of[[0,0],[.28,0],[-.28,0],[0,.3],[0,-.3],[.22,.22],[-.22,.22],[.22,-.22],[-.22,-.22]]){const d=c.clone().addScaledVector(rt,a*t.s0).addScaledVector(up,b*t.s0).sub(cam.position).normalize();rc.set(cam.position,d);const hs=rc.intersectObjects([...it,...fur],true),mine=hs.find(h=>own(h.object)===t);if(!mine)continue;al++;const h=own(hs[0].object);if(h===t)me++;else hit.set(h||'x',(hit.get(h||'x')||0)+1)}
        if(!al||me/al>.55)break;const bad=[...hit].filter(q=>q[0]!=='x'&&q[0].b<0).sort((a,b)=>b[1]-a[1])[0];if(!bad)break;g.scene.remove(bad[0]);it=it.filter(o=>o!==bad[0])}},{eye:[0,9,16],look:[0,2.35,-.2]});
    const wob=o=>{if(o.jump)return;o.jump=1;const y=o.position.y;snd.fx('pop1',{v:.3});g.tw(o.position,{y:y+.35},.14,'out').then(()=>g.tw(o.position,{y},.2,'in')).then(()=>{o.jump=0})};
    it.forEach(o=>g.react(o,()=>{if(o.got)return;wob(o);g.say(o.nm[0]+'!',cap(o.nm[1])+'!')}));
    /* 바구니 둘과 돋보기 */
    const seat=[[-1.75,.72,5],[1.75,.72,5]],on=[null,null];let nb=0;const come=i=>{if(nb>=aim.length){on[i]=null;return}const c=crate(g,aim[nb],need[nb]);c.b=nb++;c.position.set(...seat[i]);c.rotation.x=-.42;on[i]=c;g.pop(c,.84);g.react(c,()=>{g.squash(c,.1);g.say(CAT[c.k][0]+'!',cap(CAT[c.k][1])+'!')});return c};
    const mg=S.group([4.25,1.2,5],g.scene);mg.rotation.x=-.4;mg.add(glass());mg.userData.mid=[0,0,0];g.pop(mg,.9);
    come(0);come(1);await g.tell(Q.say[0],Q.say[1],1.1);let nx=null,got=0,told=null;g.react(mg,()=>{g.squash(mg,.2);nudge(g,nx)});
    while(got<n){const open=on.filter(Boolean),want=it.filter(o=>!o.got&&open.some(c=>c.b===o.b)),c0=open.find(c=>c===told)||open[0];nx=want.find(o=>o.b===c0.b)||want[0];
      const line=told===c0?null:[K.josa(CAT[c0.k][0],'을','를')+' 찾아 담자!','Find the '+CAT[c0.k][1]+'!'];if(line)g.squash(c0,.12);told=c0;
      const h=await seek(g,want,{next:()=>nx,wig:()=>{nudge(g,nx);return[]},others:it.filter(o=>!o.got&&!want.includes(o)),near:52,miss:7,calm:[7,9,10,11][lv-1]||12,after:[11000,13000,15000,17000][lv-1]||19000,line});
      h.got=1;got++;const c=on.find(q=>q&&q.b===h.b);h.k2=1;await big(g,[h],[mWord(h.k,h.v)]);
      const i=c.got++,p=c.localToWorld(new V3((i-(c.n-1)/2)*.62,1.12,-.1));g.tw(h.scale,{x:.62,y:.62,z:.62},.35,'in');await g.fly(h,p,.36,.9);c.attach(h);snd.plop();g.squash(c,.1);c.beads[i].material=clay(C.RAIN?C.RAIN[i%7][0]:'#F7C948',{rough:.25});g.puff('star',c,{n:4,size:.13,spread:.6});g.say(K.NUM[i+1][0]+'!',K.NUM[i+1][1]+'!');
      if(c.got===c.n){told=null;await g.wait(.35);K.burst(g,[c.position.x,2.4,4.6],{n:60,R:1.7,shape:'star',life:1.6});await g.tell('다 담았다!','All packed!',.8);const w=on.indexOf(c);if(got<n||aim.length>2){g.tw(c.position,{x:w?12:-12},.5,'in').then(()=>{c.visible=false});await g.wait(.4)}c.done=1;come(w)}}
    /* 다 담았다 */
    g.tw(mg.scale,{x:.01,y:.01,z:.01},.3,'in');toto=C.animal(g,'bunny',{at:[0,0,3.6],s:.95});g.pop(toto.root,.95);toto.hop(2,.5);it.filter(o=>!o.got).forEach((o,i)=>g.wait(i*.05).then(()=>wob(o)));K.burst(g,[-3,5.6,-1],{n:80,R:2.4});g.wait(.35).then(()=>K.burst(g,[3.2,5.8,-1],{n:80,R:2.4,shape:'heart'}));
    await g.tell(FIVE[n][0],FIVE[n][1],1);await g.tell('방이 깨끗해졌네! 고마워!','The room is tidy now! Thank you!',1.2);toto.clap(4);await K.earn(g,new V3(0,2,4),toto.head,lv>2?2:1);await g.tell('눈이 정말 좋구나!','You have sharp eyes!',1.8)}
});

/* ============================== 틀린 그림 찾기 ============================== */
const THEME={
  garden:{art:'castle',c:['#9ED684','#7FBF6B'],say:['꽃밭 그림이야!','Garden pictures!'],s:[['sun'],['plane','boat'],['balloon'],['butterfly'],['apple','strawberry','banana'],['tulip'],['hat','umbrella'],['gift','bell'],['dog','cat','pig'],['ball','car'],['mushroom'],['duck','bear']]},
  room:{wall:['#FCE4EA','#F9CFDB'],c:['#E3B889','#D09A66'],say:['장난감 방 그림이야!','Toy room pictures!'],s:[['clock'],['balloon'],['star','moon'],['heart'],['book','cup'],['gift'],['drum','bell'],['tulip'],['bear','cat'],['train','bus','car'],['ball'],['shoes','duck']]},
  sea:{art:'undersea',c:['#F2DFB4','#E3C88F'],say:['바닷속 그림이야!','Under the sea!'],s:[['whale','dolphin'],['fish'],['boat'],['balloon'],['octopus'],['heart'],['key','crown'],['cup','hat'],['crab'],['starfish'],['bell'],['gift']]},
  snow:{artx:'ice',c:['#FFFFFF','#D7E6F5'],say:['눈나라 그림이야!','Snowy pictures!'],s:[['snowflake'],['balloon'],['star','moon'],['bell'],['beanie'],['gift'],['candy','cup'],['heart'],['penguin','reindeer'],['bear','fox'],['ball'],['mushroom','duck']]},
  castle:{art:'hall',c:['#E9D3F5','#C9A9E3'],say:['공주님 파티 그림이야!','A princess party!'],s:[['star','moon'],['balloon'],['butterfly'],['bell'],['crown'],['heart'],['wand','key'],['tulip'],['cat','lion','panda'],['gift'],['donut','strawberry','grapes'],['cup','hat','duck']]}
},DL=['garden','room','sea','snow','castle'];
const SWAP=[['dog','cat','pig','bear','duck'],['penguin','reindeer','fox','bear'],['lion','panda','cat'],['apple','banana','strawberry','grapes','donut','watermelon'],['car','bus','train'],['sun','moon','star'],['whale','dolphin','octopus'],['book','cup','clock'],['drum','bell'],['crab','starfish','shell'],['hat','umbrella','shoes'],['crown','wand','key'],['plane','boat'],['candy','carrot','egg']];
/* 나란한 두 진열장. 자리는 4×3 */
const PW=6.2,PH=6.5,SX=[-2.3,-.77,.77,2.3],SY=[2.05,.02,-2.12];
function panel(g,x,Q){const o=S.group([x,4.15,0],g.scene),wood=clay('#FFFDF7',{rough:.5});
  const nm=Q.art||Q.artx,map=nm?tex('dfbg'+nm+(M.PIC&&M.PIC[nm]?1:0),700,734,(c,w,h)=>{const im=M.PIC&&M.PIC[nm];if(im){const ih=im.naturalHeight||im.height,iw=im.naturalWidth||im.width,sh=Math.min(ih,820),sw=sh*w/h;c.drawImage(im,(iw-sw)/2,0,sw,sh,0,0,w,h)}else{const q=document.createElement('canvas');q.width=2048;q.height=704;(B.ART[nm]||B.ART.garden)(q.getContext('2d'));c.drawImage(q,1024-335,0,671,704,0,0,w,h)}c.fillStyle='rgba(255,255,255,.3)';c.fillRect(0,0,w,h)}):tex('dfwall'+Q.wall.join(),256,256,(c,w,h)=>{c.fillStyle=Q.wall[0];c.fillRect(0,0,w,h);c.fillStyle=Q.wall[1];for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.beginPath();c.arc(i*64+(j%2)*32+16,j*64+32,8,0,7);c.fill()}});
  S.box(PW,PH,.2,new TH.MeshBasicMaterial({toneMapped:false,map}),[0,0,-.75],{to:o,cast:false,round:.02});
  for(const s of[-1,1]){S.box(.24,PH+.44,1.1,wood,[s*(PW/2+.1),0,-.3],{to:o,round:.1});S.box(PW+.44,.24,1.1,wood,[0,s*(PH/2+.1),-.3],{to:o,round:.1})}
  for(const y of[-.78,-2.95]){S.box(PW-.02,.2,1.15,clay(Q.c[0],{rough:.85}),[0,y,-.15],{to:o,round:.06});S.box(PW-.02,.14,.12,clay(Q.c[1],{rough:.85}),[0,y-.06,.44],{to:o,round:.05})}
  return o}
T.game('diff3d',{name:'틀린 그림 찾기',en:'Spot the difference',flow:1,max:5,look:{sky:['#F9DCE6','#FFF3E0','#E6F1FC'],shadow:12},
  build(g){B.base(g)},
  async play(g,lv){
    const Q=THEME[DL[lv-1]],n=[3,5,6,7,8][lv-1],PX=3.42;let pa,cell=[],df=[],star=[];
    /* 아홉 자리에 놓을 것과, 그 가운데 다른 곳 */
    const used=new Set(),base=Q.s.map(l=>{const k=pick(l.filter(x=>!used.has(x)).length?l.filter(x=>!used.has(x)):l);used.add(k);return{k,c:TINT.includes(k)?pick(CK):null,z:1}});
    const kinds=['swap','gone','color','turn','size','swap','gone','color'].slice(0,n),free=shuf([...Array(12).keys()]);
    for(const kd of kinds){let i=free.find(j=>{const b=base[j];return kd==='gone'||kd==='color'&&b.c||kd==='swap'&&SWAP.some(s=>s.includes(b.k))||kd==='size'&&SIZE.includes(b.k)||kd==='turn'&&TURN.includes(b.k)}),t=kd;if(i==null){i=free[0];t='gone'}free.splice(free.indexOf(i),1);const b=base[i],d={i,t,a:Object.assign({},b),b:Object.assign({},b)};
      if(t==='gone')d.b=null;else if(t==='color')d.b.c=pick(CK.filter(c=>c!==b.c&&!(b.c==='pink'&&/red|purple/.test(c))&&!(c==='pink'&&/red|purple/.test(b.c))));else if(t==='swap'){const s=shuf(SWAP.filter(s=>s.includes(b.k)))[0];d.b.k=pick(s.filter(k=>!used.has(k)).length?s.filter(k=>!used.has(k)):s.filter(k=>k!==b.k));d.b.c=null;used.add(d.b.k)}else if(t==='turn')d.b.up=1;else{d.a.z=1.14;d.b.z=.66}
      if(Math.random()<.5){const q=d.a;d.a=d.b;d.b=q}df.push(d)}
    ready(df.flatMap(d=>[d.a,d.b]).filter(Boolean).map(q=>q.k));
    const pos=i=>new V3(SX[i%4],SY[i/4|0],.15),mk=(q,s,i)=>{const h=S.group(pos(i).toArray(),pa[s]);h.userData.mid=[0,0,.3];if(q){const o=still(g,()=>thing(g,q.k,1.2*q.z,q.c&&COL[q.c][0]));if(q.up)o.children[0].rotation.z=PI;K.bake(o);if(i>3){o.updateMatrixWorld(true);const b=new TH.Box3().setFromObject(o),yb=(i<8?-.68:-2.85)-SY[i/4|0];o.position.y=yb-b.min.y}else g.every(()=>{if(!o.out)o.position.y=Math.sin(g.t*1.2+i)*.07});h.add(o);h.q=o}return h};
    await B.scene(g,()=>{B.back(g,'castle',{z:-16,k:.8});C.ground(g,'#A9D98C');if(B.lush)B.lush(g,{kind:'meadow',back:[-5,-7.4],front:[4.4,6],x0:-13,x1:13,seed:8});pa=[-1,1].map(s=>panel(g,s*PX,Q));
      for(let i=0;i<12;i++){const d=df.find(x=>x.i===i);if(d){d.h=[mk(d.a,0,i),mk(d.b,1,i)];d.h.forEach(h=>{h.d=d})}else for(const s of[0,1]){const h=mk(base[i],s,i);cell.push(h);g.react(h,()=>{g.squash(h.q,.14);const f=IT[base[i].k];g.say(f[0]+'!',cap(f[1])+'!')})}}},{eye:[0,4.5,17.8],look:[0,3.75,0]});
    /* 몇 개 남았는지 보여 주는 별 */
    star=df.map((d,i)=>{const o=S.group([(i-(n-1)/2)*1.05,.5,2.2],g.scene);S.cookie('star',v=>SHAPE.star(v),.25,clay('#E9E3EE',{rough:.7}),[0,0,0],{to:o,s:.46});g.pop(o);return o});
    await g.tell(Q.say[0],Q.say[1],.9);let left=df.slice(),k=0;
    const ring=h=>{const r=S.ring(.75,.065,C.fab('g#F7C948'),[0,h.q?clamp(h.q.position.y,-.4,.3):0,.55],{to:h});r.userData.ghost=1;g.pop(r)};
    while(left.length){const nx=left[0],hs=left.flatMap(d=>d.h),h=await seek(g,hs,{next:()=>nx.h[nx.a?0:1],wig:()=>nx.h.filter(x=>x.q),near:62,miss:6,calm:[6,7,8,9,10][lv-1],after:[10000,12000,13000,14000,15000][lv-1],line:k?['또 어디가 다를까?','What else is different?']:['두 그림이 어디가 다를까? 콕!','What is different? Tap it!']});
      const d=h.d,os=d.h.filter(x=>x.q).map(x=>x.q),qs=[d.a,d.b].filter(Boolean),ps=os.map(o=>({p:o.parent,at:o.position.clone(),s:o.scale.x}));left=left.filter(x=>x!==d);os.forEach((o,i)=>{o.out=1;g.scene.attach(o);o.k2=d.t==='size'?(qs[i].z>1?1.12:.62):1});
      const ws=d.t==='gone'?[wordOf(qs[0].k)]:d.t==='swap'?qs.map(q=>wordOf(q.k,false)):d.t==='color'?qs.map(q=>wCol(q.k,q.c)):d.t==='turn'?qs.filter(q=>q.up).map(q=>wTurn(q.k)):qs.map(q=>wSize(q.k,q.z>1));await big(g,os,ws);
      await Promise.all(os.map((o,i)=>{const w=ps[i].p.localToWorld(ps[i].at.clone());g.tw(o.scale,{x:ps[i].s,y:ps[i].s,z:ps[i].s},.4);return g.fly(o,w,.42,.5).then(()=>{ps[i].p.attach(o);o.position.copy(ps[i].at);o.rotation.set(0,0,0)})}));
      /* 없던 쪽에도 짠! 이제 같아졌어요 */
      if(d.t==='gone'){const e=d.h.find(x=>!x.q),o=thing(g,qs[0].k,ps[0].s,qs[0].c&&COL[qs[0].c][0]);o.position.copy(ps[0].at);e.add(o);e.q=o;g.pop(o,ps[0].s);snd.fx('pop1',{v:.5});g.puff('star',e,{n:6,size:.14,spread:.5})}
      d.h.forEach(x=>{ring(x);g.react(x,()=>{g.squash(x.q,.14);const f=IT[x.q.k];g.say(f[0]+'!',cap(f[1])+'!')})});const s=star[k++];s.children[0].material=C.fab('g#F7C948');g.squash(s,.3);snd.sparkle();g.puff('star',s,{n:5,size:.13,spread:.3});await g.wait(.3)}
    /* 다 찾았다 */
    const toto=C.animal(g,'bunny',{at:[0,0,2.6],s:.85});g.pop(toto.root,.85);gone(g,star);toto.hop(2,.5);toto.clap(4);[...cell,...df.flatMap(d=>d.h)].forEach((h,i)=>g.wait(i*.04).then(()=>h.q&&g.squash(h.q,.2)));
    K.burst(g,[-3.4,5.4,2],{n:80,R:2.4});g.wait(.35).then(()=>K.burst(g,[3.4,5.4,2],{n:80,R:2.4,shape:'star'}));await g.tell('와! 다른 곳을 다 찾았다!','Wow! You found them all!',1.1);await K.earn(g,toto.head,new V3(0,4,2),1);await g.tell('눈이 정말 좋구나!','You have sharp eyes!',1.8)}
});
/* 놀이에서 나오는 모든 말(목소리 녹음용) */
const lines=()=>{const L=[];const add=(k,e)=>L.push([k,e]);for(const k in IT){const w=wordOf(k),f=IT[k];add(...w.say);add(f[0]+'!',cap(f[1])+'!');add(K.josa(f[0],'은','는')+' 어디 숨었지?',whereEn(f[1]));add(f[0]+'! 어디 있을까?',cap(f[1])+(many(f[1])?'! Where are they?':'! Where is it?'))}for(const k of TINT)for(const c of CK)add(...wCol(k,c).say);for(const k of SIZE)for(const b of[0,1])add(...wSize(k,b).say);for(const k of TURN)add(...wTurn(k).say);for(const k in FIVE)add(...FIVE[k]);for(const k in CAT){const q=CAT[k];add(q[0]+'!',cap(q[1])+'!');add(K.josa(q[0],'을','를')+' 찾아 담자!','Find the '+q[1]+'!');for(const v of kindsOf(k))add(...mWord(k,v).say)}for(const k in HOME)add(...HOME[k].say);[['다 담았다!','All packed!'],['방이 깨끗해졌네! 고마워!','The room is tidy now! Thank you!']].forEach(q=>add(...q));for(const o of[SCENE,THEME])for(const k in o)add(...o[k].say);
  [['새 그림을 찾아볼까?','Shall we try a new picture?'],['새 그림이 나온다!','Here comes a new picture!'],['와! 다 찾았다!','Wow! You found them all!'],['눈이 정말 좋구나!','You have sharp eyes!'],['또 어디가 다를까?','What else is different?'],['두 그림이 어디가 다를까? 콕!','What is different? Tap it!'],['와! 다른 곳을 다 찾았다!','Wow! You found them all!']].forEach(q=>add(...q));return L};
M.FIND={glass,CAT,MB,HOME,crate,IT,thing,big,seek,lines,panel,THEME,SCENE};
})();
