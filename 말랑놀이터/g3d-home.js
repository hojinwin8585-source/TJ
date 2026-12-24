/* 말랑 놀이터 3D 놀이 ⑥ 생일 케이크(cake3d) · 햄버거 가게(burger3d) · 정리와 설거지(tidy3d) · 아침과 밤(day3d) · 동물 병원(doctor3d)
   한 판 터치 5~9번, 같은 손짓은 두 번까지만. 나머지는 친구들이 도와줍니다. 터치 약속은 설계/3D/터치상담.md */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C||!M.S5)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,{counter,guest,bite,NAME,TOP}=M.S5,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),away=(g,o,x=8)=>g.tw(o.position,{x,y:o.position.y+2},.6,'in').then(()=>{o.visible=false}),gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const josa=(k,a,b)=>NAME[k][0]+(((NAME[k][0].charCodeAt(NAME[k][0].length-1)-44032)%28)?a:b);
const steel=()=>clay('#BAC3D0',{rough:.25,env:1});
/* a fruit with its middle at its own zero, about one unit big */
function thing(k,size=1){const h=new TH.Group(),t=C.THING[k]();h.add(t);const b=new TH.Box3().setFromObject(t),s=b.getSize(new V3()),c=b.getCenter(new V3()),q=size/Math.max(s.x,s.y,s.z);t.scale.multiplyScalar(q);t.position.sub(c.multiplyScalar(q));h.k=k;return h}

/* ============================== 생일 케이크 ============================== */
const CREAM=[['#F9B9C8','딸기 크림','Strawberry cream'],['#FFFBF2','하얀 크림','White cream'],['#8E5F45','초코 크림','Chocolate cream'],['#BFE3D0','민트 크림','Mint cream']];
T.game('cake3d',{name:'생일 케이크',en:'Birthday cake',max:5,look:{sky:['#FCE3D4','#FFF8EC']},
  build(g){
    C.room(g,{tile:['#FFF9EE','#FBEBDD'],lower:'#F6C9A0',lowerH:1.7,floor:['#E6C096','#DDB587'],z:-4.4});C.windowBox(g.scene,[-4.7,5.7,-4.2],{w:2.7,h:2.4,curtain:'#F59BAE'});C.shelf(g.scene,[4.6,5.5,-3.9],3.8,[C.jar('#FBE3A0'),C.jar('#F7B3C2'),C.plant(1),C.jar('#9FD3EF')]);
    for(let i=0;i<11;i++)S.cookie('flag',s=>{s.moveTo(-.4,0);s.lineTo(.4,0);s.lineTo(0,-.8);s.closePath()},.06,clay(['#F59BAE','#FBD35E','#9CCBEA','#A9D3BC','#CDB6EE'][i%5]),[-7+i*1.4,7.7-Math.sin(i/10*PI)*.55,-3.6],{to:g.scene,cast:false});
    counter(g,'#F3D3AE','#D99A78','#E9B596');g.view([0,5.9,14.2],[0,2.6,0],0);
  },
  async play(g,lv){
    const kind=C.pickNew('cake',['bear','cat','dog']),a=guest(g,kind,[-3.1,.25,-1.5],1.05),toto=guest(g,'bunny',[3.3,.25,-1.6],.9,{ry:-.2});
    const hat=S.cone(.42,.95,clay('#9CCBEA'),[0,1.22,0],{to:a.head,r:[0,0,-.12]});S.ball(.15,clay('#FBD35E'),[0,.52,0],{to:hat});
    await g.tap(a.root,{line:[`오늘은 ${NAME[kind][0]} 생일이야!`,"It's a birthday!"]});a.mood('happy');a.hop();await g.tell('케이크를 만들자!',"Let's make a cake!",1.3);
    a.look=toto.look=new V3(0,2.4,1.8);g.view([0,6,11.4],[0,2.5,.8]);
    /* mix */
    const bowl=S.group([0,TOP,1.8],g.scene);S.lathe('mixb',[[0,0],[.8,0],[1.35,.75],[1.5,1.15],[1.38,1.15],[1.2,.75],[.7,.15],[0,.15]],clay('#9CCBEA',{rough:.3}),[0,0,0],{to:bowl});C.face(bowl,.55,1.24,1.4);const bat=S.cyl(1.28,1.2,.14,clay('#FBE7B8',{rough:.4}),[0,.9,0],{to:bowl});S.ball(.32,clay('#F9C24B',{rough:.2}),[-.4,1,.3],{to:bowl});const fl=S.ball(1,clay('#FFFFFF'),[.4,1,-.1],{to:bowl,s:[.55,.3,.5]}),yolk=bowl.children[bowl.children.length-2];bowl.userData.mid=[0,.9,.3];g.pop(bowl);
    const wh=new TH.Group();S.caps(.13,.8,clay('#D98C94'),[0,1.6,0],{to:wh});for(let i=0;i<3;i++)S.ring(.34,.035,steel(),[0,.75,0],{to:wh,r:[0,i*PI/3,0],s:[1,1.4,1]});wh.position.set(3,TOP+.1,2.2);g.add(wh);g.pop(wh);
    await g.rub(bowl,7,{tool:wh,stir:1,time:3.6,toolOff:[0,-.25,.1],radius:.75,line:['거품기로 빙글빙글! 반죽을 섞자!','Whisk it round and round!'],on:(q,k,m,h,da)=>{snd.squish();bat.rotation.y-=da;const z=1-k;yolk.scale.setScalar(.32*z+.001);fl.scale.set(.55*z+.001,.3*z+.001,.5*z+.001);wh.rotation.z=Math.sin(g.t*9)*.2}});wh.visible=false;
    /* bake: the cake rises while the finger rests */
    const n=lv>=4?3:lv>=2?2:1,cake=S.group([0,TOP,1.8],g.scene),plate=C.plate(2.1);cake.add(plate);const layers=[],cm=clay('#F0C27C',{rough:.85,own:1}),creamM=clay('#FFFBF2',{own:1,rough:.5});
    for(let i=0;i<n;i++){const r=1.5-i*.36,h=.85-.06*i,y=.12+i*.82;const o=S.group([0,y,0],cake);S.cyl(r,r,h,cm,[0,h/2,0],{to:o});const c=S.group([0,0,0],o);S.cyl(r+.06,r+.06,h+.05,creamM,[0,h/2,0],{to:c});S.ring(r-.02,.12,creamM,[0,h-.02,0],{to:c,r:[PI/2,0,0]});for(let k=0;k<12;k++){const w=k/12*PI*2;S.ball(.17,creamM,[Math.cos(w)*(r+.03),.1,Math.sin(w)*(r+.03)],{to:c})}c.visible=false;o.c=c;o.r=r;o.h=h;o.scale.set(1,.08,1);layers.push(o)}
    cake.visible=false;await g.tw(bowl.scale,{x:.01,y:.01,z:.01},.3,'in');bowl.visible=false;await g.pop(cake);cake.userData.mid=[0,.8+n*.3,.9];g.view([0,6+n*.25,11.4+n*.6],[0,2.4+n*.3,.8]);
    await g.hold(cake,1,{near:300,line:['꾹! 부풀어라, 뿅!','Press! Rise, cake!'],on:k=>{layers.forEach((o,i)=>{const q=clamp(k*n-i,0,1);o.scale.y=lerp(.08,1,q);o.position.y=.12+(i?layers.slice(0,i).reduce((s,l,j)=>s+.82*clamp(k*n-j,.1,1),0):0)});if(Math.random()<.3)g.puff('steam',[rnd(-1,1),TOP+1.5+k*n*.7,2],{n:1,size:.3})}});snd.up();g.squash(cake,.1);
    /* cream */
    const cs=shuf(CREAM).slice(0,3).map((c,i)=>{const o=S.group([-3.1+i*3.1,TOP,3.6],g.scene);if(i===1)o.position.z=4.1;S.lathe('crb',[[0,0],[.5,0],[.72,.55],[.64,.55],[.4,.2],[0,.2]],clay('#FFFDF7',{rough:.3}),[0,0,0],{to:o});for(let k=0;k<3;k++)S.ball([.6,.42,.22][k],clay(c[0],{rough:.5}),[0,.55+k*.32,0],{to:o,s:[1,.7,1]});o.userData.mid=[0,.6,.2];o.c=c;g.pop(o);return o});
    const c=await g.tap(cs,{near:200,line:['무슨 크림을 바를까?','Which cream?']});g.say(c.c[1]+'!',c.c[2]+'!');gone(g,cs.filter(o=>o!==c));creamM.color.set(c.c[0]);await g.fly(c,[0,TOP+1.6+n*.8,1.9],.5,.6);gone(g,[c]);
    {/* 크림 바르기: 문지른 만큼 한 층씩 덮임 */const kn=M.S8.turner();kn.position.set(3.4,TOP+1.2,3);g.add(kn);g.pop(kn,.8);let m=0;await g.rub(cake,3,{tool:kn,time:2.4+n*.4,toolOff:[0,.35,.7],radius:1.5,near:300,line:['슥슥! 크림을 발라 주자!','Spread the cream!'],on:(q,k)=>{snd.squish();while(m<n&&k>=(m+.6)/n){const o=layers[m++];o.c.visible=true;g.pop(o.c,1);g.puff('steam',q,{n:3,size:.2,spread:.5})}}});layers.forEach(o=>{o.c.visible=true});gone(g,[kn])}
    /* piping (2단계부터) */
    const top=layers[n-1],topY=()=>TOP+top.position.y+top.h;
    if(lv>=2){const pb=S.group([3.3,TOP+1.3,2.6],g.scene);S.lathe('pipe',[[0,-1],[.1,-1],[.5,.3],[.42,.62],[.14,.8],[.3,1.02],[0,1.02]],clay('#FFFDF7',{rough:.4}),[0,0,0],{to:pb});S.cone(.14,.36,clay('#F6CB5C'),[0,-1.02,0],{to:pb,r:[PI,0,0]});C.face(pb,.2,.5,.8);g.pop(pb);const L=layers[0],N=12;let m=0;const dot=clay(/^#F[EF]|^#FF[A-F]/i.test(c.c[0])?'#F9A9BC':'#FFFDF7',{rough:.5});
      await g.rub(cake,3,{tool:pb,toolOff:[0,1.3,.3],radius:1.4,line:['쭉쭉, 크림을 짜자!','Squeeze the cream!'],on:(q,k)=>{while(m<k*N){const w=PI/2+(m%2?1:-1)*Math.ceil(m/2)/N*PI*2;const d=S.group([Math.cos(w)*(L.r-.08),L.h+.02,Math.sin(w)*(L.r-.08)],L);if(n>1&&L.r-.08<layers[1].r+.1)d.position.multiplyScalar(1);S.ball(.2,dot,[0,.08,0],{to:d});S.ball(.13,dot,[0,.24,0],{to:d});S.ball(.06,dot,[0,.36,0],{to:d});g.pop(d);snd.squish();m++}}});away(g,pb)}
    /* fruit on top: the first by the child, the ring follows */
    const fr=shuf(['strawberry','orange','grapes','apple']).slice(0,3).map((k,i)=>{const o=thing(k,1);o.position.set(-3+i*3,TOP+.6,i===1?4:3.5);g.add(o);g.pop(o);return o});
    const f=(await g.drag(fr,cake,{line:['과일을 콕 올리자!','Put some fruit on top!']})).item;gone(g,fr.filter(o=>o!==f));await g.fly(f,[0,topY()+.38,1.45],.4,.6);g.tw(f.scale,{x:.75,y:.75,z:.75},.2);cake.attach(f);snd.plop();g.squash(cake,.06);
    let fi=0;await g.strokes(cake,3,{near:320,line:['콕콕! 과일을 더 올리자!','Tap, tap! More fruit!'],on:async()=>{for(let j=0;j<2;j++){const i=fi++;const o=thing(f.k,.42),w=i/6*PI*2+.3,R=Math.max(.62,layers[0].r-.42);o.position.set(rnd(-2,2),7,2);g.add(o);const L=n>1?layers[n-2]:layers[0],r=n>1?(L.r+top.r)/2-.02:R*.98,y=n>1?TOP+L.position.y+L.h:topY();g.fly(o,[Math.cos(w)*r,y+.2,1.8+Math.sin(w)*r],.4,.2).then(()=>{cake.attach(o);snd.plop()});await g.wait(.2)}}});await g.wait(.3);
    /* candles, song, blow */
    await g.wait(.4);const fire=[],N=n>1?3:3;for(let i=0;i<N;i++){const o=S.group([(i-1)*.62,top.position.y+top.h,.5],cake);S.cyl(.07,.07,.62,clay(['#F59BAE','#FBD35E','#9CCBEA'][i]),[0,.3,0],{to:o});const q=S.ball(1,clay('#FFC24D',{glow:'#FF9A2E',glowI:.9}),[0,.76,0],{to:o,s:[.09,.17,.09],cast:false});g.pop(o);fire.push(q);snd.sparkle();await g.wait(.3)}
    const fk=g.every(()=>fire.forEach((q,i)=>{if(q.visible)q.scale.y=.17+Math.sin(g.t*11+i)*.02}));a.clap(6);toto.clap(6);[523,523,587,523,698,659].forEach((n2,i)=>M.tone(n2,.3,'triangle',.13,i*.32));await g.tell('생일 축하해!','Happy birthday!',2.3);a.look=toto.look=null;
    await g.hold([cake,a.root],1,{near:340,hint:cake,line:['꾹! 후~ 촛불을 끄자!','Press! Blow the candles!'],on:k=>{snd.wind();a.mood('wow');fire.forEach((q,i)=>{if(q.visible&&k>(i+1)/(N+.2)){q.visible=false;g.puff('steam',q,{n:3,size:.16,spread:.1})}})}});fk();fire.forEach(q=>q.visible=false);a.mood('happy');toto.mood('happy');snd.up();g.joy(new V3(0,4.6,1.6));await g.tell('와! 축하해!','Yay! Hooray!',1.4);
    /* a slice for the friend */
    const sl=S.group([1.4,TOP+1,3.2],g.scene),wedge=s=>{s.moveTo(0,0);s.lineTo(1.1,-.42);s.absarc(0,0,1.18,-.36,.36,false);s.lineTo(0,0)};S.cookie('wedge',wedge,.62,cm,[0,0,0],{to:sl,r:[-PI/2,0,0]});S.cookie('wedge2',wedge,.14,creamM,[0,.4,0],{to:sl,r:[-PI/2,0,0]});const t1=thing(f.k,.5);t1.position.set(.7,.66,0);sl.add(t1);g.pop(sl);
    await g.drag(sl,a.head,{line:[`${NAME[kind][0]}에게 한 조각!`,'A slice for you!']});await g.fly(sl,a.head.getWorldPosition(new V3()).add(new V3(.45,-.75,1.25)),.4,.5);g.tw(sl.scale,{x:.7,y:.7,z:.7},.2);await bite(g,a,sl);a.dance(true);toto.dance(true);g.joy(new V3(-2.4,4.6,0));await g.tell('냠냠! 최고의 생일이야!','Yum! Best birthday ever!',2.6);
  }
});

/* ============================== 햄버거 가게 ============================== */
/* 진짜 재료로 만든 한 겹씩: 썬 조각은 food3d.js 의 것을 그대로 씁니다 */
const spread=(k,sz,n,r,th=.8)=>()=>{const o=new TH.Group();for(let i=0;i<n;i++){const w=i/n*PI*2+.5,q=M.CUT.piece(k,sz,th);q.position.set(n>1?Math.cos(w)*r:0,-.05+i*.012,n>1?Math.sin(w)*r:0);q.rotation.set(0,w*1.7,.04*(i%2?1:-1));o.add(q)}return o};
/* 주름진 상추 한 장 */
const leaf=()=>T.geo('ruffle',()=>{const q=new TH.BufferGeometry(),R=84,L=8,v=[],u=[],ix=[];for(let j=0;j<=L;j++)for(let i=0;i<=R;i++){const a=i/R*PI*2,r=.02+1.53*j/L;v.push(Math.cos(a)*r,Math.sin(a)*r,0);u.push(.5+Math.cos(a)*r/3.1,.5+Math.sin(a)*r/3.1)}for(let j=0;j<L;j++)for(let i=0;i<R;i++){const a=j*(R+1)+i,b=a+R+1;ix.push(a,b,a+1,b,b+1,a+1)}q.setAttribute('position',new TH.BufferAttribute(new Float32Array(v),3));q.setAttribute('uv',new TH.BufferAttribute(new Float32Array(u),2));q.setIndex(ix);const p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),a=Math.atan2(y,x),k=Math.pow(r/1.55,3);p.setZ(i,(Math.sin(a*13)*.12+Math.sin(a*7+1)*.07)*k-k*.09);const e=1+.05*Math.sin(a*9)*k;p.setX(i,x*e);p.setY(i,y*e)}q.computeVertexNormals();return q});
/* 녹아서 모서리가 늘어지는 치즈 */
const slice=()=>T.geo('chslice',()=>{const q=new TH.BoxGeometry(2.35,.09,2.35,18,1,18),p=q.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i)),d=Math.max(0,r-1.12);p.setY(i,p.getY(i)-d*d*1.5-d*.28)}q.computeVertexNormals();return q});
const LAY={
  lettuce:['상추','Lettuce',.16,()=>{const o=new TH.Group();T.mesh(leaf(),clay('#FFFFFF',{map:T.tex('leaftx',256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,'#EFF8CF');g.addColorStop(.45,'#B9DF92');g.addColorStop(.85,'#83C56B');g.addColorStop(1,'#6DB45A');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(244,252,220,.8)';for(let i=0;i<11;i++){const a=i/11*PI*2;x.lineWidth=5;x.beginPath();x.moveTo(128,128);x.quadraticCurveTo(128+Math.cos(a+.2)*60,128+Math.sin(a+.2)*60,128+Math.cos(a)*112,128+Math.sin(a)*112);x.stroke()}}),rough:.5,side:TH.DoubleSide}),[0,.02,0],{to:o,r:[-PI/2,0,0]});return o}],
  tomato:['토마토','Tomato',.2,spread('tomato',1.42,3,.6)],
  cheese:['치즈','Cheese',.12,()=>{const o=new TH.Group();T.mesh(slice(),clay('#FBC83F',{rough:.32,env:.9}),[0,0,0],{to:o,r:[0,PI/4,0]});return o}],
  egg:['달걀','Egg',.2,()=>{const o=new TH.Group();for(const[x,z,r]of[[0,0,1.1],[.6,.35,.68],[-.55,.45,.66],[.1,-.62,.7],[-.6,-.3,.6]]){S.ball(1,clay('#E9BE7E',{rough:.6}),[x,-.045,z],{to:o,s:[r*1.05,.05,r*1.05],cast:false});S.ball(1,clay('#FFFDF7',{rough:.35}),[x,0,z],{to:o,s:[r,.085,r]})}S.ball(1,clay('#F9AE2E',{rough:.12,env:1.2}),[0,.07,.1],{to:o,s:[.46,.25,.46]});return o}],
  pickle:['오이','Cucumber',.15,spread('cucumber',.98,5,.72)],
  onion:['양파','Onion',.15,spread('rings',1.32,3,.58)],
  mushroom:['버섯','Mushroom',.17,spread('mushroom',1.02,5,.7)],
  sausage:['소시지','Sausage',.17,spread('sausage',.82,6,.74)],
  bacon:['베이컨','Bacon',.2,()=>{const o=new TH.Group();for(let i=0;i<3;i++){const q=M.CUT.piece('bacon',2.7,.42);q.position.set(0,-.06+i*.02,(i-1)*.6);q.rotation.y=(i-1)*.12;o.add(q)}return o}],
  pineapple:['파인애플','Pineapple',.2,spread('pineapple',2.05,1,0)],
  shrimp:['새우','Shrimp',.24,spread('shrimp',1.25,4,.62,.8)],
  paprika:['파프리카','Bell pepper',.16,spread('paprika',1.3,3,.58)],
  greenpepper:['피망','Green pepper',.16,spread('greenpepper',1.3,3,.58)]};
/* 노릇하게 구운 빵: 위는 갈색, 아래로 갈수록 밝고 참깨가 붙어 있습니다 */
const bunY=r=>.98*Math.pow(Math.max(0,1-Math.pow(r/1.3,2.5)),.5);
const crust=()=>clay('#FFFFFF',{map:T.tex('crust',64,256,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#C97F38');g.addColorStop(.45,'#DB9548');g.addColorStop(.8,'#EDB76C');g.addColorStop(.93,'#F9DFAE');g.addColorStop(1,'#FFF1D2');x.fillStyle=g;x.fillRect(0,0,w,h)}),rough:.38,env:.9});
function bun(top){const o=new TH.Group();if(top){const pr=[];for(let i=0;i<=22;i++){const r=1.3*Math.sin(i/22*PI/2);pr.push([r,.06+bunY(r)])}pr.push([1.24,-.02],[1.1,-.04],[0,-.04]);S.lathe('bunt2',pr,crust(),[0,0,0],{to:o});for(let i=0;i<44;i++){const w=i*2.4,r=.1+1.02*Math.sqrt(i/44),y=.06+bunY(r);if(Math.sin(w)>.55&&r>.42&&r<1.12)continue;const h=S.ball(1,clay(i%5?'#FFF3D0':'#F6DFA8',{rough:.4}),[Math.cos(w)*r,y+.012,Math.sin(w)*r],{to:o,s:[.075,.032,.046],r:[Math.sin(w)*r*.75,i*1.9,-Math.cos(w)*r*.75],cast:false})}C.face(o,.4,1.24,1.4)}
  else{S.lathe('bunb2',[[0,0],[1.02,0],[1.2,.06],[1.27,.18],[1.24,.31],[1.16,.345],[0,.345]],clay('#E0A255',{rough:.45}),[0,0,0],{to:o});T.mesh(T.geo('bunf',()=>new TH.CircleGeometry(1.17,40)),M.CUT.face('bread'),[0,.352,0],{to:o,r:[-PI/2,0,0],cast:false})}return o}
/* 석쇠 자국 */
const grill=()=>T.tex('grillm',256,256,(x,w,h)=>{x.clearRect(0,0,w,h);const r=M.CUT.rng(3);for(let i=0;i<260;i++){x.fillStyle=i%3?'rgba(74,38,26,.35)':'rgba(214,148,106,.4)';x.beginPath();x.arc(r()*w,r()*h,1.5+r()*4,0,7);x.fill()}x.strokeStyle='rgba(58,28,20,.85)';x.lineCap='round';x.lineWidth=13;for(let i=0;i<5;i++){const q=44+i*42,d=Math.sqrt(Math.max(0,112*112-(q-128)*(q-128)));x.beginPath();x.moveTo(q,128-d);x.lineTo(q,128+d);x.stroke()}});
const SAU=[['#E5402F','케첩','Ketchup'],['#F9C02E','머스터드','Mustard'],['#FFF6DE','마요네즈','Mayonnaise'],['#8A4A2C','불고기 소스','Bulgogi sauce'],['#F59A63','치즈 소스','Cheese sauce'],['#F2A7B8','딸기 소스','Strawberry sauce']];
function squeeze(c){const o=new TH.Group(),m=clay(c,{rough:.22,env:1.1});S.lathe('sqz',[[0,-.68],[.4,-.68],[.46,-.6],[.45,.3],[.38,.52],[.2,.6],[0,.6]],m,[0,0,0],{to:o});S.cone(.17,.55,clay('#FFFDF7',{rough:.3}),[0,.86,0],{to:o});S.cyl(.22,.22,.1,clay('#FFFDF7',{rough:.3}),[0,.6,0],{to:o});C.face(o,-.08,.45,.85);o.userData.mid=[0,.1,.4];return o}
T.game('burger3d',{name:'햄버거 가게',en:'Burger shop',max:5,look:{sky:['#D8ECD6','#FFF8E6']},
  build(g){
    C.room(g,{tile:['#FBF8EA','#EDEBD3'],lower:'#8FC3A0',lowerH:1.7,floor:['#E6C096','#DDB587'],z:-4.4});C.windowBox(g.scene,[4.6,5.6,-4.2],{w:2.8,h:2.4,curtain:'#FBD35E'});C.shelf(g.scene,[0,6.4,-3.9],3.4,[C.jar('#EE6A55'),C.jar('#FBD35E'),C.plant(1),C.jar('#9FD07F')]);
    const s=S.group([-4.6,5.5,-3.9],g.scene);const b=bun(false);b.position.y=-.9;s.add(b);const l=LAY.lettuce[3]();l.position.y=-.45;s.add(l);S.cyl(1.2,1.2,.32,clay('#8A5A42'),[0,-.2,0],{to:s});const c=LAY.cheese[3]();c.position.y=.02;s.add(c);const t=bun(true);t.position.y=.08;s.add(t);s.scale.setScalar(.95);g.react(s,()=>{snd.giggle();g.squash(s,.1)});
    counter(g,'#F0DFC4','#7FB391','#9CCBAA');g.view([0,5.9,14.2],[0,2.6,0],0);
  },
  async play(g,lv){
    const kind=C.pickNew('burger',['bear','dog','cat']),a=guest(g,kind,[-3.2,.25,-1.5],1.05),toto=guest(g,'bunny',[3.4,.25,-1.7],.9,{ry:-.2});a.mood('sad');
    await g.tap(a.root,{line:['꼬르륵, 배고파! 햄버거 주세요!','So hungry! A burger, please!']});a.mood('happy');a.clap();await g.wait(.8);g.view([0,6.1,11.6],[0,2.4,.8]);
    /* the pan */
    const pan=S.group([0,TOP,2],g.scene);S.lathe('pan',[[0,0],[1.5,0],[1.8,.45],[1.7,.45],[1.42,.1],[0,.1]],clay('#5F5A68',{rough:.4}),[0,0,0],{to:pan});S.caps(.17,1.3,clay('#C98A62'),[2.55,.42,0],{to:pan,r:[0,0,PI/2]});const pm=clay('#E39A8C',{own:1,rough:.72}),pat=S.lathe('patty',[[0,-.18],[1.04,-.18],[1.17,-.1],[1.21,.02],[1.15,.13],[1.02,.18],[0,.18]],pm,[0,.3,0],{to:pan}),gm=clay('#FFFFFF',{own:1,map:grill(),alpha:.01,rough:.7});gm.depthWrite=false;T.mesh(T.geo('pattop',()=>new TH.CircleGeometry(1.04,34)),gm,[0,.186,0],{to:pat,r:[-PI/2,0,0],cast:false});for(let i=0;i<16;i++){const w=i/16*PI*2;S.ball(1,pm,[Math.cos(w)*1.13,-.02+(i%3-1)*.06,Math.sin(w)*1.13],{to:pat,s:[.15,.12,.15],cast:false})}pan.userData.mid=[0,.4,0];g.pop(pan);await g.wait(.4);
    const raw=new TH.Color('#E39A8C'),done=new TH.Color('#8A5A42');await g.hold(pan,1,{near:300,line:['꾹! 지글지글 굽자!','Press! Sizzle, sizzle!'],on:k=>{pm.color.copy(raw).lerp(done,k);gm.opacity=Math.max(.01,k*1.3-.3);snd.noise(.05,5200,1,.04);pat.position.y=.3+Math.random()*.02;if(Math.random()<.4)g.puff('steam',[rnd(-.8,.8),TOP+.9,2],{n:1,size:.28})}});
    /* 뒤집개로 훌러덩 */{const tn=M.S8&&M.S8.turner?M.S8.turner():new TH.Group();tn.position.set(3,TOP+1,3);g.add(tn);g.pop(tn);await g.tap([pan,tn],{near:340,hint:tn,line:['뒤집개로 훌러덩! 뒤집어 보자!','Flip it over! Tap!']});await g.tw(tn.position,{x:1,y:TOP+.5,z:2.3},.35);snd.fx('swoosh',{v:.5});g.tw(tn.position,{y:TOP+2},.25,'out');g.tw(pat.position,{y:2.1},.38,'out').then(()=>g.tw(pat.position,{y:.3},.34,'in'));await g.tw(pat.rotation,{x:PI*2},.74,'io');pat.rotation.x=0;snd.fx('pan',{v:.6});g.puff('steam',[0,TOP+1,2],{n:4,size:.3});gone(g,[tn]);await g.tell('노릇노릇 잘 익었다!','Golden and ready!')}
    pan.remove(pat);const pt=new TH.Group();pt.add(pat);pat.position.set(0,0,0);pt.position.set(0,TOP+.3,2);g.add(pt);await g.fly(pt,[0,TOP+2.6,2],.4,.4);gone(g,[pan]);
    const pl=C.plate(1.75);pl.position.set(0,TOP,2);g.add(pl);g.pop(pl);const st=S.group([0,TOP+.18,2],g.scene);st.userData.mid=[0,.7,.4];const b0=bun(false);st.add(b0);let h=.34;g.pop(b0);await g.wait(.3);const put=async(o,th)=>{await g.fly(o,[0,TOP+.18+h+th/2,2],.45,.9);st.attach(o);h+=th;snd.plop();g.squash(st,.08)};await put(pt,.36);
    /* choose what goes in: one each time, never the same shelf */
    const eye=g.camPos.clone(),look=g.camLook.clone(),ks=await M.PT.visit(g,{at:[-11.4,0,-1.9],keys:Object.keys(LAY).map(k=>k==='pickle'?'cucumber':k),n:12,min:[1,2,2,3,3][lv-1],max:5,tap:false,back:false,c:'#F9CF7A',rec:['lettuce','tomato','cheese'],recSay:['햄버거에는 상추랑 토마토가 잘 어울려!','Lettuce and tomato go well in a burger!'],pick:['햄버거에 무엇을 넣을까? 골라 봐!','What goes in the burger?']});const its=[...g.basketO.children].filter(o=>o.k);its.forEach(o=>g.scene.attach(o));gone(g,[g.basketO,g.fridgeO.stool]);
    /* 통째로 온 재료는 도마에서 썰기 */
    const cu=its.filter(o=>/tomato|cucumber|onion|mushroom|sausage|pineapple|paprika|greenpepper/.test(o.k));its.filter(o=>!cu.includes(o)).forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3).then(()=>g.scene.remove(o)));const pp=pl.position.clone(),sp=st.position.clone();
    if(cu.length){g.tw(pl.position,{y:-3},.5,'in');g.tw(st.position,{y:-2.8},.5,'in');await g.view(eye.toArray(),look.toArray(),1);pl.visible=st.visible=false;const pcs=await M.CUT.station(g,cu.map(o=>o.k),{y:TOP,x:0,z:2.35,bz:.75,from:cu,show:cu.length>3?.35:.6,line:['칼로 슥삭슥삭! 썰어 보자!','Slice, slice! You do it!']});pl.visible=st.visible=true;gone(g,[...pcs,...pcs.bowls]);g.tw(pl.position,{y:pp.y},.45,'back');await g.tw(st.position,{y:sp.y},.45,'back')}else await g.view(eye.toArray(),look.toArray(),1.1);const used=ks.map(k=>k==='cucumber'?'pickle':k);
    /* 아이가 하나씩 올립니다 */
    for(let i=0;i<used.length;i++){const k=used[i],o=LAY[k][3]();o.position.set(i%2?2.75:-2.75,TOP+.5,2.9);o.rotation.x=.35;g.add(o);g.pop(o,.72,.3);await g.drag(o,st,{near:320,quiet:i>0,line:['차곡차곡, 올려 보자!','Stack them up!']});g.say(LAY[k][0]+'!',LAY[k][1]+'!');g.tw(o.rotation,{x:0},.4);g.tw(o.scale,{x:1,y:1,z:1},.4);await put(o,LAY[k][2]);M.tone([523,587,659,784,880][i],.2,'triangle',.12);a.hop(1,.2);await g.wait(.3)}
    /* 소스 고르기: 2단계부터는 여섯 가지 */
    if(lv>=2){const bs=SAU.map((c,i)=>{const o=squeeze(c[0]);o.position.set(-3.6+i*1.44,TOP+.7,3.95);g.add(o);g.pop(o);o.c=c;return o}),k=await g.tap(bs,{near:150,line:['무슨 소스를 뿌릴까?','Which sauce?']});g.say(k.c[1]+'!',k.c[2]+'!');bs.forEach(o=>o!==k&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(o)));g.fly(k,[2.6,TOP+1.6,2.6],.4,.5);
      const km=clay(k.c[0],{rough:.14,env:1.2}),N=26;let m=0;
      await g.rub([st,k],1.8,{tool:k,toolOff:[0,1.5,.1],radius:1.1,press:()=>{k.rotation.z=PI},line:['쭉쭉, 소스를 뿌리자!','Squeeze the sauce!'],on:(q,v)=>{snd.squish();while(m<v*N){const u=m/N,row=Math.floor(u*5),f=(u*5)%1,x=(row%2?1-2*f:2*f-1)*.98*Math.sqrt(1-Math.pow((row-2)/3.2,2)),z=(row-2)*.4;const d=S.ball(1,km,[x,h+.05,z],{to:st,s:[.2,.095,.13]});d.scale.set(.05,.05,.05);g.tw(d.scale,{x:.24,y:.095,z:.13},.2,'back');m++}}});
      for(const[x,z]of[[1.12,.5],[-.6,1.12],[.35,1.2]]){const d=S.caps(.085,.16,km,[x,h-.04,z],{to:st,cast:false});d.scale.y=.1;g.tw(d.scale,{y:1},.6);g.tw(d.position,{y:h-.16},.6)}h+=.08;away(g,k)}
    const t=bun(true);t.position.set(2.55,TOP+.1,2.9);g.add(t);g.pop(t);t.userData.mid=[0,.5,.4];await g.tap([t,st],{hint:t,near:280,line:['빵 모자를 콕!','Pop on the top!']});await put(t,.3);snd.up();g.puff('star',[0,TOP+h+1,2.4],{n:5,size:.16});await g.tell('햄버거 완성!','Burger is ready!',1.2);
    st.userData.mid=[0,h/2,.6];await g.drag(st,a.head,{line:[`${NAME[kind][0]}에게 주자!`,'Give it to your friend!']});a.look=null;await g.fly(st,a.head.getWorldPosition(new V3()).add(new V3(.7,-1.5,1.7)),.45,.4);await g.tw(st.scale,{x:.62,y:.62,z:.62},.3);await bite(g,a,st);S.ball(1,clay('#E5504A',{rough:.3}),[.5,-.34,.82],{to:a.head,s:[.12,.07,.05],cast:false});a.mood('happy');toto.clap();g.joy(new V3(-2.6,4.5,0));await g.tell('냠냠! 정말 맛있어!','Yum! So tasty!',2.4);
  }
});

/* ============================== 정리와 설거지 ============================== */
T.game('tidy3d',{name:'정리하고 반짝',en:'Clean up',max:5,look:{sky:['#DCEBF6','#FFF8EC']},
  build(g){C.room(g,{wall:'#F9EBD8',lower:'#A9CDE6',lowerH:1.6,floor:['#EBCDA8','#E3C29B'],z:-4.2});C.windowBox(g.scene,[-4.6,5.5,-4],{w:2.7,h:2.4,curtain:'#A9D3BC'});C.shelf(g.scene,[4.6,5.4,-3.7],3.6,[C.jar('#F7B3C2'),C.plant(1),C.jar('#FBE3A0')]);g.view([0,6,14],[0,2,0],0)},
  async play(g,lv){
    const toys=async()=>{
      const toto=guest(g,'bunny',[-4.1,0,-.6],1,{ry:.3});S.cyl(3.4,3.4,.06,clay('#CDE3D2',{rough:1}),[0,.03,1.6],{to:g.scene,cast:false});const box=S.group([2.9,0,-.9],g.scene),bm=clay('#F0A35E');S.box(2.7,.2,1.8,bm,[0,.1,0],{to:box});for(const z of[-.82,.82])S.box(2.7,1.5,.18,bm,[0,.8,z],{to:box,round:.08});for(const x of[-1.27,1.27])S.box(.18,1.5,1.8,bm,[x,.8,0],{to:box,round:.08});C.face(box,.85,.95,2);box.userData.mid=[0,1.3,.4];const lid=S.group([0,1.6,-.85],box);S.box(2.8,.2,1.9,clay('#E58F4C'),[0,0,.85],{to:lid,round:.1});lid.rotation.x=-1.35;
      const ks=shuf(['ball','car','train','plane','boat','bus']).slice(0,5),os=ks.map((k,i)=>{const o=thing(k,1.35);o.position.set([-2.6,-.5,1.6,-1.6,.6][i],.75,[2.6,3.2,2.7,.8,.7][i]);o.rotation.y=rnd(-.7,.7);g.add(o);g.pop(o);return o});toto.mood('wow');await g.tell('앗, 장난감이 흩어졌네!','Oh, toys everywhere!',1.6);toto.mood('idle');
      const inbox=async(o,i)=>{await g.fly(o,[2.2+(i%3)*.65,1.05+Math.floor(i/3)*.35,-.95+(i%2)*.3],.5,1.6);g.tw(o.scale,{x:.72,y:.72,z:.72},.15);snd.plop();g.squash(box,.07);box.attach(o)};const left=os.slice();let c=0;
      let r=await g.drag(left,box,{line:['상자에 쏙 넣자!','Into the box!']});left.splice(left.indexOf(r.item),1);await inbox(r.item,c++);toto.hop(1,.3);await g.tell('쏙! 잘했어!','In it goes!',.9);
      toto.walk([-2.9,0,.6],6);await g.wait(.7);await inbox(left.shift(),c++);g.say('토토도 같이!','Me too!');await inbox(left.shift(),c++);
      r=await g.drag(left,box,{line:['하나 더 쏙!','One more!']});left.splice(left.indexOf(r.item),1);await inbox(r.item,c++);await inbox(left.shift(),c++);
      await g.tap([lid,box],{hint:lid,near:300,line:['뚜껑을 콕 닫자!','Close the lid!']});await g.tw(lid.rotation,{x:0},.35,'in');snd.thud();g.squash(box,.1);
      if(lv>=3){const sp=[];for(let i=0;i<9;i++)sp.push(S.ball(1,clay('#A8805F',{rough:1,rim:0}),[rnd(-2,2),.07,1.2+rnd(0,2)],{to:g.scene,s:[rnd(.25,.5),.03,rnd(.2,.4)],cast:false}));const mop=new TH.Group();S.caps(.09,2.6,clay('#D9A06B'),[0,1.7,0],{to:mop});for(let i=0;i<9;i++)S.caps(.12,.4,clay(i%2?'#FFFDF7':'#9CCBEA'),[(i-4)*.13,.25,0],{to:mop,r:[0,0,(i-4)*.1]});mop.position.set(-3.4,0,2.6);g.add(mop);g.pop(mop);const area=S.cyl(2.7,2.7,.02,clay('#CDE3D2',{rough:1}),[0,.05,2],{to:g.scene,cast:false});await g.rub(area,4,{tool:mop,toolOff:[0,.05,.1],radius:2.2,line:['쓱싹쓱싹, 바닥을 닦자!','Wipe, wipe the floor!'],on:(q,k)=>{snd.squish();sp.sort((x,y)=>y.position.distanceTo(q)-x.position.distanceTo(q));while(sp.length>Math.floor((1-k)*9)){const s=sp.pop();g.tw(s.scale,{x:.01,z:.01},.25).then(()=>g.scene.remove(s));g.puff('spark',s,{n:2,size:.12})}}});}
      toto.walk([0,0,1.4],7);await g.wait(.8);toto.mood('happy');g.joy(new V3(0,3.4,1.4));toto.spin(.9);await g.tell('방이 반짝반짝! 고마워!','All tidy! Thank you!',2.3);};
    const dishes=async n=>{
      counter(g,'#E8EEF2','#86AECB','#A4C6DD');const toto=guest(g,'bunny',[-3.4,.25,-1.5],1);const sink=S.group([0,TOP,1.8],g.scene);S.lathe('sink',[[0,.02],[2,.02],[2.35,.42],[2.5,.42],[2.45,.52],[2.2,.5],[1.9,.12],[0,.12]],steel(),[0,0,0],{to:sink,s:[1,1,.72]});
      const fc=S.group([0,TOP,-.1],g.scene);S.cyl(.17,.2,1.9,steel(),[0,1.2,0],{to:fc,s:[1,1.3,1]});S.tube([[0,2.3,0],[0,3,.15],[0,3.05,.9],[0,2.6,1.2]],.15,steel(),{to:fc});for(const s of[-1,1])S.ball(.24,clay(s<0?'#EE7C77':'#6FB7E3'),[.42*s,1.05,0],{to:fc});fc.userData.mid=[0,2.8,.8];
      const rack=S.group([4,TOP,1.6],g.scene);S.box(1.7,.14,1.7,clay('#FBD35E'),[0,.1,0],{to:rack,round:.06});for(let i=0;i<5;i++)for(const z of[-.6,.6])S.caps(.05,.7,clay('#FBD35E'),[-.7+i*.35,.5,z],{to:rack});rack.userData.mid=[0,.7,0];
      g.view([0,6.6,11.4],[.3,2.2,.8]);await g.wait(.5);const FD=[['#A8764F'],['#E5605A'],['#F2B544']],KIND=shuf(['#FFFDF9','#BFE0F2','#F9C6D0']);
      for(let j=0;j<n;j++){const d=S.group([0,TOP+.75,2],g.scene);const pl=C.plate(1.3,KIND[j]);d.add(pl);d.rotation.x=.5;const sp=[];for(let i=0;i<8;i++){const w=i*2.4,r=.25+i*.1;sp.push(S.ball(1,clay(FD[(i+j)%3][0],{rough:.7}),[Math.cos(w)*r,.14+.02*(r>.9),Math.sin(w)*r],{to:d,s:[rnd(.18,.3),.05,rnd(.16,.26)],cast:false}))}d.userData.mid=[0,.1,0];g.pop(d);const fo=[];
        const sg=new TH.Group();S.box(1,.5,.7,clay('#FBD35E',{rough:1}),[0,0,0],{to:sg,round:.16});S.box(1.02,.16,.72,clay('#8DC77F',{rough:1}),[0,-.24,0],{to:sg,round:.07});sg.position.set(-3,TOP+.4,3);g.add(sg);g.pop(sg);
        await g.rub(d,3,{tool:sg,toolOff:[0,.28,.25],radius:1.1,line:j?['이 접시도 쓱쓱!','This one too!']:['쓱쓱, 접시를 닦자!','Scrub the plate!'],on:(q,k)=>{snd.squish();while(sp.length>Math.floor((1-k)*8)){const s=sp.pop();g.tw(s.scale,{x:.01,y:.01,z:.01},.2).then(()=>d.remove(s))}if(fo.length<k*14){const l=d.worldToLocal(q.clone());fo.push(S.ball(rnd(.14,.26),clay('#FFFFFF',{rough:.9}),[clamp(l.x+rnd(-.6,.6),-1,1),.2,clamp(l.z+rnd(-.6,.6),-1,1)],{to:d}))}}});gone(g,[sg]);
        {await g.hold([fc,d],1,{hint:fc,near:260,line:['꾹! 물로 헹구자!','Press! Rinse it!'],on:k=>{snd.water();g.puff('drop',[0,TOP+2,1],{n:2,spread:.08,v:[0,-2.4,.7],vs:.3,grav:7,life:.5,size:.13});while(fo.length>Math.floor((1-k)*14)&&fo.length){d.remove(fo.pop())}}})}
        g.puff('spark',d,{n:7,size:.15,spread:1});snd.sparkle();toto.mood('happy');await g.tell('반짝반짝!','Sparkling!',.8);await g.drag(d,rack,{line:['접시를 꽂아 두자!','Put it in the rack!']});await g.fly(d,[3.55+j*.42,TOP+.95,1.6],.4,.5);g.tw(d.scale,{x:.58,y:.58,z:.58},.2);await g.tw(d.rotation,{x:0,z:PI/2-.12},.25);snd.plop()}
      toto.clap();g.joy(new V3(0,4.4,1.5));await g.tell('깨끗해졌다! 최고야!','All clean! Great job!',2.4)};
    if(lv===1||lv===3)await toys();else if(lv===2)await dishes(1);else if(lv===4)await dishes(2);else await(Math.random()<.5?toys():dishes(2));
  }
});

/* ============================== 아침과 밤 ============================== */
T.game('day3d',{name:'굿모닝 굿나잇',en:'Good morning, good night',max:4,look:{sky:['#CFE6F6','#FFF4DC']},
  build(g){
    C.room(g,{stripe:['#FDF1DC','#F8E5C8'],lower:'#B7CDEB',lowerH:1.6,floor:['#EBCDA8','#E3C29B'],z:-4.2});g.win=S.group([3.9,5.3,-4],g.scene);S.box(3.4,3,.2,clay('#FFFBF3'),[0,0,0],{to:g.win,round:.12});g.sky=clay('#A6DAF2',{own:1,rim:0,glow:'#A6DAF2',glowI:.25});S.box(3,2.6,.1,g.sky,[0,0,.1],{to:g.win,cast:false,round:.06});g.sunO=C.THING.sun();g.sunO.scale.setScalar(.8);g.sunO.position.set(0,.1,.35);g.win.add(g.sunO);g.moonO=C.THING.moon();g.moonO.scale.setScalar(.85);g.moonO.position.set(0,.1,.35);g.win.add(g.moonO);g.win.userData.mid=[0,0,.3];
    g.cur=[-1,1].map(s=>{const c=S.group([0,0,.55],g.win);for(let i=0;i<4;i++)S.caps(.24,2.7,clay('#F59BAE'),[s*(.24+i*.42),0,0],{to:c});return c});S.caps(.08,4,clay('#C98A62'),[0,1.75,.55],{to:g.win,r:[0,0,PI/2]});
    const b=g.bed=S.group([-1.6,0,-.6],g.scene),w=clay('#D9A878');S.box(3.6,.5,4.6,w,[0,.7,0],{to:b,round:.15});S.box(3.8,2.8,.35,w,[0,1.5,-2.3],{to:b,round:.35});S.box(3.8,1.1,.3,w,[0,.8,2.25],{to:b,round:.2});S.box(3.4,.55,4.3,clay('#FFFDF7'),[0,1.15,0],{to:b,round:.22});S.box(2.3,.5,1.1,clay('#FFFFFF'),[0,1.6,-1.45],{to:b,round:.24});C.face(b,2.1,-2.08,1.6);
    g.blk=S.group([0,1.5,.55],b);S.box(3.6,.42,3.1,clay('#9CCBEA'),[0,0,0],{to:g.blk,round:.2});S.box(3.64,.46,.6,clay('#FFFDF7'),[0,.02,-1.3],{to:g.blk,round:.2});for(let i=0;i<6;i++)S.cookie('badge',s=>SHAPE.star(s),.1,clay('#FBE08C'),[-1.1+(i%3)*1.1,.19,-.4+Math.floor(i/3)*1.1],{to:g.blk,s:.24,r:[-PI/2,0,0],cast:false});g.blk.userData.mid=[0,.2,.4];
    S.cyl(.8,.8,.16,clay('#D9A878'),[1.5,1.7,-2.3],{to:g.scene});S.cyl(.16,.34,1.6,clay('#C08E60'),[1.5,.8,-2.3],{to:g.scene});const l=g.lamp=S.group([1.5,1.8,-2.3],g.scene);S.cyl(.1,.26,.8,clay('#F6CB5C'),[0,.4,0],{to:l});g.lm=clay('#FFF0C9',{own:1,glow:'#FFC95E',glowI:.1});S.lathe('shade',[[.42,1.5],[.86,.7],[.8,.7],[.38,1.46]],g.lm,[0,0,0],{to:l});S.cyl(.42,.42,.05,g.lm,[0,1.48,0],{to:l});l.userData.mid=[0,1,0];
    g.view([.4,6.2,14.4],[.4,2.5,-.6],0);
    g.night=v=>{g.sky.color.set(v?'#3F5284':'#A6DAF2');g.sky.emissive.set(v?'#3F5284':'#A6DAF2');g.sunO.visible=!v;g.moonO.visible=!!v;g.scene.traverse(o=>{if(o.isLight){if(o.userData.i0==null)o.userData.i0=o.intensity;g.tw(o,{intensity:o.userData.i0*(v?.22:1)},.9)}});if(g.scene.environmentIntensity!=null)g.tw(g.scene,{environmentIntensity:v?.42:1},.9);};
    g.curtains=(open,d=.8)=>Promise.all(g.cur.map((c,i)=>{const s=i?1:-1;return Promise.all([g.tw(c.position,{x:open?s*1.35:0},d),g.tw(c.scale,{x:open?.32:1},d)])}));
  },
  async play(g,lv){
    const kind=C.pickNew('day',['bear','cat','dog','bunny']),nm=NAME[kind][0];
    const lie=a=>{a.root.position.set(-1.6,1.6,-.2);a.root.rotation.x=-1.3;a.root.userData.gy=1.6;g.blk.scale.y=1.7;g.blk.position.y=1.72};
    const morning=async()=>{
      const a=guest(g,kind,[0,0,0],.8);lie(a);a.mood('sleep');g.curtains(false,.01);const zz=g.every(()=>{if(Math.random()<.02)g.puff('steam',a.head,{n:1,size:.2,v:[.3,.7,0]})});
      await g.tap(g.win,{near:260,line:['아침이야! 커튼을 열자!','Good morning! Open the curtains!']});if(M.REAL)M.REAL.play('rooster',{v:.4,at:.2});await g.curtains(true);snd.up();g.puff('spark',g.win,{n:8,size:.16,spread:1.2});[523,659,784].forEach((n,i)=>M.tone(n,.25,'triangle',.12,i*.16));await g.tell('햇님, 안녕!','Hello, sun!',1.1);
      await g.tap(a.root,{near:260,line:[`${nm}, 일어나!`,'Wake up!']});zz();a.mood('wow');g.tw(g.blk.position,{z:1.35,y:1.5},.4);g.tw(g.blk.scale,{z:.4,y:1},.4);await g.tw(a.root.rotation,{x:0},.45,'back');a.mood('happy');await g.fly(a.root,[1.6,0,2.2],.7,1.6);a.root.userData.gy=0;a.hop(1,.3);await g.tell('잘 잤다! 안녕!','I slept well! Hello!',1.2);g.view([1.4,4.4,8.2],[1.5,2.3,1.4]);a.mood('ah');
      const br=new TH.Group();S.caps(.09,1.3,clay('#6FB7E3'),[.6,-.1,0],{to:br,r:[0,0,PI/2-.15]});S.box(.5,.2,.2,clay('#FFFDF7'),[-.18,.04,0],{to:br,round:.06});S.ball(1,clay('#9FE0CF'),[-.18,.17,0],{to:br,s:[.2,.07,.08]});br.position.set(3.7,1.6,2.8);g.add(br);g.pop(br);const mo=a.mouth,fo=[];const mg=S.group([0,-.35,.95],a.head);
      await g.rub(mg,2.4,{tool:br,toolOff:[.18,-.05,.12],radius:.35,line:['치카치카, 이를 닦자!','Brush, brush your teeth!'],on:(q,k)=>{snd.noise(.05,3200,1,.06);if(fo.length<k*9)fo.push(S.ball(rnd(.06,.13),clay('#FFFFFF',{rough:.9}),[rnd(-.24,.24),rnd(-.16,.08),rnd(.02,.1)],{to:mg}))}});void mo;gone(g,[br]);snd.water();g.puff('drop',mg,{n:10,size:.12,v:[0,1,.8],grav:6});fo.forEach(f=>mg.remove(f));a.mood('happy');g.puff('spark',mg,{n:5,size:.13});await g.tell('이가 반짝반짝!','Shiny teeth!',1.1);
      if(lv>=3){const tw=new TH.Group();S.box(1.2,.9,.16,clay('#F9C6D0',{rough:1}),[0,0,0],{to:tw,round:.08});S.box(1.22,.12,.18,clay('#FFFDF7',{rough:1}),[0,-.28,0],{to:tw,round:.05});tw.position.set(3.7,1.8,2.8);g.add(tw);const wd=[];for(let i=0;i<8;i++)wd.push(S.ball(rnd(.06,.11),clay('#9AD4F2',{rough:.1,env:1.4}),[Math.sin(i*.8-2.8)*.62,Math.cos(i*1.7)*.45+.05,.86],{to:a.head,cast:false}));g.pop(tw);a.mood('yum');await g.rub(a.head,2.2,{tool:tw,toolOff:[0,0,.35],radius:.7,line:['세수했다! 톡톡 닦자!','Pat your face dry!'],on:(q,k)=>{snd.wind();while(wd.length>(1-k)*8)a.head.remove(wd.pop())}});gone(g,[tw]);a.mood('happy')}
      g.view([1,5.4,11.5],[1,2.1,.6]);const HT=shuf([['hat','모자','Hat'],['bag','가방','Bag'],['umbrella','우산','Umbrella']]).map(([k,ko,en],i)=>{const o=new TH.Group();if(k==='bag'){const m=clay('#EE7C77');S.box(1,1.1,.55,m,[0,0,0],{to:o,round:.25});S.box(.7,.45,.2,clay('#F9A79F'),[0,-.2,.3],{to:o,round:.1});S.ring(.2,.05,m,[0,.62,0],{to:o});C.face(o,.2,.27,.8)}else o.add(thing(k,1.2));o.position.set([-1.6,1.4,4.2][i],.7,[4.2,4.7,3.9][i]);g.add(o);g.pop(o);o.k=k;o.ko=ko;o.en=en;return o});
      const r=(await g.drag(HT,a.root,{line:['나갈 준비! 무엇을 가져갈까?','Time to go! What will you take?']})).item;g.say(r.ko+'!',r.en+'!');if(r.k==='hat'){await g.fly(r,a.head.localToWorld(new V3(0,1.05,0)),.4,.5);a.head.attach(r)}else if(r.k==='bag'){await g.fly(r,a.bodyG.localToWorld(new V3(0,1.1,-.75)),.4,.6);a.bodyG.attach(r)}else{await g.fly(r,a.armR.localToWorld(new V3(.35,-.1,.35)),.4,.5);a.bodyG.attach(r)}gone(g,HT.filter(o=>o!==r));snd.sparkle();a.wave(4);g.joy(new V3(1.6,3.6,2));await g.tell('다녀오겠습니다!','See you later!',2.1);
      await a.walk([9,0,2.6],4.6,1.2);a.root.visible=false};
    const night=async()=>{
      g.view([.4,6.2,14.4],[.4,2.5,-.6]);const a=guest(g,kind,[1.7,0,2.2],.8);g.curtains(true,.01);g.night(true);g.tw(g.lm,{emissiveIntensity:.95},.8);g.blk.position.z=1.35;g.blk.scale.z=.4;await g.tell('달님이 떴네! 잘 시간이야!','The moon is up! Bedtime!',1.7);a.mood('yum');
      await g.drag(a.root,g.bed.position.clone().add(new V3(0,1.7,-.4)),{near:300,line:['침대로 폴짝!','Hop into bed!']});await g.fly(a.root,[-1.6,1.6,-.2],.6,1.3);snd.squish();g.squash(g.bed,.04);a.root.userData.gy=1.6;await g.tw(a.root.rotation,{x:-1.3},.4);
      const ted=C.animal(g,kind==='bear'?'bunny':'bear',{at:[3.2,0,2.8],s:.42,quiet:true}),tb=thing('ball',.9),tc=thing('star',.9);tb.position.set(1.4,.6,4);tc.position.set(4.6,.7,3);g.add(tb);g.add(tc);const fs=[ted.root,tb,tc];ted.root.userData.mid=[0,1.6,0];const s0=[.42,1,1];fs.forEach((o,i)=>g.pop(o,s0[i]));
      if(lv>=2){const it=(await g.drag(fs,a.root,{near:300,line:['누구랑 같이 잘까?','Who will sleep with you?']})).item;await g.fly(it,[-.55,it===ted.root?1.75:2.2,it===ted.root?-1.1:-1.5],.5,.8);if(it===ted.root){ted.root.userData.gy=1.75;it.rotation.x=-1.3;ted.mood('sleep')}gone(g,fs.filter(o=>o!==it));a.mood('happy')}else gone(g,fs);
      await g.tap(g.blk,{near:300,line:['이불을 덮어 주자!','Pull up the blanket!']});snd.whoosh();g.tw(g.blk.scale,{z:1,y:1.7},.5,'back');await g.tw(g.blk.position,{z:.55,y:1.72},.5);a.mood('sleep');await g.tell('포근포근!','So cozy!',1);
      if(lv>=3){await g.rub(a.root,2,{radius:1.4,hint:a.root,line:['토닥토닥, 자장자장!','Pat, pat. Lullaby!'],on:(q,k,m)=>{if(m>.05||Math.random()<.04)g.puff('heart',a.head,{n:1,size:.14,v:[0,.8,.3]});if(Math.random()<.06)M.tone([392,330,349,294][k*4|0]||262,.5,'sine',.08)}})}
      await g.tap(g.lamp,{near:280,line:['불을 콕 끄자!','Turn off the light!']});snd.plop();g.tw(g.lm,{emissiveIntensity:.02},.5);const st=[];for(let i=0;i<9;i++){const s=S.cookie('star',q=>SHAPE.star(q),.25,clay('#FBE08C',{glow:'#FFD95E',glowI:.6}),[-6+i*1.5,6.2+Math.sin(i*2)*.9,-2.4],{to:g.scene,cast:false});s.visible=false;g.wait(i*.13).then(()=>{g.pop(s,.2);M.tone(660+i*60,.2,'sine',.05)});st.push(s)}
      await g.tell('잘 자! 좋은 꿈 꿔!','Good night! Sweet dreams!',3.2);[392,330,262].forEach((n,i)=>M.tone(n,.6,'sine',.08,i*.45));await g.wait(1.4)};
    if(lv===1||lv===3)await morning();else await night();
  }
});

/* ============================== 동물 병원 ============================== */
T.game('doctor3d',{name:'동물 병원',en:'Animal doctor',max:5,look:{sky:['#D8EEF0','#FFF8F0']},
  build(g){
    C.room(g,{wall:'#F3F3E7',lower:'#A9DAD0',lowerH:1.7,floorTile:['#FBF8EF','#E8E6DA'],z:-4.2});C.windowBox(g.scene,[4.6,5.5,-4],{w:2.7,h:2.4,curtain:'#A9CDE6'});C.shelf(g.scene,[-4.7,5.4,-3.7],3.6,[C.jar('#F7B3C2'),C.jar('#9FD3EF'),C.jar('#FBE3A0'),C.plant(1)]);
    const h=S.group([0,6.5,-3.9],g.scene);S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F48FA6'),[0,0,0],{to:h,s:1});S.box(.24,.8,.1,clay('#FFFDF7'),[0,.05,.28],{to:h,round:.04});S.box(.8,.24,.1,clay('#FFFDF7'),[0,.05,.28],{to:h,round:.04});
    const b=S.group([0,0,-.2],g.scene);S.box(4.4,.5,2.6,clay('#FFFDF9'),[0,1.05,0],{to:b,round:.2});S.box(4.5,.25,2.7,clay('#8FD0C4'),[0,1.35,0],{to:b,round:.12});for(const x of[-1.8,1.8])S.cyl(.16,.2,.9,steel(),[x,.45,0],{to:b});S.box(1.2,.3,2.1,clay('#FFFFFF'),[-1.5,1.55,0],{to:b,round:.14});g.view([0,5.6,14],[0,2.7,0],0);
  },
  async play(g,lv){
    const kind=C.pickNew('doc',['bear','cat','dog']),a=guest(g,kind,[.2,1.48,.1],1),toto=guest(g,'bunny',[-4.6,0,.6],.95,{ry:.4}),nm=NAME[kind][0];a.mood('sad');toto.look=a.head;
    const cap=S.group([0,.86,.2],toto.head);S.box(1.1,.42,.5,clay('#FFFDF9'),[0,.02,0],{to:cap,round:.16});S.box(.09,.26,.05,clay('#F07F8E'),[0,.02,.27],{to:cap,round:.02});S.box(.26,.09,.05,clay('#F07F8E'),[0,.02,.27],{to:cap,round:.02});
    const sore=[];const boo=S.group([.66,.62,.78],a.head);S.ball(1,clay('#F2848E',{alpha:.85,rim:0}),[0,0,0],{to:boo,s:[.3,.26,.1],cast:false,r:[-.6,.6,0]});S.ball(1,clay('#E5605A',{rim:0}),[.02,.03,.07],{to:boo,s:[.13,.11,.05],cast:false,r:[-.6,.6,0]});sore.push(boo);
    await g.tap(a.root,{near:260,line:[`${josa(kind,'이','가')} 아파요! 도와줄까?`,'Ouch! Can you help?']});toto.hop();await g.tell('걱정 마! 내가 도와줄게!',"Don't worry! I'll help!",1.5);g.view([.2,5.2,10.6],[.2,3,.2]);
    /* the stethoscope */
    const st=new TH.Group();S.cyl(.34,.34,.16,steel(),[0,0,0],{to:st,r:[PI/2,0,0]});S.cyl(.24,.24,.18,clay('#F9C6D0'),[0,0,.02],{to:st,r:[PI/2,0,0]});S.tube([[0,.3,0],[.1,.9,.1],[.7,1.1,.1],[1.2,.6,0]],.06,clay('#6FB7E3'),{to:st});st.position.set(3.4,1.7,2.4);g.add(st);g.pop(st);const chest=S.group([0,1.2,.75],a.bodyG);let bt=0;
    await g.drag(st,chest,{near:280,line:['콩닥콩닥, 소리를 들어 보자!','Listen to the heart!']});await g.fly(st,chest.getWorldPosition(new V3()).add(new V3(0,0,.12)),.3,.2);for(let i=0;i<4;i++){snd.fx('heartbeat',{v:.95,gap:300});g.puff('heart',st,{n:1,size:.22,v:[0,1.4,.5]});g.squash(st,.12);await g.wait(.55)}void bt;gone(g,[st]);await g.tell('콩닥콩닥! 튼튼하네!','Thump, thump! Strong!',1.2);
    /* temperature (3단계부터) */
    if(lv>=3){const th=S.group([3,2.2,2.4],g.scene);S.caps(.17,1.4,clay('#FFFDF9',{rough:.2}),[0,0,0],{to:th});S.ball(.27,clay('#EE7C77',{rough:.2}),[0,-.85,0],{to:th});const red=S.cyl(.08,.08,1,clay('#EE7C77'),[0,-.2,.14],{to:th,cast:false});red.scale.y=.2;C.face(th,.5,.17,.45);g.pop(th);await g.hold([th,a.root],1,{hint:th,near:280,line:['꾹! 열이 있나 재 보자!','Press! Any fever?'],press:()=>g.fly(th,a.head.localToWorld(new V3(-.95,.1,.9)),.3,.2),on:k=>{red.scale.y=.2+k*.7;red.position.y=-.6+k*.4;if(Math.random()<.1)M.tone(500+k*300,.08,'sine',.05)}});snd.sparkle();gone(g,[th]);await g.tell('열은 없어! 다행이다!','No fever! Good!',1.2)}
    /* cream */
    const cr=new TH.Group();S.caps(.09,.9,clay('#FFFDF7'),[.35,.35,.1],{to:cr,r:[0,0,-.8]});S.ball(.22,clay('#FFFFFF',{rough:1}),[0,0,0],{to:cr});cr.position.set(3.3,1.8,2.5);g.add(cr);g.pop(cr);const dab=[];
    await g.rub(boo,1.6,{tool:cr,toolOff:[.05,0,.2],radius:.35,line:['살살, 약을 발라 주자!','Gently, put on the cream!'],on:(q,k)=>{snd.squish();boo.children.forEach(c=>{c.scale.multiplyScalar(.985)});if(dab.length<k*6)dab.push(S.ball(1,clay('#FFFDF7',{alpha:.9}),[rnd(-.2,.2),rnd(-.15,.15),.1],{to:boo,s:[.13,.1,.05],cast:false}))}});gone(g,[cr]);a.mood('idle');
    /* plaster */
    const pls=[['#F7C08A','star','#FBE08C'],['#F9B3C2','heart','#F07F8E'],['#A9D3F2','flower','#FFFDF7']].map(([c,k,c2],i)=>{const o=S.group([-2.6+i*2.7,1.2,4],g.scene);S.box(1.5,.62,.12,clay(c,{rough:.8}),[0,0,0],{to:o,round:.05});S.box(.6,.58,.14,clay('#FFF8EA',{rough:.9}),[0,0,.01],{to:o,round:.04});S.cookie(k==='star'?'star':k==='heart'?'heart':'flw',s=>SHAPE[k](s),k==='flower'?.2:.25,clay(c2),[0,0,.1],{to:o,s:.2});g.pop(o);return o});
    const p=(await g.drag(pls,boo,{near:230,line:['반창고를 콕 붙이자!','Put on a plaster!']})).item;await g.fly(p,boo.getWorldPosition(new V3()).add(new V3(.06,.05,.12)),.35,.3);p.rotation.set(-.45,.55,.25);g.tw(p.scale,{x:.62,y:.62,z:.62},.2);a.head.attach(p);boo.visible=false;gone(g,pls.filter(o=>o!==p));snd.plop();a.mood('happy');toto.clap();await g.tell('이제 안 아파!','All better!',1.2);
    /* a paw bandage for the other sore place (4단계부터) */
    if(lv>=4){const arm=a.armL,m=clay('#FFFDF7',{rough:.95}),ro=new TH.Group();S.cyl(.36,.36,.5,m,[0,0,0],{to:ro,r:[0,0,PI/2]});S.cyl(.14,.14,.52,clay('#EBDCC8'),[0,0,0],{to:ro,r:[0,0,PI/2]});ro.position.set(-3,1.9,2.7);g.add(ro);g.pop(ro);const at=S.group([-.14,-.4,.05],arm),rings=[];await g.rub(at,2,{tool:ro,toolOff:[0,0,.5],radius:.5,line:['돌돌돌, 붕대를 감자!','Wrap, wrap the bandage!'],on:(q,k)=>{snd.squish();while(rings.length<k*5)rings.push(S.ring(.2,.075,m,[-.02+rings.length*.012,.14-rings.length*.09,0],{to:at,r:[PI/2,0,0]}))}});gone(g,[ro])}
    /* a sweet vitamin */
    const v=[['#F7B3C2','strawberry'],['#FBD35E','banana'],['#C9B2EA','grapes']].map(([c],i)=>{const o=S.group([-2.5+i*2.7,1.3,4],g.scene);S.caps(.04,.7,clay('#FFFDF7'),[0,-.6,0],{to:o});S.cyl(.46,.46,.2,clay(c,{rough:.15,env:1.2}),[0,0,0],{to:o,r:[PI/2,0,0]});C.face(o,.02,.12,.9);g.pop(o);return o});
    const l=(await g.drag(v,a.head,{line:['잘 참았어! 사탕 비타민!','So brave! A vitamin pop!']})).item;gone(g,v.filter(o=>o!==l));await g.fly(l,a.head.getWorldPosition(new V3()).add(new V3(.12,-.42,1.25)),.4,.4);await bite(g,a,l);
    await g.fly(a.root,[.4,0,2.6],.6,1.4);a.root.userData.gy=0;g.view([-.4,5.2,13],[-.4,2.5,.4]);a.mood('happy');a.spin(.9);g.joy(new V3(.4,3.8,2.6));toto.clap();await g.tell('다 나았다! 고마워요, 의사 선생님!','All better! Thank you, doctor!',3);
  }
});
M.S6={thing,bun,LAY};
})();
