/* 말랑 놀이터 3D 놀이 — 동물 병원(doctor3d). 단계마다 아픈 곳과 치료가 다릅니다. (window.ML.DOC)
   1 이마가 쿵(약 · 반창고) · 2 콜록콜록 감기(체온계 · 콧물 · 물약 · 이불) · 3 이가 아야(충치 벌레 · 칫솔 · 물)
   4 배가 꾸룩(엑스레이 · 배 속에서 꺼내기) · 5 눈 검사(그림판 · 안경) · 6 다리가 아야(뼈 맞추기 · 깁스 · 꾸미기) · 7 튼튼 검진(키 · 몸무게 · 예방주사)
   무섭지 않게: 우는 얼굴은 잠깐이고, 주사는 콕 한 번에 "따끔! 끝!". 의사는 언제나 아이입니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.S5||!M.S6)return;
const {S,SHAPE,clay,tex,TH,V3,snd,lerp,clamp}=T,{guest,bite,NAME}=M.S5,PI=Math.PI,G0=()=>new TH.Group(),rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const bat=w=>!!((w.charCodeAt(w.length-1)-44032)%28),steel=()=>clay('#BAC3D0',{rough:.25,env:1}),white=()=>clay('#FFFDF9',{rough:.5});
const WHO=['bear','cat','dog','pig','koala'],nmOf=k=>(NAME[k]||{pig:['돼지'],koala:['코알라']}[k]||['친구'])[0],iga=k=>nmOf(k)+(bat(nmOf(k))?'이':'가');
const at=(o,x,y,z)=>o.localToWorld(new V3(x,y,z));

/* ---------- 병원 물건 ---------- */
const scope=()=>{const st=G0();S.cyl(.34,.34,.16,steel(),[0,0,0],{to:st,r:[PI/2,0,0]});S.cyl(.24,.24,.18,clay('#F9C6D0'),[0,0,.02],{to:st,r:[PI/2,0,0]});S.tube([[0,.3,0],[.1,.9,.1],[.7,1.1,.1],[1.2,.6,0]],.06,clay('#6FB7E3'),{to:st});return st};
const plaster=(c,k,c2)=>{const o=G0();S.box(1.5,.62,.12,clay(c,{rough:.8}),[0,0,0],{to:o,round:.05});S.box(.6,.58,.14,clay('#FFF8EA',{rough:.9}),[0,0,.01],{to:o,round:.04});S.cookie(k==='flower'?'flw':k,s=>SHAPE[k](s),k==='flower'?.2:.25,clay(c2),[0,0,.1],{to:o,s:.2});return o};
const PLS=[['#F7C08A','star','#FBE08C'],['#F9B3C2','heart','#F07F8E'],['#A9D3F2','flower','#FFFDF7'],['#C9B2EA','star','#FFFDF7'],['#B7E0B4','heart','#F07F8E'],['#FBE08C','flower','#EE8C82']];
/* 까만 엑스레이 판: ribs 그림 위에 그림을 더 얹음 */
const plate=(g,w,h,draw,key)=>{const o=G0();S.box(w+.36,h+.36,.2,clay('#8FD0C4'),[0,0,-.06],{to:o,round:.16});S.box(w,h,.08,new TH.MeshBasicMaterial({toneMapped:false,map:tex('xr'+key,512,Math.round(512*h/w),draw)}),[0,0,.07],{to:o,round:.04,cast:false});for(const s of[-1,1])S.ball(.12,clay('#FBD35E'),[(w/2+.18)*s,h/2+.18,.05],{to:o});return o};
const night=(x,w,h)=>{const q=x.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.7);q.addColorStop(0,'#3D6C93');q.addColorStop(1,'#1F3F62');x.fillStyle=q;x.fillRect(0,0,w,h)};
const bone=(x,x1,y1,x2,y2,r)=>{x.strokeStyle='#EAF6FF';x.fillStyle='#EAF6FF';x.lineCap='round';x.lineWidth=r;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};

/* ---------- 시작과 끝 ---------- */
async function hello(g,k,mood='sad',ko,en){
  const a=guest(g,k,[.2,1.48,.1],1),toto=guest(g,'bunny',[-4.7,0,.6],.95,{ry:.4});a.mood(mood);toto.look=a.head;
  const c=S.group([0,.86,.2],toto.head);S.box(1.1,.42,.5,white(),[0,.02,0],{to:c,round:.16});S.box(.09,.26,.05,clay('#F07F8E'),[0,.02,.27],{to:c,round:.02});S.box(.26,.09,.05,clay('#F07F8E'),[0,.02,.27],{to:c,round:.02});
  await g.tap(a.root,{near:260,line:[ko,en]});toto.hop();return{a,toto}}
const wide=g=>g.view([.2,5.3,12.4],[.2,2.5,.4],.5);
async function listen(g,a){const st=scope();st.position.set(3.4,1.7,2.4);g.add(st);g.pop(st);const ch=S.group([0,1.2,.75],a.bodyG);
  await g.drag(st,ch,{near:280,line:['콩닥콩닥, 소리를 들어 보자!','Listen to the heart!']});await g.fly(st,at(ch,0,0,.12),.3,.2);for(let i=0;i<3;i++){snd.fx('heartbeat',{v:.95,gap:300});g.puff('heart',st,{n:1,size:.22,v:[0,1.4,.5]});g.squash(st,.12);await g.wait(.5)}gone(g,[st]);await g.tell('콩닥콩닥! 튼튼하네!','Thump, thump! Strong!',1)}
async function bye(g,a,toto,ko='다 나았다! 고마워요, 의사 선생님!',en='All better! Thank you, doctor!'){
  wide(g);const v=['#F7B3C2','#FBD35E','#C9B2EA'].map((c,i)=>{const o=S.group([-2.5+i*2.7,1.3,4],g.scene);S.caps(.04,.7,clay('#FFFDF7'),[0,-.6,0],{to:o});S.cyl(.46,.46,.2,clay(c,{rough:.15,env:1.2}),[0,0,0],{to:o,r:[PI/2,0,0]});C.face(o,.02,.12,.9);g.pop(o);return o});
  const l=(await g.drag(v,a.head,{line:['잘 참았어! 사탕 비타민!','So brave! A vitamin pop!']})).item;gone(g,v.filter(o=>o!==l));await g.fly(l,at(a.head,.12,-.42,1.25),.4,.4);await bite(g,a,l);
  await g.fly(a.root,[.4,0,2.6],.6,1.4);a.root.userData.gy=0;g.view([-.4,5.2,13],[-.4,2.5,.4]);a.mood('happy');a.spin(.9);g.joy(new V3(.4,3.8,2.6));toto.clap();await g.tell(ko,en,2.4)}

/* ============================== 1 이마가 쿵 ============================== */
async function bump(g,k){
  const{a,toto}=await hello(g,k,'sad',iga(k)+' 이마를 쿵! 도와줄까?','A bump on the head! Can you help?');
  const boo=S.group([.5,.6,.78],a.head);S.ball(1,clay('#F2848E',{alpha:.85,rim:0}),[0,0,0],{to:boo,s:[.32,.28,.1],cast:false,r:[-.6,.5,0]});S.ball(1,clay('#E5605A',{rim:0}),[.02,.03,.07],{to:boo,s:[.14,.12,.05],cast:false,r:[-.6,.5,0]});
  await g.tell('걱정 마! 내가 도와줄게!',"Don't worry! I'll help!",1.2);g.view([.2,5.2,10.6],[.2,3,.2]);await listen(g,a);
  const cr=G0();S.caps(.09,.9,white(),[.35,.35,.1],{to:cr,r:[0,0,-.8]});S.ball(.22,clay('#FFFFFF',{rough:1}),[0,0,0],{to:cr});cr.position.set(3.3,1.8,2.5);g.add(cr);g.pop(cr);const dab=[];
  await g.rub(boo,1.6,{tool:cr,toolOff:[.05,0,.2],radius:.35,line:['살살, 약을 발라 주자!','Gently, put on the cream!'],on:(q,k)=>{if(dab.length<k*7)dab.push(S.ball(1,clay('#FFFDF7',{alpha:.9}),[rnd(-.2,.2),rnd(-.15,.15),.1],{to:boo,s:[.13,.1,.05],cast:false}))}});gone(g,[cr]);a.mood('idle');
  wide(g);const ps=shuf(PLS).slice(0,3).map((q,i)=>{const o=plaster(...q);o.position.set(-2.6+i*2.7,1.2,4);g.add(o);g.pop(o);return o});
  const p=(await g.drag(ps,boo,{near:230,line:['반창고를 콕 붙이자!','Put on a plaster!']})).item;await g.fly(p,at(boo,.02,.05,.14),.35,.3);p.rotation.set(-.4,.4,.2);g.tw(p.scale,{x:.62,y:.62,z:.62},.2);a.head.attach(p);boo.visible=false;gone(g,ps.filter(o=>o!==p));snd.plop();a.mood('happy');toto.clap();await g.tell('이제 안 아파!','All better!',1);await bye(g,a,toto)}

/* ============================== 2 콜록콜록 감기 ============================== */
async function cold(g,k){
  const{a,toto}=await hello(g,k,'sad',iga(k)+' 콜록콜록! 감기에 걸렸어!','Cough, cough! A cold!');
  const red=[-1,1].map(s=>S.ball(1,clay('#F47F86',{alpha:.6,rim:0}),[.62*s,-.2,.68],{to:a.head,s:[.3,.22,.07],r:[0,.7*s,0],cast:false})),dr=S.group([.06,-.3,1.03],a.head);S.ball(1,clay('#BDE6F6',{rough:.1,env:1.4}),[0,0,0],{to:dr,s:[.08,.15,.06]});S.ball(1,clay('#BDE6F6',{rough:.1,env:1.4}),[-.15,.03,0],{to:dr,s:[.07,.11,.05]});
  const cough=async()=>{a.mood('ah');snd.fx('sneeze',{v:.45});g.squash(a.bodyG,.1);g.puff('smoke',at(a.head,0,-.3,1.3),{n:4,size:.14,v:[0,.5,2]});await g.wait(.5);a.mood('sad')};await cough();g.view([.2,5.2,10.6],[.2,3,.2]);
  /* 열 재기 */
  const th=S.group([3,2.2,2.4],g.scene);S.caps(.17,1.4,clay('#FFFDF9',{rough:.2}),[0,0,0],{to:th});S.ball(.27,clay('#EE7C77',{rough:.2}),[0,-.85,0],{to:th});const bar=S.cyl(.08,.08,1,clay('#EE7C77'),[0,-.2,.14],{to:th,cast:false});bar.scale.y=.2;C.face(th,.5,.17,.45);g.pop(th);
  await g.hold([th,a.root],1,{hint:th,near:280,line:['꾹! 열이 있나 재 보자!','Press! Any fever?'],press:()=>g.fly(th,at(a.head,-.95,.1,.9),.3,.2),on:k=>{bar.scale.y=.2+k*.95;bar.position.y=-.6+k*.48}});snd.oh();await g.tell('앗, 뜨끈뜨끈! 열이 나네!','Oh, so hot! A fever!',1.1);gone(g,[th]);
  /* 이마에 시원한 얼음주머니 */
  const ice=G0();S.ball(1,clay('#8FC7EE',{rough:.35,env:.9}),[0,0,0],{to:ice,s:[.74,.42,.5]});S.cyl(.24,.3,.2,clay('#FFFDF9'),[0,.42,0],{to:ice});S.cyl(.29,.29,.12,clay('#F59BB8'),[0,.56,0],{to:ice});for(let i=0;i<5;i++)S.ball(.07,clay('#FFFFFF'),[-.4+i*.2,.1+(i%2)*.1,.44],{to:ice,cast:false});ice.position.set(3.1,1.9,2.6);g.add(ice);g.pop(ice);const br=S.group([0,.82,.55],a.head);
  await g.drag(ice,br,{near:280,line:['시원한 얼음주머니를 이마에!','A cool ice pack on the head!']});await g.fly(ice,at(br,0,.1,.1),.35,.4);a.head.attach(ice);snd.fx('bubbles',{v:.35});g.puff('drop',ice,{n:5,size:.1,v:[0,1.2,.6],grav:4});red.forEach(q=>g.tw(q.scale,{x:.14,y:.1},.9));a.mood('idle');await g.tell('아, 시원해!','Ah, so cool!',.9);
  /* 콧물 닦기 */
  const tis=G0();S.box(.95,.75,.1,clay('#FFFFFF',{rough:1}),[0,0,0],{to:tis,round:.05,r:[.1,0,.2]});S.box(.8,.7,.08,clay('#F3F6FA',{rough:1}),[.1,.1,-.06],{to:tis,round:.05,r:[0,.1,-.3]});tis.position.set(-2.7,1.9,2.6);g.add(tis);g.pop(tis);
  await g.rub(dr,1.6,{tool:tis,toolOff:[0,-.1,.25],radius:.4,line:['쓱쓱, 콧물을 닦아 주자!','Wipe the runny nose!'],on:(q,k)=>dr.scale.setScalar(Math.max(.01,1-k))});snd.sparkle();gone(g,[tis,dr]);
  /* 물약 고르기 */
  wide(g);const F=[['딸기맛','strawberry','#F27C8E'],['포도맛','grape','#A884DC'],['오렌지맛','orange','#F7A64A']],cups=F.map(([ko,en,c],i)=>{const o=S.group([-2.6+i*2.7,1.1,4],g.scene);S.lathe('medcup',[[0,-.4],[.36,-.4],[.5,.42],[.44,.42],[.32,-.3],[0,-.3]],clay('#FFFFFF',{alpha:.55,rough:.1,env:1.4}),[0,0,0],{to:o});S.cyl(.42,.33,.5,clay(c,{rough:.12,env:1.2}),[0,-.08,0],{to:o});C.face(o,-.05,.46,.8);o.userData.nm=[ko+' 물약',en+' medicine'];g.pop(o);return o});
  const m=(await g.drag(cups,a.head,{line:['무슨 맛 약을 먹을까?','Which medicine?']})).item;gone(g,cups.filter(o=>o!==m));await g.fly(m,at(a.head,.1,-.45,1.3),.4,.4);a.mood('ah');await g.tw(m.rotation,{x:-1},.35);snd.fx('gulp',{v:.6});await g.wait(.7);gone(g,[m]);a.mood('yum');await g.tell('꿀꺽! 약도 잘 먹네!','Gulp! Good job!',1.1);
  /* 이불 덮고 코 */
  await g.fly(a.root,[-.4,1.5,.1],.4,.3);const bl=S.group([3.4,1.6,2.4],g.scene);S.box(2.4,.34,1.9,clay('#F9B9CC',{rough:.95}),[0,0,0],{to:bl,round:.16});S.box(2.44,.2,.5,clay('#FFFDF7',{rough:.95}),[0,.1,-.72],{to:bl,round:.1});for(let i=0;i<6;i++)S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBE08C'),[-.8+(i%3)*.8,.2,-.05+(i/3|0)*.55],{to:bl,r:[-PI/2,0,i],s:[.16,.16,.1],cast:false});g.pop(bl);
  const lap=S.group([0,.9,.7],a.bodyG);await g.drag(bl,lap,{near:300,line:['따뜻한 이불을 덮어 주자!','A warm blanket!']});g.tw(bl.rotation,{x:1.15},.35);await g.fly(bl,[-.4,2.35,1.05],.4,.4);a.mood('sleep');g.sun.intensity*=.6;snd.fx('snore',{v:.3});await g.tell('코~ 푹 자자!','Sleep well!',1.6);
  g.sun.intensity/=.6;snd.fx('fairy',{v:.35});gone(g,[bl]);a.head.children.includes(ice)&&gone(g,[ice]);a.head.remove(ice);red.forEach(q=>{q.visible=false});a.mood('happy');a.hop(2,.4);await g.tell('열이 다 내렸어! 이제 튼튼해!','No more fever! Strong again!',1.3);await bye(g,a,toto)}

/* ============================== 3 이가 아야 ============================== */
async function tooth(g,k){
  const{a,toto}=await hello(g,k,'sad',iga(k)+' 아야! 이가 아프대! 입속을 볼까?','A toothache! Shall we look inside?');
  const mir=G0();S.ring(.46,.09,steel(),[0,.3,0],{to:mir});S.cyl(.44,.44,.05,clay('#D9F1FA',{rough:.05,env:1.6}),[0,.3,0],{to:mir,r:[PI/2,0,0]});S.caps(.08,1.1,clay('#8FD0C4'),[0,-.85,0],{to:mir});mir.position.set(3.2,2,2.6);g.add(mir);g.pop(mir);a.mood('ah');
  await g.drag(mir,a.head,{near:280,line:['거울로 입속을 보자! 아~','Say ahh!']});await g.fly(mir,at(a.head,.3,-.3,1.4),.3,.2);snd.whoosh();gone(g,[mir]);
  /* 크게 본 입속 */
  g.view([0,4.2,11.6],[0,3.6,0],.7);const m=S.group([0,3.7,3.2],g.scene);S.ring(2.65,.3,clay(C.KIND[k]?C.KIND[k].c:'#E9B57F',{rough:.7}),[0,0,0],{to:m,s:[1.32,1,1]});S.ball(1,clay('#8E3B45',{rough:.8}),[0,0,-.5],{to:m,s:[3.45,2.6,.5],cast:false});S.ball(1,clay('#F58D9B',{rough:.5}),[0,-1.25,.05],{to:m,s:[1.75,.85,.55]});S.caps(.03,.9,clay('#E07584'),[0,-1.15,.6],{to:m,r:[.2,0,0],cast:false});
  const gum=clay('#F7A3AE',{rough:.4}),TE=[];for(const u of[1,-1]){S.tube([[-2.9,.75*u,.05],[-1.6,1.75*u,.15],[0,2.05*u,.2],[1.6,1.75*u,.15],[2.9,.75*u,.05]],.34,gum,{to:m});for(let i=0;i<5;i++){const x=(i-2)*1.02,y=(1.72-Math.abs(i-2)*.22-(Math.abs(i-2)===2?.18:0))*u,t=S.group([x,y,.42],m);S.box(.9,.98,.55,clay('#FFFDF7',{rough:.18,env:1.1}),[0,0,0],{to:t,round:.24});t.rotation.z=-(i-2)*.12*u;TE.push(t)}}
  g.pop(m);await g.wait(.4);
  /* 충치 벌레 셋: 콕 하면 뿅 */
  const bad=shuf(TE.map((t,i)=>i)).slice(0,3).map(i=>TE[i]),B=bad.map((t,i)=>{const sp=S.group([0,0,.29],t);S.ball(1,clay('#8A6A52',{rough:.9}),[0,0,0],{to:sp,s:[.3,.3,.05],cast:false});S.ball(1,clay('#6F513D',{rough:.9}),[.06,.05,.03],{to:sp,s:[.16,.15,.04],cast:false});
    const b=S.group([0,.1,.62],t),c=['#9BD06B','#B48BE0','#6EC3DD'][i];S.ball(1,clay(c,{rough:.4}),[0,0,0],{to:b,s:[.36,.32,.28]});for(const s of[-1,1]){S.tube([[.12*s,.25,0],[.2*s,.44,0],[.3*s,.5,0]],.03,clay(c),{to:b});S.ball(.06,clay('#FBD35E'),[.3*s,.5,0],{to:b});S.caps(.04,.14,clay(c),[.34*s,-.12,.05],{to:b,r:[0,0,.9*s]})}C.face(b,.05,.27,.95);b.sp=sp;b.userData.nm=null;const y=b.position.y;g.every(()=>{b.position.y=y+Math.abs(Math.sin(g.t*4+i))*.1;b.rotation.z=Math.sin(g.t*3+i)*.14});return b});
  snd.oh();const left=B.slice();for(let i=0;i<3;i++){const b=await g.tap(left,{near:170,line:i===0?['충치 벌레다! 콕 잡자!','Tooth bugs! Catch them!']:i===2?['하나 남았어! 콕!','One more! Tap!']:null});left.splice(left.indexOf(b),1);snd.fx('pop1',{v:.6});const w=b.getWorldPosition(new V3());g.puff('star',w,{n:6,size:.15,spread:.5});g.scene.attach(b);g.tw(b.rotation,{z:9},.8);g.fly(b,[w.x+(w.x<0?-9:9),w.y+3,5],.8,1.6).then(()=>{b.visible=false})}
  await g.tell('벌레야, 안녕!','Bye-bye, bugs!',.8);
  /* 치카치카: 까만 이를 하나씩 */
  const br=G0();S.caps(.13,2.1,clay('#6FB7E3',{rough:.3}),[1.35,-.2,0],{to:br,r:[0,0,PI/2-.15]});S.box(.95,.24,.3,clay('#6FB7E3',{rough:.3}),[0,0,0],{to:br,round:.1});for(let i=0;i<10;i++)S.caps(.05,.24,clay(i%2?'#FFFDF7':'#A9DCF2'),[-.38+(i%5)*.19,.08+(i/5|0)*.1,-.24],{to:br,r:[PI/2,0,0]});br.position.set(3.6,2.1,4.6);g.add(br);g.pop(br);const foam=[];
  await g.rub(bad,.5,{time:1.7,grab:110,tool:br,toolOff:[.1,0,.6],still:1,each:t=>{const sp=B[bad.indexOf(t)].sp;sp.visible=false;snd.sparkle();g.puff('spark',t,{n:5,size:.15});g.squash(t,.14)},line:['치카치카! 까만 이를 닦자!','Brush, brush the teeth!'],on:(q,k,mv,h)=>{const t=h&&h.o,j=bad.indexOf(t);if(j<0)return;const sp=B[j].sp;sp.scale.setScalar(Math.max(.05,1-k*.9));if(foam.length<26&&Math.random()<.3){const f=S.ball(rnd(.1,.2),clay('#FFFFFF',{rough:.9}),[rnd(-.45,.45),rnd(-.4,.4),.4],{to:t,cast:false});foam.push(f);snd.fx('teeth',{v:.3,gap:160})}}});gone(g,[br]);
  /* 물로 우글우글 */
  const cup=S.group([-3.7,2.2,4.8],g.scene);S.lathe('dcup',[[0,-.5],[.42,-.5],[.56,.5],[.5,.5],[.38,-.4],[0,-.4]],clay('#F9B9CC',{rough:.3}),[0,0,0],{to:cup});S.cyl(.48,.48,.06,clay('#8FD3EA',{rough:.05,env:1.4}),[0,.36,0],{to:cup});C.face(cup,-.02,.5,.9);g.pop(cup);
  await g.tap(cup,{near:260,line:['물로 우글우글, 퉤!','Rinse and spit!']});await g.fly(cup,[-1.4,4.3,4.6],.3,.3);await g.tw(cup.rotation,{z:-1.3},.3);snd.fx('splash',{v:.5});for(let i=0;i<4;i++){g.puff('drop',[-.6+i*.5,3.8,3.9],{n:5,size:.13,v:[.6,1.4,.4],grav:6});foam.splice(0,8).forEach(f=>g.tw(f.scale,{x:.01,y:.01,z:.01},.3).then(()=>f.parent&&f.parent.remove(f)));await g.wait(.22)}foam.forEach(f=>f.parent&&f.parent.remove(f));gone(g,[cup]);
  TE.forEach((t,i)=>g.wait(i*.05).then(()=>{g.squash(t,.1);if(i%2)g.puff('spark',t,{n:2,size:.16})}));snd.fx('tada',{v:.35});await g.tell('반짝반짝! 하얀 이가 됐어!','Sparkling white teeth!',1.4);
  gone(g,[m]);g.view([.2,5.2,10.6],[.2,3,.2]);a.mood('happy');await g.wait(.4);
  await g.fly(a.root,[.4,0,2.6],.6,1.4);a.root.userData.gy=0;g.view([-.4,5.2,13],[-.4,2.5,.4]);
  /* 사탕 대신 칫솔 선물 */
  const gs=[['#F27C8E','분홍 칫솔','pink toothbrush'],['#6FB7E3','파란 칫솔','blue toothbrush'],['#8DC77F','초록 칫솔','green toothbrush']].map(([c,ko,en],i)=>{const o=S.group([-2.6+i*2.7,1.2,5],g.scene);S.caps(.12,1.3,clay(c,{rough:.3}),[0,-.2,0],{to:o});S.box(.3,.5,.2,clay(c,{rough:.3}),[0,.7,0],{to:o,round:.08});for(let j=0;j<4;j++)S.box(.26,.09,.22,clay('#FFFDF7'),[0,.54+j*.11,.18],{to:o,round:.03});o.userData.nm=[ko,en];o.rotation.z=.2;g.pop(o);return o});
  const p=(await g.drag(gs,a.root,{near:300,line:['칫솔을 선물하자! 무슨 색?','A new toothbrush! Which colour?']})).item;gone(g,gs.filter(o=>o!==p));await g.fly(p,at(a.bodyG,.85,1.2,.75),.35,.3);a.bodyG.attach(p);snd.fx('tada',{v:.3});a.spin(.9);toto.clap();g.joy(new V3(.4,3.8,2.6));await g.tell('매일매일 치카치카! 약속!','Brush every day! Promise!',2.4)}

/* ============================== 4 배가 꾸룩 ============================== */
async function belly(g,k){
  const{a,toto}=await hello(g,k,'sad',iga(k)+' 배가 아프대! 왜 그럴까?','A tummy ache! Why?');snd.fx('boing',{v:.3});g.squash(a.bodyG,.08);g.view([.2,4.7,10.6],[.2,2.8,.2]);
  /* 엑스레이 판을 배 앞으로 */
  const xr=plate(g,3.5,2.7,(x,w,h)=>{night(x,w,h);x.fillStyle='rgba(160,214,240,.32)';x.beginPath();x.ellipse(w/2,h*.62,w*.33,h*.32,0,0,7);x.fill();x.strokeStyle='rgba(200,236,255,.7)';x.lineWidth=5;x.stroke();x.lineCap='round';x.strokeStyle='#EAF6FF';for(let i=0;i<5;i++){x.fillStyle='#EAF6FF';x.beginPath();x.roundRect(w/2-13,h*(.03+i*.075),26,h*.055,8);x.fill()}for(let i=0;i<3;i++)for(const s of[-1,1]){x.lineWidth=14-i;x.beginPath();x.moveTo(w/2+s*16,h*(.055+i*.1));x.bezierCurveTo(w/2+s*w*.16,h*(.0+i*.1),w/2+s*w*(.29-i*.02),h*(.09+i*.1),w/2+s*w*(.25-i*.03),h*(.23+i*.1));x.stroke()}},'belly');xr.position.set(3.5,2.2,2.8);xr.scale.setScalar(.62);g.add(xr);g.pop(xr,.62);
  const tum=S.group([0,.95,.7],a.bodyG);await g.drag(xr,tum,{near:300,line:['엑스레이로 배 속을 보자!','Let us look inside!']});g.tw(xr.scale,{x:1.12,y:1.12,z:1.12},.45,'back');await g.fly(xr,[.2,2.35,2.6],.45,.2);snd.fx('zoom',{v:.4});g.view([.2,3.9,9],[.2,2.7,.2],.7);
  const sets=shuf([['icecream','아이스크림','much ice cream'],['candy','사탕','many candies'],['choco','초콜릿','much chocolate'],['donut','도넛','many donuts']]).slice(0,1)[0];
  const mk={icecream(){const o=G0();S.cone(.24,.5,clay('#E8B878'),[0,-.22,0],{to:o,r:[PI,0,0]});S.ball(.28,clay(shuf(['#F7B3C2','#FFF1CC','#A9DDC0'])[0],{rough:.6}),[0,.16,0],{to:o});return o},candy(){const o=G0(),c=shuf(['#EE7C77','#6FB7E3','#FBD35E','#B79AE6'])[0];S.ball(.24,clay(c,{rough:.12,env:1.3}),[0,0,0],{to:o});for(const s of[-1,1])S.cone(.17,.24,clay(c,{rough:.2}),[.32*s,0,0],{to:o,r:[0,0,PI/2*s]});return o},choco(){const o=G0();S.box(.56,.7,.16,clay('#7A4A32',{rough:.35}),[0,0,0],{to:o,round:.05});for(const x of[-.13,.13])for(const y of[-.2,0,.2])S.box(.2,.15,.08,clay('#8E5A3E',{rough:.3}),[x,y,.09],{to:o,round:.03});return o},donut(){return K.norm(K.food('donut'),.62)}}[sets[0]];
  const F=[[-.75,-.35],[.05,-.6],[.8,-.3],[.1,-.05]].map(([x,y],i)=>{const o=mk();o.scale.multiplyScalar(1.05);const h=S.group([x*1.12+.2,y*1.12+2.35,2.95],g.scene);h.add(o);h.userData.nm=null;g.pop(h);g.every(()=>{if(!h.out)h.rotation.z=Math.sin(g.t*2.4+i*1.4)*.2});return h});
  a.mood('sad');await g.tell(sets[1]+(bat(sets[1])?'을':'를')+' 너무 많이 먹었구나!','Too '+sets[2]+'!',1.5);const left=F.slice();
  for(let i=0;i<4;i++){const h=await g.tap(left,{near:150,line:i===0?['콕! 배 속에서 꺼내 주자!','Tap! Take them out!']:null});h.out=1;left.splice(left.indexOf(h),1);snd.fx(['pop1','pop2','pop3','pop1'][i],{v:.6});g.squash(xr,.05);g.puff('star',h,{n:4,size:.13,spread:.4});g.say(K.NUM[i+1][0]+'!',K.NUM[i+1][1]+'!');await g.fly(h,[-4.6+i*.55,1.1,2.8],.55,1.8)}
  a.mood('happy');gone(g,[xr]);await g.tell('배 속이 시원해졌어!','The tummy feels better!',1);g.view([.2,4.7,10.6],[.2,2.8,.2]);
  /* 엄마 손은 약손: 동글동글 */
  const wp=G0();S.ball(1,clay('#F59BB8',{rough:.8}),[0,0,0],{to:wp,s:[.62,.55,.24]});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#FFFDF7'),[0,.02,.24],{to:wp,s:[.24,.24,.12]});wp.position.set(3.1,1.8,2.8);g.add(wp);g.pop(wp);a.mood('idle');
  await g.rub(tum,2.4,{tool:wp,toolOff:[0,0,.28],radius:.55,line:['따뜻한 찜질 주머니로 동글동글!','Rub the tummy, round and round!'],on:(q,k)=>{if(k>.35&&a.moodName!=='yum')a.mood('yum');if(Math.random()<.05)g.puff('heart',tum,{n:1,size:.16,v:[0,1.2,.6]})}});gone(g,[wp,...F]);a.mood('happy');a.hop(2,.4);await g.tell('간식은 조금씩! 약속!','Just a little snack! Promise!',1.3);
  /* 배에 좋은 것 */
  wide(g);const q=['banana','apple','yogurt'].map((n,i)=>{const o=n==='yogurt'?K.norm(K.food('yogurt'),1.05):K.norm(C.THING[n](),1.05);o.position.set(-2.6+i*2.7,1.2,4);o.userData.nm=[['바나나','banana'],['사과','apple'],['요구르트','yogurt']][i];g.add(o);g.pop(o);return o});
  const f=(await g.drag(q,a.head,{line:['배가 좋아하는 음식을 주자!','Food that tummies love!']})).item;gone(g,q.filter(o=>o!==f));await g.fly(f,at(a.head,.1,-.42,1.25),.4,.4);await bite(g,a,f);await g.fly(a.root,[.4,0,2.6],.6,1.4);a.root.userData.gy=0;g.view([-.4,5.2,13],[-.4,2.5,.4]);a.spin(.9);toto.clap();g.joy(new V3(.4,3.8,2.6));await g.tell('다 나았다! 고마워요, 의사 선생님!','All better! Thank you, doctor!',2.4)}

/* ============================== 5 눈 검사 ============================== */
const EYE=['apple','car','star','tree','moon','boat','umbrella','bus','flower','hat','ball','banana'];
async function eyes(g,k){
  const{a,toto}=await hello(g,k,'idle',iga(k)+' 눈이 잘 안 보인대! 눈 검사를 하자!','Blurry eyes! Time for an eye test!');
  g.view([1.4,5.1,11.4],[1.4,3.1,.2],.8);g.tw(a.root.position,{x:-1.5},.5);const bd=S.group([3.6,3.7,-1.4],g.scene);S.box(3.6,4,.22,clay('#8FD0C4'),[0,0,-.1],{to:bd,round:.18});S.box(3.2,3.6,.12,clay('#FFFDF7',{rough:.9}),[0,0,.05],{to:bd,round:.1});for(const s of[-1,1])S.caps(.1,2,clay('#C08E60'),[1.2*s,-2.6,-.2],{to:bd});g.pop(bd);a.root.rotation.y=.5;a.look=bd;
  const ks=shuf(EYE),sz=[1.7,1.25,.9],ptr=G0();S.caps(.06,1.5,clay('#C08E60'),[0,-.8,0],{to:ptr});S.ball(.14,clay('#EE7C77'),[0,.05,0],{to:ptr});ptr.rotation.z=-.7;ptr.position.set(5.3,2.4,0);g.add(ptr);
  for(let i=0;i<3;i++){const w=ks[i],o=K.norm(C.THING[w](),sz[i]),nm=C.NM[w]||[w,w];o.position.set(3.6,3.75,-1.05);g.add(o);g.pop(o);a.mood(i?'idle':'wow');const opt=shuf([w,ks[3+i*2],ks[4+i*2]]).map((q,j)=>{const t=K.norm(C.THING[q](),1.15);t.position.set(-1.6+j*2.5,1.1,4.2);t.K=q;t.userData.nm=null;g.add(t);g.pop(t);return t});
    const live=opt.slice();for(;;){const t=await g.tap(live,{near:130,one:1,hint:live.find(q=>q.K===w),line:[['이건 무슨 그림일까? 똑같은 걸 콕!','Which one is the same?'],['더 작아졌네! 이건 뭘까?','Smaller now! What is it?'],['아주 작아! 잘 보고 콕!','So tiny! Look and tap!']][i]});if(t.K===w){g.say(nm[0]+'! 딱 맞았어!',nm[1][0].toUpperCase()+nm[1].slice(1)+'! Right!');snd.sparkle();g.puff('star',o,{n:6,size:.15,spread:.7});await g.fly(t,[3.6,3.75,-.3],.4,.8);await g.wait(.55);break}snd.oh();g.squash(t,.15);const n2=C.NM[t.K]||['',''];g.say(n2[0]+'!',n2[1]+'!');live.splice(live.indexOf(t),1);gone(g,[t]);await g.wait(.3)}
    gone(g,[...opt,o]);await g.wait(.25)}
  gone(g,[ptr]);await g.tell('잘했어! 이제 안경을 써 보자!','Great! Now some glasses!',1.1);g.tw(a.root.position,{x:.2},.5);g.tw(a.root.rotation,{y:0},.4);a.look=null;g.view([.2,5.2,10.2],[.2,3,.2],.7);gone(g,[bd]);
  wide(g);const GL=[['#EE5F62','circle','빨간 동그라미 안경','round red glasses'],['#57A8E8','square','파란 네모 안경','square blue glasses'],['#F58CB4','heart','분홍 하트 안경','pink heart glasses'],['#F7C948','star','노란 별 안경','yellow star glasses']],gl=GL.map(([c,sh,ko,en],i)=>{const o=S.group([-3.5+i*2.45,1.2,4],g.scene),m=clay(c,{rough:.2,env:1});for(const s of[-1,1]){S.cookie(sh+'gl',q=>{SHAPE[sh](q);const p=new TH.Path();if(sh==='circle')p.absarc(0,0,.7,0,PI*2,true);else if(sh==='square'){p.moveTo(-.56,-.56);p.lineTo(-.56,.56);p.lineTo(.56,.56);p.lineTo(.56,-.56);p.closePath()}else{const pt=new TH.Shape();SHAPE[sh](pt,.7);p.setFromPoints(pt.getPoints(12).reverse())}q.holes.push(p)},.16,m,[.42*s,0,0],{to:o,s:.38});S.cookie(sh+'ln',q=>SHAPE[sh](q,.74),.02,clay('#DDF1FA',{alpha:.35,rough:.05,env:1.6}),[.42*s,0,0],{to:o,s:.38,cast:false})}S.caps(.04,.1,m,[0,.04,.02],{to:o,r:[0,0,PI/2]});o.userData.nm=[ko,en];g.pop(o);return o});
  const e=(await g.drag(gl,a.head,{near:260,line:['어떤 안경이 어울릴까?','Which glasses look good?']})).item;gone(g,gl.filter(o=>o!==e));await g.fly(e,at(a.head,0,.06,1.12),.35,.3);a.head.attach(e);e.rotation.set(0,0,0);snd.fx('clink',{v:.35});g.puff('spark',e,{n:6,size:.15});a.mood('wow');await g.tell('우아! 잘 보인다!','Wow! I can see!',1.2);a.mood('happy');
  /* 먼 데 있는 나비 */
  const bf=S.group([4.6,5.4,1],g.scene);for(const s of[-1,1]){const w=S.group([0,0,0],bf);S.ball(1,clay('#B79AE6'),[.36*s,.14,0],{to:w,s:[.36,.32,.06]});S.ball(1,clay('#F9B9CC'),[.28*s,-.22,0],{to:w,s:[.25,.22,.05]});g.every(()=>{w.rotation.y=Math.sin(g.t*8)*.6*s})}S.caps(.07,.5,clay('#6A5560'),[0,0,0],{to:bf});g.every(()=>{bf.position.y=4.3+Math.sin(g.t*2)*.3;bf.position.x=3.4+Math.sin(g.t)*.3});a.look=bf;await g.tap(bf,{near:240,line:['저기 나비도 보여! 콕!','I see a butterfly! Tap!']});snd.sparkle();g.puff('star',bf,{n:6,size:.15});await g.wait(.7);a.look=null;await bye(g,a,toto,'잘 보여요! 고마워요, 의사 선생님!','I can see! Thank you, doctor!')}

/* ============================== 6 다리가 아야 ============================== */
async function leg(g,k){
  const{a,toto}=await hello(g,k,'sad',iga(k)+' 넘어져서 다리가 아야!','A fall! The leg hurts!');g.view([.2,4.4,10.4],[.2,2.7,.2]);
  const xr=plate(g,3.2,3.2,(x,w,h)=>{night(x,w,h);x.fillStyle='rgba(160,214,240,.32)';x.beginPath();x.roundRect(w*.28,h*.04,w*.44,h*.72,w*.18);x.fill();x.beginPath();x.ellipse(w*.58,h*.82,w*.33,h*.14,0,0,7);x.fill();x.fillStyle='#EAF6FF';for(let i=0;i<4;i++){x.beginPath();x.ellipse(w*(.46+i*.12),h*.83,w*.05,h*.05,0,0,7);x.fill()}},'leg');xr.position.set(3.4,2.2,2.8);xr.scale.setScalar(.6);g.add(xr);g.pop(xr,.6);
  const lg=S.group([0,-.05,.4],a.legR);await g.drag(xr,lg,{near:320,line:['엑스레이로 다리를 찰칵!','Take a picture of the leg!']});snd.fx('snap',{v:.5});g.tw(xr.scale,{x:1.1,y:1.1,z:1.1},.45,'back');await g.fly(xr,[-.6,3.1,2.6],.45,.2);g.view([0,4,9.4],[0,2.8,.2],.7);
  /* 뼈 조각 맞추기 */
  const bm=clay('#EAF6FF',{rough:.4,glow:'#BFE3F7',glowI:.35}),mkB=(up)=>{const o=G0();S.caps(.2,.42,bm,[0,0,0],{to:o});if(up>0)for(const s of[-1,1])S.ball(.25,bm,[.17*s,.42,0],{to:o});if(up<0)for(const s of[-1,1])S.ball(.23,bm,[.15*s,-.4,0],{to:o});C.face(o,.02,.2,.62);return o};
  const top=mkB(1);top.position.set(-.6,4.35,2.95);g.add(top);const P=[[0,2.95],[-1,2.2]].map(([u,y],i)=>{const sl=S.group([-.6,y+.55,2.9],g.scene);S.ring(.34,.045,clay('#FBE08C',{glow:'#FBE08C',glowI:.4}),[0,0,0],{to:sl,s:[1,1.5,1]});const b=mkB(u);b.position.set(i?3.3:2.4,i?1.3:3.4,3.2);b.rotation.z=i?.6:-.5;b.sl=sl;g.add(b);g.pop(b);return b});
  snd.oh();await g.tell('앗, 뼈가 떨어졌네! 맞춰 주자!','Oh, the bone came apart!',1.3);const lf=P.slice();for(let i=0;i<2;i++){const r=await g.drag(lf,lf.map(b=>b.sl),{near:230,match:(b,t)=>b.sl===t,line:i?['하나 더! 딱 맞게!','One more! Fit it in!']:['뼈 조각을 제자리에 쏙!','Put the bone in its place!']});const b=r.item;lf.splice(lf.indexOf(b),1);g.tw(b.rotation,{z:0},.25);const q=b.sl.position;await g.fly(b,[q.x,q.y,2.95],.3,.2);b.sl.visible=false;snd.fx('snap',{v:.4});g.puff('star',b,{n:4,size:.13,spread:.4})}
  snd.sparkle();[top,...P].forEach(o=>g.squash(o,.12));await g.tell('딱 붙었다!','All together!',.9);gone(g,[xr,top,...P]);g.view([.6,3.6,9.4],[.4,2,.4],.7);await g.fly(a.root,[.2,1.48,.6],.3,.1);
  /* 돌돌돌 깁스 */
  const cast=S.group([.02,.02,.12],a.legR),cm=clay('#FFFDF7',{rough:1}),rings=[],ro=G0();S.cyl(.42,.42,.55,cm,[0,0,0],{to:ro,r:[0,0,PI/2]});S.cyl(.16,.16,.57,clay('#EBDCC8'),[0,0,0],{to:ro,r:[0,0,PI/2]});ro.position.set(3.2,1.9,3);g.add(ro);g.pop(ro);
  await g.rub(cast,2.2,{tool:ro,toolOff:[0,.1,.7],radius:.6,line:['돌돌돌, 붕대를 감자!','Wrap, wrap the bandage!'],on:(q,k)=>{ro.rotation.x+=.12;while(rings.length<k*6){const i=rings.length;rings.push(S.ring(.33,.13,cm,[0,.18-i*.11,.03+i*.03],{to:cast,r:[PI/2,0,0],s:[1,1.15,1]}));snd.fx('fabric',{v:.3,gap:150})}}});gone(g,[ro]);S.ball(1,cm,[0,-.2,.12],{to:cast,s:[.42,.34,.52]});a.mood('idle');await g.tell('튼튼한 깁스 완성!','A strong cast!',.9);
  /* 깁스에 스티커 셋 */
  g.view([1,3,7.6],[.6,1.7,.6],.6);const ST=shuf([['heart','#F07F8E','하트','heart'],['star','#F7C948','별','star'],['flower','#B79AE6','꽃','flower'],['heart','#57A8E8','파란 하트','blue heart'],['star','#8DC77F','초록 별','green star']]).slice(0,3).map(([sh,c,ko,en],i)=>{const o=S.group([-1.3+i*1.9,.55,4],g.scene);S.cookie(sh==='flower'?'flw':sh,s=>SHAPE[sh](s),sh==='flower'?.2:.25,clay(c,{rough:.3}),[0,0,0],{to:o,s:.5});o.userData.nm=[ko,en];g.pop(o);return o}),spot=[[-.2,-.05,.55],[.18,-.2,.62],[.02,.14,.4]],l2=ST.slice();
  for(let i=0;i<3;i++){const t=(await g.drag(l2,cast,{near:230,line:i?null:['예쁜 스티커를 붙여 주자!','Pretty stickers on the cast!']})).item;l2.splice(l2.indexOf(t),1);await g.fly(t,at(cast,...spot[i]),.3,.3);g.tw(t.scale,{x:.34,y:.34,z:.34},.2);t.rotation.set(-.5,0,rnd(-.3,.3));await g.wait(.2);cast.attach(t);snd.plop();g.puff('star',t,{n:3,size:.12,spread:.3})}
  a.mood('happy');g.view([.2,5.2,10.6],[.2,3,.2]);await g.tell('예쁘다! 금방 나을 거야!','So pretty! It will heal soon!',1.2);await bye(g,a,toto,'이제 걸을 수 있어! 고마워요!','I can walk! Thank you!')}

/* ============================== 7 튼튼 검진과 예방주사 ============================== */
async function check(g,k){
  const{a,toto}=await hello(g,k,'happy',iga(k)+' 얼마나 컸을까? 검진하자!','How big are you? Check-up time!');
  await g.fly(a.root,[-1.3,.12,1.6],.5,1.2);a.root.userData.gy=.12;g.view([-.2,4.6,12],[-.2,2.7,.4],.7);
  /* 키 재기 */
  const h=S.group([-1.3,0,.7],g.scene);S.box(1.5,5,.2,clay('#FBE3A0'),[0,2.5,0],{to:h,round:.1});for(let i=0;i<9;i++)S.box(i%2?.4:.75,.07,.06,clay('#C08E60'),[-.4,.6+i*.5,.12],{to:h,round:.02});S.box(2.2,.16,1.8,clay('#8FD0C4'),[0,.06,.8],{to:h,round:.06});const sl=S.group([0,4.7,.5],h);S.box(1.5,.2,1.1,clay('#EE8C82'),[0,0,0],{to:sl,round:.08});C.face(sl,0,.56,.7);g.pop(h);
  const y0=4.7,y1=k==='bunny'?4:3.42;await g.hold(sl,1,{near:300,line:['꾹! 키를 재 보자!','Press! How tall?'],on:q=>{sl.position.y=lerp(y0,y1,q)}});snd.fx('correct',{v:.35});g.squash(a.bodyG,.08);a.mood('happy');g.puff('star',at(sl,0,0,.6),{n:6,size:.15,spread:.6});await g.tell('우아! 키가 쑥쑥 컸네!','Wow! You grew so tall!',1.2);
  /* 몸무게 */
  const sc=S.group([2.3,0,1.6],g.scene);S.box(2.4,.4,1.8,clay('#A9D3F2'),[0,.2,0],{to:sc,round:.14});S.cyl(.14,.14,2.2,steel(),[0,1.4,-.75],{to:sc});S.cyl(.72,.72,.2,white(),[0,2.7,-.72],{to:sc,r:[PI/2,0,0]});S.ring(.72,.08,clay('#EE8C82'),[0,2.7,-.62],{to:sc});for(let i=0;i<7;i++){const q=-1.9+i*.63;S.ball(.05,clay('#7A5B48'),[Math.sin(q)*.56,2.7+Math.cos(q)*.56,-.6],{to:sc,cast:false})}const nd=S.group([0,2.7,-.58],sc);S.caps(.04,.4,clay('#E5605A'),[0,.24,0],{to:nd,cast:false});nd.rotation.z=1.9;g.pop(sc);
  await g.tap([sc,a.root],{hint:sc,near:300,line:['체중계에 폴짝! 몸무게는?','Hop on the scale!']});await g.fly(a.root,[2.3,.42,1.7],.5,1.3);a.root.userData.gy=.42;snd.fx('boing',{v:.35});for(const z of[-1.3,.2,-.8,-.4])await g.tw(nd.rotation,{z},.24,'io');await g.tell('밥 잘 먹어서 튼튼해!','Strong from good food!',1.2);gone(g,[sc,h]);
  await g.fly(a.root,[.2,1.48,.1],.5,1);a.root.userData.gy=1.48;g.view([.2,5.2,10.6],[.2,3,.2],.7);await listen(g,a);
  /* 예방주사: 솜으로 살살, 따끔, 끝 */
  const arm=S.group([-.12,-.28,.2],a.armL);const cot=S.group([-3,1.8,2.7],g.scene);[[0,0,0,.3],[.2,.08,.05,.22],[-.2,.06,.04,.22],[0,.18,0,.22]].forEach(([x,y,z,r])=>S.ball(r,clay('#FFFFFF',{rough:1}),[x,y,z],{to:cot}));g.pop(cot);await g.rub(arm,1.2,{tool:cot,toolOff:[-.1,0,.25],radius:.4,line:['솜으로 쓱쓱, 시원하지?','Wipe with cotton! Cool!']});gone(g,[cot]);
  const sy=S.group([-2.5,3.9,2.8],g.scene);S.cyl(.24,.24,1,clay('#E6F6FB',{alpha:.7,rough:.05,env:1.6}),[0,0,0],{to:sy,r:[0,0,PI/2]});const jc=S.cyl(.18,.18,.7,clay('#F7B3C2',{rough:.2}),[.08,0,0],{to:sy,r:[0,0,PI/2]});S.cyl(.32,.32,.08,clay('#8FD0C4'),[-.55,0,0],{to:sy,r:[0,0,PI/2]});const pu=S.group([-.8,0,0],sy);S.cyl(.07,.07,.5,white(),[0,0,0],{to:pu,r:[0,0,PI/2]});S.cyl(.24,.24,.08,clay('#8FD0C4'),[-.26,0,0],{to:pu,r:[0,0,PI/2]});S.cone(.09,.3,clay('#FBD35E'),[.62,0,0],{to:sy,r:[0,0,-PI/2]});C.face(sy,.02,.23,.75);g.pop(sy);
  a.mood('wow');toto.reach();await g.tap([sy,a.root],{hint:sy,near:300,line:['하나, 둘, 셋! 따끔, 콕!','One, two, three! A tiny pinch!']});toto.reach(false);await g.fly(sy,at(arm,-.85,.05,.1),.35,.2);g.tw(pu.position,{x:-.5},.35);await g.tw(jc.scale,{y:.1},.35);snd.fx('pop1',{v:.4});gone(g,[sy]);a.mood('happy');await g.tell('끝! 하나도 안 무서웠지?','Done! Not scary at all!',1.2);
  wide(g);const ps=shuf(PLS).slice(0,3).map((q,i)=>{const o=plaster(...q);o.position.set(-2.6+i*2.7,1.2,4);g.add(o);g.pop(o);return o}),p=(await g.drag(ps,arm,{near:260,line:['반창고를 콕 붙이자!','Put on a plaster!']})).item;await g.fly(p,at(arm,-.1,0,.12),.35,.3);g.tw(p.scale,{x:.42,y:.42,z:.42},.2);await g.wait(.2);a.armL.attach(p);gone(g,ps.filter(o=>o!==p));snd.plop();
  /* 상장 메달 */
  const md=S.group([3,2,2.8],g.scene);S.box(.3,.7,.06,clay('#6FB7E3'),[-.14,.55,-.05],{to:md,r:[0,0,.25],round:.02});S.box(.3,.7,.06,clay('#EE7C77'),[.14,.55,-.05],{to:md,r:[0,0,-.25],round:.02});S.cyl(.46,.46,.14,clay('#F7C948',{rough:.2,env:1.4}),[0,0,0],{to:md,r:[PI/2,0,0]});S.cookie('star',s=>SHAPE.star(s),.25,clay('#FFF6D8',{rough:.3}),[0,0,.1],{to:md,s:[.28,.28,.2]});g.pop(md);const ch=S.group([0,1.15,.78],a.bodyG);
  await g.drag(md,ch,{near:300,line:['씩씩해! 메달을 걸어 주자!','So brave! Here is a medal!']});await g.fly(md,at(ch,0,-.1,.05),.35,.3);a.bodyG.attach(md);g.tw(md.scale,{x:.75,y:.75,z:.75},.2);snd.fx('tada',{v:.4});await g.fly(a.root,[.4,0,2.6],.6,1.4);a.root.userData.gy=0;g.view([-.4,5.2,13],[-.4,2.5,.4]);a.spin(.9);toto.clap();g.joy(new V3(.4,3.8,2.6));await g.tell('튼튼 어린이! 참 잘했어요!','Healthy and strong! Well done!',2.4)}

const CASE=[bump,cold,tooth,belly,eyes,leg,check];
T.game('doctor3d',{name:'동물 병원',en:'Animal doctor',max:7,tour:1,look:{sky:['#D8EEF0','#FFF8F0']},
  build(g){
    C.room(g,{wall:'#F3F3E7',lower:'#A9DAD0',lowerH:1.7,floorTile:['#FBF8EF','#E8E6DA'],z:-4.2});C.windowBox(g.scene,[4.6,5.5,-4],{w:2.7,h:2.4,curtain:'#A9CDE6'});C.shelf(g.scene,[-4.7,5.4,-3.7],3.6,[C.jar('#F7B3C2'),C.jar('#9FD3EF'),C.jar('#FBE3A0'),C.plant(1)]);
    const h=S.group([0,6.5,-3.9],g.scene);S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F48FA6'),[0,0,0],{to:h,s:1});S.box(.24,.8,.1,white(),[0,.05,.28],{to:h,round:.04});S.box(.8,.24,.1,white(),[0,.05,.28],{to:h,round:.04});
    const b=S.group([0,0,-.2],g.scene);S.box(4.4,.5,2.6,clay('#FFFDF9'),[0,1.05,0],{to:b,round:.2});S.box(4.5,.25,2.7,clay('#8FD0C4'),[0,1.35,0],{to:b,round:.12});for(const x of[-1.8,1.8])S.cyl(.16,.2,.9,steel(),[x,.45,0],{to:b});S.box(1.2,.3,2.1,clay('#FFFFFF'),[-1.5,1.55,0],{to:b,round:.14});g.view([0,5.6,14],[0,2.7,0],0)},
  async play(g,lv){await CASE[(lv-1)%CASE.length](g,C.pickNew('doc',WHO))}
});
M.DOC={CASE,WHO};
})();
