/* 말랑 놀이터 3D 놀이 — 미로 찾기(laby3d). 진짜 미로를 손가락으로 따라가면 주인공이 쫓아옵니다.   (window.ML.LABY)
   여덟 단계: 1 당근 정원 4×3 · 2 과자 나라 5×3 · 3 눈나라 5×4 · 4 농장 6×4 · 5 바닷속 6×4 · 6 밤 숲 7×5 · 7 성 정원 7×5 · 8 구름 나라 8×5
   미로는 할 때마다 새로 그려집니다. 2단계부터는 길에서 친구나 열쇠를 먼저 찾아야 문이 열립니다. 깨면 다음 미로가 이어집니다(flow).
   손놀림: 끌기(손가락을 따라감) · 콕(가까운 곳은 그리로, 먼 곳은 그쪽으로 갈림길까지). 막힌 길로 가도 괜찮고, 한참 헤매면 손이 갈 길을 살짝 보여 줍니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT,W=M&&M.WILD,F=M&&M.FARM;if(!T||!C||!K||!W||!F||!M.S7)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,PI=Math.PI,G0=()=>new TH.Group(),rnd=(a,b)=>a+Math.random()*(b-a),U=2;
const shuf=a=>a.slice().sort(()=>Math.random()-.5),pick=a=>a[Math.random()*a.length|0],DIR=[[0,-1],[1,0],[0,1],[-1,0]];

/* ---------- 미로 그리기 ---------- */
function carve(w,h){const open=new Set(),k=(a,b)=>a<b?a+'-'+b:b+'-'+a,seen=new Set([0]),st=[(Math.random()*w*h)|0];seen.clear();seen.add(st[0]);
  while(st.length){const c=st[st.length-1],x=c%w,y=c/w|0,n=shuf(DIR).map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<w&&b<h&&!seen.has(b*w+a));if(!n.length){st.pop();continue}const q=n[0][1]*w+n[0][0];open.add(k(c,q));seen.add(q);st.push(q)}
  const nb=c=>{const x=c%w,y=c/w|0;return DIR.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<w&&b<h).map(([a,b])=>b*w+a).filter(q=>open.has(k(c,q)))};
  const path=(a,b)=>{const from={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b)break;for(const n of nb(c))if(!(n in from)){from[n]=c;q.push(n)}}const r=[];for(let c=b;c!==a&&c!=null;c=from[c])r.unshift(c);return r};
  return{w,h,nb,path,isOpen:(a,b)=>open.has(k(a,b))}}
/* 시작은 앞쪽 왼편, 도착은 먼 쪽. 주울 것은 막다른 길 먼저 */
function plan(w,h,n){let best=null;for(let i=0;i<60;i++){const m=carve(w,h),s=(h-1)*w,cand=[w-1,w*2-1,w-2].filter(c=>c!==s),g=cand.sort((a,b)=>m.path(s,b).length-m.path(s,a).length)[0],way=m.path(s,g),L=way.length,ends=shuf([...Array(w*h).keys()].filter(c=>c!==s&&c!==g&&m.nb(c).length===1)),mid=shuf([...Array(w*h).keys()].filter(c=>c!==s&&c!==g&&m.nb(c).length>1&&m.path(s,c).length>1)),it=[];
    for(const c of[...ends,...mid])if(it.length<n&&it.every(q=>m.path(q,c).length>1)&&m.path(s,c).length>1)it.push(c);if(it.length<n)continue;
    const want=w+h+(w*h)*.12,score=-Math.abs(L-want)-(m.nb(g).length>1?1.5:0);if(!best||score>best.score)best={m,s,g,it,score}}return best}

/* ---------- 담(길과 길 사이). 이어진 담은 하나로 ---------- */
const flower=(o,c,x,y,z,s=1)=>{const f=C.flower(c,.55*s);f.position.set(x,y,z);o.add(f)};
const WALL={
  hedge(o,l,p){S.box(l+.5,.85,.52,clay(p.c||'#7FC27A',{rough:.95}),[0,.42,0],{to:o,round:.24});for(let i=0,n=Math.round(l*1.4);i<=n;i++){const x=-l/2+i*l/n;S.ball(rnd(.24,.32),clay(p.c2||'#93D08A',{rough:.95}),[x,.82,rnd(-.08,.08)],{to:o});if(i%3===1)S.ball(.09,clay(pick(p.dot||['#F78DB8','#FFFFFF','#FBD35E'])),[x,1.08,.12],{to:o,cast:false})}},
  candy(o,l){const c=['#FFFDF7','#F58CA6'],n=Math.round(l*2.2);S.caps(.25,l,clay('#FFFDF7',{rough:.25}),[0,.42,0],{to:o,r:[0,0,PI/2]});for(let i=0;i<=n;i++)if(i%2)S.cyl(.262,.262,l/n*.8,clay(c[1],{rough:.25}),[-l/2+i*l/n,.42,0],{to:o,r:[0,0,PI/2],cast:false});for(const s of[-1,1]){S.ball(.36,clay(pick(['#FBD35E','#8DD3C0','#B79AE6','#8CC8F0']),{rough:.15,env:1.3}),[s*(l/2+.06),.42,0],{to:o})}},
  ice(o,l){const n=Math.max(2,Math.round(l*1.05));for(let i=0;i<n;i++){const x=-l/2+(i+.5)*l/n;S.box(l/n*.96,.68,.6,clay(i%2?'#BFE3F7':'#D3EEFB',{rough:.2,env:1.1}),[x,.34,0],{to:o,round:.12});S.ball(1,clay('#FFFFFF',{rough:.95}),[x,.7,0],{to:o,s:[l/n*.58,.2,.4]})}S.ball(.36,clay('#FFFFFF',{rough:.95}),[-l/2,.45,0],{to:o});S.ball(.36,clay('#FFFFFF',{rough:.95}),[l/2,.45,0],{to:o})},
  fence(o,l){const n=Math.max(2,Math.round(l*1.7)),m=clay('#FFFDF7',{rough:.6});for(let i=0;i<=n;i++){const x=-l/2+i*l/n;S.box(.24,.88,.16,m,[x,.44,0],{to:o,round:.06});S.cone(.15,.2,m,[x,.96,0],{to:o})}for(const y of[.32,.66])S.box(l+.2,.14,.12,clay('#F0E2C8'),[0,y,0],{to:o,round:.04})},
  coral(o,l){const n=Math.max(2,Math.round(l*1.6)),c=['#F58CA6','#F7A66B','#B79AE6','#FF9FB6'];S.box(l+.4,.42,.55,clay('#E3C7A6',{rough:1}),[0,.2,0],{to:o,round:.2});for(let i=0;i<=n;i++){const x=-l/2+i*l/n,m=clay(c[(i+(l*3|0))%4],{rough:.7});S.caps(.13,.4,m,[x,.62,0],{to:o});S.caps(.09,.26,m,[x-.17,.74,.03],{to:o,r:[0,0,.7]});S.caps(.09,.26,m,[x+.17,.7,-.03],{to:o,r:[0,0,-.7]});S.ball(.12,m,[x,.95,0],{to:o})}},
  night(o,l){S.box(l+.5,.8,.52,clay('#4F8F86',{rough:.95}),[0,.4,0],{to:o,round:.24});for(let i=0,n=Math.round(l*1.3);i<=n;i++){const x=-l/2+i*l/n;if(i%2)S.ball(rnd(.24,.32),clay('#61A596',{rough:.95}),[x,.8,0],{to:o});else{S.cyl(.08,.1,.3,clay('#FFF6E0'),[x,.92,.05],{to:o});S.ball(1,clay(pick(['#FFD76E','#F9A8C6','#9FE0F2']),{glow:'#FFD98A',glowI:.55}),[x,1.08,.05],{to:o,s:[.24,.17,.24]})}}},
  rose(o,l){S.box(l+.5,.72,.5,clay('#8CC98A',{rough:.95}),[0,.36,0],{to:o,round:.2});S.box(l+.56,.18,.58,clay('#F3E6F7',{rough:.5}),[0,.09,0],{to:o,round:.07});for(let i=0,n=Math.round(l*1.7);i<=n;i++){const x=-l/2+i*l/n;S.ball(.23,clay('#9DD79A',{rough:.95}),[x,.7,0],{to:o});S.ball(.15,clay(['#F58CB4','#FFFFFF','#EE6F7A'][i%3],{rough:.6}),[x,.9,.06],{to:o})}for(const s of[-1,1])S.ball(.27,clay('#F7D77A',{rough:.25,env:1.2}),[s*l/2,.86,0],{to:o})},
  cloud(o,l){const n=Math.max(2,Math.round(l*1.5)),m=clay('#FFFFFF',{rough:.95,glow:'#D9E4FA',glowI:.35});for(let i=0;i<=n;i++)S.ball(i%2?.44:.36,m,[-l/2+i*l/n,.42+(i%2)*.1,rnd(-.05,.05)],{to:o});for(let i=0;i<n;i+=2)S.cookie('star',s=>SHAPE.star(s),.25,clay(pick(['#FFE08A','#F9B9D3','#BFE0FA']),{glow:'#FFE9A8',glowI:.3}),[-l/2+(i+.5)*l/n,.98,.12],{to:o,s:[.17,.17,.12],r:[-.7,0,rnd(-.4,.4)],cast:false})}};

/* ---------- 주인공 · 도착 · 주울 것 ---------- */
const kid=(kind,s=.52)=>g=>{const a=C.animal(g,kind,{s,quiet:true}),h=G0();h.add(a.root);h.a=a;return h},wild=(kind,s=.52)=>g=>{const a=W.beast(g,kind,{s,quiet:true}),h=G0();h.add(a.root);h.a=a;return h};
const wrap=(f,s=1)=>g=>{const o=f(g),h=G0();o.scale.multiplyScalar(s);h.add(o);h.in=o;return h};
const star=(c='#FFD75E')=>{const o=G0();S.cookie('star',s=>SHAPE.star(s),.25,clay(c,{rough:.25,env:1.2,glow:c,glowI:.3}),[0,.5,0],{to:o,s:.5});C.face(o,.5,.16,.55);return o};
const key=()=>{const o=G0(),m=clay('#F7C948',{rough:.18,env:1.5});S.ring(.26,.09,m,[0,.95,0],{to:o});S.caps(.075,.62,m,[0,.4,0],{to:o});for(const y of[.12,.3])S.box(.24,.11,.12,m,[.15,y,0],{to:o,round:.03});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F58CB4',{rough:.3}),[0,.95,0],{to:o,s:[.17,.17,.2]});return o};
const berry=()=>{const o=G0(),q=K.norm(C.THING.strawberry(),1);q.position.y=.5;o.add(q);return o};
const gem=c=>()=>{const o=G0(),m=clay(c,{rough:.06,env:2});const q=S.group([0,.55,0],o);q.rotation.x=.95;S.cone(.46,.55,m,[0,-.28,0],{to:q,r:[PI,0,0]});S.cyl(.3,.46,.2,m,[0,.1,0],{to:q});S.cyl(.24,.3,.04,clay('#FFFFFF',{rough:.05,env:2,alpha:.5}),[0,.2,0],{to:q,cast:false});return o};
const goalOf={
  carrots(){const o=G0();S.ball(1,clay('#A9764D',{rough:1}),[0,.02,0],{to:o,s:[.86,.2,.7]});for(const[x,z]of[[-.38,.1],[.05,-.2],[.4,.12],[0,.3]]){const c=M.S7.food('carrot');c.scale.setScalar(.85);c.position.set(x,.38,z);o.add(c)}return o},
  cake(){const o=G0();S.cyl(.92,.92,.12,clay('#FFFDF7',{rough:.3}),[0,.06,0],{to:o});S.cyl(.74,.74,.55,clay('#F9C6D3'),[0,.38,0],{to:o});for(let i=0;i<9;i++)S.ball(.15,clay('#FFFDF7'),[Math.cos(i*.7)*.68,.66,Math.sin(i*.7)*.68],{to:o});S.cyl(.46,.46,.42,clay('#FFF3D6'),[0,.86,0],{to:o});for(let i=0;i<6;i++)S.ball(.11,clay('#F58CA6'),[Math.cos(i*1.05)*.42,1.08,Math.sin(i*1.05)*.42],{to:o});S.caps(.05,.26,clay('#8CC8F0'),[0,1.25,0],{to:o});S.ball(1,clay('#FFC94F',{glow:'#FFB83A',glowI:.8}),[0,1.5,0],{to:o,s:[.08,.13,.08],cast:false});return o},
  igloo(){const o=G0();S.ball(1,clay('#8FC9EE',{rough:.5}),[0,0,0],{to:o,s:[.98,.98,.9]});for(let j=0;j<3;j++)S.ring([.96,.86,.62][j],.025,clay('#D9F0FB'),[0,[.18,.46,.74][j],0],{to:o,r:[PI/2,0,0],s:[1,.92,1],cast:false});S.cyl(.42,.42,.5,clay('#A9D9F5',{rough:.6}),[0,.3,.75],{to:o,r:[PI/2,0,0]});S.cyl(.3,.3,.06,clay('#5E7FA3'),[0,.3,1.0],{to:o,r:[PI/2,0,0],cast:false});S.caps(.03,.7,clay('#C08E60'),[0,1.25,0],{to:o});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#EE6F7A'),[.24,1.45,0],{to:o,s:.24});return o},
  nest(){const o=G0();S.lathe('nest',[[0,.1],[.8,.1],[1.1,.55],[1.25,.5],[1.15,0],[0,0]],clay('#D9B25E',{rough:1}),[0,0,0],{to:o,s:.72});for(let j=0;j<14;j++)S.caps(.03,.5,clay(j%2?'#F2CE74':'#E3B95A'),[Math.cos(j*.45)*.78,.32,Math.sin(j*.45)*.78],{to:o,r:[PI/2,0,j*.45+.5],cast:false});return o},
  chest(){const o=G0(),w=clay('#B97F4E',{rough:.7}),m=clay('#F7C948',{rough:.2,env:1.5});S.box(1.5,.7,1,w,[0,.36,0],{to:o,round:.08});const l=S.group([0,.72,-.48],o);S.cyl(.5,.5,1.5,w,[0,0,.48],{to:l,r:[0,0,PI/2],s:[.72,1,1]});for(const x of[-.55,0,.55]){S.box(.16,.74,1.05,m,[x,.36,0],{to:o,round:.03});S.cyl(.515,.515,.16,m,[x,0,.48],{to:l,r:[0,0,PI/2],s:[.72,1,1]})}S.box(.3,.34,.1,m,[0,.62,.54],{to:o,round:.05});for(let i=0;i<9;i++)S.ball(.15,clay(['#F7C948','#F58CB4','#8CC8F0'][i%3],{rough:.12,env:1.6}),[-.52+(i%5)*.26,.68,-.15+(i%3)*.2],{to:o,cast:false});o.open=g=>g.tw(l.rotation,{x:-1.15},.6,'back');return o},
  house(){const o=G0();S.box(1.35,.95,1,clay('#FFF1D8'),[0,.48,0],{to:o,round:.1});S.cone(1.18,.75,clay('#EE7C77'),[0,1.32,0],{to:o,r:[0,PI/4,0]});S.box(.4,.6,.08,clay('#C08E60'),[0,.32,.5],{to:o,round:.08});for(const x of[-.44,.44])S.box(.26,.26,.06,clay('#FFE08A',{glow:'#FFD36B',glowI:.9}),[x,.62,.5],{to:o,round:.05,cast:false});return o},
  castle(){const o=G0(),w=clay('#FFF1F6'),p=clay('#C9A6EA'),q=clay('#F58CB4');S.box(1.1,.9,.8,w,[0,.45,0],{to:o,round:.06});for(const[x,h]of[[-.66,1.25],[.66,1.25],[0,1.7]]){S.cyl(.28,.3,h,w,[x,h/2,x?0:-.2],{to:o});S.cone(.38,.6,x?p:q,[x,h+.28,x?0:-.2],{to:o});S.ball(.07,clay('#F7C948'),[x,h+.62,x?0:-.2],{to:o})}S.box(.36,.55,.08,clay('#B98AD6'),[0,.3,.4],{to:o,round:.14});S.cookie('heart',s=>SHAPE.heart(s),.25,q,[0,.78,.42],{to:o,s:.16});return o},
  moon(){const o=G0(),m=K.norm(C.THING.moon(),1.7);m.position.y=.95;o.add(m);for(const x of[-.5,0,.5])S.ball(.4,clay('#FFFFFF',{rough:.95}),[x,.12,0],{to:o,s:[1,.6,.8]});return o}};
const deco=(g,l)=>l.forEach(([f,x,z,s])=>{const o=f();o.position.set(x,0,z);o.scale.multiplyScalar(s||1);g.scene.add(o)});
const LV=[
  {w:4,h:3,sky:['#BFE6F7','#E9F6DA'],gr:'#A5D48B',tile:['#F3E3B8','#EFDCAB'],wall:'hedge',who:kid('bunny'),goal:'carrots',say:['토토가 당근을 찾아요! 손가락으로 길을 따라가자!','Help Toto find the carrots! Follow the path!'],end:['당근 찾았다! 냠냠!','We found the carrots! Yum!'],eat:1,foot:'#F7A7B8',out:()=>C.tree(1,'#8FC485')},
  {w:5,h:3,sky:['#FCE4EC','#FFF6E4'],gr:'#F9D3DE',tile:['#FFF3DC','#FFE9CB'],wall:'candy',who:kid('bear'),goal:'cake',n:2,mk:berry,nm:['딸기','strawberries'],say:['곰돌이가 케이크로 가요! 딸기 두 개를 찾자!','To the cake! Find two strawberries!'],end:['맛있는 딸기 케이크다!','A yummy strawberry cake!'],eat:1,foot:'#F58CA6',out:()=>{const o=G0();S.caps(.12,1.8,clay('#FFFDF7'),[0,1,0],{to:o});S.cyl(.95,.95,.35,clay(pick(['#F58CA6','#8DD3C0','#B79AE6','#FBD35E']),{rough:.2,env:1.1}),[0,2.6,0],{to:o,r:[PI/2,0,0]});S.ring(.5,.09,clay('#FFFDF7'),[0,2.6,.18],{to:o,cast:false});return o}},
  {w:5,h:4,sky:['#CFE9F8','#F3FAFF'],gr:'#F4FAFE',tile:['#A9D6EF','#9CCDEA'],wall:'ice',who:wild('penguin'),goal:'igloo',n:1,mk:g=>{const h=wild('penguin',.27)(g);return h},follow:1,nm:['아기 펭귄','baby penguin'],say:['아기 펭귄을 찾아서 얼음집으로 가자!','Find the baby penguin and go home!'],end:['따뜻한 얼음집에 왔다!','Home to the cozy igloo!'],foot:'#A9D3F2',out:()=>C.pine(1)},
  {w:6,h:4,sky:['#BFE6F7','#FFF6DF'],gr:'#B5DB92',tile:['#EBD3A2','#E6CB96'],wall:'fence',who:wrap(g=>F.hen(g),.85),goal:'nest',n:3,mk:wrap(g=>F.chick(g),.95),follow:1,nm:['병아리','chicks'],cry:()=>{M.tone(1500,.07,'sine',.07);M.tone(1800,.07,'sine',.07,.1)},say:['엄마 닭이 병아리 셋을 찾아요! 둥지로 가자!','Mommy hen, find three chicks! Then to the nest!'],end:['모두 둥지에 모였다! 삐약삐약!','All home in the nest! Peep, peep!'],foot:'#F7C08A',out:()=>C.tree(1,'#9BCB7C')},
  {w:6,h:4,sky:['#8FD3EE','#D5F2F5'],gr:'#F3DDB2',tile:['#BFE9F2','#B1E2EE'],wall:'coral',who:wrap(g=>{const o=G0(),f=M.FIND.thing(g,'fish',1.7,'#F68E45');f.position.y=.85;o.add(f);return o}),swim:1,goal:'chest',n:1,mk:wrap(key),nm:['열쇠','key'],fx:'coin',say:['물고기가 보물을 찾아요! 먼저 열쇠를 찾자!','Find the treasure! First, find the key!'],end:['열렸다! 반짝반짝 보물이야!','It opened! Sparkling treasure!'],foot:'#FFFFFF',out:()=>{const o=G0();for(let i=0;i<4;i++)S.tube([[i*.35,0,0],[i*.35+.2,.9,0],[i*.35-.15,1.8,0],[i*.35+.1,2.5+i%2*.4,0]],.14,clay(i%2?'#6FBF9A':'#8CD0A8'),{to:o});return o}},
  {w:7,h:5,sky:['#3F4E86','#8C86C4'],gr:'#5C8F86',tile:['#A9B7D9','#9FAED3'],night:1,wall:'night',who:kid('dog'),goal:'house',n:3,mk:wrap(()=>star()),nm:['별','stars'],fx:'twinkle',say:['깜깜한 숲이야! 별 셋을 찾아 집으로 가자!','A dark forest! Find three stars and go home!'],end:['우리 집이다! 별아, 고마워!','Home at last! Thank you, stars!'],foot:'#FFE08A',out:()=>C.tree(1,'#5FA091')},
  {w:7,h:5,sky:['#E6D8F7','#FFF1F6'],gr:'#B9DFA3',tile:['#FBEFE0','#F6E4DA'],wall:'rose',who:g=>{const a=M.BALL.princess(g,{s:.6,gown:1}),h=G0();a.root.position.set(0,0,0);h.add(a.root);h.a=a;return h},goal:'castle',n:3,mk:null,gems:['#EE5F7A','#57A8E8','#5FC58B'],nm:['보석','jewels'],fx:'coin',say:['공주님이 성으로 가요! 보석 셋을 찾자!','The princess goes to the castle! Find three jewels!'],end:['반짝반짝 공주님 성이다!','The princess is home at her castle!'],foot:'#F7B3D0',out:()=>C.tree(1,'#F5B7CF')},
  {w:8,h:5,sky:['#B9C8F7','#FBE3F1'],gr:'#D6E2FB',tile:['#FFF3C9','#FBDDE9','#D5EEDC','#D3E6FB'],rain:1,wall:'cloud',who:kid('cat'),goal:'moon',n:4,mk:wrap(()=>star(pick(['#FFD75E','#F9A8C6','#8CC8F0']))),nm:['별','stars'],fx:'twinkle',say:['구름 나라야! 별 넷을 찾아 달님에게 가자!','Cloud land! Find four stars for the moon!'],end:['달님 안녕! 별이 반짝반짝!','Hello, Moon! Twinkle, stars!'],foot:'#FFFFFF',out:()=>C.cloud(1.3)}];

T.game('laby3d',{name:'미로 찾기',en:'Maze adventure',max:8,flow:1,look:{sky:['#BFE6F7','#E9F6DA'],sway:0},
  build(g){g.view([0,14,10],[0,0,0],0)},
  async play(g,lv){
    const L=LV[Math.min(LV.length,lv)-1],P=plan(L.w,L.h,L.n||0),m=P.m,ox=-(L.w-1)*U/2,oz=-(L.h-1)*U/2,xz=c=>[ox+(c%L.w)*U,oz+(c/L.w|0)*U],at=(c,y=0)=>new V3(xz(c)[0],y,xz(c)[1]);
    g.scene.background=T.tex('sky'+L.sky.join(),8,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);L.sky.forEach((k,i)=>q.addColorStop(i/(L.sky.length-1),k));c.fillStyle=q;c.fillRect(0,0,w,h)});C.ground(g,L.gr);if(L.night){g.sun.intensity*=.62;g.hemi.intensity*=.8}
    /* 화면: 미로가 딱 차게 비스듬히 위에서 */
    const D=Math.max(L.w*U*.98,L.h*U*1.42)*.93+2.6;const eye=[0,D*1.12,D*.72],lookAt=[0,0,-.35];g.view([0,D*.8,D*1.1],[0,0,-1],0);g.view(eye,lookAt,1.2);
    /* 길 바닥과 담 */
    const base=S.group([0,0,0],g.scene);S.box(L.w*U+.9,.16,L.h*U+.9,clay(L.tile[0],{rough:.95}),[0,.03,0],{to:base,round:.08,cast:false});for(let c=0;c<L.w*L.h;c++){const[x,z]=xz(c),i=(c%L.w)+(c/L.w|0);if(L.rain||i%2)S.box(U*.99,.02,U*.99,clay(L.tile[i%L.tile.length],{rough:.95}),[x,.115,z],{to:base,round:.008,cast:false})}
    const wl=S.group([0,0,0],g.scene),run=(x,z,len,v)=>{const o=S.group([x,.08,z],wl);if(v)o.rotation.y=PI/2;WALL[L.wall](o,len,L)};
    for(let r=0;r<=L.h;r++){let a=-1;for(let x=0;x<=L.w;x++){const wall=x<L.w&&(r===0||r===L.h||!m.isOpen((r-1)*L.w+x,r*L.w+x));if(wall&&a<0)a=x;if(!wall&&a>=0){run(ox-U/2+(a+x)/2*U,oz-U/2+r*U,(x-a)*U,0);a=-1}}}
    for(let q=0;q<=L.w;q++){let a=-1;for(let y=0;y<=L.h;y++){const wall=y<L.h&&(q===0||q===L.w||!m.isOpen(y*L.w+q-1,y*L.w+q));if(wall&&a<0)a=y;if(!wall&&a>=0){run(ox-U/2+q*U,oz-U/2+(a+y)/2*U,(y-a)*U,1);a=-1}}}
    K.bake(wl);K.bake(base);
    const X=L.w*U/2+2,Z=L.h*U/2;for(let i=0;i<7;i++){for(const s of[-1,1]){const o=L.out();o.position.set(s*(X+rnd(0,1)+(i%2)*2.2),0,-Z-1+i*(L.h*U+2)/6);o.scale.multiplyScalar(rnd(.75,1));g.scene.add(o)}if(i<6){const o=L.out();o.position.set(-X+1.5+i*(X*2-3)/5,0,-Z-2.6-(i%2)*1.3);o.scale.multiplyScalar(rnd(.75,.95));g.scene.add(o)}}
    /* 도착 · 주울 것 · 주인공 */
    const goal=goalOf[L.goal](),gp=at(P.g,.1);goal.position.copy(gp);goal.scale.setScalar(.82);goal.rotation.x=['carrots','nest','moon'].includes(L.goal)?0:-.42;g.scene.add(goal);const spin=g.every(()=>{const s=(L.goal==='carrots'||ready())?1+Math.sin(g.t*4)*.05:1;goal.scale.setScalar(.82*s)});
    const its=P.it.map((c,i)=>{const o=L.gems?wrap(gem(L.gems[i]))(g):L.mk(g);o.position.copy(at(c,.12));o.cell=c;o.scale.setScalar(.01);g.scene.add(o);g.wait(.5+i*.2).then(()=>g.pop(o,1.05));if(!L.follow)g.every(()=>{if(!o.got){o.rotation.y=Math.sin(g.t*1.6+i)*.6;o.position.y=.2+Math.abs(Math.sin(g.t*2.2+i))*.22}});return o});
    const left=its.slice(),ready=()=>!left.length,H=L.who(g);H.position.copy(at(P.s,.12));g.scene.add(H);H.rotation.y=.35;H.userData.mid=[0,.7,0];if(H.a)H.a.mood('happy');
    const tail=[],trail=[H.position.clone()];
    /* 걷기 */
    let cur=P.s,Q=[],hold=null,tgt=-1,heroTap=0,done=null,said=0,walk=0;const near=(px,py)=>{const R=T.canvas.getBoundingClientRect();let b=-1,d=1e9;for(let c=0;c<L.w*L.h;c++){const s=g.screen(at(c,.2)),q=Math.hypot(s[0]+R.left-px,s[1]+R.top-py);if(q<d){d=q;b=c}}return b};
    const head=()=>Q.length?Q[0]:cur,aim=(c,far)=>{const h=head(),p=m.path(h,c);if(!p.length)return void(Q=Q.slice(0,1));if(p.length<=4){Q=[...Q.slice(0,1),...p];return}
      const hx=h%L.w,hy=h/L.w|0,dx=c%L.w-hx,dy=(c/L.w|0)-hy,l=Math.hypot(dx,dy)||1,ns=m.nb(h).map(n=>[n,((n%L.w-hx)*dx+((n/L.w|0)-hy)*dy)/l]).sort((a,b)=>b[1]-a[1]);if(!ns.length||ns[0][1]<.45)return;const st=ns[0][0]-h;let n=ns[0][0];const r=[n];if(far)while(m.nb(n).length===2&&m.nb(n).includes(n+st)&&r.length<5){n+=st;r.push(n)}Q=[...Q.slice(0,1),...r]};
    const wantCell=()=>{let b=P.g,l=1e9;for(const o of left){const q=m.path(cur,o.cell).length;if(q<l){l=q;b=o.cell}}return b},wayP=()=>{const p=m.path(cur,wantCell());if(!p.length)return cur;const d=p[0]-cur;let i=0;while(i+1<p.length&&p[i+1]-p[i]===d&&i<3)i++;return p[i]},mark=S.group([0,0,0],g.scene);mark.userData.mid=[0,0,0];
    const foot=c=>{const f=S.ball(1,clay(L.foot,{rough:.8,rim:0}),[xz(c)[0]+rnd(-.2,.2),.14,xz(c)[1]+rnd(-.2,.2)],{to:g.scene,cast:false,s:[.17,.03,.17]});g.pop;f.scale.set(.01,.03,.01);g.tw(f.scale,{x:.17,z:.17},.3,'back')},seen=new Set([P.s]);
    g.every(dt=>{
      if(!Q.length&&hold&&tgt>=0&&tgt!==cur)aim(tgt,false);
      if(Q.length){const t=at(Q[0],.12),dx=t.x-H.position.x,dz=t.z-H.position.z,d=Math.hypot(dx,dz),s=Math.min(d,dt*7.2);walk+=s;if(d>.001){H.position.x+=dx/d*s;H.position.z+=dz/d*s;const a=Math.atan2(dx,dz)*.8+(L.swim||L.goal==='nest'?-PI/2*.75:0);let e=a-H.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));H.rotation.y+=e*Math.min(1,dt*12)}
        if(d-s<.02){const c=Q.shift();cur=c;snd.fx(L.swim?'bubblepop':'step',{v:.22,gap:110});if(!seen.has(c)){seen.add(c);foot(c)}if(done)done(c)}}
      H.position.y=.12+(L.swim?Math.sin(g.t*3)*.12:Math.abs(Math.sin(walk*3.1))*.24);
      if(trail[0].distanceTo(H.position)>.18)trail.unshift(H.position.clone());if(trail.length>90)trail.pop();
      tail.forEach((o,i)=>{let p=trail[0],w=1.05+i*.8,q=H.position;for(const t of trail){const d=q.distanceTo(t);if(d>=w){p=q.clone().lerp(t,w/d);w=0;break}w-=d;q=t;p=t}if(!p)return;const dx=p.x-o.position.x,dz=p.z-o.position.z;if(Math.hypot(dx,dz)>.04){o.position.x+=dx*Math.min(1,dt*9);o.position.z+=dz*Math.min(1,dt*9);o.rotation.y=Math.atan2(dx,dz)*.8-(L.goal==='nest'?PI/2*.75:0);o.position.y=.12+Math.abs(Math.sin(g.t*9+i))*.14}else o.position.y=.12})});
    /* 한 토막: 주울 것 하나, 또는 도착 */
    const leg=line=>new Promise(res=>{const want=c=>{const o=left.find(q=>q.cell===c);if(o){done=null;g.step=null;g.hand.stop();res(o);return}if(c===P.g){if(ready()){done=null;Q=[];g.step=null;g.hand.stop();res(goal)}else if(g.t-said>5){said=g.t;g.squash(goal,.12);snd.oh();const n=left.length;g.say(K.josa(L.nm[0],'을','를')+' 먼저 찾자!','First, find the '+L.nm[1]+'!')}}};done=want;
      const st={type:'tap',drag:true,t0:g.t,pts:()=>[],hintAt:()=>{const p=H.position;mark.position.set(p.x,.7,p.z);return mark},goalAt:()=>{const p=at(wayP());const q=S.group([p.x,.3,p.z]);q.updateMatrixWorld();q.userData.mid=[0,0,0];return q},
        down:p=>{const c=near(p.x,p.y);hold=p;p.c0=c;tgt=c;if(c!==cur){heroTap=0;aim(c,true)}else snd.plop();return true},
        move:p=>{const c=near(p.x,p.y);hold=p;if(c!==tgt){tgt=c;aim(c,false)}},
        up:p=>{hold=null;if(p&&p.c0===cur&&tgt===cur&&!Q.length&&p.moved<40){heroTap++;g.squash(H,.14);const w=wayP();g.puff('star',at(w,.5),{n:3,size:.16,spread:.3});if(heroTap>1)aim(w,false)}}};
      g.step=st;const scr=o=>g.screen(T.center(o));g.hand.start({type:'drag',at:()=>scr(st.hintAt()),to:()=>scr(st.goalAt()),ko:line&&line[0],en:line&&line[1],after:lv<3?4200:8000});if(line)M.say(line[0],line[1]||'',g.talking())});
    await g.wait(.9);let first=L.say,cnt=0;
    while(left.length){const o=await leg(first);first=null;left.splice(left.indexOf(o),1);o.got=1;cnt++;if(L.cry)L.cry();else snd.fx(L.fx||'pop2',{v:.5});g.puff('star',o,{n:7,size:.17,spread:.6});if(H.a)H.a.mood('wow');
      if(L.n>1)g.say(K.NUM[cnt][0]+'!',K.NUM[cnt][1]+'!');else g.say(L.nm[0]+' 찾았다!','Found the '+L.nm[1]+'!');
      if(L.follow){tail.push(o);g.squash(o,.2)}else{const a=cnt/(L.n||1)*PI*2,k=L.goal==='cake'?[[-.3,1.02,.45],[.32,1.02,.45]][cnt-1]:L.goal==='chest'?[0,1.5,.3]:[Math.cos(a)*1,1.35+(cnt%2)*.35,Math.sin(a)*.5+.2];g.tw(o.scale,{x:.62,y:.62,z:.62},.5);g.fly(o,[gp.x+k[0]*.85,k[1]*.85,gp.z+k[2]*.85],.7,2.4).then(()=>{g.squash(goal,.12);g.puff('spark',o,{n:5,size:.15})})}
      if(ready()){snd.fx('fairy',{v:.35});g.wait(.7).then(()=>{g.puff('star',goal,{n:10,size:.2,spread:.9});if(goal.open)goal.open(g)})}
      await g.wait(.35);if(H.a)H.a.mood('happy')}
    if(L.n)first=[({nest:'둥지',igloo:'얼음집',cake:'케이크',chest:'보물 상자',house:'집',castle:'성',moon:'달님'})[L.goal]+({nest:'로',igloo:'으로',cake:'로',chest:'로',house:'으로',castle:'으로',moon:'에게'})[L.goal]+' 가자!',"Now let's go to the "+({nest:'nest',igloo:'igloo',cake:'cake',chest:'treasure',house:'house',castle:'castle',moon:'moon'})[L.goal]+'!'];
    await leg(first);spin();goal.scale.setScalar(.82);g.tw(goal.rotation,{x:0},.6);
    /* 도착! 가까이 */
    hold=null;Q=[];const gx=gp.x,gz=gp.z;/* 담이 스르르 내려가 앞이 트임 */snd.fx('land',{v:.3});g.tw(wl.scale,{y:.02},.7).then(()=>{wl.visible=false});g.view([gx*.6,5.4,gz+8.6],[gx*.86,.9,gz],.9);await g.fly(H,[gx-(L.goal==='nest'?0:.95),L.goal==='nest'?.5:.12,gz+.75],.5,.8);g.tw(H.rotation,{y:.2},.3);if(L.goal==='nest')tail.splice(0).forEach((o,i)=>{g.fly(o,[gx-.7+i*.7,.35,gz+1.05],.4,.8);o.rotation.y=-.5});else tail.splice(0).forEach(o=>{g.fly(o,[gx+.75,.12,gz+1],.4,.8);o.rotation.y=-.2});
    snd.fx('tada',{v:.4});g.joy(new V3(gx,2.4,gz));K.burst(g,[gx,4,gz-1],{n:70,R:2.2});if(H.a){H.a.mood('yum');H.a.spin&&H.a.spin(.9)}else g.squash(H,.2);if(L.eat){snd.munch();g.squash(goal,.12)}
    await g.tell(L.end[0],L.end[1],2)}
});
M.LABY={LV,plan,carve};
})();
