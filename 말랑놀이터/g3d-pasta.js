/* 말랑 놀이터 3D 놀이 — 파스타 가게(pasta3d)
   진짜 순서 그대로: 면 고르기 → 보글보글 삶기 → 냉장고 재료 → 도마에서 썰기 → 소스 고르기 → 팬에서 버무리기 → 접시에 돌돌 → 치즈 솔솔 → 냠냠 */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C||!M.S5||!M.CUT||!M.PT)return;
const {S,SHAPE,clay,tex,TH,V3,snd,lerp,clamp}=T,{counter,guest,bite,NAME,TOP}=M.S5,{bake}=M.PT,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),G0=()=>new TH.Group();
const gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>o.parent&&o.parent.remove(o)));
const RB=['#F28C9A','#F9B36B','#FBDD78','#9FD492','#8FC7EE','#C0A2E8'];
/* ---------- 면 한 개 ---------- */
const bow=()=>T.geo('farf',()=>{const q=new TH.PlaneGeometry(1.1,.7,20,14),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),k=Math.min(1,Math.abs(x)/.42),e=.34+.66*Math.pow(k,.8);p.setY(i,y*e);p.setZ(i,Math.sin(y*16)*.075*(1-k*.75)+(Math.abs(x)>.48?Math.sin(y*46)*.018:0));p.setX(i,x+(Math.abs(x)>.48?Math.sign(x)*Math.sin(y*46)*.02:0))}q.computeVertexNormals();return q});
const ONE={
  spaghetti:(m,i)=>S.tube([[-.5,0,0],[-.2,.05,.08*(i%3-1)],[.2,-.03,.1],[.5,.02,0]],.035,m),
  penne:m=>{const o=G0();T.mesh(T.geo('penne',()=>{const q=new TH.CylinderGeometry(.13,.13,.66,18,1,true),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),e=1+.05*Math.cos(a*9);p.setY(i,p.getY(i)+x*.9);p.setX(i,x*e);p.setZ(i,z*e)}q.computeVertexNormals();return q}),m,[0,0,0],{to:o});T.mesh(T.geo('pennei',()=>{const q=new TH.CylinderGeometry(.1,.1,.6,14,1,true),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+p.getX(i)*.9);return q}),clay('#D9AE62',{rough:.6,side:TH.DoubleSide}),[0,0,0],{to:o,cast:false});return o},
  bow:m=>{const o=G0();T.mesh(bow(),m,[0,0,0],{to:o,s:.8});return o},
  twist:m=>{const o=G0();for(const f of[0,PI])S.tube(Array.from({length:17},(_,j)=>{const a=j*.62+f;return[-.36+j*.045,Math.cos(a)*.1,Math.sin(a)*.1]}),.062,m,{to:o});return o},
  shell:m=>{const o=G0();S.lathe('pshell',[[.02,-.3],[.14,-.22],[.23,-.02],[.21,.16],[.1,.3],[.07,.28],[.17,.14],[.19,-.02],[.1,-.2]],m,[0,0,0],{to:o,r:[0,0,PI/2]});for(let i=0;i<5;i++)S.ring(.2-Math.abs(i-2)*.035,.02,m,[(i-2)*.1,0,0],{to:o,r:[0,PI/2,0],cast:false});return o},
  star:m=>{const o=G0(),q=S.cookie('star',s=>SHAPE.star(s),.25,m,null);q.scale.multiplyScalar(.36);q.scale.z*=.6;q.rotation.x=PI/2;o.add(q);S.cyl(.07,.07,.17,clay('#E8C784'),[0,0,0],{to:o,cast:false});return o}};
const KIND=[['spaghetti','스파게티','Spaghetti'],['penne','펜네','Penne'],['bow','나비 파스타','Bow tie pasta'],['twist','꽈배기 파스타','Twisty pasta'],['shell','조개 파스타','Shell pasta'],['star','무지개 별 파스타','Rainbow star pasta']];
/* 면의 색: 소스에 버무리면 물드는 재질 묶음 */
const mats=k=>(k==='star'?RB:['#F9DC94','#FBE4A6']).map(c=>clay(c,{own:1,rough:.42,env:.8,side:TH.DoubleSide}));
/* 둥글게 담긴 면 한 무더기. R 반지름, h 높이 */
function heap(k,ms,R=1.2,h=.5,n){const o=G0();if(k==='spaghetti'){const N=n||22;for(let i=0;i<N;i++){const r0=R*(.35+.6*((i*7)%N)/N),a0=i*2.4,y0=h*(1-(r0/R)*.75)*((i*5)%N)/N,cx=Math.cos(a0)*R*.12,cz=Math.sin(a0)*R*.12;S.tube(Array.from({length:15},(_,j)=>{const a=a0+j*.42;const r=r0*(1+.1*Math.sin(j*1.3+i));return[cx+Math.cos(a)*r,.05+y0+Math.sin(j*.9+i)*.05,cz+Math.sin(a)*r]}),.046,ms[i%ms.length],{to:o,cast:i%3===0})}}
  else{const N=n||30;for(let i=0;i<N;i++){const t=i/N,r=R*.92*Math.sqrt((i*7%N)/N),a=i*2.4,e=ONE[k](ms[i%ms.length],i),w=S.group([Math.cos(a)*r,.1+h*(1-r/R*.8)*(i%4)/3,Math.sin(a)*r],o);w.rotation.set(rnd(-.5,.5),i*1.7,rnd(-.4,.4));w.add(e)}}
  bake(o);return o}
/* 포크로 돌돌 만 스파게티 */
function nest(ms,R=1.15){const o=G0();for(let i=0;i<4;i++){const f=i*1.57;S.tube(Array.from({length:64},(_,j)=>{const t=j/63,a=t*PI*7+f,r=R*(1-.62*t)*(1+.05*Math.sin(j*1.1+i));return[Math.cos(a)*r,.08+t*.85+Math.sin(j*.8+i)*.04,Math.sin(a)*r]}),.058,ms[i%ms.length],{to:o})}for(let i=0;i<6;i++){const f=i*1.05;S.tube(Array.from({length:12},(_,j)=>{const a=f+j*.36,r=R*(1.02-.06*(i%3));return[Math.cos(a)*r,.07+.05*(i%2),Math.sin(a)*r]}),.055,ms[i%ms.length],{to:o})}bake(o);return o}
/* 면이 담긴 유리병 */
function jar(k){const o=G0(),ms=(k==='star'?RB:['#F6D27C','#FBE0A0']).map(c=>clay(c,{rough:.5,side:TH.DoubleSide}));if(k==='spaghetti')for(let i=0;i<20;i++){const a=i*2.4,r=.36*Math.sqrt(i/20);S.cyl(.032,.032,1.5+.08*(i%3),ms[i%2],[Math.cos(a)*r,.82,Math.sin(a)*r],{to:o,r:[Math.sin(a)*.05,0,-Math.cos(a)*.05],cast:false})}else for(let i=0;i<20;i++){const a=i*2.4,r=.3*Math.sqrt(((i*7)%20)/20),e=ONE[k](ms[i%ms.length],i),w=S.group([Math.cos(a)*r,.16+i*.052,Math.sin(a)*r],o);w.scale.setScalar(.56);w.rotation.set(i,i*1.7,i*.6);w.add(e)}bake(o);
  const lid=k==='spaghetti'?1.72:1.32;const gl=S.lathe('pjar'+lid,[[0,.02],[.46,.02],[.52,.1],[.52,lid-.12],[.44,lid]],clay('#EAF7FF',{alpha:.26,rough:.05,env:2}),[0,0,0],{to:o,cast:false});gl.renderOrder=3;S.cyl(.47,.47,.16,clay('#E8766D',{rough:.35}),[0,lid+.06,0],{to:o});o.userData.mid=[0,lid/2,.4];return o}
const SAUCE=[['#E2452F','토마토 소스','Tomato sauce','#F0895E','tomato'],['#FFF3DC','크림 소스','Cream sauce','#FFF0CF','milk'],['#7DB04A','바질 소스','Basil sauce','#C3D97E','lettuce'],['#F58E6B','로제 소스','Rosé sauce','#F9B28C','cheese'],['#F6C04A','치즈 소스','Cheese sauce','#FBD978','cheese']];
function sauceJar(s){const o=G0();S.lathe('scj',[[0,0],[.5,0],[.58,.12],[.56,.78],[.46,.92],[0,.92]],clay(s[0],{rough:.14,env:1.2}),[0,0,0],{to:o});S.cyl(.5,.5,.2,clay('#FFFDF7',{rough:.4}),[0,1.02,0],{to:o});C.face(o,.46,.58,.95);o.userData.mid=[0,.5,.4];return o}
const potO=()=>{const o=G0();S.lathe('ppot',[[0,0],[1.5,0],[1.68,.14],[1.72,1.3],[1.6,1.3],[1.5,.2],[0,.12]],clay('#DDE3EC',{rough:.16,metal:.4,env:1.5}),[0,0,0],{to:o});S.ring(1.67,.07,clay('#F1F4F8',{rough:.15,metal:.4,env:1.5}),[0,1.3,0],{to:o,r:[PI/2,0,0]});for(const s of[-1,1])S.arc(.3,.1,PI,clay('#E8766D'),[1.7*s,.95,0],{to:o,r:[PI/2,0,s>0?-PI/2:PI/2]});C.face(o,.62,1.72,1.4);o.userData.mid=[0,.8,1];return o};
T.game('pasta3d',{name:'파스타 가게',en:'Pasta shop',max:5,look:{sky:['#FBE0CF','#FFF7E6']},
  build(g){
    C.room(g,{tile:['#FFF7EA','#F7E6D2'],lower:'#E9917F',lowerH:1.7,floor:['#E6C096','#DDB587'],z:-4.4});C.windowBox(g.scene,[-4.7,5.7,-4.2],{w:2.8,h:2.4,curtain:'#9FCB8E'});
    C.shelf(g.scene,[4.4,5.5,-3.9],4,[()=>jar('spaghetti'),()=>jar('twist'),()=>jar('star'),()=>jar('bow')].map(f=>()=>{const o=f();o.scale.setScalar(.72);return o}));
    const s=S.group([-.3,6,-4],g.scene),ms=['#F9DC94','#FBE4A6'].map(c=>clay(c,{rough:.45}));S.cyl(1.3,1.3,.12,clay('#FFFDF9'),[0,0,0],{to:s,r:[PI/2-.35,0,0]});const n=nest(ms,.8);n.position.set(0,.02,.1);n.rotation.x=PI/2-.6;s.add(n);S.ball(.2,clay('#E2452F',{rough:.2}),[.1,.25,.85],{to:s});g.react(s,()=>{snd.giggle();g.squash(s,.1)});
    counter(g,'#F2DDBE','#C9776A','#E09385');g.view([0,5.9,14.2],[0,2.6,0],0);
  },
  async play(g,lv){
    const kind=C.pickNew('pasta',['bear','cat','dog']),a=guest(g,kind,[-3.1,.25,-1.5],1.05),toto=guest(g,'bunny',[3.5,.25,-1.7],.9,{ry:-.2});a.mood('sad');
    await g.tap(a.root,{line:['후루룩! 파스타 먹고 싶어요!','I want some pasta!']});a.mood('happy');a.clap();await g.wait(.6);g.view([0,6.4,11.4],[0,2.3,1]);
    /* 1 면 고르기 */
    const js=KIND.map((k,i)=>{const o=jar(k[0]);o.position.set(-3.45+i*1.38,TOP,2.9);g.add(o);g.pop(o);o.k=k;return o}),j=await g.tap(js,{near:150,line:['어떤 파스타로 할까? 골라 봐!','Which pasta? Pick one!']}),K=j.k[0];g.say(j.k[1]+'!',j.k[2]+'!');gone(g,js.filter(o=>o!==j));
    /* 2 끓는 물에 퐁당, 보글보글 */
    const pot=potO();pot.position.set(0,TOP+.12,1.9);S.cyl(1.7,1.8,.14,clay('#5F5A68',{rough:.5}),[0,-.05,0],{to:pot});g.add(pot);g.pop(pot);const wm=clay('#BFE6F7',{own:1,alpha:.72,rough:.06,env:1.6}),wt=S.cyl(1.57,1.57,.06,wm,[0,1.02,0],{to:pot,cast:false});wt.renderOrder=2;await g.wait(.4);
    const ms=mats(K),raw=ms.map(m=>m.color.clone()),boil=heap(K,ms,1.25,.35,K==='spaghetti'?16:20);boil.position.set(0,.72,0);boil.visible=false;pot.add(boil);await g.fly(j,[.75,TOP+3.1,2],.5,.7);await g.tw(j.rotation,{z:1.9},.3);boil.visible=true;boil.scale.setScalar(.3);g.tw(boil.scale,{x:1,y:1,z:1},.4,'back');snd.splash?snd.splash():snd.water();g.puff('drop',[0,TOP+1.6,2],{n:9,size:.18,v:[0,3,0],grav:7});g.tw(j.position,{x:9,y:6},.5,'in').then(()=>g.scene.remove(j));
    const bub=[];for(let i=0;i<14;i++){const b=S.ball(1,clay('#FFFFFF',{alpha:.7,rough:.05,env:1.8}),[Math.cos(i*2.4)*1.35*Math.sqrt(i/14),1.06,Math.sin(i*2.4)*1.35*Math.sqrt(i/14)],{to:pot,cast:false,s:.01});b.p=i*.7;bub.push(b)}
    await g.hold(pot,1,{near:320,line:['꾹! 보글보글 삶자!','Press! Boil, boil, boil!'],on:k=>{bub.forEach(b=>{const q=(g.t*1.8+b.p)%1;b.scale.setScalar(.01+.17*Math.sin(q*PI)*Math.min(1,k*2))});boil.rotation.y=k*1.6;boil.position.y=.72+Math.sin(g.t*7)*.04;snd.water();if(Math.random()<.5)g.puff('steam',[rnd(-1,1),TOP+2,2],{n:1,size:.34})}});M.tone(880,.25,'triangle',.12);g.say('면이 익었어요!','The pasta is ready!');await g.wait(.6);gone(g,[pot]);await g.wait(.25);
    /* 3 냉장고 재료, 4 썰기 */
    const eye=g.camPos.clone(),look=g.camLook.clone(),ks=await M.PT.visit(g,{at:[-11.4,0,-1.9],keys:['tomato','mushroom','onion','broccoli','shrimp','bacon','greenpepper','paprika','sausage','clam','eggplant','corn','squid','carrot','cheese'],n:12,min:[1,2,2,3,3][lv-1],max:4,tap:false,back:false,c:'#F2A08F',pick:['파스타에 무엇을 넣을까?','What goes in the pasta?']});const its=[...g.basketO.children].filter(o=>o.k);its.forEach(o=>g.scene.attach(o));gone(g,[g.basketO,g.fridgeO.stool]);await g.view(eye.toArray(),look.toArray(),1);
    const pcs=await M.CUT.station(g,ks,{y:TOP,x:0,z:2.35,bz:.7,from:its,show:ks.length>3?.35:.6,line:['콕콕, 재료를 썰자!','Chop, chop!']});pcs.forEach(p=>g.tw(p.position,{y:p.position.y+2.4},.4));gone(g,pcs.bowls);
    /* 5 소스 고르기, 6 팬에서 버무리기 */
    const pan=S.group([0,TOP,2],g.scene);S.lathe('wpan',[[0,0],[1.75,0],[2.25,.6],[2.13,.62],[1.66,.12],[0,.1]],clay('#4F4B5A',{rough:.32,env:1}),[0,0,0],{to:pan});S.caps(.18,1.3,clay('#C98A62'),[2.95,.62,0],{to:pan,r:[0,0,PI/2]});pan.userData.mid=[0,.4,.4];g.pop(pan);const inn=S.group([0,.1,0],pan),noo=heap(K,ms,1.45,.45);inn.add(noo);g.pop(noo);snd.plop();const bits=[];await g.wait(.65);
    for(const p of pcs)for(const c of [...p.children]){inn.attach(c);const i=bits.length,r=Math.sqrt((i*7%19+.5)/19)*1.2,w=i*2.4;bits.push(c);c.a=w;c.r=r;const e=c.scale.x*1.3;g.tw(c.scale,{x:e,y:e,z:e},.3);g.fly(c,[Math.cos(w)*r,.5*(1-r/2.2)+.12,Math.sin(w)*r],.4+i*.02,.7)}await g.wait(.8);pcs.forEach(p=>g.scene.remove(p));snd.plop();
    const sj=SAUCE.map((s,i)=>{const o=sauceJar(s);o.position.set(-3.5+i*1.75,TOP-.1,4.35);g.add(o);g.pop(o);o.s=s;return o}),sa=await g.tap(sj,{near:150,line:['무슨 소스가 좋아?','Which sauce?']});g.say(sa.s[1]+'!',sa.s[2]+'!');gone(g,sj.filter(o=>o!==sa));await g.fly(sa,[1.2,TOP+2.5,2.2],.4,.6);await g.tw(sa.rotation,{z:2.1},.25);
    const sm=clay(sa.s[0],{own:1,rough:.16,env:1.1}),pool=S.ball(1,sm,[0,.45,0],{to:inn,s:[.01,.05,.01]});g.tw(pool.scale,{x:.85,y:.2,z:.8},.5);snd.squish();await g.wait(.5);g.tw(sa.position,{x:9,y:6},.5,'in').then(()=>g.scene.remove(sa));
    const sp=G0();S.caps(.09,2.3,clay('#D9A06A'),[0,1.3,0],{to:sp});S.ball(1,clay('#D9A06A'),[0,0,0],{to:sp,s:[.3,.09,.4]});sp.position.set(2.2,TOP+1.2,2.6);sp.rotation.z=-.35;g.add(sp);const tint=new TH.Color(sa.s[3]);
    await g.rub(pan,2,{tool:sp,toolOff:[0,.5,.1],radius:2,near:280,line:['쓱쓱, 소스에 버무리자!','Stir, stir, stir!'],on:(q,k)=>{snd.squish();const e=Math.min(1,k*1.1);ms.forEach((m,i)=>{m.color.copy(raw[i]).lerp(tint,e*(K==='star'?.4:.82));m.roughness=lerp(.42,.22,k)});inn.rotation.y+=.05;pool.scale.set(.85+.85*k,.2-.13*k,.8+.85*k);pool.position.y=.45-.32*k;bits.forEach((b,i)=>{b.position.y+=Math.sin(g.t*9+i)*.006});if(Math.random()<.3)g.puff('steam',[rnd(-1,1),TOP+1.2,2],{n:1,size:.28})}});gone(g,[sp]);
    /* 7 접시에 돌돌 */
    const pl=C.plate(2.05);pl.position.set(0,TOP,2.3);const dish=S.group([0,TOP+.16,2.3],g.scene);dish.userData.mid=[0,.6,.6];await g.tw(pan.position,{y:TOP+2.6,z:1},.4);g.add(pl);g.pop(pl);await g.wait(.25);S.ball(1,sm,[0,.05,0],{to:dish,s:[1.42,.07,1.42],cast:false});const nn=K==='spaghetti'?nest(ms,1.12):heap(K,ms,1.2,.7,26);dish.add(nn);nn.scale.setScalar(.01);nn.rotation.y=-5;g.tw(nn.rotation,{y:0},.9,'out');g.tw(nn.scale,{x:1,y:1,z:1},.7,'back');snd.up();
    const topAt=(x,z)=>{const r=Math.hypot(x,z);return K==='spaghetti'?.16+.86*Math.max(0,1-r/1.18):.3+.62*Math.max(0,1-r/1.25)};bits.slice(0,16).forEach((b,i)=>{dish.attach(b);const r=.15+.98*Math.sqrt(((i*5)%16+.5)/16),w=i*2.4,x=Math.cos(w)*r,z=Math.sin(w)*r*.95;b.rotation.set(b.rotation.x,i,b.rotation.z);g.fly(b,[x,topAt(x,z)+.03,z],.5+i*.02,.8)});if(sa.s[0]!=='#FFF3DC')for(let i=0;i<5;i++)S.ball(1,sm,[Math.cos(i*1.26)*.42,topAt(.42,0)+.02,Math.sin(i*1.26)*.42],{to:dish,s:[.3,.07,.24],cast:false});await g.wait(.9);gone(g,[pan]);
    /* 8 치즈 갈아 솔솔 (3단계부터 아이가 직접) */
    const cm=clay('#FFF1C4',{rough:.6}),lf=clay('#5E9E4A',{rough:.4}),snow=n=>{for(let i=0;i<n;i++){const r=1.05*Math.sqrt(Math.random()),w=rnd(0,7),x=Math.cos(w)*r,z=Math.sin(w)*r,c=S.caps(.018,rnd(.05,.15),cm,[x,2.2,z],{to:dish,cast:false,r:[PI/2,0,rnd(0,3)]});g.tw(c.position,{y:topAt(x,z)+.07},.45,'in')}};
    if(lv>=3){const gr=S.group([2.6,TOP+1.2,3],g.scene);S.lathe('grat',[[0,.7],[.26,.7],[.44,-.6],[.4,-.6],[0,-.55]],clay('#DDE3EC',{rough:.15,metal:.45,env:1.6}),[0,0,0],{to:gr});S.arc(.18,.05,PI,clay('#E8766D'),[0,.72,0],{to:gr});C.face(gr,.05,.38,.8);g.pop(gr);let m=0;await g.rub([dish,gr],1.6,{tool:gr,toolOff:[0,1.7,.1],near:260,radius:1.6,line:['쓱쓱, 치즈를 솔솔 뿌리자!','Sprinkle the cheese!'],on:(q,k)=>{gr.rotation.z=Math.sin(g.t*15)*.16;while(m<k*22){snow(2);m++}snd.noise(.03,4200,2,.03)}});gone(g,[gr])}else{snow(26);snd.sparkle();await g.wait(.4)}
    for(let i=0;i<3;i++){const h=S.group([.1+Math.cos(i*2.1)*.16,2.4,.12+Math.sin(i*2.1)*.16],dish);S.ball(1,lf,[0,0,0],{to:h,s:[.27,.035,.15]});S.caps(.012,.36,clay('#A9D08A'),[0,.03,0],{to:h,r:[0,0,PI/2],cast:false});h.rotation.set(0,-i*2.1,.35);g.tw(h.position,{y:topAt(0,0)+.09},.5,'in',i*.1)}
    await g.tell('파스타 완성!','Pasta is ready!',1.3);g.puff('star',dish,{n:6,size:.16});
    /* 9 냠냠 후루룩 */
    await g.drag([dish],a.head,{line:[`${NAME[kind][0]}에게 주자!`,'Give it to your friend!']});a.look=null;const at=a.head.getWorldPosition(new V3());gone(g,[pl]);await g.fly(dish,at.clone().add(new V3(.55,-2.15,2)),.5,.4);await g.tw(dish.scale,{x:.62,y:.62,z:.62},.3);
    if(K==='spaghetti'){const st=[-.12,0,.12].map(x=>S.tube(Array.from({length:7},(_,i)=>[x+Math.sin(i*1.3+x*9)*.04,-i*.17,0]),.045,ms[0],{to:g.scene}));st.forEach(s=>s.position.copy(at).add(new V3(0,-.35,1.12)));for(let i=0;i<2;i++){snd.up();await Promise.all(st.map(s=>{s.scale.y=1;return g.tw(s.scale,{y:.05},.5,'in')}));a.eat()}st.forEach(s=>g.scene.remove(s))}
    await bite(g,a,dish);S.ball(1,clay(sa.s[0],{rough:.25}),[.45,-.36,.84],{to:a.head,s:[.13,.08,.05],cast:false});a.mood('happy');toto.clap();g.joy(new V3(-2.6,4.5,0));await g.tell('후루룩, 정말 맛있다!','Slurp! So yummy!',2.4);
  }
});
M.S14={jar,nest,heap,mats,KIND};
})();
