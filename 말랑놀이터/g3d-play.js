/* 말랑 놀이터 3D 놀이 ② 피자 가게(pizza3d) · 소방차 출동(fire3d)
   대본: 설계/3D/놀이작가.md. 불꽃·사이렌·무서운 얼굴 없음 — 웃는 연기 구름을 물로 간질여 아기 구름으로 보냅니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp,tex}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);

/* ============================== 피자 가게 ============================== */
const TOPY=1.5;   // table top
const TOP={
  tomato:{ko:'토마토',en:'Tomato',mk(){const o=new TH.Group();S.cyl(.27,.27,.1,clay('#EE6055',{rough:.35}),[0,.05,0],{to:o});for(let i=0;i<5;i++){const a=i/5*PI*2;S.ball(1,clay('#FBD98A'),[Math.cos(a)*.14,.1,Math.sin(a)*.14],{to:o,s:[.05,.02,.035],cast:false})}return o}},
  mushroom:{ko:'버섯',en:'Mushroom',mk(){const o=new TH.Group();S.ball(1,clay('#F3DEC4'),[0,.09,-.07],{to:o,s:[.27,.09,.2]});S.box(.17,.12,.26,clay('#FFF6E8'),[0,.07,.14],{to:o,round:.05});return o}},
  pepper:{ko:'피망',en:'Pepper',mk(){const o=new TH.Group();const m=clay('#7CC46E',{rough:.35});for(let i=0;i<5;i++){const a=i/5*PI*2;S.ball(.11,m,[Math.cos(a)*.18,.07,Math.sin(a)*.18],{to:o,s:[1,.7,1]})}S.ring(.18,.075,m,[0,.07,0],{to:o,r:[PI/2,0,0]});return o}},
  corn:{ko:'옥수수',en:'Corn',mk(){const o=new TH.Group();for(let i=0;i<8;i++){const a=i*2.4,r=.05+i*.026;S.ball(1,clay(i%2?'#FBD04E':'#F9C23A',{rough:.4}),[Math.cos(a)*r,.07,Math.sin(a)*r],{to:o,s:[.085,.07,.07],r:[0,a,0],cast:false})}return o}},
  sausage:{ko:'소시지',en:'Sausage',mk(){const o=new TH.Group();for(const[x,z]of[[-.13,.05],[.14,-.04]]){S.cyl(.17,.17,.1,clay('#D9705C',{rough:.35}),[x,.06,z],{to:o});S.cyl(.14,.14,.105,clay('#EE9A88',{rough:.4}),[x,.062,z],{to:o,cast:false})}return o}},
  pineapple:{ko:'파인애플',en:'Pineapple',mk(){const o=new TH.Group();for(let i=0;i<3;i++){const a=i/3*PI*2;S.box(.2,.13,.17,clay('#FBD35E',{rough:.35}),[Math.cos(a)*.15,.08,Math.sin(a)*.15],{to:o,round:.05,r:[0,-a,0]})}return o}},
  shrimp:{ko:'새우',en:'Shrimp',mk(){const o=new TH.Group();for(let i=0;i<6;i++){const a=PI*1.1-i*.62,r=.115-i*.011;S.ball(1,clay(i%2?'#F79A7E':'#FBC1AE',{rough:.4}),[Math.cos(a)*.18,.08,-Math.sin(a)*.18],{to:o,s:[r,r*.9,r],cast:false})}S.ball(1,clay('#F0775C'),[.16,.07,.2],{to:o,s:[.09,.04,.1]});return o}},
  onion:{ko:'양파',en:'Onion',mk(){const o=new TH.Group();for(const[r,y]of[[.26,.05],[.17,.07],[.08,.08]])S.ring(r,.04,clay(r>.2?'#C9A5DE':'#F6EAFB',{rough:.35}),[0,y,0],{to:o,r:[PI/2,0,0]});return o}},
  broccoli:{ko:'브로콜리',en:'Broccoli',mk(){const o=new TH.Group();S.caps(.07,.14,clay('#B5D698'),[0,.07,.14],{to:o,r:[PI/2,0,0]});for(const[x,z,r]of[[0,-.08,.15],[-.14,0,.12],[.14,0,.12],[0,.02,.13]])S.ball(r,clay('#5FA65A',{rough:.9}),[x,.1,z],{to:o});return o}},
  egg:{ko:'달걀',en:'Egg',mk(){const o=new TH.Group();S.ball(1,clay('#FFFDF7',{rough:.4}),[0,.05,0],{to:o,s:[.29,.06,.24]});S.ball(1,clay('#F9BE45',{rough:.25}),[.02,.09,0],{to:o,s:[.13,.06,.13],cast:false});return o}},
  eggplant:{ko:'가지',en:'Eggplant',mk(){const o=new TH.Group();for(const[x,z]of[[-.12,.06],[.14,-.05]]){S.cyl(.18,.18,.09,clay('#7A55A6',{rough:.3}),[x,.05,z],{to:o});S.cyl(.145,.145,.095,clay('#F3EBD2'),[x,.052,z],{to:o,cast:false})}return o}},
  potato:{ko:'감자',en:'Potato',mk(){const o=new TH.Group();for(let i=0;i<3;i++)S.box(.42,.11,.12,clay('#FBE08A',{rough:.5}),[0,.07+(i===1?.04:0),(i-1)*.14],{to:o,round:.04,r:[0,(i-1)*.25,0]});return o}},
  strawberry:{ko:'딸기',en:'Strawberry',mk(){const o=new TH.Group();for(const[x,z,q]of[[-.13,.03,.3],[.14,-.02,-.4]]){const h=S.group([x,.05,z],o);h.rotation.y=q;S.cookie('sbs',s=>{s.moveTo(0,-.19);s.bezierCurveTo(-.24,.02,-.14,.18,0,.14);s.bezierCurveTo(.14,.18,.24,.02,0,-.19)},.05,clay('#EC5F66',{rough:.35}),[0,0,0],{to:h,r:[-PI/2,0,0],s:.85})}return o}}
};
const SAUCE='#E0523F',DOUGH='#F7E3BE';
T.game('pizza3d',{name:'피자 가게',en:'Pizza shop',max:5,look:{sky:['#FBE6CC','#FFF6E8'],ground:0xF0C9A0},
  build(g){
    C.room(g,{tile:['#FFF7E9','#F7E6CC'],lower:'#E9967B',lowerH:1.7,floor:['#E2B78A','#DBAE80'],z:-4.4});
    C.windowBox(g.scene,[-4.3,5.9,-4.2],{w:2.8,h:2.4,curtain:'#F3B36B'});
    C.shelf(g.scene,[.9,6.4,-3.9],3.6,[C.jar('#EE8C7C'),C.jar('#B9D99B'),C.plant(1),C.jar('#F8D77C')]);
    /* hanging tools */
    S.cyl(.05,.05,3.4,clay('#A9805A'),[.9,5.2,-4],{to:g.scene,r:[0,0,PI/2]});[-1,0,1].forEach(i=>{const h=S.group([.9+i,5.15,-3.95],g.scene);S.cyl(.045,.045,.8,clay('#C59A6C'),[0,-.45,0],{to:h});if(i===0)S.ball(1,clay('#D8DCE2',{rough:.25,env:1}),[0,-1,0],{to:h,s:[.26,.26,.08]});else if(i<0)S.box(.34,.44,.06,clay('#D8DCE2',{rough:.25,env:1}),[0,-1,0],{to:h,round:.06});else for(const k of[-1,0,1])S.arc(.2,.02,PI,clay('#D8DCE2',{rough:.25,env:1}),[0,-1,0],{to:h,r:[PI,k*.9,0]});g.react(h,()=>{M.tone(1200+i*200,.4,'sine',.07);g.tw(h.rotation,{z:.3},.12).then(()=>g.tw(h.rotation,{z:-.2},.2)).then(()=>g.tw(h.rotation,{z:0},.25))})});
    /* smiling oven on the right */
    const ov=g.oven=S.group([5.3,0,-1.7],g.scene);ov.rotation.y=-.42;S.lathe('oven',[[0,0],[2,0],[2.05,1.2],[1.9,2.6],[1.3,3.7],[.5,4.15],[0,4.2]],clay('#EFA27E',{rough:.85}),[0,0,0],{to:ov});S.cyl(.36,.42,1.6,clay('#D98664'),[0,4.5,-.2],{to:ov});for(let i=0;i<9;i++){const a=PI*(i/8);S.box(.5,.42,.36,clay(i%2?'#F8CDAF':'#F3BB98'),[Math.cos(a)*1.22,1.55+Math.sin(a)*1.05,1.95-Math.abs(Math.cos(a))*.3],{to:ov,round:.1,r:[0,0,a-PI/2]})}
    g.hole=S.ball(1,clay('#5B3A30',{own:1,rim:0,glow:'#FF8A3C',glowI:.12}),[0,1.55,1.78],{to:ov,s:[1.02,.9,.35],cast:false});S.box(2.9,.3,1.3,clay('#D98664'),[0,.72,2.1],{to:ov,round:.1});
    for(const s of[-1,1])S.ball(1,clay('#33231D',{rough:.2,rim:0}),[.5*s,3.02,1.62],{to:ov,s:[.11,.15,.08],cast:false});for(const s of[-1,1])S.ball(1,clay('#F58D84',{rim:0}),[.86*s,2.86,1.52],{to:ov,s:[.16,.1,.06],cast:false});
    g.door=S.group([0,.92,2.12],ov);S.lathe('odoor',[[0,-.1],[.95,-.1],[1,0],[.95,.1],[0,.1]],clay('#C8705A'),[0,.7,0],{to:g.door,r:[PI/2,0,0],s:[1.05,1,.86]});S.caps(.09,.7,clay('#F6CB5C',{rough:.3}),[0,.95,.24],{to:g.door,r:[0,0,PI/2]});g.door.visible=false;
    g.react(ov,()=>{g.squash(ov,.04);snd.giggle();g.puff('heart',[5.2,5.6,-1.8],{n:3,size:.16})});
    /* the counter */
    const tb=S.group([-.2,0,1.6],g.scene);S.box(9.6,.3,3.3,clay('#fff',{map:C.planks('#EBC597','#E5BC8B'),rough:.55}),[0,TOPY-.15,0],{to:tb,round:.12});S.box(9,1.3,2.7,clay('#C98A62'),[0,.62,0],{to:tb,round:.1});for(let i=0;i<4;i++)S.box(1.9,.86,.08,clay('#DDA47C'),[-3.3+i*2.2,.66,1.36],{to:tb,round:.08});
    S.cyl(1.95,1.95,.1,clay('#D9A878',{rough:.6}),[0,TOPY+.05,0],{to:tb});g.board=tb;
    g.view([0,6,14.2],[.1,2.4,0],0);
  },
  async play(g,lv){
    const cx=-.2,cz=1.6,Y=TOPY+.1,mainK=lv>=5?'bear':'bear';
    const bear=C.animal(g,mainK,{at:[-2.3,.25,-1.5],s:1.05});const others=lv>=5?[C.animal(g,'cat',{at:[0,.25,-1.6],s:.95}),C.animal(g,'dog',{at:[2.1,.25,-1.6],s:.92})]:[];
    const toto=C.animal(g,'bunny',{at:[lv>=5?-4.8:.4,.25,-1.6],s:.9,ry:lv>=5?.4:0});const all=[bear,...others,toto];all.forEach(a=>{a.root.userData.gy=.25});bear.mood('sad');
    /* the tummy rumbles */
    const rum=g.every(()=>{const k=(g.t%2.2);bear.body.position.x=k<.5?Math.sin(g.t*40)*.03:0;if(k<.5&&!rum.d){rum.d=1;snd.slide(110,80,.4,.12,'triangle')}else if(k>.5)rum.d=0});
    await g.tell('곰이 배고파! 피자 줄까?','Bear is hungry! Pizza?',1.5);rum();bear.body.position.x=0;bear.mood('happy');bear.clap();toto.hop();await g.tell('피자 만들자!',"Let's make pizza!",1.3);bear.mood('idle');
    g.view([-.1,6.6,10.6],[-.1,1.9,.7]);
    /* dough */
    const pz=S.group([cx,Y,cz],g.scene);const dm=clay(DOUGH,{own:1,rough:.7});const dough=S.ball(1,dm,[0,.5,0],{to:pz,s:.62});dough.userData.base=null;const crust=S.lathe('crust',[[0,0],[.9,0],[1,.06],[1,.15],[.92,.2],[.84,.12],[0,.1]],dm,[0,0,0],{to:pz});crust.visible=false;pz.userData.mid=[0,.3,0];await g.pop(pz);
    all.forEach(a=>{a.look=pz});
    const flat=async()=>{snd.squish();snd.thud();g.puff('flour',pz.position.clone().setY(Y+.3),{n:8,spread:.7,size:.1,v:[0,.8,.4]});await g.tw(dough.scale,{x:1.05,z:1.05,y:.22},.22,'out');dough.position.y=.2;await g.wait(.12)};
    const setR=v=>crust.scale.set(v,1.2,v),R=1.62;
    if(lv<=2){await g.tap(pz,{near:260,line:['콕! 납작해져라!','Push! Flat!']});await flat();dough.visible=false;crust.visible=true;setR(1);toto.hop(1,.25);await g.tw(crust.scale,{x:R,z:R},.5,'back');faceOn(g,pz)}
    else if(lv===3){const pin=new TH.Group();S.caps(.24,1.5,clay('#D9A06B',{rough:.5}),[0,0,0],{to:pin,r:[0,0,PI/2]});for(const q of[-1,1])S.caps(.1,.36,clay('#C08350'),[1.2*q,0,0],{to:pin,r:[0,0,PI/2]});pin.position.set(3.3,Y+.3,2.2);g.add(pin);g.pop(pin);
      await g.rub(pz,3,{tool:pin,toolOff:[0,.38,.1],radius:1.4,line:['쓱쓱, 넓게 넓게!','Roll, roll! So big!'],on:(q,k)=>{if(!crust.visible){dough.visible=false;crust.visible=true}setR(.75+k*(R-.75));snd.squish();pin.children[0].rotation.x+=.3;if(Math.random()<.2)g.puff('flour',q,{n:1,size:.08})}});pin.visible=false;faceOn(g,pz)}
    g.shapeCut=null;
    if(lv>=4){flat();const cs=[['circle','동그라미','Circle'],['heart','하트','Heart'],['flower','꽃','Flower']].map(([k,ko,en],i)=>{const o=S.group([-3.2+i*3,Y+.35,3.35],g.scene);S.tube(edge(k).map(([x,z])=>[x/1.62,0,z/1.62]),.09,clay(['#F6CB5C','#F28CA0','#9CCBEA'][i],{rough:.3,metal:.15}),{to:o});o.scale.setScalar(.62);g.pop(o,.62);return Object.assign(o,{k,ko,en})});
      const c=await g.tap(cs,{line:['어떤 모양이 좋아?','Which shape?']});g.say(c.ko+' 피자!',c.en+' pizza!');await g.fly(c,[cx,Y+.25,cz],.5,1.2);await g.tw(c.scale,{x:1.62,y:1.4,z:1.62},.3);snd.thud();g.squash(pz,.08);dough.visible=false;g.shapeCut=c.k;if(c.k==='circle'){crust.visible=true;setR(R)}else pz.add(shapeCrust(c.k,dm));await g.tw(c.position,{y:6},.6,'in');g.scene.remove(c);cs.filter(x=>x!==c).forEach((x,i)=>{g.fly(x,[i?-4.1:3.9,Y+.1,2.5],.6)});faceOn(g,pz)}
    const RAD=radius(g.shapeCut||'circle'),inside=(x,z)=>Math.hypot(x,z)<RAD(Math.atan2(z,x))*.86;
    /* sauce: little discs that melt together where the finger went */
    const sm=clay(SAUCE,{rough:.28,env:.8}),blobs=[];const ladle=new TH.Group();S.ball(1,clay('#D8DCE2',{rough:.2,env:1}),[0,0,0],{to:ladle,s:[.36,.24,.36]});S.ball(1,sm,[0,.1,0],{to:ladle,s:[.29,.1,.29]});S.caps(.05,1.2,clay('#D8DCE2',{rough:.2,env:1}),[.45,.62,0],{to:ladle,r:[0,0,-.6]});ladle.position.set(3.2,Y+.4,2);g.add(ladle);g.pop(ladle);
    const spots=[];for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i/46)*1.4;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(inside(x*1.04,z*1.04))spots.push([x,z])}
    const lay=(x,z)=>{const b=S.cyl(.36,.36,.05,sm,[x,.235+Math.random()*.008,z],{to:pz,cast:false});const s=.8+Math.random()*.4;b.scale.setScalar(.1);b.scale.y=1;g.tw(b.scale,{x:s,z:s},.3,'out');blobs.push(b)};
    g.view([-.1,8.2,8.6],[-.1,1.6,.9]);
    await g.rub(pz,3.5,{tool:ladle,toolOff:[0,.25,.05],radius:1.5,line:['빨간 소스, 쓱쓱!','Red sauce! Spread it!'],on:(q,k)=>{snd.squish();const l=pz.worldToLocal(q.clone());spots.sort((a,b)=>Math.hypot(b[0]-l.x,b[1]-l.z)-Math.hypot(a[0]-l.x,a[1]-l.z));const n=Math.ceil((1-k)*46);let c=0;while(spots.length&&(spots.length>n||(c<1&&Math.hypot(spots[spots.length-1][0]-l.x,spots[spots.length-1][1]-l.z)<.4))&&c<4){const s=spots.pop();lay(s[0],s[1]);c++}}});
    spots.forEach(s=>lay(s[0],s[1]));ladle.visible=false;
    /* cheese snow */
    const cb=S.group([3.1,Y+.05,2],g.scene);S.lathe('bowl',[[0,0],[.4,0],[.75,.3],[.86,.6],[.78,.6],[.62,.28],[0,.12]],clay('#FFFDF7',{rough:.3}),[0,0,0],{to:cb});for(let i=0;i<22;i++)S.box(.3,.07,.07,clay(i%2?'#FBD873':'#FFE9A3'),[rnd(-.4,.4),.5+rnd(0,.25),rnd(-.4,.4)],{to:cb,round:.03,r:[0,rnd(0,3),rnd(-.4,.4)]});cb.userData.mid=[0,.5,0];g.pop(cb);const cheese=[];
    await g.hold(cb,1,{line:['꾹~ 치즈 눈이 온다!','Press! Cheese snow!'],press:()=>g.fly(cb,[cx+.9,Y+2.1,cz-.2],.35,.3).then(()=>{cb.rotation.z=1.1}),off:()=>{},on:k=>{while(cheese.length<k*64){const a=rnd(0,PI*2),r=Math.sqrt(Math.random())*1.35,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!inside(x*1.12,z*1.12))continue;const c=S.box(.3,.07,.07,clay(cheese.length%2?'#FBD873':'#FFE9A3',{rough:.5}),[x,2.2+Math.random(),z],{to:pz,round:.03,r:[0,rnd(0,3),0],cast:false});cheese.push(c);g.tw(c.position,{y:.29+Math.random()*.05},.5,'in');if(cheese.length%6===0)snd.noise(.05,3000,1,.04)}}});
    g.scene.remove(cb);S.box(.26,.06,.06,clay('#FBD873'),[0,.02,1.09],{to:bear.head,round:.02,r:[0,.3,.5]});bear.mood('wow');snd.giggle();await g.wait(.5);
    /* toppings */
    /* the child opens the fridge and picks: one kind or many (what was bought at the market is there too) */
    const got=await M.PT.visit(g,{at:[-11.4,0,-1.9],keys:['tomato','mushroom','paprika','corn','sausage','pineapple','shrimp','onion','broccoli','egg','eggplant','potato','strawberry'],min:[1,1,2,2,3][lv-1],max:5,tap:false,back:false,c:'#F6B8A8',pick:['피자에 무엇을 올릴까? 골라 봐!','What goes on the pizza?']});gone2(g,[g.basketO,g.fridgeO.stool]);
    const kinds=got.map(k=>k==='paprika'?'pepper':k),per=kinds.length===1?3:kinds.length<=3?2:1;const placed=[];g.view([-.1,7,10],[-.1,1.8,1.1]);
    const bowls=kinds.map((k,i)=>{const o=S.group([kinds.length===1?3.2:kinds.length===2?(i?3.2:-3.6):[-3.7,3.1,3.6,-3.3,-3.2][i],Y,kinds.length>=3?[1.9,2.75,.9,.5,3.2][i]:2],g.scene);S.lathe('bowl',[[0,0],[.4,0],[.75,.3],[.86,.6],[.78,.6],[.62,.28],[0,.12]],clay(['#F8CDAF','#CFE3C2','#CFE0F3','#F9E0A8','#E3D3F3'][i],{rough:.3}),[0,0,0],{to:o});for(let j=0;j<per;j++){const t=TOP[k].mk();t.userData.k=k;t.scale.setScalar(1.35);t.position.set(o.position.x+(j-(per-1)/2)*.42,Y+.55+j*.05,o.position.z+rnd(-.1,.1));t.rotation.x=.35;g.scene.add(t);t.userData.mid=[0,.1,0];placed.push(t)}g.pop(o);return o});
    let left=placed.slice(),first=true,note=0;const tops=[],slots=[[-.7,-.3],[.65,-.4],[0,.6],[-.62,.52],[.75,.35],[0,-.75]].map(([x,z])=>{const q=Math.min(1,RAD(Math.atan2(z,x))*.72/Math.hypot(x,z));return[x*q,z*q]});
    const land=async item=>{left=left.filter(x=>x!==item);const s=slots.shift(),to=pz.localToWorld(new V3(s[0],.32,s[1]));await g.fly(item,to,.28,.5);item.rotation.set(0,rnd(0,3),0);pz.attach(item);tops.push(item);g.squash(pz,.05);snd.squish();M.tone([523,587,659,784,880,1047][note++%6],.2,'triangle',.12)};
    while(left.length){const {item}=await g.drag(left,pz,{quiet:!first,line:['피자에 올려 줘!','Put them on!'],hint:left[0]});first=false;const t=TOP[item.userData.k];g.say(t.ko+' 쏙!',t.en+'!');await land(item);
      const same=left.filter(x=>x.userData.k===item.userData.k);let go=kinds.length===1?same.slice(0,Math.max(0,same.length-1)):same;for(const o of go){o.position.y+=.1;await land(o)}
      /* the middle kinds hop on by themselves; the last one is the child's again */
      while(new Set(left.map(o=>o.userData.k)).size>1){const o=left[0],w=TOP[o.userData.k];g.say(w.ko+'!',w.en+'!');for(const q of left.filter(x=>x.userData.k===o.userData.k)){q.position.y+=.1;await land(q)}await g.wait(.25)}}
    faceOn(g,pz,true);
    await g.wait(.5);bowls.forEach(b=>g.tw(b.position,{y:-2},.5,'in'));
    /* oven */
    g.view([1.4,5.4,12.6],[2,2.2,0]);const mouth=g.oven.localToWorld(new V3(0,1.25,1.7));
    await g.drag(pz,mouth,{near:300,line:['화덕에 쏙!','Into the oven!'],hint:pz});await g.fly(pz,mouth,.55,1);await g.tw(pz.scale,{x:.62,y:.62,z:.62},.25);await g.fly(pz,g.oven.localToWorld(new V3(0,1.2,.9)),.4,.1);g.door.visible=true;g.pop(g.door);snd.thud();
    g.say('노릇노릇 구워져라!','Bake, bake!');{const bk={k:0},on=k=>{g.hole.material.emissiveIntensity=.2+k*.9;snd.noise(.05,300,1,.02);dm.color.set(DOUGH).lerp(new TH.Color('#E9A85C'),k);if(Math.random()<.1)g.puff('steam',g.oven.localToWorld(new V3(0,5.4,0)),{n:1,size:.3,life:1.6,grow:1})};const st=g.every(()=>on(bk.k));g.react(g.door,()=>{snd.plop();g.squash(g.door,.08);g.puff('heart',g.oven.localToWorld(new V3(0,3.4,2)),{n:2,size:.16})});await g.tw(bk,{k:1},1.8,'lin');on(1);st();g.unreact(g.door)}
    cheese.forEach(c=>{c.material=clay('#FBCF62',{rough:.3});g.tw(c.scale,{x:1.25,y:.6,z:2.2},.4)});
    M.tone(1319,.8,'sine',.14);await g.tell('땡! 다 됐다!','Ding! Ready!',.8);await g.tw(g.door.scale,{x:.01,y:.01,z:.01},.25);g.door.visible=false;g.tw(g.hole.material,{emissiveIntensity:.12},.8);
    await g.fly(pz,mouth,.35,.1);g.tw(pz.scale,{x:1,y:1,z:1},.4);await g.fly(pz,[cx,Y,cz],.7,1.4);g.view([-.1,6.4,11],[-.1,2.1,.5]);const steam=g.every(()=>{if(Math.random()<.06)g.puff('steam',pz.position.clone().setY(Y+.4),{n:1,spread:.8,size:.22,life:1.5,grow:.8})});
    if(lv===2){for(let i=0;i<1;i++){await g.tell('앗 뜨거워! 후~','Hot! Blow!',.8);snd.wind();g.puff('heart',pz.position.clone().setY(Y+.6),{n:3,spread:.8,size:.16,v:[0,1.4,0]})}}steam();
    /* cut in three (at level 1 it comes already cut) */
    if(lv>=2){const wh=new TH.Group();S.cyl(.42,.42,.06,clay('#D8DCE2',{rough:.15,env:1.2}),[0,0,0],{to:wh,r:[PI/2,0,0]});S.caps(.09,.8,clay('#E8766D'),[.55,.55,0],{to:wh,r:[0,0,-.8]});wh.position.set(3,Y+.7,2);g.add(wh);g.pop(wh);
      await g.rub(pz,1.5,{tool:wh,toolOff:[0,.42,.1],radius:1.5,line:['쓱, 잘라 보자!','Cut it!'],on:()=>{wh.children[0].rotation.y+=.4;snd.noise(.05,2400,2,.04)}});g.scene.remove(wh)}
    /* three pieces of this very pizza: outline, sauce, cheese and its own toppings */
    const cm=clay('#FBCF62',{rough:.3});
    const pieces=[0,1,2].map(i=>{const a0=i/3*PI*2+PI/6,a1=a0+PI*2/3,mid=a0+PI/3,o=S.group([cx,Y,cz],g.scene);
      const slab=(f,h,m,y)=>{const sh=new TH.Shape();sh.moveTo(0,0);for(let q=0;q<=22;q++){const a=lerp(a0+.03,a1-.03,q/22),rr=RAD(a)*f;sh.lineTo(Math.cos(a)*rr,-Math.sin(a)*rr)}sh.closePath();const e=new TH.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});e.rotateX(-PI/2);T.mesh(e,m,[0,y,0],{to:o})};
      slab(.96,.12,dm,.02);slab(.84,.05,sm,.17);const rimP=[];for(let q=0;q<=10;q++){const a=lerp(a0+.07,a1-.07,q/10),rr=RAD(a)*.93;rimP.push([Math.cos(a)*rr,.18,Math.sin(a)*rr])}S.tube(rimP,.13,dm,{to:o});
      for(let j=0;j<9;j++){const a=mid+rnd(-.85,.85),r=rnd(.25,.72)*RAD(a);S.ball(1,cm,[Math.cos(a)*r,.26,Math.sin(a)*r],{to:o,s:[.24,.045,.17],r:[0,rnd(0,3),0],cast:false})}
      const mine=tops.filter((_,j)=>j%3===i);mine.forEach((t,j)=>{const c=TOP[t.userData.k].mk();const a=mid+(mine.length>1?(j?.42:-.42):0),q=RAD(a)*.55;c.position.set(Math.cos(a)*q,.26,Math.sin(a)*q);c.scale.setScalar(1.35);o.add(c)});
      o.userData.mid=[Math.cos(mid)*.85,.2,Math.sin(mid)*.85];o.userData.dir=[Math.cos(mid),Math.sin(mid)];return o});
    pz.visible=false;pieces.forEach(o=>g.tw(o.position,{x:cx+o.userData.dir[0]*.28,z:cz+o.userData.dir[1]*.28},.35,'back'));snd.up();await g.wait(.4);
    const eaters=lv>=5?[bear,...others]:lv>=2?[bear,toto,bear]:[bear,bear,bear];all.forEach(a=>{a.look=null});let rest=pieces.slice(),n=0;
    g.view([-.1,5.2,12.2],[-.1,2.5,0]);
    while(rest.length){const who=lv>=5?eaters.filter(a=>!a.full):[bear,toto];eaters[n]&&eaters[n].mood('ah');
      const r=await g.drag(rest,who.map(a=>a.head),{near:260,pick:140,quiet:n>0,line:[lv>=5?'한 조각씩 나눠 줘!':'곰한테 주자! 아~',lv>=5?'One for everyone!':'Feed Bear! Ahh!'],hint:rest[0]});rest=rest.filter(x=>x!==r.item);const a=who.find(x=>x.head===r.target);a.full=1;a.mood('ah');const m=a.head.localToWorld(new V3(0,-.35,1.3));await g.fly(r.item,m.clone().sub(new V3(r.item.userData.dir[0]*.5,0,r.item.userData.dir[1]*.5)),.35,.4);const e=a.eat();await g.tw(r.item.scale,{x:.05,y:.05,z:.05},.5,'in');g.scene.remove(r.item);await e;a.mood('happy');a.bodyG&&g.tw(a.body.scale,{z:a.body.scale.z*1.08},.4,'back');g.say(['냠냠! 맛있다!','또 주세요!','배가 빵빵!'][n%3],['Yum yum!','More, please!','So full!'][n%3]);n++;await g.wait(.5);
      if(lv<5&&n===1&&rest.length===2){/* the middle piece: Toto helps itself, the last one is the child's */const o=rest.shift(),to2=toto.head.localToWorld(new V3(0,-.35,1.3));toto.mood('ah');g.say('토토도 한 입!','Toto too!');await g.fly(o,to2,.5,1);const e2=toto.eat();await g.tw(o.scale,{x:.05,y:.05,z:.05},.5,'in');g.scene.remove(o);await e2;toto.mood('happy')}}
    all.forEach(a=>{a.mood('happy');a.dance(true)});g.joy(new V3(0,4.6,0));await g.tell('냠냠! 고마워! 최고야!','Yum yum! Thank you!',3);all.forEach(a=>a.dance(false));await g.wait(.4);
  }
});
const gone2=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
/* outline of a pizza as [x,z] points, and its radius in any direction */
function edge(k){const a=[];for(let j=0;j<=60;j++){const t=j/60*PI*2;if(k==='heart')a.push([1.68*Math.pow(Math.sin(t),3),-(1.38*Math.cos(t)-.54*Math.cos(2*t)-.22*Math.cos(3*t)-.1*Math.cos(4*t))]);else{const r=k==='flower'?1.4+.2*Math.cos(t*5):1.62;a.push([Math.cos(t)*r,Math.sin(t)*r])}}return a}
function radius(k){if(k==='circle')return()=>1.56;if(k==='flower')return a=>1.4+.2*Math.cos(a*5);const E=edge(k);return a=>{const dx=Math.cos(a),dz=Math.sin(a);let best=.6;for(let i=0;i<E.length-1;i++){const [x1,z1]=E[i],[x2,z2]=E[i+1],ex=x2-x1,ez=z2-z1,d=dx*ez-dz*ex;if(Math.abs(d)<1e-6)continue;const t=(x1*ez-z1*ex)/d,u=(x1*dz-z1*dx)/d;if(t>0&&u>=0&&u<=1)best=Math.max(best,t)}return Math.min(best,1.75)}}
function shapeCrust(k,m){const o=new TH.Group();const c=S.cookie('piz'+k,s=>edge(k).forEach(([x,z],j)=>s[j?'lineTo':'moveTo'](x,-z)),.12,m,[0,.12,0],{to:o});c.rotation.x=-PI/2;return o}
/* the surprise: for a moment the dough (or the finished pizza) smiles */
function faceOn(g,pz,done){const f=S.group([0,.42,.25],pz);C.face(f,0,0,2.1);f.rotation.x=-PI/2+.15;g.pop(f,1,.3);snd.giggle();g.squash(pz,.06);g.wait(done?1:.9).then(()=>g.tw(f.scale,{x:.01,y:.01,z:.01},.25)).then(()=>pz.remove(f))}

/* ============================== 소방차 출동 ============================== */
T.game('fire3d',{name:'소방차 출동',en:'Fire truck, go!',max:5,look:{sky:['#9FD3EE','#D9EEF3','#F6F1DE'],shadow:12,fog:'#DDEEEF',fogNear:30,fogFar:75},
  build(g){
    const pic=M.BG&&M.BG.out(g,'castle',{k:1});if(!pic)C.ground(g,'#A8D48E');const road=S.group([0,0,0],g.scene);S.box(90,.12,3.6,clay('#C9BFB6',{rough:1,rim:0}),[14,.02,1.4],{to:road,cast:false,round:.05});for(let i=0;i<30;i++)S.box(1.1,.04,.16,clay('#FFF8EA',{rim:0}),[-22+i*2.6,.09,1.4],{to:road,cast:false,round:.02});for(const z of[-.5,3.3])S.box(90,.2,.24,clay('#EFE6DA',{rim:0}),[14,.06,z],{to:road,cast:false,round:.05});
    if(!pic){C.hill(g.scene,-14,-15,13,6,'#B9DEA0');C.hill(g.scene,6,-17,16,7.5,'#ACD694');C.hill(g.scene,28,-15,14,6,'#BCE0A4');C.hill(g.scene,44,-16,15,7,'#ACD694')}
    g.clouds=[];[[-10,9,-9,1],[1,10,-10,1.2],[13,9.4,-9,1],[24,10,-10,1.2],[35,9,-9,1]].forEach(([x,y,z,k])=>{const c=C.cloud(k);c.position.set(x,y,z);g.scene.add(c);g.react(c,()=>{snd.squish();g.squash(c);g.puff('drop',c,{n:3,v:[0,-1,0],grav:5,size:.14,life:1})});g.clouds.push([c,x])});g.upd.add(()=>g.clouds.forEach(([c,x],i)=>{c.position.x=x+Math.sin(g.t*.15+i)*1.2}));
    for(const [x,z,k] of [[-9,-4,1],[4.5,-3.6,1.1],[8.5,-4.8,.9],[13,-3.8,1.15],[17,-4.8,1],[34,-4.5,1.2]]){const t=C.tree(k,x%2?'#8FC485':'#9CCF86');t.position.set(x,0,z);g.scene.add(t);const b=t.userData.top;g.react(t,()=>{snd.whoosh();g.tw(b.rotation,{z:.14},.15).then(()=>g.tw(b.rotation,{z:-.1},.2)).then(()=>g.tw(b.rotation,{z:0},.25));g.puff('leaf',b,{n:4,v:[0,-.5,.5],size:.16,life:1.6})})}
    if(M.BG&&M.BG.lush)for(let i=0;i<4;i++)M.BG.lush(g,{back:[-5.2,-7.6],front:[4,5.2],x0:-14+i*14,x1:i*14,seed:40+i*3,fly:1,n:.9});else for(let i=0;i<22;i++){const f=C.flower(['#F7A6AE','#FFFDF7','#FBD35E','#C9B5F0'][i%4],1.1);f.position.set(-12+i*2.2+rnd(-.5,.5),0,i%2?4.1+rnd(0,.8):-1.3-rnd(0,.7));g.scene.add(f)}
    /* fire station */
    const st=g.station=S.group([-3.2,0,-3.2],g.scene);S.box(7.4,4.2,3.4,clay('#F3B0A0'),[0,2.1,-.4],{to:st,round:.3});S.box(7.8,.5,3.8,clay('#E5665E'),[0,4.35,-.4],{to:st,round:.22});S.box(4.8,3.3,.4,clay('#8C6E68'),[.6,1.65,1.22],{to:st,round:.2});
    g.shutter=S.group([.6,1.65,1.45],st);for(let i=0;i<6;i++)S.box(4.6,.5,.14,clay(i%2?'#FFF8EC':'#F8EBD8'),[0,1.32-i*.53,0],{to:g.shutter,round:.05});
    S.cyl(.9,.9,1.6,clay('#F8CDBF'),[-2.9,5,-.4],{to:st});S.cone(1.15,1.1,clay('#E5665E'),[-2.9,6.3,-.4],{to:st});C.windowBox(st,[-2.55,2.3,1.35],{w:.9,h:1.1});
    const bell=g.bell=S.group([2.9,5.6,1.1],st);S.tube([[-.5,-1.1,-.4],[-.5,.5,-.2],[0,.62,0]],.07,clay('#8C6E68'),{to:bell});g.bellB=S.group([0,.5,0],bell);S.lathe('bell2',[[.27,0],[.25,.05],[.17,.16],[.14,.34],[.05,.42],[0,.42]],clay('#F6CB5C',{rough:.25,metal:.25}),[0,-.95,0],{to:g.bellB,s:2.1});S.ball(.15,clay('#F6CB5C',{rough:.25}),[0,-.98,0],{to:g.bellB});bell.userData.mid=[0,-.2,0];
    /* Bear's house far to the right */
    const h=g.house=S.group([26,0,-3.4],g.scene);S.box(6.4,5.2,3.6,clay('#FBE7C6'),[0,2.6,0],{to:h,round:.24});const roof=T.mesh(T.geo('roof',()=>{const s=new TH.Shape();s.moveTo(-4,0);s.lineTo(4,0);s.lineTo(0,2.7);s.closePath();const e=new TH.ExtrudeGeometry(s,{depth:4.2,bevelEnabled:true,bevelSize:.16,bevelThickness:.16,bevelSegments:4});e.translate(0,0,-2.1);return e}),clay('#7DB9C9'),[0,5.1,0],{to:h});
    S.box(1.4,2.4,.2,clay('#C98A62'),[-1.9,1.2,1.82],{to:h,round:.16});S.ball(.09,clay('#F6CB5C'),[-1.45,1.2,1.98],{to:h});g.wins=[[1.35,3.75],[-1.7,3.85],[1.35,1.6]].map(([x,y])=>{const w=S.group([x,y,1.82],h);S.box(1.5,1.4,.16,clay('#FFFDF7'),[0,0,0],{to:w,round:.12});S.box(1.2,1.1,.18,clay('#6D88A5',{rough:.4}),[0,0,.03],{to:w,round:.08,cast:false});S.box(1.7,.2,.5,clay('#FFFDF7'),[0,-.74,.14],{to:w,round:.07});return w});
    S.box(3.6,.4,.9,clay('#C98A62'),[2.2,.2,3],{to:h,round:.1});g.buds=[0,1,2].map(i=>{const f=C.THING.flower();f.scale.setScalar(.9);f.position.set(26+1.1+i*1.1,.35,-.4);f.userData.head.scale.setScalar(.3);f.userData.mid=[0,.9,0];g.scene.add(f);return f});
    g.tr=C.fireTruck();const tk=g.truck=g.tr.o;tk.position.set(-2.6,0,-1.7);g.scene.add(tk);tk.userData.mid=[0,1,0];g.react(tk,()=>{[523,392].forEach((f,i)=>M.tone(f,.2,'triangle',.12,i*.2));g.squash(tk,.06)});
    g.cat=C.animal(g,'cat',{at:[1.3,0,.6],s:.8});g.toto=C.animal(g,'bunny',{at:[-6.6,0,1],s:.8,ry:.5});g.bear=C.animal(g,'bear',{at:[21.4,0,.1],s:.95,ry:-.5});
    /* the shadow light walks with the camera */
    g.follow=x=>{g.sun.position.x=x-6;g.sun.target.position.x=x};
    g.upd.add(()=>g.follow(g.camLook.x));g.view([-1.6,5,16.6],[-1.4,2.9,-1],0);
  },
  async play(g,lv){
    const {cat,bear,toto,truck,tr}=g;
    const nSm=lv>=5?2:lv===4?3:1;const smokes=[];
    const mk=(w,k)=>{const o=S.group([0,0,0],g.scene);g.wins[w].getWorldPosition(o.position);o.position.z+=.75;o.position.y+=.1;const m=clay('#E4E0E6',{own:1,rough:1,rim:.2,env:.5});for(const [x,y,z,r] of [[-.55,-.05,0,.5],[0,.22,.1,.62],[.55,0,0,.5],[.1,-.25,.22,.5],[-.25,.45,-.05,.36],[.35,.5,0,.32]])S.ball(r,m,[x,y,z],{to:o,cast:false});C.face(o,.12,.7,1.25);o.scale.setScalar(k);o.m=m;o.k0=k;o.w=w;return o};
    (lv>=3?[[0,1.05],[1,.85],[2,.7]]:[[2,1.05]]).slice(0,nSm).forEach(([w,k])=>smokes.push(mk(w,k)));
    g.upd.add(()=>smokes.forEach((o,i)=>{if(o.done)return;o.children.forEach((c,j)=>{c.userData.p0=c.userData.p0||c.position.clone();c.position.y=c.userData.p0.y+Math.sin(g.t*1.4+j+i)*.05});o.rotation.z=Math.sin(g.t*.9+i)*.06}));
    /* bell */
    const swing=g.every(()=>{g.bellB.rotation.z=Math.sin(g.t*3)*.18});
    await g.tap(g.bell,{near:150,line:['딸랑딸랑! 종을 쳐 봐!','Ring the bell!']});for(let i=0;i<3;i++){M.tone(880,.6,'sine',.14,i*.35);M.tone(1320,.4,'sine',.05,i*.35)}swing();cat.hop(2);toto.hop();
    await g.tell('곰네 집에 연기가 왔어. 도와주자!',"Smoke at Bear's house. Let's help!",2.4);
    /* helmet */
    const hel=S.group([4.4,1.2,1.6],g.scene),hm=clay('#F8C746',{rough:.3});S.lathe('helm',[[0,.62],[.42,.56],[.72,.3],[.8,0],[1.02,-.06],[1,-.12],[.72,-.1],[.7,-.02]],hm,[0,0,0],{to:hel});S.box(.18,.2,1.3,hm,[0,.5,0],{to:hel,round:.08});S.cookie('star',s=>SHAPE.star(s),.25,clay('#E5665E'),[0,.28,.72],{to:hel,s:.2,r:[-.3,0,0]});S.cyl(.8,.9,.9,clay('#D9A878'),[4.4,.45,1.6],{to:g.scene});g.pop(hel);
    const r=await g.drag(hel,[cat.head,toto.head],{line:['모자를 씌워 줘!','Put on the helmet!']});const who=r.target===cat.head?cat:toto;await g.fly(hel,who.head.localToWorld(new V3(0,.68,0)),.35,.4);who.head.attach(hel);g.tw(hel.scale,{x:1.08,y:1.08,z:1.08},.2);who.mood('happy');await who.hop(1,.4);if(who===toto){g.say('토토도 대원이야!','Toto too!')}
    await g.tell('준비 끝!','Ready!',.8);snd.noise(1,250,1,.1);await g.tw(g.shutter.position,{y:4.6},1);g.shutter.visible=false;
    await cat.walk([-.4,0,-.2],4);await g.tw(cat.root.scale,{x:.01,y:.01,z:.01},.3);cat.root.visible=false;
    /* drive: pull the truck to the right along the road */
    const drv=C.animal(g,'cat',{s:.42,quiet:true});truck.add(drv.root);drv.root.position.set(1.15,1.62,0);drv.root.rotation.y=PI/2;drv.mood('happy');{const h=hel.clone();drv.head.add(h);h.position.set(0,.68,0);h.rotation.set(0,0,0);h.scale.setScalar(1.08)}
    await g.tw(truck.position,{z:1.4,x:-1},.9);g.view([1.5,4.8,14],[1.2,2,0]);await g.wait(1);let x=-1;const END=21.4;const dogStop=lv>=2&&lv<5?11:null;let dog=null;if(dogStop!=null)dog=C.animal(g,'dog',{at:[14.6,0,4.2],s:.85,ry:PI});
    const goal=new V3();let first=true,mv=0;const roll=g.every(dt=>{mv=lerp(mv,0,dt*3)});
    const driveTo=async lim=>{if(x<lim-.05)await driveStep(lim)};
    const driveStep=lim=>new Promise(res=>{let target=x;const s={type:'tap',drag:true,hintAt:()=>truck,goalAt:()=>goal.set(x+4.4,1,1.4)};
      const fin=()=>{stop();g.step=null;g.hand.stop();res()};
      const stop=g.every(dt=>{const nx=Math.min(lim,x+Math.min(7*dt,Math.max(0,target-x)));const d=nx-x;x=nx;truck.position.x=x;truck.position.y=Math.abs(Math.sin(x*1.6))*.07;truck.rotation.z=d>0?.02:0;tr.wheels.forEach(w=>{w.rotation.z-=d/.4});g.camPos.x=x+2.2;g.camLook.x=x+2;if(d>.001){if(Math.random()<.2)g.puff('steam',[x-2,.4,1.4],{n:1,size:.2,v:[-1,.4,0],life:.7});if((g.t*7|0)!==(g.pt|0)){g.pt=g.t*7|0;M.tone(98+(g.pt%2)*18,.09,'triangle',.09)}}
        if(x>=lim-.02)fin()});
      s.down=p=>{if(target>x+.5){[523,392].forEach((f,i)=>M.tone(f,.16,'triangle',.12,i*.16));g.squash(truck,.05);return true}const r=T.canvas.getBoundingClientRect(),c=g.screen(truck);if(Math.hypot(c[0]-(p.x-r.left),c[1]-(p.y-r.top))>340)return false;target=lim;snd.up();return true};s.missed=(p,n)=>{if(n>=2)target=lim};s.move=()=>{};s.up=()=>{};
      s.t0=g.t;g.step=s;g.hand.start({type:'swipe',at:()=>g.screen(truck),after:2600});if(first){first=false;g.say('부릉부릉! 차를 밀어 줘!','Vroom! Push the truck!')}});
    if(dogStop!=null){await driveTo(dogStop);dog.wave(2);
      await g.tap([truck,dog.root],{hint:truck,near:260,line:['강아지가 건너요. 멈춰!','Puppy is crossing. Stop!']});[523,392].forEach((f,i)=>M.tone(f,.2,'triangle',.12,i*.2));dog.mood('happy');await dog.walk([14.6,0,-1.6],2.6,PI*.0);await dog.wave(1);await g.tell('고마워! 다시 출발!','Thank you! Go!',1)}
    await driveTo(END);
    /* at Bear's house: everyone is outside, smiling */
    g.view([24.6,5.4,16.2],[24.8,3.5,-1.2]);bear.root.position.set(29.8,0,1.3);bear.mood('happy');bear.wave(3);await g.tell('웃는 연기다! 물로 간질간질!','A smiling smoke! Tickle it with water!',2.3);
    const hero=C.animal(g,'cat',{at:[23.6,0,1.9],s:.8,ry:.6});const h2=hel.clone();h2.scale.setScalar(1.08);hero.head.add(h2);h2.position.set(0,.68,0);h2.rotation.set(0,0,0);drv.root.visible=false;g.pop(hero.root,.8);
    if(lv>=3){const lad=tr.lad,ld=tr.ladder;lad.userData.mid=[1.6,.2,0];
      await g.rub(truck,2.5,{hint:lad,line:['사다리, 쭉쭉!','Ladder up, up!'],on:(q,k)=>{ld.rotation.z=k*.95;lad.scale.x=1+k*.45;if(Math.random()<.3)M.tone(300+k*300,.06,'triangle',.08)}});snd.sparkle();hero.hop()}
    /* hose: water follows the finger */
    const noz=S.group([24.6,1.5,2.6],g.scene);S.cyl(.14,.2,.8,clay('#F6CB5C',{rough:.3,metal:.2}),[0,0,0],{to:noz,r:[-PI/2+.3,0,0]});S.tube([[0,0,.4],[-.6,-1,.6],[-1.6,-1.3,.3],[-3,-.9,-.6]],.12,clay('#D98664'),{to:noz});const dst=new V3();let spray=0;const wat=g.every(()=>{if(spray<=0)return;snd.water();const a=noz.position,b=dst;for(let i=0;i<3;i++){const t=.62;g.puff('drop',a,{n:1,spread:.05,vs:.25,v:[(b.x-a.x)/t,(b.y-a.y)/t+4.5*t,(b.z-a.z)/t],grav:9,life:.68,size:.17})}noz.lookAt(b.x*2-a.x*1,b.y+1.5,b.z-2);noz.rotateY(PI);spray--});
    for(let i=0;i<smokes.length;i++){const o=smokes[i];const p0=o.position.clone();
      await g.rub(o,[2.5,2,1.5][i],{hint:o,radius:1.2,line:i?null:['쓱쓱, 물을 뿌려!','Spray, spray!'],on:(q,k)=>{dst.copy(q);spray=5;const s=o.k0*(1-k*.5);o.scale.set(s*(1+Math.sin(g.t*24)*.04),s,s);o.m.color.set('#E4E0E6').lerp(new TH.Color('#FFFFFF'),k);if(Math.random()<.06)snd.giggle()}});
      o.done=true;snd.sparkle();g.puff('bubble',o,{n:6,spread:.6,size:.2,life:1.8});g.tw(o.scale,{x:.7,y:.7,z:.7},.4,'back');g.fly(o,[p0.x+(i-1)*1.7+1,8.4,-2],2.2,.4);g.say(['안녕, 아기 구름아!','또 하나, 안녕!','모두 안녕!'][i],['Bye-bye, baby cloud!','Bye-bye!','Bye, clouds!'][i]);hero.hop();await g.wait(1.3)}
    wat();g.scene.remove(noz);
    if(lv>=4&&nSm===3){await g.tap(g.wins,{hint:g.wins[0],near:260,line:['창문을 콕 열자!','Open the window!']});for(let i=0;i<3;i++){const w=g.wins[i];await g.wait(.2);g.tw(w.children[1].scale,{y:.15},.4);g.tw(w.children[1].position,{y:.45},.4);snd.whoosh()}}
    /* flowers */
    g.view([26.6,4.4,13],[26.4,2.4,0]);const f0=await g.tap(g.buds,{near:260,line:['꽃을 콕!','Tap a flower!']});for(const f of [f0,...g.buds.filter(b=>b!==f0)]){await g.wait(.22);M.tone([523,659,784][g.buds.indexOf(f)],.3,'triangle',.12);const hd=f.userData.head;g.tw(hd.scale,{x:1,y:1,z:1},.5,'back');snd.sparkle();g.puff('spark',hd,{n:5,size:.09})}
    const bow=S.group([26,-1,-8],g.scene);['#F7A6AE','#F9C79A','#FBE39A','#B4DDAE','#AFD5F0','#C9B5F0'].forEach((c,i)=>S.arc(9-i*.42,.22,PI,clay(c,{alpha:.75,rim:0}),[0,0,0],{to:bow,cast:false}));g.tw(bow.position,{y:.5},1.6,'out');await g.tell('꽃이 피었네!','Flowers!',1);
    /* warm bread for everyone */
    toto.root.position.set(22.4,0,2.2);const guests=[bear,hero,toto];await Promise.all([bear.walk([28.4,0,2],4),hero.walk([24.8,0,2],3),toto.walk([26.6,0,2],4)]);g.view([26.6,4.2,12.4],[26.6,1.9,1]);
    const bk=S.group([26.6,0,4.4],g.scene);S.cyl(1.3,1.1,.5,clay('#D9A878'),[0,.4,0],{to:bk});S.ring(1.3,.12,clay('#C98A62'),[0,.66,0],{to:bk,r:[PI/2,0,0]});let br=[0,1,2].map(i=>{const o=S.group([26.6+(i-1)*.78,.95,4.4],g.scene);S.ball(1,clay('#E9A85C',{rough:.6}),[0,0,0],{to:o,s:[.42,.32,.36]});for(let j=-1;j<2;j++)S.caps(.03,.24,clay('#FBE0B0'),[j*.17,.29-Math.abs(j)*.05,.04],{to:o,r:[PI/2,0,.5],cast:false});return o});
    let hungry=guests.slice(),q=0;hungry.forEach(a=>a.mood('ah'));while(br.length){const r2=await g.drag(br,hungry.map(a=>a.head),{near:230,quiet:q++>0,line:['같이 빵 먹자! 하나씩!','Bread for everyone!']});br=br.filter(b=>b!==r2.item);const a=hungry.find(h=>h.head===r2.target);hungry=hungry.filter(h=>h!==a);await g.fly(r2.item,a.head.localToWorld(new V3(0,-.3,1.2)),.3,.4);const e=a.eat();await g.tw(r2.item.scale,{x:.02,y:.02,z:.02},.5,'in');g.scene.remove(r2.item);await e;a.mood('happy');if(q===1&&br.length===2){const b=br.shift(),a2=hungry.shift();await g.fly(b,a2.head.localToWorld(new V3(0,-.3,1.2)),.4,.8);const e2=a2.eat();await g.tw(b.scale,{x:.02,y:.02,z:.02},.5,'in');g.scene.remove(b);await e2;a2.mood('happy')}}
    if(lv>=5){g.view([22.4,4.4,13],[22,2,1]);g.truck.userData.mid=[0,1.1,0];const sp=new TH.Group();S.box(1.1,.6,.7,clay('#FBD35E',{rough:1}),[0,0,0],{to:sp,round:.2});sp.position.set(25,1,3.4);g.add(sp);g.pop(sp);await g.rub(truck,3,{tool:sp,toolOff:[0,.1,.5],radius:1.6,line:['소방차도 쓱쓱 씻자!','Wash the fire truck!'],on:q3=>{snd.squish();g.puff('foam',q3,{n:1,spread:.3,size:.2,life:1.4,v:[0,.3,.4]});if(Math.random()<.3)g.puff('bubble',q3,{n:1,size:.18})}});g.scene.remove(sp);g.puff('spark',truck,{n:12,spread:1.6,size:.12});snd.sparkle()}
    guests.forEach(a=>a.dance(true));g.joy(new V3(26.4,4.4,2));await g.tell('도와줘서 고마워! 최고야!','Thanks for helping! Great job!',3);guests.forEach(a=>a.dance(false));roll();
  }
});
})();
