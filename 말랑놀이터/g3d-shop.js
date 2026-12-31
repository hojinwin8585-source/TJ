/* 말랑 놀이터 3D 놀이 ⑤ 예전 가게를 3D로: 아이스크림 가게(ice3d) · 동물 미용실(hair3d) · 네일숍(nail3d)
   한 판 터치 6~9번. 같은 손짓을 잇지 않고, 첫 것과 마지막 것만 아이가 하면 가운데는 스스로 따라옵니다. 터치 약속은 설계/3D/터치상담.md */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C||!M.P3)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const NAME={bear:['곰','Bear'],cat:['고양이','Kitty'],dog:['강아지','Puppy'],bunny:['토토','Toto']};
const pickKind=(k,l)=>C.pickNew(k,l);
const TOP=1.5;
function counter(g,c='#EBC597',front='#C98A62',panel='#DDA47C',w=9.6){const tb=S.group([0,0,1.6],g.scene);S.box(w,.3,3.3,clay('#fff',{map:C.planks(c,c),rough:.55}),[0,TOP-.15,0],{to:tb,round:.12});S.box(w-.6,1.3,2.7,clay(front),[0,.62,0],{to:tb,round:.1});const n=Math.round(w/2.3);for(let i=0;i<n;i++)S.box(1.85,.86,.08,clay(panel),[(i-(n-1)/2)*2.15,.66,1.36],{to:tb,round:.08});C.ledge(g,c,w-1);return tb}
const guest=(g,k,at,s=1,o={})=>{const a=C.animal(g,k,Object.assign({at,s},o));a.root.userData.gy=at[1];a.K=k;return a};
/* a thing in the hand comes to a mouth, three bites */
async function bite(g,a,o){for(let i=0;i<3;i++){const s=o.scale.x;await a.eat();await g.tw(o.scale,{x:s*.72,y:s*.72,z:s*.72},.15,'in')}o.visible=false}

/* ============================== 아이스크림 가게 ============================== */
/* [색, 한글, 영어, 알갱이 색, 물결 색, 이름표 그림] */
const FLAVOR=[['#F7B3C2','딸기','Strawberry','#E5505A',null,'strawberry'],['#FFF1CC','바닐라','Vanilla',null,null,'milk'],['#A8764F','초콜릿','Chocolate','#5E3E30',null,'cookie'],['#A9DDC0','민트 초코','Mint chocolate','#5E3E30',null,'lettuce'],['#C9B2EA','포도','Grape','#8E6BC4',null,'grapes'],['#9FD3EF','소다','Soda','#FFFFFF','#FFFFFF','clam'],['#FBC465','오렌지','Orange',null,'#FFF1CC','orange'],['#FBE38A','바나나','Banana',null,'#A8764F','banana'],['#F58A93','수박','Watermelon','#4A3630',null,'watermelon'],['#FBC9A8','복숭아','Peach','#F58A93',null,'peach'],['#F6D27A','꿀','Honey',null,'#E3A03A','honey'],['#D9B48C','쿠키','Cookie','#6A4636','#FFF1CC','cookie'],['#F7B3C2','무지개','Rainbow',null,null,null],['#F5EBA0','레몬','Lemon',null,'#FFFFFF','lemon'],['#FFF3E8','치즈','Cheese','#F6C95C','#F7B3C2','cheese']];
/* f: 맛 한 줄(FLAVOR). 알갱이와 물결, 무지개까지 */
/* 주걱으로 퍼서 결이 거칠게 일어난 한 덩이 */
const icy=()=>T.geo('icyball',()=>{const q=new TH.SphereGeometry(.62,56,40),p=q.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.atan2(v.z,v.x),y=v.y/.62,n=Math.sin(y*15+Math.sin(a*2)*1.2+a)*.011+Math.sin(a*9+y*7)*.007+Math.sin(a*23+y*31)*.006+Math.sin(a*41-y*53)*.0045;v.multiplyScalar(1+n/.62*(1-Math.pow(Math.abs(y),6)));p.setXYZ(i,v.x,v.y,v.z)}q.computeVertexNormals();return q});
function scoop(c,f){const o=new TH.Group(),rb=f&&f[1]==='무지개',m=clay(c,{rough:.78}),bl=!rb&&M.BL&&M.BL.has('scoop'),rm=i=>rb?clay(['#F7A8B8','#FBC98A','#FBE88F','#A9DDA8','#9FD3EF','#C9B2EA'][i%6],{rough:.78}):m;if(bl)M.BL.mesh('scoop',{to:o,tint:c});else T.mesh(icy(),m,[0,.3,0],{to:o,s:[1,.88,1]});for(let i=0;i<17&&!bl;i++){const a=i*2.4;S.ball(1,rm(i),[Math.cos(a)*.54,.05+(i%3)*.03,Math.sin(a)*.54],{to:o,s:[.13+.04*(i%3),.1+.03*(i%2),.12+.03*(i%4)],r:[i,a,0]})}
  if(f&&f[1]==='바닐라')for(let i=0;i<22;i++){const a=i*2.4,y=.1+.7*(i/22),q=.612*Math.sqrt(Math.max(0,1-Math.pow((y-.3)/.55,2)));S.ball(.016,clay('#7A5A3E'),[Math.cos(a)*q,y,Math.sin(a)*q],{to:o,cast:false})}
  if(rb)for(let k=0;k<6;k++){const y=.16+k*.125,q=.6*Math.sqrt(Math.max(0,1-Math.pow((y-.3)/.56,2)));S.ring(q,.055,rm(k+1),[0,y,0],{to:o,r:[PI/2+.12,0,0],cast:false})}
  if(f&&f[3])for(let i=0;i<16;i++){const a=i*2.4,y=.12+.68*(i/16),q=.6*Math.sqrt(Math.max(0,1-Math.pow((y-.3)/.55,2)));S.ball(.055,clay(f[3],{rough:.4}),[Math.cos(a)*q,y,Math.sin(a)*q],{to:o,cast:false})}
  if(f&&f[4])S.tube(Array.from({length:18},(_,i)=>{const a=i*.62,y=.1+i/17*.72,q=.615*Math.sqrt(Math.max(0,1-Math.pow((y-.3)/.56,2)));return[Math.cos(a)*q,y,Math.sin(a)*q]}),.045,clay(f[4],{rough:.6}),{to:o,cast:false});
  o.userData.mid=[0,.3,0];return o}
/* 진열장 한 칸: 네모난 통에 물결치며 담긴 아이스크림과 이름표 */
function pan(f){const o=new TH.Group(),rb=f[1]==='무지개',m=clay(f[0],{rough:.8});S.box(1.36,.5,1.16,clay('#E6EBF2',{rough:.2,metal:.3,env:1.2}),[0,-.1,0],{to:o,round:.12});S.box(1.2,.4,1,m,[0,.06,0],{to:o,round:.14});
  for(let i=0;i<4;i++){const q=rb?clay(['#F7A8B8','#FBE88F','#A9DDA8','#9FD3EF'][i],{rough:.8}):m;S.ball(1,q,[-.42+i*.28,.26+(i%2)*.06,(i%2)*.1-.05],{to:o,s:[.24,.2,.46],r:[0,.35,0]})}
  if(f[4])S.tube(Array.from({length:12},(_,i)=>[-.5+i*.09,.46+Math.sin(i*1.4)*.03,Math.sin(i*1.9)*.3]),.05,clay(f[4],{rough:.6}),{to:o,cast:false});
  if(f[3])for(let i=0;i<14;i++){const a=i*2.4,q=Math.sqrt(i/14);S.ball(.055,clay(f[3],{rough:.4}),[Math.cos(a)*q*.52,.42-q*.08,Math.sin(a)*q*.4],{to:o,cast:false})}
  if(f[5]&&M.PT){const t=M.PT.food(f[5],.62);t.position.set(.34,.62,-.32);o.add(t)}else if(rb)for(let i=0;i<4;i++)S.arc(.3-i*.055,.03,PI,clay(['#F0607F','#FBD35E','#7CCB84','#6FB7E3'][i]),[.3,.5,-.34],{to:o,cast:false});
  if(M.PT)M.PT.bake(o);o.f=f;o.userData.mid=[0,.25,.2];return o}
/* 아이스크림 주걱 */
function scooper(){const o=new TH.Group(),st=clay('#DDE2EA',{rough:.12,metal:.45,env:1.6});S.lathe('scbowl',[[0,-.52],[.3,-.44],[.5,-.2],[.56,.06],[.5,.06],[.44,-.16],[.26,-.37],[0,-.44]],st,[0,0,0],{to:o});S.caps(.075,.6,st,[.72,.2,0],{to:o,r:[0,0,-1.1]});S.caps(.14,.75,clay('#F2789A',{rough:.25,env:1}),[1.4,.55,0],{to:o,r:[0,0,-1.1]});return o}
function cone(){const o=new TH.Group();if(M.BL&&M.BL.has('cone')){M.BL.mesh('cone',{to:o});return o}S.lathe('icone',[[0,-1.35],[.09,-1.3],[.58,-.05],[.6,.06],[.5,.08],[0,.02]],clay('#E8B873',{rough:.8}),[0,0,0],{to:o});for(let i=0;i<3;i++)S.ring(.2+i*.14,.028,clay('#C98F4E'),[0,-.98+i*.32,0],{to:o,r:[PI/2,0,0],cast:false});for(let i=0;i<8;i++){const a=i/8*PI*2;S.tube([[Math.cos(a)*.09,-1.28,Math.sin(a)*.09],[Math.cos(a+.35)*.61,-.02,Math.sin(a+.35)*.61]],.024,clay('#C98F4E'),{to:o,cast:false})}return o}
function cup(){const o=new TH.Group();S.lathe('icup',[[0,-.75],[.42,-.75],[.66,-.02],[.72,.05],[.62,.06],[.5,-.1],[0,-.1]],clay('#9CCBEA',{rough:.35}),[0,0,0],{to:o});S.ring(.66,.05,clay('#FFFDF7'),[0,.02,0],{to:o,r:[PI/2,0,0]});C.face(o,-.36,.56,.8);return o}
T.game('ice3d',{name:'아이스크림 가게',en:'Ice cream shop',max:5,look:{sky:['#E3D8F4','#FFF1F0']},
  build(g){
    C.room(g,{tile:['#FBF3FB','#F1E2F2'],lower:'#F4BBCB',lowerH:1.7,floor:['#EBCDA8','#E3C29B'],z:-4.4});C.windowBox(g.scene,[-4.6,5.7,-4.2],{w:2.8,h:2.4,curtain:'#C9B2EA'});
    C.shelf(g.scene,[4.6,5.6,-3.9],3.8,[C.jar('#F7B3C2'),C.jar('#FBE3A0'),C.jar('#A9DDC0'),C.jar('#9FD3EF')]);
    for(let i=0;i<9;i++)S.cookie('awn',s=>{s.moveTo(-.86,0);s.lineTo(.86,0);s.lineTo(.86,-.7);s.absarc(0,-.7,.86,0,-PI,true);s.lineTo(-.86,0)},.2,clay(i%2?'#FFFDF9':'#F59BAE'),[-6.9+i*1.72,9.1,-2.6],{to:g.scene});
    const big=S.group([-1.9,5.9,-3.8],g.scene);const k=cone();big.add(k);k.position.y=-.1;const s=scoop('#F7B3C2');big.add(s);const s2=scoop('#A9DDC0');s2.position.y=.75;s2.scale.setScalar(.85);big.add(s2);C.face(s,.32,.6,1);big.userData.mid=[0,.3,.3];g.react(big,()=>{snd.giggle();g.squash(big,.1)});
    counter(g,'#F6E3D2','#E9A3B4','#F4BECB');g.view([0,5.9,14.2],[0,2.6,0],0);
  },
  async play(g,lv){
    const kind=pickKind('ice',['bear','cat','dog']),a=guest(g,kind,[-3.1,.25,-1.5],1.05),toto=guest(g,'bunny',[3.6,.25,-1.7],.9,{ry:-.2});a.mood('sad');a.b=0;
    const heat=g.every(()=>{if(Math.random()<.05)g.puff('drop',a.head,{n:1,size:.13,v:[.6,1,.6],grav:4})});
    await g.tap(a.root,{line:[`${NAME[kind][0]}가 더워요! 시원한 것 줄까?`.replace('곰가','곰이').replace('강아지가','강아지가'),'So hot! Something cool?']});heat();a.mood('happy');a.clap();await g.tell('아이스크림 만들자!',"Let's make ice cream!",1.3);
    /* cone or cup */
    const bases=[cone(),cup()].map((o,i)=>{o.position.set(-1+i*2.2,TOP+(i?.78:1.38),2.7);g.add(o);g.pop(o,1);o.i=i;o.userData.mid=[0,-.4,.3];return o});
    const base=await g.tap(bases,{line:['콘에 담을까, 컵에 담을까?','A cone or a cup?']});g.say(base.i?'컵!':'콘!',base.i?'A cup!':'A cone!');bases.filter(b=>b!==base).forEach(b=>g.tw(b.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(b)));
    const X=0,by=TOP+(base.i?.8:1.36),SX=4.05,st=S.group([SX,TOP,2.1],g.scene);if(!base.i){S.cyl(.62,.75,.14,clay('#C98A62'),[0,.07,0],{to:st});S.ring(.36,.07,clay('#C98A62'),[0,.75,0],{to:st,r:[PI/2,0,0]});for(const q of[-1,1])S.caps(.05,.66,clay('#C98A62'),[.36*q,.42,0],{to:st})}g.pop(st);g.fly(base,[SX,by,2.1],.5,.8);a.look=base;toto.look=base;
    /* 진열장: 열 가지 맛이 두 줄로 */
    const cs=S.group([-.95,TOP,2.05],g.scene),wh=clay('#FFFFFF',{rough:.25});S.box(7.4,.5,3.2,wh,[0,.2,0],{to:cs,round:.16});S.box(7.42,.2,3.22,clay('#F59BB8',{rough:.3}),[0,.08,0],{to:cs,round:.08});S.box(6.9,.3,2.8,clay('#D9F1FF',{glow:'#CDEBFF',glowI:.3}),[0,.36,0],{to:cs,round:.08,cast:false});for(const q of[-1,1])S.box(.14,.8,3,wh,[3.62*q,.62,0],{to:cs,round:.06});S.box(7.3,.62,.07,clay('#E9F8FF',{alpha:.3,rough:.05,env:2}),[0,.8,-1.5],{to:cs,round:.03,cast:false});S.box(7.4,.12,.2,clay('#F59BB8',{rough:.3}),[0,1.12,-1.5],{to:cs,round:.05});
    const sf=k=>k.sort(()=>Math.random()-.5),fl=sf(FLAVOR.slice()).slice(0,10),tubs=fl.map((f,i)=>{const o=pan(f);o.scale.setScalar(.94);o.position.set(-2.82+(i%5)*1.41,.52+(i<5?.34:0),i<5?-.72:.68);o.rotation.x=.2;cs.add(o);return o});g.pop(cs);
    g.view([.15,7.7,12.4],[.15,2.5,.9]);const MAX=4,sug=M.__iceN||[1,2,3,3,3][lv-1];let n=0;
    const REST=[3.55,TOP+.62,3.9],sc=scooper();sc.position.set(...REST);g.add(sc);g.pop(sc);
    await g.wait(.5);const pile=S.group([0,.02,0],base);const balls=[];
    /* 스쿱은 네 개까지. 한 개를 올리면 종이 나오고, 다 됐으면 종을 땡 */
    const bell=new TH.Group();{const q=S.group([0,0,0],bell);S.lathe('mbell',[[0,0],[.22,-.02],[.34,-.2],[.4,-.7],[.6,-1.08],[.54,-1.08],[.34,-.7],[0,-.12]],C.fab('g#F7C948'),[0,.55,0],{to:q});S.ball(.17,clay('#E5605A'),[0,-.55,0],{to:q});S.ring(.13,.045,C.fab('g#F7C948'),[0,.66,0],{to:q});q.scale.setScalar(.92)}bell.userData.mid=[0,0,.3];bell.position.set(3.75,TOP+.72,3.95);bell.it=['다 됐다!','All done!'];bell.visible=false;g.add(bell);
    for(let i=0;i<MAX;i++){if(i===1){/* 주걱은 옆으로 비키고 그 자리에 종 */REST[0]=8.4;REST[1]=TOP+1.6;g.tw(sc.position,{x:8.4,y:TOP+1.6},.4);bell.visible=true;g.pop(bell);snd.fx('bell',{v:.35})}const t=await g.tap(i?[...tubs,bell]:tubs,{near:130,quiet:i>1,hint:i>=sug?bell:tubs[6+i%4],line:i?['더 쌓을까? 다 됐으면 종을 땡!','More scoops? Ring the bell when done!']:['무슨 맛 줄까? 골라 봐!','Which flavor? Pick one!']});if(t===bell){snd.fx('bell',{v:.6});g.tw(bell.rotation,{z:.4},.12).then(()=>g.tw(bell.rotation,{z:-.3},.16)).then(()=>g.tw(bell.rotation,{z:0},.14));await g.wait(.45);break}n=i+1;g.say(t.f[1]+'!',t.f[2]+'!');g.squash(t,.1);snd.squish();await g.wait(.5);const tp=cs.localToWorld(t.position.clone()).add(new V3(0,.62,.1));
      const s=scoop(t.f[0],t.f),K=1-.1*i;s.scale.setScalar(.01);sc.add(s);s.position.set(0,-.12,0);sc.rotation.z=0;await g.fly(sc,tp,.4,.7);
      /* 모두 아이가 직접 쓱쓱 퍼요 */
      await g.rub([t],1.5,{tool:sc,quiet:i>0,time:i?1.8:2.4,keepTool:true,toolOff:[0,.45,.1],near:240,radius:.55,line:['주걱으로 쓱쓱 퍼 보자!','Scoop, scoop!'],on:(q,k)=>{s.scale.setScalar(Math.max(.01,k*K));sc.rotation.z=Math.sin(g.t*12)*.22;snd.squish();if(Math.random()<.15)g.puff('spark',tp,{n:1,size:.08})}});
      sc.rotation.z=0;
      const to=new V3(SX,by+.05+i*.78,2.1);await g.fly(sc,to.clone().add(new V3(0,.75,0)),.5,1);g.scene.attach(s);g.tw(sc.rotation,{z:1.1},.2);g.tw(sc.position,{x:SX+.9,y:to.y+1.3},.3);await g.fly(s,to,.22,.05);s.rotation.set(0,s.rotation.y,0);pile.attach(s);balls.push(s);snd.plop();g.squash(s,.16);a.hop(1,.25);if(i)g.say(...[['두 개!','Two scoops!'],['세 개!','Three scoops!'],['네 개! 와, 높다!','Four scoops! So tall!']][i-1]);g.tw(sc.rotation,{z:0},.3);g.fly(sc,REST,.4,.4);await g.wait(.35)}
    g.tw(bell.scale,{x:.01,y:.01,z:.01},.25,'in').then(()=>g.scene.remove(bell));const topS=balls[balls.length-1],topY=()=>topS.getWorldPosition(new V3()).add(new V3(0,.75*topS.scale.y,0));
    g.tw(sc.position,{x:9,y:7},.5,'in');g.tw(cs.position,{x:-13},.7,'in').then(()=>g.scene.remove(cs));g.tw(st.position,{x:X},.7);await g.tw(base.position,{x:X},.7);
    const hi=n*.45;g.view([0,5.7+hi,11.8+hi*1.6],[0,2.5+hi*.75,.8]);
    /* syrup: hold, it runs down */
    if(lv>=2){const SY=[['#6B3E2A','초콜릿','Chocolate'],['#E5404E','딸기','Strawberry'],['#D98A2B','캐러멜','Caramel'],['#7FB04E','녹차','Green tea'],['#6B54B8','블루베리','Blueberry'],['#FBB52E','망고','Mango']],bs=SY.map((c,i)=>{const o=new TH.Group(),q=S.group([0,0,0],o),m=clay(c[0],{rough:.14,env:1.2});S.lathe('sybt',[[0,0],[.4,0],[.45,.08],[.43,.85],[.3,1.02],[0,1.02]],m,[0,0,0],{to:q});S.cone(.2,.5,clay('#FFFDF7'),[0,1.32,0],{to:q});S.cyl(.36,.4,.12,clay('#FFFDF7'),[0,1.04,0],{to:q});C.face(q,.5,.44,.8);o.q=q;o.c=c;o.m=m;q.rotation.x=0;q.position.y=.1;o.position.set(-3.6+i*1.44,TOP+.35,3.9);o.userData.mid=[0,.6,.4];g.add(o);g.pop(o);return o});
      const bt=await g.tap(bs,{near:150,line:['무슨 시럽을 뿌릴까?','Which syrup?']}),m=bt.m;g.say(bt.c[1]+' 시럽!',bt.c[2]+' syrup!');bs.forEach(o=>o!==bt&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(o)));g.tw(bt.rotation,{z:.9},.4);await g.fly(bt,[2.7,TOP+1.5+n*.45,2.2],.4,.5);

      const runs=[];for(let i=0;i<9;i++){const w=i/9*PI*2,r=S.caps(.1,.36,m,[Math.cos(w)*.52,.42,Math.sin(w)*.52],{to:topS,cast:false,r:[Math.sin(w)*.45,0,-Math.cos(w)*.45]});r.scale.setScalar(.01);r.d=.3+.5*Math.random();runs.push(r)}const cap=S.ball(1,m,[0,.56,0],{to:topS,s:[.01,.01,.01],cast:false});
      await g.hold([bt,base],1,{near:240,hint:bt,line:['꾹! 시럽을 주르륵!','Press! Pour the syrup!'],press:()=>{g.tw(bt.rotation,{z:2.3},.25);g.fly(bt,topY().add(new V3(1.25,1.5,.1)).toArray(),.25,.1)},on:k=>{snd.water();cap.scale.set(.54*k,.3*k,.54*k);runs.forEach(r=>{const q=clamp((k-r.d*.5)/.5,.01,1);r.scale.set(q,q*(.7+r.d*.6),q);r.position.y=.42-q*.1})}});g.tw(bt.position,{x:7,y:6},.6,'in')}
    /* sprinkles or a topping */
    /* 토핑 열두 가지 가운데 여섯. 2단계부터는 두 개를 올려요 */
    const F=(k,z,r)=>()=>{const o=new TH.Group(),q=M.CUT.piece(k,z);if(r)q.rotation.x=1.25;o.add(q);return o},tg=(...f)=>()=>{const o=new TH.Group();f.forEach(q=>q(o));return o};
    const tops=[['딸기','Strawberry',tg(o=>{if(M.BL&&M.BL.has('berryup'))M.BL.mesh('berryup',{to:o,s:.95,p:[0,-.42,0]});else o.add(C.THING.strawberry())})],['체리','Cherry',tg(o=>{if(M.BL&&M.BL.has('cherry')){M.BL.mesh('cherry',{to:o});return}S.ball(.36,clay('#D9303F',{rough:.08,env:1.5}),[0,0,0],{to:o});S.tube([[0,.3,0],[.08,.6,0],[.26,.8,0]],.03,clay('#7DA85E'),{to:o})})],
      ['와플 과자','Wafer',tg(o=>{for(let i=0;i<3;i++)S.box(.42,1.15,.1,clay(i%2?'#F6D9A6':'#D9A05F',{rough:.8}),[0,.15,(i-1)*.1],{to:o,round:.03});for(let i=0;i<4;i++)S.box(.44,.03,.32,clay('#C4874A'),[0,-.25+i*.27,0],{to:o,round:.01,cast:false});o.rotation.z=-.22})],
      ['초코 쿠키','Cookie',tg(o=>{S.cyl(.42,.42,.13,clay('#D9A05F',{rough:.85}),[0,0,0],{to:o,r:[PI/2,0,0]});for(let i=0;i<8;i++)S.ball(.06,clay('#5E3E30'),[Math.cos(i*2.4)*.12*Math.sqrt(i),Math.sin(i*2.4)*.12*Math.sqrt(i),.07],{to:o,cast:false})})],
      ['초코 막대','Chocolate stick',tg(o=>{for(const s of[-.11,.11]){S.caps(.06,1.1,clay('#E8B873',{rough:.7}),[s,.1,0],{to:o,r:[0,0,-s*1.6]});S.caps(.072,.7,clay('#6B3E2A',{rough:.2}),[s*1.35,.34,0],{to:o,r:[0,0,-s*1.6]})}})],
      ['오렌지','Orange',F('orange',1.05,1)],['바나나','Banana',F('banana',1.6,1)],['키위','Kiwi',tg(o=>{const d=M.CUT.disc('cucumber',.42,.13);d.rotation.x=1.25;o.add(d);S.ball(1,clay('#FFFBE8'),[0,.03,.07],{to:o,s:[.1,.09,.04],cast:false});for(let i=0;i<12;i++){const a=i/12*PI*2;S.ball(.022,clay('#3E3430'),[Math.cos(a)*.18,Math.sin(a)*.17+.02,.09-Math.sin(a)*.05],{to:o,cast:false})}})],
      ['블루베리','Blueberries',tg(o=>{for(let i=0;i<5;i++)S.ball(.2,clay('#5A63B5',{rough:.35}),[Math.cos(i*1.26)*.22,(i%2)*.16,Math.sin(i*1.26)*.22],{to:o})})],
      ['마시멜로','Marshmallows',tg(o=>{['#F9B4CB','#FFFDF7','#BFE3F5'].forEach((c,i)=>S.cyl(.19,.19,.26,clay(c,{rough:.85}),[(i-1)*.3,(i%2)*.16,0],{to:o,r:[0,0,(i-1)*.5]}))})],
      ['곰 젤리','Gummy bear',tg(o=>{const m=clay('#F0607F',{rough:.1,env:1.5,alpha:.9});S.ball(.2,m,[0,.3,0],{to:o});S.ball(1,m,[0,0,0],{to:o,s:[.22,.27,.18]});for(const s of[-1,1]){S.ball(.08,m,[s*.15,.45,0],{to:o});S.ball(.09,m,[s*.2,.05,.1],{to:o});S.ball(.1,m,[s*.13,-.22,.08],{to:o})}})],
      ['별 사탕','Star candy',tg(o=>S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBD35E',{rough:.15,env:1.3}),[0,0,0],{to:o,s:.5}))]].sort(()=>Math.random()-.5).slice(0,6).map((f,i)=>{const o=f[2](),h=S.group([-3.75+i*1.5,TOP+.55,i%2?4.05:3.75],g.scene);h.add(o);h.nm=f;g.pop(h);h.userData.mid=[0,0,.2];return h});
    let left=tops,K2=lv>=2?2:1;for(let j=0;j<K2;j++){const pick=(await g.drag(left,base,{near:150,quiet:j>0,hint:left[1],line:['위에 콕! 무엇을 올릴까?','What goes on top?']})).item;g.say(pick.nm[0]+'!',pick.nm[1]+'!');await g.fly(pick,topY().add(new V3(K2>1?(j?.24:-.24):0,.12-(K2>1?.06:0),.1)),.4,.7);pick.rotation.z+=K2>1?(j?-.25:.25):0;pile.attach(pick);snd.sparkle();g.squash(pile,.12);left=left.filter(t=>t!==pick)}left.forEach(t=>g.tw(t.scale,{x:.01,y:.01,z:.01},.3,'in'));
    if(lv>=3){const sh=S.group([2.3,TOP+.5,3.1],g.scene);S.cyl(.4,.46,.9,clay('#C9B2EA'),[0,0,0],{to:sh});S.ball(.42,clay('#FFFDF7'),[0,.48,0],{to:sh,s:[1,.6,1]});C.face(sh,.02,.46,.85);g.pop(sh);const spr=[];
      await g.rub(sh,2,{near:200,radius:2,line:['흔들흔들, 별가루 솔솔!','Shake, shake! Sprinkles!'],on:(q,k)=>{sh.position.set(X+Math.sin(g.t*16)*.35,topY().y+1.5,2);sh.rotation.z=PI+Math.sin(g.t*16)*.25;if(spr.length<k*34){const b=balls[Math.random()*balls.length|0],w=rnd(-.6,PI+.6),h=rnd(.12,.62),r=.56*Math.sqrt(Math.max(.1,1-Math.pow((h-.3)/.56,2)))+.03;const p=S.caps(.03,.1,clay(['#EE7C77','#FBD35E','#6FB7E3','#9ACB86','#C9B2EA'][spr.length%5]),[Math.cos(w)*r,h,Math.sin(w)*r],{to:b,cast:false,r:[rnd(0,3),0,rnd(0,3)]});spr.push(p);snd.noise(.03,4200,2,.03)}}});g.tw(sh.position,{x:7,y:6},.6,'in')}
    await g.tell('와! 완성이야!','Wow! All done!',1.1);
    /* give, eat, cream on the nose */
    await g.drag(base,a.head,{line:[`${NAME[kind][0]}에게 주자!`.replace('곰에게','곰에게'),'Give it!']});const mo=a.head.getWorldPosition(new V3()).add(new V3(.55,-1.15,1.25));await g.fly(base,mo,.45,.5);a.look=null;g.tw(base.scale,{x:.8,y:.8,z:.8},.3);await bite(g,a,base);
    S.ball(1,clay('#'+balls[balls.length-1].children[0].material.color.getHexString(),{rough:.8}),[.02,-.02,1.02],{to:a.head,s:[.17,.13,.1],cast:false});a.mood('happy');snd.giggle();await g.tell('코에 묻었다! 하하!','On your nose! Haha!',1.6);g.puff('spark',a.head,{n:6,size:.12});g.joy(new V3(-2.6,4.4,0));toto.clap();a.spin(.9);await g.tell('시원하고 맛있어! 고마워!','Cool and yummy! Thank you!',2.2);
  }
});
function rndOf(a){return a[Math.random()*a.length|0]}

/* ============================== 동물 미용실 ============================== */
const BOWC=['#F28CB0','#6FB7E3','#F6C95C','#9ACB86','#B79AE6'];
/* wild hair on the head: tufts that stick out; comb → smooth; dryer → a huge cloud; a style at the end */
function mop(a,c){
  const q=S.group([0,0,0],a.head),m=C.fab(c,{own:1,rough:.95}),t=[];for(let i=0;i<22;i++){const u=i/21,w=i*2.4,h=.28+.72*(1-u),r=Math.sqrt(1-h*h*.92),d=new V3(Math.cos(w)*r,h,Math.sin(w)*r*.9-.1);const s=S.group([d.x*.9,d.y*.82+.02,d.z*.85],q);if(d.z>.55&&d.y<.62)s.position.y+=.24;S.ball(1,m,[0,0,0],{to:s,s:[.3,.3,.3]});const sp=S.cone(.16,.62,m,[0,.38,0],{to:s});s.lookAt(s.position.clone().add(d));s.rotateX(PI/2+rnd(-.7,.7));s.rotateZ(rnd(-.6,.6));s.sp=sp;s.d=d;s.k=0;t.push(s)}
  return{q,m,t,comb(s){if(s.k)return false;s.k=1;return true},n:()=>t.filter(s=>s.k).length}}
T.game('hair3d',{name:'동물 미용실',en:'Pet hair salon',max:5,tour:1,look:{sky:['#D9ECDD','#FFF6E8']},
  build(g){
    C.room(g,{stripe:['#FBF0E0','#F6E5D2'],lower:'#A9D3BC',lowerH:1.6,floorTile:['#FBF4E8','#EBDDC9'],z:-4.2});C.windowBox(g.scene,[-5,5.6,-4],{w:2.5,h:2.3,curtain:'#F6C6A8'});C.shelf(g.scene,[4.9,5.4,-3.7],3.2,[C.jar('#F7B3C2'),C.jar('#9FD3EF'),C.plant(1),C.jar('#FBE3A0')]);
    /* round mirror with lights */
    const mi=g.mir=S.group([0,4.9,-3.9],g.scene);S.ring(1.95,.2,clay('#F6CB5C',{rough:.25,env:1.1}),[0,0,.1],{to:mi});S.cookie('mirr',s=>s.absarc(0,0,1.9,0,PI*2),.06,clay('#D5EDF5',{rough:.05,env:1.7}),[0,0,0],{to:mi,cast:false});for(let i=0;i<12;i++){const w=i/12*PI*2;S.ball(.15,clay('#FFF3CF',{glow:'#FFD98A',glowI:.45}),[Math.cos(w)*1.95,Math.sin(w)*1.95,.3],{to:mi,cast:false})}
    /* the chair */
    const ch=g.chair=S.group([0,0,.4],g.scene);S.cyl(1,1.15,.2,clay('#D8DCE2',{rough:.25,env:1}),[0,.1,0],{to:ch});S.cyl(.24,.24,.7,clay('#D8DCE2',{rough:.25,env:1}),[0,.45,0],{to:ch});S.cyl(1.35,1.25,.42,clay('#F0909C'),[0,.92,0],{to:ch});for(const s of[-1,1])S.caps(.2,.9,clay('#F7B3BC'),[1.38*s,1.5,.1],{to:ch,r:[PI/2,0,0]});
    S.cyl(1.05,1.05,.18,clay('#D9A878'),[4.4,1.5,1.6],{to:g.scene});S.cyl(.2,.42,1.45,clay('#C08E60'),[4.4,.7,1.6],{to:g.scene});g.toto=guest(g,'bunny',[-4.9,0,.4],.82,{ry:.5});g.view([0,5.2,15],[0,2.9,0],0);
  },
  async play(g,lv){
    const EX=M.PLUS&&M.PLUS.hair[lv];if(EX){await EX(g);return}
    const kind=pickKind('hair',['dog','cat','bear']),a=guest(g,kind,[0,1.12,.55],1),toto=g.toto,HC={dog:'#D9AE84',cat:'#F0A44E',bear:'#A8713F'}[kind];const h=mop(a,HC);a.mood('sad');toto.look=a.head;
    const lf=[0,1,2].map(i=>{const o=S.ball(1,clay('#8FC485'),[rnd(-.6,.6),.95+i*.08,.35-i*.25],{to:a.head,s:[.22,.05,.14],r:[0,i,.4]});return o});
    await g.tap(a.root,{near:260,line:['머리가 뻗쳤네! 예쁘게 해 줄까?','What wild hair! Shall we fix it?']});a.shake(.7);snd.giggle();await g.wait(.8);g.view([0,5,11.4],[0,3.1,.3]);
    /* comb */
    const cb=new TH.Group(),cm=clay('#B79AE6');S.box(1.5,.34,.2,cm,[0,.3,0],{to:cb,round:.1});for(let i=0;i<7;i++)S.caps(.055,.42,cm,[-.6+i*.2,0,0],{to:cb});cb.position.set(4.4,2.1,1.8);g.add(cb);g.pop(cb);
    await g.rub(a.root,3.4,{tool:cb,toolOff:[0,.5,.7],radius:1.5,line:['쓱쓱, 빗어 주자!','Comb, comb!'],on:(q,k)=>{snd.wind();const l=h.q.worldToLocal(q.clone());h.t.sort((x,y)=>(x.k-y.k)||(x.position.distanceTo(l)-y.position.distanceTo(l)));while(h.n()<Math.floor(k*h.t.length)){const s=h.t.find(z=>!z.k);h.comb(s);g.tw(s.sp.scale,{x:.05,y:.05,z:.05},.3);g.tw(s.scale,{x:1.12,y:1.12,z:1.12},.35,'back')}if(k>.25&&lf.length){const o=lf.pop();g.scene.attach(o);g.fly(o,[rnd(-3,3),.1,2.5],.9,1.5)}if(a.moodName!=='yum')a.mood('yum')}});
    lf.forEach(o=>o.parent&&o.parent.remove(o));a.mood('happy');await g.tell('매끈매끈해졌다!','So smooth!',1);
    /* style: three little wigs to choose from */
    const STY=[['동글동글 머리','Two round buns',(q,m)=>{S.ball(1,m,[0,.42,-.12],{to:q,s:[.98,.62,.86]});for(const s of[-1,1])S.ball(.46,m,[.72*s,.98,-.05],{to:q})}],['뽀글뽀글 머리','Curly hair',(q,m)=>{for(let i=0;i<17;i++){const w=i*2.4,y=.3+.75*(i/17),r=Math.sqrt(Math.max(.05,1.12-y*y));S.ball(.36,m,[Math.cos(w)*r*.9,y,Math.min(.62,Math.sin(w)*r*.8)-.1],{to:q})}}],['뾰족 왕관 머리','Crown hair',(q,m)=>{S.ball(1,m,[0,.42,-.12],{to:q,s:[.98,.55,.86]});for(let i=0;i<5;i++){const t=(i-2)*.42;S.ball(1,m,[Math.sin(t)*.85,.72+Math.cos(t)*.42,-.05],{to:q,s:[.2,.5,.24],r:[0,0,-t]})}}],['하트 머리','Heart hair',(q,m)=>{S.ball(1,m,[0,.4,-.12],{to:q,s:[.98,.55,.86]});for(const s of[-1,1])S.ball(1,m,[.42*s,1.05,-.05],{to:q,s:[.55,.66,.42],r:[0,0,-.55*s]})}]].sort(()=>Math.random()-.5).slice(0,3);
    const mod=STY.map((z,i)=>{const o=S.group([-1.95+i*2.75,1.15,3.3],g.scene);S.ball(1,clay('#FFF3E4'),[0,0,0],{to:o,s:[.98,.9,.9]});C.face(o,-.12,.86,1.5);const q=S.group([0,0,0],o);z[2](q,h.m);o.scale.setScalar(.7);g.pop(o,.7);o.z=z;o.userData.mid=[0,.3,.5];return o});
    const sel=await g.tap(mod,{near:190,line:['어떤 머리로 할까?','Which hair style?']});g.say(sel.z[0]+'!',sel.z[1]+'!');mod.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in'));
    /* 물을 칙칙 뿌리고, 가위로 싹둑: 아이가 한 번에 한 번씩 */
    {const wb=S.group([3,4.4,2.4],g.scene);S.cyl(.36,.4,.8,clay('#A8DDF5',{rough:.1,env:1.4}),[0,0,0],{to:wb});S.box(.3,.3,.3,clay('#FFFDF7'),[0,.52,0],{to:wb,round:.08});S.box(.5,.16,.18,clay('#F28CB0'),[-.3,.62,0],{to:wb,round:.05});S.caps(.05,.3,clay('#F28CB0'),[-.26,.36,0],{to:wb,r:[0,0,.3]});g.say('물을 칙칙! 머리를 자를 준비!','Spritz, spritz! Ready to cut!');await g.pop(wb);for(let i=0;i<3;i++){snd.fx('swoosh',{v:.25});g.squash(wb,.1);g.puff('drop',[2.3,5,2.2],{n:8,size:.1,v:[-2.6,-.2,-.8],vs:.6,spread:.2,life:.7,grav:1.5});await g.wait(.32)}g.tw(wb.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(wb))}
    const sz=S.group([3.2,4.3,2.6],g.scene),sm=clay('#DDE3EC',{rough:.15,metal:.35,env:1.5}),sa=[-1,1].map(q=>{const p=S.group([0,0,q*.03],sz);S.box(1.3,.2,.06,sm,[-.7,.02*q,0],{to:p,round:.03});S.ring(.26,.08,clay('#F28CB0',{rough:.3}),[.55,-.24*q,0],{to:p});p.rotation.z=-.28*q;return p});S.ball(.1,clay('#F6CB5C',{rough:.2}),[0,0,.1],{to:sz});g.pop(sz);const SN=[[1.75,4.9],[1.95,4.1],[1.6,5.3]];
    await g.strokes([a.root,sz],3,{near:320,hint:a.head,line:['가위로 싹둑! 머리를 자르자!','Snip, snip! You cut it!'],on:async i=>{await g.fly(sz,[SN[i][0],SN[i][1],2.3],.25,.2);snd.fx('snip',{v:.5,gap:120});sa.forEach((p,j)=>g.tw(p.rotation,{z:0},.12).then(()=>g.tw(p.rotation,{z:j?-.28:.28},.15)));g.say(['싹!','둑!','싹둑!'][i],'Snip!');g.puff('leaf',a.head,{n:1,size:.01});const tuft=S.ball(.16,h.m,a.head.getWorldPosition(new V3()).add(new V3(rnd(-1.6,1.6),1.6,.8)).toArray(),{to:g.scene});g.fly(tuft,[tuft.position.x*1.7,.15,2.4],.7,.8);g.squash(h.q,.06);await g.wait(.45)}});g.tw(sz.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(sz));
    g.tw(h.q.scale,{x:.98,y:.95,z:.98},.3);await g.tell('싹둑싹둑, 잘 잘랐다! 이제 말리자!','Nice cut! Now dry it!',1.3);
    /* dryer: hold, the hair becomes a cloud */
    const dr=S.group([3.1,4.1,1.8],g.scene),dm=clay('#F28CB0',{rough:.35});S.caps(.42,.7,dm,[0,0,0],{to:dr,r:[0,0,PI/2]});S.cyl(.36,.3,.3,clay('#FFFDF7'),[-.85,0,0],{to:dr,r:[0,0,PI/2]});S.caps(.2,.75,dm,[.25,-.75,0],{to:dr,r:[0,0,.2]});C.face(dr,.05,.43,.8);g.pop(dr);
    await g.rub(a.root,4,{tool:dr,time:3.2,toolOff:[1.9,.3,1],radius:1.4,near:300,line:['드라이어로 슝! 머리를 말리자!','Whoosh! Dry the hair!'],on:(q,k)=>{snd.wind();g.puff('steam',dr.position.clone().add(new V3(-1,0,-.2)),{n:1,size:.3,v:[-3,.2,-.4],vs:.3,life:.6});const s=.98+k*.38;h.q.scale.set(s,.95+k*.44,s);h.q.rotation.z=Math.sin(g.t*14)*.05;a.earDroop=-k*.3}});h.q.rotation.z=0;a.mood('wow');snd.up();g.squash(h.q,.12);toto.mood('wow');await g.tell('보송보송 다 말랐다!','All dry and fluffy!',1.4);g.tw(dr.position,{x:8,y:6},.6,'in');a.earDroop=0;snd.giggle();toto.mood('happy');
    /* a new color (3단계부터) */
    if(lv>=3){const col=six([['#F7B3CB','분홍','Pink'],['#A9D3F2','하늘색','Sky blue'],['#CDB6EE','보라','Purple'],['#FBE08C','노랑','Yellow'],['#A5E3CB','민트','Mint'],['#F9A56B','주황','Orange'],['#EE7C77','빨강','Red']]).map((c,i)=>{const sp=c[0]==='RAIN'?'R':c[0],o=S.group([-4+i*1.6,1.6,3.2],g.scene);S.ball(.52,C.fab(sp),[0,0,0],{to:o});for(let k=0;k<9;k++)S.ball(.18,C.fab(sp),[Math.cos(k*.7)*.46,Math.sin(k*1.9)*.3,Math.sin(k*.7)*.46],{to:o});g.pop(o);o.sp=sp;o.c=c;return o});
      const r=await g.drag(col,a.head,{line:['무슨 색 머리가 좋을까?','What color hair?']});await g.fly(r.item,a.head.getWorldPosition(new V3()).add(new V3(0,1.5,.9)),.35,.3);g.say(r.item.c[1]+' 머리!',r.item.c[2]+' hair!');g.puff('flour',a.head,{n:14,size:.3,spread:1.1});const nm=C.fab(r.item.sp,{own:1,rough:.95});h.q.traverse(o=>{if(o.material===h.m)o.material=nm});h.m=nm;const uN=nm.userData.uN;if(r.item.sp==='R')for(let i=0;i<7;i++){uN.value=i+1;const w=C.RAIN[i];M.tone(523+i*70,.2,'triangle',.12);await g.tell(w[1]+'!',w[2]+'!',.55)}else await g.wait(.8);col.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in'))}
    snd.whoosh();g.puff('spark',a.head,{n:12,size:.16,spread:1.4});await g.tw(h.q.scale,{x:.2,y:.2,z:.2},.2,'in');h.q.visible=false;const w=S.group([0,0,0],a.head);sel.z[2](w,h.m);g.pop(w,1.06);g.say(sel.z[0]+'!',sel.z[1]+'!');await g.wait(1.2);
    /* bow */
    const bs=shuf([...shuf(BOWC).slice(0,2),...shuf(GL).slice(0,2).map(f=>f[0]),'gR']).map((c,i)=>{const o=S.group([-3.7+i*1.85,1.75,3.2],g.scene),b=M.P3.bow(c);b.scale.setScalar(1.6);o.add(b);g.pop(o);return o});const r=await g.drag(bs,a.head,{line:['리본을 달아 주자!','Put on a ribbon!']});await g.fly(r.item,a.head.localToWorld(new V3(.42,.72,.78)),.35,.4);a.head.attach(r.item);snd.sparkle();a.mood('happy');bs.forEach(o=>o!==r.item&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in'));
    await g.tap([g.mir,a.root],{hint:a.root,near:320,line:['짜잔! 거울을 보자!','Ta-da! Look in the mirror!']});a.mood('wow');a.root.userData.gy=0;g.view([0,5.2,13.6],[0,2.7,0]);await g.fly(a.root,[0,0,2.7],.6,1);a.spin(1);await g.wait(1);a.mood('happy');toto.clap();g.joy(a.head.getWorldPosition(new V3()));await g.tell('정말 멋지다! 고마워!','So pretty! Thank you!',2.2);a.dance(true);await g.wait(1.2);
  }
});

const shuf=a=>a.slice().sort(()=>Math.random()-.5),GL=C.GLIT.filter(f=>/^g#/.test(f[0]));
const six=l=>shuf([...shuf(l).slice(0,3),...shuf(GL).slice(0,2),['RAIN','무지개','Rainbow']]);const sixPos=i=>[-3.55+i*1.42,0,i%5?.35:0];
/* 색 여섯 가지(고운 색 셋, 반짝이 둘, 무지개)와 매니큐어 병 */
function bottle(c,k){return()=>{const o=new TH.Group();if(c==='RAIN')C.RAIN.slice().reverse().forEach((r,i)=>S.cyl((.471-i*.0086)*k,(.48-i*.0086)*k,.1*k,clay(r[0],{rough:.12,env:1.2}),[0,(.06+i*.1)*k,0],{to:o}));else S.cyl(.42*k,.48*k,.7*k,c[0]==='g'?C.fab(c):clay(c,{rough:.12,env:1.2}),[0,.36*k,0],{to:o});S.cyl(.2*k,.2*k,.14*k,clay('#FFFDF7'),[0,.76*k,0],{to:o});S.cyl(.17*k,.23*k,.7*k,clay('#5B4A62',{rough:.3}),[0,1.16*k,0],{to:o});if(k>.8)C.face(o,.38,.46,.85);return o}}
M.S5={pan,scooper,cone,cup,scoop,bottle,FLAVOR,counter,guest,bite,NAME,TOP,mop};
})();
