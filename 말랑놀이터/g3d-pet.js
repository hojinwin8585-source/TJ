/* 말랑 놀이터 3D 놀이 — 동물 꾸미기 가게(pet3d). 손님이 문으로 들어와 생각 풍선으로 원하는 것을 보여 주고, 아이가 크게 보며 하나씩 해 줍니다.
   1 거품 세수(거품 · 샤워 · 수건 · 머리띠) · 2 복슬복슬 푸들(털 깎기 · 모양 · 색) · 3 발톱 색칠(발 크게 보기)
   4 볼 화장(분 · 볼 · 눈가) · 5 멋쟁이 옷(목 · 모자 · 안경 · 치마) · 6 손님이 둘(누가 무엇을 원할까)
   window.ML.PET */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.S5||!M.S6||!M.P3)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,{guest,NAME}=M.S5,PI=Math.PI,G0=()=>new TH.Group(),rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const WHO={bear:['곰','bear'],cat:['고양이','cat'],dog:['강아지','dog'],pig:['돼지','pig'],koala:['코알라','koala'],poodle:['푸들','poodle']};
const at=(o,x,y,z)=>o.localToWorld(new V3(x,y,z)),gold=()=>clay('#F6CB5C',{rough:.25,metal:.3,env:1.2}),cream=()=>clay('#FFFDF7');
/* 얼굴 겉면의 한 점(머리 기준) */
const skin=(x,y,k=1)=>{const nx=x/1.06,ny=y/.96;return new V3(x*k,y*k,.94*Math.sqrt(Math.max(.06,1-nx*nx-ny*ny))*k)};

/* ---------- 푸들: 강아지에 복슬복슬한 털 ---------- */
C.KIND.poodle={c:'#FFF6EE',in:'#F9C9D2',belly:'#FFF6EE',nose:'#4A342B'};
function poodle(g,p,s,o){const a=guest(g,'poodle',p,s,o),m=clay('#FFFFFF',{own:1,rough:1,rim:.6});a.wool=m;a.fur.color.set('#FBDDD9');
  a.puffs=[];const add=(to,x,y,z,r)=>{const b=S.group([x,y,z],to);S.ball(r,m,[0,0,0],{to:b});for(let i=0;i<6;i++){const w=i/6*PI*2;S.ball(r*.55,m,[Math.cos(w)*r*.62,Math.sin(w)*r*.62,r*.25],{to:b})}a.puffs.push(b);return b};
  a.top=S.group([0,.92,-.05],a.head);add(a.top,0,.1,0,.52);add(a.top,-.42,-.02,.02,.36);add(a.top,.42,-.02,.02,.36);
  for(const q of[-1,1]){const e=S.group([.98*q,.18,-.02],a.head);S.ball(.34,m,[0,0,0],{to:e});S.ball(.42,m,[.1*q,-.42,.02],{to:e});S.ball(.36,m,[.1*q,-.8,.05],{to:e})}
  for(let i=0;i<10;i++){const w=i/10*PI*2;S.ball(.3,m,[Math.cos(w)*.62,1.42,Math.sin(w)*.5+.02],{to:a.bodyG})}
  for(const l of[a.armL,a.armR])S.ball(.27,m,[l===a.armL?-.18:.18,-.5,.02],{to:l});const t=S.group([0,.35,-.2],a.tail);S.ball(.34,m,[0,0,0],{to:t});return a}
const come=(g,k,p,s,o)=>k==='poodle'?poodle(g,p,s,o):guest(g,k,p,s,o);

/* ---------- 치장 거리 ---------- */
const polka=c=>{const o=G0(),m=clay(c,{rough:.6}),w=cream();for(const s of[-1,1]){const q=S.group([.4*s,.02,0],o);q.rotation.z=.25*s;S.ball(1,m,[0,0,0],{to:q,s:[.42,.34,.17]});[[-.12,.12],[.14,.05],[-.02,-.14],[.2,-.13]].forEach(([x,y])=>S.ball(1,w,[x*s,y,.15],{to:q,s:[.06,.06,.03],cast:false}))}S.ball(1,m,[0,0,.05],{to:o,s:[.17,.2,.17]});return o};
const band=(c,top)=>()=>{const o=G0();S.arc(1.06,.1,PI,clay(c,{rough:.5}),[0,0,.24],{to:o,s:[1,.98,1]});const t=S.group([0,1.06,.3],o);top(t);return o};
const HEADS=[
  ['땡땡이 리본 머리띠','polka dot bow',band('#E9549A',t=>t.add(polka('#F58CB4')))],
  ['왕관 머리띠','crown',band('#FFFDF7',t=>{for(let i=0;i<5;i++){const x=(i-2)*.26;S.cone(.13,.44-Math.abs(i-2)*.08,gold(),[x,.12-Math.abs(i-2)*.05,0],{to:t});S.ball(.08,C.fab(['g#F58CB4','g#6DB9EE','g#EE5F6B','g#6DB9EE','g#F58CB4'][i]),[x,.36-Math.abs(i-2)*.09,0],{to:t})}})],
  ['무지개 머리띠','rainbow',band('#FFFDF7',t=>{C.RAIN.slice(0,6).forEach((r,i)=>S.arc(.62-i*.07,.045,PI,clay(r[0]),[0,-.05,.02],{to:t}));for(const s of[-1,1])for(let i=0;i<3;i++)S.ball(.13,cream(),[s*(.42+i*.14),-.06+(i%2)*.08,.05],{to:t})})],
  ['꽃 머리띠','flowers',band('#8DC77F',t=>{['#F58CB4','#FBD35E','#B79AE6','#FF9E80','#6FB7E3'].forEach((c,i)=>{const w=(i-2)*.38,q=S.group([Math.sin(w)*1.06,Math.cos(w)*1.04-1.04,.02],t);for(let j=0;j<5;j++)S.ball(1,clay(c),[Math.cos(j*1.257)*.13,Math.sin(j*1.257)*.13,0],{to:q,s:[.11,.11,.07]});S.ball(.08,clay('#FFF3C4'),[0,0,.07],{to:q})})})],
  ['반짝 별 머리띠','stars',band('#6DB9EE',t=>{for(const s of[-1,1]){S.caps(.035,.42,gold(),[.34*s,.2,0],{to:t,r:[0,0,-.3*s]});S.cookie('star',q=>SHAPE.star(q),.25,C.fab('g#F7C948'),[.44*s,.55,0],{to:t,s:.27})}})],
  ['딸기 머리띠','strawberry',band('#8DC77F',t=>{const b=C.THING.strawberry();b.scale.setScalar(.62);b.position.y=.2;t.add(b)})]
];
HEADS.push(
  ['나비 머리띠','butterfly',band('#B48AE8',t=>{for(const s of[-1,1]){S.ball(1,C.fab('go#CDB4F2#FBB8DA'),[.3*s,.2,0],{to:t,s:[.32,.28,.08],r:[0,0,.4*s]});S.ball(1,C.fab('g#8CCBF2'),[.24*s,-.12,0],{to:t,s:[.22,.2,.08]})}S.caps(.06,.4,gold(),[0,.05,.06],{to:t})})],
  ['하트 더듬이','heart antennae',band('#EE5F6B',t=>{for(const s of[-1,1]){S.caps(.035,.42,gold(),[.34*s,.2,0],{to:t,r:[0,0,-.3*s]});S.cookie('heart',q=>SHAPE.heart(q),.25,C.fab('g#F58CB4'),[.44*s,.56,0],{to:t,s:.25})}})],
  ['토끼 귀 머리띠','bunny ears',band('#F9B6CF',t=>{for(const s of[-1,1]){S.caps(.15,.55,cream(),[.3*s,.42,0],{to:t,r:[0,0,-.2*s],s:[1,1,.6]});S.caps(.08,.4,clay('#F9B6CF'),[.3*s,.42,.08],{to:t,r:[0,0,-.2*s],s:[1,1,.5]})}})],
  ['유니콘 머리띠','unicorn',band('#FFFDF7',t=>{S.cone(.16,.7,C.fab('g#F7C948'),[0,.36,.05],{to:t});['#F58CB4','#8CCBF2','#FBD35E','#B48AE8'].forEach((c,i)=>S.ball(.14,clay(c),[(i-1.5)*.3,-.04-Math.abs(i-1.5)*.08,.1],{to:t}))}),1],
  ['체리 머리띠','cherries',band('#FFFDF7',t=>{for(const s of[-1,1]){S.ball(.22,clay('#E0304E',{rough:.1,env:1.6}),[.28*s,.06,.05],{to:t});S.caps(.03,.36,clay('#6DAE5E'),[.15*s,.36,.05],{to:t,r:[0,0,.45*s]})}S.ball(1,clay('#7DC36E'),[.15,.56,.05],{to:t,s:[.22,.09,.08],r:[0,0,.3]})})],
  ['구름 머리띠','cloud',band('#8CCBF2',t=>{[[-.34,0,.2],[-.08,.12,.27],[.22,.05,.23],[.44,-.06,.15]].forEach(([x,y,r])=>S.ball(r,cream(),[x,y,0],{to:t}));S.cookie('star',q=>SHAPE.star(q),.25,C.fab('g#F7C948'),[.26,.38,.08],{to:t,s:.16})})],
  ['꿀벌 더듬이','bee antennae',band('#5A4640',t=>{for(const s of[-1,1]){S.caps(.035,.42,clay('#5A4640'),[.34*s,.2,0],{to:t,r:[0,0,-.3*s]});S.ball(.15,C.fab('g#F7C948'),[.44*s,.5,0],{to:t})}})],
  ['공주 티아라','tiara',band('g#E3EAF5'.slice(1),t=>{for(let i=0;i<9;i++){const k=1-Math.abs(i-4)/5;S.caps(.035,.1+k*.4,C.fab('g#E3EAF5'),[(i-4)*.13,.02+k*.14,0],{to:t});S.ball(.06,clay(i%2?'#F9B6CF':'#A6DAF5',{rough:.05,env:2}),[(i-4)*.13,.12+k*.4,0],{to:t})}S.cookie('heart',q=>SHAPE.heart(q),.25,clay('#F2608A',{rough:.05,env:2}),[0,.2,.08],{to:t,s:.13})}),2],
  ['도넛 머리띠','donut',band('#F9B6CF',t=>{S.ring(.24,.13,clay('#E3B07A'),[0,.24,0],{to:t});S.ring(.24,.12,clay('#F58CB4',{rough:.25}),[0,.24,.04],{to:t});for(let i=0;i<8;i++){const w=i*.8;S.caps(.018,.05,clay(C.RAIN[i%7][0]),[Math.cos(w)*.24,.24+Math.sin(w)*.24,.17],{to:t,r:[0,0,i]})}}),1],
  ['체크 리본 머리띠','checked bow',band('#F58CB4',t=>{const b=M.P3.bow('p#FFF4F7#F58CB4');b.scale.setScalar(1.5);b.position.y=.08;t.add(b)})],
  ['물방울 리본 머리띠','dotted bow',band('#EE5F6B',t=>{const b=M.P3.bow('d#EE5F6B#FFFDF7');b.scale.setScalar(1.5);b.position.y=.08;t.add(b)})]);
const HATS=[
  ['생일 고깔모자','party hat',()=>{const o=G0(),q=S.group([0,1.2,.1],o);S.cone(.46,.95,clay('#6FB7E3'),[0,.2,0],{to:q});for(let i=0;i<7;i++)S.ball(.07,clay(C.RAIN[i][0]),[Math.cos(i*2.4)*(.38-i*.045),-.18+i*.1,Math.sin(i*2.4)*(.38-i*.045)],{to:q});S.ball(.15,C.fab('g#F58CB4'),[0,.72,0],{to:q});return o}],
  ['밀짚모자','straw hat',()=>{const o=G0(),q=S.group([0,.86,.02],o),m=clay('#F0CB7C',{rough:.95});q.rotation.x=-.14;S.cyl(1.15,1.2,.1,m,[0,0,0],{to:q});S.ball(1,m,[0,.05,0],{to:q,s:[.7,.55,.7]});S.cyl(.72,.74,.16,clay('#EE7C77'),[0,.14,0],{to:q});return o}],
  ['마법사 모자','wizard hat',()=>{const o=G0(),q=S.group([0,.88,.02],o),m=clay('#7C6BCB');q.rotation.x=-.12;S.cyl(.98,1.04,.1,m,[0,0,0],{to:q});S.cone(.62,1.2,m,[0,.6,0],{to:q});[[0,.3,.5,.16],[-.24,.62,.3,.11],[.2,.75,.2,.1]].forEach(([x,y,z,s])=>S.cookie('star',v=>SHAPE.star(v),.25,C.fab('g#F7C948'),[x,y,z],{to:q,s}));return o}],
  ['요리사 모자','chef hat',()=>{const o=G0(),q=S.group([0,1,.05],o),m=cream();S.cyl(.52,.5,.42,m,[0,0,0],{to:q});for(let i=0;i<6;i++)S.ball(.34,m,[Math.cos(i*1.05)*.36,.38,Math.sin(i*1.05)*.36],{to:q});S.ball(.4,m,[0,.5,0],{to:q});return o}]
];
const capHat=(q,m,r=.7,h=.5)=>S.ball(1,m,[0,.02,0],{to:q,s:[r,h,r]}),hatG=(y=.88,t=-.12)=>{const o=G0(),q=S.group([0,y,.02],o);q.rotation.x=t;return[o,q]};
HATS.push(
  ['왕관','royal crown',()=>{const[o,q]=hatG(.98,-.1),m=C.fab('g#F7C948');S.cyl(.5,.46,.26,m,[0,0,0],{to:q});for(let i=0;i<6;i++){const a=i/6*PI*2+PI/2;S.cone(.15,.4,m,[Math.cos(a)*.42,.26,Math.sin(a)*.42],{to:q});S.ball(.08,clay(['#EE5F6B','#57A8E8','#6CC070'][i%3],{rough:.05,env:1.9}),[Math.cos(a)*.42,.5,Math.sin(a)*.42],{to:q})}return o},1],
  ['소방관 모자','firefighter hat',()=>{const[o,q]=hatG(),m=clay('#E5484D',{rough:.3});S.cyl(.98,1.06,.1,m,[0,0,.06],{to:q});capHat(q,m,.72,.62);S.cookie('star',v=>SHAPE.star(v),.25,C.fab('g#F7C948'),[0,.3,.66],{to:q,s:.2,r:[-.3,0,0]});return o}],
  ['털실 모자','knit hat',()=>{const[o,q]=hatG(.82),m=clay('#8CCBF2',{rough:1});capHat(q,m,.86,.72);for(let i=0;i<14;i++){const a=i/14*PI*2;S.ball(.17,clay('#FFFDF7',{rough:1}),[Math.cos(a)*.8,0,Math.sin(a)*.8],{to:q})}S.ball(.24,clay('#FFFDF7',{rough:1}),[0,.8,0],{to:q});return o}],
  ['딸기 모자','strawberry hat',()=>{const[o,q]=hatG(.82);capHat(q,C.fab('d#EF5466#FFE9A8'),.84,.86);for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,clay('#6DB765'),[Math.cos(a)*.24,.84,Math.sin(a)*.24],{to:q,s:[.22,.06,.12],r:[0,-a,-.3]})}S.caps(.05,.2,clay('#5A9A52'),[0,.96,0],{to:q});return o}],
  ['해적 모자','pirate hat',()=>{const[o,q]=hatG(),m=clay('#3E4A7A');S.ball(1,m,[0,.12,0],{to:q,s:[1.02,.42,.5]});capHat(q,m,.64,.66);S.cookie('heart',v=>SHAPE.heart(v),.25,C.fab('g#F58CB4'),[0,.26,.62],{to:q,s:.22});return o}],
  ['우주 헬멧','space helmet',()=>{const[o,q]=hatG(.05,0);S.ball(1.36,clay('#DDF1FB',{alpha:.22,rough:.02,env:2}),[0,0,0],{to:q});S.ring(1,.14,clay('#FFFDF7',{rough:.3}),[0,-.92,0],{to:q,r:[PI/2,0,0]});S.caps(.04,.3,gold(),[.5,1.32,0],{to:q,r:[0,0,-.4]});S.ball(.12,C.fab('g#F58CB4'),[.6,1.54,0],{to:q});return o},2],
  ['꽃 모자','flower hat',()=>{const[o,q]=hatG(),m=C.fab('p#FFF4F7#F58CB4');S.cyl(1.1,1.16,.1,m,[0,0,0],{to:q});capHat(q,m,.68,.5);['#FBD35E','#FFFDF7','#B48AE8'].forEach((c,i)=>{for(let j=0;j<5;j++)S.ball(.09,clay(c),[-.34+i*.34+Math.cos(j*1.257)*.12,.2+Math.sin(j*1.257)*.12,.66],{to:q});S.ball(.07,clay('#F5923E'),[-.34+i*.34,.2,.74],{to:q})});return o}],
  ['개구리 모자','frog hat',()=>{const[o,q]=hatG(.82),m=clay('#8CCB6E',{rough:.9});capHat(q,m,.88,.74);for(const s of[-1,1]){S.ball(.24,m,[.42*s,.72,.2],{to:q});S.ball(.15,cream(),[.42*s,.74,.34],{to:q});S.ball(.08,clay('#3A3A34'),[.42*s,.74,.45],{to:q})}return o},1]);
const NECKS=[
  ['무지개 목도리','rainbow scarf',()=>{const o=G0(),m=clay('#FFF');for(let i=0;i<14;i++){const w=i/14*PI*2;S.ball(.2,clay(C.RAIN[i%7][0],{rough:.95}),[Math.cos(w)*.62,0,Math.sin(w)*.54],{to:o})}for(let i=0;i<4;i++)S.box(.32,.2,.14,clay(C.RAIN[i*2%7][0],{rough:.95}),[.3,-.2-i*.17,.62+i*.03],{to:o,round:.05});return o}],
  ['진주 목걸이','pearls',()=>{const o=G0(),m=clay('#FFFDF7',{rough:.12,env:1.6});for(let i=0;i<16;i++){const w=i/16*PI*2;S.ball(.11,m,[Math.cos(w)*.66,-.12*Math.max(0,Math.sin(w)),Math.sin(w)*.58],{to:o})}S.cookie('heart',s=>SHAPE.heart(s),.25,C.fab('g#EE5F6B'),[0,-.28,.68],{to:o,s:[.18,.18,.2]});return o}],
  ['나비넥타이','bow tie',()=>{const o=G0(),b=polka('#6FB7E3');b.scale.setScalar(.85);b.position.set(0,-.04,.68);o.add(b);return o}],
  ['방울 목걸이','bell collar',()=>{const o=G0();S.ring(.62,.1,clay('#EE7C77'),[0,0,0],{to:o,r:[PI/2,0,0],s:[1,.88,1]});const b=S.group([0,-.2,.6],o);S.ball(.2,gold(),[0,0,0],{to:b});S.caps(.025,.2,clay('#8A6A2A'),[0,-.06,.18],{to:b,r:[0,0,PI/2],cast:false});return o}]
];
const loop=(m,r=.12,n=1)=>{const o=G0();S.ring(.62,r,m,[0,0,0],{to:o,r:[PI/2,0,0],s:[1,.88,1]});void n;return o};
NECKS.push(
  ['꽃목걸이','flower necklace',()=>{const o=G0();for(let i=0;i<12;i++){const w=i/12*PI*2,c=['#F58CB4','#FBD35E','#FFFDF7','#B48AE8'][i%4];for(let j=0;j<5;j++)S.ball(.075,clay(c),[Math.cos(w)*.68+Math.cos(j*1.257)*.09*Math.sin(w),Math.sin(j*1.257)*.09,Math.sin(w)*.6],{to:o});S.ball(.05,clay('#F9A24F'),[Math.cos(w)*.74,0,Math.sin(w)*.66],{to:o})}return o}],
  ['하트 스카프','heart scarf',()=>{const o=loop(C.fab('h#F58CB4#FFFDF7'),.17);S.box(.4,.62,.12,C.fab('h#F58CB4#FFFDF7'),[.24,-.4,.62],{to:o,round:.05,r:[.1,0,.12]});return o}],
  ['체크 스카프','checked scarf',()=>{const o=G0();S.lathe('petsc',[[.5,.12],[.7,.02],[.86,-.2],[.8,-.24],[.5,-.06]],C.fab('p#FFFDF7#EE5F6B'),[0,.08,0],{to:o,s:[1,1,.9]});const b=M.P3.bow('p#FFFDF7#EE5F6B');b.scale.setScalar(.9);b.position.set(0,-.02,.76);o.add(b);return o}],
  ['보석 목걸이','jewel necklace',()=>{const o=loop(gold(),.05);['#EE5F6B','#57A8E8','#6CC070','#B48AE8','#F9A24F'].forEach((c,i)=>S.ball(1,clay(c,{rough:.03,env:2.1}),[Math.sin((i-2)*.42)*.7,-.12-(2-Math.abs(i-2))*.06,Math.cos((i-2)*.42)*.62],{to:o,s:[.13,.16,.09]}));return o},1],
  ['별 메달','star medal',()=>{const o=loop(clay('#57A8E8'),.07);S.cyl(.26,.26,.08,gold(),[0,-.34,.68],{to:o,r:[PI/2-.1,0,0]});S.cookie('star',s=>SHAPE.star(s),.25,clay('#FFF6D8',{rough:.2}),[0,-.34,.76],{to:o,s:.16});return o}],
  ['솜사탕 목도리','fluffy scarf',()=>{const o=G0(),a=clay('#F9B6D6',{rough:1}),b=clay('#BFE3F9',{rough:1});for(let i=0;i<16;i++){const w=i/16*PI*2;S.ball(.22,i%2?a:b,[Math.cos(w)*.64,0,Math.sin(w)*.56],{to:o})}for(let i=0;i<3;i++)S.ball(.18,i%2?a:b,[.3,-.26-i*.22,.66],{to:o});return o}],
  ['딸기 목걸이','strawberry necklace',()=>{const o=loop(clay('#6DB765'),.05);for(const i of[-1,0,1]){const b=C.THING.strawberry();b.scale.setScalar(.32);b.position.set(i*.32,-.2+Math.abs(i)*.06,.68-Math.abs(i)*.08);o.add(b)}return o}],
  ['레이스 턱받이','lace bib',()=>{const o=loop(cream(),.07),m=cream();S.ball(1,m,[0,-.34,.6],{to:o,s:[.44,.38,.09],r:[-.12,0,0]});for(let i=0;i<9;i++){const w=PI*(1+i/8);S.ball(.09,C.fab('#F9B6CF'),[Math.cos(w)*.46,-.32+Math.sin(w)*.38,.62],{to:o})}S.cookie('heart',s=>SHAPE.heart(s),.25,C.fab('g#EE5F6B'),[0,-.34,.7],{to:o,s:.15});return o}],
  ['무지개 진주','rainbow pearls',()=>{const o=G0();for(let i=0;i<18;i++){const w=i/18*PI*2;S.ball(.11,clay(C.RAIN[i%7][0],{rough:.08,env:1.8}),[Math.cos(w)*.66,-.1*Math.max(0,Math.sin(w)),Math.sin(w)*.58],{to:o})}return o},1]);
const SKIRTS=[['분홍 치마','pink tutu','#F9B6CF','g#F58CB4'],['하늘 치마','blue tutu','#BFE3F5','g#6DB9EE'],['무지개 치마','rainbow tutu','#FFFDF7','gR'],['보라 치마','purple tutu','#D9C2F5','g#B48AE8'],['솜사탕 치마','cotton candy skirt','#FFFDF7','go#F9A8CF#9CD4F7'],['인어 치마','mermaid skirt','#CDB4F2','go#57D0C0#8E7BE0',1],['딸기 치마','strawberry skirt','#8DC77F','d#EF5466#FFE9A8'],['체크 치마','checked skirt','#FFFDF7','p#FFF4F7#F58CB4'],['꽃무늬 치마','flower skirt','#FBD35E','f#BFE6FA#FFFDF7'],['꿀벌 치마','bee skirt','#FFF3B8','s#F7C948#5A4640'],['별밤 치마','starry skirt','#F7C948','t#3A4690#F7C948',1],['노을 치마','sunset skirt','#FFE0A8','go#F8A23F#E0559B'],['민트 치마','mint skirt','#D3F3E8','g#7ED9BE'],['오로라 치마','aurora skirt','#E3F4FF','go#7ED9BE#B48AE8',2]].map(([k,e,c,f,u])=>[k,e,()=>{const o=G0(),m=C.fab(f);S.pleat('petk',[[.72,.1],[.8,0],[1.02,-.22],[1.3,-.42]],m,[0,0,0],{to:o,s:[1,1,.9]});for(let i=0;i<18;i++){const w=i/18*PI*2;S.ball(.13,clay(c),[Math.cos(w)*1.26,-.42,Math.sin(w)*1.13],{to:o})}return o},u]);
const GLASS=[['빨간 안경','red glasses','#EE5F62'],['노란 안경','yellow glasses','#F7C948'],['분홍 안경','pink glasses','#F58CB4'],['파란 안경','blue glasses','#57A8E8']].map(([k,e,c],i)=>[k,e,()=>{const o=G0(),m=clay(c,{rough:.2,env:1.2});for(const s of[-1,1]){S.ring(.29,.055,m,[.4*s,0,0],{to:o,r:[0,.3*s,0]});S.caps(.04,.5,m,[.8*s,.02,-.3],{to:o,r:[PI/2,0,.35*s]})}S.caps(.045,.16,m,[0,.04,.06],{to:o,r:[0,0,PI/2]});return o}]);
GLASS.push(...[['하트 안경','heart glasses','heart','g#EE5F6B'],['별 안경','star glasses','star','g#F7C948'],['꽃 안경','flower glasses','flower','#F58CB4'],['무지개 선글라스','rainbow sunglasses','circle','gR',1]].map(([k,e,sh,c,u])=>[k,e,()=>{const o=G0(),m=C.fab(c);for(const s of[-1,1]){S.cookie('pg'+sh,v=>SHAPE[sh](v),.2,m,[.4*s,0,-.02],{to:o,s:[.36,.36,.24]});S.ball(1,clay(sh==='circle'?'#5B4A8A':'#FFFDF7',{rough:.05,env:2}),[.4*s,0,.03],{to:o,s:[.19,.19,.06]});S.caps(.04,.5,m,[.8*s,.02,-.3],{to:o,r:[PI/2,0,.35*s]})}S.caps(.045,.16,m,[0,.04,.06],{to:o,r:[0,0,PI/2]});return o},u]));
/* 몸의 어디에 다는가 */
const ON={head:a=>[a.head,0,a.K==='poodle'?.06:0,0],neck:a=>[a.bodyG,0,1.6,.06],waist:a=>[a.bodyG,0,.86,0],eyes:a=>[a.head,0,.03,1.02]};
const mini=(f,k)=>K.norm(f(),k);

/* ---------- 생각 풍선 ---------- */
function think(g,a,make,side=1){const b=S.group([a.root.position.x+1.75*side,a.root.position.y+4.25,a.root.position.z+.3],g.scene),m=clay('#FFFFFF',{rough:.8,glow:'#FFFFFF',glowI:.25,rim:0});
  [[0,0,.78],[-.62,.05,.52],[.62,.05,.52],[-.34,.42,.5],[.34,.42,.5],[-.34,-.38,.48],[.34,-.38,.48]].forEach(([x,y,r])=>S.ball(1,m,[x,y,0],{to:b,s:[r,r,.16],cast:false}));S.ball(1,m,[-.78*side,-.92,0],{to:b,s:[.17,.17,.1],cast:false});S.ball(1,m,[-1.02*side,-1.2,0],{to:b,s:[.1,.1,.08],cast:false});
  const it=make();it.position.set(0,.04,.42);b.add(it);b.it=it;g.pop(b);b.off=g.every(()=>{b.position.y=a.root.position.y+4.25+Math.sin(g.t*1.6)*.07;it.rotation.y=Math.sin(g.t*1.2)*.35});return b}

/* ---------- 도구 ---------- */
const sponge=()=>{const o=G0(),m=clay('#FBD35E',{rough:1});S.box(1,.66,.44,m,[0,0,0],{to:o,round:.2});for(let i=0;i<7;i++)S.ball(rnd(.16,.26),clay('#FFFFFF',{rough:.9}),[rnd(-.42,.42),rnd(-.25,.3),-.2],{to:o,cast:false});for(let i=0;i<5;i++)S.ball(.05,clay('#E3B23E'),[rnd(-.35,.35),rnd(-.2,.2),.2],{to:o,cast:false});return o};
const shower=()=>{const o=G0();S.cyl(.5,.32,.28,clay('#9CCBEA'),[0,0,0],{to:o,r:[0,0,-.7]});S.caps(.12,.9,cream(),[.55,.52,0],{to:o,r:[0,0,-.75]});return o};
const towel=()=>{const o=G0();S.box(1.25,.95,.2,clay('#8FC9EE',{rough:1}),[0,0,0],{to:o,round:.1});for(const y of[-.32,.32])S.box(1.27,.1,.22,cream(),[0,y,0],{to:o,round:.04});S.cookie('paw',s=>s.absarc(0,-.1,.3,0,PI*2),.1,cream(),[0,-.02,.1],{to:o,s:.6});for(let i=0;i<4;i++)S.ball(.06,cream(),[-.21+i*.14,.17+(i%3?.06:0),.13],{to:o,cast:false});return o};
const clipper=()=>{const o=G0();S.caps(.24,.8,clay('#F58CB4',{rough:.3}),[.5,-.35,0],{to:o,r:[0,0,.95]});S.box(.5,.26,.2,clay('#DDE3EC',{rough:.2,env:1.4}),[-.05,.06,0],{to:o,round:.05,r:[0,0,-.62]});for(let i=0;i<6;i++)S.caps(.025,.14,clay('#BAC3D0',{rough:.2}),[-.26+i*.05,.1+i*.06,.0],{to:o,r:[0,0,-2.2],cast:false});C.face(o,-.2,.24,.6);return o};
const brush=c=>{const o=G0();S.caps(.055,.8,clay('#B48AE8',{rough:.3}),[.32,-.38,.1],{to:o,r:[0,0,.7]});S.ring(.11,.035,gold(),[.1,-.11,.03],{to:o,r:[PI/2,0,.7]});S.ball(1,C.fab(c),[0,0,0],{to:o,s:[.17,.2,.14],r:[0,0,.7]});return o};
const puffer=()=>{const o=G0();S.ball(1,clay('#FFE3EA',{rough:1}),[0,0,-.06],{to:o,s:[.52,.52,.2]});S.ball(1,clay('#F58CB4'),[0,0,.08],{to:o,s:[.4,.4,.14]});const b=M.P3.bow('#FFFDF7');b.scale.setScalar(.9);b.position.z=.24;o.add(b);return o};
const compact=()=>{const o=G0();S.cyl(.5,.5,.16,clay('#F58CB4',{rough:.25}),[0,-.28,0],{to:o});S.cyl(.4,.4,.18,clay('#FFE3EA',{rough:1}),[0,-.26,0],{to:o});const l=S.group([0,.18,-.32],o);S.cyl(.5,.5,.1,clay('#F58CB4',{rough:.25}),[0,.12,0],{to:l,r:[PI/2-.2,0,0]});S.cyl(.4,.4,.12,clay('#CFEAF7',{rough:.05,env:1.7}),[0,.12,.02],{to:l,r:[PI/2-.2,0,0]});return o};
const pot=(c,s)=>{const o=G0(),q=S.group([0,0,0],o);S.lathe('petpot',[[0,-.42],[.42,-.42],[.5,-.3],[.5,.12],[.42,.24],[0,.24]],C.fab(c),[0,0,0],{to:q});S.cyl(.3,.34,.42,clay('#FFFDF7'),[0,.46,0],{to:q});C.face(q,-.1,.48,.75);o.scale.setScalar(s||1);return o};
const TINT=[['#F58CB4','분홍','Pink'],['#6DB9EE','하늘색','Sky blue'],['#B48AE8','보라','Purple'],['#F7C948','노랑','Yellow'],['#8ED6B4','민트','Mint'],['#F79A6B','주황','Orange'],['g#F58CB4','분홍 반짝이','Pink sparkle'],['g#F7C948','금빛 반짝이','Gold sparkle'],['g#6DB9EE','하늘 반짝이','Blue sparkle'],['g#B48AE8','보라 반짝이','Purple sparkle'],['#EE5F6B','빨강','Red'],['#A5DB8C','연두','Light green'],['#FBC3A0','복숭아색','Peach'],['#7C8BE0','파랑','Blue'],['g#7ED9BE','민트 반짝이','Mint sparkle'],['g#EE5F6B','빨강 반짝이','Red sparkle'],['go#F9A8CF#9CD4F7','솜사탕 색','Cotton candy'],['go#57D0C0#8E7BE0','인어 색','Mermaid'],['go#F8A23F#E0559B','노을 색','Sunset']];
const tints=n=>shuf([...shuf(TINT.filter(t=>t[0][0]==='#')).slice(0,Math.ceil(n/2)),...shuf(TINT.filter(t=>t[0][0]==='g')).slice(0,n>>1)]);

/* 골라서 달아 주기: 넷 가운데 하나를 끌어다 */
async function dress(g,a,where,list,line,o={}){const SH=M.SHOP,[P,x,y,z]=ON[where](a),X0=a.root.position.x,Z0=a.root.position.z,all=SH.mix(list.map(d=>({d,cat:'pet'+where,it:[d[0],d[1]],u:d[3]})),4,where==='x');let q=[],pg=0;
  const lay=()=>{q.forEach(h=>g.scene.remove(h));q=all.slice(pg*4,pg*4+4).map((w,i)=>{const h=S.group([X0-2.5+i*1.32,1.32,Z0+2.9],g.scene);h.add(mini(w.d[2],1.15));h.w=w;h.d=w.d;h.it=w.it;if(SH.cost(w)){h.tag=SH.tag(w.u);h.tag.position.set(0,-.72,.6);h.add(h.tag)}g.pop(h);return h})};lay();const more=SH.arrow(.95);more.position.set(X0+2.72,1.32,Z0+2.9);g.add(more);g.pop(more,.95);
  const tg=S.group([x,y,z],P);let h,qt=false;for(;;){const op=q.filter(v=>!SH.cost(v.w)),r=await g.drag(op,tg,{near:300,line,quiet:qt,also:[more,...q.filter(v=>SH.cost(v.w))]});qt=true;if(!r.also){h=r.item;break}if(r.item===more){g.squash(more,.2);snd.whoosh();pg=(pg+1)%Math.ceil(all.length/4);lay();await g.wait(.3)}else await SH.buy(g,r.item,r.item.w)}const d=h.d;gone(g,[more,...q.filter(v=>v!==h)]);g.say(d[0]+'!',d[1]+'!');await g.fly(h,tg.getWorldPosition(new V3()).add(new V3(0,.3,1)),.35,.4);g.scene.remove(h);const w=d[2]();tg.add(w);const s=where==='waist'?1:1;w.scale.setScalar(.01);g.tw(w.scale,{x:s,y:s,z:s},.35,'back');snd.sparkle();g.puff('star',tg,{n:7,size:.15,spread:.8});a.mood('happy');g.squash(a.bodyG,.05);await g.wait(o.wait||.8);return w}

/* ---------- 가게 ---------- */
const DZ=-4.1;
function shop(g){const s=g.scene;K.hud(g);
  C.room(g,{stripe:['#E7E3F8','#DCD6F2'],lower:'#BFB3E6',lowerH:1.7,floor:['#F0C9B0','#EBBFA4'],z:-4.4});
  /* 곰 귀가 달린 둥근 문 */
  const d=g.door=S.group([0,0,DZ],s),fr=clay('#F2A0B8',{rough:.7}),arch=(w,h)=>q=>{q.moveTo(-w,-.6);q.lineTo(-w,h-w);q.absarc(0,h-w,w,PI,0,true);q.lineTo(w,-.6);q.closePath()};
  S.cookie('petar',q=>{arch(2.75,5.9)(q);const p=new TH.Path();p.moveTo(-2.2,-.3);p.lineTo(-2.2,3.1);p.absarc(0,3.1,2.2,PI,0,true);p.lineTo(2.2,-.3);p.closePath();q.holes.push(p)},.4,fr,[0,0,.1],{to:d});for(const x of[-1,1]){S.ball(1,fr,[2.05*x,5.7,0],{to:d,s:[.75,.75,.3]});S.ball(1,clay('#FFD3DE'),[2.05*x,5.7,.2],{to:d,s:[.42,.42,.18]})}
  const w=C.windowBox(d,[0,2.7,-.22],{w:4.5,h:5.4,frame:'#F2A0B8'});
  g.leaf=[-1,1].map(x=>{const l=S.group([1.08*x,0,.02],d);S.cookie('petdr'+x,q=>{if(x<0){q.moveTo(1.06,0);q.lineTo(-1.06,0);q.lineTo(-1.06,3.1);q.quadraticCurveTo(-1,5.1,1.06,5.24)}else{q.moveTo(-1.06,0);q.lineTo(1.06,0);q.lineTo(1.06,3.1);q.quadraticCurveTo(1,5.1,-1.06,5.24)}q.closePath()},.08,clay('#CFE9F7',{alpha:.5,rough:.05,env:1.5}),[0,0,0],{to:l,cast:false});S.box(.12,5.1,.16,clay('#FFFDF7'),[-1.02*x,2.6,.05],{to:l,round:.04});S.box(2.1,.55,.16,clay('#FFFDF7'),[0,.3,.05],{to:l,round:.05});S.caps(.1,.5,clay('#E9549A'),[-.7*x,2.3,.16],{to:l});l.x0=1.08*x;return l});
  S.ball(.22,gold(),[0,6.2,.35],{to:d});
  /* 하트 깔개 둘, 계산대 */
  const mat=(x,z)=>{const o=S.group([x,0,z],s);S.cyl(1.9,2,.16,clay('#B9558F',{rough:1}),[0,.08,0],{to:o});S.cyl(1.72,1.72,.18,clay('#E27FAE',{rough:1}),[0,.09,0],{to:o});S.cookie('heart',q=>SHAPE.heart(q),.1,clay('#FBC3D8',{rough:1}),[0,.15,.1],{to:o,r:[-PI/2,0,0],s:[1.15,1.15,.5]});return o};g.mats=[mat(-2.1,1.4),mat(2.3,1.4)];
  const ct=S.group([5.5,0,-1.2],s);S.box(3.4,2,1.3,clay('#F7B7CB'),[0,1,0],{to:ct,round:.25});S.box(3.7,.28,1.6,clay('#FFFDF7'),[0,2.1,0],{to:ct,round:.12});for(let i=0;i<4;i++)S.cookie('star',q=>SHAPE.star(q),.25,clay('#FBD35E'),[-1.2+i*.8,1.15,.68],{to:ct,s:.2});g.counter=ct;
  g.toto=guest(g,'bunny',[5.3,.95,-2.2],.95,{ry:-.35});const bw=polka('#F58CB4');bw.scale.setScalar(.75);bw.position.set(.5,.82,.45);bw.rotation.z=-.4;g.toto.head.add(bw)}
async function door(g,open){snd.fx('open',{v:.4});await Promise.all(g.leaf.map(l=>g.tw(l.position,{x:l.x0*(open?2.6:1)},.45)))}
/* 손님 맞이: 문을 콕 → 딩동 → 걸어 들어와 깔개에 선다 */
async function enter(g,k,i,first){const h=g.door;await g.tap(h,{near:300,line:first?['딩동! 손님이 왔어! 문을 콕!','Ding dong! Tap the door!']:['또 딩동! 문을 콕!','Ding dong again! Tap!']});snd.fx('doorbell',{v:.5});const a=come(g,k,[0,0,-6.2],1);a.K=k;door(g,true);await g.wait(.35);const m=g.mats[i].position;a.mood('happy');await a.walk([0,0,-2.4],4.6);door(g,false);await a.walk([m.x,.18,m.z],4.6,0);a.root.userData.gy=.18;g.toto.look=a.head;g.say(WHO[k][0]+' 손님, 어서 와!','Welcome, '+WHO[k][1]+'!');a.wave(2);await g.wait(1.1);return a}
const close=(g,a,D=8.2,y=2.75,dx=.0)=>{const x=a.root.position.x;return g.view([x+dx,y+.45,a.root.position.z+D],[x+dx,y,a.root.position.z],.8)};
const wide=(g,d=.8)=>g.view([.5,4.9,15.2],[.5,2.85,0],d);
/* 거울 보고, 계산하고, 안녕 */
async function bye(g,l){wide(g);for(const a of l){a.look=null;a.mood('happy')}const a=l[0],mr=S.group([l.length>1?.1:a.root.position.x+2.3,2.4,3.6],g.scene);S.cookie('mirc',s=>s.absarc(0,0,.95,0,PI*2),.12,C.fab('g#F58CB4'),[0,0,0],{to:mr});S.cookie('mircc',s=>s.absarc(0,0,.76,0,PI*2),.1,clay('#D5EDF5',{rough:.05,env:1.7}),[0,0,.1],{to:mr,cast:false});S.caps(.14,.9,clay('#F58CB4'),[0,-1.4,0],{to:mr});g.pop(mr);
  await g.tap(mr,{near:240,line:['짜잔! 거울을 보여 주자!','Ta-da! Show the mirror!']});snd.fx('tada',{v:.4});l.forEach(q=>{q.mood('wow');q.look=mr;q.spin(1)});g.puff('star',a.head,{n:10,size:.18,spread:1.2});await g.tell('우아! 정말 예쁘다!','Wow! So pretty!',1.3);l.forEach(q=>{q.mood('happy');q.look=null});gone(g,[mr]);
  await K.earn(g,a.root,g.counter,l.length+1);g.toto.clap();g.joy(a.head.getWorldPosition(new V3()));l.forEach(q=>q.dance(true));await g.tell('고마워! 또 올게!','Thank you! See you again!',2);l.forEach(q=>q.dance(false))}

/* ============================== 1 거품 세수 ============================== */
async function wash(g,k){const a=await enter(g,k,0,true),mud=[],mm=clay('#9A6B45',{rough:1}),hd=a.head;
  [[-.5,.42],[.52,-.28],[.1,.66],[-.62,-.2],[.62,.36],[-.05,-.62]].forEach(([x,y])=>{const q=S.group(skin(x,y,1.0).toArray(),hd);q.lookAt(hd.localToWorld(skin(x,y,2)));for(let i=0;i<4;i++)S.ball(1,mm,[rnd(-.13,.13),rnd(-.1,.1),0],{to:q,s:[rnd(.12,.2),rnd(.1,.16),.05],cast:false});mud.push(q)});a.mood('sad');
  const b=think(g,a,()=>mini(sponge,1));await g.tap([a.root,b],{near:260,hint:b,line:['얼굴에 흙이 묻었네! 씻겨 줄까?','A muddy face! Shall we wash it?']});b.off();gone(g,[b]);a.mood('idle');await close(g,a);const X=a.root.position.x,Z=a.root.position.z;
  const sp=sponge();sp.position.set(X+2.1,1.9,Z+1.9);g.add(sp);g.pop(sp);const fo=[],fm=clay('#FFFFFF',{alpha:.93,rough:.5,env:1.2,rim:.8});
  await g.rub(hd,3.4,{tool:sp,toolOff:[.1,-.1,.35],radius:.9,time:3.4,line:['쓱쓱, 보글보글 거품 세수!','Rub, rub! Bubbly bubbles!'],on:(q,kk)=>{const l=hd.worldToLocal(q.clone());while(fo.length<kk*40){const n=fo.length,near=n%3<2,x=near?clamp(l.x+rnd(-.35,.35),-.85,.85):Math.cos(n*2.4)*.85*Math.sqrt(n/40),y=near?clamp(l.y+rnd(-.3,.3),-.75,.75):Math.sin(n*2.4)*.7*Math.sqrt(n/40),p=skin(x,y,1.02),o=S.ball(rnd(.13,.25),fm,p.toArray(),{to:hd,cast:false});g.pop(o,o.scale.x);fo.push(o)}if(Math.random()<.35)g.puff('bubble',q,{n:1,size:rnd(.1,.26),v:[rnd(-.5,.5),1.5,.5],life:1.8});mud.forEach((m,i)=>{const s=Math.max(.01,1-kk*1.15);m.scale.setScalar(s)});if(a.moodName!=='yum')a.mood('yum')}});gone(g,[sp]);mud.forEach(m=>hd.remove(m));
  a.mood('happy');await g.tell('우아, 거품 수염이다!','Look, a bubble beard!',1.1);
  const sh=shower();sh.position.set(X+2,3.7,Z+1.9);g.add(sh);g.pop(sh);await g.rub(hd,3,{tool:sh,time:2.8,toolOff:[.8,1,.9],radius:.9,near:320,line:['샤워기로 쏴아! 거품을 헹구자!','Splash! Rinse the bubbles!'],on:(q,kk)=>{snd.water();g.puff('drop',sh.position.clone().add(new V3(-.3,-.3,0)),{n:2,spread:.15,v:[-1.6,-2.2,-1],vs:.3,grav:3,life:.7,size:.11});while(fo.length>(1-kk)*40&&fo.length){const o=fo.pop();hd.remove(o)}if(a.moodName!=='yum')a.mood('yum')}});fo.forEach(o=>hd.remove(o));gone(g,[sh]);
  const dr=[];for(let i=0;i<9;i++){const p=skin(Math.cos(i*2.4)*.75*Math.sqrt((i+1)/9),Math.sin(i*2.4)*.65*Math.sqrt((i+1)/9),1.02);dr.push(S.ball(1,clay('#9AD4F2',{alpha:.85,rough:.08,env:1.4}),p.toArray(),{to:hd,s:[.07,.1,.05],cast:false}))}
  const tw=towel();tw.position.set(X+2.1,1.9,Z+1.9);g.add(tw);g.pop(tw);await g.rub(hd,2.4,{tool:tw,toolOff:[0,0,.45],radius:.9,line:['수건으로 톡톡, 닦아 주자!','Pat, pat! Dry the face!'],on:(q,kk)=>{while(dr.length>(1-kk)*9&&dr.length)hd.remove(dr.pop())}});gone(g,[tw]);dr.forEach(o=>hd.remove(o));a.mood('happy');snd.sparkle();g.puff('spark',hd,{n:8,size:.15,spread:1});await g.tell('뽀득뽀득! 깨끗해졌어!','Squeaky clean!',1);
  await close(g,a,9.6,2.6);await dress(g,a,'head',HEADS,['어떤 머리띠가 좋을까?','Which headband?']);await bye(g,[a])}

/* ============================== 2 복슬복슬 푸들 ============================== */
async function trim(g){const a=await enter(g,'poodle',0,true),m=a.wool,hd=a.head;
  /* 털이 너무 자랐다: 앞이 안 보임 */
  const W=[];const wl=(to,x,y,z,r,q)=>{const o=S.group([x,y,z],to);S.ball(r,m,[0,0,0],{to:o});for(let i=0;i<4;i++)S.ball(r*.5,m,[Math.cos(i*1.57+x)*r*.7,Math.sin(i*1.57+x)*r*.7,r*.2],{to:o});o.q=q;W.push(o)};
  [[-.75,.55],[0,.72],[.75,.55],[-.4,.32],[.4,.32]].forEach(([x,y],i)=>wl(hd,x,y,skin(x,y).z*.86,.42,i%2));[[-1.15,-.1],[1.15,-.1],[-.95,-.62],[.95,-.62]].forEach(([x,y])=>wl(hd,x,y,.25,.44,2));[[-.55,1.2],[.55,1.2],[0,1.05],[-.5,.62],[.5,.62]].forEach(([x,y])=>wl(a.bodyG,x,y,.48,.42,3));
  a.mood('sad');const b=think(g,a,()=>mini(clipper,1.1));await g.tap([a.root,b],{near:260,hint:b,line:['털이 너무 길어서 앞이 안 보여!','So fluffy! I can not see!']});b.off();gone(g,[b]);await close(g,a,9.4,2.6);const X=a.root.position.x,Z=a.root.position.z;
  const cl=clipper();cl.position.set(X+2.9,2,Z+2);g.add(cl);g.pop(cl);const P=[[.2,3.1],[-.3,3.15],[1.3,2.2],[.2,1.3]];
  await g.strokes([a.root,cl],4,{near:320,hint:hd,line:['윙윙! 이발기로 쓱 밀자!','Buzz, buzz! Trim the wool!'],on:async i=>{const l=W.filter(o=>o.q===i);snd.fx('machine',{v:.35});const go=g.fly(cl,[X+P[i][0]+.5,P[i][1],Z+2],.2,.1);await go;g.tw(cl.position,{x:X+P[i][0]-.9},.45);l.forEach((o,j)=>{g.scene.attach(o);g.wait(j*.06).then(()=>{g.puff('foam',o,{n:2,size:.12,spread:.3,life:.7});g.fly(o,[o.position.x*1.15+rnd(-1.4,1.4),.35,Z+1.8+rnd(0,1)],.6,.9);g.tw(o.scale,{x:.6,y:.45,z:.6},.6)})});g.say(['싹!','싹싹!','윙윙!','다 됐다!'][i],['Snip!','Snip, snip!','Buzz!','All done!'][i]);if(i===1)a.mood('wow');await g.wait(.6)}});gone(g,[cl]);a.mood('happy');await g.tell('와! 잘 보인다! 시원해!','Wow! I can see! So cool!',1.2);W.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.6,'in',.2).then(()=>g.scene.remove(o)));
  /* 머리 모양 */
  const SH=[['하트 머리','heart hair',o=>{for(const s of[-1,1])S.ball(1,m,[.3*s,.38,0],{to:o,s:[.44,.52,.34],r:[0,0,-.5*s]});S.ball(1,m,[0,.06,0],{to:o,s:[.42,.32,.34]})}],['별 머리','star hair',o=>{S.cookie('petst',s=>SHAPE.star(s,1),.34,m,[0,.42,0],{to:o,s:[.78,.78,.8]})}],['구름 머리','cloud hair',o=>{[[0,.35,.5],[-.45,.2,.38],[.45,.2,.38],[-.22,.62,.36],[.22,.62,.36]].forEach(([x,y,r])=>S.ball(r,m,[x,y,0],{to:o}))}],['방울 머리','pom-pom hair',o=>{for(const s of[-1,1])S.ball(.42,m,[.55*s,.3,0],{to:o});S.ball(.36,m,[0,.2,0],{to:o})}]];
  const q=shuf(SH).slice(0,3).map((d,i)=>{const h=S.group([X-2.2+i*2.2,1.55,Z+2.4],g.scene),t=G0();d[2](t);h.add(K.norm(t,1.4));const f=S.ball(.02,m,[0,0,0],{to:h});h.d=d;h.userData.nm=null;g.pop(h);return h});const h=await g.tap(q,{near:190,line:['어떤 모양으로 깎을까?','Which shape?']});g.say(h.d[0]+'!',h.d[1]+'!');gone(g,q.filter(o=>o!==h));await g.fly(h,at(hd,0,1.4,.4),.4,.5);g.scene.remove(h);while(a.top.children.length)a.top.remove(a.top.children[0]);h.d[2](a.top);g.pop(a.top);snd.sparkle();a.hop(1,.3);await g.wait(.9);
  /* 색 스프레이 */
  const cs=tints(4).concat([['R','무지개','Rainbow']]).map((c,i)=>{const o=S.group([X-2.9+i*1.45,1.35,Z+2.4],g.scene);S.caps(.32,.62,C.fab(c[0]),[0,0,0],{to:o});S.cyl(.16,.2,.2,cream(),[0,.74,0],{to:o});S.box(.2,.12,.26,cream(),[-.06,.88,0],{to:o,round:.03});C.face(o,-.05,.31,.6);o.c=c;o.userData.nm=null;g.pop(o);return o});
  const s=await g.tap(cs,{near:140,line:['무슨 색으로 물들일까?','What color?']});g.say(s.c[1]+'!',s.c[2]+'!');gone(g,cs.filter(o=>o!==s));const tone=s.c[0]==='R'?null:new TH.Color(s.c[0].replace('g','')).lerp(new TH.Color('#FFFFFF'),.25),w0=m.color.clone();let done=false;
  await g.rub(a.root,2.4,{tool:s,toolOff:[1.1,.5,1],radius:1.5,near:300,line:['칙칙! 색을 뿌리자!','Spray, spray!'],on:(p,kk)=>{snd.fx('spray',{v:.3,gap:260});g.puff('steam',p,{n:1,size:.3,spread:.4,life:.6});if(tone)m.color.copy(w0).lerp(tone,kk);else m.color.setHSL(kk*.85,.75,.8);if(Math.random()<.2)g.puff('spark',p,{n:1,size:.1})}});
  gone(g,[s]);if(!tone||s.c[0][0]==='g'){const nm=C.fab(tone?s.c[0]:'gR',{own:1,rough:.8});a.root.traverse(o=>{if(o.material===m)o.material=nm});if(!tone)C.rain(nm,a.head,[a.top])}a.mood('happy');g.puff('star',hd,{n:8,size:.16,spread:1.1});await g.tell('반짝반짝, 새 옷 같아!','Shiny and new!',1.1);await dress(g,a,'neck',NECKS,['목에 무엇을 걸어 줄까?','What for the neck?']);await bye(g,[a])}

/* ============================== 3 발톱 색칠 ============================== */
async function paws(g,k){const B=M.BEAUTY,N=B.NAIL,a=await enter(g,k,0,true),X=a.root.position.x,Z=a.root.position.z,b=think(g,a,()=>mini(()=>pot('g#F58CB4'),1.05));await g.tap([a.root,b],{near:260,hint:b,line:['발톱을 예쁘게 칠하고 싶대!','Pretty nails, please!']});b.off();gone(g,[b]);
  /* 발만 있는 방: 큰 발과 손님을 한 화면에 두지 않음 */
  const fur=C.KIND[k].c,tip='#'+new TH.Color(fur).lerp(new TH.Color('#FFFFFF'),.68).getHexString(),h=B.hand(g,fur,true,tip),A={g,h,a,paw:true,skin:fur,tip,tr:B.tray(g)};await h.show();await N.wash(A);
  for(let r=0;r<2;r++){const c=(await A.tr.pick(B.polish(),r?['다음은 무슨 색?','What color next?']:['무슨 색으로 칠할까?','What color?'])).c;A.qb=B.nbrush(c);A.qb.position.set(B.HX+2.8,B.HY-.6,1.2);g.add(A.qb);g.pop(A.qb);for(const i of r?[1,3]:[0,2])await N.quick(A,h.nails[i],c,['붓으로 쓱쓱, 발톱을 칠하자!','Brush, brush! Paint the nail!'],i>1);gone(g,[A.qb])}
  const l=M.SHOP.mix(B.wares('gem',B.NGEM,c=>({it:[c[0]+'!',c[1]+'!'],mk:c[2],u:c[3]})),6);await A.tr.open(l);const s=(await A.tr.drag([...h.nails,h],{near:320,pick:100,line:['보석을 붙여 줄까?','Add a jewel!']})).item;s.visible=false;for(const n of h.nails){const o=G0();o.add(s.d.mk());o.position.set(0,-.05,.06);n.n.add(o);o.scale.setScalar(.01);g.tw(o.scale,{x:.24,y:.24*n.n.scale.x/n.n.scale.y,z:.24},.35,'back');snd.fx('pop2',{v:.4});g.puff('spark',n,{n:3,size:.12});await g.wait(.14)}A.tr.close();await g.tell('발톱이 반짝반짝!','Sparkly nails!',1.1);
  const kd=await N.show(A,{at:[X+1.9,3.1,Z+2.2]});g.view([X,3.9,Z+11.5],[X,2.6,Z],0);await close(g,a,9.6,2.6);a.mood('wow');await g.wait(.3);a.mood('happy');a.wave&&a.wave(1);await g.wait(1);gone(g,[kd]);await dress(g,a,'neck',NECKS,['목에 무엇을 걸어 줄까?','What for the neck?']);await bye(g,[a])}

/* ============================== 4 볼 화장 ============================== */
async function makeup(g,k){const a=await enter(g,k,0,true),hd=a.head,b=think(g,a,()=>mini(compact,1.15));await g.tap([a.root,b],{near:260,hint:b,line:['예쁘게 화장하고 싶대!','Some make-up, please!']});b.off();gone(g,[b]);await close(g,a,7.6,2.85);const X=a.root.position.x,Z=a.root.position.z;
  const pf=puffer();pf.position.set(X+2.4,2.1,Z+1.9);g.add(pf);g.pop(pf);const pd=[];await g.rub(hd,2,{tool:pf,toolOff:[0,0,.35],radius:.9,line:['분을 톡톡톡!','Pat, pat, powder!'],on:(p,kk)=>{if(Math.random()<.5)g.puff('flour',p,{n:1,size:.2,spread:.3,life:.7});a.mood(a.moodName==='yum'?'yum':'yum')}});gone(g,[pf]);await g.tell('에취! 간지러워!','Achoo! That tickles!',.9);a.mood('happy');a.shake(.5);await g.wait(.4);
  const step=async(line1,line2,spots,cols,sz,say)=>{a.mood('idle');const cs=cols.map((c,i)=>{const o=S.group([X+1.5+(i%2)*.98,4-(i>>1)*1.08,Z+1.6],g.scene);S.cyl(.44,.44,.16,gold(),[0,0,0],{to:o,r:[PI/2,0,0]});S.cyl(.36,.36,.2,C.fab(c[0]),[0,0,0],{to:o,r:[PI/2,0,0]});o.c=c;o.userData.nm=null;g.pop(o);return o}),s=await g.tap(cs,{near:130,line:line1}),c=s.c;g.say(c[1]+'!',c[2]+'!');gone(g,cs);const br=brush(c[0]);br.position.set(X+2.3,2.3,Z+1.8);g.add(br);g.pop(br,1.2);const m=C.fab(c[0],{own:1,rough:.6}),l=spots.map(([x,y,r])=>{const p=skin(x,y,.985),o=S.ball(1,m,p.toArray(),{to:hd,s:[.01,.01,.05],r:[0,.75*Math.sign(x),r||0],cast:false});return o});const tg=S.group([0,spots[0][1],.9],hd);
    await g.rub(tg,1.8,{tool:br,toolOff:[0,0,.25],radius:.8,near:260,line:line2,on:(p,kk)=>{l.forEach(o=>o.scale.set(.01+sz[0]*kk,.01+sz[1]*kk,.055));if(Math.random()<.2)g.puff('heart',p,{n:1,size:.09,v:[0,.9,.4]})}});gone(g,[br]);snd.sparkle();a.mood('happy');await g.tell(say[0],say[1],.8)};
  await step(['볼은 무슨 색이 좋을까?','What color for the cheeks?'],['볼을 쓱쓱, 발그레!','Rosy cheeks! Brush, brush!'],[[-.68,-.24],[.68,-.24]],shuf([['#FF8FA6','분홍','Pink'],['#FF9E70','복숭아색','Peach'],['#F0705F','빨강','Red'],['#B48AE8','보라','Purple'],['g#F58CB4','분홍 반짝이','Pink sparkle'],['go#F9A8CF#9CD4F7','솜사탕 색','Cotton candy']]),[.24,.17],['볼이 발그레!','Rosy cheeks!']);
  await step(['눈가는 무슨 색이 좋을까?','What color for the eyes?'],['눈가를 쓱쓱, 반짝반짝!','Sparkle by the eyes!'],[[-.42,.3,.15],[.42,.3,-.15]],shuf([...shuf(TINT.filter(t=>t[0][0]==='g'&&t[0]!=='g#F7C948')).slice(0,5),['#6DB9EE','하늘색','Sky blue']]),[.2,.085],['눈이 반짝반짝!','Sparkly eyes!']);
  await close(g,a,9.6,2.6);await dress(g,a,'head',HEADS,['어떤 머리띠가 좋을까?','Which headband?']);await dress(g,a,'waist',SKIRTS,['어떤 치마를 입을까?','Which tutu?']);await bye(g,[a])}

/* ============================== 5 멋쟁이 옷 ============================== */
async function style(g,k){const a=await enter(g,k,0,true),b=think(g,a,()=>mini(HATS[0][2],1.2));await g.tap([a.root,b],{near:260,hint:b,line:['멋쟁이가 되고 싶대!','Make me stylish!']});b.off();gone(g,[b]);await close(g,a,10,2.5);
  /* 먼저 빗질 */
  const X=a.root.position.x,Z=a.root.position.z,cb=G0(),cm=clay('#B79AE6');S.box(1.4,.34,.2,cm,[0,.3,0],{to:cb,round:.1});for(let i=0;i<7;i++)S.caps(.05,.4,cm,[-.56+i*.19,0,0],{to:cb});cb.position.set(X+2.8,2,Z+2);g.add(cb);g.pop(cb);await g.rub(a.root,2.2,{tool:cb,toolOff:[0,.3,.6],radius:1.4,line:['쓱쓱, 털을 빗어 주자!','Brush the fur!'],on:p=>{if(a.moodName!=='yum')a.mood('yum');if(Math.random()<.2)g.puff('spark',p,{n:1,size:.12})}});gone(g,[cb]);a.mood('happy');
  await dress(g,a,'waist',SKIRTS,['어떤 치마를 입을까?','Which tutu?']);await dress(g,a,'neck',NECKS,['목에 무엇을 걸어 줄까?','What for the neck?']);await dress(g,a,'eyes',GLASS,['어떤 안경을 쓸까?','Which glasses?']);await dress(g,a,'head',HATS,['어떤 모자를 쓸까?','Which hat?']);
  /* 패션쇼 */
  await g.view([X+.6,4.6,14],[X+.6,2.6,0],.6);const cp=S.box(3,.08,8.4,clay('#EE7C97',{rough:1}),[X,.05,Z+1.2],{to:g.scene});g.pop(cp);await g.tap(a.root,{near:300,line:['패션쇼 시작! 콕!','Fashion show! Tap!']});g.toto.clap(6);a.wave(3);await a.walk([X,.18,Z+3],2.6);await a.spin(1);a.hop(1,.4);g.puff('star',a.head,{n:12,size:.2,spread:1.6});await g.tell('와! 최고 멋쟁이!','Wow! So stylish!',1.2);await a.walk([X,.18,Z],3);gone(g,[cp]);await bye(g,[a])}

/* ============================== 6 손님이 둘 ============================== */
async function two(g,k1,k2){const a=await enter(g,k1,0,true),c=await enter(g,k2,1,false),L=[a,c];g.view([.1,4.4,13.4],[.1,2.8,.6],.6);g.toto.look=null;
  const R=[['head',HEADS],['neck',NECKS],['waist',SKIRTS]];
  for(let r=0;r<R.length;r++){const [w,l]=R[r],s=shuf(l).slice(0,4),bb=L.map((q,i)=>{const b=think(g,q,()=>mini(s[i][2],1.2),i?1:-1);b.d=s[i];return b});
    const tr=shuf(s.slice(0,r?4:3)).map((d,i,z)=>{const h=S.group([.1+(i-(z.length-1)/2)*2.05,1.15,5],g.scene);h.add(mini(d[2],1.3));h.d=d;h.userData.nm=null;g.pop(h);return h}),tg=L.map(q=>{const [P,x,y,z]=ON[w](q),t=S.group([x,y,z],P);t.q=q;return t});let left=tr.slice(),need=[0,1];
    while(need.length){const e=await g.drag(left,need.map(i=>tg[i]),{near:230,quiet:need.length<2&&r>0,match:(it,t)=>{const i=tg.indexOf(t);return bb[i].d===it.d},wrong:async(it,t)=>{const q=t.q;q.shake(.5);snd.fx('boing',{v:.2});g.say('똑같은 걸 찾아 줘!','Find the same one!')},line:r===0?['누가 무엇을 갖고 싶을까? 똑같은 걸 주자!','Who wants what? Give the same one!']:['이번엔 무엇일까? 똑같은 걸 주자!','What now? Give the same one!']}),h=e.item,t=e.target,i=tg.indexOf(t);left.splice(left.indexOf(h),1);need.splice(need.indexOf(i),1);g.say(h.d[0]+'!',h.d[1]+'!');await g.fly(h,t.getWorldPosition(new V3()).add(new V3(0,.2,1)),.3,.3);g.scene.remove(h);const o=h.d[2]();t.add(o);g.pop(o);snd.sparkle();g.puff('star',t,{n:6,size:.15,spread:.7});bb[i].off();gone(g,[bb[i]]);t.q.mood('happy');t.q.hop(1,.3);await g.wait(.5)}
    gone(g,left);await g.wait(.3)}
  await bye(g,L)}

T.game('pet3d',{name:'동물 꾸미기 가게',en:'Pet beauty shop',max:6,tour:1,look:{sky:['#E4DDF6','#FFF1F2']},
  build(g){shop(g);wide(g,0)},
  async play(g,lv){const [k,k2]=shuf(['bear','cat','pig','koala','dog']);
    const one=C.pickNew('pet'+lv,['bear','cat','pig','koala','dog']);
    if(lv===1)await wash(g,one);else if(lv===2)await trim(g);else if(lv===3)await paws(g,one);else if(lv===4)await makeup(g,one==='pig'?'cat':one);else if(lv===5)await style(g,one);else await two(g,k,k2)}});
M.PET={HEADS,HATS,NECKS,SKIRTS,GLASS,think,polka,poodle};
})();
