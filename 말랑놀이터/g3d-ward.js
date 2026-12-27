/* 말랑 놀이터 — 공주 옷방에 더하는 옷과 장식. u:1~3 이면 동전으로 여는 것(ward3d.js). 저장은 차례 번호로 하니 새 것은 늘 맨 뒤에 더하세요. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,P=M&&M.P3;if(!T||!C||!P||!P.H)return;
const {S,SHAPE,clay,TH,V3}=T,{bodice,bell,long,tutu,hem,sash,sleeves,pearls,around,belt,royal,gold,both,shoe,wing,cap,waves,strand,lathe}=P.H,F=v=>C.fab(v),PI=Math.PI,bow=P.bow;
const W=()=>clay('#FFFDF7',{rough:.5}),jw=c=>clay(c,{rough:.06,env:1.9}),ck=(k,m,at,o)=>S.cookie(k==='flower'?'flowerw':k,v=>SHAPE[k](v),.25,m,at,o);
const bowOn=(q,c,k,at,ry=0)=>{const w=bow(c);w.scale.setScalar(k);w.position.set(...at);w.rotation.y=ry;q.add(w);return w};
const petals=(q,c,n,r,y,s=.1)=>around(q,n,r,y,(g,i)=>{const cc=Array.isArray(c)?c[i%c.length]:c;for(let k=0;k<5;k++){const a=k/5*PI*2;S.ball(1,clay(cc),[Math.cos(a)*s*.62,Math.sin(a)*s*.62,.03],{to:g,s:[s*.5,s*.5,s*.25],cast:false})}S.ball(s*.36,clay('#FBD35E'),[0,0,.05],{to:g,cast:false})});

/* ---------- 드레스 ---------- */
const D=(ko,en,c,u,b)=>({n:[ko,en],c,u,b});
P.DRESS.push(
  D('솜사탕 드레스','cotton candy dress','o#F9A8CF#9CD4F7',0,(q,m)=>{bodice(q,m);S.ball(1,m,[0,-.1,0],{to:q.skirt,s:[.86,.62,.78]});for(let k=0;k<3;k++)hem(q,m,.62+k*.17,.2-k*.36,12+k*2,.2+k*.03);sash(q,'g#FFF8EE',1.2);sleeves(q,m,.21)}),
  D('유니콘 드레스','unicorn dress','go#CDB4F2#FBB8DA',1,(q,m)=>{bodice(q,m);long(q,m);around(q,7,.98,-.86,(g,i)=>ck('star',F('g'+C.RAIN[i][0]),[0,0,.08],{to:g,s:.14}));S.lathe('uhorn',[[.07,0],[.05,.12],[0,.3]],F('g#F7C948'),[0,.62,.34],{to:q.dress,r:[.5,0,0]});belt(q,F('g#F7C948'));sleeves(q,m,.2)}),
  D('인어 비늘 드레스','mermaid scale dress','go#57D0C0#8E7BE0',2,(q,m)=>{bodice(q,m);lathe('mer',[[.3,.5],[.42,.25],[.43,-.05],[.34,-.5],[.44,-.72],[.86,-1.0],[.82,-1.03]],m,q.skirt);for(let k=0;k<4;k++)for(let i=0;i<11;i++){const a=(i+k*.5)/11*PI*2,r=.45-k*.022;S.ball(1,F(k%2?'g#8E7BE0':'g#57D0C0'),[Math.cos(a)*r,.24-k*.18,Math.sin(a)*r*.88],{to:q.skirt,s:[.13,.12,.05],r:[0,-a+PI/2,0],cast:false})}for(let i=0;i<5;i++)S.ball(1,jw('#F9B6CF'),[(i-2)*.06,.5-Math.abs(i-2)*.015,.36],{to:q.dress,s:[.045,.12-Math.abs(i-2)*.015,.05],r:[0,0,-(i-2)*.28]});pearls(q,'#FFFDF7',.97,.26,14,.045)}),
  D('노을 드레스','sunset dress','o#F8A23F#E0559B',1,(q,m)=>{bodice(q,m);long(q,m);petals(q,['#FFF1D6','#FBD35E'],8,.94,-.74,.17);belt(q,gold());sleeves(q,m)}),
  D('딸기 우유 드레스','strawberry milk dress','o#F27FA6#FFF1F4',0,(q,m)=>{bodice(q,m);bell(q,m);around(q,7,.88,-.38,g=>{S.ball(1,clay('#EC5F66',{rough:.35}),[0,0,.05],{to:g,s:[.09,.115,.07],cast:false});S.ball(1,clay('#7DB86B'),[0,.1,.05],{to:g,s:[.08,.03,.06],cast:false})});hem(q,W(),1.03,-.7,20,.1);sash(q,'#FFFDF7');sleeves(q,W(),.18)}),
  D('분홍 체크 앞치마 드레스','pink checked dress','p#FFF4F7#F58CB4',0,(q,m)=>{bodice(q,m);bell(q,m);const w=W();S.ball(1,w,[0,-.12,.42],{to:q.skirt,s:[.42,.5,.42]});hem(q,w,1.03,-.7,18,.085);ck('heart',F('g#EE5F7B'),[0,-.05,.86],{to:q.skirt,s:.12});sash(q,'#F58CB4');sleeves(q,m,.19)}),
  D('파랑 체크 드레스','blue checked dress','p#F2FAFF#57A8E8',1,(q,m)=>{bodice(q,m);bell(q,m);hem(q,W(),1.03,-.7,20,.09);sash(q,'#EE5F5B');sleeves(q,W(),.2)}),
  D('꽃무늬 드레스','flower print dress','f#FFFDF7#F58CB4',0,(q,m)=>{bodice(q,m);bell(q,m);hem(q,clay('#F9B6CF'),1.03,-.7,20,.09);sash(q,'#8DC77F',1.2);sleeves(q,m,.2)}),
  D('하늘 꽃 드레스','sky flower dress','f#BFE6FA#FFFDF7',1,(q,m)=>{bodice(q,m);long(q,m);petals(q,'#FFFDF7',9,1.02,-.92,.16);belt(q,W());sleeves(q,m)}),
  D('꿀벌 드레스','bee dress','s#F7C948#5A4640',1,(q,m)=>{bodice(q,F('#5A4640'));S.ball(1,m,[0,-.1,0],{to:q.skirt,s:[.86,.66,.78]});hem(q,clay('#FFF3B8',{rough:1}),.68,-.58,14,.14);for(const s of[-1,1])S.ball(1,clay('#EAF6FD',{alpha:.75,rough:.1,env:1.4}),[.3*s,.72,-.42],{to:q.dress,s:[.3,.2,.04],r:[0,0,.5*s]});sleeves(q,F('#F7C948'))}),
  D('사탕 드레스','candy dress','s#FFFDF7#EE5F6B',1,(q,m)=>{bodice(q,m);bell(q,m);around(q,7,.96,-.5,(g,i)=>{const c=clay(C.RAIN[i][0],{rough:.15,env:1.3});S.ball(.12,c,[0,0,.06],{to:g,cast:false});for(const s of[-1,1])S.cone(.08,.12,c,[.17*s,0,.06],{to:g,r:[0,0,PI/2*s],cast:false})});sash(q,'#7ED9BE');sleeves(q,W(),.18)}),
  D('우주 드레스','space dress','go#4A4FA8#C45FC8',2,(q,m)=>{bodice(q,m);long(q,m);around(q,6,.86,-.5,(g,i)=>{if(i%2)ck('star',F('g#F7C948'),[0,0,.08],{to:g,s:.13});else{S.ball(.13,clay(['#F9A24F','#7ED9BE','#F58CB4'][i>>1]),[0,0,.08],{to:g,cast:false});S.ring(.2,.02,gold(),[0,0,.08],{to:g,r:[1.2,.3,0],cast:false})}});belt(q,F('g#FFF8EE'));sleeves(q,m)}),
  D('벚꽃 드레스','cherry blossom dress','o#FFFDF8#F9B6CF',1,(q,m)=>{bodice(q,m);long(q,m);petals(q,['#F9A8C6','#FBC9DA'],8,1,-.9,.18);petals(q,['#FBC9DA','#F9A8C6'],6,.74,-.4,.14);sleeves(q,m,.2)}),
  D('포도 주스 드레스','grape juice dress','o#CFA9F2#7A4FC0',0,(q,m)=>{bodice(q,m);S.ball(1,m,[0,-.12,0],{to:q.skirt,s:[.94,.66,.84]});hem(q,F('g#CDB4F2'),.76,-.56,16,.13);sash(q,'#8DC77F',1.3);sleeves(q,m,.2)}),
  D('레몬 라임 드레스','lemon lime dress','o#FBE04F#8BCF6B',0,(q,m)=>{bodice(q,m);bell(q,m);around(q,7,.96,-.46,g=>{S.cyl(.17,.17,.05,W(),[0,0,.02],{to:g,r:[PI/2-.4,0,0],cast:false});S.cyl(.14,.14,.06,clay('#FBE564'),[0,0,.03],{to:g,r:[PI/2-.4,0,0],cast:false})});sleeves(q,m)}),
  D('바다 물결 드레스','ocean wave dress','go#A6E4F5#3F7FD0',1,(q,m)=>{bodice(q,m);long(q,m);for(let k=0;k<3;k++)around(q,11,.6+k*.19,-.12-k*.34,g=>S.arc(.15,.035,PI,W(),[0,0,.04],{to:g,cast:false}),k*.5);pearls(q,'#FFFDF7',.96,.3,13,.05);sleeves(q,m)}),
  D('오로라 드레스','aurora dress','go#7ED9BE#B48AE8',2,(q,m)=>{bodice(q,m);long(q,m);tutu(q,F('g#CDB4F2'),F('g#A5E3CB'),2);belt(q,F('g#FFF8EE'));ck('star',F('g#F7C948'),[0,.5,.38],{to:q.dress,s:.14});sleeves(q,F('g#A5E3CB'),.2)}),
  D('나비 발레복','butterfly tutu','go#F58CB4#F7C948',1,(q,m)=>{bodice(q,m);tutu(q,m,F('g#FFF8EE'),4);if(q.legs)q.legs.forEach(l=>S.caps(.14,.72,clay('#FFF1F5'),[0,-.5,0],{to:l}));for(const s of[-1,1])S.ball(1,F('g#B48AE8'),[.14*s,.56,.36],{to:q.dress,s:[.14,.12,.03],r:[0,0,.4*s],cast:false})}),
  D('초콜릿 드레스','chocolate dress','d#8A5A44#F9C6DA',1,(q,m)=>{bodice(q,m);bell(q,m);const c=clay('#F9C6DA',{rough:.3});around(q,13,.55,.12,(g,i)=>S.caps(.1,.12+(i%3)*.1,c,[0,-.06*(i%3),0],{to:g,cast:false}));ck('heart',F('g#EE5F7B'),[0,.5,.38],{to:q.dress,s:.14});sleeves(q,c,.18)}),
  D('별 요정 드레스','star fairy dress','t#3A4690#F7C948',1,(q,m)=>{bodice(q,m);bell(q,m);hem(q,F('g#F7C948'),1.03,-.7,22,.08);belt(q,F('g#F7C948'));sleeves(q,F('g#F7C948'),.18)}),
  Object.assign(royal(['솜사탕 여왕 드레스','cotton candy gown'],'go#F9A8CF#9CD4F7','#EE6F92','#FFFDF8','#57A8E8'),{u:2}),
  Object.assign(royal(['오로라 여왕 드레스','aurora gown'],'go#7ED9BE#B48AE8','#8F6AD0','#F6FFFA','#F58CB4'),{u:3}),
  Object.assign(royal(['루비 여왕 드레스','ruby gown'],'g#D6304A','#F7C948','#FFF4F4','#FFFDF7'),{u:2}),
  Object.assign(royal(['별밤 여왕 드레스','starry gown'],'go#2F3B7A#8F5FD0','#F7C948','#EDE9FF','#57A8E8'),{u:3})
);

/* ---------- 머리 ---------- */
const lk=(q,m,p,r,o)=>S.lock(p,r,m,Object.assign({to:q.hair,root:.75,tip:.16,flat:.8,n:20},o));
P.HAIR.push(
  D('인어 머리','mermaid hair','go#57D0C0#8E7BE0',2,(q,m)=>{cap(q,m);waves(q,m,15,1.95,.22,.14);ck('star',jw('#F9A24F'),[.6,.46,.38],{to:q.hair,s:.15,r:[0,.7,0]});for(let i=0;i<4;i++)S.ball(.05,jw('#FFFDF7'),[.44+i*.1,.62-i*.09,.42-i*.05],{to:q.hair})}),
  D('솜사탕 양갈래','cotton candy pigtails','o#F9A8CF#9CD4F7',1,(q,m)=>{cap(q,m);for(const s of[-1,1]){S.ring(.14,.06,F('g#F7C948'),[.74*s,.24,-.14],{to:q.hair,r:[0,PI/2,0]});for(let i=0;i<9;i++)S.ball(.25-Math.abs(i-3)*.018,m,[(1+Math.sin(i*1.9)*.13)*s,.2-i*.13,-.12+Math.cos(i*2.4)*.13],{to:q.hair})}}),
  D('양쪽 땋은 머리','two braids','#B5533C',0,(q,m)=>{cap(q,m);S.ball(1,m,[0,-.02,-.34],{to:q.hair,s:[.7,.55,.44]});for(const s of[-1,1]){for(let i=0;i<6;i++)S.ball(1,m,[(.72+i*.012)*s,-.22-i*.21,.02+i*.02],{to:q.hair,s:[.18-i*.012,.15,.17-i*.01],r:[0,0,(i%2?.35:-.35)*s]});bowOn(q.hair,'#F58CB4',.42,[.78*s,-1.48,.2])}}),
  D('꼬불꼬불 머리','curly hair','#6B4634',0,(q,m)=>{cap(q,m);for(let i=0;i<34;i++){const a=(i/33-.5)*4.1,y=.62-(i%5)*.27;S.ball(.24,m,[Math.sin(a)*.8,y,-Math.cos(a)*.56-.14],{to:q.hair})}for(let i=0;i<9;i++){const a=(i-4)*.36;S.ball(.2,m,[Math.sin(a)*.62,.86-Math.abs(i-4)*.05,.2-Math.abs(a)*.1],{to:q.hair})}}),
  D('반짝 금빛 긴 머리','long golden hair','g#F3CB62',1,(q,m)=>{cap(q,m);waves(q,m,15,2.1,.21,.05);S.arc(.72,.045,PI,F('g#F58CB4'),[0,.28,.12],{to:q.hair,r:[-.2,0,0]})}),
  D('분홍 단발머리','pink bob hair','o#F9A8CF#EE6F92',1,(q,m)=>{P.HAIR[4].b(q,m);bowOn(q.hair,'g#FFF8EE',.62,[.5,.62,.36],.6)}),
  D('반만 묶은 머리','half-up hair','#C98A4B',0,(q,m)=>{cap(q,m);waves(q,m,13,1.55,.2,.12);S.ball(.27,m,[0,.84,-.4],{to:q.hair});bowOn(q.hair,'g#EE5F6B',.8,[0,.66,-.36])}),
  D('보라 물결 머리','purple wavy hair','g#B48AE8',1,(q,m)=>{cap(q,m);waves(q,m,14,1.8,.22,.16);for(let i=0;i<5;i++){const a=(i-2)*.42;ck('flower',clay(['#FFFDF7','#FBD35E','#F9B6CF'][i%3]),[Math.sin(a)*.72,.64-Math.abs(i-2)*.08,.44-Math.abs(a)*.16],{to:q.hair,s:.1,r:[-.4,a,0]})}}),
  D('무지개 양갈래','rainbow pigtails','#FFF1F6',2,(q,m)=>{cap(q,m);for(const s of[-1,1]){S.ring(.14,.06,F('g#F7C948'),[.74*s,.22,-.12],{to:q.hair,r:[0,PI/2,0]});C.RAIN.forEach((c,i)=>{const h=F(c[0]),z=(i-3)*.085;S.lock([[.72*s,.2,-.12],[1.06*s,.32,-.12+z],[(1.26-Math.abs(i-3)*.02)*s,-.2,-.08+z*1.7],[1.08*s,-.66,-.05+z*1.5],[1.26*s,-1.05,.02+z]],.13,h,{to:q.hair,tip:.12})})}}),
  D('인형 머리','doll curls','#E8B45C',1,(q,m)=>{cap(q,m);S.ball(1,m,[0,-.02,-.34],{to:q.hair,s:[.72,.55,.44]});for(let i=0;i<9;i++){const a=(i/8-.5)*2.9,x=Math.sin(a)*.76,z=-Math.cos(a)*.5-.08;for(let k=0;k<5;k++)S.ring(.13-k*.008,.075,m,[x*(1+k*.03),-.1-k*.2,z],{to:q.hair,r:[PI/2+.25,0,0]})}bowOn(q.hair,'#EE5F6B',.9,[0,.86,.1])})
);

/* ---------- 왕관과 머리 장식 ---------- */
const O=(ko,en,u,b)=>({n:[ko,en],u,b}),band=(q,m)=>S.arc(.72,.045,PI,m,[0,-.6,0],{to:q.crown});
P.CROWN.push(
  O('하트 왕관','heart crown',0,q=>{const m=F('g#F58CB4');S.ring(.38,.05,m,[0,.02,0],{to:q.crown,r:[PI/2,0,0]});for(let i=0;i<6;i++){const a=i/6*PI*2+PI/2;ck('heart',m,[Math.cos(a)*.38,.2,Math.sin(a)*.38],{to:q.crown,s:.13,r:[0,PI/2-a,0]})}}),
  O('공주 티아라','princess tiara',1,q=>{const m=F('g#E3EAF5');for(let i=0;i<25;i++){const t=i/24-.5;S.ball(.04,m,[Math.sin(t*2.6)*.6,-.03-Math.abs(t)*.26,Math.cos(t*2.6)*.42],{to:q.crown})}for(let i=0;i<15;i++){const t=i/14-.5,k=1-Math.abs(t)*2;S.caps(.026,.1+k*.32,m,[Math.sin(t*2.6)*.6,.02+k*.18-Math.abs(t)*.24,Math.cos(t*2.6)*.42],{to:q.crown});S.ball(.045+.02*k,jw(i%2?'#F9B6CF':'#A6DAF5'),[Math.sin(t*2.6)*.61,.14+k*.4-Math.abs(t)*.24,Math.cos(t*2.6)*.43],{to:q.crown})}ck('heart',jw('#F2608A'),[0,.3,.48],{to:q.crown,s:.1})}),
  O('딸기 머리핀','strawberry clip',0,q=>{const b=C.THING.strawberry();b.scale.setScalar(.5);b.position.set(.5,-.1,.3);b.rotation.z=-.4;q.crown.add(b);bowOn(q.crown,'#FFFDF7',.6,[.45,.18,.36],.4)}),
  O('나비 머리핀','butterfly clip',0,q=>{const w=S.group([.5,.02,.34],q.crown);w.rotation.set(-.2,.5,-.25);for(const s of[-1,1]){S.ball(1,F('go#CDB4F2#FBB8DA'),[.2*s,.1,0],{to:w,s:[.21,.18,.05],r:[0,0,.4*s]});S.ball(1,F('g#8CCBF2'),[.15*s,-.13,0],{to:w,s:[.14,.13,.05]})}S.caps(.04,.26,gold(),[0,0,.03],{to:w})}),
  O('곰 귀 머리띠','bear ears',0,q=>{const m=clay('#A9713F',{rough:.9});band(q,m);for(const s of[-1,1]){S.ball(1,m,[.46*s,.14,0],{to:q.crown,s:[.22,.22,.12]});S.ball(1,clay('#F3D3AE'),[.46*s,.14,.08],{to:q.crown,s:[.12,.12,.06]})}}),
  O('유니콘 머리띠','unicorn band',1,q=>{const m=F('g#FFF8EE');band(q,m);S.lathe('uhn',[[.12,0],[.09,.22],[.05,.42],[0,.6]],F('g#F7C948'),[0,.1,.08],{to:q.crown,r:[.14,0,0]});for(const s of[-1,1])S.cone(.11,.26,m,[.4*s,.16,0],{to:q.crown,r:[0,0,-.35*s],s:[1,1,.5]});['#F58CB4','#FBD35E','#8CCBF2','#B48AE8'].forEach((c,i)=>ck('flower',clay(c),[(i-1.5)*.22,.1-Math.abs(i-1.5)*.03,.14],{to:q.crown,s:.11}))}),
  O('조개 왕관','seashell crown',1,q=>{S.ring(.4,.045,F('g#7ED9BE'),[0,0,0],{to:q.crown,r:[PI/2,0,0]});for(let k=0;k<5;k++){const t=(k-2)*.55,h=S.group([Math.sin(t)*.4,.12,Math.cos(t)*.4],q.crown);h.rotation.y=t;const c=jw(k%2?'#A6DAF5':'#F9B6CF');for(let i=0;i<5;i++)S.ball(1,c,[(i-2)*.055,.08-Math.abs(i-2)*.02,0],{to:h,s:[.045,.16-Math.abs(i-2)*.02,.05],r:[0,0,-(i-2)*.28]})}S.ball(.1,jw('#FFFDF7'),[0,.38,.4],{to:q.crown})}),
  O('꽃 달린 큰 모자','big flower hat',1,q=>{const m=clay('#FBE3B4',{rough:.9}),h=S.group([0,.02,-.04],q.crown);h.rotation.x=-.16;S.cyl(1.02,1.06,.08,m,[0,0,0],{to:h});S.ball(1,m,[0,.04,0],{to:h,s:[.6,.44,.6]});S.cyl(.62,.64,.13,F('#F58CB4'),[0,.1,0],{to:h});['#F58CB4','#FFFDF7','#B48AE8'].forEach((c,i)=>ck('flower',clay(c),[.2+i*.17,.2-i*.05,.6-i*.16],{to:h,s:.15,r:[-.2,.3+i*.3,0]}))}),
  O('생일 고깔모자','birthday hat',0,q=>{S.cone(.36,.86,F('s#FFFDF7#57A8E8'),[0,.32,-.02],{to:q.crown,r:[-.12,0,0]});S.ball(.12,F('g#F58CB4'),[0,.76,-.08],{to:q.crown});S.ring(.35,.05,clay('#FFFDF7',{rough:1}),[0,-.08,.03],{to:q.crown,r:[PI/2-.12,0,0]})}),
  O('하늘 리본','sky blue ribbon',0,q=>bowOn(q.crown,'g#8CCBF2',1.6,[0,.12,.16])),
  O('물방울 리본','polka dot ribbon',0,q=>bowOn(q.crown,'d#EE5F6B#FFFDF7',1.6,[0,.12,.16])),
  O('체크 리본','checked ribbon',0,q=>bowOn(q.crown,'p#FFF4F7#F58CB4',1.6,[0,.12,.16])),
  O('무지개 왕관','rainbow crown',2,q=>{S.ring(.4,.06,F('g#FFF8EE'),[0,0,0],{to:q.crown,r:[PI/2,0,0]});for(let i=0;i<14;i++){const a=i/14*PI*2+PI/2,m=F('g'+C.RAIN[i%7][0]);S.cone(.085,.3+(i%2)*.1,m,[Math.cos(a)*.39,.16+(i%2)*.05,Math.sin(a)*.39],{to:q.crown});if(i%2)S.ball(.055,jw('#FFFDF7'),[Math.cos(a)*.39,.44,Math.sin(a)*.39],{to:q.crown})}}),
  O('구름 머리띠','cloud band',0,q=>{const m=clay('#FFFFFF',{rough:1});band(q,clay('#A6DAF5'));for(let i=0;i<9;i++){const t=(i-4)*.3;S.ball(.16+(i%2)*.04,m,[Math.sin(t)*.66,Math.cos(t)*.66-.54,.02],{to:q.crown})}ck('star',F('g#F7C948'),[.2,.24,.18],{to:q.crown,s:.12})}),
  O('여왕님 왕관',"queen's crown",3,q=>{const m=F('g#F7C948');S.cyl(.43,.4,.2,m,[0,.05,0],{to:q.crown});S.ball(1,clay('#D6304A',{rough:.9}),[0,.22,0],{to:q.crown,s:[.36,.3,.36]});for(let i=0;i<4;i++)S.arc(.38,.05,PI,m,[0,.14,0],{to:q.crown,r:[0,i*PI/4,0]});S.ball(.1,m,[0,.58,0],{to:q.crown});ck('star',m,[0,.76,0],{to:q.crown,s:.14});for(let i=0;i<12;i++){const a=i/12*PI*2;S.ball(.05,jw(['#EE5F6B','#57A8E8','#6CC070'][i%3]),[Math.cos(a)*.43,.05,Math.sin(a)*.43],{to:q.crown})}for(let i=0;i<18;i++){const a=i/18*PI*2;S.ball(.07,clay('#FFFFFF',{rough:1}),[Math.cos(a)*.42,-.06,Math.sin(a)*.42],{to:q.crown})}}),
  O('토끼 모자','bunny hat',1,q=>{const m=clay('#FFFFFF',{rough:1});S.ball(1,m,[0,-.28,-.12],{to:q.crown,s:[.84,.62,.76]});for(const s of[-1,1]){S.caps(.14,.5,m,[.26*s,.6,-.06],{to:q.crown,r:[0,0,-.18*s],s:[1,1,.6]});S.caps(.07,.38,clay('#F9B6CF'),[.26*s,.6,.02],{to:q.crown,r:[0,0,-.18*s],s:[1,1,.5]})}})
);

/* ---------- 신발 ---------- */
P.SHOES.push(
  O('인어 구두','mermaid shoes',1,q=>both(q,s=>{shoe(s,F('go#57D0C0#8E7BE0'));for(let i=0;i<5;i++)S.ball(1,jw('#F9B6CF'),[(i-2)*.05,.12-Math.abs(i-2)*.012,.22],{to:s,s:[.035,.075,.03],r:[0,0,-(i-2)*.3]})})),
  O('하트 부츠','heart boots',0,q=>both(q,s=>{const m=F('#F58CB4');shoe(s,m,1.08);S.cyl(.2,.165,.5,m,[0,.25,-.04],{to:s});ck('heart',F('g#FFF8EE'),[0,.3,.15],{to:s,s:.1});S.ring(.2,.05,W(),[0,.5,-.04],{to:s,r:[PI/2,0,0]})})),
  O('나비 구두','butterfly shoes',0,q=>both(q,s=>{shoe(s,F('g#CDB4F2'));for(const e of[-1,1])S.ball(1,F('g#F7C948'),[.09*e,.14,.2],{to:s,s:[.09,.075,.03],r:[-.4,0,.5*e]})})),
  O('딸기 구두','strawberry shoes',0,q=>both(q,s=>{shoe(s,F('d#EC5F66#FFE9A8'));S.ball(1,clay('#7DB86B'),[0,.1,.16],{to:s,s:[.12,.035,.12]})})),
  O('솜사탕 부츠','cotton candy boots',1,q=>both(q,s=>{const m=F('o#F9A8CF#9CD4F7');shoe(s,m,1.08);S.cyl(.2,.17,.46,m,[0,.24,-.04],{to:s});for(let i=0;i<8;i++){const a=i/8*PI*2;S.ball(.09,clay('#FFFFFF',{rough:1}),[Math.cos(a)*.18,.48,-.04+Math.sin(a)*.18],{to:s})}})),
  O('곰 슬리퍼','bear slippers',0,q=>both(q,s=>{const m=clay('#C08A55',{rough:1});S.ball(1,m,[0,.02,.08],{to:s,s:[.22,.17,.32]});for(const e of[-1,1]){S.ball(.075,m,[.13*e,.17,.14],{to:s});S.ball(.02,clay(C.INK),[.06*e,.09,.36],{to:s})}S.ball(1,clay('#F3D3AE'),[0,.03,.36],{to:s,s:[.08,.06,.05]});S.ball(.025,clay(C.INK),[0,.05,.41],{to:s})})),
  O('롤러스케이트','roller skates',2,q=>both(q,s=>{const m=F('g#FFF8EE');shoe(s,m,1.05);S.cyl(.18,.165,.36,m,[0,.19,-.05],{to:s});for(const y of[0,1])S.caps(.018,.16,clay('#F58CB4'),[0,.16+y*.1,.1],{to:s,r:[0,0,PI/2]});for(const x of[-1,1])for(const z of[-.1,.2])S.cyl(.075,.075,.07,clay(x*z>0?'#57A8E8':'#F58CB4',{rough:.25}),[.1*x,-.18,z],{to:s,r:[0,0,PI/2]})})),
  O('눈꽃 부츠','snow boots',0,q=>both(q,s=>{const m=F('g#A6DAF5');shoe(s,m,1.1);S.cyl(.2,.17,.44,m,[0,.22,-.04],{to:s});for(let i=0;i<9;i++){const a=i/9*PI*2;S.ball(.08,clay('#FFFFFF',{rough:1}),[Math.cos(a)*.19,.45,-.04+Math.sin(a)*.19],{to:s})}for(let i=0;i<3;i++)S.caps(.012,.15,W(),[0,.24,.16],{to:s,r:[0,0,i*PI/3],cast:false})})),
  O('별 샌들','star sandals',0,q=>both(q,s=>{S.box(.3,.07,.56,F('g#F7C948'),[0,-.1,.05],{to:s,round:.03});S.arc(.16,.035,PI,clay('#F58CB4'),[0,-.06,.14],{to:s});ck('star',F('g#8CCBF2'),[0,.11,.2],{to:s,s:.1})})),
  O('구름 신발','cloud shoes',1,q=>both(q,s=>{const m=clay('#FFFFFF',{rough:1});for(let i=0;i<7;i++){const a=i/7*PI*2;S.ball(.13,m,[Math.cos(a)*.12,0,.06+Math.sin(a)*.2],{to:s})}S.ball(1,F('#A6DAF5'),[0,.08,0],{to:s,s:[.13,.08,.16]})})),
  O('무지개 구두','rainbow shoes',1,q=>both(q,s=>{C.RAIN.forEach((c,i)=>S.ball(1,F('g'+c[0]),[0,0,.27-i*.073],{to:s,s:[.1+Math.sin((i+1)/8*PI)*.075,.1+Math.sin((i+1)/8*PI)*.03,.055]}));S.box(.27,.06,.5,W(),[0,-.1,.05],{to:s,round:.03})})),
  O('여왕님 구두',"queen's shoes",2,q=>both(q,s=>{shoe(s,F('g#D6304A'),1.05);S.ring(.1,.03,F('g#F7C948'),[0,.1,.2],{to:s,r:[-.6,0,0]});S.ball(.055,jw('#57A8E8'),[0,.115,.21],{to:s});S.box(.12,.2,.1,F('g#F7C948'),[0,-.14,-.16],{to:s,round:.03})}))
);

/* ---------- 손에 드는 것 ---------- */
const stick=(q,m,l=.9,y=.2)=>S.cyl(.03,.03,l,m,[0,y,0],{to:q.handR});
P.HAND.push(
  O('요술 거울','magic mirror',0,q=>{stick(q,gold(),.4,.08);S.ball(1,F('g#F7C948'),[0,.56,0],{to:q.handR,s:[.3,.34,.05]});S.ball(1,clay('#DDF1FB',{rough:.03,env:1.8}),[0,.56,.03],{to:q.handR,s:[.23,.27,.05]});ck('heart',jw('#F2608A'),[0,.92,.02],{to:q.handR,s:.09})}),
  O('공주 양산','princess parasol',1,q=>{stick(q,W(),1.5,.5);S.lathe('para',[[0,.5],[.4,.4],[.72,.1],[.7,.08],[.36,.32],[0,.4]],F('p#FFF4F7#F58CB4'),[0,.86,0],{to:q.handR});for(let i=0;i<16;i++){const a=i/16*PI*2;S.ball(.055,W(),[Math.cos(a)*.72,.95,Math.sin(a)*.72],{to:q.handR,cast:false})}S.ball(.06,gold(),[0,1.4,0],{to:q.handR})}),
  O('솜사탕','cotton candy',0,q=>{S.cone(.06,.6,W(),[0,.15,0],{to:q.handR,r:[PI,0,0]});const m=clay('#F9B6D6',{rough:1}),n=clay('#BFE3F9',{rough:1});for(let i=0;i<13;i++){const a=i*2.4,y=.5+(i/13)*.55,r=.24*Math.sin((i+1.4)/14*PI);S.ball(.19,i%3?m:n,[Math.cos(a)*r,y,Math.sin(a)*r],{to:q.handR})}}),
  O('빨간 장미','red rose',0,q=>{stick(q,clay('#6DAE5E'),.7,.15);for(let i=0;i<7;i++){const a=i*2.1,r=.05+i*.018;S.ball(1,clay(i%2?'#E0455A':'#EE5F6B',{rough:.6}),[Math.cos(a)*r,.58-i*.012,Math.sin(a)*r],{to:q.handR,s:[.11,.12,.07],r:[0,-a+PI/2,0]})}for(const s of[-1,1])S.ball(1,clay('#7DB86B'),[.12*s,.2+s*.05,0],{to:q.handR,s:[.12,.05,.03],r:[0,0,.5*s]})}),
  O('아기 곰인형','teddy bear',1,q=>{const m=clay('#C98F5E',{rough:1}),h=S.group([0,.05,.1],q.handR);S.ball(1,m,[0,0,0],{to:h,s:[.2,.22,.17]});S.ball(.2,m,[0,.34,0],{to:h});for(const s of[-1,1]){S.ball(.08,m,[.15*s,.5,0],{to:h});S.ball(.085,m,[.2*s,.08,.06],{to:h});S.ball(.095,m,[.13*s,-.2,.08],{to:h});S.ball(.022,clay(C.INK),[.07*s,.38,.185],{to:h})}S.ball(1,clay('#F3D9B8'),[0,.3,.17],{to:h,s:[.08,.06,.05]});bowOn(h,'#EE5F6B',.3,[0,.16,.17])}),
  O('아이스크림','ice cream',0,q=>{S.cone(.17,.46,F('p#E9B877#C98A4B'),[0,.22,0],{to:q.handR,r:[PI,0,0]});['#F9B6CF','#FFF1D6','#A5E3CB'].forEach((c,i)=>S.ball(.19-i*.02,clay(c,{rough:.7}),[0,.52+i*.22,0],{to:q.handR}));S.ball(.06,jw('#EE4F5B'),[0,1.15,0],{to:q.handR})}),
  O('반짝 마이크','sparkly microphone',0,q=>{S.cyl(.07,.05,.5,F('g#F58CB4'),[0,.15,0],{to:q.handR});S.ball(.16,F('g#E3EAF5'),[0,.5,0],{to:q.handR});S.ring(.1,.03,gold(),[0,.4,0],{to:q.handR,r:[PI/2,0,0]})}),
  O('별 등불','star lantern',1,q=>{S.arc(.16,.02,PI,gold(),[0,.02,0],{to:q.handR});S.cyl(.2,.2,.05,gold(),[0,-.04,0],{to:q.handR});S.cyl(.17,.17,.36,clay('#FFF3C4',{alpha:.6,glow:'#C98A20',glowI:.6}),[0,-.25,0],{to:q.handR});ck('star',clay('#FBE08C',{glow:'#A07A00',glowI:.9}),[0,-.25,0],{to:q.handR,s:.13});S.cyl(.2,.2,.05,gold(),[0,-.46,0],{to:q.handR})}),
  O('유니콘 풍선','unicorn balloon',2,q=>{S.cyl(.012,.012,1.2,W(),[.1,.6,0],{to:q.handR,r:[0,0,-.12]});const h=S.group([.2,1.55,0],q.handR),m=clay('#FFFDF9',{rough:.15,env:1});S.ball(1,m,[0,0,0],{to:h,s:[.32,.36,.2]});S.ball(1,clay('#F9C6DA',{rough:.15}),[-.1,-.2,.08],{to:h,s:[.2,.15,.15]});S.cone(.06,.28,F('g#F7C948'),[-.02,.44,0],{to:h});for(let i=0;i<4;i++)S.ball(.13,clay(['#F58CB4','#FBD35E','#8CCBF2','#B48AE8'][i]),[.27,.26-i*.17,-.03],{to:h});S.ball(.035,clay(C.INK),[-.1,.05,.19],{to:h})}),
  O('과일 바구니','fruit basket',0,q=>{S.arc(.27,.03,PI,clay('#C98A4B'),[0,-.22,0],{to:q.handR});S.lathe('fbk',[[0,-.26],[.2,-.26],[.3,0],[.27,.02],[0,-.02]],F('p#E9B877#C98A4B'),[0,-.26,0],{to:q.handR});['#EE5F5B','#F8953F','#A070D6','#8DC77F','#EE5F5B'].forEach((c,i)=>S.ball(.1,clay(c,{rough:.3}),[Math.cos(i*1.25)*.14,-.2,Math.sin(i*1.25)*.14],{to:q.handR}))}),
  O('눈꽃 지팡이','snowflake wand',1,q=>{stick(q,F('g#A6DAF5'),1,.25);const h=S.group([0,.92,0],q.handR);for(let i=0;i<3;i++)S.caps(.035,.5,F('g#E3F4FF'),[0,0,0],{to:h,r:[0,0,i*PI/3]});for(let i=0;i<6;i++){const a=i*PI/3+PI/6;S.ball(.05,jw('#8CCBF2'),[Math.cos(a)*.17,Math.sin(a)*.17,0],{to:h})}S.ball(.07,jw('#FFFDF7'),[0,0,.03],{to:h})}),
  O('하트 요술봉','heart wand',0,q=>{stick(q,F('s#FFFDF7#F58CB4'),1,.25);ck('heart',F('go#F58CB4#F7C948'),[0,.95,0],{to:q.handR,s:[.28,.28,.5]});for(const s of[-1,1])S.ball(1,W(),[.36*s,.98,-.02],{to:q.handR,s:[.14,.08,.03],r:[0,0,.4*s]})})
);

/* ---------- 날개와 망토 ---------- */
P.BACK.push(
  O('잠자리 날개','dragonfly wings',0,q=>wing(q,(w,s)=>{const m=clay('#C9EEF6',{alpha:.62,rough:.05,env:1.8,side:TH.DoubleSide});for(const[y,r,l]of[[.42,.32,.85],[.05,-.12,.78]]){S.ball(1,m,[l*.86*s,y+r*.7,0],{to:w,s:[l*.8,.17,.025],r:[0,0,r*s]});S.ball(.05,F('g#57D0C0'),[l*1.5*s,y+r*1.3,.02],{to:w})}})),
  O('하트 날개','heart wings',0,q=>wing(q,(w,s)=>{ck('heart',F('g#F58CB4'),[.62*s,.18,0],{to:w,s:[.56,.56,.2],r:[0,0,.5*s]});ck('heart',F('g#FFF8EE'),[.62*s,.2,.05],{to:w,s:[.3,.3,.15],r:[0,0,.5*s]})})),
  O('솜사탕 날개','cotton candy wings',1,q=>wing(q,(w,s)=>{const a=clay('#F9B6D6',{rough:1}),b=clay('#BFE3F9',{rough:1});for(let i=0;i<9;i++)S.ball(.26-i*.012,i%2?a:b,[(.24+(i%5)*.23)*s,(i<5?.46:.02)+Math.sin((i%5)*.9)*.18,-.02],{to:w,s:null})})),
  O('유니콘 날개','unicorn wings',2,q=>wing(q,(w,s)=>{['g#F58CB4','g#F7C948','g#7ED9BE','g#8CCBF2','g#B48AE8'].forEach((c,k)=>{for(let i=0;i<4;i++)S.ball(1,F(c),[(.3+i*.27-k*.02)*s,.62-k*.2-i*.02+Math.sin(i*.9)*.14,-.02+k*.02],{to:w,s:[.12,.3,.05],r:[0,0,(.45+i*.15)*s]})})})),
  O('아기 용 날개','baby dragon wings',1,q=>wing(q,(w,s)=>{const m=F('g#7ED9BE');for(let i=0;i<4;i++){S.caps(.045,.85-i*.12,clay('#3FA98E'),[(.42+i*.02)*s,.5-i*.27,0],{to:w,r:[0,0,(1.05+i*.33)*-s]});S.ball(1,m,[(.5-i*.03)*s,.34-i*.24,-.02],{to:w,s:[.44-i*.05,.2,.03],r:[0,0,(.5-i*.34)*s]})}})),
  O('나뭇잎 날개','leaf wings',0,q=>wing(q,(w,s)=>{[[.62,.5,.6,.55],[.6,-.08,.52,-.1],[.44,-.5,.36,-.7]].forEach(([x,y,l,r],i)=>{S.ball(1,clay(['#8DC77F','#A9D98F','#6DAE5E'][i]),[x*s,y,0],{to:w,s:[l,.2,.04],r:[0,0,r*s]});S.caps(.018,l*1.4,clay('#F2F7D8'),[x*s,y,.04],{to:w,r:[0,0,PI/2+r*s],cast:false})})})),
  O('별빛 망토','starlight cape',1,q=>{S.lathe('cape',[[.3,.32],[.44,.0],[.62,-.8],[.86,-1.72],[.83,-1.74]],F('go#4A4FA8#C45FC8'),[0,0,-.05],{to:q.back,s:[1.06,1,.42]});S.ring(.32,.05,gold(),[0,.3,.24],{to:q.back,r:[PI/2,0,0]});for(let i=0;i<8;i++)ck('star',F('g#F7C948'),[((i%2)*2-1)*(.2+(i>>1)*.09),-.1-(i>>1)*.42,-.34-(i>>1)*.05],{to:q.back,s:.1,r:[0,PI,0],cast:false})}),
  O('벚꽃 망토','blossom cape',1,q=>{S.lathe('cape',[[.3,.32],[.44,.0],[.62,-.8],[.86,-1.72],[.83,-1.74]],F('o#FFFDF8#F9B6CF'),[0,0,-.05],{to:q.back,s:[1.06,1,.42]});for(let i=0;i<9;i++){const a=(i/8-.5)*3;ck('flower',clay(i%2?'#F9A8C6':'#FFFDF7'),[Math.sin(a)*.4,.24,.24+Math.cos(a)*.3],{to:q.back,s:.12,r:[0,a,0]})}}),
  O('토끼 가방','bunny backpack',0,q=>{const m=clay('#FFFFFF',{rough:1});S.ball(1,m,[0,-.05,-.28],{to:q.back,s:[.44,.42,.26]});for(const s of[-1,1]){S.caps(.1,.42,m,[.2*s,.52,-.26],{to:q.back,r:[0,0,-.15*s],s:[1,1,.6]});S.caps(.045,.5,clay('#F9B6CF'),[.24*s,.05,.24],{to:q.back})}}),
  O('공작 날개','peacock tail',2,q=>{const G=S.group([0,-.1,-.12],q.back);for(let k=0;k<2;k++)for(let i=0;i<9-k*2;i++){const a=(i/(8-k*2)-.5)*2.7,r=1.02-k*.34;S.ball(1,F(k?'g#57D0C0':'g#2FA8A0'),[Math.sin(a)*r*.62,Math.cos(a)*r*.62,k*.04],{to:G,s:[.11,r*.5,.03],r:[0,0,-a]});S.ball(1,F('g#57A8E8'),[Math.sin(a)*r,Math.cos(a)*r,.04+k*.04],{to:G,s:[.12,.15,.03],r:[0,0,-a],cast:false});S.ball(1,F('g#F7C948'),[Math.sin(a)*r,Math.cos(a)*r,.07+k*.04],{to:G,s:[.055,.07,.03],r:[0,0,-a],cast:false})}})
);
/* 원래 있던 것 가운데 특별한 것도 동전으로 */
const U={DRESS:{'공작 드레스':1,'금빛 여왕 드레스':1,'무지개 여왕 드레스':2},CROWN:{'눈꽃 왕관':1},BACK:{'금빛 망토':1}};
for(const k in U)P[k].forEach(d=>{const n=U[k][d.n[0]];if(n)d.u=n});
P.CAT.forEach(([k,L])=>L.forEach(d=>{d.cat=k}));
})();
