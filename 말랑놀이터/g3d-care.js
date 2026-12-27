/* 말랑 놀이터 3D 놀이 ① 동물 목욕탕(bath3d) · 공주 옷방(princess3d)
   대본: 설계/3D/놀이작가.md. 단계마다 새로운 것은 하나씩만 더합니다. 공주 옷은 첫 판부터 39가지 모두 열려 있습니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp,tex}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const NAME={dog:['강아지','Puppy'],cat:['고양이','Kitty'],bear:['곰','Bear'],bunny:['토토','Toto']};

/* ============================== 동물 목욕탕 ============================== */
T.game('bath3d',{name:'동물 목욕탕',en:'Bath time',max:5,look:{sky:['#D9EDF0','#F4F7EE']},
  build(g){
    C.room(g,{tile:['#E6F3F2','#CFE6E6'],floorTile:['#F7F1E6','#E9DDCB'],lower:'#BFE0DE',lowerH:1.5,z:-4});
    C.windowBox(g.scene,[-3.4,5.7,-3.85],{w:2.6,h:2.3,curtain:'#F6C6A8'});
    C.shelf(g.scene,[3.7,5.2,-3.6],3.4,[C.jar('#F6B8C0'),C.plant(1),C.jar('#A9D6EA'),C.jar('#FBE3A0')]);
    /* tub */
    const tub=g.tub=S.group([.3,0,-.4],g.scene);
    S.lathe('tub',[[0,.3],[1.5,.3],[2.1,.7],[2.35,1.5],[2.5,1.62],[2.62,1.5],[2.5,1.36],[2.25,.5],[1.6,.12],[0,.12]].reverse(),clay('#FFFDF9',{rough:.22,env:.9}),[0,0,0],{to:tub,s:[1.12,1,.82]});
    for(const [x,z] of [[-1.5,.9],[1.5,.9],[-1.5,-.9],[1.5,-.9]])S.ball(.26,clay('#F3C66B',{rough:.3}),[x,.16,z],{to:tub});
    g.water=S.cyl(2.2,1.9,.12,clay('#9FDCEB',{alpha:.82,rough:.08,env:1.3}),[0,.35,0],{to:tub,s:[1.12,1,.82],cast:false});g.water.visible=false;
    const tap=g.tapO=S.group([2.55,1.5,-1.1],tub),me=clay('#F3C66B',{rough:.25,metal:.2});S.cyl(.17,.2,1,me,[0,.4,0],{to:tap});S.tube([[0,.85,0],[-.1,1.2,0],[-.55,1.25,.15],[-.75,.92,.2]],.15,me,{to:tap});for(let i=0;i<4;i++)S.ball(.12,clay('#EE8FA2'),[Math.cos(i*PI/2)*.24,1.02,Math.sin(i*PI/2)*.24+.0],{to:tap});tap.userData.mid=[0,.8,0];
    const duck=g.duckToy=new TH.Group();S.ball(.36,clay('#FBD34E'),[0,.2,0],{to:duck,s:[1.1,.85,.9]});S.ball(.25,clay('#FBD34E'),[.22,.6,0],{to:duck});S.cone(.09,.2,clay('#F39A3E'),[.5,.58,0],{to:duck,r:[0,0,-PI/2]});for(const s of[-1,1])S.ball(.035,clay(C.INK),[.38,.68,.13*s],{to:duck});duck.visible=false;duck.position.set(-1.5,1.4,1);tub.add(duck);g.react(duck,()=>{snd.fx('squeak',{v:.4});g.squash(duck)});
    /* wash corner on the right: the tool of the moment sits here */
    S.cyl(1.05,1.05,.18,clay('#D9A878'),[5.1,1.5,1.2],{to:g.scene});S.cyl(.2,.42,1.45,clay('#C08E60'),[5.1,.7,1.2],{to:g.scene});
    g.toto=C.animal(g,'bunny',{at:[-4.9,0,.3],ry:.5,s:.82});
    S.cyl(1.5,1.5,.08,clay('#F6B8C0',{rough:1}),[-4.9,.04,.3],{to:g.scene,cast:false});
    g.view([-.1,5.2,17],[-.1,2.5,0],0);
  },
  async play(g,lv){
    const list=lv>=5?['dog','cat']:lv===4?[C.pickNew('bath',['dog','cat','bear'])]:[['dog','cat','bear'][lv-1]];
    const pets=list.map((k,i)=>{const a=C.animal(g,k,{at:[list.length>1?-1.9+i*2.4:-1.6,0,2.6],s:list.length>1?.82:1,own:1});a.K=k;muddy(g,a,lv>=5?3:4);a.mood('sad');return a});
    g.toto.look=pets[0].head;
    const first=pets[0],[ko,en]=NAME[first.K];
    await g.tap(pets.map(p=>p.root),{line:[`앗, 흙이다! 씻을까?`,'So muddy! Bath time?']});
    pets.forEach(p=>{p.shake(.7);g.puff('smoke',p.root.position.clone().setY(1.5),{n:5,size:.16,spread:.8})});snd.giggle();g.toto.hop();await g.wait(.9);
    g.view([.4,4.6,14.2],[.4,2.3,0]);
    /* water */
    g.water.visible=true;g.duckToy.visible=true;g.duckToy.scale.setScalar(.01);g.tw(g.duckToy.scale,{x:1,y:1,z:1},.4,'back',.8);
    const bob=g.every(()=>{const y=g.water.position.y;g.duckToy.position.y=y-.02+Math.sin(g.t*2)*.05;g.duckToy.rotation.z=Math.sin(g.t*1.6)*.1});
    const spout=new V3();
    await g.hold(g.tapO,1,{line:['꾹 눌러, 물을 받자!','Press! Warm water!'],on:k=>{snd.water();g.tub.localToWorld(spout.set(1.8,2.3,-.9));g.puff('drop',spout,{n:2,spread:.06,v:[0,-2,0],vs:.2,grav:6,life:.5,size:.13});g.water.position.y=lerp(.35,1.18,k);const w=1.12*lerp(.66,.96,k);g.water.scale.set(w,1,w*.73)}});
    /* splash */
    for(let i=0;i<pets.length;i++){
      const p=pets[i],to=g.tub.position.clone().add(new V3(pets.length>1?(i?.95:-.95):0,.42,.15));
      await g.drag(p.root,to,{line:i?null:[`${ko}, 물에 퐁당!`,'Into the bath!'],lift:()=>p.mood('wow')});
      await g.fly(p.root,to,.55,1.2);p.root.userData.gy=.42;snd.water();snd.thud();g.puff('drop',to.clone().setY(1.5),{n:16,spread:1,v:[0,3,1],vs:1.6,grav:8,life:.9,size:.15});p.mood('happy');p.wet=1;p.earDroop=.25;
    }
    await g.tell('퐁당! 따뜻해!','Splash! Warm!',1.1);
    /* 비누 고르기: 크게 보여 주고 냄새를 말해 줌. 거품도 그 색 */
    {const SP=[['strawberry','딸기 비누','Strawberry soap','#F9A9BC','#FFE9EF','달콤한 딸기 냄새가 나!','It smells like strawberries!'],['lemon','레몬 비누','Lemon soap','#FBDF7A','#FFF9DC','상큼한 레몬 냄새가 나!','It smells fresh, like lemon!'],['grapes','포도 비누','Grape soap','#BFA2EC','#F1E9FF','달콤한 포도 냄새가 나!','It smells like grapes!'],['apple','사과 비누','Apple soap','#A8DB8C','#EDFBE2','상큼한 사과 냄새가 나!','It smells like apples!'],['peach','복숭아 비누','Peach soap','#FFC3A0','#FFF0E6','향긋한 복숭아 냄새가 나!','It smells like peaches!']].sort(()=>Math.random()-.5).slice(0,3).map((d,i)=>{const o=S.group([-2.6+i*3,1.5,3.6],g.scene);S.box(1.5,.6,1,clay(d[3],{rough:.25,env:1.1}),[0,.3,0],{to:o,round:.26});S.box(1.1,.08,.64,clay(d[4],{rough:.4}),[0,.6,0],{to:o,round:.04});const f=M.PT.food(d[0],.85);f.position.y+=.62;o.add(f);o.d=d;o.userData.mid=[0,.6,.3];o.rotation.x=.12;g.pop(o,1,.35+i*.1);return o});
      const s=await g.tap(SP,{near:170,line:['무슨 비누로 씻을까? 골라 봐!','Which soap? Pick one!']});SP.filter(o=>o!==s).forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(o)));await M.PT.spot(g,s,[s.d[1]+'! '+s.d[5],s.d[2]+'! '+s.d[6]],true);g.foamC=s.d[4];g.tw(s.scale,{x:.01,y:.01,z:.01},.35,'in').then(()=>g.scene.remove(s));pets.forEach(p=>p.mood('happy'))}
    /* soap */
    const table=[5.1,1.95,1.2],sponge=new TH.Group();S.box(1.1,.62,.7,clay('#FBD35E',{rough:1}),[0,0,0],{to:sponge,round:.2});S.box(1.12,.2,.72,clay('#EE9BB0',{rough:1}),[0,.3,0],{to:sponge,round:.1});for(let i=0;i<7;i++)S.ball(.13,clay('#FFFFFF',{rough:.95}),[rnd(-.45,.45),-.25,rnd(.1,.35)],{to:sponge});
    sponge.position.set(...table);g.add(sponge);g.pop(sponge);const foam=[];
    await g.rub(pets.map(p=>p.root),lv>=5?5:4,{tool:sponge,time:3.6,line:['쓱쓱, 거품 내자!','Scrub, scrub! Bubbles!'],radius:1.3,on:(q,k,m)=>{
      const p=near(pets,q);if(Math.random()<.5+m)addFoam(g,p,q,foam);snd.squish();if(Math.random()<.25)g.puff('bubble',q,{n:1,spread:.3,v:[0,1.2,.6],size:.2,life:1.8});
      wash(p,q,k);if(p.moodName!=='yum')p.mood('yum');p.look=null}});
    for(const p of pets)clean(g,p);pets.forEach(p=>p.mood('happy'));
    for(let i=foam.length;i<26*pets.length;i++){const p=pets[i%pets.length],a=rnd(0,6.3),h=rnd(1,2.6);addFoam(g,p,p.root.localToWorld(new V3(Math.cos(a)*.75,h,Math.abs(Math.sin(a))*.7)),foam)}
    await g.tell('우와, 거품이 몽글몽글!','Wow, so foamy!',1.2);
    /* bubble hat */
    if(lv===2||lv===3){const b=S.group([4.9,2.1,1.4],g.scene);[[0,0,0,.42],[-.35,-.1,.1,.3],[.35,-.12,.08,.3],[0,.38,0,.3],[.02,.66,0,.18]].forEach(([x,y,z,r])=>S.ball(r,clay('#FFFFFF',{rough:.95}),[x,y,z],{to:b}));g.pop(b);
      await g.drag(b,pets.map(p=>p.head),{line:['거품 모자 씌워 줘!','Put on the bubble hat!'],near:210});const p=pets[0];await g.fly(b,p.head.getWorldPosition(new V3()).add(new V3(0,1.15*p.root.scale.y,0)),.4,.5);p.head.attach(b);foam.push(b);p.mood('wow');snd.sparkle();await p.hop(1,.3);await g.tell('거품 모자! 멋지다!','A bubble hat!',1.2)}
    /* shower */
    const sh=new TH.Group();{const m2=clay('#8FC3E6',{rough:.25});S.cyl(.52,.36,.3,m2,[0,0,0],{to:sh});S.cyl(.48,.48,.06,clay('#EAF6FB'),[0,-.17,0],{to:sh});S.caps(.14,.9,m2,[.55,.45,.1],{to:sh,r:[0,0,-.9]});}
    sh.position.set(5.1,2,1.2);g.pop(sh);g.add(sh);sponge.visible=false;
    const wp0=pets.map(p=>p.root.position.x).reduce((a,b)=>a+b,0)/pets.length,n0=foam.length;
    await g.rub(pets.map(p=>p.root),4,{tool:sh,time:3.4,toolOff:[.2,1.7,.5],radius:1.4,near:300,line:['샤워기로 쏴아! 거품을 씻어 주자!','Splash! Wash the bubbles away!'],on:(q,k)=>{
      snd.water();g.puff('drop',[sh.position.x-.1,sh.position.y-.3,sh.position.z],{n:5,spread:.4*(pets.length>1?2:1),v:[0,-4,0],vs:.3,grav:7,life:.6,size:.12});const v1=new V3(),v2=new V3();if(foam.length>(1-k)*n0)foam.sort((a,b)=>b.getWorldPosition(v2).distanceTo(q)-a.getWorldPosition(v1).distanceTo(q));
      while(foam.length>(1-k)*n0){const f=foam.pop();g.tw(f.position,{y:f.position.y-.4},.3);g.tw(f.scale,{x:.01,y:.01,z:.01},.3).then(()=>f.parent&&f.parent.remove(f));if(Math.random()<.4)g.puff('bubble',f,{n:1,size:.2,life:2,v:[0,1,.6]})}pets.forEach(p=>p.mood('sleep'))}});
    foam.splice(0).forEach(f=>f.parent&&f.parent.remove(f));pets.forEach(p=>{p.mood('happy')});sh.visible=false;await Promise.all(pets.map(p=>p.shake(.7)));g.puff('drop',pets[0].body,{n:14,spread:.8,v:[0,2,1.4],vs:2.4,grav:8,life:.8,size:.12});
    await g.tell('쏴아, 깨끗해!','All clean!',1);
    /* teeth */
    if(lv===3||lv===4&&pets[0].K==='bear'){const p=pets[0];g.view([.3,3.9,8.4],[.2,2.9,0]);p.mood('ah');const teeth=S.group([0,-.3,1.02],p.head);const dirty=[];S.box(.34,.12,.06,clay('#FFFFFF',{rough:.25}),[0,.06,0],{to:teeth,round:.03});for(let i=0;i<4;i++)dirty.push(S.ball(.05,clay('#E8B54A'),[-.12+i*.08,.05+(i%2)*.03,.04],{to:teeth,cast:false}));
      const br=new TH.Group();S.caps(.09,1.3,clay('#7DB9E8',{rough:.3}),[.75,0,0],{to:br,r:[0,0,PI/2]});for(let i=0;i<4;i++)S.box(.09,.2,.16,clay('#FFFFFF'),[-.12+i*.1,.14,-.06],{to:br,round:.03});br.position.set(2.8,2.4,2);g.add(br);g.pop(br,.8);
      await g.rub(p.head,2.5,{tool:br,toolOff:[.1,-.12,.35],line:['아~ 치카치카!','Say ah! Brush, brush!'],radius:.6,on:(q,k)=>{snd.squish();dirty.forEach((d,i)=>{d.visible=k<(i+1)/4});if(Math.random()<.3)addFoam(g,p,q,foam,.09)}});
      foam.splice(0).forEach(f=>f.parent&&f.parent.remove(f));g.puff('spark',teeth,{n:6,size:.09});snd.sparkle();br.visible=false;await g.tell('이가 반짝반짝!','Shiny teeth!',1.1);teeth.visible=false;p.mood('happy');g.view([.4,4.6,14.2],[.4,2.3,0])}
    /* towel */
    const tw=new TH.Group(),tm=clay('#F7A9B5',{rough:1});S.box(1.7,1.3,.24,tm,[0,0,0],{to:tw,round:.12});S.box(1.74,.18,.28,clay('#FFFDF7',{rough:1}),[0,-.42,0],{to:tw,round:.07});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#FFFDF7'),[0,.1,.1],{to:tw,s:.3});tw.position.set(5.1,2.3,1.2);g.add(tw);g.pop(tw,.85);
    const tr=await g.drag(tw,pets.map(p=>p.head),{line:['수건을 덮어 줘!','Here is a towel!']});await g.fly(tw,tr.target.localToWorld(new V3(0,.35,.75)),.3,.3);snd.wind();
    await g.rub(pets.map(p=>p.head),3,{tool:tw,keepTool:true,time:2.8,toolOff:[0,.1,.75],radius:.95,near:300,line:['수건으로 쓱쓱! 물기를 닦자!','Rub, rub! Dry off with the towel!'],on:(q,k)=>{snd.wind();const p=near(pets,q);p.head.rotation.z=Math.sin(g.t*13)*.1;tw.rotation.z=Math.sin(g.t*13)*.2;if(p.moodName!=='yum')p.mood('yum');if(Math.random()<.15)g.puff('drop',q,{n:1,size:.09,v:[0,1.4,.8],grav:6})}});pets.forEach(p=>g.tw(p.head.rotation,{z:0},.2));tw.rotation.z=0;pets.forEach(p=>{p.earDroop=0;g.tw(p.head.scale,{x:1.07,y:1.07,z:1.07},.4,'back')});
    g.fly(tw,[5.1,2.3,1.2],.5,1.4);pets.forEach(p=>{p.mood('happy');p.fur.roughness=.8});g.say('까꿍! 보송보송!','Peekaboo! So fluffy!');pets.forEach(p=>p.hop(1,.25));g.puff('spark',pets[0].head,{n:9,spread:1.1,size:.1,life:1.5});await g.wait(1.3);tw.visible=false;
    /* dryer, comb, ribbon */
    if(lv===4){const p=pets[0];const dr=new TH.Group(),dm=clay('#B49BE6',{rough:.3});S.cyl(.34,.4,.9,dm,[0,0,0],{to:dr,r:[0,0,PI/2]});S.cyl(.44,.44,.12,clay('#FFFDF7'),[-.5,0,0],{to:dr,r:[0,0,PI/2]});S.caps(.16,.5,dm,[.2,-.5,0],{to:dr,r:[0,0,.2]});dr.position.set(3,3.1,1.2);g.add(dr);g.pop(dr);
      await g.rub(p.head,3,{tool:dr,time:2.8,toolOff:[1.7,.15,.9],radius:.9,near:300,line:['드라이어로 솔솔! 털을 말리자!','Whoosh! Blow it dry!'],on:(q,k)=>{snd.wind();g.puff('steam',dr.position.clone().add(new V3(-.7,0,0)),{n:1,v:[-3,0,-.4],vs:.3,size:.16,life:.7});p.ears.forEach((e,i)=>{e.rotation.x=Math.sin(g.t*20+i)*.12});p.head.rotation.z=.12;p.mood('sleep')}});p.ears.forEach(e=>{e.rotation.x=0});dr.visible=false;p.mood('happy');
      const rib=['#EE7C8E','#7DB9E8','#F8CE5E'].map((c,i)=>{const b=bow(c);b.position.set(3.2+i*1.35,1.9+(i%2)*.25,2.2);g.add(b);g.pop(b,1.1);return b});
      const {item}=await g.drag(rib,p.head,{line:['리본 하나 골라 봐!','Pick a ribbon!'],near:200});const wp=p.head.localToWorld(new V3(-.55,.75,.5));await g.fly(item,wp,.35,.3);p.head.attach(item);rib.filter(b=>b!==item).forEach((b,i)=>{if(i)g.fly(b,[-4.6,3.1,.9],.8);else g.fly(b,[2.1,6,-3.4],.8)});g.toto.mood('happy');p.spin();await g.tell('정말 예쁘다!','So pretty!',1.3)}
    /* the hug */
    g.view([-2.4,4,12],[-2.2,2.1,0]);g.toto.look=null;g.toto.mood('happy');g.toto.reach(true);
    for(let i=0;i<pets.length;i++){const p=pets[i],to=new V3(-3.1+i*1.5,0,1.1);await g.drag(p.root,to,{line:i?null:['토토한테 꼬옥!','A big hug for Toto!'],near:260,quiet:i>0});p.root.userData.gy=0;await g.fly(p.root,to,.6,1);p.busy++;g.tw(p.root.rotation,{y:-1},.3);p.reach(true);await g.tw(p.root.position,{x:-3.75+i*1.35},.3);p.busy--;p.mood('yum')}
    bob;snd.sparkle();g.joy(new V3(-4.2,3.6,1));g.squash(g.toto.bodyG,.12);g.toto.mood('yum');
    await g.tell('꼬옥! 냄새 좋다!','Big hug! You smell nice!',2.4);await g.tell(`${ko}가 보송보송해졌어! 네가 했어!`.replace('곰가','곰이'),'All soft and clean! You did it!',2.6);
  }
});
const bow=c=>{const o=new TH.Group(),m=C.fab(c,{rough:.5});for(const s of[-1,1])S.ball(1,m,[.26*s,0,0],{to:o,s:[.27,.21,.13],r:[0,0,.3*s]});S.ball(.12,m,[0,0,.05],{to:o});for(const s of[-1,1])S.caps(.06,.22,m,[.13*s,-.27,0],{to:o,r:[0,0,.4*s]});return o};
const near=(ps,q)=>ps.reduce((a,b)=>Math.abs(b.root.position.x-q.x)<Math.abs(a.root.position.x-q.x)?b:a);
function muddy(g,a,n){a.c0=a.fur.color.clone();a.fur.color.lerp(new TH.Color('#A5764C'),.42);a.dirt=[];const m=clay('#8A5F3D',{rough:.85});
  const spots=[['head',.62,.5,.62],['head',-.55,-.42,.72],['bodyG',.42,1.15,.55],['bodyG',-.45,.75,.55],['bodyG',.1,.5,.66],['head',-.1,.86,.42]];
  for(const [w,x,y,z] of spots.slice(0,n+1)){const d=S.group([x,y,z],a[w]);const v=new V3(x,w==='head'?y:y-.98,z).normalize();d.lookAt(a[w].localToWorld(new V3(x,y,z).add(v)));for(let i=0;i<4;i++)S.ball(1,m,[rnd(-.16,.16),rnd(-.14,.14),0],{to:d,s:[rnd(.1,.2),rnd(.09,.17),.06],cast:false});a.dirt.push(d)}}
function wash(p,q,k){const t=new V3();for(const d of p.dirt){if(!d.visible)continue;if(d.getWorldPosition(t).distanceTo(q)<.75||k>.75){const s=d.scale.x-.09;if(s<.15)d.visible=false;else d.scale.setScalar(s)}}p.fur.color.lerp(p.c0,.02)}
function clean(g,p){p.dirt.forEach(d=>{d.visible=false});g.tw(p.fur.color,{r:p.c0.r,g:p.c0.g,b:p.c0.b},.6)}
function addFoam(g,p,q,foam,size){if(foam.length>70)return;const hw=p.head.getWorldPosition(new V3()),par=q.y>hw.y-.72*p.root.scale.y?p.head:p.bodyG;const l=par.worldToLocal(q.clone());l.x+=rnd(-.14,.14);l.y+=rnd(-.12,.12);const b=S.ball(size||rnd(.14,.3),clay(size?'#FFFFFF':g.foamC||'#FFFFFF',{rough:.95}),[l.x,l.y,l.z],{to:par,cast:false});const s=b.scale.x;b.scale.setScalar(.01);g.tw(b.scale,{x:s,y:s,z:s},.25,'back');foam.push(b)}

/* ============================== 공주 옷 85가지 ============================== */
/* Every piece is built onto "sockets" (정수리·등·손·발·허리), so any mix fits. The same builder makes the big copy on the stand. */
const lathe=(k,p,m,to,s)=>S[/^(bell|long|hb)$/.test(k)?'pleat':'lathe'](k,p,m,[0,0,0],{to,s:s||[1,1,.88]});
const bodice=(q,m)=>lathe('bod',[[.3,.42],[.345,.6],[.36,.8],[.31,.95],[.29,.95]],m,q.dress,[1,1,.84]);
const pearls=(q,c,y,r,n,sz=.05)=>{for(let i=0;i<n;i++){const a=i/n*PI*2;S.ball(sz,clay(c,{rough:.25}),[Math.cos(a)*r,y,Math.sin(a)*r*.88],{to:q.dress,cast:false})}};
const sleeves=(q,m,r=.17)=>{for(const a of [q.armL,q.armR])if(a)S.ball(r,m,[0,-.05,0],{to:a})};
const DRESS=[
  {n:['딸기 드레스','strawberry dress'],c:'#F9B4C2',b(q,m){bodice(q,m);lathe('bell',[[.3,.5],[.42,.36],[.78,-.1],[1.02,-.62],[1.06,-.72],[1.0,-.74]],m,q.skirt);const st=clay('#EC5F66',{rough:.4});for(let i=0;i<9;i++){const a=i/9*PI*2,o=S.group([Math.cos(a)*.93,-.42+(i%2)*.26,Math.sin(a)*.82],q.skirt);if(i%2)o.position.multiply(new V3(.84,1,.84));S.ball(1,st,[0,0,0],{to:o,s:[.1,.125,.1]});S.ball(1,clay('#7DB86B'),[0,.11,0],{to:o,s:[.09,.03,.09]})}for(let i=0;i<9;i++){const a=i/9*PI*2;S.ball(1,clay('#8CC57A'),[Math.cos(a)*.34,.47,Math.sin(a)*.3],{to:q.dress,s:[.13,.06,.1],cast:false})}sleeves(q,m)}},
  {n:['구름 드레스','cloud dress'],c:'#BFE1F3',b(q,m){bodice(q,m);const w=clay('#FFFFFF',{rough:.95});[[.42,.42,8,.2],[.62,.12,10,.25],[.82,-.24,12,.29],[.92,-.62,13,.27]].forEach(([r,y,n,s],k)=>{for(let i=0;i<n;i++){const a=(i+k*.5)/n*PI*2;S.ball(s,(i+k)%2?m:w,[Math.cos(a)*r,y,Math.sin(a)*r*.88],{to:q.skirt})}});S.cyl(.5,.8,1,m,[0,-.1,0],{to:q.skirt});sleeves(q,w,.2)}},
  {n:['해바라기 드레스','sunflower dress'],c:'#FBD35E',b(q,m){bodice(q,m);S.cyl(.38,.7,1.05,clay('#F6B93F'),[0,-.05,0],{to:q.skirt});for(let i=0;i<12;i++){const a=i/12*PI*2,p=S.group([Math.cos(a)*.52,-.1,Math.sin(a)*.46],q.skirt);p.rotation.y=-a+PI/2;S.ball(1,m,[0,-.05,.1],{to:p,s:[.22,.72,.09],r:[-.42,0,0]})}pearls(q,'#9A6A44',.47,.34,14,.065);sleeves(q,m)}},
  {n:['인어 드레스','mermaid dress'],c:'#9FDDCB',b(q,m){bodice(q,m);lathe('mer',[[.3,.5],[.42,.25],[.43,-.05],[.34,-.5],[.44,-.72],[.86,-1.0],[.82,-1.03]],m,q.skirt);const d=clay('#7CCAB6');[[.44,.2],[.44,-.02],[.41,-.24]].forEach(([r,y],k)=>{for(let i=0;i<11;i++){const a=(i+k*.5)/11*PI*2;S.ball(1,k%2?m:d,[Math.cos(a)*r,y,Math.sin(a)*r*.88],{to:q.skirt,s:[.13,.12,.06],r:[0,-a+PI/2,0],cast:false})}});pearls(q,'#FFFDF7',.96,.24,12,.05)}},
  {n:['달밤 드레스','moonlight dress'],c:'#8E93D6',b(q,m){bodice(q,m);lathe('long',[[.3,.5],[.4,.36],[.7,-.3],[1.05,-1.04],[1.0,-1.06]],m,q.skirt);S.cookie('moonb',s=>{s.absarc(0,0,.3,PI*.35,PI*1.65,false);s.quadraticCurveTo(-.1,0,.136,.267)},.06,clay('#FBE08C',{glow:'#6B5200',glowI:.6}),[.03,.45,.36],{to:q.dress,s:.8});for(let i=0;i<14;i++){const a=i*2.4,y=.15-(i/14)*1.05,r=.45+(.35-y)*.42;S.ball(.05,clay('#FFF0A8',{glow:'#A07A00',glowI:.8}),[Math.cos(a)*r,y,Math.sin(a)*r*.88],{to:q.skirt,cast:false})}sleeves(q,m,.15)}},
  {n:['케이크 드레스','cake dress'],c:'#FFF1D6',b(q,m){bodice(q,m);[[.5,.3,m],[.78,-.12,clay('#F9BFCB')],[1.06,-.56,clay('#D8C8F2')]].forEach(([r,y,mm])=>{const t=S.group([0,y,0],q.skirt);S.cyl(r,r,.42,mm,[0,0,0],{to:t,s:[1,1,.88]});for(let i=0;i<r*15;i++){const a=i/Math.floor(r*15+1)*PI*2;S.ball(.1,clay('#FFFDF7'),[Math.cos(a)*r,.2,Math.sin(a)*r*.88],{to:t,cast:false})}});S.ball(.13,clay('#E5545C',{rough:.25}),[0,.62,.5],{to:q.skirt});sleeves(q,clay('#F9BFCB'))}},
  {n:['튤립 드레스','tulip dress'],c:'#F79A82',b(q,m){bodice(q,m);S.ball(1,m,[0,-.12,0],{to:q.skirt,s:[.62,.72,.56]});for(let i=0;i<5;i++){const a=i/5*PI*2+.3,p=S.group([Math.cos(a)*.36,-.14,Math.sin(a)*.32],q.skirt);p.rotation.y=-a+PI/2;S.ball(1,i%2?m:clay('#FBB29C'),[0,0,.08],{to:p,s:[.5,.76,.22],r:[-.12,0,0]})}for(let i=0;i<8;i++){const a=i/8*PI*2;S.ball(1,clay('#8CC57A'),[Math.cos(a)*.27,.92,Math.sin(a)*.24],{to:q.dress,s:[.14,.05,.09],r:[0,-a,0],cast:false})}}},
  {n:['큰 리본 드레스','big ribbon dress'],c:'#C9B5F0',b(q,m){bodice(q,m);for(let i=0;i<10;i++){const a=i/10*PI*2;S.ball(1,m,[Math.cos(a)*.4,.1,Math.sin(a)*.36],{to:q.skirt,s:[.34,.46,.34]})}const w=bow('#A98BE0');w.scale.setScalar(2.4);w.position.set(0,.5,-.5);q.skirt.add(w);if(q.legs)q.legs.forEach(l=>S.caps(.14,.72,clay('#FFFFFF'),[0,-.5,0],{to:l}));sleeves(q,m,.2)}},
  {n:['털실 드레스','wool dress'],c:'#FFF8EC',b(q,m){const w=clay('#FFF8EC',{rough:1});bodice(q,m);S.ball(1,m,[0,-.02,0],{to:q.skirt,s:[.78,.6,.7]});for(let i=0;i<4;i++)S.ring(.66+Math.sin(i)*.06,.07,w,[0,.25-i*.18,0],{to:q.skirt,r:[PI/2,0,0],s:[1.08,.96,1]});S.ring(.24,.11,clay('#BFE1F3',{rough:1}),[0,.98,0],{to:q.dress,r:[PI/2,0,0]});for(let i=0;i<3;i++)S.ball(.075,clay('#8FC3E6'),[0,.82-i*.17,.32],{to:q.dress});for(const s of[-1,1]){const a=s<0?q.armL:q.armR;if(a){S.caps(.14,.46,m,[.1*s,-.32,0],{to:a,r:[0,0,.3*s]});S.ring(.13,.05,clay('#BFE1F3',{rough:1}),[.2*s,-.64,0],{to:a,r:[PI/2,.3*s,0]})}}}},
  {n:['무지개 드레스','rainbow dress'],c:'#FFFDF7',b(q,m){bodice(q,m);['#F7A6AE','#F9C79A','#FBE39A','#B4DDAE','#AFD5F0'].forEach((c,i)=>{const r=.42+i*.14;S.lathe('rb'+i,[[r-.13,.13],[r+.02,.1],[r+.09,-.06],[r+.04,-.17],[r-.1,-.17]],clay(c),[0,.36-i*.25,0],{to:q.skirt,s:[1,1,.88]})});for(const s of[-1,1]){const a=s<0?q.armL:q.armR;if(a){const k=C.cloud(.3);k.position.set(.02*s,.02,0);a.add(k)}}}}
];
/* more dresses: the seven rainbow colours one by one, then sparkle, then 색동 한복 */
const F=(v)=>C.fab(v);const bell=(q,m)=>lathe('bell',[[.3,.5],[.42,.36],[.78,-.1],[1.02,-.62],[1.06,-.72],[1.0,-.74]],m,q.skirt),long=(q,m)=>lathe('long',[[.3,.5],[.4,.36],[.7,-.3],[1.05,-1.04],[1.0,-1.06]],m,q.skirt);
const hem=(q,m,r,y,n,z=.09)=>{for(let i=0;i<n;i++){const a=i/n*PI*2;S.ball(z,m,[Math.cos(a)*r,y,Math.sin(a)*r*.88],{to:q.skirt,cast:false})}};
const around=(q,n,r,y,f,o=0)=>{for(let i=0;i<n;i++){const a=(i+o)/n*PI*2,g=S.group([Math.cos(a)*r,y,Math.sin(a)*r*.88],q.skirt);g.rotation.y=PI/2-a;f(g,i)}};
const tutu=(q,m,m2,n=3)=>{for(let k=0;k<n;k++)around(q,22,.62+k*.06,.34-k*.14,(g,i)=>S.ball(1,(i+k)%2?m:m2,[0,0,0],{to:g,s:[.13,.05,.42],r:[.12+k*.1,0,0]}),k*.5)};
const belt=(q,m)=>S.ring(.31,.055,m,[0,.45,0],{to:q.dress,r:[PI/2,0,0],s:[1,.88,1]});
const sash=(q,c,k=1.5)=>{const w=bow(c);w.scale.setScalar(k);w.position.set(0,.45,.34);q.dress.add(w)};
DRESS.push(
  {n:['빨간 사과 드레스','red apple dress'],c:'#EE5F5B',b(q,m){bodice(q,m);S.ball(1,m,[0,-.12,0],{to:q.skirt,s:[.95,.66,.84]});around(q,7,.24,.5,g=>S.ball(1,clay('#7DB86B'),[0,0,.1],{to:g,s:[.1,.05,.24],r:[.5,0,0]}));around(q,3,.86,-.05,g=>S.ball(1,clay('#FFC9BE'),[0,0,0],{to:g,s:[.09,.2,.05],r:[-.2,0,0],cast:false}),.3);sleeves(q,m,.19)}},
  {n:['주황 귤 드레스','orange dress'],c:'#F8953F',b(q,m){bodice(q,m);bell(q,m);around(q,7,.93,-.42,g=>{S.cyl(.17,.17,.05,clay('#FFFDF7'),[0,0,0],{to:g,r:[PI/2-.45,0,0],cast:false});for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,clay('#FBB566'),[Math.cos(a)*.085,Math.sin(a)*.085,.03+Math.sin(a)*-.03],{to:g,s:[.05,.05,.02],cast:false})}});belt(q,clay('#7DB86B'));sleeves(q,m)}},
  {n:['노란 병아리 드레스','yellow chick dress'],c:'#FBD23F',b(q,m){bodice(q,m);S.ball(1,m,[0,-.14,0],{to:q.skirt,s:[.88,.68,.8]});hem(q,clay('#FFF3B8',{rough:1}),.7,-.6,14,.16);const k=clay('#33231D',{rim:0});for(const s of[-1,1])S.ball(.06,k,[.2*s,.1,.76],{to:q.skirt,cast:false});S.cone(.09,.16,clay('#F39A3E'),[0,-.02,.84],{to:q.skirt,r:[PI/2,0,0]});for(const a of[q.armL,q.armR])if(a)S.ball(1,m,[0,-.12,0],{to:a,s:[.2,.3,.16]})}},
  {n:['초록 개구리 드레스','green frog dress'],c:'#6CC070',b(q,m){bodice(q,m);bell(q,m);around(q,8,.98,-.6,g=>S.ball(1,clay('#A8DD9A'),[0,0,0],{to:g,s:[.3,.16,.08]}));const k=clay('#33231D',{rim:0});for(const s of[-1,1]){S.ball(.17,m,[.24*s,.38,.38],{to:q.skirt});S.ball(.09,clay('#FFFDF7'),[.24*s,.4,.51],{to:q.skirt,cast:false});S.ball(.05,k,[.24*s,.4,.58],{to:q.skirt,cast:false})}S.arc(.17,.025,PI,k,[0,.1,.68],{to:q.skirt,r:[-.35,0,PI],cast:false});sleeves(q,m,.18)}},
  {n:['파란 바다 드레스','blue sea dress'],c:'#57A8E8',b(q,m){bodice(q,m);long(q,m);for(let k=0;k<3;k++)around(q,12,.62+k*.17,-.16-k*.33,(g,i)=>S.arc(.13,.04,PI,clay('#FFFDF7'),[0,0,.02],{to:g,cast:false}),k*.5);around(q,4,.86,-.72,(g,i)=>{const c=clay(['#F8953F','#FBD23F'][i%2]);S.ball(1,c,[0,0,.05],{to:g,s:[.13,.09,.05]});S.cone(.07,.11,c,[-.15,0,.05],{to:g,r:[0,0,-PI/2]})},.4);sleeves(q,m)}},
  {n:['남색 별밤 드레스','indigo star dress'],c:'gt#4A5FB5',b(q,m){bodice(q,m);long(q,m);around(q,9,.98,-.9,g=>S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBE08C',{glow:'#8A6200',glowI:.6}),[0,0,.06],{to:g,s:.13}));belt(q,gold());sleeves(q,m)}},
  {n:['보라 포도 드레스','purple grape dress'],c:'#A070D6',b(q,m){bodice(q,m);S.cyl(.4,.72,.95,m,[0,0,0],{to:q.skirt,s:[1,1,.88]});[[.46,.32,9],[.6,.1,11],[.72,-.14,13],[.78,-.4,14]].forEach(([r,y,n],k)=>around(q,n,r,y,(g,i)=>S.ball(.18,(i+k)%3?m:clay('#C3A0EA',{rough:.35}),[0,0,0],{to:g}),k*.5));around(q,5,.28,.5,g=>S.ball(1,clay('#7DB86B'),[0,0,.1],{to:g,s:[.13,.04,.2],r:[.4,0,0]}));sleeves(q,m)}},
  {n:['무지개 반짝이 드레스','rainbow sparkle dress'],c:'gR',b(q,m){bodice(q,m);long(q,m);hem(q,F('g#FFFDF8'),1.02,-1.02,20,.09);const w=bow('g#F58CB4');w.scale.setScalar(1.9);w.position.set(0,.45,-.38);q.dress.add(w);for(const a of[q.armL,q.armR])if(a)S.ball(.19,F('g#FFFDF8'),[0,-.05,0],{to:a})}},
  {n:['분홍 반짝이 발레복','pink sparkle tutu'],c:'g#F58CB4',b(q,m){bodice(q,m);tutu(q,m,F('g#FBD3E1'));if(q.legs)q.legs.forEach(l=>S.caps(.14,.72,clay('#FFF1F5'),[0,-.5,0],{to:l}));S.cookie('heart',s=>SHAPE.heart(s),.25,F('g#FFFDF8'),[0,.78,.3],{to:q.dress,s:.11})}},
  {n:['금빛 반짝이 드레스','gold sparkle dress'],c:'g#F7C948',b(q,m){bodice(q,m);bell(q,m);around(q,8,.62,.02,g=>S.ball(1,F('g#FFF0BF'),[0,0,0],{to:g,s:[.25,.12,.08]}));around(q,8,1,-.6,g=>S.ball(1,F('g#FFF0BF'),[0,0,0],{to:g,s:[.36,.14,.08]}),.5);pearls(q,'#FFFFFF',.96,.3,12,.05);sleeves(q,m,.2)}},
  {n:['눈꽃 드레스','snow dress'],c:'g#CFE8F8',b(q,m){bodice(q,m);long(q,m);const w=F('g#FFFDF8');around(q,7,.82,-.55,g=>{for(let i=0;i<3;i++)S.caps(.025,.26,w,[0,0,.05],{to:g,r:[0,0,i*PI/3],cast:false});S.ball(.05,w,[0,0,.07],{to:g,cast:false})});hem(q,clay('#FFFFFF',{rough:1}),1.02,-1,16,.14);for(let i=0;i<10;i++){const a=i/10*PI*2;S.ball(.09,clay('#FFFFFF',{rough:1}),[Math.cos(a)*.3,.94,Math.sin(a)*.26],{to:q.dress,cast:false})}sleeves(q,m)}},
  {n:['색동 한복','rainbow hanbok'],c:'#EE5F7B',b(q,m){lathe('hb',[[.34,.72],[.5,.5],[.9,-.2],[1.08,-.95],[1.02,-1]],m,q.skirt);const j=clay('#FBE38A');S.lathe('hbj',[[.37,.55],[.38,.8],[.32,.97],[.27,.97]],j,[0,0,0],{to:q.dress,s:[1,1,.86]});S.ring(.25,.045,clay('#FFFDF7'),[0,.98,0],{to:q.dress,r:[PI/2,0,0]});for(const a of[q.armL,q.armR])if(a){const s=a===q.armL?-1:1;C.RAIN.forEach((c,i)=>S.cyl(.15+i*.012,.155+i*.012,.1,clay(c[0]),[(.02+i*.029)*s,-.04-i*.088,0],{to:a,r:[0,0,.3*s]}))}S.caps(.045,.62,clay('#E0457F'),[.1,.42,.42],{to:q.dress,r:[-.1,0,.06],s:[1,1,.5]});S.caps(.045,.42,clay('#E0457F'),[.2,.5,.41],{to:q.dress,r:[-.1,0,.14],s:[1,1,.5]});S.ball(1,clay('#E0457F'),[.03,.74,.36],{to:q.dress,s:[.14,.06,.05]});hem(q,clay('#FBE38A'),1.06,-.94,22,.07)}},
  {n:['나비 드레스','butterfly dress'],c:'#A6DAF5',b(q,m){bodice(q,m);bell(q,m);around(q,7,.9,-.34,(g,i)=>{const c=F(['g#F58CB4','g#F7C948','g#B48AE8'][i%3]);for(const s of[-1,1]){S.ball(1,c,[.11*s,.05,.05],{to:g,s:[.12,.11,.03],r:[0,0,.4*s],cast:false});S.ball(1,c,[.09*s,-.09,.05],{to:g,s:[.085,.08,.03],cast:false})}S.caps(.022,.16,clay('#7A5238'),[0,0,.08],{to:g,cast:false})});sleeves(q,F('g#D9F0FB'),.2)}},
  {n:['물방울 드레스','polka dot dress'],c:'d#EE7C77',b(q,m){bodice(q,m);bell(q,m);hem(q,clay('#FFFDF7'),1.03,-.7,20,.09);sash(q,'#FFFDF7');sleeves(q,clay('#FFFDF7'),.18)}},
  {n:['하트 반짝이 드레스','heart sparkle dress'],c:'gh#EE6F92',b(q,m){bodice(q,m);S.ball(1,m,[0,-.08,0],{to:q.skirt,s:[.9,.66,.8]});hem(q,F('g#FFFDF8'),.68,-.56,16,.12);S.cookie('heart',s=>SHAPE.heart(s),.25,F('g#F7C948'),[0,.5,.4],{to:q.dress,s:.16});sleeves(q,m,.2)}},
  {n:['공작 드레스','peacock dress'],c:'g#2FA8A0',b(q,m){bodice(q,m);long(q,m);for(let k=0;k<3;k++)around(q,9,.66+k*.17,-.22-k*.32,g=>{S.ball(1,F('g#57A8E8'),[0,0,.03],{to:g,s:[.12,.17,.04],r:[-.4,0,0],cast:false});S.ball(1,F('g#F7C948'),[0,-.03,.07],{to:g,s:[.055,.07,.03],r:[-.4,0,0],cast:false})},k*.5);sleeves(q,m)}}
);
/* royal gowns: a pleated white under-skirt, an over-skirt that opens in front with bows, a jewel at the neck */
const opn=y=>Math.pow(Math.max(0,.42-y),.85)*.62+.02;
const over=(q,m,lace,top=.5,low=-.62)=>{const G=S.group([0,0,0],q.skirt),me=S.pleat('ov',[[.3,top],[.5,.3],[.86,-.1],[1.1,low+.12],[1.15,low]],m,[0,0,0],{to:G,s:[1,1,.88],folds:9,amp:.06,open:opn});m.side=TH.DoubleSide;
  /* lace along the opening */
  const p=me.geometry.attributes.position,K=26;for(const c of[0,132]){for(let i=1;i<=K;i++){const v=c*(K+1)+i;S.ball(.036,lace,[p.getX(v),p.getY(v),p.getZ(v)*.88+.012],{to:G,cast:false})}}return G};
const royal=(n,c,top,under,extra)=>({n,c,b(q,m){bodice(q,m);S.pleat('und',[[.3,.45],[.42,.3],[.74,-.3],[1.1,-1.02],[1.16,-1.08],[1.08,-1.09]],F(under),[0,0,0],{to:q.skirt,s:[1,1,.88],folds:15,amp:.045});over(q,m,clay('#FFFFFF',{rough:.4}));
  for(const s of[-1,1]){const w=bow(top);w.scale.setScalar(.72);w.position.set(.56*s,-.36,.84);w.rotation.y=.55*s;q.skirt.add(w);S.cookie('heart',v=>SHAPE.heart(v),.25,F('g'+top.slice(-7)),[.57*s,-.35,.93],{to:q.skirt,s:.07,r:[0,.55*s,0]})}
  for(let i=0;i<9;i++){const a=(i/8-.5)*1.9;S.ball(.05,clay('#FFFDF7',{rough:.12,env:1.5}),[Math.sin(a)*.345,.96-Math.cos(a)*.07,Math.cos(a)*.29],{to:q.dress,cast:false})}
  S.ball(1,clay(extra,{rough:.05,env:2}),[0,.8,.31],{to:q.dress,s:[.07,.09,.05]});const w=bow(top);w.scale.setScalar(.62);w.position.set(0,.44,.36);q.dress.add(w);
  for(const a of[q.armL,q.armR])if(a){for(let i=0;i<7;i++){const t=i/7*PI*2;S.ball(.095,m,[Math.cos(t)*.13,-.06,Math.sin(t)*.13],{to:a})}}}});
DRESS.push(royal(['분홍 장미 드레스','rose gown'],'g#F7A8C6','#EE6F92','#FFF4F7','#7ED9BE'),royal(['하늘 유리 드레스','sky glass gown'],'g#9CCDF2','#5C9FE0','#F2FAFF','#57A8E8'),royal(['보라 달빛 드레스','moonlit gown'],'g#BFA0EE','#8F6AD0','#F8F2FF','#F7C948'),royal(['금빛 여왕 드레스','golden gown'],'g#F9D776','#E59A3C','#FFFBEE','#EE5F7B'),royal(['민트 숲 드레스','forest gown'],'g#9FDDC6','#4DAF92','#F6FFFA','#F58CB4'),royal(['무지개 여왕 드레스','rainbow gown'],'gR','#F58CB4','#FFFDF8','#F7C948'));
const gold=()=>clay('#F6CB5C',{rough:.25,metal:.25,env:1});
const CROWN=[
  {n:['별 왕관','star crown'],b(q){const m=gold();S.ring(.36,.055,m,[0,.03,0],{to:q.crown,r:[PI/2,0,0]});for(let i=0;i<5;i++){const a=i/5*PI*2+PI/2;S.cone(.09,.26,m,[Math.cos(a)*.36,.16,Math.sin(a)*.36],{to:q.crown})}S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBE08C',{glow:'#8A6200',glowI:.6}),[0,.36,.36],{to:q.crown,s:.17})}},
  {n:['꽃 화관','flower crown'],b(q){S.ring(.46,.05,clay('#8CC57A'),[0,-.06,.02],{to:q.crown,r:[PI/2,0,0]});['#F7A6AE','#FFFDF7','#FBD35E','#C9B5F0','#F9C79A','#F7A6AE','#FFFDF7','#C9B5F0'].forEach((c,i)=>{const a=i/8*PI*2,f=C.flower(c,.85);f.children[0].visible=false;f.position.set(Math.cos(a)*.46,-.36,Math.sin(a)*.46+.02);q.crown.add(f)})}},
  {n:['진주 띠','pearl tiara'],b(q){for(let i=0;i<13;i++){const t=i/12-.5;S.ball(.05+.045*(1-Math.abs(t)*2),clay('#FFFFFF',{rough:.12,env:1.4}),[Math.sin(t*2.6)*.6,.02+.16*(1-Math.abs(t)*2)-Math.abs(t)*.24,Math.cos(t*2.6)*.42],{to:q.crown})}S.ball(.1,clay('#8FC3E6',{rough:.1,env:1.4}),[0,.29,.42],{to:q.crown,s:[.8,1.2,.7]})}},
  {n:['토끼 귀 머리띠','bunny ears'],b(q){for(const s of[-1,1]){const e=S.group([.26*s,0,0],q.crown);e.rotation.z=-.22*s;S.caps(.11,.5,clay('#FFFFFF'),[0,.36,0],{to:e,s:[1,1,.6]});S.caps(.055,.38,clay('#FFC0CC'),[0,.36,.06],{to:e,s:[1,1,.5]})}S.arc(.7,.05,PI,clay('#FFFFFF'),[0,-.6,0],{to:q.crown})}},
  {n:['빨간 리본','red ribbon'],b(q){const w=bow('#E85F6B');w.scale.setScalar(1.55);w.position.set(0,.1,.16);q.crown.add(w)}},
  {n:['고깔과 베일','cone hat'],b(q){S.cone(.4,1.05,clay('#A9D3EF'),[0,.42,-.06],{to:q.crown,r:[-.16,0,0]});S.ring(.4,.06,clay('#FFFDF7'),[0,-.06,.02],{to:q.crown,r:[PI/2-.16,0,0]});S.ball(.09,clay('#FBE08C'),[0,.96,-.15],{to:q.crown});S.lathe('veil',[[.02,.7],[.16,.3],[.3,-.4],[.42,-1.1],[.4,-1.1]],clay('#FFFFFF',{alpha:.5,side:TH.DoubleSide,rough:.4}),[0,.28,-.55],{to:q.crown,s:[1,1,.4]})}}
];
CROWN.push(
  {n:['보석 왕관','jewel crown'],b(q){const m=C.fab('g#F7C948');S.cyl(.4,.36,.2,m,[0,.06,0],{to:q.crown});for(let i=0;i<7;i++){const a=i/7*PI*2+PI/2;S.cone(.1,.32,m,[Math.cos(a)*.36,.3,Math.sin(a)*.36],{to:q.crown});S.ball(.065,clay(C.RAIN[i][0],{rough:.08,env:1.6}),[Math.cos(a)*.37,.49,Math.sin(a)*.37],{to:q.crown});S.ball(.055,clay(C.RAIN[i][0],{rough:.08,env:1.6}),[Math.cos(a)*.42,.06,Math.sin(a)*.42],{to:q.crown,cast:false})}}},
  {n:['무지개 머리띠','rainbow band'],b(q){C.RAIN.forEach((c,i)=>S.arc(.86-i*.055,.034,PI,clay(c[0]),[0,-.36,.0],{to:q.crown}));for(const s of[-1,1])for(let i=0;i<3;i++)S.ball(.13,clay('#FFFFFF',{rough:1}),[(.62+i*.09)*s,-.3+(i%2)*.1,.05],{to:q.crown})}},
  {n:['눈꽃 왕관','snow crown'],b(q){const m=C.fab('g#D3ECFA');S.ring(.4,.05,m,[0,.02,0],{to:q.crown,r:[PI/2,0,0]});for(let k=0;k<5;k++){const t=(k-2)*.5,h=S.group([Math.sin(t)*.4,.2+.14*(2-Math.abs(k-2)),Math.cos(t)*.4],q.crown);for(let i=0;i<3;i++)S.caps(.028,.2,m,[0,0,0],{to:h,r:[0,0,i*PI/3]})}}},
  {n:['반짝이 리본','sparkle ribbon'],b(q){const w=bow('g#F58CB4');w.scale.setScalar(1.6);w.position.set(0,.12,.16);q.crown.add(w)}},
  {n:['고양이 귀','cat ears'],b(q){const m=C.fab('g#B48AE8');for(const s of[-1,1]){S.cone(.19,.38,m,[.38*s,.16,0],{to:q.crown,r:[0,0,-.4*s],s:[1,1,.5]});S.cone(.1,.22,clay('#F9C6D8'),[.38*s,.14,.07],{to:q.crown,r:[0,0,-.4*s],s:[1,1,.4],cast:false})}S.arc(.72,.045,PI,m,[0,-.6,0],{to:q.crown})}},
  {n:['별똥별 머리띠','shooting stars'],b(q){S.arc(.72,.04,PI,gold(),[0,-.6,0],{to:q.crown});for(const s of[-1,1]){S.tube([[.2*s,.08,0],[.28*s,.35,0],[.42*s,.55,.04]],.018,gold(),{to:q.crown});S.cookie('star',v=>SHAPE.star(v),.25,C.fab(s<0?'g#F7C948':'g#8CCBF2'),[.44*s,.66,.05],{to:q.crown,s:.17})}}}
);
const both=(q,f)=>q.feet.forEach((s,i)=>f(s,i?1:-1));
const shoe=(s,m,k=1)=>{S.ball(1,m,[0,0,.05],{to:s,s:[.17*k,.125*k,.27*k]});S.box(.27*k,.06,.5*k,clay('#FFFDF7'),[0,-.1,.05],{to:s,round:.03})};
const SHOES=[
  {n:['리본 구두','ribbon shoes'],b(q){both(q,s=>{shoe(s,clay('#F592A8',{rough:.3}));const w=bow('#FFFDF7');w.scale.setScalar(.36);w.position.set(0,.1,.2);s.add(w)})}},
  {n:['젤리 구두','jelly shoes'],b(q){both(q,s=>shoe(s,clay('#7FE0CB',{alpha:.78,rough:.05,env:1.6})))}},
  {n:['노란 장화','yellow boots'],b(q){both(q,s=>{const m=clay('#FBD03F',{rough:.25});shoe(s,m,1.1);S.cyl(.19,.17,.42,m,[0,.2,-.04],{to:s});S.ring(.19,.035,clay('#F3B52E'),[0,.41,-.04],{to:s,r:[PI/2,0,0]})})}},
  {n:['토끼 슬리퍼','bunny slippers'],b(q){both(q,s=>{const m=clay('#FFFFFF',{rough:1});S.ball(1,m,[0,.02,.08],{to:s,s:[.22,.17,.32]});for(const e of[-1,1])S.caps(.04,.14,m,[.08*e,.22,.12],{to:s,r:[-.4,0,-.2*e]});for(const e of[-1,1])S.ball(.02,clay(C.INK),[.06*e,.08,.36],{to:s});S.ball(.025,clay('#F28CA0'),[0,.03,.4],{to:s})})}},
  {n:['발레 신발','ballet shoes'],b(q){both(q,s=>{const m=clay('#FFE1E6',{rough:.4});S.ball(1,m,[0,0,.05],{to:s,s:[.155,.115,.25]});for(const y of[.16,.28,.4])S.ring(.135,.018,m,[0,y,-.05],{to:s,r:[PI/2+(y*2-.5),.0,0]})})}},
  {n:['별 부츠','star boots'],b(q){both(q,s=>{const m=clay('#A98BE0',{rough:.35});shoe(s,m,1.08);S.cyl(.2,.165,.5,m,[0,.25,-.04],{to:s});S.cookie('star',q2=>SHAPE.star(q2),.25,clay('#FBE08C'),[0,.28,.14],{to:s,s:.1})})}}
];
SHOES.push(
  {n:['유리 구두','glass slippers'],b(q){both(q,s=>{shoe(s,clay('#DDF1FB',{alpha:.72,rough:.03,env:2}));S.cookie('heart',v=>SHAPE.heart(v),.25,C.fab('g#8CCBF2'),[0,.11,.22],{to:s,s:.07})})}},
  {n:['빨강 반짝이 구두','red sparkle shoes'],b(q){both(q,s=>{shoe(s,C.fab('g#EE4F5B'));const w=bow('g#EE4F5B');w.scale.setScalar(.36);w.position.set(0,.1,.2);s.add(w)})}},
  {n:['무지개 장화','rainbow boots'],b(q){both(q,s=>{shoe(s,clay(C.RAIN[6][0],{rough:.3}),1.1);C.RAIN.slice(0,6).reverse().forEach((c,i)=>S.cyl(.2,.2,.085,clay(c[0],{rough:.3}),[0,.09+i*.08,-.04],{to:s}))})}},
  {n:['분홍 반짝이 운동화','pink sparkle sneakers'],b(q){both(q,s=>{shoe(s,C.fab('g#F58CB4'),1.08);S.cyl(.16,.17,.16,C.fab('g#F58CB4'),[0,.13,-.05],{to:s});for(const y of[0,1])S.caps(.018,.16,clay('#FFFDF7'),[0,.12-y*.03,.12+y*.09],{to:s,r:[0,0,PI/2]})})}},
  {n:['꽃 샌들','flower sandals'],b(q){both(q,s=>{S.box(.3,.07,.56,clay('#D9A878'),[0,-.1,.05],{to:s,round:.03});S.arc(.16,.035,PI,clay('#A5E3CB'),[0,-.06,.14],{to:s});const f=C.flower('#F58CB4',.9);f.children[0].visible=false;f.position.set(0,-.27,.2);s.add(f)})}},
  {n:['금빛 부츠','gold boots'],b(q){both(q,s=>{const m=C.fab('g#F7C948');shoe(s,m,1.08);S.cyl(.2,.165,.5,m,[0,.25,-.04],{to:s});S.ring(.2,.05,clay('#FFFFFF',{rough:1}),[0,.5,-.04],{to:s,r:[PI/2,0,0]})})}}
);
const HAND=[
  {n:['별 지팡이','star wand'],b(q){S.cyl(.03,.03,1,clay('#FFFDF7'),[0,.25,0],{to:q.handR});S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBD35E',{glow:'#8A6200',glowI:.6}),[0,.9,0],{to:q.handR,s:.26});}},
  {n:['튤립 꽃다발','tulips'],b(q){[[-.13,'#F79A82'],[.02,'#FBD35E'],[.16,'#C9B5F0']].forEach(([x,c],i)=>{S.cyl(.02,.02,.5,clay('#8CC57A'),[x*.6,.15,.04*i],{to:q.handR,r:[0,0,-x]});S.lathe('tul',[[0,0],[.1,.03],[.13,.14],[.09,.28],[.05,.24]],clay(c),[x,.36,.04*i],{to:q.handR})});S.cone(.18,.36,clay('#FFFDF7'),[0,.05,.03],{to:q.handR,r:[PI,0,0]})}},
  {n:['조개 부채','shell fan'],b(q){for(let i=0;i<7;i++){const a=(i-3)*.27;S.ball(1,clay(i%2?'#FBC4CE':'#FDE3E4'),[Math.sin(a)*.34,.12+Math.cos(a)*.34,0],{to:q.handR,s:[.09,.32,.03],r:[0,0,-a]})}S.ball(.07,gold(),[0,.02,0],{to:q.handR})}},
  {n:['작은 종','little bell'],b(q){S.lathe('bell2',[[.27,0],[.25,.05],[.17,.16],[.14,.34],[.05,.42],[0,.42]],gold(),[0,-.1,0],{to:q.handR});S.ball(.07,gold(),[0,-.12,0],{to:q.handR});S.cyl(.045,.045,.2,clay('#E8766D'),[0,.4,0],{to:q.handR})}},
  {n:['비눗방울 막대','bubble wand'],b(q){S.cyl(.03,.03,.5,clay('#8FC3E6'),[0,.1,0],{to:q.handR});S.ring(.2,.035,clay('#8FC3E6'),[0,.54,0],{to:q.handR});S.ball(.17,clay('#EAF7FF',{alpha:.5,rough:.05,env:1.8}),[0,.54,0],{to:q.handR,s:[1,1,.4]})}},
  {n:['하트 풍선','heart balloon'],b(q){S.cyl(.012,.012,1.2,clay('#FFFDF7'),[.1,.6,0],{to:q.handR,r:[0,0,-.12]});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F0788C',{rough:.15,env:1}),[.2,1.6,0],{to:q.handR,s:[.42,.42,1]})}}
];
HAND.push(
  {n:['무지개 지팡이','rainbow wand'],b(q){C.RAIN.forEach((c,i)=>S.cyl(.045,.045,.14,clay(c[0]),[0,.72-i*.14,0],{to:q.handR}));S.cookie('heart',s=>SHAPE.heart(s),.25,C.fab('g#F7C948'),[0,1,0],{to:q.handR,s:.23})}},
  {n:['반짝이 가방','sparkle bag'],b(q){S.box(.5,.38,.2,C.fab('g#B48AE8'),[0,-.32,0],{to:q.handR,round:.1});S.arc(.17,.025,PI,gold(),[0,-.14,0],{to:q.handR});S.cookie('star',s=>SHAPE.star(s),.25,gold(),[0,-.3,.12],{to:q.handR,s:.09})}},
  {n:['무지개 사탕','rainbow lollipop'],b(q){S.cyl(.025,.025,.7,clay('#FFFDF7'),[0,.15,0],{to:q.handR});S.cyl(.27,.27,.07,clay('#FFFDF7',{rough:.2}),[0,.68,0],{to:q.handR,r:[PI/2,0,0]});C.RAIN.slice(0,5).forEach((c,i)=>S.ring(.25-i*.05,.028,clay(c[0],{rough:.15}),[0,.68,.03],{to:q.handR}))}},
  {n:['바람개비','pinwheel'],b(q){S.cyl(.025,.025,.9,clay('#D9A878'),[0,.2,0],{to:q.handR});for(let i=0;i<6;i++){const a=i/6*PI*2;S.ball(1,C.fab('g'+C.RAIN[i][0]),[Math.cos(a)*.19,.7+Math.sin(a)*.19,.05],{to:q.handR,s:[.17,.08,.03],r:[0,0,a+.5]})}S.ball(.05,gold(),[0,.7,.09],{to:q.handR})}}
);
const wing=(q,f)=>{for(const s of[-1,1]){const w=S.group([.1*s,0,-.02],q.back);w.rotation.y=.35*s;w.userData.wing=s;f(w,s)}};
const BACK=[
  {n:['나비 날개','butterfly wings'],b(q){wing(q,(w,s)=>{S.ball(1,clay('#FBDD74'),[.62*s,.36,0],{to:w,s:[.6,.5,.05],r:[0,0,.5*s]});S.ball(1,clay('#9CCBEA'),[.5*s,-.36,0],{to:w,s:[.44,.38,.05],r:[0,0,-.5*s]});S.ball(1,clay('#F79A82'),[.72*s,.42,.04],{to:w,s:[.2,.17,.04]});S.ball(1,clay('#FFFDF7'),[.56*s,-.38,.04],{to:w,s:[.15,.13,.04]})})}},
  {n:['요정 날개','fairy wings'],b(q){const m=clay('#D6F3EE',{alpha:.6,rough:.05,env:1.7,side:TH.DoubleSide});wing(q,(w,s)=>{S.ball(1,m,[.6*s,.5,0],{to:w,s:[.26,.78,.03],r:[0,0,-.8*s]});S.ball(1,m,[.55*s,-.14,0],{to:w,s:[.2,.58,.03],r:[0,0,-1.6*s]})})}},
  {n:['깃털 날개','feather wings'],b(q){const m=clay('#FFFFFF',{rough:.9});wing(q,(w,s)=>{for(let k=0;k<3;k++)for(let i=0;i<5-k;i++)S.ball(1,m,[(.3+i*.24)*s,.42-k*.22-i*.05+Math.sin(i*.8)*.16,-.02+k*.03],{to:w,s:[.13,.32,.05],r:[0,0,(.35+i*.14)*s]})})}},
  {n:['무지개 망토','rainbow cape'],b(q){const cs=['#F7A6AE','#F9C79A','#FBE39A','#B4DDAE','#AFD5F0','#C9B5F0'];cs.forEach((c,i)=>{const a=(i-2.5)*.2;S.caps(.14,1.75,clay(c),[Math.sin(a)*.95,-.82,-.12-Math.cos(a)*.12],{to:q.back,s:[1,1,.4],r:[.1,0,a*.55]})});S.ball(.09,gold(),[0,.3,.55],{to:q.back});S.arc(.33,.05,PI*2,gold(),[0,.27,.24],{to:q.back,r:[PI/2,0,0]})}},
  {n:['달밤 망토','moon cape'],b(q){S.lathe('cape',[[.3,.32],[.44,.0],[.62,-.8],[.86,-1.72],[.83,-1.74]],clay('#7C80C4',{side:TH.DoubleSide}),[0,0,.02],{to:q.back,s:[1.06,1,.42]});for(let i=0;i<12;i++){const y=-.1-(i%6)*.27,x=(i<6?-1:1)*(.16+((i*7)%5)*.08);S.ball(.045,clay('#FFF0A8',{glow:'#A07A00',glowI:.8}),[x,y,-.22+y*.08],{to:q.back,cast:false});S.ball(.045,clay('#FFF0A8',{glow:'#A07A00',glowI:.8}),[(x<0?-1:1)*(.46-y*.26),y,.0],{to:q.back,cast:false})}S.ring(.32,.05,gold(),[0,.3,.24],{to:q.back,r:[PI/2,0,0]})}},
  {n:['구름 망토','cloud cape'],b(q){const m=clay('#FFFFFF',{rough:.95});for(let i=0;i<12;i++){const a=i/12*PI*2;S.ball(.19+(i%2)*.04,m,[Math.cos(a)*.42,.18,.26+Math.sin(a)*.36],{to:q.back})}for(let i=0;i<5;i++)S.ball(.22,m,[(i-2)*.22,-.12,-.02],{to:q.back})}}
];
BACK.push(
  {n:['무지개 날개','rainbow wings'],b(q){wing(q,(w,s)=>{C.RAIN.forEach((c,i)=>S.ball(1,C.fab('g'+c[0]),[(.5+.12*Math.sin(i*.5))*s,.66-i*.21,-.01*i],{to:w,s:[.56-Math.abs(i-2)*.055,.13,.04],r:[0,0,(.75-i*.23)*s]}))})}},
  {n:['반짝이 날개','sparkle wings'],b(q){wing(q,(w,s)=>{S.ball(1,C.fab('g#F58CB4'),[.6*s,.4,0],{to:w,s:[.6,.48,.05],r:[0,0,.5*s]});S.ball(1,C.fab('g#CDB4F2'),[.48*s,-.32,0],{to:w,s:[.42,.36,.05],r:[0,0,-.5*s]});S.cookie('heart',v=>SHAPE.heart(v),.25,C.fab('g#FFFDF8'),[.64*s,.42,.05],{to:w,s:[.18,.18,.12]})})}},
  {n:['금빛 망토','gold cape'],b(q){S.lathe('cape',[[.3,.32],[.44,.0],[.62,-.8],[.86,-1.72],[.83,-1.74]],C.fab('g#F7C948'),[0,0,-.05],{to:q.back,s:[1.06,1,.42]});for(let i=0;i<12;i++){const a=i/12*PI*2;S.ball(.13,clay('#FFFFFF',{rough:1}),[Math.cos(a)*.38,.24,.24+Math.sin(a)*.33],{to:q.back})}}},
  {n:['큰 반짝이 리본','big sparkle bow'],b(q){const w=bow('g#EE6F92');w.scale.setScalar(3.1);w.position.set(0,-.1,-.12);q.back.add(w)}}
);
const HAIRC=['#6B4634','#3F2F2C','#C98A4B','#E8B45C','#B5533C'];
/* fine strands and a soft shine, multiplied into any hair colour */
const strand=()=>tex('strand',256,256,(x,w,h)=>{x.fillStyle='#EDE6E2';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const a=(i*61.8)%w,l=(i*37)%100/100;x.strokeStyle=l<.5?`rgba(90,60,60,${.05+l*.2})`:`rgba(255,255,255,${(l-.4)*.7})`;x.lineWidth=1+l*3.4;x.beginPath();x.moveTo(a,-5);x.bezierCurveTo(a+5,h*.3,a-5,h*.65,a+2,h+5);x.stroke()}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(.12,'rgba(255,255,255,0)');g.addColorStop(.27,'rgba(255,255,255,.55)');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(80,50,60,0)');g.addColorStop(1,'rgba(80,50,60,.28)');x.fillStyle=g;x.fillRect(0,0,w,h)});
/* the crown of the head and a side-swept fringe made of pointed locks */
const cap=(q,m)=>{S.ball(1,m,[0,.1,-.13],{to:q.hair,s:[.79,.76,.72]});
  const P=[.16,.8,.2];[[-.12,.6,.6,-.3,.4,.67,.19],[-.3,.6,.52,-.52,.27,.56,.2],[-.46,.5,.4,-.69,.08,.38,.19],[-.6,.36,.22,-.79,-.2,.2,.17],[.3,.62,.58,.42,.42,.6,.16],[.46,.52,.46,.62,.2,.45,.18],[.58,.38,.26,.77,-.12,.24,.17],[.02,.66,.62,-.1,.44,.7,.16]].forEach(([a,b,c,d,e,f,r])=>S.lock([P,[a,b,c],[(a+d)/2*1.04,(b+e)/2,(c+f)/2*1.05],[d,e,f]],r,m,{to:q.hair,root:.7,tip:.12,flat:.5,n:12}));
  /* 얼굴선을 부드럽게 감싸는 옆머리 */
  S.lock([[.12,.8,.24],[.46,.62,.47],[.655,.28,.4],[.73,-.08,.24],[.72,-.42,.12]],.15,m,{to:q.hair,root:.75,tip:.25,flat:.75,n:26});S.lock([[.2,.8,.22],[-.14,.72,.52],[-.5,.46,.5],[-.69,.1,.34],[-.73,-.4,.12]],.16,m,{to:q.hair,root:.75,tip:.25,flat:.75,n:28})};
const waves=(q,m,n,len,r,curl=.1,spread=2.9)=>{for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*spread,x=Math.sin(a)*.66,z=-Math.cos(a)*.52-.04,k=1+.18*Math.sin(i*2.3),L=len*(1-.12*Math.abs(Math.sin(i*1.7))),s=Math.sign(x)||1;S.lock([[x*.8,.42,z*.9],[x*1.08,0,z*1.12],[x*(1.16+curl),-L*.35,z*1.05],[x*(1.06-curl*.4),-L*.66,z*1.12],[x*(1.2+curl*.8)+.05*s,-L*.88,z*1.0],[x*1.08,-L,z*.94+.06]],r*k,m,{to:q.hair,root:.7,tip:.14,n:22})}};
const HAIR=[
  {n:['긴 물결 머리','long wavy hair'],c:0,b(q,m){cap(q,m);waves(q,m,13,1.7,.21);for(const x of[-1,1])S.lock([[.66*x,.2,.24],[.78*x,-.25,.3],[.7*x,-.7,.32],[.86*x,-1.1,.3],[.76*x,-1.35,.34]],.13,m,{to:q.hair})}},
  {n:['동글 머리','two buns'],c:1,b(q,m){cap(q,m);for(const s of[-1,1]){S.ball(.33,m,[.56*s,.68,-.12],{to:q.hair});S.ring(.2,.05,clay('#F592A8'),[.47*s,.52,-.1],{to:q.hair,r:[PI/2,.7*s,0]})}}},
  {n:['땋은 머리','braid'],c:2,b(q,m){cap(q,m);for(let i=0;i<6;i++)S.ball(1,m,[.62-i*.0+Math.sin(i)*.03,-.35-i*.23,.22+i*.015],{to:q.hair,s:[.2-i*.012,.16,.18-i*.01],r:[0,0,i%2?.35:-.35]});S.ball(.1,clay('#8FC3E6'),[.64,-1.68,.3],{to:q.hair});S.ball(1,m,[.64,-1.84,.3],{to:q.hair,s:[.12,.15,.11]})}},
  {n:['높이 묶은 머리','ponytail'],c:3,b(q,m){cap(q,m);S.ring(.17,.07,clay('#E8766D'),[0,.66,-.52],{to:q.hair,r:[.9,0,0]});for(let i=0;i<7;i++){const x=(i-3)*.1;S.lock([[x*.3,.68,-.55],[x*1.4,.95,-.85],[x*2.3,.45,-1.18],[x*2.6,-.25,-1.05],[x*2.1+.08,-.8,-1.12],[x*2.6,-1.15,-.98]],.2,m,{to:q.hair,tip:.12})}}},
  {n:['단발머리','bob hair'],c:4,b(q,m){cap(q,m);S.lathe('bob',[[.62,.1],[.8,-.1],[.84,-.42],[.74,-.62],[.66,-.6],[.7,-.3]],m,[0,.02,-.17],{to:q.hair,s:[1,1,.8]});}}
];
HAIR.push(
  {n:['무지개 머리','rainbow hair'],c:'g#F7A8C6',b(q,m){cap(q,m);const rc=i=>{const h=C.fab(new Array(1).fill(C.RAIN[i%7][0])[0],{own:1,rough:.45});h.map=strand();return h},cs=C.RAIN.map((_,i)=>rc(i));for(let k=0;k<2;k++)for(let i=0;i<14;i++){const a=(i/13-.5)*2.9,x=Math.sin(a)*(k?.6:.68),z=-Math.cos(a)*(k?.42:.54)-.04,s=Math.sign(x)||1,L=(k?1.35:1.75)*(1-.1*Math.abs(Math.sin(i*1.7)));S.lock([[x*.8,.4,z*.9],[x*1.08,0,z*1.12],[x*1.26,-L*.35,z*1.05],[x*1.04,-L*.66,z*1.12],[x*1.3+.05*s,-L*.88,z],[x*1.1,-L,z*.94+.06]],.17,cs[(i+k*3)%7],{to:q.hair,root:.7,tip:.14,n:22})}
    [[-.12,.62,.6,-.32,.42,.66],[-.3,.62,.52,-.54,.28,.55],[-.46,.52,.4,-.71,.09,.38],[.3,.64,.58,.44,.43,.6],[.46,.54,.46,.64,.2,.45]].forEach(([a,b,c,d,e,f],i)=>S.lock([[.16,.82,.22],[a,b,c],[(a+d)/2*1.05,(b+e)/2,(c+f)/2*1.06],[d,e,f]],.1,cs[i],{to:q.hair,root:.6,tip:.12,flat:.5,n:12}))}},
  {n:['양갈래 머리','pigtails'],c:'#8A5638',b(q,m){cap(q,m);for(const s of[-1,1]){S.ring(.13,.06,C.fab('g#F58CB4'),[.74*s,.2,-.12],{to:q.hair,r:[0,PI/2,0]});for(let i=0;i<5;i++){const z=(i-2)*.11;S.lock([[.72*s,.2,-.12],[1.06*s,.3,-.12+z],[1.24*s,-.2,-.08+z*1.6],[1.06*s,-.62,-.05+z*1.4],[1.24*s,-.98,.02+z]],.19,m,{to:q.hair,tip:.12})}}}},
  {n:['분홍 솜사탕 머리','cotton candy hair'],c:'#F7A8C6',b(q,m){cap(q,m);for(let i=0;i<16;i++){const a=i*2.4,y=.75-(i/16)*1.15,rr=.62+.22*Math.sin(i/16*PI);const z=Math.sin(a)*rr*.75-.3;if(z>.1&&y<.5)continue;S.ball(.3,m,[Math.cos(a)*rr,y,z],{to:q.hair})}}},
  {n:['공주 올림머리','princess updo'],c:'#E8B45C',b(q,m){cap(q,m);for(let i=0;i<9;i++){const a=i/9*PI*2;S.lock([[Math.cos(a)*.3,.6,-.22+Math.sin(a)*.28],[Math.cos(a+.6)*.44,.84,-.22+Math.sin(a+.6)*.42],[Math.cos(a+1.4)*.26,1.08,-.22+Math.sin(a+1.4)*.24],[0,1.1,-.22]],.2,m,{to:q.hair})}S.ring(.36,.05,C.fab('g#F7C948'),[0,.64,-.2],{to:q.hair,r:[PI/2-.15,0,0]});for(const s of[-1,1])S.lock([[.64*s,.2,.24],[.78*s,-.2,.28],[.64*s,-.5,.3],[.8*s,-.85,.26],[.7*s,-1,.3]],.1,m,{to:q.hair})}}
);
const CAT=[['dress',DRESS,['드레스','Dresses']],['hair',HAIR,['머리','Hair']],['shoes',SHOES,['신발','Shoes']],['crown',CROWN,['왕관','Crowns']],['hand',HAND,['손에 드는 것','In her hand']],['back',BACK,['날개','Wings']]];

/* build a piece on sockets, return {els, mat} so it can be taken off again */
function wear(q,cat,def,color){
  const before=new Set();const roots=[q.dress,q.skirt,q.armL,q.armR,q.hair,q.crown,q.back,q.handR,...(q.legs||[]),...(q.feet||[])].filter(Boolean);roots.forEach(r=>r.children.forEach(c=>before.add(c)));
  const mat=cat==='dress'?C.fab(color||def.c,{own:1,rough:.6}):cat==='hair'?C.fab(color||(typeof def.c==='string'?def.c:HAIRC[def.c]),{own:1,rough:.5}):null;if(cat==='hair'&&!mat.map){mat.map=strand();mat.needsUpdate=true}def.b(q,mat);
  const els=[];roots.forEach(r=>r.children.forEach(c=>{if(!before.has(c))els.push(c)}));const w={els,mat,def,cat,ref:cat==='hair'?q.hair:q.dress};if(mat&&/R$/.test(mat.userData.spec))C.rain(mat,w.ref,els);return w;
}
/* change only the cloth of something she already wears */
function refab(w,spec){const m=C.fab(spec,{own:1,rough:.6});if(w.cat==='hair'&&!m.map)m.map=strand();w.els.forEach(e=>e.traverse(o=>{if(o.material===w.mat)o.material=m}));w.mat=m;if(/R$/.test(spec))C.rain(m,w.ref,w.els);return m}
/* a copy to look at on the stand, centred at 0 */
function display(cat,def,color){
  const o=new TH.Group(),h=new TH.Group();o.add(h);const G=()=>{const x=new TH.Group();h.add(x);return x};
  const q={dress:G(),crown:G(),back:G(),handR:G(),hair:G(),feet:[G(),G()]};q.skirt=q.dress;
  if(cat==='dress'){q.armL=G();q.armR=G();q.armL.position.set(-.31,.93,0);q.armR.position.set(.31,.93,0)}
  q.feet[0].position.x=-.24;q.feet[1].position.x=.24;const w=wear(q,cat,def,color);
  const [y,k]={dress:[.1,1],hair:[.15,1.05],shoes:[-.1,1.9],crown:[-.15,1.45],hand:[-.35,1.25],back:[.35,.85]}[cat];h.position.y=y;h.scale.setScalar(k);o.userData.w=w;return o;
}
/* where each piece goes on a doll (d.q) */
function sockets(d){d.skirt=S.group([0,0,0],d.socket.dress);d.q={dress:d.socket.dress,skirt:d.skirt,armL:d.armL,armR:d.armR,hair:d.socket.hair,crown:d.socket.crown,back:d.socket.back,handR:d.socket.handR,legs:d.legs,feet:d.socket.feet};return d}
M.P3={sockets,DRESS,HAIR,SHOES,CROWN,HAND,BACK,CAT,wear,refab,display,bow};

T.game('princess3d',{name:'공주 옷방',en:'Princess room',max:5,look:{sky:['#F1DDEB','#FBF3EA'],top:0xFFF6FB,ground:0xF0D0D8},
  build(g){
    g.roomG=S.group([0,0,0],g.scene);const r=C.room(g,{stripe:['#F8E4EC','#F4D8E4'],floor:['#EBCFB4','#E4C4A6'],lower:'#FFF6F2',lowerH:1.2,z:-4.6});g.roomG.add(r);
    C.windowBox(g.roomG,[-.9,5.9,-4.4],{w:2.6,h:2.8,night:true,curtain:'#E9A9C0'});
    S.cyl(2.1,2.25,.34,clay('#FFFDF7',{rough:.4}),[-.9,.17,0],{to:g.roomG});S.ring(2.12,.1,gold(),[-.9,.34,0],{to:g.roomG,r:[PI/2,0,0]});
    /* the big mirror */
    const mir=g.mirror=S.group([-5.6,2.7,-2.8],g.roomG);mir.rotation.y=.5;S.ball(1,gold(),[0,0,-.06],{to:mir,s:[1.3,2.1,.12]});S.ball(1,clay('#E4F1F6',{rough:.03,env:1.6,rim:.1}),[0,0,0],{to:mir,s:[1.12,1.9,.12]});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F592A8'),[0,2.15,.1],{to:mir,s:.32});S.caps(.12,3.6,gold(),[0,-1.4,-.4],{to:mir,r:[.2,0,0]});
    g.react(mir,()=>{snd.sparkle();g.puff('spark',mir,{n:6,spread:.9,size:.1})});
    g.doll=C.doll(g,{at:[-.9,.36,0],s:1.22});const d=g.doll;sockets(d);
    d.on={};g.toto=C.animal(g,'bunny',{at:[-3.7,0,.9],s:.66,ry:.5});
    /* skirts and wings follow a little late */
    let ry=0,vel=0;g.upd.add((dt,t)=>{const w=d.root.rotation.y-ry;ry=d.root.rotation.y;vel=lerp(vel,clamp(w/dt,-8,8),.12);d.skirt.rotation.y=-vel*.05;const f=1+Math.min(.14,Math.abs(vel)*.025);d.skirt.scale.set(f,1-(f-1)*.6,f);d.socket.hair.rotation.y=-vel*.03;d.socket.back.children.forEach(c=>{if(c.userData.wing)c.rotation.y=c.userData.wing*(.35+Math.sin(t*(d.dancing?7:2.4))*(d.dancing?.4:.14))})});
    g.view([1.2,4.6,17.4],[1.1,3,0],0);
  },
  async play(g,lv){
    const d=g.doll;d.mood('idle');
    /* start hair so she is not bald: brown bob in her own colour; any hair can replace it */
    put('hair',HAIR[Math.random()*HAIR.length|0],true);
    const OUT=M.OUT,place=OUT?OUT.pick():'ball',hi=OUT?OUT.PL[place].hi:['무도회 가자! 뭐 입을까?',"Let's go to the ball!"];d.mood('happy');d.wave(1);await g.tell(hi[0],hi[1],1.6);d.spin(.9);d.mood('idle');
    const shiny=d=>/반짝|무지개|보석|유리|금빛|별|눈꽃/.test(d.n[0]),mixUp=l=>{const a=l.slice().sort(()=>Math.random()-.5),s=a.filter(shiny),o=a.filter(x=>!shiny(x)),r=[];while(s.length||o.length){for(const q of[s,o,o])if(q.length)r.push(q.shift())}return r};
    const cloth=l=>l.map(f=>({spec:f[0],n:[f[1],f[2]]})),clean=l=>{const a=l.filter(f=>f[0]!=='gR').sort(()=>Math.random()-.5),r=l.filter(f=>f[0]==='gR');return[...r,...a]};
    let painted='dress',worn=0;
    /* new cloth on the dress (or the hair, if that was the last thing chosen). A rainbow comes line by line, with the name of every colour */
    async function dye(def){if(painted==='dress'&&!d.on.dress)put('dress',DRESS[0],true);const w=d.on[painted],v=def.spec;snd.squish();g.puff('spark',painted==='hair'?d.head:d.skirt,{n:12,spread:1,size:.13});const m=refab(w,v);d.spin(1);worn++;
      if(/R$/.test(v)){m.userData.uN.value=0;for(let i=0;i<7;i++){m.userData.uN.value=i+1;const c=C.RAIN[i];M.tone([523,587,659,698,784,880,988][i],.22,'triangle',.12);await g.tell(c[1]+'!',c[2]+'!',.62)}}
      g.say(def.n[0]+'!',def.n[1]+'!');snd.sparkle();d.mood('happy');await g.wait(.6)}
    function put(k,def,quiet,color){const old=d.on[k];if(old){old.els.forEach(e=>{const w=e;w.parent&&w.parent.remove(w)})}const w=wear(d.q,k,def,color);d.on[k]=w;if(k==='dress')d.slip.visible=false;
      w.els.forEach(e=>{const s=e.scale.clone();e.scale.multiplyScalar(.2);g.tw(e.scale,{x:s.x,y:s.y,z:s.z},.5,'back')});if(quiet)return;worn++;
      g.puff('spark',{dress:d.body,hair:d.head,shoes:d.legL,crown:d.socket.crown,hand:d.socket.handR,back:d.socket.back}[k],{n:9,spread:.8,size:.1,life:1.1});snd.sparkle()}
    /* ===== 한 번에 한 가지씩: 꾸밀 곳을 크게 보여 주고, 오른쪽 쟁반에서 고르고, 마음에 들면 초록 단추 ===== */
    const lens=g.cam;if(!lens.parent)g.scene.add(lens);const gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
    const near=(y,D,up=.2,d=1)=>{const x=-.9+.3*D*Math.tan(lens.fov*PI/360)*Math.max(1.2,lens.aspect);return g.view([x,y+up,D],[x,y,0],d)};
    const Z=8,HH=Z*Math.tan(lens.fov*PI/360),ZK=.42,tr=S.group([0,-.18*ZK,-Z*ZK],lens),flat=o=>{o.traverse(m=>{m.castShadow=false;m.receiveShadow=false});return o};tr.scale.setScalar(ZK);let off=3;
    const rr=(w,h,r)=>s=>{s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h)};
    S.cookie('traya',rr(.93,2,.4),.06,clay('#F59BC0',{rough:.35}),[0,0,-.75],{to:tr,cast:false});S.cookie('trayb',rr(.82,1.89,.32),.06,clay('#FBDCE8',{rough:.6}),[0,0,-.68],{to:tr,cast:false});
    const more=S.group([0,-1.6,-.2],tr);S.cyl(.24,.24,.12,clay('#F592A8',{rough:.35}),[0,0,0],{to:more,r:[PI/2,0,0]});S.cookie('chevd',s=>{s.moveTo(-.13,.05);s.lineTo(0,-.1);s.lineTo(.13,.05);s.closePath()},.05,clay('#FFFDF7'),[0,0,.1],{to:more});
    const ok=S.group([-1.5,-1.35,0],tr);S.cyl(.46,.46,.16,clay('#FFFDF7'),[0,0,-.04],{to:ok,r:[PI/2,0,0]});S.cyl(.39,.39,.2,clay('#4CC38A',{rough:.3,env:1.1}),[0,0,0],{to:ok,r:[PI/2,0,0]});S.caps(.055,.13,clay('#FFFFFF'),[-.11,-.03,.13],{to:ok,r:[0,0,.75]});S.caps(.055,.3,clay('#FFFFFF'),[.07,.04,.13],{to:ok,r:[0,0,-.65]});ok.visible=false;flat(tr);
    const live=g.every(dt=>{off=lerp(off,tr.open?0:3,Math.min(1,dt*7));tr.position.x=(HH*lens.aspect-1.08+off)*ZK;tr.visible=off<2.8;cells.forEach((c,i)=>{if(c.children[0]&&!c.st)c.children[0].rotation.y=Math.sin(g.t*.9+i)*.35});if(ok.visible)ok.rotation.z=Math.sin(g.t*3)*.08});
    let cells=[];
    const box=new TH.Box3(),v3=new V3(),fitIn=(o,k)=>{o.updateMatrixWorld(true);box.setFromObject(o);const z=box.getSize(v3.clone()),m=box.getCenter(new V3());const w=new TH.Group();o.position.sub(m);w.add(o);w.scale.setScalar(k/Math.max(z.x,z.y,.05));return w};
    const show=(list,mk,pg,cols)=>{const n=cols===2?8:3,N=Math.min(n,list.length);cells.forEach(c=>{tr.remove(c)});cells=[];for(let i=0;i<N;i++){const def=list[(pg*n+i)%list.length],c=S.group(cols===2?[i%2?.4:-.4,1.42-(i>>1)*.78,-.1]:[0,1.27-i*1.15,-.1],tr);c.def=def;c.add(fitIn(mk(def),cols===2?.6:.98));flat(c);g.pop(c,1,i*.05);cells.push(c)}more.visible=list.length>n};
    /* 지금 입은 드레스 색과 가장 가까운 것에 하트 */
    const HUE=c=>{const m=/#[0-9A-Fa-f]{6}/.exec(c||'');return m?new TH.Color(m[0]):null},far=(a,b)=>Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b);
    const advise=()=>{const w=d.on.dress;if(!w)return null;const c=HUE(w.mat&&w.mat.userData.spec)||HUE(w.def.c);let best=null,bd=1.2;cells.forEach(o=>{const h=HUE(o.def.c);if(!h||!c)return;const x=far(h,c);if(x<bd){bd=x;best=o}});if(best){const b=S.group([.42,.36,.3],best);b.scale.setScalar(.75);M.PT.badge(g,b,[0,0,0])}return best};
    let nth=0;
    async function choose(k,list,line,mk,cols){nth++;let pg=0,any=false;const go=()=>{show(list,mk,pg,cols);return cols===2||k==='dress'||k==='hair'?null:advise()};let rec=go();tr.open=true;await g.wait(.45);
      for(;;){const h=await g.tap([...cells,...(more.visible?[more]:[]),...(any?[ok]:[])],{near:cols===2?95:125,noname:1,among:any?null:cells,hint:any?ok:undefined,quiet:any&&nth>2,line:any?['마음에 들면 초록 단추를 콕!','Tap the green button if you like it!']:line});
        if(h===ok){g.squash(ok,.2);M.tone(784,.2,'triangle',.12);M.tone(1175,.3,'triangle',.1,.12);break}
        if(h===more){g.squash(more);pg++;snd.whoosh();rec=go();await g.wait(.25);continue}
        const def=h.def,o=h.children[0],good=h===rec;h.st=1;g.scene.attach(o);if(cols!==2)await M.PT.spot(g,o,[def.n[0]+'!'+(good?' 잘 어울려!':''),M.PT.cap(def.n[1])+'!'+(good?' A lovely match!':'')],false);
        const y={shoes:.7,hair:4.1,crown:4.8}[k]||2.4;await Promise.all([g.fly(o,[-.9,y,.9],.3,.3),g.tw(o.scale,{x:.05,y:.05,z:.05},.3,'in')]);g.scene.remove(o);
        if(def.spec){await dye(def)}else{if(k==='dress')painted=k;put(k,def);d.mood('wow');if(k==='dress'||k==='back')d.spin(1).then(()=>d.mood('happy'));else g.wait(.8).then(()=>d.mood('happy'));if(k==='hand')d.wave(1)}
        if(h.parent&&!h.children.length){const q=fitIn(mk(def),cols===2?.6:.98);h.add(flat(q));h.st=0;g.pop(h)}if(!any){any=true;ok.visible=true;g.pop(ok)}await g.wait(.5)}
      ok.visible=false;tr.open=false;worn++;await g.wait(.25)}
    /* 얼굴 가까이: 색을 고르고 붓으로 쓱쓱 */
    const pan=c=>{const o=new TH.Group();S.cyl(.5,.5,.16,clay('#F6CB5C',{rough:.25,metal:.3}),[0,0,0],{to:o,r:[PI/2,0,0]});S.cyl(.42,.42,.2,C.fab(c.spec),[0,0,0],{to:o,r:[PI/2,0,0]});return o};
    const COL=l=>l.map(([c,ko,en])=>({spec:c,n:[ko,en]})),hd=d.head;
    async function paint(k){nth++;const eye=k==='eye',list=COL(mixCol(eye));await near(3.86,5.1,.05,.9);d.look=null;show(list,pan,0,1);more.visible=false;tr.open=true;await g.wait(.4);
      const h=await g.tap(cells,{near:140,noname:1,line:eye?['눈은 무슨 색으로 칠할까?','What color for her eyes?']:['무슨 색 입술이 좋아?','Which lip color?']}),c=h.def;g.say(c.n[0]+'!',c.n[1]+'!');tr.open=false;const w=S.group([.75,3.15,1.7],g.scene);
      if(eye){S.caps(.045,.75,clay('#B48AE8',{rough:.3}),[.3,-.36,.08],{to:w,r:[0,0,.7]});S.ring(.09,.03,clay('#F6CB5C',{rough:.2,metal:.3}),[.09,-.1,.03],{to:w,r:[PI/2,0,.7]});S.ball(1,C.fab(c.spec),[0,0,0],{to:w,s:[.13,.15,.11],r:[0,0,.7]})}else{S.caps(.09,.3,clay('#5B4A62',{rough:.3}),[.2,-.24,0],{to:w,r:[0,0,.7]});S.cyl(.085,.085,.12,clay('#F6CB5C',{rough:.2}),[.07,-.08,0],{to:w,r:[0,0,.7]});S.caps(.07,.1,C.fab(c.spec),[0,0,0],{to:w,r:[0,0,.7]})}g.pop(w);await g.wait(.3);
      const G=S.group(eye?[0,0,0]:[0,-.27,.655],hd),m=C.fab(c.spec,{own:1,rough:.25});G.userData.mid=eye?[0,0,.62]:[0,0,.03];
      if(eye){(d.shade||[]).forEach(o=>hd.remove(o));d.shade=[G];const sh=[-1,1].map(s=>S.ball(1,m,[.272*s,.035,.555],{to:G,s:[.01,.01,.05],r:[0,.38*s,.1*s],cast:false}));await g.rub(G,1.8,{tool:w,toolOff:[.02,0,.25],radius:.42,line:['붓으로 쓱쓱, 눈을 칠하자!','Brush, brush! Paint her eyes!'],on:(q,k)=>{sh.forEach(b=>b.scale.set(.02+.165*k,.02+.17*k,.05));if(Math.random()<.25)g.puff('spark',q,{n:1,size:.07,v:[0,.6,.4]})}})}
      else{if(d.lip)hd.remove(d.lip);d.lip=G;for(const s of[-1,1])S.ball(1,m,[.05*s,.02,0],{to:G,s:[.075,.035,.03],r:[0,0,-.25*s],cast:false});S.ball(1,m,[0,-.025,0],{to:G,s:[.1,.04,.035],cast:false});G.scale.setScalar(.01);if(!d.lipOn){d.lipOn=1;g.every(()=>{d.smile.visible=false;d.mouth.visible=false})}await g.rub(hd,1.6,{tool:w,toolOff:[.02,0,.2],radius:.2,hint:G,line:['입술에 쓱쓱! 예쁘게 칠하자!','Paint the lips! Swish, swish!'],on:(q,k)=>{G.scale.setScalar(.3+.7*k)}})}
      gone(g,[w]);snd.sparkle();g.puff('star',G,{n:6,size:.1,spread:.4});d.mood('happy');await g.tell(eye?'눈이 반짝반짝!':'입술이 반짝반짝!',eye?'Sparkly eyes!':'Shiny lips!',.9);worn++}
    const mixCol=eye=>[...C.GLIT.filter(q=>/^g#/.test(q[0])).sort(()=>Math.random()-.5).slice(0,eye?2:1),...(eye?[['#B48AE8','보라','Purple'],['#6DB9EE','하늘색','Sky blue'],['#F58CB4','분홍','Pink']]:[['#E8616B','빨강','Red'],['#F2849E','분홍','Pink'],['#F0906A','주황','Orange']]).sort(()=>Math.random()-.5)].slice(0,3).sort(()=>Math.random()-.5);
    const LINE={hair:['어떤 머리가 좋을까?','Which hair?'],dress:['어떤 드레스를 입을까?','Which dress?'],shoes:['어떤 신발을 신을까?','Which shoes?'],crown:['머리에 무엇을 쓸까?','What goes on her head?'],hand:['손에 무엇을 들까?','What will she hold?'],back:['어떤 날개를 달까?','Which wings?'],glit:['어떤 반짝이 옷감이 좋을까?','Which sparkly cloth?'],color:['무슨 색 옷이 좋을까?','Which color?']},VIEW={hair:[3.75,8.2],crown:[4,8.2],shoes:[1.35,7,.9],dress:[2.75,12],glit:[2.6,11.5],color:[2.6,11.5],hand:[2.75,11.5],back:[2.8,12]};
    /* 단계마다 하는 일이 다름 */
    for(const k of [['hair','dress','crown','shoes'],['eye','dress','glit','back'],['hair','lip','dress','shoes','crown'],['eye','lip','hair','dress','color','hand'],['hair','eye','dress','shoes','crown','back']][lv-1]){
      if(k==='eye'||k==='lip'){await paint(k);continue}
      const V=VIEW[k];d.root.rotation.y=0;await near(V[0],V[1],V[2],.9);if(k==='glit')await choose(k,clean(cloth(C.GLIT).map(x=>[x.spec,...x.n])).map(f=>({spec:f[0],n:[f[1],f[2]]})),LINE[k],x=>swatch(x.spec),2);else if(k==='color')await choose(k,cloth(C.PAL),LINE[k],x=>swatch(x.spec),2);else await choose(k,mixUp(CAT.find(c=>c[0]===k)[1]),LINE[k],x=>display(k,x))}
    function swatch(v){const o=new TH.Group();S.ball(1,C.fab(v),[0,0,0],{to:o,s:[.68,.6,.4]});S.ball(1,C.fab(v),[0,.55,0],{to:o,s:[.24,.2,.2]});S.ring(.19,.05,clay('#FFFDF7'),[0,.45,0],{to:o,r:[PI/2,0,0]});return o}
    await near(2.75,12.4,.4,.9);live();lens.remove(tr);d.look=null;
    /* extras by level: paint, stamps, guests */
    if(!d.on.dress)put('dress',DRESS[0],true);
    if(lv===2||lv===4){const sh=S.group([2.3,2.2,1.4],g.scene);S.cyl(.42,.5,1,C.fab('g#B48AE8'),[0,0,0],{to:sh});S.ball(.44,gold(),[0,.52,0],{to:sh,s:[1,.55,1]});C.face(sh,.02,.49,.95);g.pop(sh);const w=d.on.dress,v=w.mat.userData.spec;if(v[0]!=='g')refab(w,'g'+v).userData.uG.value=0;const u=w.mat.userData.uG,u0=u.value;
      await g.rub(d.root,3,{tool:sh,toolOff:[.1,1,.7],hint:d.skirt,line:['톡톡, 반짝이 가루를 뿌리자!','Sprinkle the sparkles!'],on:(q,k)=>{sh.rotation.z=PI+Math.sin(g.t*14)*.25;u.value=lerp(u0,1.35,k);snd.squish();if(Math.random()<.3)g.puff(Math.random()<.5?'spark':'star',q,{n:1,size:.1,v:[0,-.8,.5]})}});g.tw(sh.position,{x:8,y:7},.6,'in');d.spin();snd.sparkle();await g.tell('반짝반짝!','Sparkle, sparkle!',1.1)}
    if(lv===3){const st=[['heart','하트','heart','#FFFDF7'],['star','별','star','#FBE08C'],['flower','꽃','flower','#FFD3DC']].map(([k,ko,en,c],i)=>{const o=S.group([1.5+i*1.25,1.9,1.2],g.scene);S.cyl(.42,.42,.22,clay('#E9BFA0'),[0,-.1,0],{to:o});S.caps(.13,.3,clay('#E9BFA0'),[0,.25,0],{to:o});S.cookie(k,s=>SHAPE[k](s),.25,clay(c),[0,-.05,.42],{to:o,s:.34});g.pop(o);return Object.assign(o,{k,ko,en,c})});
      const s=await g.tap(st,{line:['도장을 골라 봐!','Pick a stamp!']});g.say(s.ko+' 도장!',s.en+' stamp!');st.filter(x=>x!==s).forEach(x=>g.tw(x.position,{y:9},.7,'in'));g.floorStamps=st.filter(x=>x!==s).map(x=>[x.k,x.c]);
      for(let i=0;i<5;i++){await g.tap(d.root,{hint:d.skirt,quiet:i>0,near:300,line:['치마에 콕! 하나씩 찍자!','Tap the dress! One by one!']});const a=PI/2+[-.45,.4,0,-.05,-.8,.85,-.5,.5][i],y=[.02,-.12,-.42,.3,-.3,-.45,-.55,-.6][i];M.tone([523,587,659,784,880,1047,1175,1319][i],.16,'triangle',.1);const r=.62+(.5-y)*.42;const z=S.cookie(s.k,q=>SHAPE[s.k](q),.25,clay(s.c,{rough:.35}),[Math.cos(a)*r,y,Math.sin(a)*r*.92+.04],{to:d.skirt,s:.02,r:[-.3,PI/2-a,0]});d.on.dress.els.push(z);g.tw(z.scale,{x:.2,y:.2,z:.3},.35,'back');snd.plop();g.squash(d.skirt,.05)}
      g.scene.remove(s)}
    await g.tell('내가 다 골랐어! 가자!',"All dressed! Let's go!",1.5);
    /* ================= the ball ================= */
    const veil=g.sec.querySelector('.t3-veil');veil.classList.remove('off');await g.wait(.65);
    g.roomG.visible=false;const kept=()=>{try{M.store.set('mallang_3d_princess',Object.fromEntries(Object.entries(d.on).map(([k,w])=>[k,[CAT.find(c=>c[0]===k)[1].indexOf(w.def),w.mat?w.mat.userData.spec:0]])))}catch(e){}};
    if(place!=='ball'){await OUT.go(g,place,{d,toto:g.toto});kept();return}
    ballroom(g);d.root.position.set(0,.02,0);d.root.rotation.y=0;g.toto.root.position.set(-3,0,.4);g.toto.root.scale.setScalar(.8);g.toto.root.rotation.y=.4;g.view([0,4.4,14.5],[0,2.7,0],0);await g.wait(.25);veil.classList.add('off');g.view([0,3.9,11.6],[0,2.5,0],2);
    const guests=(lv>=5?['bear','cat','dog']:lv===4?['bear']:[]).map((k,i)=>{const a=C.animal(g,k,{at:[3+i*1.7,0,.2-i*.9],s:.78,ry:-.4});return a});
    if(guests.length){const gifts=[bow('#E85F6B'),display('crown',CROWN[0]),display('crown',CROWN[1])].slice(0,guests.length);gifts.forEach((o,i)=>{o.position.set(-5.2+i*.0,1.4+i*1.3,1.8);g.add(o);g.pop(o,1.1)});
      let left=guests.slice(),lg=gifts.slice(),n=0;while(left.length){const r=await g.drag(lg,left.map(a=>a.head),{near:200,quiet:n++>0,line:['친구도 꾸며 주자!','Dress up a friend!']});const a=left.find(x=>x.head===r.target);left=left.filter(x=>x!==a);lg=lg.filter(x=>x!==r.item);await g.fly(r.item,a.head.localToWorld(new V3(0,.98,.1)),.4,.5);a.head.attach(r.item);a.mood('happy');a.hop();snd.sparkle();if(n===1&&left.length===2){const b=left.shift(),o=lg.shift();await g.fly(o,b.head.localToWorld(new V3(0,.98,.1)),.5,1);b.head.attach(o);b.mood('happy');b.hop();snd.sparkle()}}
    }
    /* spin with the finger: every piece she wears gets its moment */
    d.mood('happy');d.dancing=false;const all=[g.toto,...guests];all.forEach(a=>{a.mood('happy');a.dance(true)});let sp=0;const cam=g.every(dt=>{sp=Math.max(0,sp-dt*2.4);d.root.rotation.y+=sp*dt;d.root.position.y=.02+Math.abs(Math.sin(g.t*5))*.1*(sp>.3?1:.3)});
    waltz(g);
    await g.rub(d.root,5,{hint:d.root,line:['빙글빙글, 춤추자!','Spin and dance!'],radius:1.4,on:(q,k,m)=>{sp=Math.min(7,sp+m*3.4+.05);if(Math.random()<.12)g.puff(['heart','star','spark'][Math.random()*3|0],q,{n:1,size:.15,life:1.6,v:[0,1.1,.5]})}});
    const on=d.on;if(on.hand&&on.hand.def===HAND[4])g.puff('bubble',d.socket.handR,{n:10,spread:.6,size:.3,life:2.6,v:[0,.8,.6],stagger:.1});if(on.back)g.tw(d.root.position,{y:.8},.8);
    await g.wait(1);cam();g.tw(d.root.rotation,{y:Math.round(d.root.rotation.y/(PI*2))*PI*2},.8);g.tw(d.root.position,{y:.02},.8);await d.wave(2);g.joy(new V3(0,4,1.5));
    /* the dress she wore stays in the village window */
    try{M.store.set('mallang_3d_princess',Object.fromEntries(Object.entries(on).map(([k,w])=>[k,[CAT.find(c=>c[0]===k)[1].indexOf(w.def),w.mat?w.mat.userData.spec:0]])))}catch(e){}
    await g.tell('정말 멋진 무도회였어!','What a lovely ball!',2.6);g.waltzStop&&g.waltzStop();
  }
});
/* ============================== 드레스 공방: 치마 + 윗옷 → 물감 항아리에 퐁당 → 장식 → 친구들과 무도회 ============================== */
const SKIRTS=[
  {n:['종 치마','bell skirt'],r:y=>.76-.46*y,b(q,m){bell(q,m);hem(q,m,1.0,-.68,16,.11)}},
  {n:['긴 치마','long skirt'],r:y=>.6-.47*y,b(q,m){long(q,m);hem(q,m,1.02,-1.02,18,.09)}},
  {n:['풍선 치마','balloon skirt'],r:y=>.96*Math.sqrt(Math.max(.2,1-Math.pow((y+.1)/.68,2))),b(q,m){S.ball(1,m,[0,-.1,0],{to:q.skirt,s:[.92,.68,.82]});hem(q,m,.68,-.6,14,.13)}},
  {n:['발레 치마','ballet skirt'],y:y=>.36+y*.3,r:y=>1.3-1.3*y,b(q,m){tutu(q,m,m)}},
  {n:['층층 치마','layer skirt'],r:y=>.86-.46*y,b(q,m){[[.5,.62,.42,.36],[.62,.82,.42,.02],[.78,1.02,.44,-.34]].forEach(([a,b,h,y])=>{S.cyl(a,b,h,m,[0,y,0],{to:q.skirt,s:[1,1,.88]});hem(q,m,b,y-h/2,14,.1)})}},
  {n:['꽃잎 치마','petal skirt'],r:y=>.86-.3*y,b(q,m){for(let k=0;k<2;k++)around(q,8,.55+k*.12,-.02-k*.2,g=>S.ball(1,m,[0,0,0],{to:g,s:[.3,.6,.13],r:[-.45,0,0]}),k*.5);S.ball(1,m,[0,.1,0],{to:q.skirt,s:[.5,.45,.45]})}}
];
const TOPS=[
  {n:['퐁퐁 소매','puffy sleeves'],b(q,m){bodice(q,m);sleeves(q,m,.21)}},
  {n:['날개 소매','flutter sleeves'],b(q,m){bodice(q,m);for(const a of[q.armL,q.armR])if(a)for(let i=0;i<3;i++)S.ball(1,m,[0,-.02-i*.09,0],{to:a,s:[.17+i*.045,.06,.16+i*.04]})}},
  {n:['꽃 목걸이 윗옷','flower top'],b(q,m){bodice(q,m);for(let i=0;i<9;i++){const a=i/9*PI*2;S.ball(.1,m,[Math.cos(a)*.31,.93,Math.sin(a)*.27],{to:q.dress})}}},
  {n:['긴 소매','long sleeves'],b(q,m){bodice(q,m);sleeves(q,m,.17);for(const a of[q.armL,q.armR])if(a){const s=a===q.armL?-1:1;S.cyl(.13,.19,.5,m,[.09*s,-.34,0],{to:a,r:[0,0,.3*s]})}}},
  {n:['리본 윗옷','ribbon top'],b(q,m){bodice(q,m);for(const s of[-1,1]){S.ball(1,m,[.15*s,.74,.32],{to:q.dress,s:[.15,.11,.07],r:[0,0,.3*s]});S.ball(.12,m,[.28*s,.96,0],{to:q.dress})}S.ball(.06,m,[0,.74,.36],{to:q.dress})}}
];
const DECO=[['heart','하트','hearts','#FFFDF7'],['star','별','stars','g#F7C948'],['flower','꽃','flowers','#FFD3DC'],['bow','리본','ribbons','g#F58CB4']];
const MIX={'0+2':['#F8953F','주황','Orange'],'0+4':['#A070D6','보라','Purple'],'2+4':['#6CC070','초록','Green']};
const mixOnce=a=>a.slice().sort(()=>Math.random()-.5);
function pot(v){const o=new TH.Group(),w=clay('#FFFDF7',{rough:.3});S.lathe('dyepot',[[.75,0],[1.12,.3],[1.2,.75],[1.02,1.12],[1.1,1.24],[.98,1.24],[.92,1.1]],w,[0,0,0],{to:o});S.ring(1.05,.09,gold(),[0,1.22,0],{to:o,r:[PI/2,0,0]});
  S.ball(1,C.fab(v,{rough:.15}),[0,1.14,0],{to:o,s:[.97,.26,.97]});[[-.75,.5],[-.45,.22],[.5,.3],[.8,.56]].forEach(([a,h],i)=>S.caps(.1,h,v==='gR'||v==='R'?C.fab('g'+C.RAIN[[0,2,3,6][i]][0]):C.fab(v,{rough:.15}),[Math.sin(a)*1.14,1.16-h/2,Math.cos(a)*1.14],{to:o}));C.face(o,.62,1.19,2);
  if(v==='gR'||v==='R')C.RAIN.forEach((c,i)=>S.ring(.9-i*.13,.08,C.fab((v[0]==='g'?'g':'')+c[0]),[0,1.18+i*.035,0],{to:o,r:[PI/2,0,0]}));return o}
T.game('dress3d',{name:'드레스 공방',en:'Dress workshop',max:5,look:{sky:['#DDEFF0','#FBF3EA'],top:0xFFF8F0,ground:0xE8D8CC},
  build(g){
    g.roomG=S.group([0,0,0],g.scene);const r=C.room(g,{stripe:['#BFE0DC','#B1D6D2'],floor:['#EBCFB4','#E4C4A6'],lower:'#FFF8F0',lowerH:1.2,z:-4.6});g.roomG.add(r);
    C.windowBox(g.roomG,[-4.9,5.4,-4.4],{w:2.6,h:2.6,curtain:'#F3B6C6'});
    /* spools of thread and rolls of cloth on the shelf: the seven colours in order */
    S.box(6.6,.2,.9,clay('#E3B889'),[3,5.6,-4.1],{to:g.roomG,round:.06});C.RAIN.forEach((c,i)=>{const o=S.group([.3+i*.9,5.7,-4],g.roomG);S.cyl(.3,.3,.56,clay(c[0],{rough:.8}),[0,.38,0],{to:o});for(const y of[.06,.7])S.cyl(.37,.37,.1,clay('#F1D3AC'),[0,y,0],{to:o});g.react(o,()=>{snd.plop();g.squash(o);M.say(c[1]+'!',c[2]+'!')})});
    g.toto=C.animal(g,'bunny',{at:[-4.9,0,1],s:.72,ry:.6});
    /* the dress stand */
    const st=g.st=S.group([-2.4,0,0],g.roomG);S.cyl(.9,1,.24,clay('#FFFDF7'),[0,.12,0],{to:st});S.ring(.92,.06,gold(),[0,.25,0],{to:st,r:[PI/2,0,0]});g.pole=S.cyl(.09,.09,1.9,gold(),[0,1.1,0],{to:st});
    const f=g.form=S.group([0,2.1,0],g.scene);f.position.x=-2.4;f.scale.setScalar(1.55);g.body=S.group([0,0,0],f);S.lathe('formt',[[.0,-.05],[.3,-.02],[.34,.12],[.26,.45],[.33,.78],[.29,.94],[.1,1.02],[.09,1.18],[0,1.2]],clay('#F1DCC6'),[0,0,0],{to:g.body,s:[1,1,.82]});S.ball(.12,gold(),[0,1.24,0],{to:g.body});
    const G=p=>S.group(p,f);g.q={dress:G([0,0,0]),armL:G([-.31,.93,0]),armR:G([.31,.93,0])};g.q.skirt=S.group([0,0,0],g.q.dress);
    g.view([.6,4.6,15.6],[.55,2.95,0],0);
  },
  async play(g,lv){
    const f=g.form;let sk=null,tp=null,deco=null,spec='#FFFDF8',now=null;
    const design={b(q,m){sk&&sk.b(q,m);tp&&tp.b(q,m);if(deco)deco.at.forEach(([a,y])=>one(q,a,y))}};
    const one=(q,a,y)=>{if(sk.y)y=sk.y(y);const r=sk.r(y),z=S.group([Math.cos(a)*r,y,Math.sin(a)*r*.9+.05],q.skirt);z.rotation.set(0,PI/2-a,0);if(deco.k==='bow'){const b=bow(deco.c);b.scale.setScalar(.5);z.add(b)}else S.cookie(deco.k,s=>SHAPE[deco.k](s),.25,C.fab(deco.c),[0,0,0],{to:z,s:[.16,.16,.3],r:[-.3,0,0]});return z};
    const off=w=>w&&w.els.forEach(e=>e.parent&&e.parent.remove(e));
    const sew=()=>{off(now);now=wear(g.q,'dress',design,spec)};
    /* white pieces to choose from, three at a time; the arrow brings others */
    async function choose(list,line,h){let l=mixOnce(list),shown=[];const next=S.group([6.5,1.35,1.8],g.scene);S.cyl(.55,.55,.2,clay('#FFFDF7'),[0,0,0],{to:next,r:[PI/2,0,0]});S.cookie('chev',s=>{s.moveTo(-.14,-.26);s.lineTo(.2,0);s.lineTo(-.14,.26);s.closePath()},.1,clay('#F592A8'),[0,0,.16],{to:next,s:1.15});g.pop(next);
      const fill=()=>{shown.forEach(o=>g.tw(o.position,{y:9},.3,'in').then(()=>g.scene.remove(o)));shown=l.slice(0,3).map((d,i)=>{const o=display('dress',{b:d.b,c:'#FFFDF8'});o.d=d;o.position.set(.7+i*(h===2.9?2.4:2.15),9,.6);g.scene.add(o);o.scale.setScalar(h===2.9?1.3:2);g.tw(o.position,{y:h},.55,'back',i*.09);return o});l=[...l.slice(3),...l.slice(0,3)]};fill();
      const st=g.every(()=>shown.forEach((o,i)=>{if(!o.userData.held)o.rotation.y=Math.sin(g.t*.9+i)*.4}));
      for(;;){const r=await g.drag(shown.slice(),f,{tapWorks:true,near:230,pick:90,also:[next],line});if(r.also){g.squash(next);snd.whoosh();fill();line=null;continue}
        st();const o=r.item;shown.filter(x=>x!==o).forEach(x=>g.tw(x.position,{y:9},.5,'in').then(()=>g.scene.remove(x)));g.tw(next.scale,{x:.01,y:.01,z:.01},.3).then(()=>g.scene.remove(next));await g.fly(o,f.position.clone().add(new V3(0,.4,1)),.4,.5);g.scene.remove(o);return o.d}}
    sk=await choose(SKIRTS,['치마를 골라 봐!','Pick a skirt!'],2.9);sew();g.squash(f,.1);g.puff('spark',f,{n:8,spread:1,size:.12});snd.sparkle();g.toto.clap();await g.tell(sk.n[0]+'!',sk.n[1]+'!',1);
    tp=await choose(TOPS,['윗옷도 골라 봐!','Now pick a top!'],1.7);sew();g.squash(f,.1);g.puff('spark',f,{n:8,spread:1,size:.12});snd.sparkle();g.toto.mood('happy');await g.tell('우와, 하얀 드레스다!','Wow, a white dress!',1.4);
    /* ---- the dye pots ---- */
    g.tw(g.st.position,{x:-9},.7,'in');g.body.visible=false;g.tw(f.scale,{x:1.35,y:1.35,z:1.35},.7);const HOME=new V3(.2,4.15,.4);const hang=S.group([0,1.05,0],f);S.arc(.42,.05,PI,gold(),[0,-.1,0],{to:hang});S.cyl(.03,.03,3,gold(),[0,1.8,0],{to:hang});g.tw(f.position,{x:HOME.x,y:HOME.y,z:HOME.z},.8);
    let pots=[];const setPots=async vs=>{pots.forEach(o=>g.tw(o.position,{y:-3},.35,'in').then(()=>g.scene.remove(o)));pots=vs.map((v,i)=>{const o=pot(v[0]);o.v=v;o.position.set(-3.9+i*3.4,-3,3);g.scene.add(o);g.tw(o.position,{y:.02},.5,'back',i*.1);return o});await g.wait(.6)};
    g.tw(g.toto.root.position,{x:-6},.4);
    const plain=mixOnce(C.PAL.slice(0,16).filter(c=>c[1]!=='하양')),glit=mixOnce(C.GLIT.filter(x=>/^g#/.test(x[0]))),rb=C.GLIT.filter(x=>/^g?R$/.test(x[0]));
    async function dip(o,v){const m0=v||o.v;await g.fly(f,new V3(o.position.x,4.6,2.7),.45,.4);await g.tw(f.position,{y:1.7},.45,'in');snd.squish();g.puff('drop',new V3(o.position.x,1.5,3.2),{n:10,spread:.8,size:.15,v:[0,2,.4]});g.squash(o,.1);f.visible=false;await g.wait(.35);spec=m0[0];sew();const rn=/R$/.test(spec);if(rn)now.mat.userData.uN.value=0;f.visible=true;snd.up();await g.tw(f.position,{y:4.6},.6,'out');await g.fly(f,HOME.clone(),.45,.2);
      if(rn){for(let i=0;i<7;i++){now.mat.userData.uN.value=i+1;const c=C.RAIN[i];M.tone([523,587,659,698,784,880,988][i],.22,'triangle',.12);await g.tell(c[1]+'!',c[2]+'!',.6)}}
      snd.sparkle();g.puff('spark',f,{n:9,spread:1,size:.12});return m0}
    const ask=(line,also=[],hint)=>g.drag(f,pots,{near:260,pick:150,line,hint,also:[...pots,...also]}).then(r=>r.also?r.item:r.target);
    if(lv>=2){ /* red, yellow, blue: two dips make a new colour */
      const ix=mixOnce([0,2,4]);await setPots(ix.map(i=>C.RAIN[i]));const a=await ask(['어디에 퐁당 할까?','Which pot? Dip it!']);const A=await dip(a);await g.tell(A[1]+'!',A[2]+'!',1);
      g.tw(a.position,{y:-3},.4,'in').then(()=>g.scene.remove(a));pots=pots.filter(x=>x!==a);const b=await ask(['또 퐁당! 무슨 색이 될까?','Dip again! What color comes?']);const ia=C.RAIN.indexOf(a.v),ib=C.RAIN.indexOf(b.v),M2=MIX[Math.min(ia,ib)+'+'+Math.max(ia,ib)];await dip(b,M2);g.toto.hop(2,.4);await g.tell(`${a.v[1]}, ${b.v[1]}, 짠! ${M2[1]}!`,`${a.v[2]} and ${b.v[2]} make ${M2[2]}!`,3)}
    /* free dipping: one plain, one sparkling, one more; the bell of the wardrobe (a friend waiting) ends it */
    const d=g.doll=C.doll(g,{at:[6.1,0,.6],s:1.02,ry:-.35});sockets(d);wear(d.q,'hair',HAIR[Math.random()*HAIR.length|0]);wear(d.q,'shoes',mixOnce(SHOES)[0]);d.root.visible=false;
    for(let n=0;n<5;n++){const t=n%2===0&&lv>=2||n===1?rb[n%2]:plain.pop();await setPots(mixOnce([plain.pop(),glit.pop()||plain.pop(),t]));if(n===1||(n===0&&lv>=2)){d.root.visible=true;g.pop(d.root,1.02);d.wave(1)}
      const o=await ask(n===0?['반짝이 물감이다! 퐁당!','Sparkly paint! Dip it!']:['또 물들일까? 다 됐으면 친구를 콕!','Again? Or tap your friend!'],d.root.visible?[d.root]:[],n>=2?d.root:null);if(o===d.root)break;const v=await dip(o);d.root.visible&&d.mood('wow');await g.tell(v[1]+'!',v[2]+'!',1)}
    pots.forEach(o=>g.tw(o.position,{y:-3},.4,'in').then(()=>g.scene.remove(o)));d.root.visible=true;d.mood('happy');
    /* ---- one decoration, two touches ---- */
    if(lv>=3){const c3=mixOnce(DECO).slice(0,3).map((c,i)=>{const o=S.group([-3.4+i*3.4,1.2,3],g.scene);S.cyl(.8,.8,.2,clay('#FFFDF7'),[0,0,-.1],{to:o,r:[PI/2,0,0]});if(c[0]==='bow'){const b=bow(c[3]);b.scale.setScalar(1.7);b.position.z=.15;o.add(b)}else S.cookie(c[0],s=>SHAPE[c[0]](s),.25,C.fab(c[3]==='#FFFDF7'?'g#F58CB4':c[3]),[0,0,.05],{to:o,s:.5});g.pop(o);o.c=c;return o});
      const p=await g.tap(c3,{line:['무엇을 달아 줄까?','What shall we add?']});c3.forEach(x=>g.tw(x.position,{y:-3},.4,'in').then(()=>g.scene.remove(x)));deco={k:p.c[0],c:p.c[3],at:[]};g.say(p.c[1]+'!',p.c[2]+'!');
      const spot=[[-.42,.0],[.42,-.05],[0,-.3],[-.75,-.38],[.75,-.4],[-.25,-.55],[.3,-.58],[PI,-.2]];for(let i=0;i<5;i++){await g.tap(f,{near:300,quiet:i>0,line:['드레스에 콕! 하나씩 달자!','Tap the dress! One by one!']});const at=[PI/2+spot[i][0],spot[i][1]];deco.at.push(at);const z=one(g.q,...at);now.els.push(z);z.scale.setScalar(.05);g.tw(z.scale,{x:1,y:1,z:1},.35,'back');M.tone([523,587,659,784,880,1047,1175,1319][i],.16,'triangle',.1);snd.plop()}await g.wait(.5)}
    /* ---- she puts it on ---- */
    g.tw(d.root.position,{x:3.4,z:1.6},.6);await g.wait(.5);await g.drag(f,d.root,{near:260,pick:160,line:['친구에게 입혀 주자!','Dress her up!']});hang.visible=false;await Promise.all([g.fly(f,d.root.position.clone().add(new V3(0,1.3,.4)),.4,.4),g.tw(f.scale,{x:.9,y:.9,z:.9},.4)]);f.visible=false;const w=wear(d.q,'dress',design,spec);d.slip.visible=false;d.socket.dress.scale.setScalar(.5);g.tw(d.socket.dress.scale,{x:1,y:1,z:1},.5,'back');wear(d.q,'crown',mixOnce(CROWN)[0]);d.mood('happy');snd.sparkle();g.puff('spark',d.body,{n:12,spread:1,size:.12});await d.spin(1);await g.tell('우와! 내가 만든 드레스!','Wow! My own dress!',1.8);
    /* ---- the ball: her two friends wear what the child made ---- */
    const veil=g.sec.querySelector('.t3-veil');veil.classList.remove('off');await g.wait(.65);g.roomG.visible=false;const place=M.OUT?M.OUT.pick():'ball';if(place==='ball')ballroom(g);d.root.position.set(0,.02,.8);d.root.rotation.y=0;d.root.scale.setScalar(1.12);g.toto.root.position.set(-4.2,0,1.5);g.toto.root.scale.setScalar(.6);g.toto.root.rotation.y=.5;
    const pals=[['#F6D3B4',-2.75],['#B47B55',2.75]].map(([c,x],i)=>{const a=C.doll(g,{at:[x,.02,-.6],s:.95,skin:c});sockets(a);wear(a.q,'hair',HAIR[[3,0,8,1][(i*2+(Math.random()*2|0))]]);wear(a.q,'dress',design,spec);wear(a.q,'shoes',SHOES[i*2]);wear(a.q,'crown',CROWN[(Math.random()*CROWN.length)|0]);a.slip.visible=false;a.mood('happy');return a});
    if(place!=='ball'){await M.OUT.go(g,place,{d,toto:g.toto,pals});return}
    S.cone(2.3,8,clay('#FFF4C8',{alpha:.16,rough:1,env:0,rim:0}),[0,4,.6],{to:g.scene,cast:false});
    g.view([0,4.4,14.8],[0,2.7,0],0);await g.wait(.25);veil.classList.add('off');g.view([0,3.9,13.6],[0,2.5,0],2);await g.tell('친구들도 똑같은 드레스야!','Matching dresses!',1.8);
    const all=[d,...pals];g.toto.mood('happy');g.toto.dance(true);let sp=0;const st=g.every(dt=>{sp=Math.max(0,sp-dt*2.4);all.forEach((a,i)=>{a.root.rotation.y+=sp*dt*(i===1?-1:1);a.root.position.y=.02+Math.abs(Math.sin(g.t*5+i))*.1*(sp>.3?1:.3)})});waltz(g);
    await g.rub(all.map(a=>a.root),5,{hint:d.root,line:['빙글빙글, 다 같이 춤추자!',"Spin! Let's all dance!"],radius:2.4,on:(q,k,m)=>{sp=Math.min(7,sp+m*3.4+.05);if(Math.random()<.14)g.puff(['heart','star','spark'][Math.random()*3|0],q,{n:1,size:.15,life:1.6,v:[0,1.1,.5]})}});
    await g.wait(.9);st();await Promise.all(all.map(a=>g.tw(a.root.rotation,{y:Math.round(a.root.rotation.y/(PI*2))*PI*2},.8)));all.forEach(a=>a.wave(2));g.joy(new V3(0,4,1.5));await g.tell('정말 멋진 무도회였어!','What a lovely ball!',2.6);g.waltzStop&&g.waltzStop();
  }
});
function ballroom(g){
  if(M.BG){g.scene.environmentIntensity=.5;M.BG.back(g,'hall',{z:-8,k:.62});M.BG.floor(g,'#F6DDE8','#E9C6DB');M.BG.rays(g,5,'#FFF1C8',{fan:1,a:.2,gap:3})}else{
  const r=C.room(g,{wall:'#8D83C9',floor:['#F0D6B8','#E9CBA9'],lower:'#F8EFE6',lowerH:1.1,z:-5.4,skirt:'#F6CB5C'});g.scene.environmentIntensity=.5;
  for(const x of[-6.6,-3.4,3.4,6.6]){S.cyl(.34,.4,7.4,clay('#FFF8EE',{rough:.4}),[x,3.7,-4.6],{to:g.scene});S.ring(.42,.12,gold(),[x,6.6,-4.6],{to:g.scene,r:[PI/2,0,0]});S.ring(.46,.14,gold(),[x,1.2,-4.6],{to:g.scene,r:[PI/2,0,0]})}
  C.windowBox(g.scene,[0,4.7,-5.2],{w:4.2,h:4.6,night:true,curtain:'#E58FA6',frame:'#F6CB5C'});}
  const ch=S.group([0,7.4,-1.5],g.scene);S.ring(1.4,.08,gold(),[0,0,0],{to:ch,r:[PI/2,0,0]});for(let i=0;i<8;i++){const a=i/8*PI*2;S.ball(.17,clay('#FFF3C9',{glow:'#FFDf9a',glowI:.7}),[Math.cos(a)*1.4,.22,Math.sin(a)*1.4],{to:ch,cast:false});S.ball(.08,clay('#EAF7FF',{alpha:.7,rough:.05,env:2}),[Math.cos(a)*1.4,-.25,Math.sin(a)*1.4],{to:ch,cast:false})}g.upd.add(()=>{ch.rotation.y=g.t*.12});
  S.cyl(4.2,4.2,.03,clay('#FFF6EA',{rough:.25,env:.8}),[0,.015,0],{to:g.scene,cast:false});S.ring(4.2,.05,gold(),[0,.03,0],{to:g.scene,r:[PI/2,0,0],cast:false});
  (g.floorStamps||[]).forEach(([k,c],j)=>{for(let i=0;i<8;i++){const a=(i+j*.5)/8*PI*2;S.cookie(k,s=>SHAPE[k](s),.25,clay(c),[Math.cos(a)*(3.4-j*.8),.0,Math.sin(a)*(3.4-j*.8)],{to:g.scene,s:[.24,.24,.2],r:[-PI/2,0,0],cast:false})}});
  /* seven balloons, the rainbow in its order: a touch says the colour */
  C.RAIN.forEach((c,i)=>{const x=(i-3)*1.75,b=S.group([x,6.3-Math.pow((i-3)/3,2)*1.5,-2.6],g.scene);S.ball(1,clay(c[0],{rough:.15,env:1}),[0,0,0],{to:b,s:[.52,.62,.52]});S.cone(.09,.12,clay(c[0]),[0,-.66,0],{to:b});S.cyl(.012,.012,2.2,clay('#FFFDF7'),[0,-1.8,0],{to:b,cast:false});g.react(b,()=>{snd.plop();g.squash(b);M.say(c[1]+'!',c[2]+'!')});const y=b.position.y;g.upd.add((dt,t)=>{b.position.y=y+Math.sin(t*.9+i)*.14})});
}
/* a small original waltz for the ball (3박자) */
function waltz(g){const N=[0,392,523,659,587,494,392,440,523,440,392,330,392,440,494,587,523,0,523,659,784,698,587,494,523,659,523,392,494,587,523,523,0];let i=0,left=0;const stop=g.every(dt=>{left-=dt;if(left>0)return;left+=.34;const f=N[i%N.length];if(f){M.tone(f,.42,'triangle',.075);M.tone(f*2,.2,'sine',.02)}if(i%3===0)M.tone([131,147,98,131][(i/3|0)%4],.5,'sine',.11);else M.tone([262,294,247,262][(i/3|0)%4],.18,'sine',.035);i++});g.waltzStop=stop}
})();
