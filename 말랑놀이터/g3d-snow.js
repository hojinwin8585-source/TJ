/* 말랑 놀이터 3D 놀이 ⑮ 눈사람 만들기(snow3d)
   눈덩이를 손으로 굴려 몸과 머리를 만들고, 쌓은 뒤 아이가 하나하나 직접 꽂고 붙입니다(부모 의견: 저절로 되지 말고 직접 꾸미게).
   꽂기: 돌멩이 눈 · 당근 코 · 나뭇가지 팔(손을 놓은 쪽을 향해 꽂힘). 놓은 자리에 그대로 붙고, 붙인 것은 다시 잡아 옮기거나 떼어 낼 수 있습니다.
   꾸미기: 쟁반의 여덟 가지를 마음껏. 바구니를 콕 하면 다른 꾸미기로 바뀌고, 종을 땡 하면 끝.
   단계: 1 겨울 옷 / 2 단추까지 꽂고 잔치 꾸미기 / 3 목도리 색 찾기 / 4 반짝이 공주 눈사람 / 5 동물 눈사람 + 구름을 꾹 눌러 눈 더 내리기.
   만든 눈사람은 이 기기에 셋까지 남아(mallang_3d_snow) 다음에 뒤에서 손을 흔듭니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.BG)return;
const {S,SHAPE,clay,TH,V3,snd,clamp,lerp}=T,PI=Math.PI,G0=()=>new TH.Group(),rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const KEY='mallang_3d_snow',okLook=q=>q&&typeof q==='object'&&(q.v===2?Array.isArray(q.parts)&&Array.isArray(q.arms)&&q.sl&&typeof q.sl==='object':Number.isInteger(q.h)&&Number.isInteger(q.n));
const BIG=1.3;   // 만드는 눈사람은 크게
const load=()=>{const l=M.store.get(KEY,null);return Array.isArray(l)?l.filter(okLook).slice(-3):[]};
const save=l=>{try{M.store.set(KEY,l.slice(-3))}catch(e){}};
const HC=['#EE6F7A','#6FB7E3','#F7C948','#8FC48A','#B48AE8'];
const snowM=()=>clay('#FFFFFF',{rough:.9}),coal=()=>clay('#3A3238',{rough:.35,env:1.2,rim:0}),wood=()=>clay('#9A6A44',{rough:.8}),fluff=()=>clay('#FFFDF7',{rough:.9});

/* ---------- 꾸미는 것들 ----------
   s: 붙는 곳. free 는 놓은 자리(앞면 +z 가 바깥), 나머지는 정해진 자리(hat 머리 위, neck 목, face 눈앞, skirt 허리, hold 손) */
const beanie=c=>{const o=G0();S.lathe('snbeanie',[[.66,0],[.7,.12],[.66,.3],[.55,.52],[.36,.68],[.15,.75],[0,.76]],clay(c,{rough:.85}),[0,-.06,0],{to:o});S.ring(.66,.11,fluff(),[0,0,0],{to:o,r:[PI/2,0,0]});S.ball(.21,fluff(),[0,.78,0],{to:o});return o};
const scarf=m=>{const o=G0();S.ring(.64,.17,m,[0,0,0],{to:o,r:[PI/2,0,0]});S.box(.34,.8,.14,m,[.38,-.42,.6],{to:o,round:.06,r:[.15,0,.18]});S.box(.36,.08,.16,fluff(),[.4,-.62,.64],{to:o,round:.03,r:[.15,0,.18]});return o};
const ears=(c,inn,kind)=>{const o=G0(),m=clay(c,{rough:.8}),n=clay(inn,{rough:.8});S.arc(.72,.06,PI,m,[0,-.36,0],{to:o});for(const s of[-1,1]){const e=S.group([(kind==='bunny'?.26:.46)*s,kind==='bunny'?.3:.2,0],o);e.rotation.z=-s*(kind==='bunny'?.16:.42);if(kind==='bunny'){S.ball(1,m,[0,.5,0],{to:e,s:[.17,.58,.12]});S.ball(1,n,[0,.5,.08],{to:e,s:[.09,.42,.07]})}else if(kind==='bear'){S.ball(1,m,[0,.14,0],{to:e,s:[.27,.27,.14]});S.ball(1,n,[0,.14,.09],{to:e,s:[.16,.16,.08]})}else{S.cone(.24,.46,m,[0,.2,0],{to:e,s:[1,1,.55]});S.cone(.14,.3,n,[0,.17,.09],{to:e,s:[1,1,.4]})}}return o};
const tiara=(c,j)=>{const o=G0(),m=C.fab('g'+c);S.cyl(.5,.46,.2,m,[0,.02,0],{to:o});for(let i=0;i<7;i++){const a=i/7*PI*2+PI/2;S.cone(.12,.4,m,[Math.cos(a)*.42,.28,Math.sin(a)*.42],{to:o});S.ball(.075,clay(j,{rough:.12,env:1.5}),[Math.cos(a)*.44,.5,Math.sin(a)*.44],{to:o});S.ball(.06,clay(j,{rough:.12,env:1.5}),[Math.cos(a+.45)*.5,.03,Math.sin(a+.45)*.5],{to:o,cast:false})}return o};
const cut=(k,f,m,d=.3)=>{const o=G0();S.cookie(k,f,d,m,[0,0,.03],{to:o,s:[.24,.24,.3]});return o};
const D={
  eye:{n:['돌멩이 눈','A stone eye'],s:'free',mk:()=>{const o=G0();S.ball(.115,coal(),[0,0,.04],{to:o});S.ball(.035,clay('#FFFFFF',{rim:0}),[.035,.045,.135],{to:o,cast:false});return o}},
  carrot:{n:['당근 코','A carrot nose'],s:'free',mk:()=>{const r=G0(),o=S.group([0,0,0],r),m=clay('#F6954A',{rough:.55});o.rotation.set(.16,.62,0);S.lathe('sncar',[[0,-.14],[.13,-.12],[.155,0],[.12,.22],[.07,.46],[.02,.62],[0,.63]],m,[0,0,0],{to:o,r:[PI/2,0,0]});for(const z of[.1,.26,.4])S.arc(.145-z*.17,.012,1.6,clay('#D9762E'),[0,0,z],{to:o,cast:false,r:[0,0,z*5]});return r}},
  twig:{n:['나뭇가지','A twig'],s:'arm',mk:()=>{const o=G0(),m=wood();S.tube([[-.2,0,0],[.35,.03,0],[.75,-.02,.03],[1.15,.06,0]],.06,m,{to:o});S.tube([[.72,-.02,.02],[.92,.2,.03],[1,.36,0]],.04,m,{to:o});S.tube([[.85,0,.02],[1.05,-.13,.04],[1.2,-.16,0]],.035,m,{to:o});S.ball(.06,clay('#8CC57A'),[1,.38,0],{to:o,s:[1,1.6,.5],cast:false});return o}},
  button:{n:['단추','A button'],s:'free',mk:c=>{const o=G0();S.cyl(.15,.15,.08,clay(c||'#5B8FE0',{rough:.3,env:1}),[0,0,.03],{to:o,r:[PI/2,0,0]});S.ring(.115,.02,clay('#FFFFFF',{rough:.3}),[0,0,.075],{to:o,cast:false});for(const x of[-.04,.04])for(const y of[-.04,.04])S.ball(.018,coal(),[x,y,.075],{to:o,cast:false});return o},cs:['#EE5F62','#F9C93E','#5B8FE0','#74C169','#9A76DC']},
  star:{n:['반짝이 별','A sparkly star'],s:'free',mk:()=>cut('star',v=>SHAPE.star(v),C.fab('g#F7C948'))},
  heart:{n:['하트','A heart'],s:'free',mk:c=>cut('heart',v=>SHAPE.heart(v),C.fab('g'+(c||'#F58CB4'))),cs:['#F58CB4','#EE5F6B','#B48AE8']},
  flower:{n:['꽃','A flower'],s:'free',mk:c=>{const o=G0();for(let i=0;i<5;i++){const a=i/5*PI*2+.3;S.ball(1,clay(c||'#F7A6AE'),[Math.cos(a)*.13,Math.sin(a)*.13,.04],{to:o,s:[.1,.1,.06]})}S.ball(.075,clay('#FBD35E'),[0,0,.08],{to:o});return o},cs:['#F7A6AE','#C9B5F0','#FBC98A','#9FD3EF']},
  jewel:{n:['보석','A jewel'],s:'free',mk:c=>{const o=G0();S.cyl(.17,.17,.05,C.fab('g#F7C948'),[0,0,.02],{to:o,r:[PI/2,0,0]});T.mesh(T.geo('snjewel',()=>{const q=new TH.CylinderGeometry(.075,.145,.09,8,1).toNonIndexed();q.computeVertexNormals();return q}),clay(c||'#EE5F8A',{rough:.05,env:1.8}),[0,0,.09],{to:o,r:[PI/2,0,0]});return o},cs:['#EE5F8A','#5FB8F0','#7ED957','#B48AE8']},
  leaf:{n:['눈꽃','A snowflake'],s:'free',mk:()=>{const o=G0(),m=C.fab('g#8CCBF2');for(let i=0;i<3;i++)S.caps(.028,.4,m,[0,0,.05],{to:o,r:[0,0,i*PI/3]});for(let i=0;i<6;i++){const a=i*PI/3+PI/2;S.ball(.05,m,[Math.cos(a)*.23,Math.sin(a)*.23,.05],{to:o})}return o}},
  beanie:{n:['털모자','A knit hat'],s:'hat',mk:c=>beanie(c||HC[0]),cs:HC},
  tophat:{n:['멋쟁이 모자','A top hat'],s:'hat',mk:c=>{const o=G0(),k=clay('#3A3540',{rough:.4});S.cyl(.95,.95,.08,k,[0,.02,0],{to:o});S.cyl(.52,.56,.95,k,[0,.52,0],{to:o});S.cyl(.57,.58,.18,clay(c||HC[0]),[0,.18,0],{to:o});return o},cs:HC},
  pot:{n:['냄비 모자','A pot hat'],s:'hat',mk:c=>{const o=G0(),m=clay('#BAC3D0',{rough:.25,env:1});S.cyl(.66,.62,.66,m,[0,.33,0],{to:o});S.cyl(.72,.72,.08,m,[0,.04,0],{to:o});for(const s of[-1,1])S.caps(.07,.34,clay(c||HC[0]),[.82*s,.42,0],{to:o,r:[0,0,PI/2]});S.ball(.12,clay(c||HC[0]),[0,.7,0],{to:o});return o},cs:HC},
  flowerhat:{n:['꽃 모자','A flower hat'],s:'hat',mk:c=>{const o=beanie(c||HC[1]);for(let i=0;i<7;i++){const a=i/7*PI*2,f=D.flower.mk(['#F7A6AE','#FFF1B8','#C9B5F0','#FBC98A'][i%4]);f.scale.setScalar(1.25);f.position.set(Math.sin(a)*.72,.04,Math.cos(a)*.72);f.rotation.y=a;o.add(f)}return o},cs:HC},
  cone:{n:['고깔모자','A party hat'],s:'hat',mk:()=>{const o=G0();S.cone(.5,1.15,C.fab('gR'),[0,.5,0],{to:o});S.ball(.17,fluff(),[0,1.1,0],{to:o});for(let i=0;i<10;i++){const a=i/10*PI*2;S.ball(.09,fluff(),[Math.cos(a)*.49,-.04,Math.sin(a)*.49],{to:o})}return o}},
  crown:{n:['황금 왕관','A gold crown'],s:'hat',mk:()=>tiara('#F7C948','#EE5F8A')},
  icecrown:{n:['얼음 왕관','An ice crown'],s:'hat',mk:()=>tiara('#8CCBF2','#FFFFFF')},
  bunny:{n:['토끼 귀','Bunny ears'],s:'hat',mk:()=>ears('#FFFFFF','#F9B9CC','bunny')},
  bear:{n:['곰돌이 귀','Bear ears'],s:'hat',mk:()=>ears('#C98F5E','#F0CBA0','bear')},
  cat:{n:['고양이 귀','Cat ears'],s:'hat',mk:()=>ears('#F2A65A','#FBD3C0','cat')},
  muff:{n:['귀마개','Earmuffs'],s:'hat',mk:c=>{const o=G0(),m=clay(c||HC[4],{rough:.9});S.arc(.86,.06,PI,m,[0,-.6,0],{to:o});for(const s of[-1,1])S.ball(1,m,[.86*s,-.6,.05],{to:o,s:[.2,.28,.28]});return o},cs:HC},
  scarf:{n:['목도리','A scarf'],s:'neck',mk:c=>scarf(clay(c||HC[0],{rough:.85})),cs:HC},
  rbscarf:{n:['무지개 목도리','A rainbow scarf'],s:'neck',mk:()=>scarf(C.fab('R'))},
  bow:{n:['나비넥타이','A bow tie'],s:'neck',mk:c=>{const o=G0(),w=M.P3.bow(c||HC[0]);w.scale.setScalar(1.5);w.position.set(0,.02,.68);S.ring(.6,.05,clay(c||HC[0]),[0,0,0],{to:o,r:[PI/2,0,0]});o.add(w);return o},cs:HC},
  pearl:{n:['진주 목걸이','A pearl necklace'],s:'neck',mk:()=>{const o=G0();for(let i=0;i<17;i++){const a=(i/16-.5)*3.3,d=Math.cos(a*.6);S.ball(.085,clay('#FFFFFF',{rough:.1,env:1.6}),[Math.sin(a)*.72,-.02-.2*d,Math.cos(a)*.78],{to:o})}const j=D.heart.mk('#F58CB4');j.position.set(0,-.4,.83);j.rotation.x=-.2;o.add(j);return o}},
  shades:{n:['멋쟁이 안경','Cool glasses'],s:'face',mk:()=>{const o=G0(),m=clay('#F27FB2',{rough:.25,env:1});for(const s of[-1,1]){S.ring(.21,.045,m,[.28*s,0,.08],{to:o});S.cyl(.19,.19,.02,clay('#9FD3EF',{alpha:.45,rough:.1}),[.28*s,0,.08],{to:o,r:[PI/2,0,0],cast:false})}S.caps(.035,.1,m,[0,.04,.1],{to:o,r:[0,0,PI/2]});for(const s of[-1,1])S.caps(.03,.5,m,[.56*s,.02,-.18],{to:o,r:[PI/2,.35*s,0]});return o}},
  skirt:{n:['반짝이 치마','A sparkly skirt'],s:'skirt',mk:c=>{const o=G0();for(let j=0;j<2;j++)T.mesh(T.geo('snskirt'+j,()=>{const R=80,L=10,q=new TH.CylinderGeometry(1,1,1,R,L,true),p=q.attributes.position;for(let i=0;i<p.count;i++){const t=.5-p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),r=1.17+t*(.38+j*.16)+Math.sin(a*14+j)*.075*t;p.setXYZ(i,Math.cos(a)*r,(.42-j*.2)-t*(.62+j*.12),Math.sin(a)*r)}q.computeVertexNormals();return q}),C.fab(j?'g#FFD0E2':'g'+(c||'#F58CB4')),[0,0,0],{to:o}).material.side=TH.DoubleSide;const b=M.P3.bow('g#F7C948');b.scale.setScalar(1.3);b.position.set(0,.38,1.28);o.add(b);return o},cs:['#F58CB4','#B48AE8','#8CCBF2']},
  wand:{n:['요술봉','A magic wand'],s:'hold',mk:()=>{const o=G0();S.cyl(.045,.045,1,fluff(),[0,.25,0],{to:o});const s=D.star.mk();s.scale.setScalar(1.7);s.position.y=.95;o.add(s);return o}},
  candy:{n:['지팡이 사탕','A candy cane'],s:'hold',mk:()=>{const o=G0(),P=[];for(let i=0;i<=8;i++)P.push([0,-.35+i*.13,0]);for(let i=1;i<=8;i++){const a=PI-i/8*PI;P.push([.22+Math.cos(a)*.22,.69+Math.sin(a)*.22,0])}for(let i=0;i<P.length-1;i++)S.tube([P[i],P[i+1]],.08,clay(i%2?'#FFFFFF':'#EE5F62',{rough:.2,env:1}),{to:o});return o}},
  balloon:{n:['하트 풍선','A heart balloon'],s:'hold',mk:()=>{const o=G0();S.tube([[0,-.2,0],[.05,.5,0],[0,1.15,0]],.018,clay('#FFFFFF'),{to:o,cast:false});S.cookie('heart',v=>SHAPE.heart(v),.25,clay('#EE5F6B',{rough:.15,env:1.3}),[0,1.6,0],{to:o,s:[.5,.5,1]});return o}},
  broom:{n:['빗자루','A broom'],s:'hold',mk:()=>{const o=G0();S.cyl(.05,.05,1.7,wood(),[0,.2,0],{to:o});for(let i=0;i<7;i++)S.caps(.05,.5,clay('#E8BE6A',{rough:.9}),[(i-3)*.07,1.25,(i%2)*.06],{to:o,r:[0,0,-(i-3)*.09]});S.ring(.13,.04,clay('#EE5F62'),[0,1.02,0],{to:o,r:[PI/2,0,0],s:[1.4,1,1]});return o}}
};
const SETS={winter:['beanie','muff','tophat','scarf','rbscarf','button','leaf','star'],party:['cone','pot','shades','bow','balloon','button','heart','flower'],princess:['crown','icecrown','skirt','pearl','wand','jewel','heart','star'],animal:['bunny','bear','cat','flowerhat','bow','candy','flower','heart']},ORDER=['winter','party','princess','animal'];
const make=(k,c)=>{const o=D[k].mk(c);o.k=k;o.c=c||null;return o},colour=k=>D[k].cs?D[k].cs[Math.random()*D[k].cs.length|0]:null;
const NOSE=[['당근 코','A carrot nose',()=>D.carrot.mk()]],HAT=[['털모자','A knit hat',beanie],['멋쟁이 모자','A top hat',c=>D.tophat.mk(c)],['냄비 모자','A pot hat',c=>D.pot.mk(c)],['꽃 모자','A flower hat',c=>D.flowerhat.mk(c)]];

/* ---------- 눈사람 ---------- */
const BR=1.2,HR=.82,BUMP=[[.7,.5,.75],[-.85,-.3,.75],[.2,-.6,1.02],[-.5,.75,.72]],SH=y=>[1.02,1.62,0];
const EYE=[[-.27,.2],[.27,.2]],onHead=(x,y)=>new V3(x,y,Math.sqrt(Math.max(.01,HR*HR-x*x-y*y))),onBody=(x,y)=>new V3(x,y,Math.sqrt(Math.max(.01,BR*BR-x*x-y*y)));
const zq=n=>new TH.Quaternion().setFromUnitVectors(new V3(0,0,1),n.clone().normalize());
function snowman(g,o={}){
  const root=S.group(o.at||[0,0,0],g.scene),b=S.group([0,0,0],root),sn=snowM(),ink=coal();
  const bot=S.group([0,0,0],b),bc=S.group([0,1.1,0],bot);S.ball(BR,sn,[0,0,0],{to:bc});BUMP.forEach(([x,y,z])=>S.ball(.16,sn,[x,y,z],{to:bc,cast:false}));
  const top=S.group([0,2.75,0],b);S.ball(HR,sn,[0,0,0],{to:top});
  for(const s of[-1,1])S.ball(1,clay('#FF9DAA',{rim:0}),[.46*s,-.08,.62],{to:top,s:[.13,.08,.05],cast:false});
  const mo=S.arc(.2,.035,PI,ink,[0,-.2,.755],{to:top,cast:false,r:[0,0,PI]});
  const sk={hat:S.group([0,.6,0],top),neck:S.group([0,-.6,0],top),face:S.group([0,.19,.72],top),skirt:S.group([0,.98,0],b),hold:S.group([0,0,0],b)},arms=S.group([0,0,0],b),free=[],sl={},arm={};
  const place=()=>{const a=arm[1]||arm[-1];if(a){a.updateMatrix();sk.hold.position.copy(new V3(.95,.05,.05).applyMatrix4(a.matrix))}else sk.hold.position.set(1.2,1.2,.7)};
  const sm={o:root,root,b,bot,bc,top,sk,arms,free,sl,arm,mo,hat:sk.hat,nose:top,scarf:sk.neck,
    wear(k,c,obj){const s=D[k].s,q=obj||make(k,c),old=sl[s];if(old&&old!==q)sk[s].remove(old);sk[s].add(q);q.position.set(0,0,0);q.rotation.set(0,0,0);q.scale.setScalar(1);sl[s]=q;q.home=s;place();return q},
    drop(q){const s=D[q.k].s;if(sl[s]===q)delete sl[s];const i=free.indexOf(q);if(i>=0)free.splice(i,1);for(const a of[-1,1])if(arm[a]===q)delete arm[a]},
    /* w: 't' 머리 · 'b' 몸. p: 그 공의 가운데에서 본 자리 */
    stick(k,c,w,p,obj){const q=obj||make(k,c),R=w==='t'?HR:BR,n=p.clone().normalize();(w==='t'?top:bc).add(q);q.position.copy(n.clone().multiplyScalar(R-.015));q.quaternion.copy(zq(n));q.scale.setScalar(1);q.w=w;if(!free.includes(q))free.push(q);sm.smile();return q},
    twig(s,a,obj){const q=obj||make('twig');arms.add(q);q.position.set(1.0*s,1.62,.05);q.scale.setScalar(1);q.rotation.set(s<0?PI:0,0,s<0?PI-a:a);q.side=s;q.ang=a;arm[s]=q;place();return q},
    eyes:()=>free.filter(q=>q.k==='eye').length,smile(){const on=sm.old||sm.eyes()>1;if(on&&!mo.visible){mo.visible=true;if(!o.quiet)g.pop(mo)}else if(!on)mo.visible=false},
    look(){return{v:2,parts:free.slice(-26).map(q=>[q.k,q.c||0,q.w,...q.position.toArray().map(v=>+v.toFixed(3))]),arms:[-1,1].map(s=>arm[s]?+arm[s].ang.toFixed(2):null),sl:Object.fromEntries(Object.entries(sl).map(([s,q])=>[s,[q.k,q.c||0]]))}},
    hop:async(n=1,h=.5)=>{for(let i=0;i<n;i++){snd.up();await g.tw(b.position,{y:h},.2,'out');await g.tw(b.position,{y:0},.2,'in')}g.squash(b,.08)},
    wave:async()=>{const l=Object.values(arm);if(!l.length)return;for(let i=0;i<2;i++){for(const d of[.42,0])await Promise.all(l.map(a=>g.tw(a.rotation,{z:(a.side<0?PI-a.ang:a.ang)+d*a.side},.18)))}}};
  mo.visible=false;const L=o.look;
  if(L&&L.v===2){for(const[k,c,w,x,y,z]of L.parts)if(D[k]&&D[k].s==='free'&&[x,y,z].every(Number.isFinite))sm.stick(k,c||null,w==='t'?'t':'b',new V3(x,y,z));L.arms.forEach((a,i)=>{if(Number.isFinite(a))sm.twig(i?1:-1,clamp(a,-.6,1.3))});for(const s in L.sl){const q=L.sl[s];if(Array.isArray(q)&&D[q[0]]&&sk[D[q[0]].s])sm.wear(q[0],q[1]||null)}}
  else if(L){for(const[x,y]of EYE)sm.stick('eye',null,'t',onHead(x,y));sm.stick('carrot',null,'t',new V3(0,.02,1));sm.wear(['beanie','tophat','pot','flowerhat'][L.h]||'beanie',HC[L.hc]||HC[0]);if(L.sc)sm.wear('scarf',L.sc);if(L.a)for(const s of[-1,1])sm.twig(s,.5);for(let i=0;i<Math.min(3,L.bt|0);i++)sm.stick('button','#5B8FE0','b',onBody(0,.5-i*.36))}
  const ph=Math.random()*6;g.upd.add((dt,t)=>{b.rotation.z=Math.sin(t*1.6+ph)*.02});
  root.scale.setScalar(o.s||1);if(o.ry)root.rotation.y=o.ry;root.userData.mid=[0,2,.8];
  if(!o.still)g.react(root,()=>{snd.up();sm.hop(1,.3)});
  return sm}

/* ---------- 눈덩이 굴리기: 손을 따라 데굴데굴, 지나간 자리에 길이 남음 ---------- */
async function roll(g,R,x0,z0,o){const w=S.group([x0,R*.3,z0],g.scene),bl=S.group([0,0,0],w),sn=snowM();S.ball(R,sn,[0,0,0],{to:bl});BUMP.forEach(([x,y,z])=>S.ball(.16*R/BR,sn,[x*R/BR,y*R/BR,z*R/BR],{to:bl,cast:false}));for(let i=0;i<9;i++){const a=i*2.4,h=(i/8-.5)*1.7;S.ball(.1*R,clay('#E3EDF8',{rough:.9}),[Math.cos(a)*Math.sqrt(1-h*h/1.2)*R*.97,h*R*.97,Math.sin(a)*Math.sqrt(1-h*h/1.2)*R*.97],{to:bl,cast:false,s:[1.5,1.5,.6]})}
  const tr=[],tm=clay('#C6D9EE',{rough:1});let k=.3,tx=x0,lx=x0,sn2=0;w.scale.setScalar(k);w.userData.mid=[0,0,R*.9];await g.pop(w,k);
  const mv=g.every(dt=>{const s=w.scale.x,d=(tx-w.position.x)*Math.min(1,dt*7);w.scale.setScalar(lerp(s,k,Math.min(1,dt*6)));w.position.x+=d;w.position.y=R*w.scale.x*.97;bl.rotation.z-=d/Math.max(.2,R*w.scale.x);if(Math.abs(w.position.x-lx)>.3){lx=w.position.x;const q=S.ball(1,tm,[lx,.015,z0+.1],{to:g.scene,cast:false,s:[.3,.02,.62*R*w.scale.x]});tr.push(q);if(tr.length>46)g.scene.remove(tr.shift());g.puff('foam',[lx,.15,z0+R*w.scale.x*.7],{n:1,size:.09});if(g.t-sn2>.16){sn2=g.t;snd.noise(.09,900+Math.random()*500,1,.05)}}});
  await g.rub(w,3,{time:o.time||3,radius:3.4,still:true,line:o.line,on:(q,p,m)=>{k=.3+.7*clamp(p,0,1);tx=clamp(m>.004?q.x:x0+Math.sin(p*9)*1.9,x0-2.6,x0+2.6)}});
  k=1;tx=o.end==null?x0:o.end;await g.wait(.55);mv();w.scale.setScalar(1);w.position.set(tx,R*.97,z0);const z=Math.round(bl.rotation.z/(PI*2))*PI*2;await g.tw(bl.rotation,{z},.3);snd.thud();g.squash(w,.1);g.wait(5).then(()=>tr.forEach(q=>g.tw(q.scale,{x:.01,z:.01},1.2).then(()=>g.scene.remove(q))));return w}

/* ---------- 직접 꽂고 붙이는 자리 ----------
   list: 쟁반에 놓을 것. once 면 하나씩 다 붙이면 끝, 아니면 계속 새로 나오고 종을 땡 하면 끝 */
const HIT={tray:92,put:46};
function board(g,sm,o){return new Promise(res=>{
  const n=()=>items.length,W=Math.max(5.6,o.keys.length*1.1+.5),tray=S.group([0,-.12,4.4],g.scene);S.box(W,.22,1.5,clay('#fff',{map:C.planks('#E3B889','#D7A877'),rough:.6}),[0,.3,0],{to:tray,round:.1});for(const s of[-1,1])S.box(.24,.34,1.3,clay('#C98A62'),[s*(W/2-.5),.14,0],{to:tray,round:.06});S.box(W-.3,.05,1.25,clay('#FFFFFF',{rough:.9}),[0,.42,0],{to:tray,round:.02,cast:false});g.pop(tray);
  let items=[],bell=null,bag=null,set=o.set,cnt=0,last=null,held=null,over=false,said=0,mx=0;const SZ={hat:.68,neck:.68,face:.95,skirt:.36,hold:.6,free:1.9,arm:.85},OFF={hat:.1,neck:.62,face:.3,skirt:.55,hold:.35,free:.42,arm:.2};
  const slotX=i=>(i-(o.keys.length-1)/2)*1.1;
  const put=(k,i,d=0)=>{const w=S.group([slotX(i),.38,4.4],g.scene),q=make(k,colour(k)),s=k==='carrot'?1.35:k==='muff'?.62:SZ[D[k].s],oy=OFF[D[k].s]+(k==='muff'?.62:0);q.scale.setScalar(s);q.position.y=oy;w.oy=oy;if(k==='carrot')q.rotation.set(-.35,-1.5,0);else if(D[k].s==='arm'){q.rotation.z=1;q.position.set(-.3,.05,0);w.oy=.05}else if(D[k].s==='free')q.rotation.x=-.3;w.add(q);w.q=q;w.k=k;w.i=i;w.s0=s;w.userData.mid=[0,.5,.25];w.ph=i;g.pop(w,1,.35+d);return w};
  const fill=()=>{items=o.keys.map((k,i)=>put(k,i,i*.04))};fill();
  /* 손끝이 닿은 눈사람의 자리 */
  const RY=new TH.Raycaster(),v2=new TH.Vector2(),sp=new TH.Sphere(),hp=new V3();
  const aim=(p,dy=0)=>{const r=T.canvas.getBoundingClientRect();v2.set((p.x-r.left)/r.width*2-1,1-(p.y+dy-r.top)/r.height*2);RY.setFromCamera(v2,g.cam);const ry=RY.ray,out=[];for(const[w,c,R]of[['t',sm.top,HR],['b',sm.bc,BR]]){const m=c.getWorldPosition(new V3()),s=c.getWorldScale(new V3()).x;sp.set(m,R*s);const h=ry.intersectSphere(sp,hp)?hp.clone():null,near=ry.distanceToPoint(m)-R*s;out.push({w,c,m,h,near,d:h?h.distanceTo(ry.origin):1e3+near})}out.sort((a,b)=>a.d-b.d);const b=out[0];if(!b.h){if(b.near>.75)return null;const q=ry.closestPointToPoint(b.m,new V3()).sub(b.m);q.z=Math.max(q.z,.12);b.h=b.m.clone().add(q.setLength(sp.radius))}
    const loc=b.c.worldToLocal(b.h.clone());if(loc.z<.05)loc.z=.05;return{w:b.w,p:loc,at:b.h}};
  const flat=(p,z)=>{const r=T.canvas.getBoundingClientRect();v2.set((p.x-r.left)/r.width*2-1,1-(p.y-r.top)/r.height*2);RY.setFromCamera(v2,g.cam);const t=(z-RY.ray.origin.z)/RY.ray.direction.z;return RY.ray.at(t,new V3())};
  const freeEye=()=>EYE.map(([x,y])=>onHead(x,y)).filter(e=>!sm.free.some(q=>q.k==='eye'&&q.w==='t'&&q.position.distanceTo(e)<.2)),NP=()=>onHead(0,.02);
  const DEF=()=>{const i=sm.free.filter(q=>q.w==='b').length;return onBody([0,0,0,-.5,.5,-.38,.42,-.7,.68][i%9]+(i>8?rnd(-.2,.2):0),[.5,.14,-.22,.2,.24,-.35,-.32,-.1,-.05][i%9])};
  /* 어디에 붙을까: 살짝 자석. 눈과 코는 얼굴 제자리 가까이면 제자리로 */
  const goal=(k,p)=>{const s=D[k].s;
    if(s==='free'){let a=p&&aim(p,-26);if(!p)a=k==='eye'?{w:'t',p:freeEye()[0]||onHead(rnd(-.5,.5),.4)}:k==='carrot'?{w:'t',p:NP()}:{w:'b',p:DEF()};if(!a)return null;if(p){if(k==='eye'){const e=freeEye().sort((x,y)=>x.distanceTo(a.p)-y.distanceTo(a.p))[0];if(e&&(a.w==='b'&&o.once||a.w==='t'&&e.distanceTo(a.p)<.42))a={w:'t',p:e}}else if(k==='carrot'&&(a.w==='b'||NP().distanceTo(a.p)<.4))a={w:'t',p:NP()}}return a}
    if(s==='arm'){let sd,an=.45;if(!p)sd=sm.arm[-1]?1:-1;else{const w=sm.b.worldToLocal(flat(p,sm.o.position.z)),near=Math.hypot(w.x,w.y-1.8);if(near>3||w.y<-.2)return null;sd=w.x<0?-1:1;if(sm.arm[sd]&&!sm.arm[-sd])sd=-sd;const u=Math.atan2(w.y-1.62,Math.max(.25,Math.abs(w.x)-1));an=clamp(u,-.45,1.15)}return{sd,an}}
    const c=g.screen(sm.sk[s]);if(!p)return{s};const r=T.canvas.getBoundingClientRect(),x=p.x-r.left,y=p.y-r.top;return aim(p,0)||Math.hypot(c[0]-x,c[1]-y)<230?{s}:null};
  const seat=(q,k,t)=>{if(t.p)return sm.stick(k,q.c,t.w,t.p,q);if(t.sd)return sm.twig(t.sd,t.an,q);return sm.wear(k,q.c,q)};
  const sing=()=>{M.tone([523,587,659,784,880,1047][mx++%6],.25,'triangle',.1)};
  const after=(k,t,q)=>{cnt++;last=q;const w=q.getWorldPosition(new V3());snd.fx('pop1',{v:.5});snd.plop();sing();g.puff('foam',w,{n:6,size:.1,spread:.3});g.puff('star',w,{n:3,size:.13,spread:.4});
    if(k==='eye'&&sm.eyes()===2)g.say('반짝! 눈을 떴다!','Look, it can see!');else if(k==='carrot')g.say('쏙! 당근 코!','Pop! A carrot nose!');else if(k==='twig')g.say('쏙! 나뭇가지 팔!','Pop! A twig arm!');else g.say(D[k].n[0]+'!',D[k].n[1]+'!');
    sm.b.rotation.x=0;g.tw(sm.b.rotation,{x:.07},.09).then(()=>g.tw(sm.b.rotation,{x:0},.4,'back'));if(D[k].s==='hat')sm.hop(1,.22);if(k==='twig'&&sm.arm[1]&&sm.arm[-1])sm.wave();o.on&&o.on(k)};
  /* 바깥에서 쏙 밀어 넣기 */
  const push=async(q,k,t)=>{seat(q,k,t);const e=q.position.clone(),s=q.scale.x;const from=t.p?e.clone().add(e.clone().normalize().multiplyScalar(.55)):t.sd?e.clone().add(new V3(Math.cos(t.an)*.7*t.sd,Math.sin(t.an)*.7,0)):e.clone().add(new V3(0,D[k].s==='hat'?.6:.05,D[k].s==='hat'?0:.35));q.position.copy(from);await g.tw(q.position,{x:e.x,y:e.y,z:e.z},.17,'in');q.scale.setScalar(s);after(k,t,q)};
  const done=()=>{if(over)return;over=true;ck();g.step=null;g.hand.stop();gone(g,[tray,...items,bell,bag]);res(cnt)};
  const ready=()=>{if(o.once)return;if(!bag){bag=S.group([-3.4,.05,1.4],g.scene);S.lathe('snbag',[[0,0],[.5,.02],[.62,.3],[.6,.62],[.52,.62],[.5,.3],[0,.12]],clay('#D9A06B',{rough:.85}),[0,0,0],{to:bag});S.arc(.52,.05,PI,clay('#B97F4E'),[0,.6,0],{to:bag});['star','heart','flower'].forEach((k,i)=>{const q=make(k);q.scale.setScalar(1.5);q.position.set((i-1)*.3,.72,.1);bag.add(q)});bag.userData.mid=[0,.55,.3];g.pop(bag)}
    if(!bell&&cnt>=(o.min||1)){bell=S.group([3.7,.05,1.3],g.scene);S.lathe('mbell',[[0,0],[.22,-.02],[.34,-.2],[.4,-.7],[.6,-1.08],[.54,-1.08],[.34,-.7],[0,-.12]],C.fab('g#F7C948'),[0,1.6,0],{to:bell});S.ball(.17,clay('#E5605A'),[0,.52,0],{to:bell});bell.userData.mid=[0,1,.3];g.pop(bell);snd.fx('jingle',{v:.35})}
    if(bell&&!said&&cnt>=(o.min||1)+1){said=1;M.say('다 꾸미면 종을 땡!','Ring the bell when you are done!',true)}};
  const need=()=>items.find(w=>w.visible&&w!==held);
  const ck=g.every(dt=>{ready();if(bell)bell.rotation.z=Math.sin(g.t*5)*.12;for(const w of items)if(w!==held&&w.q)w.q.position.y=w.oy+Math.sin(g.t*2.4+w.ph)*.05;if(held&&held.f){const q=held.f,k=Math.min(1,dt*18);q.position.lerp(held.to,k);q.quaternion.slerp(held.tq,k);const s=lerp(q.scale.x,held.ts,k);q.scale.setScalar(s)}});
  const ws=new V3(),wq=new TH.Quaternion();
  /* 들고 있는 동안: 눈사람 위에서는 붙을 자리에 미리 대 보임 */
  const show=p=>{const q=held.f,k=held.k,t=goal(k,p),s=D[k].s;held.t=t;held.ts=sm.o.scale.x;if(t&&t.p){const c=t.w==='t'?sm.top:sm.bc,n=t.p.clone().normalize(),R=t.w==='t'?HR:BR;held.to=c.localToWorld(n.clone().multiplyScalar(R+.12));held.tq=c.getWorldQuaternion(new TH.Quaternion()).multiply(zq(n))}
    else if(t&&t.sd){held.to=sm.b.localToWorld(new V3((1+.28*Math.cos(t.an))*t.sd,1.62+.28*Math.sin(t.an),.05));held.tq=new TH.Quaternion().setFromEuler(new TH.Euler(t.sd<0?PI:0,0,t.sd<0?PI-t.an:t.an))}
    else if(t){held.to=sm.sk[s].getWorldPosition(new V3()).add(new V3(0,s==='hat'?.28:.06,s==='hat'?0:.3));held.tq=new TH.Quaternion()}
    else{held.to=flat(p,2.4).add(new V3(0,.35,0));held.tq=new TH.Quaternion();held.ts=1.15}};
  const lift=(q,w,p)=>{q.updateWorldMatrix(true,false);const m=q.matrixWorld.clone();q.parent.remove(q);g.scene.add(q);m.decompose(q.position,q.quaternion,q.scale);for(const x of g.tweens)if(x.o===q.position||x.o===q.scale||x.o===q.rotation)g.tweens.delete(x);held={f:q,k:q.k,w,p0:[p.x,p.y],to:q.position.clone(),tq:q.quaternion.clone(),ts:1};snd.up();if(w)g.say(D[q.k].n[0]+'!',D[q.k].n[1]+'!')};
  const st={t0:g.t,type:'tap',get drag(){return !bell},pts:()=>[...items.filter(w=>w.visible),sm.o,...(bell?[bell]:[]),...(bag?[bag]:[])],hintAt:()=>bell||need(),goalAt:()=>{const w=need();if(!w||bell)return null;const s=D[w.k].s;return s==='free'?(w.k==='eye'||w.k==='carrot'?sm.top:sm.bc):s==='arm'?sm.bc:sm.sk[s]},
    down:p=>{if(held)return true;
      if(bell&&T.under([bell],p.x,p.y,80)){snd.fx('ovenbell',{v:.5});g.squash(bell,.2);done();return true}
      /* 작은 화면에서는 바구니와 쟁반이 가까움: 쟁반 물건을 바로 눌렀으면 물건이 먼저 */const hit=T.under(items.filter(w=>w.visible&&w.q),p.x,p.y,HIT.tray);if(bag&&!(hit&&!hit.near)&&T.under([bag],p.x,p.y,70)){set=ORDER[(ORDER.indexOf(set)+1)%4];g.squash(bag,.2);snd.whoosh();gone(g,items);o.keys=SETS[set].slice();fill();g.say('다른 꾸미기!','More things!');return true}
      const h=T.under(items.filter(w=>w.visible&&w.q),p.x,p.y,HIT.tray),c=T.canvas.getBoundingClientRect();
      const put1=sm.free.concat(Object.values(sm.sl),Object.values(sm.arm)).filter(Boolean),f=h&&!h.near?null:T.under(put1,p.x,p.y,HIT.put);
      if(f&&(!h||h.near)){const q=f.o;sm.drop(q);sm.smile();lift(q,null,p);show(p);return true}
      if(!h)return false;const w=h.o,q=w.q;w.q=null;lift(q,w,p);return true},
    move:p=>{if(!held)return;if(!held.mv&&Math.hypot(p.x-held.p0[0],p.y-held.p0[1])<16)return;held.mv=1;show(p)},
    up:p=>{if(!held)return;const h=held,q=h.f,w=h.w;held=null;let t=h.mv?h.t:goal(h.k,null);
      if(!t){if(w){/* 쟁반으로 돌아감 */w.add(q);w.q=q;q.position.set(0,1,0);q.rotation.set(0,0,0);q.scale.setScalar(w.s0);g.tw(q.position,{y:w.oy},.35,'back');snd.plop();g.miss=(g.miss||0)+1}else{/* 떼어 냄 */snd.fx('pop1',{v:.4});g.puff('foam',q.position.clone(),{n:4,size:.1,spread:.3});g.scene.remove(q)}return}
      if(t.s&&sm.sl[t.s]&&sm.sl[t.s]!==q){const e=sm.sl[t.s];g.puff('foam',e.getWorldPosition(new V3()),{n:4,size:.1,spread:.4})}
      push(q,h.k,t);st.t0=g.t;
      if(w){if(o.once){w.visible=false;g.scene.remove(w);if(!items.some(x=>x.visible&&x.parent))g.wait(.9).then(done)}else{const i=items.indexOf(w);g.scene.remove(w);if(i>=0)items[i]=put(h.k,w.i,.15)}}
      g.hand.stop();if(!over)hand(2600)}};
  const hand=a=>g.hand.start({type:'tap',at:()=>{const h=bell||need();return h?g.screen(T.center(h)):[-200,-200]},ko:o.line[0],en:o.line[1],after:a});
  g.step=st;hand(2600);M.say(o.line[0],o.line[1],g.talking())})}

/* 선물 실은 썰매 */
function sled(g,p){const o=S.group(p,g.scene),r=clay('#EE7C77',{rough:.4}),y=clay('#F6CB5C',{rough:.3});o.rotation.y=.5;for(const z of[-.6,.6]){S.tube([[-1.5,.12,z],[1.1,.12,z],[1.6,.3,z],[1.7,.75,z],[1.4,.95,z]],.07,y,{to:o});for(const x of[-.9,.6])S.cyl(.06,.06,.5,y,[x,.36,z],{to:o})}S.box(2.8,.2,1.5,r,[-.2,.68,0],{to:o,round:.09});S.box(.2,.9,1.5,r,[-1.5,1.1,0],{to:o,round:.09});
  [['#74BCEB','#FFFDF7',-.75,.62,.95],['#FBD35E','#EE7C77',.25,.5,.78],['#8CCB8A','#FFFDF7',-.3,1.35,.6]].forEach(([a,b,x,h,k])=>{const q=S.group([x,h>1?1.68:.78,h>1?0:.05],o);S.box(k,k*.85,k,clay(a),[0,k*.43,0],{to:q,round:.07});S.box(k*.18,k*.87,k*1.02,clay(b),[0,k*.43,0],{to:q,round:.02});const w=M.P3.bow(b);w.scale.setScalar(k*.75);w.position.y=k*.95;q.add(w)});g.react(o,()=>{snd.plop();g.squash(o)});return o}
T.game('snow3d',{name:'눈사람 만들기',en:'Build a snowman',max:5,look:{sky:['#A9D3F0','#E3F1FA','#FFFFFF'],shadow:12},
  build(g){M.BG.base(g)},
  async play(g,lv){
    const B=M.BG,old=load();let toto,fr=[],cl=null;
    const field=()=>{B.back(g,'ice',{z:-16,k:.8});C.ground(g,'#DCEAF8');if(B.lush)B.lush(g,{kind:'snow',back:[-5,-7.4],front:[7.6,8.4],x0:-13,x1:13,seed:9});sled(g,[-8.6,0,.6]);B.drift(g,'snow',{n:30});
      for(const[x,z,k]of[[-7.6,-4,1.3],[-5.6,-6.4,1],[7.7,-4.4,1.4],[6,-6.6,1.05]]){const p=C.pine(k);p.position.set(x,0,z);g.scene.add(p);S.cone(.5*k,.5*k,snowM(),[0,2.3*k,0],{to:p,cast:false});S.cone(.72*k,.32*k,snowM(),[0,1.7*k,0],{to:p,cast:false})}};
    await B.scene(g,()=>{field();
      fr=old.slice(-2).map((l,i)=>snowman(g,{look:l,s:.55,at:[i?5.6:-6.6,0,-2.4],ry:i?-.35:.35,quiet:1}));
      toto=C.animal(g,'bunny',{at:[-5.3,0,-.6],s:.95,ry:.5});
      if(lv>=5){cl=S.group([-3.9,6.2,-.5],g.scene);cl.add(C.cloud(1.3));C.face(cl,-.1,1,1.4);cl.userData.mid=[0,0,.6];cl.visible=false}},{eye:[0,4.8,15],look:[0,2.4,0]});
    toto.hop(1,.4);await g.tell('하얀 눈이 펑펑! 눈사람을 만들자!','So much snow! Let us build a snowman!',.9);
    /* 1. 몸과 머리: 직접 굴려서 쌓기 */
    const bb=await roll(g,BR*BIG,0,.6,{time:3,line:['눈덩이를 데굴데굴 굴려 보자!','Roll the snowball!'],end:0});toto.look=bb;g.say('우와, 커다란 눈덩이!','Wow, a big snowball!');g.tw(bb.position,{z:0},.4);await g.wait(.8);
    const hb=await roll(g,HR*BIG,3.1,2.4,{time:2.4,line:['작은 눈덩이도 굴려 보자!','Roll a little one too!'],end:3.3});
    await g.drag(hb,bb,{near:320,line:['큰 눈덩이 위에 올려 주자!','Put it on the big one!']});await g.fly(hb,[0,2.75*BIG,0],.45,.8);
    const sm=snowman(g,{still:true,s:BIG});g.scene.remove(hb);g.scene.remove(bb);toto.look=sm.top;snd.thud();g.squash(sm.b,.12);g.puff('foam',sm.top,{n:10,size:.12,spread:.7});
    g.view([0,5.2,15.2],[0,2.35,.6],1);await g.tell('이제 직접 꾸며 보자!','Now you dress it up!',.7);
    /* 2. 꽂기: 눈 · 코 · 팔(2단계부터 단추도) */
    await board(g,sm,{once:1,keys:lv===2?['eye','eye','carrot','twig','twig','button','button']:['eye','eye','carrot','twig','twig'],line:['끌어다 쏙! 꽂아 보자!','Drag it and pop it in!']});
    toto.clap(3);await g.tell('안녕? 나는 눈사람이야!','Hello! I am a snowman!',.9);
    /* 3. 목도리 색 찾기 */
    if(lv===3){const ix=shuf([0,1,2,3,4,6]).slice(0,3),r=Math.random()*3|0,ps=ix.map((k,j)=>{const w=S.group([(j-1)*2.9,.9,4],g.scene),q=make('scarf',C.RAIN[k][0]);q.position.y=.4;w.add(q);w.q=q;w.userData.mid=[0,.2,.4];g.pop(w);return w});
      await K.ask(g,ps,r,[C.RAIN[ix[r]][1]+' 목도리는 어디 있지?','Where is the '+C.RAIN[ix[r]][2].toLowerCase()+' scarf?'],{near:190});const h=ps[r];gone(g,ps.filter(p=>p!==h));
      await g.fly(h,sm.sk.neck.getWorldPosition(new V3()).add(new V3(0,.1,.2)),.5,1);g.scene.remove(h);sm.wear('scarf',C.RAIN[ix[r]][0]);snd.sparkle();g.squash(sm.top,.08);g.say(C.RAIN[ix[r]][1]+' 목도리! 따뜻해!',(C.RAIN[ix[r]][2]==='Orange'?'An ':'A ')+C.RAIN[ix[r]][2].toLowerCase()+' scarf! So warm!');await g.wait(.8)}
    /* 4. 마음껏 꾸미기 */
    const set=['winter','party','winter','princess','animal'][lv-1];
    await board(g,sm,{keys:SETS[set].slice(),set,min:2,line:[['마음대로 꾸며 주자!','잔치에 가는 눈사람! 꾸며 주자!','마음대로 꾸며 주자!','반짝반짝 공주님으로 꾸며 주자!','동물 친구로 꾸며 주자!'][lv-1],['Dress it up any way you like!','A party snowman! Dress it up!','Dress it up any way you like!','Make it a sparkly princess!','Make it an animal friend!'][lv-1]]});
    save([...old,sm.look()]);
    /* 5. 구름을 꾹: 눈이 더 펑펑 */
    if(cl){g.pop(cl);await g.wait(.4);
      await g.hold(cl,1,{near:400,line:['구름을 꾹! 눈을 더 내리자!','Press the cloud! More snow!'],on:()=>{snd.wind()}});
      g.squash(cl,.2);B.drift(g,'snow',{n:36});g.say('펑펑! 눈이 더 와요!','More snow!');await g.wait(.8)}
    /* 끝: 살아난 눈사람 */
    g.view([0,4.8,14.8],[0,2.8,0],1);snd.sparkle();g.joy(sm.top);sm.hop(2,.5);sm.wave();toto.clap(4);
    await g.tell('짜잔! 네가 만든 눈사람이야!','Ta-da! You made this snowman!',1.4);
    await g.tap(sm.o,{near:360,line:['눈사람을 콕! 꼭 안아 주자!','Tap the snowman! Give it a hug!']});
    g.joy(sm.top);sm.wave();toto.hop(2,.5);fr.forEach(f=>{f.hop(2,.4);f.wave()});
    await g.tell('고마워! 또 같이 놀자!','Thank you! Let us play again!',2)}
});
M.S15={snowman,NOSE,HAT,D,SETS,board};
})();
