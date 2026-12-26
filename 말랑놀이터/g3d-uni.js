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
/* look = [앞머리, 갈기, 꼬리, 뿔, 날개, 몸 색]. 뿔·날개가 -1 이면 아직 없음 */
function unicorn(g,o={}){
  const L=o.look||[GREY,GREY,GREY,-1,-1,0],root=S.group([0,0,0],g.scene),b=S.group([0,0,0],root),fur=clay(BODY[L[5]]||BODY[0],{own:1,rough:.6}),pink=clay('#F9B4C8',{rim:0}),ink=clay('#33231D',{rough:.15,env:1.4,rim:0}),hoof=clay('#F6CB5C',{rough:.25,metal:.2,env:1.1});
  S.ball(1,fur,[0,1.3,-.35],{to:b,s:[.86,.8,1.15]});S.ball(1,fur,[0,1.95,.35],{to:b,s:[.52,.75,.5],r:[.45,0,0]});
  const legs=[[-.42,.4],[.42,.4],[-.42,-1.05],[.42,-1.05]].map(([x,z])=>{const q=S.group([x,.95,z],b);S.caps(.24,.42,fur,[0,-.4,0],{to:q});S.cyl(.25,.28,.24,hoof,[0,-.83,0],{to:q});return q});
  const hd=S.group([0,2.75,.75],b);S.ball(1,fur,[0,0,0],{to:hd,s:[.95,.88,.86]});S.ball(1,clay('#FFF1EA'),[0,-.34,.62],{to:hd,s:[.56,.4,.42]});
  for(const s of[-1,1]){S.ball(.04,clay('#C98A92',{rim:0}),[.16*s,-.28,1.03],{to:hd,cast:false});S.ball(1,pink,[.66*s,-.2,.6],{to:hd,s:[.17,.11,.07],r:[0,.75*s,0],cast:false});const e=S.group([.58*s,.86,-.05],hd);e.rotation.z=-.3*s;S.cone(.2,.5,fur,[0,.1,0],{to:e});S.cone(.1,.32,pink,[0,.08,.12],{to:e,cast:false})}
  const eyes=[-1,1].map(s=>{const e=S.group([.4*s,.08,.77],hd);S.ball(1,ink,[0,0,0],{to:e,s:[.16,.21,.09],r:[0,.38*s,0],cast:false});S.ball(.06,clay('#FFFFFF',{glow:'#FFFFFF',glowI:.6}),[.05-.02*s,.08,.09],{to:e,cast:false});S.ball(.03,clay('#FFFFFF',{glow:'#FFFFFF',glowI:.6}),[-.05,-.07,.09],{to:e,cast:false});for(let i=0;i<3;i++)S.caps(.017,.11,ink,[(.12+i*.045)*s,.15-i*.07,.03],{to:e,r:[0,0,(-.6-i*.4)*s],cast:false});return e});
  const mo=S.arc(.14,.03,PI,clay('#B35E6B',{rim:0}),[0,-.4,1.03],{to:hd,cast:false,r:[0,0,PI]});
  /* 앞머리, 갈기, 꼬리 */
  const mats=[0,1,2].map(i=>C.fab(L[i],{own:1})),lock=[S.group([0,0,0],hd),S.group([0,0,0],hd),S.group([0,1.6,-1.4],b)];
  [[-.32,.76,.42,.34],[.02,.9,.4,.38],[.36,.76,.4,.33],[-.12,.62,.66,.24],[.2,.64,.64,.22]].forEach(([x,y,z,r])=>S.ball(r,mats[0],[x,y,z],{to:lock[0]}));
  for(const s of[-1,1])[[.72,.5,-.1,.4],[.92,.08,-.18,.4],[.96,-.36,-.2,.36],[.88,-.76,-.16,.3],[.78,-1.1,-.08,.22]].forEach(([x,y,z,r])=>S.ball(r,mats[1],[x*s,y,z],{to:lock[1]}));S.ball(.62,mats[1],[0,.35,-.55],{to:lock[1]});S.ball(.55,mats[1],[0,-.35,-.7],{to:lock[1]});
  [[0,.1,-.1,.3],[0,.22,-.45,.4],[0,.02,-.85,.46],[0,-.4,-1.08,.42],[0,-.82,-1.1,.32],[0,-1.14,-.98,.2]].forEach(([x,y,z,r])=>S.ball(r,mats[2],[x,y,z],{to:lock[2]}));
  const hp=S.group([0,.98,.34],hd);hp.rotation.x=.32;const wp=[-1,1].map(s=>S.group([.62*s,1.85,-.35],b));for(const s of[-1,1])S.cookie('heart',q=>SHAPE.heart(q),.25,pink,[.8*s,1.35,-.75],{to:b,s:[.22,.22,.25],r:[0,PI/2*s,0],cast:false});
  const u={o:root,root,b,hd,legs,lock,mats,hp,wp,look:L.slice(),fly:false,run:0,sad:false,
    paint(i,c){const m=C.fab(c,{own:1});lock[i].traverse(q=>{if(q.isMesh)q.material=m});mats[i]=m;u.look[i]=c;g.squash(lock[i],.18)},
    horn(i){hp.clear();hp.add(horn(i));u.look[3]=i;g.pop(hp)},wings(i){wp.forEach((w,j)=>{w.clear();w.add(wing(i,j?1:-1));g.pop(w)});u.look[4]=i},
    mood(s){u.sad=s;mo.rotation.z=s?0:PI;mo.position.y=s?-.52:-.4},hop:async(n=1,h=.6)=>{for(let i=0;i<n;i++){snd.up();await g.tw(b.position,{y:h},.2,'out');await g.tw(b.position,{y:0},.2,'in')}g.squash(b,.08)}};
  if(L[3]>=0)hp.add(horn(L[3]));if(L[4]>=0)wp.forEach((w,j)=>w.add(wing(L[4],j?1:-1)));
  let bl=rnd(1,4);const ph=rnd(0,6);g.upd.add((dt,t)=>{t+=ph;bl-=dt;const k=bl<0?Math.max(.1,Math.abs(bl+.09)/.09):1;if(bl<-.18)bl=rnd(2,5);eyes.forEach(e=>{e.scale.y=(u.sad?.8:1)*Math.min(1,k)});hd.rotation.z=Math.sin(t*1.2)*.05;hd.rotation.x=lerp(hd.rotation.x,u.sad?.28:0,Math.min(1,dt*4));lock[2].rotation.y=Math.sin(t*2.1)*.22;lock[2].rotation.x=u.fly?.35:0;
    const f=u.fly?Math.sin(t*9)*.6:Math.sin(t*1.8)*.16;wp.forEach((w,j)=>{w.rotation.y=(j?-1:1)*(.25+f)});if(u.run)legs.forEach((q,i)=>{q.rotation.x=Math.sin(t*u.run+(i%3?PI:0))*.55});else legs.forEach(q=>{q.rotation.x*=.9})});
  root.scale.setScalar(o.s||1);if(o.at)root.position.set(...o.at);root.rotation.y=o.ry||0;root.userData.mid=[0,2.1,.6];if(!o.still)g.react(root,()=>{snd.giggle();u.hop(1,.35)});return u}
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
    await g.tap(u.o,{near:320,line:['아기 유니콘이야! 색을 잃어버렸대.','A baby unicorn! It lost its colors.']});snd.giggle();u.hop(1,.3);await g.tell('우리가 예쁘게 꾸며 주자!','Let us make it sparkle!',1.2);
    /* 빗질 */
    const br=S.group([4.4,1.5,3],g.scene);S.box(1.4,.42,.4,C.fab('g#F58CB4'),[0,.2,0],{to:br,round:.18});for(let i=0;i<6;i++)S.caps(.06,.3,clay('#FFFDF7'),[-.5+i*.2,-.12,0],{to:br});g.pop(br);
    await g.rub(u.o,2.6,{tool:br,toolOff:[0,.4,.9],radius:1.6,line:['쓱쓱, 빗어 주자!','Brush, brush!'],on:q=>{snd.wind();g.puff('spark',q,{n:1,size:.14})}});gone(g,[br]);u.mood(false);snd.sparkle();g.puff('star',u.hd,{n:8,size:.18,spread:1});g.say('기분이 좋대!','It feels good!');await g.wait(.9);
    /* 갈기와 꼬리 색 */
    const PART=[['앞머리','bangs'],['갈기','mane'],['꼬리','tail']],np=lv===1?2:3;
    for(let i=0;i<np;i++){const pi=np===2?[1,2][i]:i;if(pi===2){g.tw(u.o.rotation,{y:2.2},.6);await g.wait(.4)}
      let c;if(lv>=3){const ix=shuf([0,1,2,3,4,6]).slice(0,lv>=5?4:3),n=ix.length,ps=ix.map((k,j)=>pot(g,'g'+C.RAIN[k][0],[(j-(n-1)/2)*2.3,.9,4.2])),r=Math.random()*n|0;await K.ask(g,ps,r,[C.RAIN[ix[r]][1]+' 반짝이는 어디 있지?','Where is '+C.RAIN[ix[r]][2].toLowerCase()+'?'],{near:170});c=ps[r];gone(g,ps.filter(p=>p!==c));g.say(C.RAIN[ix[r]][1]+' '+PART[pi][0]+'!',C.RAIN[ix[r]][2]+' '+PART[pi][1]+'!')}
      else{const cs=['gR',...shuf(C.GLIT.filter(q=>q[0]!=='gR'&&q[0][0]==='g').map(q=>q[0])).slice(0,3)],ps=shuf(cs).map((s,j)=>pot(g,s,[-3.3+j*2.2,.9,4.2]));const h=await g.tap(ps,{near:170,hint:ps[1],quiet:i>1,line:i?[PART[pi][0]+'는 무슨 색으로 할까?','What color for the '+PART[pi][1]+'?']:['반짝이 색을 골라 봐!','Pick a sparkly color!']});c=h;gone(g,ps.filter(p=>p!==h));g.say(...C.fabName(h.c).map(cap))}
      const w=u.lock[pi].getWorldPosition(new V3()).add(new V3(0,.8,1));await g.fly(c,w,.5,1.4);snd.sparkle();g.puff('spark',w,{n:14,size:.18,spread:1.1});u.paint(pi,c.c);if(np===2&&pi===1)u.paint(0,c.c);gone(g,[c]);await g.wait(.8)}
    g.tw(u.o.rotation,{y:.35},.6);
    /* 뿔, 날개 */
    const pick=async(l,mk,line)=>{const ix=shuf(l.map((q,i)=>i)).slice(0,3),it=ix.map((k,j)=>{const o=S.group([(j-1)*2.9,1,4],g.scene);S.cyl(1,1.05,.14,clay('#FFFDF7',{rough:.3}),[0,-.62,0],{to:o});S.ring(1,.06,clay('#F6CB5C',{rough:.25,metal:.3}),[0,-.56,0],{to:o,r:[PI/2,0,0]});o.add(mk(k));o.k=k;o.userData.mid=[0,.1,.3];g.pop(o,1,j*.08);return o}),h=await g.tap(it,{near:210,hint:it[1],line});gone(g,it.filter(o=>o!==h));g.say(l[h.k][0]+'!',l[h.k][1]+'!');return h};
    const a=await pick(HORN,k=>{const o=horn(k,1.25);o.position.y=-.5;return o},['어떤 뿔이 좋을까?','Which horn?']);await g.fly(a,u.hp.getWorldPosition(new V3()),.5,1);gone(g,[a]);u.horn(a.k);snd.sparkle();g.puff('star',u.hp,{n:8,size:.18,spread:.7});await g.wait(.8);
    const b=await pick(WING,k=>{const o=new TH.Group();for(const s of[-1,1]){const w=wing(k,s);w.position.x=.05*s;w.scale.setScalar(.72);o.add(w)}return o},['날개도 달아 주자!','And wings!']);await g.fly(b,u.b.getWorldPosition(new V3()).add(new V3(0,2,1)),.5,1);gone(g,[b]);u.wings(b.k);snd.up();g.puff('spark',u.b,{n:14,size:.18,spread:1.4});await g.wait(.7);
    if(lv>=4){const fs=shuf([0,1,2,4,6]).slice(0,3).map((k,j)=>{const o=S.group([(j-1)*2.9,.9,4],g.scene);const f=C.flower(C.RAIN[k][0],3);f.position.y=-.9;o.add(f);o.k=k;g.pop(o);return o});const h=await g.tap(fs,{near:210,line:['꽃도 꽂아 줄까?','A flower too?']});gone(g,fs.filter(o=>o!==h));await g.fly(h,u.hd.localToWorld(new V3(.7,.75,.6)),.5,1);gone(g,[h]);const f=C.flower(C.RAIN[h.k][0],1.6).userData.head;f.position.set(.62,.72,.55);f.rotation.set(1.1,0,-.4);u.hd.add(f);g.pop(f);snd.sparkle();u.fl=h.k;await g.wait(.5)}
    u.hop(2,.6);toto.clap();await g.tell('짜잔! 정말 반짝반짝해!','Ta-da! So sparkly!',1.4);
    /* 하늘을 날기 */
    /* 발밑은 폭신한 구름 바다 */
    const cloudSea=()=>{const q=S.group([0,0,0],g.scene),m=['#FFFFFF','#F1F6FD','#FBF3FA'].map(c=>clay(c,{rough:1,rim:.1,glow:'#B9CCE8',glowI:.16}));for(let j=0;j<5;j++)for(let i=0;i<17;i++){const x=-19+i*2.35+(j%2)*1.2,z=-10+j*3.3,k=.95+((i*7+j*3)%5)*.17,y=-2.75-j*.3+((i*5+j*2)%4)*.2;S.ball(k,m[(i+j)%3],[x,y,z],{to:q,cast:false});S.ball(k*.68,m[(i+j+1)%3],[x+k*.8,y+k*.42,z+.35],{to:q,cast:false});S.ball(k*.55,m[(i+j+2)%3],[x-k*.7,y+k*.5,z+.5],{to:q,cast:false})}S.box(60,.4,30,m[1],[0,-3.7,0],{to:q,cast:false});K.bake(q);const p=q.position;g.upd.add((dt,t)=>{p.x=Math.sin(t*.35)*1.1;p.y=Math.sin(t*.8)*.1})};
    const look=u.look.slice(),fl=u.fl,where=shuf(['wood','park','castle'])[0];let bk,cl;
    await B.scene(g,()=>{bk=B.back(g,where,{z:-20,k:1,y:-3.5});C.ground(g,{wood:'#DCE38E',park:'#C9B4E6',castle:'#D2DF7C'}[where]).position.y=-3.6;cloudSea();cl=[0,1,2,3,4,5].map(i=>{const c=C.cloud(1+(i%3)*.35);c.position.set(-12+i*5,[-.6,7.6,.2,8.6,-1,7][i],-3-(i%2)*2);g.scene.add(c);return c});u=unicorn(g,{look,at:[-2.4,1.3,0],s:.95,ry:1.05});u.fly=true;u.run=5;if(fl!=null){const f=C.flower(C.RAIN[fl][0],1.6).userData.head;f.position.set(.62,.72,.55);f.rotation.set(1.1,0,-.4);u.hd.add(f)}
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
