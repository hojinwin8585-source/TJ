/* 말랑 놀이터 3D 놀이 ⑩ 무지개 유니콘(uni3d)
   색을 잃은 아기 유니콘을 빗겨 주고, 갈기·꼬리·뿔·날개를 반짝이로 꾸민 뒤 함께 하늘을 납니다. 끝에는 무지개를 띄웁니다.
   꾸며 준 유니콘은 이 기기에 셋까지 남아(mallang_3d_uni) 다음에 놀러 옵니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.BG)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,{cap}=K,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const KEY='mallang_3d_uni',load=()=>{const l=M.store.get(KEY,null);return Array.isArray(l)?l.filter(q=>Array.isArray(q)&&q.length===6&&q.slice(0,3).every(C.fabOK)).slice(-3):[]},save=l=>{try{M.store.set(KEY,l.slice(-3))}catch(e){}};
const BODY=['#FFFDFB','#FFEAF1','#EAF4FF','#F3ECFF','#FFF6DC'],GREY='#D5D2DA';
const HORN=[['무지개 뿔','Rainbow horn','gR'],['황금 뿔','Golden horn','g#F7C948'],['분홍 뿔','Pink horn','g#F58CB4'],['하늘 뿔','Blue horn','g#8CCBF2'],['보라 뿔','Purple horn','g#B48AE8']];
const WING=[['깃털 날개','Feather wings','g#D3DCE8'],['나비 날개','Butterfly wings','g#F58CB4'],['하트 날개','Heart wings','gh#EE6F92'],['무지개 날개','Rainbow wings','gR']];

/* ---------- 뿔 · 날개 · 유니콘 ---------- */
function horn(i,k=1){const o=new TH.Group(),h=HORN[i]||HORN[0];S.cone(.2*k,1.05*k,C.fab(h[2]),[0,.5*k,0],{to:o});for(let j=0;j<4;j++)S.ring((.19-j*.036)*k,.028*k,clay('#FFF6DA',{rough:.2,env:1.2}),[0,(.12+j*.2)*k,0],{to:o,r:[PI/2+.22,0,0],cast:false});return o}
function wing(i,s){const o=new TH.Group(),m=C.fab((WING[i]||WING[0])[2]),w=clay('#FFFDFB',{rough:.5});
  if(i===1){S.ball(1,m,[.75*s,.55,0],{to:o,s:[.72,.62,.1],r:[0,0,.5*s]});S.ball(1,C.fab('g#8CCBF2'),[.62*s,-.2,0],{to:o,s:[.5,.42,.09],r:[0,0,-.4*s]});S.ball(1,C.fab('g#F7C948'),[.8*s,.6,.09],{to:o,s:[.26,.22,.06]})}
  else if(i===2){S.cookie('heart',q=>SHAPE.heart(q),.25,m,[.8*s,.35,0],{to:o,s:[.78,.78,.6],r:[0,0,-.75*s]});S.cookie('heart',q=>SHAPE.heart(q),.25,w,[.82*s,.37,.1],{to:o,s:[.4,.4,.5],r:[0,0,-.75*s]})}
  else for(let j=0;j<5;j++){const a=.95-j*.36;S.ball(1,i===3?C.fab('g'+C.RAIN[[0,1,2,4,6][j]][0]):j%2?m:w,[Math.cos(a)*(.75-j*.05)*s,Math.sin(a)*.72,-j*.025],{to:o,s:[.62-j*.05,.17,.1],r:[0,0,a*s]})}
  return o}
/* look = [앞머리, 갈기, 꼬리, 뿔, 날개, 몸 색]. 뿔·날개가 -1 이면 아직 없음.
   털은 한 가닥씩(S.lock): 앞머리 셋, 갈기는 목 뒤에서 양옆으로 물결치며, 꼬리는 높이 솟았다 늘어짐. 무지개('gR')는 가닥마다 다른 색 */
const HAIRS=[
  [[[.0,.72,.1],[.2,.84,.46],[.4,.6,.72],[.54,.24,.68],.2],[[-.05,.74,.06],[-.26,.82,.42],[-.46,.56,.62],[-.6,.2,.52],.19],[[.05,.76,-.02],[.4,.86,.2],[.68,.62,.36],[.78,.22,.28],.18]],
  [],
  [[0,-.12,0],[-.3,0,1],[.3,0,2],[-.16,.12,3],[.16,.12,4],[0,-.02,5],[-.42,-.14,6]].map(([x,y])=>[[x*.2,0,0],[x*.7,.52+y,-.42],[x*1.4,.16+y,-1.05],[x*1.8,-.62+y,-1.2],[x*1.3+.08,-1.22+y,-.86],[x*1.2,-1.42+y,-.62],.24])];
for(const s of[-1,1])[[.0,.76,-.14,0],[-.02,.6,-.34,.16],[-.06,.36,-.5,.3],[-.1,.06,-.56,.4],[-.12,-.24,-.56,.46],[-.14,-.52,-.5,.5]].forEach(([x,y,z,d],i)=>HAIRS[1].push([[x*s,y,z],[(.52+d*.2)*s,y+.06,z-.12],[(.86+d*.1)*s,y-.42,z-.02-d*.1],[(.74+d*.2)*s,y-.86,z+.1-d*.1],[(.98+d*.05)*s,y-1.24,z+.16-d*.2],.25]));
function unicorn(g,o={}){
  const L=o.look||[GREY,GREY,GREY,-1,-1,0],root=S.group([0,0,0],g.scene),b=S.group([0,0,0],root),fur=clay(BODY[L[5]]||BODY[0],{own:1,rough:.55}),pink=clay('#F9B4C8',{rim:0}),ink=clay('#33231D',{rough:.15,env:1.4,rim:0}),hoof=clay('#F6CB5C',{rough:.25,metal:.2,env:1.1}),nose=clay(['#FFF3EF','#FFDDE8','#DCEBFB','#E9DDFB','#FFEFC4'][L[5]]||'#FFF3EF',{rough:.55});
  /* 날씬한 몸, 가슴, 곧은 목 */
  S.ball(1,fur,[0,1.34,-.62],{to:b,s:[.62,.62,.92]});S.ball(1,fur,[0,1.4,.02],{to:b,s:[.56,.64,.58]});S.caps(.34,.62,fur,[0,2,.24],{to:b,r:[.34,0,0]});
  const legs=[[-.32,.2],[.32,.2],[-.32,-1.12],[.32,-1.12]].map(([x,z])=>{const q=S.group([x,1.12,z],b);S.lathe('unileg',[[0,-.98],[.2,-.98],[.17,-.72],[.15,-.5],[.2,-.18],[.25,.12],[0,.24]],fur,[0,0,0],{to:q});S.lathe('unihoof',[[0,-1.1],[.25,-1.1],[.24,-1],[.17,-.86],[0,-.84]],hoof,[0,0,0],{to:q});return q});
  /* 얼굴: 이마는 둥글고 주둥이가 앞으로 나온 말 얼굴 */
  const hd=S.group([0,2.78,.62],b);S.ball(1,fur,[0,.06,0],{to:hd,s:[.72,.7,.72]});S.ball(1,fur,[0,-.18,.42],{to:hd,s:[.5,.44,.56]});S.ball(1,nose,[0,-.27,.76],{to:hd,s:[.36,.3,.32]});
  for(const s of[-1,1]){S.ball(1,clay('#E0A0AC',{rim:0}),[.14*s,-.15,1.045],{to:hd,s:[.035,.026,.02],cast:false});S.ball(1,pink,[.54*s,-.16,.48],{to:hd,s:[.13,.085,.05],r:[0,.85*s,0],cast:false});
    const e=S.group([.4*s,.62,-.14],hd);e.rotation.z=-.32*s;S.ball(1,fur,[0,.2,0],{to:e,s:[.15,.34,.1]});S.ball(1,pink,[0,.18,.06],{to:e,s:[.08,.23,.06],cast:false})}
  const eyes=[-1,1].map(s=>{const e=S.group([.44*s,.12,.55],hd);e.rotation.y=.5*s;S.ball(1,ink,[0,0,0],{to:e,s:[.18,.25,.09],cast:false});S.ball(1,clay('#8E6CC9',{rough:.2,env:1.2,rim:0}),[0,-.09,.05],{to:e,s:[.12,.12,.05],cast:false});S.ball(.07,clay('#FFFFFF',{glow:'#FFFFFF',glowI:.6}),[.05,.1,.075],{to:e,cast:false});S.ball(.03,clay('#FFFFFF',{glow:'#FFFFFF',glowI:.6}),[-.05,-.06,.085],{to:e,cast:false});for(let i=0;i<3;i++)S.caps(.017,.12,ink,[(.12+i*.04)*s,.15-i*.075,.02],{to:e,r:[0,0,(-.6-i*.4)*s],cast:false});return e});
  const mo=S.arc(.13,.028,PI,clay('#B35E6B',{rim:0}),[0,-.32,1.06],{to:hd,cast:false,r:[0,0,PI]});
  /* 앞머리, 갈기, 꼬리 */
  const lock=[S.group([0,0,0],hd),S.group([0,0,0],hd),S.group([0,1.62,-1.42],b)];lock[0].userData.mid=[0,.7,.4];lock[1].userData.mid=[-.8,-.3,-.1];lock[2].userData.mid=[0,-.2,-1];
  const cloth=(c,i,own)=>C.fab(c==='gR'?'g'+C.RAIN[i%7][0]:c,{own});
  HAIRS.forEach((l,h)=>l.forEach((q,i)=>{const m=S.lock(q.slice(0,-1),q[q.length-1],cloth(L[h],h===1?i%6:i,1),{to:lock[h],n:18,root:h===2?.4:.7,tip:.05,flat:.7});m.userData.i=h===1?i%6:i}));
  const hp=S.group([0,.66,.42],hd);hp.rotation.x=.42;const wp=[-1,1].map(s=>S.group([.5*s,1.72,-.4],b));for(const s of[-1,1])S.cookie('heart',q=>SHAPE.heart(q),.25,pink,[.585*s,1.4,-.95],{to:b,s:[.2,.2,.25],r:[0,PI/2*s,0],cast:false});
  const u={o:root,root,b,hd,legs,lock,hp,wp,look:L.slice(),fly:false,run:0,sad:false,
    /* k: 0~1 만큼만(가닥 수대로) 물듦 */
    paint(i,c,k=1){const l=lock[i].children,n=Math.ceil(l.length*k-1e-6),ord=i===1?[0,6,1,7,2,8,3,9,4,10,5,11]:l.map((q,j)=>j);let ch=0;for(let j=0;j<n;j++){const m=l[ord[j]];if(m.userData.c===c)continue;m.userData.c=c;m.material=cloth(c,m.userData.i,1);ch++}if(k>=1)u.look[i]=c;return ch},
    horn(i){hp.clear();hp.add(horn(i));u.look[3]=i;g.pop(hp)},wings(i){wp.forEach((w,j)=>{w.clear();w.add(wing(i,j?1:-1));g.pop(w)});u.look[4]=i},
    mood(s){u.sad=s;mo.rotation.z=s?0:PI;mo.position.y=s?-.42:-.32},hop:async(n=1,h=.6)=>{for(let i=0;i<n;i++){snd.up();await g.tw(b.position,{y:h},.2,'out');await g.tw(b.position,{y:0},.2,'in')}g.squash(b,.08)}};
  if(L[3]>=0)hp.add(horn(L[3]));if(L[4]>=0)wp.forEach((w,j)=>w.add(wing(L[4],j?1:-1)));
  let bl=rnd(1,4);const ph=rnd(0,6);g.upd.add((dt,t)=>{t+=ph;bl-=dt;const k=bl<0?Math.max(.1,Math.abs(bl+.09)/.09):1;if(bl<-.18)bl=rnd(2,5);eyes.forEach(e=>{e.scale.y=(u.sad?.8:1)*Math.min(1,k)});hd.rotation.z=Math.sin(t*1.2)*.04;hd.rotation.x=lerp(hd.rotation.x,u.sad?.24:0,Math.min(1,dt*4));lock[2].rotation.y=Math.sin(t*2.1)*.2;lock[2].rotation.x=u.fly?.5:0;lock[1].rotation.x=u.fly?.2+Math.sin(t*5)*.05:Math.sin(t*1.5)*.02;
    const f=u.fly?Math.sin(t*9)*.6:Math.sin(t*1.8)*.16;wp.forEach((w,j)=>{w.rotation.y=(j?-1:1)*(.25+f)});if(u.run)legs.forEach((q,i)=>{q.rotation.x=Math.sin(t*u.run+(i%3?PI:0))*.55});else legs.forEach(q=>{q.rotation.x*=.9})});
  root.scale.setScalar(o.s||1);if(o.at)root.position.set(...o.at);root.rotation.y=o.ry||0;root.userData.mid=[0,2.1,.4];if(!o.still)g.react(root,()=>{snd.giggle();u.hop(1,.35)});return u}
/* 뒤로 길게 흐르는 무지개 꼬리 */
function ribbon(g,u){const c=document.createElement('canvas');c.width=8;c.height=70;const x=c.getContext('2d');C.RAIN.forEach((r,i)=>{x.fillStyle=r[0];x.fillRect(0,i*10,8,10)});const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;const N=30,ge=new TH.PlaneGeometry(15,1.5,N,1),m=new TH.Mesh(ge,new TH.MeshBasicMaterial({map:t,toneMapped:false,transparent:true,opacity:.92,side:TH.DoubleSide}));g.scene.add(m);const p=ge.attributes.position;m.scale.x=.01;g.tw(m.scale,{x:1},1.6,'out');
  g.upd.add((dt,tt)=>{m.position.set(u.o.position.x-.7-7.5*m.scale.x,u.o.position.y+1.5,u.o.position.z-.9);for(let i=0;i<=N;i++){const k=1-i/N,w=Math.sin(tt*3.2-k*5)*.75*k;p.setY(i,.75*(1-k*.35)+w);p.setY(i+N+1,-.75*(1-k*.35)+w)}p.needsUpdate=true});return m}
const pot=(g,c,p)=>{const o=S.group(p,g.scene);S.lathe('unipot',[[0,-.5],[.5,-.5],[.62,-.2],[.56,.15],[.46,.2],[0,.2]],clay('#FFFDF7',{rough:.25}),[0,0,0],{to:o});S.ball(1,C.fab(c),[0,.24,0],{to:o,s:[.56,.42,.56]});S.cookie('star',s=>SHAPE.star(s),.25,C.fab(c),[0,-.16,.58],{to:o,s:[.24,.24,.3]});o.userData.mid=[0,.1,.3];o.c=c;g.pop(o);return o};

T.game('uni3d',{name:'무지개 유니콘',en:'Rainbow unicorn',max:5,look:{sky:['#8FCDF0','#E3F3F0','#FFF3DC'],shadow:12},
  build(g){M.BG.base(g)},
  async play(g,lv){
    const B=M.BG,old=load(),bd=Math.random()*BODY.length|0;let u,toto,fr=[];
    const meadow=()=>{B.back(g,'castle',{z:-17,k:.7});C.ground(g,'#D2DF7C');if(B.lush)B.lush(g,{back:[-3.6,-6.4],front:[5.2,6.2],fhole:[[-5.4,5.8]],x0:-13,x1:13,seed:17,fly:4});B.drift(g,'petal',{n:10})};
    const friends=(z=-1.6)=>old.slice(-2).map((l,i)=>unicorn(g,{look:l,s:.62,at:[i?7.2:-7.4,0,z],ry:i?-.5:.5}));
    await B.scene(g,()=>{meadow();u=unicorn(g,{look:[GREY,GREY,GREY,-1,-1,bd],at:[.4,0,0],s:1.2,ry:.35});u.mood(true);toto=C.animal(g,'bunny',{at:[-4.3,0,1.6],s:.8,ry:.5});toto.look=u.hd;fr=friends()},{eye:[0,4.8,14.6],look:[0,2.7,0]});
    await g.tell('아기 유니콘이야! 색을 잃어버렸대.','A baby unicorn! It lost its colors.',2);await g.tell('우리가 예쁘게 꾸며 주자!','Let us make it sparkle!',1.2);
    /* 만질 곳이 크게 보이게: 갈기는 옆모습 가까이, 꼬리는 뒷모습 */
    const LOOK={mane:[[1.1,4.1,10.6],[.9,2.9,0],.95],tail:[[-.6,3.4,12.2],[-.4,1.75,0],2.15],all:[[0,4.8,14.6],[0,2.7,0],.35]},turn=(k,d=.8)=>{const v=LOOK[k];g.tw(u.o.rotation,{y:v[2]},d);return g.view(v[0],v[1],d)};
    await turn('mane');
    /* 빗질 */
    const br=S.group([3.9,2,2.6],g.scene);S.box(1.4,.42,.4,C.fab('g#F58CB4'),[0,.2,0],{to:br,round:.18});for(let i=0;i<6;i++)S.caps(.06,.3,clay('#FFFDF7'),[-.5+i*.2,-.12,0],{to:br});g.pop(br);
    await g.rub(u.lock[1],2.6,{tool:br,toolOff:[0,.2,.7],radius:1.3,line:['쓱쓱, 갈기를 빗어 주자!','Brush the mane!'],on:q=>{snd.wind();g.puff('spark',q,{n:1,size:.14})}});gone(g,[br]);u.mood(false);snd.sparkle();g.puff('star',u.hd,{n:8,size:.18,spread:1});g.say('기분이 좋대!','It feels good!');await g.wait(.9);
    /* 갈기와 꼬리 색 */
    const PART=[['앞머리','bangs'],['갈기','mane'],['꼬리','tail']],np=lv===1?2:3;
    for(let i=0;i<np;i++){const pi=np===2?[1,2][i]:i,at=()=>u.lock[pi].localToWorld(new V3(...u.lock[pi].userData.mid));await turn(pi===2?'tail':'mane',.7);const wob=g.every(()=>{const k=Math.max(0,Math.sin(g.t*4))*.05;u.lock[pi].scale.setScalar(1+k)});
      let c;if(lv>=3){const ix=shuf([0,1,2,3,4,6]).slice(0,lv>=5?4:3),n=ix.length,ps=ix.map((k,j)=>pot(g,'g'+C.RAIN[k][0],[(j-(n-1)/2)*1.9+(pi===2?-.4:.9),pi===2?.8:1.35,3.6])),r=Math.random()*n|0;await K.ask(g,ps,r,[C.RAIN[ix[r]][1]+' 반짝이는 어디 있지?','Where is '+C.RAIN[ix[r]][2].toLowerCase()+'?'],{near:170});c=ps[r];gone(g,ps.filter(p=>p!==c));g.say(C.RAIN[ix[r]][1]+' '+PART[pi][0]+'!',C.RAIN[ix[r]][2]+' '+PART[pi][1]+'!')}
      else{const cs=['gR',...shuf(C.GLIT.filter(q=>q[0]!=='gR'&&q[0][0]==='g').map(q=>q[0])).slice(0,3)],ps=shuf(cs).map((s,j)=>pot(g,s,[-2.7+j*1.8+(pi===2?-.4:.9),pi===2?.8:1.35,3.6]));const h=await g.tap(ps,{near:170,line:[PART[pi][0]+'는 무슨 색으로 할까?','What color for the '+PART[pi][1]+'?']});c=h;gone(g,ps.filter(p=>p!==h));g.say(...C.fabName(h.c).map(cap))}
      wob();u.lock[pi].scale.setScalar(1);
      /* 고른 색이 묻은 붓으로 아이가 쓱쓱: 문지른 만큼 한 가닥씩 물듦 */
      const w=S.group([c.position.x,1.6,3.6],g.scene);S.caps(.09,1.1,clay('#FFFDF7',{rough:.3}),[.42,.62,.1],{to:w,r:[0,0,-.6]});S.ring(.17,.05,clay('#F6CB5C',{rough:.25,metal:.3}),[.1,.14,.02],{to:w,r:[PI/2,0,-.6]});S.ball(1,C.fab(c.c),[0,0,0],{to:w,s:[.26,.34,.26],r:[0,0,-.6]});g.pop(w);gone(g,[c]);snd.squish();await g.wait(.35);
      await g.rub(u.lock[pi],2.6,{tool:w,toolOff:[0,.05,.8],radius:1.3,line:[['쓱쓱, 앞머리를 칠하자!','Paint the bangs!'],['쓱쓱, 갈기를 칠하자!','Paint the mane!'],['쓱쓱, 꼬리를 칠하자!','Paint the tail!']][pi],on:(q,k)=>{const n=u.paint(pi,c.c,k);if(np===2&&pi===1)u.paint(0,c.c,k);if(n)g.puff('spark',q,{n:3,size:.16,spread:.5})}});
      gone(g,[w]);snd.sparkle();g.puff('star',at(),{n:10,size:.2,spread:1.1});u.hop(1,.25);await g.wait(.6)}
    await turn('all',.8);
    /* 뿔, 날개 */
    const pick=async(l,mk,line)=>{const ix=shuf(l.map((q,i)=>i)).slice(0,3),it=ix.map((k,j)=>{const o=S.group([(j-1)*2.9,1.25,3.6],g.scene);S.cyl(1,1.05,.14,clay('#FFFDF7',{rough:.3}),[0,-.62,0],{to:o});S.ring(1,.06,clay('#F6CB5C',{rough:.25,metal:.3}),[0,-.56,0],{to:o,r:[PI/2,0,0]});o.add(mk(k));o.k=k;o.userData.mid=[0,.1,.3];g.pop(o,1,j*.08);return o}),h=await g.tap(it,{near:210,line});gone(g,it.filter(o=>o!==h));g.say(l[h.k][0]+'!',l[h.k][1]+'!');return h};
    const a=await pick(HORN,k=>{const o=horn(k,1.25);o.position.y=-.5;return o},['어떤 뿔이 좋을까?','Which horn?']);await g.fly(a,u.hp.getWorldPosition(new V3()),.5,1);gone(g,[a]);u.horn(a.k);snd.sparkle();g.puff('star',u.hp,{n:8,size:.18,spread:.7});await g.wait(.8);
    const b=await pick(WING,k=>{const o=new TH.Group();for(const s of[-1,1]){const w=wing(k,s);w.position.x=.05*s;w.scale.setScalar(.72);o.add(w)}return o},['날개도 달아 주자!','And wings!']);await g.fly(b,u.b.getWorldPosition(new V3()).add(new V3(0,2,1)),.5,1);gone(g,[b]);u.wings(b.k);snd.up();g.puff('spark',u.b,{n:14,size:.18,spread:1.4});await g.wait(.7);
    if(lv>=4){const fs=shuf([0,1,2,4,6]).slice(0,3).map((k,j)=>{const o=S.group([(j-1)*2.9,.9,4],g.scene);const f=C.flower(C.RAIN[k][0],3);f.position.y=-.9;o.add(f);o.k=k;g.pop(o);return o});const h=await g.tap(fs,{near:210,line:['꽃도 꽂아 줄까?','A flower too?']});gone(g,fs.filter(o=>o!==h));await g.fly(h,u.hd.localToWorld(new V3(.7,.75,.6)),.5,1);gone(g,[h]);const f=C.flower(C.RAIN[h.k][0],1.6).userData.head;f.position.set(.62,.72,.55);f.rotation.set(1.1,0,-.4);u.hd.add(f);g.pop(f);snd.sparkle();u.fl=h.k;await g.wait(.5)}
    u.hop(2,.6);toto.clap();await g.tell('짜잔! 정말 반짝반짝해!','Ta-da! So sparkly!',1.4);
    /* 하늘을 날기 */
    /* 발밑은 폭신한 구름 바다 */
    const cloudSea=()=>{const q=S.group([0,0,0],g.scene),m=['#FFFFFF','#F1F6FD','#FBF3FA'].map(c=>clay(c,{rough:1,rim:.1,glow:'#B9CCE8',glowI:.16}));for(let j=0;j<5;j++)for(let i=0;i<17;i++){const x=-19+i*2.35+(j%2)*1.2,z=-10+j*3.3,k=.95+((i*7+j*3)%5)*.17,y=-2.75-j*.3+((i*5+j*2)%4)*.2;S.ball(k,m[(i+j)%3],[x,y,z],{to:q,cast:false});S.ball(k*.68,m[(i+j+1)%3],[x+k*.8,y+k*.42,z+.35],{to:q,cast:false});S.ball(k*.55,m[(i+j+2)%3],[x-k*.7,y+k*.5,z+.5],{to:q,cast:false})}S.box(60,.4,30,m[1],[0,-3.7,0],{to:q,cast:false});K.bake(q);const p=q.position;g.upd.add((dt,t)=>{p.x=Math.sin(t*.35)*1.1;p.y=Math.sin(t*.8)*.1})};
    const look=u.look.slice(),fl=u.fl,where=Math.random()<.5?'park':'sky';let bk,cl;
    await B.scene(g,()=>{if(where==='park'){bk=B.back(g,'park',{z:-20,k:1,y:-3.5});C.ground(g,'#C9B4E6').position.y=-3.6}
      else{/* 낮 하늘: 멀리 구름 산, 둥실 떠 있는 작은 섬 */bk=S.group([0,0,0],g.scene);const m=['#FFFFFF','#EAF4FF','#FFF0F6'].map(c=>clay(c,{rough:1,rim:.1,glow:'#BFD4EE',glowI:.18}));for(let i=0;i<26;i++){const k=1.6+(i*7%5)*.5;S.ball(k,m[i%3],[-24+i*1.95,-1.6+(i*5%4)*.55,-15-(i%2)*2],{to:bk,cast:false});if(i%4===1)S.ball(k*.8,m[(i+1)%3],[-23+i*1.95,.9+(i%3)*.5,-16],{to:bk,cast:false})}
        [[-8.6,5.6,-8,1],[9.4,3.4,-9,.85]].forEach(([x,y,z,k],i)=>{const o=S.group([x,y,z],bk);S.cone(1.7,2.6,clay('#C9A27C'),[0,-1.35,0],{to:o,r:[PI,0,0],cast:false});S.cyl(1.8,1.7,.4,clay('#A5D98F'),[0,.1,0],{to:o,cast:false});if(i)for(let j=0;j<3;j++){const f=C.flower(C.RAIN[j*2][0],1.1);f.position.set(-.8+j*.8,.25,.6);o.add(f)}else{S.cyl(.5,.55,1.1,clay('#FFE3EE'),[0,.8,0],{to:o});for(const s of[-1,0,1]){S.cyl(.26,.28,s?1.2:1.9,clay('#FFF1F6'),[s*.62,s?.85:1.2,0],{to:o});S.cone(.36,.7,clay('#B48AE8'),[s*.62,s?1.8:2.5,0],{to:o})}}o.scale.setScalar(k);g.upd.add((dt,t)=>{o.position.y=y+Math.sin(t*.9+i*2)*.25})})}
      cloudSea();cl=[0,1,2,3,4,5].map(i=>{const c=C.cloud(1+(i%3)*.35);c.position.set(-12+i*5,[-.6,7.6,.2,8.6,-1,7][i],-3-(i%2)*2);g.scene.add(c);return c});u=unicorn(g,{look,at:[-2.4,1.3,0],s:.95,ry:1.05});u.fly=true;u.run=5;if(fl!=null){const f=C.flower(C.RAIN[fl][0],1.6).userData.head;f.position.set(.62,.72,.55);f.rotation.set(1.1,0,-.4);u.hd.add(f)}
      toto=C.animal(g,'bunny',{at:[0,0,0],s:.5,quiet:true});u.b.add(toto.root);toto.root.position.set(0,1.95,-.75);toto.root.userData.gy=1.95;toto.legL.rotation.x=toto.legR.rotation.x=-1.2;toto.mood('happy')},{eye:[0,4.6,15.5],look:[0,3.6,0]});
    let sp=0,by=1.3;g.upd.add((dt,t)=>{cl.forEach((c,i)=>{c.position.x-=dt*sp*(1+(i%2)*.4);if(c.position.x<-14)c.position.x=14});bk.position.x=lerp(bk.position.x,-Math.min(9,sp*2.6),dt*.12);u.o.position.y=by+Math.sin(t*2)*.22;if(Math.random()<.12)g.puff('spark',[u.o.position.x-1.4,u.o.position.y+1.4,0],{n:1,size:.16,v:[-3,0,0]})});
    await g.hold(u.o,1,{near:360,line:['꾹! 하늘로 날아오르자!','Press! Up we fly!'],on:k=>{by=1.3+k*.5;snd.wind()}});snd.slide(400,1100,.7,.07,'sine');sp=3.6;ribbon(g,u);g.say('훨훨, 난다!','We are flying!');await g.wait(1.7);
    const ns=lv<=2?2:3;for(let i=0;i<ns;i++){const ask=lv>=4,ix=shuf([0,2,3,4,6]).slice(0,ask?3:1),st=ix.map((k,j)=>{const o=S.group(ask?[1+j*2.6,[5.6,2.4,5.2][j],1]:[4,[5.6,2.2,5][i],1],g.scene);S.cookie('star',s=>SHAPE.star(s),.25,C.fab('g'+C.RAIN[k][0]),[0,0,0],{to:o,s:[.95,.95,1.2]});C.face(o,-.06,.32,1.5);o.userData.mid=[0,0,.3];g.upd.add((dt,t)=>{o.rotation.z=Math.sin(t*2+j)*.15});g.pop(o);return o});let h=st[0];
      if(ask){const r=Math.random()*3|0;await K.ask(g,st,r,[C.RAIN[ix[r]][1]+' 별은 어디 있지?','Where is the '+C.RAIN[ix[r]][2].toLowerCase()+' star?'],{near:150});h=st[r]}else await g.tap(st,{near:320,quiet:i>1,line:i?['또 하나 있네! 콕!','Another one!']:['반짝 별을 콕!','Catch the star!']});
      gone(g,st.filter(o=>o!==h));const y=clamp(h.position.y-2.6,.4,3);await g.tw({k:0},{k:1},.05);const s0=by;const go=g.every(()=>{by=lerp(by,y,.09)});await g.fly(h,[u.o.position.x+1.8,y+2.9,1.2],.8,.6);go();snd.sparkle();g.puff('star',h,{n:10,size:.2,spread:.9});gone(g,[h]);g.say(['하나!','둘!','셋!'][i],['One!','Two!','Three!'][i]);toto.armL&&(g.tw(toto.armL.rotation,{z:-2.4},.2).then(()=>g.tw(toto.armL.rotation,{z:-.12},.4)));await g.wait(.7)}
    /* 무지개 띄우기 */
    await B.scene(g,()=>{meadow();u=unicorn(g,{look,at:[1.5,0,1],s:1.05,ry:-.15});toto=C.animal(g,'bunny',{at:[-1.7,0,1.6],s:.85,ry:.15});fr=friends(.4)},{eye:[0,4.9,16],look:[0,3.6,0]});
    const c=S.group([-5.2,5.4,1],g.scene);c.add(C.cloud(1.35));C.face(c,-.1,1.05,1.5);c.userData.mid=[0,0,.6];g.pop(c);await g.tap(c,{near:400,line:['구름을 콕! 무지개를 띄우자!','Tap the cloud! Make a rainbow!']});g.squash(c,.2);
    for(let i=0;i<7;i++){const a=S.arc(7.4-i*.42,.23,PI,clay(C.RAIN[i][0],{rough:.4}),[0,.2,-2.6],{to:g.scene,cast:false});g.pop(a);M.tone([523,587,659,698,784,880,988][i],.35,'triangle',.13);await g.tell(C.RAIN[i][1]+'!',C.RAIN[i][2]+'!',.5)}
    save([...old,look]);gone(g,[c]);u.hop(3,.6);fr.forEach(f=>f.hop(3,.5));toto.dance(true);K.fireworks(g,{n:4,at:[0,9.6,-6],w:14,r:2.4});await g.tell('무지개 유니콘, 고마워! 또 놀자!','Thank you, unicorn! Play again soon!',3)}
});
M.S10={unicorn,horn,wing};
})();
