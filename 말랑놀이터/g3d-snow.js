/* 말랑 놀이터 3D 놀이 ⑮ 눈사람 만들기(snow3d)
   눈 내리는 들판에서 눈덩이를 쓱쓱 굴려 몸과 머리를 만들고, 쌓은 뒤 코·모자·목도리·팔·단추로 꾸밉니다.
   단계: 1 몸 굴리기 + 토토가 머리를 만들어 줌 + 코·모자(2개 중) / 2 머리도 굴려서 올리기, 고르기 3개 /
         3 목도리 색 찾기 / 4 나뭇가지 팔 + 단추 콕콕콕 / 5 목도리 4색 + 구름을 꾹 눌러 눈을 더 내리기.
   만든 눈사람은 이 기기에 셋까지 남아(mallang_3d_snow) 다음에 뒤에서 손을 흔듭니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.BG)return;
const {S,SHAPE,clay,TH,V3,snd,clamp}=T,PI=Math.PI;
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const KEY='mallang_3d_snow';
const load=()=>{const l=M.store.get(KEY,null);return Array.isArray(l)?l.filter(q=>q&&typeof q==='object'&&Number.isInteger(q.h)&&Number.isInteger(q.n)).slice(-3):[]};
const save=l=>{try{M.store.set(KEY,l.slice(-3))}catch(e){}};
const HC=['#EE6F7A','#6FB7E3','#F7C948','#8FC48A','#B48AE8'];
const snowM=()=>clay('#FFFFFF',{rough:.9}),coal=()=>clay('#3A3238',{rough:.35,env:1.2,rim:0});

/* ---------- 코 ---------- */
const NOSE=[
  ['당근 코','A carrot nose',()=>{const o=new TH.Group();S.cone(.13,.62,clay('#F6954A'),[0,0,.28],{to:o,r:[PI/2,0,0]});return o}],
  ['빨간 코','A red nose',()=>{const o=new TH.Group();S.ball(.17,clay('#E5605A',{rough:.3,env:1.1}),[0,0,.08],{to:o});return o}],
  ['하트 코','A heart nose',()=>{const o=new TH.Group();S.cookie('heart',q=>SHAPE.heart(q),.25,clay('#F58CB4'),[0,-.02,.06],{to:o,s:[.26,.26,.4]});return o}]
];
/* ---------- 모자: 가운데 아래가 (0,0) ---------- */
const HAT=[
  ['털모자','A knit hat',c=>{const o=new TH.Group();S.lathe('snbeanie',[[.66,0],[.7,.12],[.66,.3],[.55,.52],[.36,.68],[.15,.75],[0,.76]],clay(c,{rough:.85}),[0,-.06,0],{to:o});S.ring(.66,.11,clay('#FFFDF7',{rough:.85}),[0,0,0],{to:o,r:[PI/2,0,0]});S.ball(.21,clay('#FFFDF7',{rough:.9}),[0,.78,0],{to:o});return o}],
  ['멋쟁이 모자','A top hat',c=>{const o=new TH.Group(),k=clay('#3A3540',{rough:.4});S.cyl(.95,.95,.08,k,[0,.02,0],{to:o});S.cyl(.52,.56,.95,k,[0,.52,0],{to:o});S.cyl(.57,.58,.18,clay(c),[0,.18,0],{to:o});return o}],
  ['냄비 모자','A pot hat',c=>{const o=new TH.Group(),m=clay('#BAC3D0',{rough:.25,env:1});S.cyl(.66,.62,.66,m,[0,.33,0],{to:o});S.cyl(.72,.72,.08,m,[0,.04,0],{to:o});for(const s of[-1,1])S.caps(.07,.34,clay(c),[.82*s,.42,0],{to:o,r:[0,0,PI/2]});S.ball(.12,clay(c),[0,.7,0],{to:o});return o}],
  ['꽃 모자','A flower hat',c=>{const o=HAT[0][2](c);const f=C.flower('#F59BB1',2.2);f.position.set(.42,.3,.38);f.rotation.set(.5,0,-.6);o.add(f);return o}]
];
/* ---------- 눈사람 ---------- */
function snowman(g,o={}){
  const root=S.group(o.at||[0,0,0],g.scene),b=S.group([0,0,0],root),sn=snowM(),ink=coal();
  const bot=S.group([0,0,0],b);S.ball(1.2,sn,[0,1.1,0],{to:bot});
  [[.7,1.6,.75],[-.85,.8,.75],[.2,.5,1.05],[-.4,1.9,.6]].forEach(([x,y,z])=>S.ball(.16,sn,[x,y,z],{to:bot,cast:false}));
  const top=S.group([0,2.75,0],b);S.ball(.82,sn,[0,0,0],{to:top});
  for(const s of[-1,1]){S.ball(.09,ink,[.27*s,.2,.74],{to:top,cast:false});S.ball(1,clay('#FF9DAA',{rim:0}),[.46*s,-.08,.62],{to:top,s:[.13,.08,.05],cast:false})}
  const mo=S.arc(.2,.035,PI,ink,[0,-.16,.76],{to:top,cast:false,r:[0,0,PI]});
  const nose=S.group([0,.02,.78],top),hat=S.group([0,.6,0],top),scarf=S.group([0,-.6,0],top),arms=S.group([0,0,0],b),btn=S.group([0,0,0],b);
  const sm={o:root,root,b,bot,top,nose,hat,scarf,look:{h:-1,hc:0,n:-1,sc:null,a:0,bt:0},
    setNose(k){nose.clear();nose.add(NOSE[k][2]());sm.look.n=k;g.squash(top,.1)},
    setHat(k,c){hat.clear();const q=HAT[k][2](c);hat.add(q);sm.look.h=k;sm.look.hc=Math.max(0,HC.indexOf(c));g.pop(q)},
    setScarf(c){scarf.clear();const m=clay(c,{rough:.85});S.ring(.64,.17,m,[0,0,0],{to:scarf,r:[PI/2,0,0]});S.box(.34,.8,.14,m,[.38,-.42,.6],{to:scarf,round:.06,r:[.15,0,.18]});S.box(.36,.08,.16,clay('#FFFDF7',{rough:.85}),[.4,-.62,.64],{to:scarf,round:.03,r:[.15,0,.18]});sm.look.sc=c;g.squash(top,.08)},
    setArms(){arms.clear();for(const s of[-1,1]){const a=S.group([.95*s,1.65,0],arms);S.caps(.06,1,clay('#9A6A44'),[.45*s,.3,0],{to:a,r:[0,0,-s*1.05]});S.caps(.04,.32,clay('#9A6A44'),[.72*s,.62,0],{to:a,r:[0,0,-s*.3]});a.userData.s=s}sm.look.a=1},
    addButton(i){const y=[1.72,1.32,.92][i]||.92,z=Math.sqrt(Math.max(0,1.44-Math.pow(y-1.1,2)))+.03;const q=S.ball(.13,ink,[0,y,z],{to:btn,cast:false});g.pop(q,.13);sm.look.bt=i+1},
    mood(h){mo.rotation.z=h?PI:0;mo.position.y=h?-.16:-.26},
    hop:async(n=1,h=.5)=>{for(let i=0;i<n;i++){snd.up();await g.tw(b.position,{y:h},.2,'out');await g.tw(b.position,{y:0},.2,'in')}g.squash(b,.08)},
    wave:async()=>{const l=arms.children;if(!l.length)return;for(let i=0;i<2;i++){await Promise.all(l.map(a=>g.tw(a.rotation,{z:.5*a.userData.s},.18)));await Promise.all(l.map(a=>g.tw(a.rotation,{z:0},.18)))}}};
  const L=o.look;if(L){if(L.n>=0&&NOSE[L.n])sm.setNose(L.n);if(L.h>=0&&HAT[L.h])sm.setHat(L.h,HC[L.hc]||HC[0]);if(L.sc)sm.setScarf(L.sc);if(L.a)sm.setArms();for(let i=0;i<(L.bt|0);i++)sm.addButton(i)}
  sm.mood(true);
  const ph=Math.random()*6;g.upd.add((dt,t)=>{b.rotation.z=Math.sin(t*1.6+ph)*.03});
  root.scale.setScalar(o.s||1);if(o.ry)root.rotation.y=o.ry;root.userData.mid=[0,2,.8];
  if(!o.still)g.react(root,()=>{snd.giggle();sm.hop(1,.3)});
  return sm}

/* 고르는 받침: 흰 눈 쟁반 위에 물건 하나 */
function stand(g,x,thing){const o=S.group([x,1,4],g.scene);S.cyl(.95,1,.14,clay('#FFFDF7',{rough:.3}),[0,-.62,0],{to:o});S.ring(.95,.06,clay('#8CC8EC',{rough:.3}),[0,-.56,0],{to:o,r:[PI/2,0,0]});o.add(thing);o.userData.mid=[0,0,.3];g.pop(o);return o}
const row=n=>Array.from({length:n},(_,j)=>(j-(n-1)/2)*2.9);

/* 선물 실은 썰매 */
function sled(g,p){const o=S.group(p,g.scene),r=clay('#EE7C77',{rough:.4}),y=clay('#F6CB5C',{rough:.3});o.rotation.y=.5;for(const z of[-.6,.6]){S.tube([[-1.5,.12,z],[1.1,.12,z],[1.6,.3,z],[1.7,.75,z],[1.4,.95,z]],.07,y,{to:o});for(const x of[-.9,.6])S.cyl(.06,.06,.5,y,[x,.36,z],{to:o})}S.box(2.8,.2,1.5,r,[-.2,.68,0],{to:o,round:.09});S.box(.2,.9,1.5,r,[-1.5,1.1,0],{to:o,round:.09});
  [['#74BCEB','#FFFDF7',-.75,.62,.95],['#FBD35E','#EE7C77',.25,.5,.78],['#8CCB8A','#FFFDF7',-.3,1.35,.6]].forEach(([a,b,x,h,k])=>{const q=S.group([x,h>1?1.68:.78,h>1?0:.05],o);S.box(k,k*.85,k,clay(a),[0,k*.43,0],{to:q,round:.07});S.box(k*.18,k*.87,k*1.02,clay(b),[0,k*.43,0],{to:q,round:.02});const w=M.P3.bow(b);w.scale.setScalar(k*.75);w.position.y=k*.95;q.add(w)});g.react(o,()=>{snd.plop();g.squash(o)});return o}
T.game('snow3d',{name:'눈사람 만들기',en:'Build a snowman',max:5,look:{sky:['#A9D3F0','#E3F1FA','#FFFFFF'],shadow:12},
  build(g){M.BG.base(g)},
  async play(g,lv){
    const B=M.BG,old=load();let sm,toto,fr=[],cl=null;
    const field=()=>{B.back(g,'ice',{z:-16,k:.8});C.ground(g,'#DCEAF8');if(B.lush)B.lush(g,{kind:'snow',back:[-5,-7.4],front:[5.8,6.9],x0:-13,x1:13,seed:9});sled(g,[-8.2,0,1.6]);B.drift(g,'snow',{n:30});
      for(const[x,z,k]of[[-7.6,-4,1.3],[-5.6,-6.4,1],[7.7,-4.4,1.4],[6,-6.6,1.05]]){const p=C.pine(k);p.position.set(x,0,z);g.scene.add(p);S.cone(.5*k,.5*k,snowM(),[0,2.3*k,0],{to:p,cast:false});S.cone(.72*k,.32*k,snowM(),[0,1.7*k,0],{to:p,cast:false})}};
    await B.scene(g,()=>{field();
      fr=old.slice(-2).map((l,i)=>snowman(g,{look:l,s:.5,at:[i?7.4:-7.6,0,-1.8],ry:i?-.4:.4}));
      sm=snowman(g,{at:[1.4,0,.4],ry:-.15,still:true});sm.bot.scale.setScalar(.3);sm.top.visible=false;
      toto=C.animal(g,'bunny',{at:[-3.9,0,1.8],s:.8,ry:.5});toto.look=sm.bot;
      if(lv>=5){cl=S.group([-4.6,6,-.5],g.scene);cl.add(C.cloud(1.3));C.face(cl,-.1,1,1.4);cl.userData.mid=[0,0,.6];cl.visible=false}},{eye:[0,4.8,14.6],look:[0,2.4,0]});
    await g.tell('하얀 눈이 펑펑 와요!','Snow is falling!',1.2);
    toto.hop(1,.4);await g.tell('우리 눈사람을 만들자!','Let us build a snowman!',1.2);
    /* 1. 몸: 눈덩이 굴리기 */
    await g.rub(sm.bot,3,{time:2.6,radius:1.6,sfx:'dough',line:['눈을 쓱쓱 굴려 보자!','Roll the snow!'],on:(q,k)=>{const s=.3+.7*clamp(k||0,0,1);sm.bot.scale.setScalar(s);g.puff('foam',[sm.o.position.x,.2,sm.o.position.z+1.25*s],{n:1,size:.1})}});
    sm.bot.scale.setScalar(1);snd.thud();g.squash(sm.bot,.1);g.say('우와, 커다란 눈덩이!','Wow, a big snowball!');await g.wait(.9);
    /* 2. 머리: 1단계는 토토가 만들어 주고, 2단계부터는 직접 굴려서 올림 */
    const hb=S.group([-1.7,0,2.2],g.scene);S.ball(.82,snowM(),[0,.82,0],{to:hb});hb.userData.mid=[0,.8,.6];
    if(lv<=1){hb.scale.setScalar(.3);g.pop(hb,.3);toto.clap(2);await g.tw(hb.scale,{x:1,y:1,z:1},1.1,'out');await g.tell('토토가 작은 눈덩이를 만들었어!','Toto made a little snowball!',1.2);
      await g.tap(hb,{near:300,line:['작은 눈덩이를 콕! 위에 올리자!','Tap it! Put it on top!']})}
    else{hb.scale.setScalar(.3);g.pop(hb,.3);
      await g.rub(hb,2,{time:2.2,radius:1.3,sfx:'dough',line:['작은 눈덩이도 굴려 보자!','Roll a little one too!'],on:(q,k)=>{hb.scale.setScalar(.3+.7*clamp(k||0,0,1));g.puff('foam',[hb.position.x,.2,hb.position.z+.8],{n:1,size:.08})}});
      hb.scale.setScalar(1);snd.thud();
      await g.drag(hb,sm.bot,{near:320,line:['큰 눈덩이 위에 올려 주자!','Put it on the big one!']})}
    const head=sm.o.position.clone().add(new V3(0,2.75-.82,0));await g.fly(hb,head,.55,1.4);g.scene.remove(hb);
    sm.top.visible=true;snd.plop();g.squash(sm.b,.12);g.puff('foam',sm.top,{n:8,size:.12,spread:.7});
    await g.tell('눈사람이 됐다! 안녕?','It is a snowman! Hello!',1.2);
    /* 3. 코 */
    const n=lv<=1?2:3;
    const pick=async(list,make,line)=>{const ix=shuf(list.map((q,i)=>i)).slice(0,n),xs=row(ix.length),it=ix.map((k,j)=>{const o=stand(g,xs[j],make(k));o.k=k;return o});
      const h=await g.tap(it,{near:210,hint:it[1]||it[0],line});gone(g,it.filter(o=>o!==h));g.say(list[h.k][0]+'!',list[h.k][1]+'!');return h};
    const nz=await pick(NOSE,k=>{const q=NOSE[k][2]();q.scale.setScalar(2.2);q.rotation.y=-.5;return q},['어떤 코를 붙여 줄까?','Which nose?']);
    await g.fly(nz,sm.nose.getWorldPosition(new V3()),.5,1);gone(g,[nz]);sm.setNose(nz.k);snd.plop();sm.hop(1,.25);await g.wait(.7);
    /* 4. 모자 */
    const cs=shuf(HC);const ht=await pick(HAT,k=>{const q=HAT[k][2](cs[k%cs.length]);q.position.y=-.5;q.scale.setScalar(.95);return q},['모자도 씌워 주자!','A warm hat!']);
    await g.fly(ht,sm.hat.getWorldPosition(new V3()).add(new V3(0,.4,0)),.5,1);gone(g,[ht]);sm.setHat(ht.k,cs[ht.k%cs.length]);snd.sparkle();g.puff('star',sm.hat,{n:6,size:.16,spread:.6});await g.wait(.7);
    /* 5. 목도리 색 찾기 */
    if(lv>=3){const ix=shuf([0,1,2,3,4,6]).slice(0,lv>=5?4:3),xs=row(ix.length),r=Math.random()*ix.length|0;
      const ps=ix.map((k,j)=>{const q=new TH.Group();S.ring(.42,.13,clay(C.RAIN[k][0],{rough:.85}),[0,.05,0],{to:q});S.box(.26,.55,.1,clay(C.RAIN[k][0],{rough:.85}),[.22,-.42,.08],{to:q,round:.04});const o=stand(g,xs[j],q);o.c=C.RAIN[k][0];return o});
      await K.ask(g,ps,r,[C.RAIN[ix[r]][1]+' 목도리는 어디 있지?','Where is the '+C.RAIN[ix[r]][2].toLowerCase()+' scarf?'],{near:190});const h=ps[r];gone(g,ps.filter(p=>p!==h));
      await g.fly(h,sm.scarf.getWorldPosition(new V3()).add(new V3(0,0,.4)),.5,1);gone(g,[h]);sm.setScarf(h.c);snd.sparkle();g.say(C.RAIN[ix[r]][1]+' 목도리! 따뜻해!','A '+C.RAIN[ix[r]][2].toLowerCase()+' scarf! So warm!');await g.wait(.9)}
    /* 6. 나뭇가지 팔과 단추 */
    if(lv>=4){const tw=S.group([4.6,1.1,3.4],g.scene);for(const s of[-1,1])S.caps(.06,1,clay('#9A6A44'),[.3*s,0,0],{to:tw,r:[0,0,s*.4]});tw.userData.mid=[0,0,.3];g.pop(tw);
      await g.drag(tw,sm.bot,{near:320,line:['나뭇가지 팔을 붙여 주자!','Give it twig arms!']});gone(g,[tw]);sm.setArms();snd.plop();await sm.wave();
      for(let i=0;i<3;i++){await g.tap(sm.bot,{near:330,quiet:i>0,line:['배를 콕! 단추를 달자!','Tap the tummy! Add a button!']});sm.addButton(i);M.tone([523,659,784][i],.28,'triangle',.12);g.say(['하나!','둘!','셋!'][i],['One!','Two!','Three!'][i]);await g.wait(.45)}
      await g.wait(.5)}
    /* 7. 구름을 꾹: 눈이 더 펑펑 */
    if(cl){g.pop(cl);await g.wait(.4);
      await g.hold(cl,1,{near:400,line:['구름을 꾹! 눈을 더 내리자!','Press the cloud! More snow!'],on:()=>{snd.wind()}});
      g.squash(cl,.2);B.drift(g,'snow',{n:36});g.say('펑펑! 눈이 더 와요!','More snow!');await g.wait(1)}
    /* 끝: 살아난 눈사람 */
    snd.sparkle();g.joy(sm.top);sm.hop(2,.5);sm.wave();toto.clap(4);
    await g.tell('짜잔! 멋진 눈사람이 됐어!','Ta-da! A wonderful snowman!',1.6);
    await g.tap(sm.o,{near:360,line:['눈사람을 콕! 꼭 안아 주자!','Tap the snowman! Give it a hug!']});
    g.joy(sm.top);toto.hop(2,.5);fr.forEach(f=>{f.hop(2,.4)});
    save([...old,Object.assign({},sm.look)]);
    await g.tell('고마워! 또 같이 놀자!','Thank you! Let us play again!',2.4)}
});
M.S15={snowman,NOSE,HAT};
})();
