/* 말랑 놀이터 3D 놀이 ③ 과일 바구니 세기(count3d) · 모양 블록 집(shapes3d) · 깜짝 선물 낱말(words3d) · 동물 음악대(band3d)
   대본: 설계/3D/교육작가.md. 단계마다 새것 하나. 숫자 글자 없이 수는 바구니의 동그란 홈으로 보여 줍니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const KO=['','하나','둘','셋','넷','다섯'],EN=['','One','Two','Three','Four','Five'];
const CNT=['','한 개','두 개','세 개','네 개','다섯 개'];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function meadow(g,pic){if(!(M.BG&&M.BG.out(g,pic||'wood'))){C.ground(g,'#AFD893');C.hill(g.scene,-10,-13,12,6,'#BFE2A6');C.hill(g.scene,7,-15,15,7,'#B2D99A')}[[-7,8.6,-8,.9],[5,9.4,-9,1.1]].forEach(([x,y,z,k],i)=>{const c=C.cloud(k);c.position.set(x,y,z);g.scene.add(c);g.react(c,()=>{snd.squish();g.squash(c)});g.upd.add((dt,t)=>{c.position.x=x+Math.sin(t*.12+i)*1.4})});
  if(M.BG&&M.BG.lush){M.BG.lush(g,{back:[-3.8,-6.6],front:[4.6,5.8],x0:-13,x1:13,seed:pic?21:8,fly:3});return}
  for(let i=0;i<12;i++){const f=C.flower(['#F7A6AE','#FFFDF7','#FBD35E','#C9B5F0'][i%4],1.2);f.position.set(-9+i*1.65,0,i%2?-3.4-rnd(0,1):4.2+rnd(0,.6));g.scene.add(f)}}

/* ============================== 과일 바구니 세기 ============================== */
const FR={apple:['사과','apple','apples','#E8615C'],orange:['오렌지','orange','oranges','#F7A04A'],strawberry:['딸기','strawberry','strawberries','#EC5F66']};
/* 과일나무 잎 뭉치와 꽃. 과일이 달리는 앞쪽 가운데는 비움 */
function leafy(top){if(!M.BG||!M.BG.L)return;const {m,PUF,PET}=M.BG.L,q=S.group([0,0,0],top),B=[[0,.5,1.9],[-1.6,-.1,1.35],[1.6,-.05,1.4],[-.75,1.35,1.25],[.85,1.3,1.25]];for(let i=0;i<30;i++){const w=i/30*PI*2,dx=Math.cos(w),dy=Math.sin(w);let r=0;for(let t=0;t<3.4;t+=.05)if(B.some(([x,y,R])=>Math.hypot(dx*t-x,dy*t+.4-y)<R))r=t;const X=dx*(r-.12),Y=dy*(r-.12)+.4;m(PUF,['#A9DB95','#84C176','#B9E3A4'][i%3],[X,Y,.35],{to:q,s:[.42,.38,.4],cast:i%2===0});if(i%3===0){const z=.8,x=X*.86,y=(Y-.4)*.86+.4;for(let k=0;k<5;k++){const a=k/5*PI*2;m(PET,i%2?'#FFFFFF':'#FBC3D6',[x+Math.cos(a)*.12,y+Math.sin(a)*.12,z],{to:q,s:[.09,.09,.05]})}m(PET,'#FBD35E',[x,y,z+.04],{to:q,s:.06})}}M.PT.bake(q)}
T.game('count3d',{name:'과일 세기',en:'Count the fruit',max:5,look:{sky:['#A9D9EF','#E4F3F0','#FBF3DE'],shadow:10},
  build(g){meadow(g);
    const t=g.tree=S.group([-1.2,0,-2],g.scene);S.lathe('trunk',[[0,0],[.95,0],[.6,.5],[.48,1.6],[.62,2.8],[0,2.9]],clay('#A67C57'),[0,0,0],{to:t});const top=g.top=S.group([0,4,0],t);[[0,.5,0,1.9],[-1.6,-.1,.1,1.35],[1.6,-.05,.1,1.4],[-.75,1.35,-.1,1.25],[.85,1.3,-.1,1.25]].forEach(([x,y,z,r],i)=>S.ball(r,clay(i%2?'#8DC77F':'#9AD08A'),[x,y,z],{to:top}));leafy(top);
    top.userData.mid=[0,.2,1.4];g.toto=C.animal(g,'bunny',{at:[-5,0,1],s:.95,ry:.45});
    g.view([.1,5.2,16.4],[0,3,0],0)},
  async play(g,lv){
    const n=lv===1?1+(Math.random()*2|0):lv===5?1+(Math.random()*3|0):lv,k=C.pickNew('fruit',Object.keys(FR)),F=FR[k],{toto}=g;
    /* basket with n round dents */
    const bk=S.group([3.6,0,1.9],g.scene),bw=n>3?1.75:1.5;S.lathe('bk'+bw,[[0,0],[bw*.8,0],[bw*.95,.5],[bw,1.05],[bw*.9,1.05],[bw*.85,.72],[0,.72]],clay('#D9A878',{rough:.85}),[0,0,0],{to:bk});for(let i=0;i<3;i++)S.ring(bw*(.87+i*.055),.07,clay('#C08E60'),[0,.24+i*.38,0],{to:bk,r:[PI/2,0,0]});
    const pos=[[],[[0,0]],[[-.55,.05],[.55,.05]],[[-.6,-.3],[.6,-.3],[0,.55]],[[-.6,-.45],[.6,-.45],[-.6,.55],[.6,.55]],[[-.75,-.5],[.75,-.5],[-.75,.6],[.75,.6],[0,.05]]][n];
    const dents=lv===5?[]:pos.map(([x,z])=>S.cyl(.4,.34,.07,clay('#8F6846',{own:1,rim:0}),[x,.76,z],{to:bk,cast:false}));g.pop(bk);bk.userData.mid=[0,.9,0];
    let bub=null;if(lv===5){bub=S.group([-3.1,3.9,1.2],g.scene);S.ball(1,clay('#FFFFFF',{rough:.8}),[0,0,-.15],{to:bub,s:[1.35,.85,.12]});S.ball(.16,clay('#FFFFFF'),[-.95,-.95,0],{to:bub});for(let i=0;i<n;i++){const f=C.THING[k]();f.scale.setScalar(.62);f.position.set((i-(n-1)/2)*.72,0,.25);bub.add(f)}g.pop(bub)}
    /* ripen: little green buds swell while the tree is stroked */
    const show=lv===5?3:n,SP=[[-1.75,-.35,1.35],[0,.55,1.85],[1.75,-.3,1.4],[-.85,1.6,1.25],[1,1.65,1.2]];
    const fr=[];for(let i=0;i<show;i++){const o=C.THING[k]();o.position.set(...SP[i]);g.top.add(o);o.scale.setScalar(.25);o.userData.g=S.ball(.56,clay('#A9CF7C',{own:1}),[0,0,0],{to:o});fr.push(o)}
    toto.hop();await g.rub(g.top,2.5,{radius:2.4,line:[`${F[0]} 나무를 쓱쓱!`,'Rub the tree!'],on:(q,p)=>{g.top.rotation.z=Math.sin(g.t*9)*.03;fr.forEach((o,i)=>{const s=lerp(.25,1.12,clamp(p*1.3-i*.06,0,1));o.scale.setScalar(s)});if(Math.random()<.2)g.puff('leaf',q,{n:1,v:[0,-.6,.4],size:.14,life:1.4})}});
    g.top.rotation.z=0;fr.forEach(o=>{g.tw(o.userData.g.scale,{x:.01,y:.01,z:.01},.4).then(()=>{o.userData.g.visible=false});g.scene.attach(o)});snd.sparkle();await g.tell('우와, 다 익었다!','They are ready!',1.1);
    const inB=[];let first=true;
    while(inB.length<n){
      const left=fr.filter(o=>!inB.includes(o));const {item}=await g.drag(left,bk,{quiet:!first,line:lv===5?[`토토는 ${CNT[n]} 먹고 싶대!`,`${EN[n]}, please!`]:['하나씩 따서 담자!','Pick one by one!']});first=false;
      const i=inB.length,[x,z]=pos[i];await g.fly(item,bk.localToWorld(new V3(x,1.12,z)),.42,1.3);bk.attach(item);inB.push(item);snd.thud();g.squash(bk,.06);M.tone([523,587,659,784,880][i],.4,'triangle',.16);if(dents[i])dents[i].material.color.set('#F6CB5C');g.say(KO[i+1]+'!',EN[i+1]+'!');toto.hop(1,.3);await g.wait(.55);
      if(bub)g.squash(bub.children[1+Math.min(n,i+1)]||bub)}
    /* the total, touched once: they jump in turn */
    g.view([1.6,4.6,12],[2,1.9,.6]);await g.wait(.6);
    for(let i=0;i<n;i++){const o=inB[i],y=o.position.y;g.say(KO[i+1],EN[i+1]);M.tone([523,587,659,784,880][i],.35,'triangle',.15);await g.tw(o.position,{y:y+.55},.18,'out');await g.tw(o.position,{y},.24,'bounce');await g.wait(.55)}
    await g.tell(`모두 ${CNT[n]}! ${F[0]} ${CNT[n]}!`,`${EN[n]} ${n>1?F[2]:F[1]}!`,1.9);
    /* juice: as many cups as fruit, as many friends as cups */
    if(bub)g.scene.remove(bub);g.view([0,4.6,13.6],[0,2,0]);
    const pals=lv===5?[toto]:[toto,...['bear','cat','dog','duck'].slice(0,n-1).map(k2=>C.animal(g,k2,{at:[9,0,.4],s:.82}))];const X=i=>(i-(pals.length-1)/2)*(pals.length>4?2.15:2.4)-.2;
    g.tw(g.tree.position,{z:-5},.8);g.tw(bk.position,{x:X(pals.length-1)+2.7,z:-.2},.8);await Promise.all(pals.map((a,i)=>a.walk([X(i),0,.2],7)));
    const cups=pals.map((a,i)=>{const o=S.group([X(i),.02,2.5],g.scene);S.lathe('glass',[[0,0],[.4,0],[.52,1.05],[.46,1.05],[.36,.08],[0,.08]],clay('#F2FAFB',{alpha:.45,rough:.05,env:1.5}),[0,0,0],{to:o});const j=S.cyl(.44,.35,.86,clay(F[3],{rough:.2}),[0,.09,0],{to:o,cast:false});j.geometry=T.geo('juice',()=>{const q=new TH.CylinderGeometry(.44,.35,.86,24);q.translate(0,.43,0);return q});j.scale.y=.02;S.cyl(.04,.04,1.2,clay('#FFFDF7'),[.16,.8,0],{to:o,r:[0,0,-.2]});o.userData.j=j;g.pop(o);return o});
    inB.forEach(o=>{g.scene.attach(o)});
    await g.hold([bk,...cups],.9,{line:['꾹! 주스를 만들자!','Press! Make juice!'],hint:bk,on:p=>{cups.forEach((c,i)=>{c.userData.j.scale.y=Math.max(.02,p)});snd.bubble()}});
    inB.forEach((o,i)=>{if(cups[i])g.fly(o,cups[i].position.clone().setY(1.2),.4,.8).then(()=>{g.puff('drop',o,{n:6,grav:6,size:.12,v:[0,1.6,0]});g.scene.remove(o)});else g.scene.remove(o)});await g.wait(.5);
    await g.tap([...cups,...pals.map(p=>p.root)],{line:['다 같이 짠! 마시자!','Cheers!']});await Promise.all(pals.map(async(a,i)=>{await g.wait(i*.12);await g.fly(cups[i],[X(i),1.35,1.35],.35,.3);a.mood('yum');snd.munch();await g.tw(cups[i].userData.j.scale,{y:.02},1);a.mood('happy')}));
    pals.forEach(a=>a.hop(2));g.joy(new V3(0,4,1));await g.tell('냠냠! 네가 땄어!','Yummy! You did it!',2.6)}
});

/* ============================== 모양 블록 집 ============================== */
const SH={circle:['동그라미','Circle'],square:['네모','Square'],tri:['세모','Triangle']};
T.game('shapes3d',{name:'모양 집 짓기',en:'Shape house',max:5,look:{sky:['#AEDCF0','#F0F3E6'],shadow:10},
  build(g){meadow(g,'castle');g.toto=C.animal(g,'bunny',{at:[5.5,0,-.2],s:.8,ry:-.45});g.view([.2,5,16.6],[0,3.1,0],0)},
  async play(g,lv){
    const bear=C.animal(g,C.pickNew('tenant',['bear','cat','dog']),{at:[-4.2,0,2],s:.86,ry:.4}),nm={bear:'곰',cat:'고양이',dog:'강아지'}[bear.kind],nmE={bear:'Bear',cat:'Kitty',dog:'Puppy'}[bear.kind];
    const h=S.group([.6,0,-1.2],g.scene);const wm=clay('#D9D4CC',{own:1,rough:.9}),rm=clay('#CFC9C1',{own:1,rough:.9});
    const wall=S.box(5.6,4.4,2.6,wm,[0,2.2,0],{to:h,round:.3});const roof=T.mesh(T.geo('roof2',()=>{const s=new TH.Shape();s.moveTo(-3.4,0);s.lineTo(3.4,0);s.lineTo(0,2.9);s.closePath();const e=new TH.ExtrudeGeometry(s,{depth:2.9,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:5});e.translate(0,0,-1.45);return e}),rm,[0,4.35,0],{to:h});
    /* holes: [shape, x, y, size, colour] */
    const COL=['#EE7C77','#F8CE5E','#6FB7E3'],ST={
      1:[['circle',-1.35,2.75,.72,2],['circle',1.35,2.75,.72,2]],2:[['circle',-1.25,2.85,.78,2],['square',1.2,1.45,.95,0]],3:[['circle',-1.45,2.8,.76,2],['square',1.2,1.4,.95,0],['tri',0,5.35,.72,1]],
      4:[['circle',-1.75,2.4,.7,0],['circle',0,2.4,.7,1],['circle',1.75,2.4,.7,2]],5:[['circle',-1.5,2.95,.9,2],['circle',1.75,3.35,.5,2],['square',-1.5,1.0,.55,0],['square',1.3,1.45,1.0,0]]}[lv];
    const holes=ST.map(([k,x,y,s,c],i)=>{const o=S.group([x,y,k==='tri'?1.66:1.32],h);const rim=S.cookie(k,q=>SHAPE[k](q),.25,clay(lv===4?COL[c]:'#FFFDF7'),[0,0,-.06],{to:o,s:[s*1.18,s*1.18,.5]});S.cookie(k,q=>SHAPE[k](q),.25,clay('#7A6A62',{rim:0}),[0,0,.0],{to:o,s:[s,s,.45],cast:false});Object.assign(o,{k,c,s,i});return o});
    g.pop(h);await g.wait(.5);
    await g.rub(h,3,{radius:2.6,hint:S.group([0,3,1.5],h),line:[`${nm} 집을 짓자! 쓱쓱!`,`Build ${nmE}'s house! Rub!`],on:(q,p)=>{snd.squish();wm.color.set('#D9D4CC').lerp(new TH.Color('#FBE3C0'),p);rm.color.set('#CFC9C1').lerp(new TH.Color('#EE9A86'),p);if(Math.random()<.2)g.puff('spark',q,{n:1,size:.1})}});
    /* 벽이 다 되면 기와, 처마, 굴뚝, 주춧돌이 뿅 */
    if(M.BG&&M.BG.roof){const rf=M.BG.roof(h,{w:3.4,h:2.9,y:4.4,z:1.66,chim:[1.7,1.5],hole:lv===3?[-1.25,1.25,.05,1.85]:null});M.BG.stones(h,{w:2.8,h:4.3,z:1.3});rf.userData.ghost=1;g.pop(rf);snd.plop();g.puff('spark',[.6,6,1.2],{n:9,size:.15,spread:1.6})}
    await g.tell('쓱쓱, 벽이 됐네!','What a nice wall!',1.2);
    const mk=o=>{const b=S.cookie(o.k,q=>SHAPE[o.k](q),.25,clay(COL[o.c],{rough:.4}),[0,0,0],{s:[1,1,1]});const w=new TH.Group();b.scale.set(o.s*.97,o.s*.97,1.5);w.add(b);C.face(w,o.k==='tri'?-.12*o.s:0,.26,o.s*1.05);w.userData.k=o.k;w.userData.h=o;return w};
    /* which blocks come out together */
    const waves=lv===1?[[0],[1]]:lv===5?[[0,1],[2,3]]:[holes.map((_,i)=>i)];let miss=0,said=false;
    for(const wv of waves){let bl=shuffle(wv.slice()).map((hi,i,a)=>{const b=mk(holes[hi]);b.position.set((i-(a.length-1)/2)*2.7+1.1,.95,3.5);g.scene.add(b);g.pop(b);return b});let open=wv.map(i=>holes[i]);
      while(bl.length){const r=await g.drag(bl,open,{learn:true,near:200,quiet:said,line:['맞는 자리에 쏙!','Pop it in!'],match:(i,t)=>miss>=2||(i.userData.k===t.k&&(lv!==4||i.userData.h.c===t.c)&&(lv!==5||i.userData.h.s===t.s)),
          lift:i=>{const o=open.find(t=>t===i.userData.h);if(o)g.squash(o,.12);const [ko,en]=SH[i.userData.k];g.say(lv===4?['빨강','노랑','파랑'][i.userData.h.c]:lv===5?(i.userData.h.s>.7?'큰 ':'작은 ')+ko:ko,lv===4?['Red','Yellow','Blue'][i.userData.h.c]:lv===5?(i.userData.h.s>.7?'Big ':'Small ')+en.toLowerCase():en)},
          wrong:i=>{miss++;snd.giggle();const t=i.userData.h;g.squash(t,.2);g.puff('spark',t,{n:4,size:.1});g.say('여기 자리가 반짝!','Here!')}});said=true;miss=0;
        const o=r.item.userData.h;bl=bl.filter(b=>b!==r.item);open=open.filter(t=>t!==o);await g.fly(r.item,o.getWorldPosition(new V3()).add(new V3(0,0,.25)),.3,.3);o.attach(r.item);await g.tw(r.item.position,{z:.0},.16,'in');snd.thud();g.squash(h,.03);g.puff('star',o,{n:3,size:.14});
        const [ko,en]=SH[o.k];g.say(ko+', 쏙!',en+'!');await grow(g,o,r.item);await g.wait(.5)}}
    /* if this level has no door hole there is one already */
    const door=S.group([lv===2||lv===3||lv===5?1.2:0,0,1.36],h);const dh=holes.find(o=>o.k==='square'&&o.s>.8);if(!dh){S.box(1.5,1.55,.2,clay('#EE7C77'),[0,.8,0],{to:door,round:.2});S.ball(.1,clay('#F6CB5C'),[.5,.8,.16],{to:door})}
    const dTarget=dh||door;const dw=dTarget.getWorldPosition(new V3());
    const leaf=dh?dh.children[dh.children.findIndex(c=>c.userData.k)]:door.children[0],lx=leaf.position.x,lw=dh?dh.s:.75;const open=o=>Promise.all([g.tw(leaf.scale,{x:o?.12:1},.5),g.tw(leaf.position,{x:lx-(o?lw*.9:0)},.5)]);
    snd.sparkle();await open(true);bear.mood('happy');bear.look=dTarget;
    await g.tap(bear.root,{near:220,line:[`집이 됐다! ${nm}, 들어가!`,`Your home, ${nmE}!`]});await bear.walk([dw.x-.1,0,dw.z+1.7],6,PI);await bear.walk([dw.x,.0,dw.z-1.4],5,PI);bear.root.visible=false;await open(false);await g.wait(.4);
    const w=holes.find(o=>o.k==='circle');const lamp=clay('#FFE9A8',{glow:'#FFC85A',glowI:.75});holes.filter(o=>o.k==='circle').forEach(o=>{o.children[2]&&(o.children[2].children[0].material=lamp)});g.tw(g.sun,{intensity:.75},1.6);g.tw(g.hemi,{intensity:.7},1.6);g.sun.color.set('#FFC9A0');snd.sparkle();
    bear.root.visible=true;bear.root.position.set(3.1,.0,1.4);bear.root.rotation.y=-.4;g.pop(bear.root,.86);bear.wave(3);bear.mood('happy');g.toto.hop(2);g.joy(new V3(.6,5.6,1));await g.tell('네가 지은 집이야! 고마워!','You built my house! Thank you!',3);
    async function grow(g,o,b){if(o.k==='circle'){S.box(o.s*2.4,.16,.42,clay('#FFFDF7'),[0,-o.s*1.12,.1],{to:o,round:.07});for(let i=0;i<3;i++){const f=C.flower(['#F7A6AE','#FBD35E','#C9B5F0'][i],1.1);f.position.set((i-1)*o.s*.7,-o.s*1.08,.16);o.add(f);g.pop(f)}}
      else if(o.k==='square'){const kn=S.ball(.1,clay('#F6CB5C',{rough:.25}),[o.s*.55,0,.42],{to:b});g.pop(kn)}
      else{const ch=S.group([1.6,5.7,-.3],h);S.box(.7,1.3,.7,clay('#F3B0A0'),[0,0,0],{to:ch,round:.08});S.box(.86,.22,.86,clay('#FFFDF7'),[0,.7,0],{to:ch,round:.08});g.pop(ch);g.every(()=>{if(Math.random()<.02)g.puff('heart',ch,{n:1,size:.16,v:[0,1.2,0],life:2})})}}
  }
});

/* ============================== 깜짝 선물 낱말 ============================== */
/* name: [ko, en, 소리말, 소리(엔진)] */
const W={
  animal:{dog:['강아지','dog','멍멍'],cat:['고양이','cat','야옹'],duck:['오리','duck','꽥꽥'],pig:['돼지','pig','꿀꿀'],cow:['소','cow','음매'],elephant:['코끼리','elephant','뿌우']},
  fruit:{apple:['사과','apple','아삭'],banana:['바나나','banana','쭈욱'],grapes:['포도','grapes','톡톡'],strawberry:['딸기','strawberry','냠냠'],orange:['오렌지','orange','새콤'],watermelon:['수박','watermelon','쩌억']},
  ride:{car:['자동차','car','부릉'],bus:['버스','bus','빵빵'],train:['기차','train','칙칙폭폭'],plane:['비행기','airplane','슈웅'],boat:['배','boat','통통'],firetruck:['소방차','fire truck','삐뽀']},
  mine:{ball:['공','ball','데굴데굴'],cup:['컵','cup','꿀꺽'],hat:['모자','hat','쏘옥'],shoes:['신발','shoes','콩콩'],umbrella:['우산','umbrella','활짝'],bed:['침대','bed','쿨쿨']},
  sky:{sun:['해','sun','쨍쨍'],moon:['달','moon','코오'],star:['별','star','반짝반짝'],cloud:['구름','cloud','둥실둥실'],flower:['꽃','flower','방긋'],tree:['나무','tree','살랑살랑']}
};
const CLASH=[['car','bus'],['bus','firetruck'],['car','firetruck'],['apple','strawberry'],['apple','orange'],['moon','star']];
const voice={dog:()=>{snd.slide(420,260,.12,.2,'sawtooth');setTimeout(()=>snd.slide(420,260,.12,.2,'sawtooth'),200)},cat:()=>snd.slide(520,820,.18,.12,'triangle'),duck:()=>{snd.slide(340,300,.12,.14,'square');setTimeout(()=>snd.slide(340,290,.14,.14,'square'),190)},pig:()=>{snd.noise(.12,260,3,.3);setTimeout(()=>snd.noise(.14,240,3,.3),180)},cow:()=>snd.slide(190,130,.7,.2,'sawtooth'),elephant:()=>snd.slide(300,620,.5,.12,'sawtooth'),
  car:()=>snd.fx('honk',{v:.5}),bus:()=>snd.fx('honk',{v:.5,rate:.8}),train:()=>{snd.fx('whistle',{v:.45});},plane:()=>snd.noise(.8,500,1,.14,2400),boat:()=>[0,.16,.32].forEach(d=>M.tone(160,.1,'triangle',.2,d)),firetruck:()=>[523,392,523,392].forEach((f,i)=>M.tone(f,.2,'triangle',.12,i*.2)),ball:()=>[0,.18,.32,.42].forEach(d=>M.tone(180,.08,'sine',.25,d))};
for(const k of['dog','cat','pig','cow']){const f=voice[k];voice[k]=()=>{if(!(M.REAL&&M.REAL.cry(k,{v:.6})))f()}}
function make(g,k,s=1){
  /* animals that exist as full actors come alive, others are clay things with a wobble */
  if(['dog','cat','duck','pig'].includes(k)){const a=C.animal(g,k,{s:.62*s,quiet:true});a.root.userData.act=a;a.root.userData.mid=[0,1.7,0];return a.root}
  const o=C.THING[k](),w=new TH.Group();w.add(o);o.position.y=(o.userData.lift||0)+({apple:.5,orange:.5,strawberry:.6,banana:.75,grapes:.6,watermelon:.62}[k]||0);const b=new TH.Box3().setFromObject(w),sz=b.getSize(new V3());const f=2.1/Math.max(sz.y,sz.x*.85,sz.z*.8);w.scale.setScalar(f*s);w.userData.mid=[0,sz.y/2,0];w.userData.thing=o;g.scene.add(w);return w}
async function perform(g,o,k,n=0){(voice[k]||snd.sparkle)();const a=o.userData.act;if(a){if(n%3===0){a.mood('happy');return a.hop(1,.5)}if(n%3===1)return a.spin(.7);return a.wave(2)}
  const y=o.position.y;if(['car','bus','train','firetruck','boat'].includes(k)){const x=o.position.x;(o.userData.thing.userData.wheels||[]).forEach(w=>g.tw(w.rotation,{z:w.rotation.z-9},.9));await g.tw(o.position,{x:x+.7},.4);return g.tw(o.position,{x},.5)}
  if(k==='plane'||k==='cloud'||k==='star'){await g.tw(o.position,{y:y+.9},.45,'out');return g.tw(o.position,{y},.5)}if(n%2){return g.tw(o.rotation,{y:o.rotation.y+PI*2},.8)}await g.tw(o.position,{y:y+.6},.2,'out');await g.tw(o.position,{y},.3,'bounce');return g.squash(o)}
T.game('words3d',{name:'깜짝 선물 낱말',en:'Surprise words',max:5,look:{sky:['#F8E6D2','#FDF6EC']},
  build(g){C.room(g,{wall:'#F9E9D2',lower:'#DDEBD3',lowerH:1.8,floor:['#E6C096','#DFB688'],z:-4.2});C.windowBox(g.scene,[-4.4,5.3,-4],{w:2.8,h:2.5,curtain:'#A8CFA0',art:M.PIC&&M.PIC.castle?'castle':'garden'});C.garland(g.scene,{y:8.3});S.cyl(4.6,4.6,.08,clay('#F7C9C0',{rough:1}),[0,.04,1.2],{to:g.scene,cast:false});S.cyl(3.7,3.7,.1,clay('#FFF3E4',{rough:1}),[0,.05,1.2],{to:g.scene,cast:false});
    g.shelfO=C.shelf(g.scene,[2.6,4.9,-3.5],7);g.shelfO.userData.mid=[0,.7,0];g.toto=C.animal(g,'bunny',{at:[1.78,0,-1.1],s:.92});g.view([0,5,14.3],[0,2.7,0],0);
    /* friends met before still sit on the shelf */
    const met=(M.store.get('mallang_3d_met',[])||[]).slice(-3);met.forEach((k,i)=>{const o=make(g,k,.5);o.position.set(.5+i*2.1,4.98,-3.4);o.userData.old=1;g.react(o,()=>{const w=find(k);g.say(w[0]+'!',w[1]+'!');perform(g,o,k,1)});(g.olds=g.olds||[]).push(o)});
    /* 아직 만난 친구가 적으면 선반에 화분, 별, 공을 놓아 둠 */
    for(let i=met.length;i<3;i++){const o=[()=>{const q=C.plant(.8);return typeof q==="function"?q():q},()=>{const q=new TH.Group();S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBD35E'),[0,.55,0],{to:q,s:.5});return q},()=>{const q=new TH.Group();S.ball(.42,clay('#74BCEB',{rough:.35}),[0,.42,0],{to:q});S.ring(.42,.05,clay('#FFFDF7'),[0,.42,0],{to:q});return q}][i]();o.position.set(.5+i*2.1,4.98,-3.4);o.userData.old=1;g.scene.add(o);g.react(o,()=>{snd.plop();g.squash(o)});(g.olds=g.olds||[]).push(o)}},
  async play(g,lv){
    const topic=lv===4?C.pickNew('wt',['animal','ride']):lv===5?'animal':C.pickNew('wt',Object.keys(W)),D=W[topic];
    const all=shuffle(Object.keys(D));const ks=[];for(const k of all){if(ks.length<3&&!ks.some(q=>CLASH.some(c=>c.includes(q)&&c.includes(k))))ks.push(k)}
    const COL=[['#F59BAA','#FFFDF7'],['#8CC8EC','#FBD35E'],['#B9D99B','#F59BAA']];const met=[];
    const gifts=ks.map((k,i)=>{const o=S.group([(i-1)*3.5,0,1.4],g.scene);const [a,b]=COL[i];S.box(2.1,1.7,2.1,clay(a),[0,.86,0],{to:o,round:.18});S.box(.36,1.72,2.14,clay(b),[0,.86,0],{to:o,round:.05});S.box(2.14,1.72,.36,clay(b),[0,.86,0],{to:o,round:.05});const l=S.group([0,1.75,0],o);S.box(2.3,.44,2.3,clay(a),[0,.1,0],{to:l,round:.16});S.box(.38,.46,2.32,clay(b),[0,.1,0],{to:l,round:.05});const w=M.P3.bow(b);w.scale.setScalar(1.7);w.position.y=.6;l.add(w);o.userData.lid=l;o.userData.mid=[0,1.2,0];o.k=k;g.pop(o);return o});
    const bob=g.every(()=>gifts.forEach((o,i)=>{if(!o.open){const f=(g.t+i*.8)%2.6;o.rotation.z=f<.5?Math.sin(f*25)*.035:0}}));
    g.toto.look=gifts[1];let left=gifts.slice(),n=0;const out={};
    while(left.length){let o;if(n===0){await g.rub(gifts[1],2.5,{radius:1.3,line:['쓱쓱, 선물을 벗기자!','Unwrap the present!'],on:(q,k)=>{snd.noise(.05,3500,1,.05);gifts[1].rotation.z=Math.sin(g.t*22)*.04;gifts[1].userData.lid.position.y=1.75+k*.3;if(Math.random()<.3)g.puff('leaf',q,{n:1,size:.14,v:[0,1,.8],grav:3})}});o=gifts[1];o.rotation.z=0}else o=await g.tap(left,{near:200,quiet:n>1,line:['또 누가 있을까? 콕!',"Who's next? Tap!"]});left=left.filter(x=>x!==o);o.open=1;const l=o.userData.lid;snd.up();await g.squash(o,.14);snd.sparkle();g.fly(l,[l.position.x+rnd(-1,1),7.5,-1.5],.8,.6).then(()=>{l.visible=false});g.puff('star',o,{n:5,size:.16,v:[0,2.4,.4]});
      const t=make(g,o.k,1.12);const s0=t.scale.x;t.position.set(o.position.x,.7,1.4);t.scale.setScalar(.1);g.tw(t.scale,{x:s0,y:s0,z:s0},.5,'back');await g.fly(t,[o.position.x,0,2.9],.6,2.2);g.tw(o.scale,{x:.01,y:.01,z:.01},.35).then(()=>{o.visible=false});const w=D[o.k];out[o.k]=t;met.push(o.k);g.say(w[0]+'!',cap(w[1])+'!');g.toto.hop(1,.3);await g.wait(1.3);
      {g.react(t,()=>{g.say(w[0]+'!',cap(w[1])+'!');perform(g,t,o.k,(t.userData.n=(t.userData.n||0)+1))});g.say(`${w[0]}, ${w[2]}!`,'');await perform(g,t,o.k,n)}n++}
    bob();ks.forEach((k,i)=>g.tw(out[k].position,{x:(i-1)*3.7},.4));
    /* everything can be touched again for its name */
    /* find it (level 2+): twice at most, and a different one still says its own name happily */
    const ask=lv===1?0:2,qs=shuffle(ks.slice()).slice(0,ask);
    for(const k of qs){const w=D[k];let pool=ks.slice();if(lv===2||lv===5){pool=[k,shuffle(ks.filter(q=>q!==k))[0]]}ks.forEach(q=>{g.tw(out[q].position,{z:pool.includes(q)?2.9:-.6},.4)});let miss=0;const line=lv===4?[`${w[2]}! 누구 소리지?`,'']:lv===5?[`${w[0]}, 코 자러 가자!`,`${cap(w[1])}, bedtime!`]:[`${w[0]} 어디 있지?`,`Where is the ${w[1]}?`];if(lv===4)(voice[k]||snd.sparkle)();
      for(;;){const h=await g.tap(pool.map(q=>out[q]),{near:170,line,quiet:miss>0,one:miss<2,hint:out[k]});const q=pool.find(z=>out[z]===h);if(q===k)break;miss++;const v=D[q];g.say(`얘는 ${v[0]}!`,`It's ${M.PT.an(v[1])}!`);await perform(g,h,q,0);await g.wait(.6);g.say(`${w[2]}, 나 여기!`,'Here I am!');g.tw(out[k].position,{z:3.6},.4);if(miss>1){const s=out[k].scale.x*1.2;g.tw(out[k].scale,{x:s,y:s,z:s},.4,'back')}await g.wait(.8)}
      g.say(`찾았다! ${w[0]}!`,`Yes! ${cap(w[1])}!`);g.puff('heart',out[k],{n:5,size:.16,spread:.8});await perform(g,out[k],k,1);await g.wait(.6);
      if(lv===5&&!g.bed){const b=g.bed=C.THING.bed();b.scale.setScalar(1.5);b.position.set(4.6,0,-.6);b.rotation.y=-.3;g.scene.add(b);b.userData.mid=[0,.8,0];g.pop(b,1.5);await g.drag(out[k],b,{near:260,line:['침대로 데려가자!','Take it to bed!']});await g.fly(out[k],[4.4,1.1,-.5],.5,1);out[k].userData.act&&out[k].userData.act.mood('sleep');await g.tell('쿨쿨, 잘 자!','Good night!',1.6);out[k].userData.act&&out[k].userData.act.mood('idle');await g.fly(out[k],[(ks.indexOf(k)-1)*3.7,0,2.9],.5,1)}}
    /* home on the shelf: one touch carries all three, one after another */
    (g.olds||[]).forEach(o=>g.scene.remove(o));ks.forEach(k=>g.tw(out[k].position,{z:2.9},.3));
    const r=await g.drag(ks.map(k=>out[k]),g.shelfO,{near:300,pick:140,line:['선반이 우리 집이야!','Home on the shelf!']});const order=[r.item,...ks.map(k=>out[k]).filter(x=>x!==r.item)];
    for(let i=0;i<3;i++){const o=order[i],s=o.scale.x*.62;snd.up();g.tw(o.scale,{x:s,y:s,z:s},.6);g.fly(o,[.3+i*2.3,4.98,-3.4],.6,1.4).then(()=>snd.plop());await g.wait(.42)}
    try{const m=(M.store.get('mallang_3d_met',[])||[]).filter(k=>!ks.includes(k));M.store.set('mallang_3d_met',m.concat(order.map(o=>ks.find(k=>out[k]===o))).slice(-12))}catch(e){}
    await g.wait(.7);g.toto.wave(2);g.joy(new V3(2.6,6,-2));await g.tell('여기가 우리 집! 또 만나자!','Home! See you!',2.6)}
});
const cap=s=>s[0].toUpperCase()+s.slice(1);const find=k=>{for(const t in W)if(W[t][k])return W[t][k]};
M.W3=W;

/* ============================== 동물 음악대 ============================== */
/* every note is one of 도 레 미 솔 라, so anything the child plays fits. A new small tune. */
const TUNE=[[523,1],[587,1],[659,2],[784,1],[659,1],[587,2],[523,1],[659,1],[784,1],[880,1],[784,3],[0,1],[880,1],[784,1],[659,2],[587,1],[659,1],[784,2],[659,1],[587,1],[523,1],[587,1],[523,3],[0,1]];
T.game('band3d',{name:'동물 음악대',en:'Animal band',max:5,look:{sky:['#F6C9A8','#FBE4C8','#F6EBD8'],sun:0xFFE0B8,shadow:10},
  build(g){if(!(M.BG&&M.BG.out(g,'park',{k:.9}))){C.ground(g,'#B4CF94');C.hill(g.scene,-9,-12,12,6,'#C2D9A2');C.hill(g.scene,8,-13,14,7,'#B6D096')}[[-8.4,-3,1.1],[8.6,-3.2,1.2],[-10,1,.9],[10.4,.6,1]].forEach(([x,z,k])=>{const t=C.pine(k*1.5);t.position.set(x,0,z);g.scene.add(t);g.react(t,()=>{snd.whoosh();g.squash(t)})});
    S.cyl(6.4,6.7,.6,clay('#D9A878'),[0,.3,-.4],{to:g.scene});S.cyl(6.1,6.1,.1,clay('#fff',{map:C.planks('#F0CFA2','#EAC596')}),[0,.63,-.4],{to:g.scene,cast:false});S.ring(6.45,.14,clay('#C08E60'),[0,.58,-.4],{to:g.scene,r:[PI/2,0,0]});
    for(const s of[-1,1]){S.cyl(.2,.24,6.4,clay('#C98A62'),[5.6*s,3.4,2.3],{to:g.scene})}S.cyl(.14,.14,11.6,clay('#C98A62'),[0,6.6,2.3],{to:g.scene,r:[0,0,PI/2]});for(let i=0;i<9;i++)S.ball(.2,clay(['#F7A6AE','#FBD35E','#9CCBEA','#B9D99B'][i%4],{glow:'#FFD27A',glowI:.18}),[-4.8+i*1.2,6.2-Math.sin(i/8*PI)*.5,2.4],{to:g.scene,cast:false});
    g.cur=[-1,1].map(s=>{const o=S.group([5.4*s,3.4,2.5],g.scene);for(let i=0;i<10;i++)S.caps(.34,5.2,clay(i%2?'#E58F8F':'#EE9F9B'),[-s*i*.6,0,(i%2)*.14],{to:o});return o});
    /* audience on stumps, backs turned a little */
    g.aud=['duck','pig','bunny'].map((k,i)=>{const x=(i-1)*3.1;S.cyl(.6,.68,.5,clay('#B98A62'),[x,.25,6.4],{to:g.scene});const a=C.animal(g,k,{at:[x,.45,6.4],s:.5,ry:PI});a.root.userData.gy=.45;return a});
    g.view([0,5.4,17],[0,2.9,0],0)},
  async play(g,lv){
    const Y=.68,ins=[];const add=(kind,x,z=.4)=>{const a=C.animal(g,kind,{at:[x,Y,z-1.1],s:.95,quiet:true});a.root.userData.gy=Y;return a};
    const mkDrum=x=>{const a=add('bear',x),o=S.group([x,Y,1.2],g.scene);S.cyl(.95,.8,1.05,clay('#EE7C77'),[0,.55,0],{to:o});const sk=S.cyl(.92,.92,.12,clay('#FFF8EA',{rough:.5}),[0,1.12,0],{to:o});S.ring(.95,.08,clay('#F6CB5C',{rough:.3}),[0,1.1,0],{to:o,r:[PI/2,0,0]});S.ring(.83,.08,clay('#F6CB5C',{rough:.3}),[0,.08,0],{to:o,r:[PI/2,0,0]});for(let i=0;i<8;i++){const t=i/8*PI*2;S.ball(1,clay('#FFFDF7'),[Math.cos(t)*.9,.58,Math.sin(t)*.9],{to:o,s:[.1,.32,.1],r:[0,-t,0]})}o.userData.mid=[0,1,0];return{k:'drum',a,o,ko:'둥둥',en:'Boom, boom!',hit(p=1){snd.slide(150,62,.32,.42);snd.noise(.05,300,1,.14);sk.scale.y=.4;g.tw(sk.scale,{y:1},.3,'back');g.squash(o,.1);a.body&&g.squash(a.bodyG,.06);g.tw(a.armL.rotation,{x:-1.7},.07).then(()=>g.tw(a.armL.rotation,{x:-.6},.14));g.puff('note',o.position.clone().setY(2.9),{n:1,size:.2,life:1.5,v:[0,1.5,0]})}}};
    const mkBell=x=>{const a=add('cat',x),o=S.group([x,Y,1.2],g.scene);S.cyl(.5,.6,.2,clay('#C98A62'),[0,.1,0],{to:o});S.cyl(.08,.08,1.2,clay('#C98A62'),[0,.7,0],{to:o});const h=S.group([0,1.35,0],o);S.ring(.6,.1,clay('#7DB9E8'),[0,0,0],{to:h});for(let i=0;i<6;i++){const t=i/6*PI*2;S.ball(.17,clay('#F6CB5C',{rough:.2,metal:.25,env:1}),[Math.cos(t)*.6,Math.sin(t)*.6,.05],{to:h})}o.userData.mid=[0,1.3,0];let n=0;return{k:'bell',a,o,ko:'찰랑찰랑',en:'Shake, shake!',hit(){const f=[1047,1175,1319,1568,1760][n++%5];M.tone(f,.35,'sine',.1);M.tone(f*2.4,.12,'sine',.03);snd.noise(.06,6000,1,.05);g.tw(h.rotation,{z:h.rotation.z+.5},.12).then(()=>g.tw(h.rotation,{z:0},.3,'back'));g.tw(a.head.rotation,{z:n%2?.2:-.2},.12);g.puff('heart',h.getWorldPosition(new V3()),{n:1,size:.14,life:1.4,v:[0,1.2,0]})}}};
    const mkHorn=x=>{const a=add('dog',x),o=S.group([x,Y,1.2],g.scene);S.cyl(.5,.6,.2,clay('#C98A62'),[0,.1,0],{to:o});S.cyl(.08,.08,.9,clay('#C98A62'),[0,.55,0],{to:o});const h=S.group([0,1.2,0],o);h.rotation.x=.25;S.lathe('horn',[[.1,-.8],[.12,.0],[.22,.5],[.62,.95],[.56,.95],[.16,.5]],clay('#F6CB5C',{rough:.2,metal:.25,env:1,side:TH.DoubleSide}),[0,0,0],{to:h,r:[PI/2,0,0]});o.userData.mid=[0,1.2,0];let n=0;return{k:'horn',a,o,ko:'빠아앙',en:'Toot!',hit(){const f=[392,440,523,440][n++%4];M.tone(f,.5,'sawtooth',.05);M.tone(f*2,.5,'triangle',.06);h.scale.set(1.25,1.25,1.1);g.tw(h.scale,{x:1,y:1,z:1},.5,'back');a.mood('ah');g.wait(.5).then(()=>a.mood('happy'));g.puff('bubble',h.localToWorld(new V3(0,0,1.2)),{n:2,size:.24,life:1.7,v:[0,.7,1]})}}};
    const list=lv===1||lv===5?[mkDrum(0)]:lv===2||lv===4?[mkDrum(-2.2),mkBell(2.2)]:[mkDrum(-3.6),mkBell(0),mkHorn(3.6)];ins.push(...list);
    ins.forEach(i=>i.o.visible=i.o.visible);
    await g.tap(g.cur,{near:1200,hint:new V3(0,3,0),line:['음악대가 왔어! 막을 콕!','Music time! Tap!']});snd.whoosh();g.cur.forEach((c,i)=>g.tw(c.scale,{x:.22},1));await g.wait(.7);ins.forEach(i=>{i.a.mood('happy');i.a.wave(2)});g.aud.forEach(a=>{a.hop(1,.3)});await g.wait(.9);
    g.view([0,5,15.4],[0,2.8,0]);
    /* meet each instrument once: first touch = its sound */
    for(const i of ins){await g.tap([i.o,i.a.root],{hint:i.o,near:190,line:[`콕! ${i.ko}!`,i.en]});i.hit();await g.wait(.28);i.hit();await g.wait(.6)}
    if(lv===5){/* copy the bear, then the bear copies the child */
      for(let r=0;r<2;r++){const n=2;g.say(r?'한 번 더 들어 봐!':'잘 들어 봐!','Listen!');await g.wait(1.3);for(let i=0;i<n;i++){ins[0].hit();await g.wait(.55)}await g.wait(.3);let c=0;await g.tap([ins[0].o,ins[0].a.root],{hint:ins[0].o,near:220,line:['이번엔 네 차례!','Your turn!']});ins[0].hit();c=1;let quiet=0;const live=g.live;g.react(ins[0].o,()=>{ins[0].hit();c++;quiet=0});while(quiet<1.4&&c<6){await g.wait(.2);quiet+=.2}g.unreact(ins[0].o);g.say(c===n?'똑같이 쳤네!':'곰이 따라 할게!',c===n?'Same as Bear!':'Bear copies you!');await g.wait(1.2);if(c!==n)for(let i=0;i<Math.min(c,5);i++){ins[0].hit();await g.wait(.45)}g.puff('heart',ins[0].a.head,{n:4,size:.15});await g.wait(.5)}}
    /* the concert: the tune plays by itself, any touch anywhere adds a sound that fits */
    g.say('다 같이 해 보자! 마음대로 콕콕!',"Let's all play!");const bpms=lv===4?[70,112]:[92];let hits=0;const mine=[];const T0={t:0};
    const near=p=>{let b=ins[0],bd=1e9;const rc=T.canvas.getBoundingClientRect();for(const i of ins){const c=g.screen(i.o);const d=Math.abs(c[0]-(p.x-rc.left));if(d<bd){bd=d;b=i}}return b};
    let lastH=0;const play=p=>{const n=performance.now();if(n-lastH<130)return;lastH=n;const i=near(p);i.hit();hits++;mine.push([T0.t,i]);g.aud[hits%3].hop(1,.25)};
    const step={type:'tap',hintAt:()=>hits?null:ins[0].o,down:p=>{play(p);return true},move:p=>{if(p.moved>70){p.moved=0;play(p)}}};g.step=step;g.hand.start({type:'tap',at:()=>g.screen(ins[0].o),after:4000});
    const song=async(bpm,quietV=1)=>{ins.forEach(i=>{i.a.bpm=bpm;i.a.dance(true)});g.aud.forEach(a=>{a.bpm=bpm;a.dance(true)});const b=60/bpm*.62;for(let i=0;i<TUNE.length;i++){const [f,l]=TUNE[i];if(f){M.tone(f,l*b*1.1,'triangle',.1*quietV);M.tone(f/2,l*b,'sine',.06*quietV)}if(i%2===0)M.tone(131,.14,'sine',.09);await g.wait(l*b)}};
    const clock=g.every(dt=>{T0.t+=dt});
    for(const b of bpms){if(bpms.length>1){g.say(b<90?'거북이처럼 느릿느릿!':'토끼처럼 깡충깡충!',b<90?'Slow like a turtle!':'Fast like a bunny!')}await song(b)}
    g.step=null;g.hand.stop();clock();
    /* the band plays the child's own rhythm back */
    if(mine.length>1){await g.tell('이건 네가 만든 노래야!','This is your song!',1.7);const m=mine.slice(-10),t0=m[0][0];let prev=t0;for(const [t,i] of m){await g.wait(clamp((t-prev)||0,.12,.8));prev=t;i.hit()}await g.wait(.6)}
    ins.forEach(i=>{i.a.dance(false);g.tw(i.a.bodyG.rotation,{x:.5},.4).then(()=>g.tw(i.a.bodyG.rotation,{x:0},.4))});g.aud.forEach(a=>{a.dance(false);a.clap(4)});g.joy(new V3(0,5,1));await g.tell('멋진 노래였어!','What a nice song!',2.6);
  }
});
})();
