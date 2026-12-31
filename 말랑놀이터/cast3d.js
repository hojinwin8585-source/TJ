/* 말랑 놀이터 3D 배우와 소품 (ML.C3) — 토토(토끼)·곰·고양이·강아지·공주, 과일·탈것·나무·방.
   모두 코드로 빚은 찰흙 모양입니다. 배우는 늘 숨 쉬고, 눈을 깜빡이고, 손가락 쪽을 봅니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3;if(!T)return;
const {S,SHAPE,clay,TH,V3,clamp,lerp,snd,tex}=T,PI=Math.PI;
const INK='#4A342B';

/* ============================== animals ============================== */
const KIND={
  bunny:{c:'#FFFDFA',in:'#FFC9D2',belly:'#FFE3E6',nose:'#F28CA0'},
  bear:{c:'#C98F5E',in:'#E8BE93',belly:'#EBCBA4',nose:'#5A3A2A'},
  cat:{c:'#F6B25C',in:'#FFD9C2',belly:'#FFEBD0',nose:'#E9808B',stripe:'#DD8B3A'},
  dog:{c:'#FBF3E6',in:'#A8754B',belly:'#FFFFFF',nose:'#4A342B',patch:'#A8754B'},
  duck:{c:'#FBDD74',in:'#F6A64A',belly:'#FFF0B5',nose:'#F39A3E'},
  koala:{c:'#B9BFCC',in:'#F6CBD6',belly:'#EEF0F5',nose:'#4F5468'},
  pig:{c:'#F8B9BE',in:'#F29AA5',belly:'#FFD6D8',nose:'#EE8C9A'}
};
function animal(g,kind,o={}){
  const K=KIND[kind],root=new TH.Group(),fur=o.own?clay(K.c,{own:1,rim:.5}):clay(K.c,{rim:.5}),mIn=clay(K.in),ink=clay('#33231D',{rough:.18,env:1.4,rim:0}),white=clay('#FFFFFF',{rough:.3,glow:'#FFFFFF',glowI:.35,rim:0});
  const bodyG=S.group([0,0,0],root),body=S.ball(1,fur,[0,.98,0],{to:bodyG,s:[.78,.86,.68]});
  S.ball(1,clay(K.belly),[0,.92,.17],{to:bodyG,s:[.54,.62,.56],cast:false});
  const head=S.group([0,2.32,0],bodyG);S.ball(1,fur,[0,0,0],{to:head,s:[1.06,.96,.94]});
  /* ears */
  const ears=[];
  for(const s of [-1,1]){
    const e=S.group([0,0,0],head);ears.push(e);
    if(kind==='bunny'){e.position.set(.42*s,.78,0);e.rotation.z=-.16*s;S.caps(.24,.95,fur,[0,.62,0],{to:e,s:[1,1,.66]});S.caps(.13,.72,mIn,[0,.62,.11],{to:e,s:[1,1,.5],cast:false})}
    else if(kind==='koala'){e.position.set(.98*s,.42,0);S.ball(.46,fur,[0,.04,0],{to:e,s:[1,1,.5]});S.ball(.3,mIn,[0,.02,.13],{to:e,s:[1,1,.5],cast:false})}
    else if(kind==='bear'){e.position.set(.72*s,.68,0);S.ball(.34,fur,[0,.06,0],{to:e,s:[1,1,.6]});S.ball(.21,mIn,[0,.06,.12],{to:e,s:[1,1,.5],cast:false})}
    else if(kind==='cat'){e.position.set(.6*s,.66,0);e.rotation.z=-.34*s;S.lathe('catear',[[.4,0],[.34,.22],[.2,.5],[.08,.66],[0,.69]],fur,[0,0,0],{to:e,s:[1,1,.6]});S.lathe('catear2',[[.24,0],[.2,.14],[.1,.34],[0,.44]],mIn,[0,.08,.13],{to:e,s:[1,1,.5],cast:false})}
    else if(kind==='dog'){e.position.set(.86*s,.52,.05);e.rotation.z=.2*s;S.ball(1,mIn,[.1*s,-.46,0],{to:e,s:[.27,.58,.2]})}
    else if(kind==='pig'){e.position.set(.58*s,.76,.1);e.rotation.set(.5,0,-.4*s);S.cone(.26,.42,mIn,[0,.12,0],{to:e,s:[1,1,.5]})}
  }
  if(kind==='duck'){S.caps(.07,.16,fur,[0,1.02,0],{to:head,r:[0,0,.5]});S.caps(.07,.2,fur,[.1,1.04,0],{to:head,r:[0,0,-.4]})}
  if(kind==='dog')S.ball(1,clay(K.patch),[.36,.2,.52],{to:head,s:[.36,.4,.4],cast:false});
  if(kind==='cat')for(const x of [-.2,0,.2])S.caps(.045,.2,clay(K.stripe),[x,.84-Math.abs(x)*.35,.5-Math.abs(x)*.1],{to:head,r:[-.95,0,-x*1.2],cast:false});
  /* face */
  const eyes=[],arcs=[];
  for(const s of [-1,1]){
    const e=S.group([.4*s,.04,.84],head);e.rotation.y=.4*s;eyes.push(e);
    S.ball(1,ink,[0,0,0],{to:e,s:[.135,.175,.08],cast:false});S.ball(.05,white,[.045,.07,.075],{to:e,cast:false});S.ball(.026,white,[-.04,-.06,.08],{to:e,cast:false});
    const a=S.arc(.13,.032,PI,ink,[.4*s,.0,.87],{to:head,r:[0,.4*s,0],cast:false});a.visible=false;arcs.push(a);
    const ch=S.ball(1,clay('#FFA6B0',{alpha:.75,rim:0}),[.68*s,-.24,.62],{to:head,s:[.17,.11,.06],r:[0,.75*s,0],cast:false});ch.renderOrder=1;
  }
  const brows=[-1,1].map(s=>{const b=S.caps(.03,.16,ink,[.4*s,.34,.84],{to:head,r:[0,.4*s,PI/2+.0],cast:false});b.visible=false;return b});
  let smile,mouth;
  if(kind==='duck'){S.ball(1,clay(K.nose),[0,-.2,.98],{to:head,s:[.32,.09,.28]});mouth=S.group([0,-.3,.92],head);S.ball(1,clay('#D9782B'),[0,0,0],{to:mouth,s:[.24,.07,.22]});smile=new TH.Group()}
  else{
    if(kind==='pig'){const n=S.cyl(.24,.24,.16,clay(K.nose),[0,-.14,.96],{to:head,r:[PI/2,0,0]});n.scale.z=.8;for(const s of [-1,1])S.ball(.05,ink,[.09*s,-.14,1.05],{to:head,cast:false})}
    else{S.ball(1,kind==='bunny'?fur:clay(K.belly),[0,-.24,.78],{to:head,s:[.36,.26,.24],cast:false});S.ball(1,clay(K.nose,{rough:.3}),[0,-.12,1.0],{to:head,s:[.11,.08,.07],cast:false})}
    smile=S.group([0,-.27,.985],head);for(const s of [-1,1])S.arc(.085,.022,PI,ink,[.085*s,0,0],{to:smile,r:[-.15,0,PI],cast:false});
    mouth=S.group([0,-.36,.93],head);S.ball(1,clay('#8E3B45'),[0,0,0],{to:mouth,s:[.17,.2,.1],cast:false});S.ball(1,clay('#F58D9B'),[0,-.09,.05],{to:mouth,s:[.11,.08,.07],cast:false});
  }
  mouth.visible=false;
  /* limbs */
  const arm=s=>{const a=S.group([.66*s,1.38,.06],bodyG);S.caps(.17,.42,fur,[.1*s,-.3,0],{to:a,r:[0,0,.24*s]});S.ball(.2,fur,[.18*s,-.56,.02],{to:a});a.userData.rest=.12*s;a.rotation.z=.12*s;return a};
  const armL=arm(-1),armR=arm(1);
  const leg=s=>{const a=S.group([.36*s,.34,0],root);S.ball(1,kind==='duck'?clay(K.in):fur,[0,-.12,.1],{to:a,s:[.29,.24,.38]});if(kind!=='duck')S.ball(1,clay(K.in),[0,-.12,.44],{to:a,s:[.14,.12,.06],cast:false});return a};
  const legL=leg(-1),legR=leg(1);
  const tail=S.group([0,.62,-.62],bodyG);
  if(kind==='bunny')S.ball(.24,fur,[0,0,-.05],{to:tail});else if(kind==='bear')S.ball(.17,fur,[0,0,0],{to:tail});
  else if(kind==='cat'){const t=S.tube([[0,0,0],[.1,.1,-.35],[.35,.5,-.5],[.3,.95,-.45]],.1,fur);tail.add(t)}
  else if(kind==='dog'){const t=S.tube([[0,0,0],[0,.2,-.25],[.05,.5,-.3]],.12,mIn);tail.add(t)}
  else if(kind==='duck'){S.cone(.2,.4,fur,[0,.05,-.05],{to:tail,r:[-1.1,0,0]})}
  else{const t=S.tube([[0,0,0],[.1,.1,-.12],[0,.2,-.18],[-.08,.1,-.22],[.03,.06,-.3]],.045,mIn);tail.add(t)}
  root.scale.setScalar(o.s||1);if(o.at)root.position.set(...o.at);if(o.ry)root.rotation.y=o.ry;g.scene.add(root);
  return actor(g,root,{kind,fur,body,bodyG,head,ears,eyes,arcs,brows,smile,mouth,armL,armR,legL,legR,tail,quiet:o.quiet});
}

/* ---------- the living part, shared by animals and the princess ---------- */
function actor(g,root,p){
  root.userData.actor=1;root.userData.head=p.head;root.userData.eyes=p.eyes;root.userData.mid=root.userData.mid||[0,1.7,0];
  const a=Object.assign({root,moodName:'idle',busy:0,look:null,dancing:false,offset:Math.random()*9,asleep:false},p);
  let blink=1+Math.random()*3,blinkT=0,chew=0,talk=0,lx=0,ly=0,lz=0;const by=p.bodyG.position.y;
  const setEye=k=>p.eyes.forEach(e=>{e.scale.y=k});
  a.mood=m=>{a.moodName=m;const arc=(m==='happy'&&!p.openEyes)||m==='yum'||m==='sleep';p.eyes.forEach(e=>{e.visible=!arc});p.arcs.forEach(e=>{e.visible=arc;e.rotation.z=m==='sleep'?PI:0});
    p.brows.forEach((b,i)=>{b.visible=m==='sad';b.rotation.z=PI/2+(i?-.35:.35)});
    if(p.mouth){const grin=m==='happy'&&p.openEyes,open=(m==='happy'&&!grin)||m==='wow'||m==='ah';p.mouth.visible=open;p.smile.visible=!open;p.smile.rotation.x=0;p.smile.scale.set(grin?1.45:1,m==='sad'?-1:grin?1.45:1,1);const k=m==='ah'?1.7:m==='wow'?1.15:.95;p.mouth.scale.set(m==='wow'?.8*k:k,k,1)}
    return a};
  a.hop=async(n=1,h=.7)=>{a.busy++;for(let i=0;i<n;i++){await g.tw(p.bodyG.scale,{x:1.08,y:.88,z:1.08},.1,'out');snd.fx('hop',{v:.34,gap:120});g.tw(p.bodyG.scale,{x:.95,y:1.08,z:.95},.16,'out');
      g.tw(p.armL.rotation,{z:-2.2},.2);g.tw(p.armR.rotation,{z:2.2},.2);await g.tw(root.position,{y:(root.userData.gy||0)+h},.22,'out');g.tw(p.armL.rotation,{z:p.armL.userData.rest},.3);g.tw(p.armR.rotation,{z:p.armR.userData.rest},.3);await g.tw(root.position,{y:root.userData.gy||0},.2,'in');snd.fx('land',{v:.3,gap:150});
      await g.tw(p.bodyG.scale,{x:1.1,y:.86,z:1.1},.08,'out');await g.tw(p.bodyG.scale,{x:1,y:1,z:1},.24,'back')}a.busy--;return a};
  a.wave=async(n=3)=>{a.busy++;await g.tw(p.armR.rotation,{z:2.5},.25,'back');for(let i=0;i<n;i++){await g.tw(p.armR.rotation,{z:2.1},.16);await g.tw(p.armR.rotation,{z:2.75},.16)}await g.tw(p.armR.rotation,{z:p.armR.userData.rest},.3);a.busy--};
  a.clap=async(n=4)=>{a.busy++;await Promise.all([g.tw(p.armL.rotation,{x:-1.4,z:.35},.2),g.tw(p.armR.rotation,{x:-1.4,z:-.35},.2)]);for(let i=0;i<n;i++){snd.fx('clap',{v:.3,gap:90});await Promise.all([g.tw(p.armL.rotation,{z:.75},.09),g.tw(p.armR.rotation,{z:-.75},.09)]);await Promise.all([g.tw(p.armL.rotation,{z:.35},.12),g.tw(p.armR.rotation,{z:-.35},.12)])}
    await Promise.all([g.tw(p.armL.rotation,{x:0,z:p.armL.userData.rest},.25),g.tw(p.armR.rotation,{x:0,z:p.armR.userData.rest},.25)]);a.busy--};
  a.reach=async(on=true)=>{await Promise.all([g.tw(p.armL.rotation,{x:on?-1.35:0,z:on?-.35:p.armL.userData.rest},.35,'back'),g.tw(p.armR.rotation,{x:on?-1.35:0,z:on?.35:p.armR.userData.rest},.35,'back')])};
  a.spin=async(d=.9)=>{a.busy++;snd.fx('swoosh',{v:.32,gap:300});const y=root.rotation.y;await g.tw(root.rotation,{y:y+PI*2},d);root.rotation.y=y;a.busy--};
  a.shake=async(d=.8)=>{a.busy++;const y=p.bodyG.rotation.y;for(let i=0;i<7;i++)await g.tw(p.bodyG.rotation,{y:y+(i%2?-.32:.32)*(1-i/9)},d/8,'io');await g.tw(p.bodyG.rotation,{y},.1);a.busy--};
  a.eat=async()=>{const m=a.moodName;a.mood('ah');await g.wait(.25);snd.munch();a.mood('yum');chew=1.1;await g.wait(1.1);g.puff('heart',p.head,{n:3,spread:.5,size:.13,v:[0,1,.6]});a.mood(m==='sad'?'happy':m)};
  /* 할 일을 손으로 가리키기(기다리는 동안 stage3d 의 cue 가 부름). 놀이가 팔을 쓰고 있으면 하지 않음 */
  const rest=q=>Math.abs(q.rotation.x)<.18&&Math.abs(q.rotation.z-q.userData.rest)<.22;
  a.canPoint=()=>!a.busy&&!a.dancing&&!a.asleep&&p.kind!=='doll'&&(a.moodName==='idle'||a.moodName==='happy')&&Math.abs(root.rotation.x)+Math.abs(root.rotation.z)<.3&&rest(p.armL)&&rest(p.armR);
  a.point=async v=>{a.busy++;const q=root.worldToLocal(v.clone()),s=q.x<0?-1:1,m=s<0?p.armL:p.armR,z=s*clamp(Math.atan2(Math.abs(q.x),Math.max(.3,q.z)),.1,1.25),near=(x)=>Math.abs(m.rotation.x-x)<.25;
    await g.tw(m.rotation,{x:-1.25,z},.28,'back');for(let i=0;i<3&&near(-1.25);i++){await g.tw(m.rotation,{x:-1.62},.17);await g.tw(m.rotation,{x:-1.25},.2)}await g.wait(.5);
    if(near(-1.25))await g.tw(m.rotation,{x:0,z:m.userData.rest},.35);a.busy--};
  (g.actors||(g.actors=[])).push(a);
  a.walk=async(to,sp=3.2,face)=>{a.busy++;let st=0;const t=new V3(...to),d=t.distanceTo(root.position),dur=Math.max(.3,d/sp),ang=Math.atan2(t.x-root.position.x,t.z-root.position.z);if(d>.15)await g.tw(root.rotation,{y:ang},.22);let on=true;
    const stop=g.every(()=>{const k=Math.sin(g.t*11);if((k>0)!==(st>0)){st=k>0?1:-1;snd.fx('step',{v:.2,gap:130})}p.legL&&(p.legL.rotation.x=k*.7,p.legR.rotation.x=-k*.7);p.armL.rotation.x=-k*.6;p.armR.rotation.x=k*.6;p.bodyG.position.y=by+Math.abs(Math.cos(g.t*11))*.16});
    await g.tw(root.position,{x:to[0],y:to[1],z:to[2]},dur,'lin');stop();if(p.legL)p.legL.rotation.x=p.legR.rotation.x=0;p.armL.rotation.x=p.armR.rotation.x=0;p.bodyG.position.y=by;root.userData.gy=to[1];await g.tw(root.rotation,{y:face||0},.25);a.busy--};
  a.dance=v=>{a.dancing=v;if(!v){root.rotation.z=0;p.bodyG.position.y=by;g.tw(p.armL.rotation,{x:0,z:p.armL.userData.rest},.3);g.tw(p.armR.rotation,{x:0,z:p.armR.userData.rest},.3)}};
  a.tickle=()=>{if(!(M.REAL&&M.REAL.cry(p.kind,{v:.34})))snd.giggle();const m=a.moodName;a.mood('happy');g.squash(p.bodyG,.1);g.tw(p.head.rotation,{z:.22},.12).then(()=>g.tw(p.head.rotation,{z:-.18},.16)).then(()=>g.tw(p.head.rotation,{z:0},.2));g.wait(.9).then(()=>{if(a.moodName==='happy')a.mood(m)})};
  if(!p.quiet)g.react(root,()=>a.tickle());
  const lv=new V3();
  g.upd.add((dt,t)=>{
    const tt=t+a.offset;if(!root.visible)return;
    if(!a.dancing)p.bodyG.scale.y===1||0;
    p.body.scale.x=(p.body.userData.bx||(p.body.userData.bx=p.body.scale.x))*(1+Math.sin(tt*2.1)*.016);
    blink-=dt;if(blink<0){blink=2.4+Math.random()*2.8;blinkT=.16}if(blinkT>0){blinkT-=dt;setEye(clamp(Math.abs(blinkT-.08)/.08,0,1)*.9+.1)}else setEye(1);
    /* looks at the finger, or at what the stage says */
    let tx=Math.sin(tt*.5)*.08,ty=Math.sin(tt*.37)*.05;const q=a.look||g.eyeOn;
    if(q){lv.copy(g.world(q));p.head.parent.worldToLocal(lv).sub(p.head.position);tx=clamp(Math.atan2(lv.x,Math.max(.4,lv.z)),-.7,.7);ty=clamp(-Math.atan2(lv.y,Math.hypot(lv.x,lv.z)),-.4,.45)}
    lx=lerp(lx,tx,Math.min(1,dt*5));ly=lerp(ly,ty,Math.min(1,dt*5));p.head.rotation.y=lx;p.head.rotation.x=ly+(chew>0?Math.sin(t*22)*.04:0);if(!a.busy)p.head.rotation.z=lerp(p.head.rotation.z,Math.sin(tt*.8)*.035,.1);
    if(chew>0){chew-=dt;p.head.scale.y=1+Math.sin(t*22)*.035;if(chew<=0)p.head.scale.y=1}
    /* 토토는 안내하는 친구: 말이 나오는 동안 입이 움직임 */
    if(p.kind==='bunny'&&p.mouth){const on=g.tk&&chew<=0&&(a.moodName==='idle'||a.moodName==='happy');if(on){talk=1;p.mouth.visible=true;p.smile.visible=false;const k=.3+.65*Math.abs(Math.sin(t*9.5)*Math.cos(t*3.1));p.mouth.scale.set(.82,k,1)}else if(talk){talk=0;a.mood(a.moodName)}}
    if(p.ears)p.ears.forEach((e,i)=>{const r=e.userData.r0==null?(e.userData.r0=e.rotation.z):e.userData.r0;const f=(tt+i*.7)%5.2;e.rotation.z=r+(f<.35?Math.sin(f/.35*PI)*.2*(i?-1:1):0)+(a.earDroop||0)*(i?-.9:.9)});
    if(p.tail)p.tail.rotation.z=Math.sin(tt*(a.moodName==='happy'?9:2.4))*(p.kind==='dog'?.5:.22);
    if(a.dancing){const b=t*PI*2*(a.bpm||100)/120;root.rotation.z=Math.sin(b)*.09;p.bodyG.position.y=by+Math.abs(Math.sin(b))*.18;p.armL.rotation.z=-1.6-Math.sin(b)*.7;p.armR.rotation.z=1.6-Math.sin(b)*.7}
    else if(!a.busy&&a.moodName==='idle'){p.armL.rotation.x=Math.sin(tt*1.3)*.08;p.armR.rotation.x=-Math.sin(tt*1.3)*.08}
  });
  return a;
}

/* ============================== the princess doll ============================== */
/* sockets: root(발) torso head crown hairBack handR back feet — every dress and ornament hangs on one of these */
const SKIN='#FFDCC4';
/* a painted eye: lashes, a shaded iris with two lights. Drawn once per colour, worn as a slightly bent patch */
const eyeTex=(c,s)=>tex('eye'+c+s,256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();if(s<0){x.translate(w,0);x.scale(-1,1)}
  const shape=()=>{x.beginPath();x.moveTo(34,132);x.bezierCurveTo(52,52,178,34,214,104);x.bezierCurveTo(222,176,176,222,124,220);x.bezierCurveTo(70,216,40,178,34,132)};
  shape();x.fillStyle='#FFFFFF';x.fill();x.save();shape();x.clip();
  const g=x.createLinearGradient(0,60,0,222);g.addColorStop(0,'#2A1518');g.addColorStop(.5,c);g.addColorStop(1,'#F6C08A');x.fillStyle=g;x.beginPath();x.ellipse(126,136,74,86,0,0,PI*2);x.fill();x.lineWidth=7;x.strokeStyle='#2E1C1A';x.stroke();
  x.fillStyle='#1E1113';x.beginPath();x.ellipse(126,134,36,48,0,0,PI*2);x.fill();x.globalAlpha=.5;x.fillStyle='#FFFFFF';x.beginPath();x.ellipse(128,196,38,14,0,0,PI*2);x.fill();x.globalAlpha=1;
  const sh=x.createLinearGradient(0,48,0,112);sh.addColorStop(0,'rgba(60,30,50,.55)');sh.addColorStop(1,'rgba(60,30,50,0)');x.fillStyle=sh;x.fillRect(0,40,256,80);x.restore();
  x.fillStyle='#FFFFFF';x.beginPath();x.ellipse(158,100,21,25,0,0,PI*2);x.fill();x.beginPath();x.arc(101,172,11,0,PI*2);x.fill();
  x.strokeStyle='#2B1714';x.lineCap='round';x.lineWidth=17;x.beginPath();x.moveTo(30,130);x.bezierCurveTo(50,50,178,30,218,102);x.stroke();
  x.lineWidth=11;for(const[a,b,q,d]of[[214,98,246,76],[203,80,232,50],[184,64,204,32]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(q-6,b,q,d);x.stroke()}
  x.lineWidth=5;x.strokeStyle='rgba(120,70,60,.6)';x.beginPath();x.moveTo(52,62);x.bezierCurveTo(90,28,150,20,186,38);x.stroke();x.restore()});
const eyeGeo=(()=>{let q;return()=>{if(q)return q;q=new TH.PlaneGeometry(.46,.46,6,6);const a=q.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,-(a.getX(i)**2+a.getY(i)**2)*.72);q.computeVertexNormals();return q}})();
/* 얼굴 앞면을 감싸는 얇은 막: 볼 터치, 화장, 팩이 여기에 그려짐. 그림판의 가운데 = 코, 한 변 = 1.42(머리 단위) */
const faceGeo=()=>T.geo('faceshell',()=>{const q=new TH.SphereGeometry(1,56,44,0,Math.PI),a=q.attributes.position,u=q.attributes.uv;for(let i=0;i<a.count;i++){const y=a.getY(i),k=y<0?1-.2*Math.pow(-y,1.5):1,x=a.getX(i)*k;a.setX(i,x);u.setXY(i,x*.5+.5,y*.5+.5)}q.computeVertexNormals();return q});
const blushTex=()=>tex('dollblush',256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(const s of[-1,1]){x.save();x.translate(w/2+s*71,h/2+46);x.scale(1,.74);const q=x.createRadialGradient(0,0,2,0,0,33);q.addColorStop(0,'rgba(255,125,145,.62)');q.addColorStop(.45,'rgba(255,135,155,.36)');q.addColorStop(1,'rgba(255,140,160,0)');x.fillStyle=q;x.fillRect(-40,-40,80,80);x.restore()}});
/* 부드러운 눈썹과 도톰한 입술 */
const browTex=()=>tex('dollbrow',128,48,(x,w,h)=>{x.clearRect(0,0,w,h);const q=x.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(122,82,56,.55)');q.addColorStop(.3,'rgba(122,82,56,1)');q.addColorStop(1,'rgba(122,82,56,.75)');x.fillStyle=q;x.beginPath();x.moveTo(8,36);x.bezierCurveTo(30,8,76,2,122,26);x.bezierCurveTo(78,16,40,22,14,42);x.closePath();x.fill()});
const lipTex=()=>tex('dolllip',256,128,(x,w,h)=>{x.clearRect(0,0,w,h);const c=w/2;x.fillStyle='#F08E9C';x.beginPath();x.moveTo(52,46);x.bezierCurveTo(84,44,100,36,c-10,42);x.quadraticCurveTo(c,49,c+10,42);x.bezierCurveTo(w-100,36,w-84,44,w-52,46);x.bezierCurveTo(w-84,90,w-104,98,c,98);x.bezierCurveTo(104,98,84,90,52,46);x.fill();x.strokeStyle='#B94E62';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(40,38);x.quadraticCurveTo(46,47,56,49);x.bezierCurveTo(96,72,w-96,72,w-56,49);x.quadraticCurveTo(w-46,47,w-40,38);x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(c+4,84,22,5,0,0,7);x.fill()});
/* 감은 눈: 도톰한 선과 속눈썹(뒤집으면 자는 눈) */
const shutTex=()=>tex('dollshut',256,150,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#3A2420';x.lineCap='round';x.lineWidth=15;x.beginPath();x.moveTo(42,126);x.quadraticCurveTo(w/2,30,w-42,126);x.stroke();x.lineWidth=8;for(const[a,b,c,d]of[[46,118,20,102],[70,92,46,66],[104,76,92,44],[152,76,164,44],[186,92,210,66],[210,118,236,102]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}});
const decal=(map,w,h,p,o)=>{const q=new TH.Mesh(T.geo('decal'+w+','+h,()=>{const G=new TH.PlaneGeometry(w,h,14,1),a=G.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,-a.getX(i)*a.getX(i)*.75);G.computeVertexNormals();return G}),new TH.MeshStandardMaterial({map,transparent:true,roughness:.35,envMapIntensity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));q.position.set(...p);if(o.r)q.rotation.set(...o.r);q.renderOrder=3;o.to.add(q);return q};
function doll(g,o={}){
  const root=new TH.Group(),sk=clay(o.skin||SKIN,{rim:.35}),ink=clay('#33231D',{rough:.18,env:1.4,rim:0}),white=clay('#FFFFFF',{rough:.3,glow:'#FFFFFF',glowI:.35,rim:0}),slip=clay('#FFFFFF');
  const bodyG=S.group([0,0,0],root);
  const legs=[-1,1].map(s=>{const l=S.group([.21*s,1.15,0],root);S.caps(.13,.72,sk,[0,-.5,0],{to:l});const f=S.group([0,-1.02,.06],l);const toe=S.ball(1,sk,[0,0,.03],{to:f,s:[.14,.1,.22]});f.userData.bare=toe;l.userData.foot=f;return l});
  /* the body itself is a white under-dress: whatever happens to the dress on top, she is never undressed */
  const body=S.lathe('torso',[[0,-.1],[.3,-.1],[.35,0],[.31,.3],[.27,.5],[.33,.8],[.31,.9],[.24,.96],[0,.96]],slip,[0,1.15,0],{to:bodyG,s:[1,1,.8]});S.lathe('chest',[[.2,.8],[.3,.86],[.29,.98],[.14,1.1],[0,1.12]],sk,[0,0,0],{to:body});
  const slipG=S.group([0,0,0],bodyG);{const sm=clay('#FBE3EC',{rough:.7});S.lathe('slip',[[.0,.98],[.27,.96],[.35,.8],[.3,.42],[.5,-.1],[.68,-.62],[.62,-.63]],sm,[0,1.15,0],{to:slipG,s:[1,1,.86]});for(const s of[-1,1])S.ball(.17,sm,[.31*s,2.06,0],{to:slipG});for(let i=0;i<14;i++){const a=i/14*PI*2;S.ball(.07,slip,[Math.cos(a)*.66,.54,Math.sin(a)*.57],{to:slipG,cast:false})}}
  S.cyl(.1,.13,.3,sk,[0,2.28,0],{to:bodyG});
  const head=S.group([0,2.9,0],bodyG);head.scale.setScalar(.84);{const q=new TH.SphereGeometry(1,40,28),a=q.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),k=y<0?1-.2*Math.pow(-y,1.5):1;a.setX(i,a.getX(i)*k)}q.computeVertexNormals();T.mesh(q,sk,[0,0,0],{to:head,s:[.71,.71,.66]})}
  for(const s of [-1,1])S.ball(.11,sk,[.7*s,-.08,0],{to:head});
  const eyes=[],arcs=[];
  for(const s of [-1,1]){const e=S.group([.265*s,-.05,.585],head);e.rotation.y=.38*s;eyes.push(e);const em=new TH.Mesh(eyeGeo(),new TH.MeshStandardMaterial({map:eyeTex(o.eye||'#8A5636',s),transparent:true,roughness:.25,envMapIntensity:.5,emissive:'#FFFFFF',emissiveIntensity:.1,emissiveMap:eyeTex(o.eye||'#8A5636',s),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));em.renderOrder=4;em.position.set(.012*s,.0,.075);e.add(em);
    const a=S.group([.27*s,-.05,.625],head);a.rotation.set(0,.4*s,0);{const q=decal(shutTex(),.29,.17,[0,.02,.012],{to:a});q.material.side=TH.DoubleSide}a.visible=false;arcs.push(a);
}
  const blush=new TH.Mesh(faceGeo(),new TH.MeshStandardMaterial({map:blushTex(),transparent:true,roughness:.7,envMapIntensity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));blush.scale.set(.713,.713,.663);blush.renderOrder=1;head.add(blush);
  const brows=[-1,1].map(s=>{const b=S.group([.27*s,.2,.628],head);b.rotation.set(0,.4*s,PI/2);const q=decal(browTex(),.2,.075,[0,0,0],{to:b,r:[0,0,-PI/2]});if(s<0)q.scale.x=-1,q.material.side=TH.DoubleSide;return b});
  S.ball(1,sk,[0,-.18,.655],{to:head,s:[.034,.028,.035],cast:false});
  const smile=S.group([0,-.27,.625],head);decal(lipTex(),.3,.15,[0,-.035,.012],{to:smile,r:[.14,0,0]});
  const mouth=S.group([0,-.3,.6],head);S.ball(1,clay('#A8434F'),[0,0,0],{to:mouth,s:[.1,.09,.06],cast:false});mouth.visible=false;
  const arm=s=>{const a=S.group([.31*s,2.08,0],bodyG);S.caps(.095,.6,sk,[.12*s,-.4,0],{to:a,r:[0,0,.3*s]});S.ball(.125,sk,[.24*s,-.78,.02],{to:a});a.userData.rest=.18*s;a.rotation.z=.18*s;const h=S.group([.26*s,-.84,.08],a);a.userData.hand=h;return a};
  const armL=arm(-1),armR=arm(1);
  const socket={dress:S.group([0,1.15,0],bodyG),hair:S.group([0,0,0],head),crown:S.group([0,.74,0],head),back:S.group([0,1.75,-.3],bodyG),handR:armR.userData.hand,handL:armL.userData.hand,feet:legs.map(l=>l.userData.foot)};
  root.scale.setScalar(o.s||1);if(o.at)root.position.set(...o.at);g.scene.add(root);root.userData.mid=[0,2,0];
  const a=actor(g,root,{openEyes:true,kind:'doll',body,bodyG,head,ears:null,eyes,arcs,brows:brows,smile,mouth,armL,armR,legL:legs[0],legR:legs[1],tail:null});
  const m0=a.mood;a.mood=m=>{m0(m);brows.forEach(b=>{b.visible=true;b.rotation.z=PI/2})};
  a.socket=socket;a.slip=slipG;a.legs=legs;a.blush=blush;return a;
}

/* ============================== fruit, food, vehicles, things (also the words) ============================== */
const g0=()=>new TH.Group();
const leaf=(to,p,r=[0,0,-.6],s=1)=>S.ball(1,clay('#7DB86B'),p,{to,s:[.2*s,.05*s,.1*s],r});
const wheel=(to,x,y,z,r=.3)=>{const w=S.group([x,y,z],to);S.cyl(r,r,.2,clay('#5A5560'),[0,0,0],{to:w,r:[PI/2,0,0]});S.cyl(r*.5,r*.5,.23,clay('#F3EEE6'),[0,0,0],{to:w,r:[PI/2,0,0]});S.box(r*.8,.06,.25,clay('#CFC7BE'),[0,0,0],{to:w});(to.userData.wheels=to.userData.wheels||[]).push(w);return w};
const face=(to,y,z,k=1)=>{const ink=clay('#33231D',{rough:.2,rim:0});for(const s of [-1,1]){S.ball(1,ink,[.17*s*k,y,z],{to,s:[.05*k,.07*k,.04*k],cast:false});S.ball(1,clay('#FF9DAA',{alpha:.7,rim:0}),[.32*s*k,y-.1*k,z-.05*k],{to,s:[.07*k,.045*k,.03*k],cast:false})}S.arc(.06*k,.016*k,PI,ink,[0,y-.07*k,z+.01],{to,r:[0,0,PI],cast:false})};
const THING={
  apple(){const o=g0();S.lathe('apple',[[0,-.46],[.2,-.48],[.42,-.34],[.55,-.02],[.52,.28],[.36,.46],[.14,.44],[0,.34]],clay('#E8615C',{rough:.35}),[0,0,0],{to:o});S.caps(.035,.2,clay('#7A5238'),[0,.5,0],{to:o,r:[0,0,-.2]});leaf(o,[.18,.56,0],[0,0,.35]);return o},
  orange(){const o=g0();S.ball(.52,clay('#F7A04A',{rough:.55}),[0,0,0],{to:o,s:[1,.95,1]});S.cyl(.07,.09,.06,clay('#7DB86B'),[0,.5,0],{to:o});leaf(o,[.18,.53,0],[0,0,.3]);return o},
  strawberry(){const o=g0();S.lathe('straw',[[0,-.6],[.12,-.55],[.36,-.15],[.46,.15],[.38,.36],[.16,.42],[0,.42]],clay('#EC5F66',{rough:.4}),[0,0,0],{to:o});const sd=clay('#FBE3A0');for(let i=0;i<16;i++){const y=-.35+(i%4)*.17,r=[.23,.33,.42,.455][i%4],a=i*2.4;S.ball(1,sd,[Math.cos(a)*r,y,Math.sin(a)*r],{to:o,s:[.026,.042,.026],cast:false})}for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,clay('#7DB86B'),[Math.cos(a)*.18,.42,Math.sin(a)*.18],{to:o,s:[.2,.05,.09],r:[0,-a,-.25]})}S.caps(.035,.12,clay('#7DB86B'),[0,.52,0],{to:o});return o},
  banana(){const o=g0(),m=clay('#F9DA66',{rough:.5});const pts=[];for(let i=0;i<=8;i++){const a=-2.5+i/8*1.95;pts.push([Math.cos(a)*.75,Math.sin(a)*.75+.55,0])}const t=S.tube(pts,.19,m);o.add(t);S.ball(.19,m,pts[0],{to:o});S.ball(.19,m,pts[8],{to:o});S.caps(.07,.16,clay('#A98548'),[pts[8][0]+.05,pts[8][1]+.2,0],{to:o,r:[0,0,-.1]});return o},
  grapes(){const o=g0(),m=clay('#9A7CC9',{rough:.3});[[4,.35],[3,.08],[2,-.18],[1,-.42]].forEach(([n,y])=>{for(let i=0;i<n;i++){const a=i/n*PI*2+n;const r=n>1?.1+n*.055:0;S.ball(.185,m,[Math.cos(a)*r,y,Math.sin(a)*r],{to:o})}});S.ball(.2,m,[0,.3,0],{to:o});S.caps(.035,.2,clay('#7A5238'),[0,.62,0],{to:o});leaf(o,[.2,.6,0],[0,0,.2],1.2);return o},
  watermelon(){const o=g0();S.ball(.62,clay('#fff',{map:tex('wm',256,64,(c,w,h)=>{c.fillStyle='#6FB46A';c.fillRect(0,0,w,h);c.fillStyle='#3F8450';for(let i=0;i<8;i++){c.beginPath();const x=i*32+10;c.moveTo(x,0);for(let y=0;y<=h;y+=8)c.lineTo(x+(y/8%2?5:-3),y);for(let y=h;y>=0;y-=8)c.lineTo(x+11+(y/8%2?4:-2),y);c.fill()}}),rough:.4}),[0,0,0],{to:o});S.tube([[0,.6,0],[.05,.72,0],[.16,.74,.04]],.035,clay('#7A9A55'),{to:o});return o},
  tomato(){const o=g0();S.ball(.5,clay('#EE6A55',{rough:.3}),[0,0,0],{to:o,s:[1,.85,1]});for(let i=0;i<5;i++){const a=i/5*PI*2;S.ball(1,clay('#7DB86B'),[Math.cos(a)*.15,.41,Math.sin(a)*.15],{to:o,s:[.17,.04,.06],r:[0,-a,-.15]})}return o},
  car(){const o=g0(),m=clay('#6FB7E3',{rough:.35});S.box(1.7,.5,.9,m,[0,.42,0],{to:o,round:.22});S.box(1,.5,.8,clay('#8CC8EC',{rough:.35}),[-.05,.84,0],{to:o,round:.22});const w=clay('#EAF6FB',{rough:.1,env:1.2});S.box(.4,.28,.84,w,[-.28,.87,0],{to:o,round:.08});S.box(.4,.28,.84,w,[.2,.87,0],{to:o,round:.08});S.ball(.1,clay('#FFE9A8',{glow:'#6B5200'}),[.84,.45,.28],{to:o});S.ball(.1,clay('#FFE9A8',{glow:'#6B5200'}),[.84,.45,-.28],{to:o});for(const x of [-.5,.52])for(const z of [-.42,.42])wheel(o,x,.2,z,.24);o.userData.lift=.04;return o},
  bus(){const o=g0(),m=clay('#F8C64E',{rough:.4});S.box(2,1,.9,m,[0,.78,0],{to:o,round:.2});const w=clay('#EAF6FB',{rough:.1,env:1.2});for(let i=0;i<4;i++)S.box(.34,.34,.94,w,[-.7+i*.44,.98,0],{to:o,round:.07});S.box(2.02,.1,.92,clay('#E9A83A'),[0,.6,0],{to:o,round:.04});for(const x of [-.6,.6])for(const z of [-.42,.42])wheel(o,x,.26,z,.25);return o},
  train(){const o=g0(),m=clay('#E8766D',{rough:.4});S.cyl(.38,.38,.95,m,[.3,.66,0],{to:o,r:[0,0,PI/2]});S.ball(.38,m,[.78,.66,0],{to:o,s:[.35,1,1]});S.box(.62,1,.86,clay('#7D9BE0'),[-.45,.78,0],{to:o,round:.12});S.box(.4,.36,.9,clay('#EAF6FB'),[-.45,.98,0],{to:o,round:.08});S.box(.8,.12,1,clay('#5F79BC'),[-.45,1.32,0],{to:o,round:.05});S.cyl(.17,.11,.36,clay('#5A5560'),[.5,1.18,0],{to:o});S.box(1.7,.16,.7,clay('#5A5560'),[.05,.26,0],{to:o,round:.06});for(const x of [-.5,.05,.55])for(const z of [-.38,.38])wheel(o,x,.2,z,.22);o.userData.smoke=[.5,1.4,0];return o},
  plane(){const o=g0(),m=clay('#F7F3EC',{rough:.35});S.caps(.36,1.1,m,[0,.7,0],{to:o,r:[0,0,PI/2]});S.box(.55,.1,2.3,clay('#6FB7E3'),[.05,.62,0],{to:o,round:.05});S.box(.32,.08,.9,clay('#6FB7E3'),[-.8,.82,0],{to:o,round:.04});S.box(.36,.5,.1,clay('#E8766D'),[-.82,1.08,0],{to:o,round:.05,r:[0,0,.25]});for(let i=0;i<3;i++)S.ball(.085,clay('#8CC8EC',{rough:.1}),[.35-i*.3,.8,.32],{to:o});S.ball(1,clay('#8CC8EC',{rough:.1}),[.72,.82,0],{to:o,s:[.2,.17,.26]});return o},
  boat(){const o=g0();S.lathe('hull',[[0,0],[.45,.03],[.68,.2],[.8,.5],[.72,.5],[.6,.25],[0,.2]],clay('#E8766D',{rough:.4}),[0,.1,0],{to:o,s:[1.15,1,.62]});S.cyl(.05,.05,1.5,clay('#A9805A'),[0,1.2,0],{to:o});S.cookie('sail',s=>{s.moveTo(0,0);s.lineTo(.8,0);s.lineTo(0,1.15);s.closePath()},.06,clay('#FFFDF7'),[.08,.75,0],{to:o});S.cookie('sail2',s=>{s.moveTo(0,0);s.lineTo(-.5,0);s.lineTo(0,.85);s.closePath()},.06,clay('#F8D77C'),[-.08,.8,0],{to:o});return o},
  firetruck(){return fireTruck().o},
  ball(){const o=g0();S.ball(.6,clay('#fff',{map:tex('beach',256,8,(c,w,h)=>{['#EE7C77','#FFFDF7','#F8CE5E','#FFFDF7','#74B9E4','#FFFDF7'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(i*w/6,0,w/6+1,h)})}),rough:.3}),[0,.6,0],{to:o});S.ball(.11,clay('#FFFDF7'),[0,1.17,0],{to:o,s:[1,.4,1]});return o},
  cup(){const o=g0();S.lathe('cup',[[0,0],[.36,0],[.42,.06],[.5,.85],[.44,.85],[.38,.12],[0,.1]],clay('#8FC9B8',{rough:.3}),[0,0,0],{to:o});S.arc(.24,.065,PI*1.2,clay('#8FC9B8',{rough:.3}),[.48,.46,0],{to:o,r:[0,0,-PI*.6]});S.cyl(.42,.42,.04,clay('#F6D9A8'),[0,.72,0],{to:o});return o},
  hat(){const o=g0();S.lathe('hat',[[0,.62],[.3,.58],[.46,.36],[.5,.08],[.86,.04],[.88,0],[.0,0]],clay('#F6C66A'),[0,.1,0],{to:o});S.ring(.5,.06,clay('#E8766D'),[0,.24,0],{to:o,r:[PI/2,0,0]});return o},
  shoes(){const o=g0(),m=clay('#EE8FA2',{rough:.35});for(const s of [-1,1]){const h=S.group([.34*s,0,0],o);S.ball(1,m,[0,.2,.22],{to:h,s:[.27,.21,.36]});S.lathe('shoeb',[[.0,.0],[.22,.0],[.24,.42],[.18,.42],[.16,.1],[0,.1]],m,[0,.06,-.14],{to:h,s:[1,1,1.15]});S.box(.52,.09,.98,clay('#FFFDF7'),[0,.045,.08],{to:h,round:.04});S.ball(.07,clay('#FFFDF7'),[0,.4,.2],{to:h})}return o},
  umbrella(){const o=g0();S.lathe('umb',[[0,.55],[.35,.5],[.68,.32],[.92,.0],[.86,.0],[.6,.24],[0,.44]],clay('#fff',{map:tex('umb',256,8,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#FFF6E8':'#EE8C8C';c.fillRect(i*w/8,0,w/8+1,h)}}),side:TH.DoubleSide}),[0,1,0],{to:o});S.cyl(.035,.035,1.5,clay('#A9805A'),[0,.8,0],{to:o});S.arc(.14,.045,PI,clay('#A9805A'),[.14,.08,0],{to:o,r:[0,0,PI]});S.ball(.06,clay('#A9805A'),[0,1.6,0],{to:o});return o},
  bed(){const o=g0(),w=clay('#D9A878');S.box(1.9,.26,1.1,w,[0,.32,0],{to:o});S.box(.14,1,1.14,w,[-.93,.5,0],{to:o});S.box(.14,.62,1.14,w,[.93,.36,0],{to:o});S.box(1.76,.24,1,clay('#FFFDF7'),[0,.54,0],{to:o,round:.1});S.box(.44,.2,.8,clay('#FFFFFF'),[-.62,.72,0],{to:o,round:.1});S.box(1.2,.22,1.08,clay('#9CC8E8'),[.28,.62,0],{to:o,round:.1});return o},
  sun(){const o=g0(),m=clay('#FBCB52',{glow:'#7A4B00',glowI:.5});S.ball(.52,m,[0,0,0],{to:o});for(let i=0;i<10;i++){const a=i/10*PI*2;S.cone(.12,.3,clay('#F9B24A',{glow:'#6B3800',glowI:.4}),[Math.cos(a)*.74,Math.sin(a)*.74,0],{to:o,r:[0,0,a-PI/2]})}face(o,.05,.5,1);o.userData.lift=.9;return o},
  moon(){const o=g0();S.cookie('moon2',s=>{s.absarc(0,0,.78,PI*.35,PI*1.65,false);s.quadraticCurveTo(-.25,0,.354,.695)},.3,clay('#FBE08C',{glow:'#6B5200',glowI:.5}),[.15,0,0],{to:o});const ink=clay('#33231D',{rim:0});S.arc(.08,.02,PI,ink,[-.3,.12,.24],{to:o,r:[0,0,PI],cast:false});S.ball(1,clay('#FF9DAA',{alpha:.7,rim:0}),[-.34,-.1,.22],{to:o,s:[.09,.06,.03],cast:false});o.userData.lift=.8;return o},
  star(){const o=g0();S.cookie('star7',s=>SHAPE.star(s,.8),.26,clay('#FBD35E',{glow:'#7A5200',glowI:.5}),[0,0,0],{to:o});face(o,.02,.2,1);o.userData.lift=.8;return o},
  cloud(){const o=cloud(1);face(o,.0,.5,1.1);o.userData.lift=.6;return o},
  flower(){const o=g0();S.caps(.06,.8,clay('#7DB86B'),[0,.45,0],{to:o});leaf(o,[.2,.35,0],[0,0,.5],1.3);leaf(o,[-.2,.25,0],[0,0,-.5],1.3);const h=S.group([0,1.15,0],o);for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,clay('#F59BB1'),[Math.cos(a)*.34,Math.sin(a)*.34,0],{to:h,s:[.24,.24,.12]})}S.ball(.25,clay('#FBD35E'),[0,0,.06],{to:h,s:[1,1,.6]});face(h,.03,.21,.6);o.userData.head=h;return o},
  tree(){return tree(.62)},
  cow(){const o=g0(),w=clay('#FFFDF7'),k=clay('#6A5148');S.box(1.5,.95,.85,w,[0,.95,0],{to:o,round:.4});S.ball(1,k,[-.3,1.1,.36],{to:o,s:[.3,.26,.12],cast:false});S.ball(1,k,[.35,.8,.37],{to:o,s:[.18,.16,.1],cast:false});S.ball(1,k,[-.2,1.38,0],{to:o,s:[.3,.1,.26],cast:false});for(const x of [-.48,.48])for(const z of [-.24,.24]){S.caps(.14,.3,w,[x,.33,z],{to:o});S.cyl(.15,.16,.14,k,[x,.07,z],{to:o})}
    const h=S.group([.86,1.5,.12],o);h.rotation.y=.75;S.ball(1,w,[0,0,0],{to:h,s:[.48,.46,.44]});S.ball(1,clay('#F8BFC0'),[0,-.2,.32],{to:h,s:[.34,.22,.22]});for(const s of [-1,1]){S.ball(.035,k,[.12*s,-.17,.53],{to:h,cast:false});S.ball(1,clay('#33231D',{rough:.2,rim:0}),[.19*s,.08,.4],{to:h,s:[.06,.08,.04],cast:false});S.cone(.08,.22,clay('#EBD9B0'),[.24*s,.46,0],{to:h,r:[0,0,-.3*s]});S.ball(1,k,[.5*s,.2,0],{to:h,s:[.2,.1,.08],r:[0,0,.3*s]})}return o},
  elephant(){const o=g0(),m=clay('#A9B9CF'),i=clay('#F3C4CC');S.ball(1,m,[0,.92,-.12],{to:o,s:[.72,.68,.78]});for(const x of [-.36,.36])for(const z of [-.45,.3])S.cyl(.19,.22,.55,m,[x,.28,z],{to:o});const h=S.group([0,1.5,.5],o);S.ball(.56,m,[0,0,0],{to:h});for(const s of [-1,1]){const e=S.group([.45*s,.05,-.05],h);S.ball(1,m,[.32*s,0,0],{to:e,s:[.44,.5,.1],r:[0,-.35*s,0]});S.ball(1,i,[.34*s,0,.07],{to:e,s:[.3,.36,.06],r:[0,-.35*s,0],cast:false});S.ball(1,clay('#33231D',{rough:.2,rim:0}),[.22*s,.1,.5],{to:h,s:[.06,.085,.04],cast:false});S.ball(1,clay('#FF9DAA',{alpha:.7,rim:0}),[.36*s,-.08,.43],{to:h,s:[.09,.06,.03],cast:false})}
    const t=S.tube([[0,-.05,.48],[0,-.3,.72],[0,-.62,.74],[0,-.78,.92],[0,-.66,1.08]],.13,m);h.add(t);S.ball(.13,m,[0,-.66,1.08],{to:h});return o}
};

function cloud(k=1){const o=g0(),m=clay('#FFFFFF',{rough:.95,rim:.15,glow:'#C9DBF0',glowI:.42});[[-.55,-.05,0,.42],[0,.12,.05,.58],[.58,-.02,0,.45],[.12,-.15,.2,.45],[-.25,-.16,.2,.4]].forEach(([x,y,z,r])=>S.ball(r,m,[x*k,y*k,z*k],{to:o,s:k,cast:false}));return o}
function tree(k=1,c='#8FC485'){const o=g0();if(M.BL&&M.BL.has('crown')){M.BL.mesh('trunk',{to:o,s:k});const t=S.group([0,1.5*k,0],o);M.BL.mesh('crown',{to:t,tint:M.BL.lite(c),s:k,r:[0,(tree.n=(tree.n||0)+1)*.35%1.2-.6,0]});[[-.72,.2,.62],[.3,.42,.86],[.78,-.1,.66],[-.12,1.12,.46],[-.42,-.1,.86]].forEach(([x,y,z],i)=>S.ball(.075*k,clay(['#FFFFFF','#F9A9C4','#FFE08A'][i%3]),[x*k,y*k,z*k],{to:t,cast:false}));M.PT.bake(t);o.userData.top=t;return o}S.cyl(.16*k,.24*k,1.2*k,clay('#A67C57'),[0,.6*k,0],{to:o});const t=S.group([0,1.5*k,0],o);S.ball(.85*k,clay(c),[0,.25*k,0],{to:t});S.ball(.6*k,clay(c),[-.6*k,-.1*k,.12*k],{to:t});S.ball(.62*k,clay(c),[.58*k,-.05*k,.1*k],{to:t});S.ball(.5*k,clay('#A5D39A'),[.1*k,.75*k,.2*k],{to:t});S.ball(.42*k,clay('#A5D39A'),[-.42*k,.3*k,.52*k],{to:t,cast:false});S.ball(.36*k,clay('#B4DDA6'),[.52*k,.24*k,.42*k],{to:t,cast:false});const pt=T.geo('trbl',()=>new TH.SphereGeometry(1,8,6));[[-.72,.2,.62],[-.2,.62,.76],[.3,.42,.86],[.78,-.1,.66],[.1,-.02,.86],[-.5,-.24,.7],[.5,.72,.5],[-.12,1.12,.46],[.98,.26,.34],[-1.02,-.04,.42]].forEach(([x,y,z],i)=>T.mesh(pt,clay(['#FFFFFF','#F9A9C4','#FFE08A'][i%3]),[x*k,y*k,z*k],{to:t,cast:false,s:.085*k}));M.PT&&M.PT.bake(t);o.userData.top=t;return o}
function pine(k=1){const o=g0();S.cyl(.12*k,.16*k,.6*k,clay('#A67C57'),[0,.3*k,0],{to:o});if(M.BL&&M.BL.has('pine')){M.BL.mesh('pine',{to:o,tint:'#9FD8AE',s:k});return o}[[.85,1.1,.9],[.66,.95,1.5],[.46,.85,2.05]].forEach(([r,h,y],i)=>S.cone(r*k,h*k,clay(['#6FAE84','#7DB98F','#8CC59B'][i]),[0,y*k,0],{to:o}));return o}
function flower(c='#F59BB1',k=1){const o=g0();S.caps(.035*k,.3*k,clay('#7DB86B'),[0,.2*k,0],{to:o});const h=S.group([0,.42*k,0],o);for(let i=0;i<5;i++){const a=i/5*PI*2;S.ball(1,clay(c),[Math.cos(a)*.13*k,.0,Math.sin(a)*.13*k],{to:h,s:[.11*k,.05*k,.11*k],cast:false})}S.ball(.08*k,clay('#FBD35E'),[0,.03*k,0],{to:h,cast:false});M.PT&&M.PT.bake(h);o.userData.head=h;return o}

/* 소방차: 오른쪽(+x)이 앞 */
function fireTruck(){
  const o=g0(),r=clay('#E5665E',{rough:.32}),w=clay('#FFF8EC',{rough:.4}),gl=clay('#D8EFF8',{rough:.08,env:1.3}),y=clay('#F7C653');
  S.box(3.6,.5,1.5,r,[0,.62,0],{to:o,round:.2});S.box(3.62,.16,1.54,w,[0,.72,0],{to:o,round:.06});
  const cab=S.group([1.15,1.3,0],o);S.box(1.3,1.15,1.46,r,[0,0,0],{to:cab,round:.26});S.box(.3,.6,1.2,gl,[.55,.12,0],{to:cab,round:.1});S.box(.66,.55,1.5,gl,[-.05,.14,0],{to:cab,round:.1});
  S.box(2,.8,1.4,r,[-.6,1.22,0],{to:o,round:.18});for(let i=0;i<3;i++)S.box(.5,.44,1.46,clay('#F0E4D2'),[-1.25+i*.62,1.2,0],{to:o,round:.07});
  const bell=S.group([1.15,1.98,0],o);S.ball(.2,y,[0,0,0],{to:bell,s:[1,.9,1]});S.cyl(.24,.24,.06,y,[0,-.1,0],{to:bell});
  face(cab,-.32,.76,.0001);const fx=S.group([1.82,1.02,0],o);fx.rotation.y=PI/2;S.ball(.16,clay('#FFF3C9',{glow:'#7A5A00',glowI:.5}),[-.46,.0,0],{to:fx});S.ball(.16,clay('#FFF3C9',{glow:'#7A5A00',glowI:.5}),[.46,0,0],{to:fx});S.arc(.2,.035,PI,clay('#8E3B45'),[0,-.16,.02],{to:fx,r:[0,0,PI],cast:false});
  const ladder=S.group([-1.5,1.78,0],o);const lad=S.group([0,0,0],ladder);for(const z of [-.26,.26])S.box(2.4,.1,.1,y,[1.2,0,z],{to:lad,round:.04});for(let i=0;i<7;i++)S.box(.08,.08,.5,y,[.2+i*.34,0,0],{to:lad,round:.03});
  const ws=[];for(const x of [-1.1,1.1])for(const z of [-.7,.7]){ws.push(wheel(o,x,.4,z,.4))}
  return{o,ladder,lad,bell,wheels:ws,cab};
}

/* ============================== rooms and ground ============================== */
const planks=(a,b)=>tex('pl'+a+b,512,512,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(0,i*64,w,62);c.fillStyle='rgba(91,58,41,.10)';c.fillRect(0,i*64+61,w,3);c.fillRect(((i*197)%400)+50,i*64,3,62);c.strokeStyle='rgba(91,58,41,.05)';for(let k=0;k<4;k++){c.beginPath();c.moveTo(0,i*64+10+k*13);c.bezierCurveTo(150,i*64+4+k*13,320,i*64+18+k*13,512,i*64+10+k*13);c.stroke()}}},4,4);
const tiles=(a,b,n=8)=>tex('ti'+a+b,256,256,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);const s=w/2;c.fillStyle=a;for(let y=0;y<2;y++)for(let x=0;x<2;x++){c.beginPath();c.roundRect(x*s+4,y*s+4,s-8,s-8,10);c.fill()}},n,n*.5);
const stripes=(a,b,n=9)=>tex('st'+a+b,128,8,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;c.fillRect(0,0,w/2,h)},n,1);
/* a cosy room: floor + curved back wall + skirting; style = {wall, tile, stripe, floor:[a,b], z} */
function room(g,o={}){
  const r=S.group([0,0,0],g.scene),z=o.z==null?-4.2:o.z,W=30;
  const f=S.box(W,.4,22,clay('#fff',{map:o.floorTile?tiles(...o.floorTile,14):planks(...(o.floor||['#E9C79E','#E2BC90'])),rough:.8,rim:0,env:.3}),[0,-.2,z+10.8],{to:r,cast:false,round:.02});
  const wm=o.tile?clay('#fff',{map:tiles(...o.tile,16),rough:.45,rim:0,env:.4}):o.stripe?clay('#fff',{map:stripes(...o.stripe,14),rough:.95,rim:0,env:.3}):clay(o.wall||'#F6E7D3',{rough:.95,rim:0,env:.3});
  S.box(W,14,.4,wm,[0,6.8,z-.2],{to:r,cast:false,round:.02});
  if(o.lower)S.box(W,o.lowerH||2.4,.2,clay(o.lower,{rough:.8,rim:0}),[0,(o.lowerH||2.4)/2,z+.1],{to:r,cast:false,round:.02});
  S.box(W,.3,.34,clay(o.skirt||'#FFF9EF',{rim:0}),[0,(o.lower?(o.lowerH||2.4):.15),z+.14],{to:r,cast:false,round:.08});
  g.roomQ={o:r,z,lh:o.lower?(o.lowerH||2.4):.15,low:!!o.lower};
  return r;
}
function windowBox(to,p,o={}){
  const w=S.group(p,to),fw=o.w||2.4,h=o.h||2.4,fr=clay(o.frame||'#FFFBF3');
  const BG=M.BG;if(BG){const nm=o.night?'night':(o.art||(M.PIC&&M.PIC.castle?'castle':'garden'));S.box(fw,h,.12,new TH.MeshBasicMaterial({toneMapped:false,map:tex('winp'+nm+(fw/h).toFixed(1),512,Math.round(512*h/fw),(c,W,H)=>{const q=document.createElement('canvas');q.width=2048;q.height=704;BG.ART[nm](q.getContext('2d'));const sh=nm==='castle'?690:560,sw=sh*W/H,cx=nm==='garden'?1130:nm==='night'?700:1024;c.drawImage(q,cx-sw/2,704-sh,sw,sh,0,0,W,H)})}),[0,0,0],{to:w,cast:false,round:.02})}else S.box(fw,h,.12,new TH.MeshBasicMaterial({map:tex('win'+(o.night?1:0),128,128,(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);if(o.night){g.addColorStop(0,'#5D6AA6');g.addColorStop(1,'#C9A9CF')}else{g.addColorStop(0,'#A9DBF2');g.addColorStop(1,'#EAF7F5')}c.fillStyle=g;c.fillRect(0,0,W,H);if(!o.night){c.fillStyle='#fff';[[36,40,13],[52,34,16],[70,42,12]].forEach(q=>{c.beginPath();c.arc(...q,0,7);c.fill()});c.fillStyle='#A5D39A';c.beginPath();c.arc(30,150,52,0,7);c.arc(100,158,56,0,7);c.fill()}else{c.fillStyle='#FFF0B8';[[30,30],[80,22],[104,60],[52,70]].forEach(q=>{c.beginPath();c.arc(...q,2.4,0,7);c.fill()})}})}),[0,0,-.06],{to:w,cast:false,recv:false,round:.02});
  const t=.18;S.box(fw+t*2,t,.3,fr,[0,h/2,0],{to:w});S.box(fw+t*2+.2,t*1.2,.5,fr,[0,-h/2,.08],{to:w});S.box(t,h,.3,fr,[-fw/2,0,0],{to:w});S.box(t,h,.3,fr,[fw/2,0,0],{to:w});S.box(.1,h,.2,fr,[0,0,0],{to:w});S.box(fw,.1,.2,fr,[0,0,0],{to:w});
  if(o.curtain){const m=clay(o.curtain);for(const s of [-1,1])for(let i=0;i<4;i++)S.caps(.15,h*.95,m,[s*(fw/2+.28-i*.17),-.02,.24+(i%2)*.06],{to:w});S.cyl(.06,.06,fw+1.2,clay('#C59A6C'),[0,h/2+.3,.26],{to:w,r:[0,0,PI/2]})}
  return w;
}
/* 벽에 거는 줄 장식: 깃발(flag) 또는 꼬마전구(lamp). 두 번 늘어지는 줄 */
function garland(to,o={}){const s=S.group([0,o.y||7.5,o.z||-3.8],to),n=o.n||17,w=o.w||18,cs=RAIN.map(r=>r[0]);for(let i=0;i<n;i++){const k=i/(n-1),x=(k-.5)*w,y=-Math.abs(Math.sin(k*PI*(o.dip||2)))*.75;S.ball(.05,clay('#FFFBF3'),[x,y+.02,0],{to:s,cast:false});if(o.lamp)S.ball(1,clay(cs[i%7],{glow:cs[i%7],glowI:.4,rough:.3}),[x,y-.2,.06],{to:s,s:[.16,.22,.16],cast:false});else S.cookie('tri',q=>SHAPE.tri(q),.2,clay(cs[i%7]),[x,y-.36,0],{to:s,s:[.4,.42,.3],r:[0,0,PI]})}return s}
function shelf(to,p,w=3,items=[]){const s=S.group(p,to);S.box(w,.16,.8,clay('#D3A274'),[0,0,0],{to:s,round:.06});for(const x of [-w*.38,w*.38])S.box(.14,.34,.5,clay('#C08E60'),[x,-.22,-.05],{to:s,round:.05});items.forEach((f,i)=>{const o=f();o.position.set(-w/2+w*(i+.5)/items.length,.08+(o.userData.sy||0),0);s.add(o)});return s}
const jar=(c,lid='#E9D8BE',k=1)=>()=>{const o=g0();S.cyl(.26*k,.24*k,.55*k,clay(c,{rough:.25}),[0,.28*k,0],{to:o});S.cyl(.28*k,.28*k,.12*k,clay(lid),[0,.6*k,0],{to:o});return o};
const plant=(k=1)=>()=>{const o=g0();S.cyl(.26*k,.2*k,.36*k,clay('#E79A7B'),[0,.18*k,0],{to:o});for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,clay('#8FC485'),[Math.cos(a)*.17*k,.55*k,Math.sin(a)*.17*k],{to:o,s:[.12*k,.28*k,.12*k],r:[Math.sin(a)*.5,0,-Math.cos(a)*.5]})}return o};
function plate(r=1,c='#FFFDF9'){const o=g0();S.lathe('plate',[[0,0],[.62,0],[.7,.04],[1,.14],[.97,.18],[.66,.09],[0,.07]],clay(c,{rough:.3}),[0,0,0],{to:o,s:r});return o}
/* round toy table, top at y */
function table(to,p,r=2,h=1.4,c='#D9A878'){const o=S.group(p,to);S.cyl(r,r,.22,clay('#fff',{map:planks(c==='#D9A878'?'#E3B889':c,c),rough:.6}),[0,h-.11,0],{to:o});S.ring(r,.11,clay(c),[0,h-.11,0],{to:o,r:[PI/2,0,0]});S.cyl(.28,.5,h-.2,clay('#C08E60'),[0,(h-.2)/2,0],{to:o});return o}
/* grass hill ground for outdoor scenes */
function ground(g,c='#A9D38F',c2='#BFE0A2'){const o=S.group([0,0,0],g.scene);S.box(120,.4,70,clay(c,{rough:1,rim:0,env:.2}),[0,-.2,0],{to:o,cast:false,round:.02});return o}
function hill(to,x,z,rx,ry,c){return S.ball(1,clay(c,{rough:1,rim:.1,env:.25}),[x,-.4,z],{to,s:[rx,ry,rx*.5],cast:false})}

/* ============================== cloth: 단색 · 반짝이 · 무지개 · 무늬 ==============================
   옷감 이름(spec) = [g 반짝이] + [d 물방울 | s 줄 | h 하트 | t 별 | p 체크 | f 꽃] + '#바탕색' + ['#무늬색'], o#위#아래 (두 색이 스르르 섞임)  또는  [g]R(빨주노초파남보 일곱 줄). 예: 'g#f27ca8', 'gR', 'h#ffe08a' */
const fabOK=v=>typeof v==='string'&&/^g?(?:[dshtpf]?#[0-9a-f]{6}(?:#[0-9a-f]{6})?|o#[0-9a-f]{6}#[0-9a-f]{6}|R)$/i.test(v)&&!/^g?#[0-9a-f]{6}#/i.test(v);
const RAIN=[['#EE5F5B','빨강','Red'],['#F8953F','주황','Orange'],['#FBD23F','노랑','Yellow'],['#6CC070','초록','Green'],['#57A8E8','파랑','Blue'],['#4A5FB5','남색','Indigo'],['#A070D6','보라','Purple']];
const PAL=[...RAIN,['#F58CB4','분홍','Pink'],['#A6DAF5','하늘색','Sky blue'],['#A5E3CB','민트','Mint'],['#C5E072','연두','Lime'],['#FFFDF8','하양','White'],['#E0457F','자두색','Magenta'],['#2FA8A0','청록','Teal'],['#FBC3A1','살구색','Peach'],['#CDB4F2','연보라','Lavender'],['#9A6A44','갈색','Brown'],['#55505E','까망','Black']];
const GLIT=[['gR','무지개 반짝이','Rainbow sparkle'],['g#F7C948','금빛 반짝이','Gold sparkle'],['g#F58CB4','분홍 반짝이','Pink sparkle'],['g#D3DCE8','은빛 반짝이','Silver sparkle'],['g#8CCBF2','하늘 반짝이','Blue sparkle'],['g#B48AE8','보라 반짝이','Purple sparkle'],['R','무지개','Rainbow'],['g#EE5F6B','빨강 반짝이','Red sparkle'],['g#7ED9BE','민트 반짝이','Mint sparkle'],['h#F9B9CC','하트 무늬','Hearts'],['t#5C70C4','별 무늬','Stars'],['d#F8D46A','물방울 무늬','Polka dots'],['s#8CCBF2','줄무늬','Stripes'],['gt#4A5FB5','밤하늘 반짝이','Starry sparkle'],['gh#EE6F92','하트 반짝이','Heart sparkle'],['d#EE7C77','빨강 물방울','Red dots'],['s#A5D98F','초록 줄무늬','Green stripes'],['g#F8A24F','주황 반짝이','Orange sparkle'],['g#FFF8EE','하얀 반짝이','White sparkle'],['g#C5E072','연두 반짝이','Lime sparkle'],['g#4A5FB5','남색 반짝이','Navy sparkle'],['g#FBC3A1','살구 반짝이','Peach sparkle'],['g#9A6A44','초코 반짝이','Chocolate sparkle'],['g#E0457F','체리 반짝이','Cherry sparkle']];
/* 색 조합: 위에서 아래로 두 색이 섞임 */
const DUO=[['o#F9A8CF#9CD4F7','솜사탕 색','Cotton candy'],['go#CDB4F2#FBB8DA','유니콘 색','Unicorn colors'],['go#57D0C0#8E7BE0','인어 색','Mermaid colors'],['o#F8A23F#E0559B','노을 색','Sunset colors'],['o#F27FA6#FFF1F4','딸기 우유 색','Strawberry milk'],['o#FBE04F#8BCF6B','레몬 라임 색','Lemon lime'],['go#A6E4F5#3F7FD0','바다 물결 색','Ocean waves'],['go#4A4FA8#C45FC8','별밤 색','Starry night'],['o#FFD29A#F88FA0','복숭아 색','Peach colors'],['o#CFA9F2#7A4FC0','포도 색','Grape colors'],['go#7ED9BE#B48AE8','오로라 색','Aurora colors'],['go#F7C948#F0608F','보물 색','Treasure colors'],['o#5B79D8#C7B2F5','블루베리 색','Blueberry colors'],['o#F2616B#7CC46E','수박 색','Watermelon colors'],['o#8A5A44#F7A3B8','초코 딸기 색','Choco strawberry'],['o#FFFDF8#F9B6CF','벚꽃 색','Cherry blossom'],['go#F58CB4#F7C948','공주님 색','Princess colors'],['o#EE5F5B#FBD23F','사과 사탕 색','Candy apple']];
/* 두 색 무늬 */
const PATS=[['p#FFF4F7#F58CB4','분홍 체크','Pink checks'],['p#F2FAFF#57A8E8','파랑 체크','Blue checks'],['f#FFFDF7#F58CB4','분홍 꽃무늬','Pink flowers'],['f#BFE6FA#FFFDF7','하늘 꽃무늬','Blue flowers'],['h#FFF4F7#EE5F7B','빨간 하트 무늬','Red hearts'],['t#3A4690#F7C948','금빛 별 무늬','Golden stars'],['s#FFFDF7#EE5F6B','사탕 줄무늬','Candy stripes'],['s#F7C948#5A4640','꿀벌 줄무늬','Bee stripes'],['d#FFFDF7#57A8E8','파란 물방울','Blue dots'],['d#8A5A44#F9C6DA','초코 물방울','Choco dots'],['f#FBE08C#F8953F','노란 꽃무늬','Yellow flowers'],['gp#CDB4F2#FFFDF7','보라 반짝 체크','Purple sparkle checks'],['gh#CDB4F2#8F5FD0','보라 반짝 하트','Purple sparkle hearts'],['gf#A5E3CB#FFFDF7','민트 반짝 꽃','Mint sparkle flowers']];
const tall=v=>/R$|^g?o#/.test(v||'');
const FABS=new Map();
const pattern=(k,cc)=>tex('fab'+k+cc,128,128,(x,w,h)=>{const c=cc.slice(0,7);x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle=cc.slice(7)||'#FFFDF7';
  if(k==='p'){x.globalAlpha=.42;for(const i of[0,64]){x.fillRect(i,0,32,h);x.fillRect(0,i,w,32)}x.globalAlpha=1;return}
  if(k==='f'){for(const[a,b]of[[32,32],[96,96]]){for(let i=0;i<5;i++){const t=i/5*Math.PI*2-1.57;x.beginPath();x.arc(a+Math.cos(t)*12,b+Math.sin(t)*12,9,0,7);x.fill()}x.save();x.fillStyle='#FBD35E';x.beginPath();x.arc(a,b,6.5,0,7);x.fill();x.restore()}return}
const one=(px,py,r)=>{x.beginPath();
    if(k==='d')x.arc(px,py,r*.8,0,PI*2);else if(k==='h'){x.moveTo(px,py+r);x.bezierCurveTo(px-r*1.7,py-r*.2,px-r*.8,py-r*1.4,px,py-r*.4);x.bezierCurveTo(px+r*.8,py-r*1.4,px+r*1.7,py-r*.2,px,py+r)}else for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=(i%2?.5:1.15)*r;x[i?'lineTo':'moveTo'](px+Math.cos(a)*q,py+Math.sin(a)*q)}x.fill()};
  if(k==='s')for(let i=0;i<4;i++)x.fillRect(i*32,0,14,h);else{one(32,32,17);one(96,96,17)}},k==='s'?5:6,k==='s'?1:4);
function fab(spec,o={}){
  if(!fabOK(spec))spec='#FFFDF8';const key=o.own?null:spec+(o.rough||'');if(key&&FABS.has(key))return FABS.get(key);
  const gl=spec[0]==='g',b=gl?spec.slice(1):spec,rb=b==='R',duo=b[0]==='o',pt=!rb&&!duo&&b[0]!=='#'?b[0]:null,col=rb||duo?'#FFFFFF':pt?b.slice(1):b,dA=duo&&new TH.Color(b.slice(1,8)),dB=duo&&new TH.Color(b.slice(8)),v3s=q=>`vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`;
  const m=clay(pt?'#FFFFFF':col,{own:1,rough:gl?.3:o.rough==null?.6:o.rough,env:gl?1.05:.55,map:pt?pattern(pt,col):null});m.userData={spec};const uN=m.userData.uN={value:7},uG=m.userData.uG={value:gl?1:0},uM=m.userData.uM={value:new TH.Matrix4()},uR=m.userData.uR={value:new TH.Vector3(0,1,0)};
  m.onBeforeCompile=s=>{s.uniforms.uT=T.TU;s.uniforms.uN=uN;s.uniforms.uG=uG;s.uniforms.uM=uM;s.uniforms.uR=uR;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFab;varying float vRn;uniform mat4 uM;uniform vec3 uR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFab=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vRn=uR.z>.5?(uR.x-(uM*modelMatrix*vec4(position,1.)).y)/uR.y:uR.z<-.5?(1.+position.z)*uR.y+uR.x:(1.-position.y)*3.5;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vFab;varying float vRn;uniform float uT,uN,uG;
float fh(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 band(float i){${RAIN.map((c,i)=>{const q=new TH.Color(c[0]);return`if(i<${i}.5)return vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)});`}).join('')}return vec3(1.);}`)
     .replace('#include <color_fragment>',`#include <color_fragment>\n${rb?'float bi=clamp(floor(vRn),0.,6.);diffuseColor.rgb=bi<uN?band(bi):vec3(.98,.96,.94);':duo?`diffuseColor.rgb=mix(${v3s(dA)},${v3s(dB)},smoothstep(.9,5.6,vRn));`:''}`)
     .replace('#include <opaque_fragment>',`float rimF=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);outgoingLight+=diffuseColor.rgb*rimF*.42;
if(uG>.001){vec3 gp=vFab*13.;vec3 gc=floor(gp);float h=fh(gc);vec3 go=(vec3(fh(gc+1.7),fh(gc+3.1),fh(gc+5.3))-.5)*.5;float gd=length(fract(gp)-.5-go);
float gs=smoothstep(.36,.1,gd)*step(.38,h);float tw=.35+.65*pow(.5+.5*sin(uT*(.8+h*1.1)+h*43.+dot(normal,vec3(2.,3.,1.))*4.),2.);
vec3 gcx=h>.86?vec3(1.,.78,.9):h>.7?vec3(.78,.93,1.):h>.55?vec3(1.,.93,.7):vec3(1.);outgoingLight+=gcx*gs*tw*.75*uG;}
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'fab'+(rb?'R':duo?b:'');if(key)FABS.set(key,m);return m}
/* one rainbow over a whole dress (or head of hair), whatever it is sewn from: all seven colours from top to hem, seen from ref */
function rain(m,ref,els){let top=ref;while(top.parent)top=top.parent;top.updateMatrixWorld(true);const inv=ref.matrixWorld.clone().invert(),v=new TH.Vector3(),mx=new TH.Matrix4();let lo=1e9,hi=-1e9,first=null;
  els.forEach(e=>e.traverse(o=>{if(!o.isMesh||o.material!==m)return;first=first||o;const g=o.geometry;g.boundingBox||g.computeBoundingBox();const b=g.boundingBox;mx.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<8;i++){v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(mx);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}}));
  if(!first||hi-lo<.05)return;m.userData.uR.value.set(hi,(hi-lo)/7,1);first.frustumCulled=false;first.onBeforeRender=()=>m.userData.uM.value.copy(ref.matrixWorld).invert()}
/* spoken name of a cloth */
function fabName(v){const f=[...GLIT,...PAL,...DUO,...PATS].find(q=>q[0].toLowerCase()===String(v).toLowerCase());return f?[f[1],f[2]]:['예쁜 색','Pretty color']}

/* pick with memory: never the same twice in a row */
const last={};const pickNew=(k,a)=>{let v;do v=a[Math.random()*a.length|0];while(a.length>1&&v===last[k]);last[k]=v;return v};

/* 이름표: 여러 개 가운데 하나를 눌렀는데 놀이가 아무 말도 안 하면 stage3d 의 g.tap 이 이 이름을 불러 줍니다 */
const NM={apple:['사과','apple'],orange:['오렌지','orange'],strawberry:['딸기','strawberry'],banana:['바나나','banana'],grapes:['포도','grapes'],watermelon:['수박','watermelon'],tomato:['토마토','tomato'],car:['자동차','car'],bus:['버스','bus'],train:['기차','train'],plane:['비행기','airplane'],boat:['배','boat'],firetruck:['소방차','fire truck'],ball:['공','ball'],cup:['컵','cup'],hat:['모자','hat'],shoes:['신발','shoes'],umbrella:['우산','umbrella'],bed:['침대','bed'],sun:['해','sun'],moon:['달','moon'],star:['별','star'],cloud:['구름','cloud'],flower:['꽃','flower'],tree:['나무','tree'],cow:['소','cow'],elephant:['코끼리','elephant'],
  bunny:['토끼','rabbit'],bear:['곰','bear'],cat:['고양이','cat'],dog:['강아지','dog'],duck:['오리','duck'],koala:['코알라','koala'],pig:['돼지','pig'],lion:['사자','lion'],tiger:['호랑이','tiger'],giraffe:['기린','giraffe'],zebra:['얼룩말','zebra'],monkey:['원숭이','monkey'],panda:['판다','panda'],fox:['여우','fox'],penguin:['펭귄','penguin'],polar:['북극곰','polar bear'],seal:['물범','seal'],reindeer:['순록','reindeer']};
for(const k in THING){const f=THING[k];if(NM[k])THING[k]=(...a)=>{const o=f(...a);if(o&&o.userData)o.userData.nm=NM[k];return o}}
const animalN=(g,k,o)=>{const a=animal(g,k,o);if(a&&a.root&&NM[k])a.root.userData.nm=NM[k];return a};
/* 식탁 앞쪽 받침 선반: 고를 것이 식탁(윗면 1.5) 앞 허공에 놓이면 서랍처럼 저절로 나와 받쳐 주고, 다 고르면 들어감 */
function ledge(g,c='#EBC597',w=8.6,x=0,z0=3.2){
  const y=1.5,B=new TH.Box3(),v=new V3(),sh=S.group([x,0,0],g.scene),top=S.box(w,.16,1,clay('#fff',{map:planks(c,c),rough:.55}),[0,y-.07,0],{to:sh,round:.06}),lip=S.box(w-.1,.13,.1,clay('#FFFDF7',{rough:.5}),[0,y+.03,0],{to:sh,round:.05});
  sh.visible=false;sh.userData.nm=['선반'];let d=0,want=0,t=9,keep=0,last=null;
  g.upd.add(dt=>{t+=dt;keep-=dt;const s=g.step;
    if(s&&s.pts&&(t>.2||s!==last)){t=0;last=s;let m=0;for(const o of s.pts()){if(!o||!o.isObject3D||o.parent!==g.scene||o.userData.actor||o.position.y>3.2||o.scale.x<.05)continue;v.copy(o.position);if(v.z<z0-1.2||Math.abs(v.x-x)>w/2+.5)continue;B.setFromObject(o);if(B.min.y<1.2||B.min.y>1.8||(B.min.z+B.max.z)/2<z0-.05||B.max.x-B.min.x>w)continue;m=Math.max(m,Math.min(B.max.z+.12,z0+2.3)-z0)}if(m){want=Math.max(m,keep>0?want:0);keep=.7}}
    if(keep<=0)want=0;const k=Math.min(1,dt*9);d+=(want-d)*k;if(d<.03&&!want){sh.visible=false;return}sh.visible=true;const a=z0-.35,b=z0+d;top.scale.z=b-a;top.position.z=(a+b)/2;lip.position.z=b-.05});
  return sh}
M.C3={ledge,faceGeo,NM,garland,fab,rain,fabOK,fabName,tall,PAL,RAIN,GLIT,DUO,PATS,animal:animalN,doll,THING,cloud,tree,pine,flower,fireTruck,room,windowBox,shelf,jar,plant,plate,table,ground,hill,planks,tiles,stripes,face,wheel,leaf,pickNew,KIND,INK};
})();
