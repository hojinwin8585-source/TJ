/* 말랑 놀이터 3D 공용 — 나들이(ML.OUT): 예쁘게 입고 나서 가는 여섯 곳. 공주 옷방(princess3d)과 드레스 공방(dress3d)이 함께 씁니다.
   무도회 · 생일 파티 · 눈나라 · 바닷가 · 꽃밭 소풍 · 별밤. 최근에 간 네 곳은 다시 나오지 않아서, 같은 이야기가 이어서 되풀이되지 않습니다.
   어디로 갈지는 mallang_3d_out 에 적어 둡니다. 시험할 때는 ML.__t3Out='snow' 처럼 정할 수 있습니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,B=M&&M.BG;if(!T||!C||!B)return;
const {S,SHAPE,clay,TH,V3,snd,clamp}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),KEY='mallang_3d_out';
const PL={
  ball:{hi:['무도회에 가자! 뭐 입을까?',"Let's go to the ball!"],bye:['정말 멋진 무도회였어!','What a lovely ball!']},
  party:{hi:['생일 파티에 가자! 뭐 입을까?',"Let's go to a birthday party!"],bye:['정말 신나는 생일이었어!','What a happy birthday!']},
  snow:{hi:['눈나라에 가자! 뭐 입을까?',"Let's go to the snow land!"],bye:['눈나라 친구가 생겼어!','We made a snow friend!']},
  sea:{hi:['바닷가에 가자! 뭐 입을까?',"Let's go to the beach!"],bye:['바다 보물을 찾았어!','We found sea treasures!']},
  picnic:{hi:['꽃밭으로 소풍 가자! 뭐 입을까?',"Let's go on a picnic!"],bye:['꽃이 활짝, 정말 좋은 소풍이야!','What a lovely picnic!']},
  star:{hi:['별 보러 가자! 뭐 입을까?',"Let's go and see the stars!"],bye:['반짝반짝, 별님 안녕!','Twinkle, twinkle! Good night, stars!']}
};
function pick(){const all=Object.keys(PL);if(M.__t3Out&&PL[M.__t3Out])return M.__t3Out;let r=[];try{r=M.store.get(KEY,[])}catch(e){}if(!Array.isArray(r))r=[];r=r.filter(k=>PL[k]).slice(0,4);const l=all.filter(k=>!r.includes(k)),k=l[Math.random()*l.length|0];try{M.store.set(KEY,[k,...r].slice(0,4))}catch(e){}return k}
const gold=()=>clay('#F6CB5C',{rough:.22,metal:.25,env:1.2}),white=()=>clay('#FFFDF9');
const shadow=o=>o;

/* 그 곳의 배경과 물건을 놓고, 할 일을 돌려줍니다 */
const PLACE={
  party(g,w){
    B.back(g,'castle',{z:-14,k:.8});C.ground(g,'#D2DF7C');C.garland(g.scene,{y:7.4,n:19,dip:1.6});
    ['#F58CB4','#F7C948','#7CC3F5','#B48AE8','#8FD3A8','#F9A65A'].forEach((c,i)=>{const s=i%2?1:-1,b=S.group([s*(5.2+(i>>1)*.95),4.4+(i%3)*.8,-1.6-(i>>1)*.5],g.scene);S.ball(1,clay(c,{rough:.15,env:1}),[0,0,0],{to:b,s:[.56,.66,.56]});S.cyl(.014,.014,3.6,white(),[0,-2.4,0],{to:b,cast:false});const y=b.position.y;g.upd.add((dt,t)=>{b.position.y=y+Math.sin(t+i)*.16});g.react(b,()=>{snd.plop();g.squash(b)})});
    const tb=S.group([1.5,0,.4],g.scene);S.cyl(1.9,1.9,.18,clay('#FFF7F0'),[0,1.25,0],{to:tb});S.lathe('outcloth',[[1.95,1.3],[2.02,1.1],[2.12,.75],[2.04,.72],[1.9,1.1]],clay('#F9B9CC',{side:TH.DoubleSide}),[0,0,0],{to:tb});S.cyl(.24,.4,1.2,clay('#E9BFA0'),[0,.6,0],{to:tb});
    const ck=S.group([0,1.34,0],tb);S.cyl(1.05,1.08,.72,clay('#FFF3E2',{rough:.5}),[0,.36,0],{to:ck});S.cyl(.68,.7,.6,clay('#FBC3D3',{rough:.5}),[0,1.02,0],{to:ck});for(let i=0;i<14;i++){const a=i/14*PI*2;S.ball(.13,clay(i%2?'#F58CB4':'#FFFDF9'),[Math.cos(a)*1.02,.74,Math.sin(a)*1.02],{to:ck});if(i%2)S.ball(1,clay('#E5404E',{rough:.2}),[Math.cos(a)*.62,1.4,Math.sin(a)*.62],{to:ck,s:[.1,.13,.1]})}
    const fire=[-.32,0,.32].map((x,i)=>{S.cyl(.05,.05,.46,clay(['#7CC3F5','#F7C948','#8FD3A8'][i]),[x,1.55,.05],{to:ck});const f=S.group([x,1.9,.05],ck);S.ball(1,clay('#FFD766',{glow:'#FFB43A',glowI:.9}),[0,0,0],{to:f,s:[.07,.14,.07],cast:false});g.upd.add((dt,t)=>f.scale.setScalar(1+Math.sin(t*11+i*2)*.12));f.userData.mid=[0,0,.1];return f});
    ck.userData.mid=[0,1,.8];
    return async()=>{await g.tell('생일 축하합니다! 케이크다!','Happy birthday! A cake!',1.6);const l=fire.slice();
      for(let n=0;n<3;n++){const f=await g.tap(l,{near:150,quiet:n>0,line:['촛불을 하나씩 콕! 후~','Blow out the candles, one by one!']});l.splice(l.indexOf(f),1);snd.wind();f.visible=false;g.puff('steam',f,{n:3,size:.18,spread:.1});M.tone([523,659,784][n],.3,'triangle',.12);w.d.clap(1)}
      w.cheer();await g.tell('와! 다 껐다!','Hooray! All out!',1.1);
      const gi=S.group([-.7,0,2],g.scene);S.box(1.5,1.1,1.3,C.fab('g#7CC3F5'),[0,.55,0],{to:gi,round:.1});const lid=S.group([0,1.16,0],gi);S.box(1.66,.26,1.46,C.fab('g#F58CB4'),[0,0,0],{to:lid,round:.08});for(const s of[-1,1])S.ball(1,gold(),[.24*s,.24,0],{to:lid,s:[.26,.16,.12],r:[0,0,.5*s]});gi.userData.mid=[0,.8,.5];g.pop(gi);
      await g.tap(gi,{near:300,line:['선물 상자를 콕! 뭐가 들었을까?','Tap the present! What is inside?']});snd.up();g.tw(lid.position,{x:1.6,y:.2,z:.6},.5,'out');g.tw(lid.rotation,{z:-1.1},.5);const t=C.THING.bear?C.THING.bear():null,toy=S.group([0,.6,0],gi);S.cookie('star',s=>SHAPE.star(s),.25,C.fab('gR'),[0,0,0],{to:toy,s:.62});if(t)void t;g.pop(toy,1,.4);g.tw(toy.position,{y:2.3},.7,'back');g.upd.add(dt=>{toy.rotation.y+=dt*1.4});g.puff('star',[-.7,2.2,2],{n:10,size:.2,spread:1});await g.tell('우와! 반짝이는 별이다!','Wow! A sparkly star!',1.6)}},
  snow(g,w){
    B.back(g,'ice',{z:-14,k:.8});C.ground(g,'#F4FAFF');B.drift(g,'snow',{n:34});for(const[x,z,k]of[[-7.6,-4,1.3],[-5.8,-6.4,1],[7.7,-4.4,1.4],[6,-6.6,1.05]]){const p=C.pine(k);p.position.set(x,0,z);g.scene.add(p);for(let i=0;i<4;i++)S.ball(1,clay('#FFFFFF',{rough:.9}),[(i%2-.5)*.5*k,(1.1+i*.55)*k,.45*k],{to:p,s:[.32*k,.12*k,.22*k],cast:false})}
    const mk=(x,r)=>{const o=S.group([x,0,2],g.scene);S.ball(1,clay('#FFFFFF',{rough:.9}),[0,1,0],{to:o});o.scale.setScalar(r);o.userData.mid=[0,1,.6];return o},big=mk(1.7,.45);
    return async()=>{await g.tell('하얀 눈이 펑펑 와!','Snow is falling!',1.2);
      await g.rub(big,3,{time:2.6,radius:1.3,line:['눈을 쓱쓱 굴려 보자!','Roll the snow! Bigger, bigger!'],sfx:'dough',on:(q,k)=>{const r=.45+k*.7;big.scale.setScalar(r);big.rotation.y+=.05;g.puff('foam',[1.7,.2,2.6],{n:1,size:.1})}});snd.thud();
      let sm=null;if(M.BALL){sm=M.BALL.snowman(g);sm.o.position.set(1.7,0,1.6);g.scene.remove(big);const nose=sm.b.children[2],hat=sm.b.children.find(c=>c.position.y>3.1);nose.visible=false;hat.visible=false;g.pop(sm.o);await g.tell('눈사람이다! 그런데 코가 없네!','A snowman! But where is its nose?',1.4);
        const ca=S.group([-.1,1.15,3.4],g.scene);S.cone(.24,1.2,clay('#F6954A'),[0,0,0],{to:ca,r:[0,0,-PI/2]});for(let i=0;i<3;i++)S.caps(.05,.3,clay('#7DB86B'),[-.72,(i-1)*.1,0],{to:ca,r:[0,0,PI/2+(i-1)*.5]});g.pop(ca);await g.drag(ca,sm.o,{near:320,line:['당근 코를 붙여 주자!','Give it a carrot nose!']});await g.fly(ca,[1.7,2.5,2.7],.35,.3);g.scene.remove(ca);nose.visible=true;sm.mood('happy');snd.plop();g.squash(sm.b,.12);
        const h=S.group([-.1,1.2,3.4],g.scene);S.lathe('bhat',[[.62,0],[.66,.12],[.56,.14],[.5,.6],[.3,.86],[0,.92]],clay('#7FA8E8'),[0,-.4,0],{to:h});S.ball(.2,white(),[0,.6,0],{to:h});g.pop(h);await g.drag(h,sm.o,{near:320,line:['모자도 씌워 주자!','And a warm hat!']});await g.fly(h,[1.7,3.6,2],.35,.4);g.scene.remove(h);hat.visible=true;sm.warm();g.squash(sm.b,.1);g.puff('star',[1.7,3.4,2.4],{n:8,size:.18,spread:.8})}
      w.cheer();await g.tell('안녕, 눈사람아!','Hello, snowman!',1.2)}},
  sea(g,w){
    B.back(g,'sea',{z:-14,k:.8});C.ground(g,'#F6E2B6');for(const[x,z,k]of[[-6.8,-3.4,1],[7,-3.8,1.15]]){const p=S.group([x,0,z],g.scene);S.tube([[0,0,0],[.25*k,1.6*k,0],[.1*k,3.4*k,0]],.2*k,clay('#C99A66'),{to:p});for(let i=0;i<7;i++){const a=i/7*PI*2;S.ball(1,clay(i%2?'#6DBE7E':'#86CC8C'),[.1*k+Math.cos(a)*.95*k,3.35*k,Math.sin(a)*.95*k],{to:p,s:[1.05*k,.1*k,.3*k],r:[0,-a,-.28]})}}
    const SH=[['#F9B4C6','진주','A pearl'],['#BFA8EE','불가사리','A starfish'],['#8FD6E8','반짝 보석','A sparkly gem']].map(([c,ko,en],i)=>{const o=S.group([-.8+i*2.1,.1,2],g.scene),half=(r)=>{const q=S.group([0,0,-.5],o);for(let j=0;j<7;j++){const a=(j-3)*.26;S.caps(.15,.82,clay(c,{rough:.4}),[Math.sin(a)*.5,.06,.5+Math.cos(a)*.42-.4],{to:q,r:[PI/2,0,-a]})}q.rotation.x=r;return q};half(0);const top=half(-.12);top.position.y=.2;const it=S.group([0,.4,.1],o);
      if(i===0)S.ball(.3,clay('#FFFDF9',{rough:.08,env:1.8}),[0,0,0],{to:it});else if(i===1)S.cookie('star',s=>SHAPE.star(s),.25,clay('#F98F7A'),[0,0,0],{to:it,s:.42});else S.cookie('heart',s=>SHAPE.heart(s),.25,C.fab('g#7CC3F5'),[0,0,0],{to:it,s:.42});it.visible=false;o.userData.mid=[0,.3,.3];return Object.assign(o,{top,it,ko,en})});
    return async()=>{await g.tell('철썩철썩! 시원한 바다다!','Splash! The blue sea!',1.3);snd.splash();const l=SH.slice();
      for(let n=0;n<3;n++){const o=await g.tap(l,{near:170,quiet:n>0,line:['조개를 콕! 뭐가 숨어 있을까?','Tap a shell! What is hiding?']});l.splice(l.indexOf(o),1);snd.fx('open',{v:.6});g.tw(o.top.rotation,{x:-1.25},.4,'back');o.it.visible=true;g.pop(o.it,1,.35);g.tw(o.it.position,{y:1.5},.6,'back');g.upd.add(dt=>{o.it.rotation.y+=dt*1.5});g.puff('star',o,{n:6,size:.17,spread:.5});w.d.mood('wow');await g.tell(o.ko+'!',o.en+'!',1);w.d.mood('happy')}
      const wv=S.group([0,.05,5.2],g.scene);S.box(24,.1,3,clay('#8FD0F0',{alpha:.7,rough:.08,env:1.5}),[0,0,0],{to:wv,round:.05,cast:false});g.tw(wv.position,{z:3.4},.9,'io').then(()=>g.tw(wv.position,{z:7},1.2,'io'));snd.splash();w.cheer();g.puff('drop',[0,.6,3.4],{n:14,size:.14,spread:2.6,grav:5,v:[0,2.6,0]});await g.tell('앗, 차가워! 파도가 왔어!','Oh, a cool wave!',1.5)}},
  picnic(g,w){
    B.back(g,'wood',{z:-14,k:.84});C.ground(g,'#DCE38E');B.drift(g,'petal',{n:14});const cs=['#F58CB4','#F7C948','#B48AE8'],EN=['Pink','Yellow','Purple'],KO=['분홍 꽃','노란 꽃','보라 꽃'];
    const mat=S.group([1.4,.03,.4],g.scene);S.box(4.6,.06,2.6,clay('#fff',{map:C.stripes?C.stripes('#F9C6D4','#FFF7F0'):null}),[0,0,0],{to:mat,round:.03,cast:false});
    const bask=S.group([2.7,.06,-.1],g.scene);S.lathe('outbask',[[0,0],[.7,0],[.85,.7],[.78,.7],[.62,.1],[0,.1]],clay('#D9A878',{rough:.85}),[0,0,0],{to:bask});S.arc(.72,.06,PI,clay('#C08E60'),[0,.7,0],{to:bask});const F=M.PT;if(F)['strawberry','apple','banana'].forEach((k,i)=>{const f=F.food(k,.7);f.position.set((i-1)*.4,.62,0);bask.add(f)});
    const bud=cs.map((c,i)=>{const o=S.group([-.9+i*2.2,0,2.9],g.scene),f=C.flower(c,2.6);f.scale.multiplyScalar(.25);f.children[f.children.length-1].rotation.x=1.05;o.add(f);const cl=S.group([0,0,0],o);S.caps(.07,.5,clay('#7DB86B'),[0,.35,0],{to:cl});S.ball(1,clay(c),[0,.86,0],{to:cl,s:[.24,.34,.24]});S.ball(1,clay('#8CC97C'),[0,.68,0],{to:cl,s:[.26,.2,.26]});for(const s of[-1,1])S.ball(1,clay('#8CC97C'),[.32*s,.14,.1],{to:o,s:[.32,.07,.16],r:[0,0,.4*s]});o.cl=cl;o.userData.mid=[0,.6,.2];return Object.assign(o,{f,k:f.scale.x*4})});
    const bf=(x,y,c)=>{const o=S.group([x,y,2.2],g.scene),wi=[-1,1].map(s=>{const q=S.group([0,0,0],o);S.ball(1,clay(c),[.26*s,.1,0],{to:q,s:[.28,.24,.04],cast:false});S.ball(1,clay('#FFFDF7'),[.2*s,-.16,0],{to:q,s:[.18,.15,.04],cast:false});return q});S.caps(.04,.3,clay('#6A5668'),[0,0,0],{to:o,cast:false});const f=x*3;g.upd.add((dt,t)=>{wi[0].rotation.y=Math.sin(t*9+f)*.8;wi[1].rotation.y=-Math.sin(t*9+f)*.8;o.position.x=x+Math.sin(t*.8+f)*.8;o.position.y=y+Math.sin(t*1.4+f)*.35});return o};
    return async()=>{await g.tell('꽃봉오리가 자고 있네!','The buds are sleeping!',1.3);const l=bud.slice();
      for(let n=0;n<3;n++){const o=await g.tap(l,{near:170,quiet:n>0,line:['꽃을 하나씩 콕! 깨워 주자!','Tap a flower! Wake up!']});l.splice(l.indexOf(o),1);const i=bud.indexOf(o);snd.fx('grow',{v:.4,rate:1.4});o.cl.visible=false;g.tw(o.f.scale,{x:o.k,y:o.k,z:o.k},.6,'back');M.tone([523,659,784][n],.4,'triangle',.12);const b=bf(o.position.x+.2,3.2+i*.5,cs[i]);g.pop(b);await g.tell(KO[i]+'이 피었다!',EN[i]+' flower!',1)}
      if(F){const fs=['strawberry','apple','banana'].map((k,i)=>{const f=F.food(k,1.1);f.position.set(-1+i*2.1,2.1,3);f.k=k;g.add(f);g.pop(f);return f}),toto=w.toto;const r=await g.drag(fs,toto.head,{near:260,line:['토끼에게 무엇을 줄까?','What shall we give the bunny?']});fs.filter(x=>x!==r.item).forEach(x=>g.tw(x.scale,{x:.01,y:.01,z:.01},.3));await g.fly(r.item,toto.head.getWorldPosition(new V3()).add(new V3(.1,-.3,.9)),.3,.3);g.tw(r.item.scale,{x:.01,y:.01,z:.01},.5);await toto.eat();toto.mood('happy');toto.hop(1,.3)}
      w.cheer();await g.tell('냠냠, 맛있는 소풍이야!','Yum! A tasty picnic!',1.2)}},
  star(g,w){
    B.back(g,'night',{z:-14,k:.84});C.ground(g,'#8E93CF');const tent=S.group([4.9,0,-2.4],g.scene);S.cone(2,2.9,C.fab('#F9B9CC'),[0,1.45,0],{to:tent});S.cone(.8,1.7,clay('#6A5BA8'),[0,.85,1.05],{to:tent});C.garland(g.scene,{y:7.8,lamp:1,n:15,dip:1.4});
    const cs=['#F7C948','#F58CB4','#7CC3F5'],st=[[-2.6,5.2],[.6,6.1],[3.3,5]].map(([x,y],i)=>{const o=S.group([x,y,-.8],g.scene),b=S.cookie('star',s=>SHAPE.star(s),.25,clay('#8D90C8'),[0,0,0],{to:o,s:.62,cast:false});C.face(o,0,.2,.8);o.userData.mid=[0,0,.2];g.upd.add((dt,t)=>{o.rotation.z=Math.sin(t*1.6+i)*.12});return Object.assign(o,{b,c:cs[i]})});
    return async()=>{await g.tell('별님이 아직 자고 있어!','The stars are still asleep!',1.4);const l=st.slice(),on=[];
      for(let n=0;n<3;n++){const o=await g.tap(l,{near:190,quiet:n>0,line:['별님을 하나씩 콕! 불을 켜 주자!','Tap a star! Light it up!']});l.splice(l.indexOf(o),1);o.b.material=clay(o.c,{glow:o.c,glowI:.7});g.squash(o,.2);M.tone([659,784,988][n],.6,'sine',.13);g.puff('star',o,{n:7,size:.18,spread:.7});if(on.length){const a=on[on.length-1].position,q=o.position;for(let j=1;j<9;j++)g.pop(S.ball(.05,clay('#FFF3C8',{glow:'#FFF3C8',glowI:.8}),[a.x+(q.x-a.x)*j/9,a.y+(q.y-a.y)*j/9,-.9],{to:g.scene,cast:false}),1,.2+j*.03)}on.push(o);await g.tell(['하나!','둘!','셋! 별자리가 됐어!'][n],['One!','Two!','Three! A star picture!'][n],.9)}
      const s=S.group([-8,7.4,-1.6],g.scene);S.cookie('star',q=>SHAPE.star(q),.25,clay('#FFE28A',{glow:'#FFD766',glowI:.9}),[0,0,0],{to:s,s:.6,cast:false});const tr=g.every(()=>g.puff('spark',s,{n:1,size:.14,spread:.1,v:[-.6,.2,0],vs:.2}));g.tw(s.position,{x:-1,y:4.4,z:1.4},1.1,'out').then(tr);await g.wait(1);s.userData.mid=[0,0,.2];
      await g.tap(s,{near:320,line:['별똥별이다! 콕! 소원을 빌자!','A shooting star! Tap and make a wish!']});snd.sparkle();g.tw(s.scale,{x:1.6,y:1.6,z:1.6},.4,'back');w.cheer();const PT=M.PT;for(let i=0;i<3;i++)g.wait(i*.4).then(()=>PT&&PT.burst?PT.burst(g,[-3+i*3,6.2,-2]):g.puff('star',[-3+i*3,6,-2],{n:9,size:.2,spread:1}));await g.tell('소원이 이루어질 거야!','Your wish will come true!',1.8)}}
};

/* o: d 주인공, toto 토끼, pals 함께 간 친구들. 부르는 쪽이 막을 내린 뒤에 부르면 여기서 막을 올립니다 */
async function go(g,k,o){const d=o.d,toto=o.toto,pals=o.pals||[],veil=g.sec.querySelector('.t3-veil');g.scene.environmentIntensity=k==='star'?.4:.5;
  const all=[d,toto,...pals],w={d,toto,cheer:()=>all.forEach((a,i)=>g.wait(i*.08).then(()=>a.hop&&a.hop(1,.4)))};
  d.root.position.set(-1.9,.02,.6);d.root.rotation.y=.2;toto.root.position.set(-4.5,0,1);toto.root.scale.setScalar(.8);toto.root.rotation.y=.4;pals.forEach((p,i)=>{p.root.position.set(i?5.4:-3.4,.02,i?-.2:-1);p.root.rotation.y=i?-.3:.25});
  if(!pals.length&&k!=='star'){const b=C.animal(g,k==='sea'?'duck':k==='snow'?'dog':'bear',{at:[5.1,0,-.2],s:.8,ry:-.35});all.push(b);b.mood('happy')}
  const act=PLACE[k](g,w);all.forEach(a=>a.mood&&a.mood('happy'));g.view([0,5,15.4],[0,2.5,0],0);await g.wait(.25);veil.classList.add('off');g.view([0,4.7,13.2],[0,2.35,0],1.5);d.wave(1);await g.wait(.4);await act();
  d.mood('happy');toto.dance(true);await d.spin(1);d.wave(2);g.joy(new V3(0,4.6,1.4));await g.tell(PL[k].bye[0],PL[k].bye[1],2.2);toto.dance(false)}
M.OUT={PL,pick,go,keys:Object.keys(PL)};
})();
