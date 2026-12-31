/* 말랑 놀이터 3D 놀이 ② 피자 가게(pizza3d) · 소방차 출동(fire3d)
   대본: 설계/3D/놀이작가.md. 불꽃·사이렌·무서운 얼굴 없음 — 웃는 연기 구름을 물로 간질여 아기 구름으로 보냅니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp,tex}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);

/* ============================== 피자 가게 ============================== */
const TOPY=1.5;   // table top
/* 피자 재료: 도마에서 진짜로 썬 조각(food3d.js). 몇 개를 한 번에 올리는지와 크기 */
const P1=(k,s,n=1,sp=.2)=>()=>{const o=new TH.Group();for(let i=0;i<n;i++){const q=M.CUT.piece(k,s,.75);q.position.set(n>1?Math.cos(i*2.4)*sp:0,i*.03,n>1?Math.sin(i*2.4)*sp:0);q.rotation.y=i*1.7;o.add(q)}return o};
const TOP={tomato:{ko:'토마토',en:'Tomato',mk:P1('tomato',.6)},mushroom:{ko:'버섯',en:'Mushroom',mk:P1('mushroom',.54)},greenpepper:{ko:'피망',en:'Green pepper',mk:P1('greenpepper',.56)},paprika:{ko:'파프리카',en:'Bell pepper',mk:P1('paprika',.56)},corn:{ko:'옥수수',en:'Corn',mk:P1('kernel',.72)},sausage:{ko:'소시지',en:'Sausage',mk:P1('sausage',.36,2,.17)},bacon:{ko:'베이컨',en:'Bacon',mk:P1('bacon',.62)},pineapple:{ko:'파인애플',en:'Pineapple',mk:P1('pineapple',.56)},shrimp:{ko:'새우',en:'Shrimp',mk:P1('shrimp',.52)},onion:{ko:'양파',en:'Onion',mk:P1('rings',.6)},broccoli:{ko:'브로콜리',en:'Broccoli',mk:P1('broccoli',.5)},egg:{ko:'달걀',en:'Egg',mk:P1('egg',.52)},eggplant:{ko:'가지',en:'Eggplant',mk:P1('eggplant',.5)},potato:{ko:'감자',en:'Potato',mk:P1('potato',.52)},strawberry:{ko:'딸기',en:'Strawberry',mk:P1('strawberry',.46)}};
const SAUCE='#E0523F',DOUGH='#F7E3BE';
/* 메뉴 피자에만 오르는 재료 */
const few=f=>()=>{const o=new TH.Group();f(o,(c,p)=>clay(c,Object.assign({rough:.45},p)));return o};
Object.assign(TOP,{
  pepperoni:{ko:'페퍼로니',en:'Pepperoni',mk:few(o=>{const d=M.CUT.disc('pepperoni',.27,.05);o.add(d);S.ring(.255,.022,clay('#9E2C22',{rough:.3}),[0,.025,0],{to:o,r:[PI/2,0,0],cast:false})})},
  olive:{ko:'올리브',en:'Olive',mk:few((o,m)=>{for(const[x,z]of[[-.13,.05],[.14,-.06]])S.ring(.085,.05,m('#3E3644',{rough:.15,env:1.2}),[x,.03,z],{to:o,r:[PI/2,0,0]})})},
  beef:{ko:'고기',en:'Beef',mk:few((o,m)=>{for(let i=0;i<7;i++)S.ball(1,m(i%2?'#8A4E36':'#A5644A',{rough:.7}),[Math.cos(i*2.4)*.055*i*.6,.05,Math.sin(i*2.4)*.055*i*.6],{to:o,s:[.075+.02*(i%2),.06,.065],r:[0,i,0]})})},
  bulgogi:{ko:'불고기',en:'Bulgogi',mk:few((o,m)=>{for(let i=0;i<4;i++){const q=S.group([(i%2-.5)*.16,.05+i*.022,(i-1.5)*.1],o);q.rotation.y=i*.9;S.tube(Array.from({length:7},(_,j)=>[-.27+j*.09,Math.sin(j*1.7+i)*.035,Math.cos(j*1.2+i)*.03]),.075,m(['#7A4329','#92553A','#6B3A25','#A2613F'][i],{rough:.25,env:1.1}),{to:q,s:[1,.5,1]})}for(let i=0;i<5;i++)S.ball(1,m('#FBEBC4'),[Math.cos(i*2.4)*.16,.16,Math.sin(i*2.4)*.13],{to:o,s:[.026,.012,.016],r:[0,i,0],cast:false})})},
  scallion:{ko:'파',en:'Green onion',mk:few((o,m)=>{for(let i=0;i<4;i++)S.ring(.05,.022,m(i%2?'#7DB86B':'#B9DB9A'),[Math.cos(i*1.7)*.15,.03,Math.sin(i*1.7)*.15],{to:o,r:[PI/2,0,0]})})},
  mozza:{ko:'모차렐라',en:'Mozzarella',mk:few((o,m)=>{S.ball(1,m('#FFFDF4',{rough:.25}),[0,.03,0],{to:o,s:[.3,.06,.27]});S.ball(1,m('#FFF6DE',{rough:.25}),[.05,.07,.02],{to:o,s:[.18,.04,.15],cast:false})})},
  cheddar:{ko:'체더 치즈',en:'Cheddar',mk:few((o,m)=>{for(let i=0;i<5;i++)S.box(.3,.05,.06,m(i%2?'#F6A53A':'#F9B84E'),[(i%2-.5)*.12,.03+(i%3)*.03,(i-2)*.075],{to:o,round:.02,r:[0,(i%3-1)*.35+.3,0]})})},
  cream:{ko:'크림치즈',en:'Cream cheese',mk:few((o,m)=>{S.ball(1,m('#FFFFFF',{rough:.4}),[0,.06,0],{to:o,s:[.15,.09,.15]});S.ball(1,m('#FFFFFF',{rough:.4}),[0,.14,0],{to:o,s:[.07,.07,.07]})})},
  ham:{ko:'햄',en:'Ham',mk:few((o,m)=>{for(let i=0;i<2;i++){const q=S.group([(i-.5)*.24,.035+i*.02,(i-.5)*.1],o);q.rotation.y=i*.8+.2;S.box(.27,.05,.27,m('#F49A98'),[0,0,0],{to:q,round:.02});S.box(.27,.052,.04,m('#FBD3CB'),[0,.002,.09],{to:q,round:.01,cast:false})}})},
  mousse:{ko:'고구마 무스',en:'Sweet potato',mk:few((o,m)=>{for(const[r,y,s]of[[.13,.05,.1],[.08,.14,.085],[.03,.22,.06]])S.ring(r,s,m('#F9C64A',{rough:.5}),[0,y,0],{to:o,r:[PI/2,0,0]})})},
  wedge:{ko:'감자',en:'Potato',mk:few((o,m)=>{S.cookie('ptw',s=>{s.absarc(0,-.08,.27,.25,PI-.25,false);s.quadraticCurveTo(0,-.04,.262,-.013)},.1,m('#F6D27E',{rough:.5}),[0,.05,0],{to:o,r:[-PI/2,0,0]});S.arc(.262,.024,PI-.5,m('#B9793A',{rough:.7}),[0,.06,.08],{to:o,r:[-PI/2,0,.25],cast:false});for(let i=0;i<4;i++)S.ball(1,m('#5E9E4A'),[(i-1.5)*.12,.115,-.06-(i%2)*.06],{to:o,s:[.018,.01,.012],cast:false})})},
  basil:{ko:'바질',en:'Basil',mk:few((o,m)=>{for(const s of[-1,1]){S.ball(1,m('#4E9A4A',{rough:.35}),[s*.13,.05,0],{to:o,s:[.17,.03,.1],r:[0,s*.4,s*.25]});S.caps(.008,.2,m('#A9D08A'),[s*.13,.085,0],{to:o,r:[0,s*.4,PI/2],cast:false})}})}});
/* 메뉴: s 소스색, sk 소스 말, cut 도마에서 써는 것, t 올리는 차례 */
const MENU=[
  {k:'combi',ko:'콤비네이션 피자',en:'Combination pizza',t:['pepperoni','onion','beef','mushroom','greenpepper','olive','corn'],cut:['greenpepper','onion','mushroom']},
  {k:'bulgogi',ko:'불고기 피자',en:'Bulgogi pizza',s:'#A8613A',sk:['달콤한 불고기 소스, 쓱쓱!','Sweet bulgogi sauce!'],t:['bulgogi','onion','mushroom','paprika','corn','scallion'],cut:['onion','mushroom','paprika']},
  {k:'cheese',ko:'치즈 피자',en:'Cheese pizza',t:['mozza','cheddar','cream','basil'],cut:['cheese'],n:5},
  {k:'pepper',ko:'페퍼로니 피자',en:'Pepperoni pizza',t:['pepperoni','cheddar','basil'],cut:['sausage'],n:{pepperoni:13,cheddar:5,basil:3}},
  {k:'potato',ko:'포테이토 피자',en:'Potato pizza',s:'#FBEBC8',sk:['하얀 크림 소스, 쓱쓱!','Creamy white sauce!'],t:['wedge','bacon','onion','corn','scallion'],cut:['potato','bacon','onion']},
  {k:'hawaii',ko:'하와이안 피자',en:'Hawaiian pizza',t:['pineapple','ham','paprika','cheddar'],cut:['pineapple','paprika']},
  {k:'shrimp',ko:'새우 피자',en:'Shrimp pizza',s:'#F0906A',sk:['분홍 로제 소스, 쓱쓱!','Pink rosé sauce!'],t:['shrimp','broccoli','paprika','onion','olive'],cut:['broccoli','paprika','shrimp']},
  {k:'goguma',ko:'고구마 피자',en:'Sweet potato pizza',t:['mousse','corn','ham','cheddar'],cut:['sweetpotato']},
  {k:'mine',ko:'내 마음대로 피자',en:'My own pizza'}];
const NB=r=>r.t.length>5?4:r.t.length>4?5:6,cnt=(r,k)=>r.n&&r.n.constructor===Object?r.n[k]:r.n||NB(r);
/* 고르게 흩어진 자리: 가운데부터 바깥까지 */
const ring=(n,R)=>Array.from({length:n},(_,i)=>{const a=i*2.39996+.6,r=R*Math.sqrt((i+.5)/n);return[Math.cos(a)*r,Math.sin(a)*r]});
/* 메뉴판의 작은 피자 */
function mini(r){const o=new TH.Group();S.cyl(1.24,1.24,.07,clay('#C98A5A',{rough:.7}),[0,-.05,0],{to:o});S.lathe('minic',[[0,0],[.98,0],[1.12,.07],[1.12,.17],[1,.21],[.9,.12],[0,.1]],clay('#E9A85C',{rough:.6}),[0,0,0],{to:o});S.cyl(.95,.95,.03,clay(r.s||SAUCE,{rough:.3}),[0,.12,0],{to:o,cast:false});S.cyl(.9,.9,.04,M.CUT.melt(),[0,.14,0],{to:o,cast:false});
  if(r.t){const L=[];r.t.forEach((k,j)=>{for(let i=0;i<Math.max(2,Math.round(cnt(r,k)*.7));i++)L.push([k,i*r.t.length+j])});L.sort((a,b)=>a[1]*7919%97-b[1]*7919%97);ring(L.length,.78).forEach(([x,z],i)=>{const q=TOP[L[i][0]].mk();q.scale.setScalar(.78);q.position.set(x,.17,z);q.rotation.y=i*1.7;o.add(q)})}else{['strawberry','corn','greenpepper','tomato'].forEach((k,i)=>{const q=TOP[k].mk();q.position.set(Math.cos(i*1.57+.7)*.48,.18,Math.sin(i*1.57+.7)*.48);q.scale.setScalar(.9);o.add(q)});S.cookie('star',s=>SHAPE.star(s),.25,clay('#FBD35E',{rough:.2,env:1.2}),[0,.36,0],{to:o,s:.3,r:[-1.2,0,0]})}
  o.traverse(m=>{if(m.isMesh)m.castShadow=false});M.PT.bake(o);o.r=r;return o}
let seenPz=[];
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
    S.cyl(1.95,1.95,.1,clay('#D9A878',{rough:.6}),[0,TOPY+.05,0],{to:tb});g.board=tb;C.ledge(g,'#EBC597',8.6,-.2);
    g.view([0,6,14.2],[.1,2.4,0],0);
  },
  async play(g,lv){
    const cx=-.2,cz=1.6,Y=TOPY+.1,mainK=lv>=5?'bear':'bear';
    const bear=C.animal(g,mainK,{at:[lv>=5?-3.1:-3.9,.25,-1.5],s:1.05});const others=lv>=5?[C.animal(g,'cat',{at:[1,.25,-1.6],s:.95}),C.animal(g,'dog',{at:[3,.25,-1.5],s:.92})]:[];
    const toto=C.animal(g,'bunny',{at:[lv>=5?-5.5:2.5,.25,-1.6],s:.9,ry:lv>=5?.4:-.15});const all=[bear,...others,toto];all.forEach(a=>{a.root.userData.gy=.25});bear.mood('sad');
    /* the tummy rumbles */
    const rum=g.every(()=>{const k=(g.t%2.2);bear.body.position.x=k<.5?Math.sin(g.t*40)*.03:0;if(k<.5&&!rum.d){rum.d=1;snd.slide(110,80,.4,.12,'triangle')}else if(k>.5)rum.d=0});
    await g.tell('곰이 배고파! 피자 줄까?','Bear is hungry! Pizza?',1.5);rum();bear.body.position.x=0;bear.mood('happy');bear.clap();toto.hop();await g.tell('피자 만들자!',"Let's make pizza!",1.3);bear.mood('idle');
    g.view([-.1,6.6,10.6],[-.1,1.9,.7]);
    /* 메뉴판: 여섯 가지 피자 가운데 고르기 */
    const lst=MENU.filter(r=>r.t).sort((a,b)=>seenPz.lastIndexOf(a.k)-seenPz.lastIndexOf(b.k)||Math.random()-.5),six=[...lst.slice(0,lv>=2?5:6),...(lv>=2?[MENU[8]]:[])].sort(()=>Math.random()-.5);if(M.__pizza=M.__pizza||window.__pz)six[0]=MENU.find(r=>r.k===M.__pizza);const mb=S.group([cx,Y-.1,2.3],g.scene);mb.scale.setScalar(.74);S.box(9,5,.2,clay('#8A5A42',{rough:.8}),[0,2.15,-.35],{to:mb,round:.2,r:[-.42,0,0]});S.box(8.6,4.6,.2,clay('#FFF6E4',{rough:.8}),[0,2.17,-.28],{to:mb,round:.16,r:[-.42,0,0]});
    const mns=six.map((r,i)=>{const o=mini(r),h=S.group([(i%3-1)*2.75,i<3?3.18:1.08,i<3?-.62:.3],mb);h.rotation.x=1.08;h.add(o);h.r=r;h.userData.mid=[0,0,0];return h});mb.position.y=-5;g.tw(mb.position,{y:Y+.02},.6,'back');await g.wait(.6);const mp=await g.tap(mns,{near:150,line:['무슨 피자를 만들까? 골라 봐!','Which pizza? Pick one!']}),rec=mp.r;seenPz.push(rec.k);g.squash(mp,.1);snd.sparkle();g.puff('star',mp,{n:6,size:.16});await g.tell(rec.ko+'!',rec.en+'!',1.2);g.tw(mb.position,{y:-6},.55,'in').then(()=>g.scene.remove(mb));
    /* 진짜 순서: 손 씻기 → 재료 꺼내기 → 씻기 → 썰기 → 반죽 → 소스 → 치즈 → 올리기 → 굽기 → 자르기 */
    await M.KIT.hands(g,{toto,y:Y-.1,x:cx});
    /* the child opens the fridge and picks: one kind or many (what was bought at the market is there too) */
    let got,items=[];if(rec.t){got=rec.cut;items=got.map((k,i)=>{const o=M.PT.food(k,1.1);o.k=k;o.position.set(cx+(i-(got.length-1)/2)*1.7,Y+.05+(o.userData.h||1)/2,cz+.6);g.add(o);g.pop(o,1,.35+i*.12);return o});g.say('재료를 준비하자!','Get the toppings ready!');await g.wait(1)}else{got=await M.PT.visit(g,{at:[-11.4,0,-1.9],keys:['tomato','mushroom','greenpepper','paprika','corn','sausage','bacon','pineapple','shrimp','onion','broccoli','egg','eggplant','potato','strawberry'],min:[1,1,2,2,3][lv-1],max:5,tap:false,back:false,c:'#F6B8A8',rec:['sausage','corn','mushroom'],recSay:['피자에는 소시지랑 옥수수가 잘 어울려!','Sausage and corn go well on pizza!'],pick:['피자에 무엇을 올릴까? 골라 봐!','What goes on the pizza?']});items=[...g.basketO.children].filter(o=>o.k);items.forEach(o=>g.scene.attach(o));gone2(g,[g.basketO,g.fridgeO.stool])}
    g.view([-.1,7.2,10.2],[-.1,1.9,.9]);await M.KIT.rinse(g,items,{y:Y-.05,x:cx,z:cz+.4});{const cut=await M.CUT.station(g,got,{y:Y,x:cx,z:cz+.55,bz:.35,from:items,show:.5,line:['칼로 슥삭슥삭! 재료를 썰자!','Slice, slice! You do it!']});gone2(g,[...cut,...cut.bowls])}g.view([-.1,6.6,10.6],[-.1,1.9,.7]);await g.wait(.3);
    /* dough */
    const pz=S.group([cx,Y,cz],g.scene);const dm=clay(DOUGH,{own:1,rough:.7});const dough=S.ball(1,dm,[0,.5,0],{to:pz,s:.62});dough.userData.base=null;const crust=S.lathe('crust',[[0,0],[.9,0],[1,.06],[1,.15],[.92,.2],[.84,.12],[0,.1]],dm,[0,0,0],{to:pz});crust.visible=false;pz.userData.mid=[0,.3,0];await g.pop(pz);
    all.forEach(a=>{a.look=pz});
    const flat=async()=>{snd.squish();snd.thud();g.puff('flour',pz.position.clone().setY(Y+.3),{n:8,spread:.7,size:.1,v:[0,.8,.4]});await g.tw(dough.scale,{x:1.05,z:1.05,y:.22},.22,'out');dough.position.y=.2;await g.wait(.12)};
    const setR=v=>crust.scale.set(v,1.2,v),R=1.62;
    if(lv<=2){await g.tap(pz,{near:260,line:['콕! 납작해져라!','Push! Flat!']});await flat();dough.visible=false;crust.visible=true;setR(1);toto.hop(1,.25);await g.tw(crust.scale,{x:R,z:R},.5,'back');faceOn(g,pz)}
    else if(lv===3){const pin=new TH.Group();S.caps(.24,1.5,clay('#D9A06B',{rough:.5}),[0,0,0],{to:pin,r:[0,0,PI/2]});for(const q of[-1,1])S.caps(.1,.36,clay('#C08350'),[1.2*q,0,0],{to:pin,r:[0,0,PI/2]});pin.position.set(3.3,Y+.3,2.2);g.add(pin);g.pop(pin);
      await g.rub(pz,3,{tool:pin,toolOff:[0,.38,.1],radius:1.4,line:['쓱쓱, 넓게 넓게!','Roll, roll! So big!'],on:(q,k)=>{if(!crust.visible){dough.visible=false;crust.visible=true}setR(.75+k*(R-.75));snd.squish();pin.children[0].rotation.x+=.3;if(Math.random()<.2)g.puff('flour',q,{n:1,size:.08})}});pin.visible=false;faceOn(g,pz)}
    g.shapeCut=null;
    if(lv>=4){flat();const cs=[['circle','동그라미','Circle'],['heart','하트','Heart'],['flower','꽃','Flower']].map(([k,ko,en],i)=>{const o=S.group([-3.2+i*3,i===1?Y+.07:TOPY+.07,3.35],g.scene);S.tube(edge(k).map(([x,z])=>[x/1.62,0,z/1.62]),.09,clay(['#F6CB5C','#F28CA0','#9CCBEA'][i],{rough:.3,metal:.15}),{to:o});o.scale.setScalar(.62);g.pop(o,.62);return Object.assign(o,{k,ko,en})});
      const c=await g.tap(cs,{line:['어떤 모양이 좋아?','Which shape?']});g.say(c.ko+' 피자!',c.en+' pizza!');await g.fly(c,[cx,Y+.25,cz],.5,1.2);await g.tw(c.scale,{x:1.62,y:1.4,z:1.62},.3);snd.thud();g.squash(pz,.08);dough.visible=false;g.shapeCut=c.k;if(c.k==='circle'){crust.visible=true;setR(R)}else pz.add(shapeCrust(c.k,dm));await g.tw(c.position,{y:6},.6,'in');g.scene.remove(c);cs.filter(x=>x!==c).forEach((x,i)=>{g.fly(x,[i?-4.1:3.9,Y+.1,2.5],.6)});faceOn(g,pz)}
    const RAD=radius(g.shapeCut||'circle'),inside=(x,z)=>Math.hypot(x,z)<RAD(Math.atan2(z,x))*.86;
    /* sauce: little discs that melt together where the finger went */
    const cm=M.CUT.melt();const sm=clay(rec.s||SAUCE,{rough:.28,env:.8}),blobs=[];const ladle=new TH.Group();S.ball(1,clay('#D8DCE2',{rough:.2,env:1}),[0,0,0],{to:ladle,s:[.36,.24,.36]});S.ball(1,sm,[0,.1,0],{to:ladle,s:[.29,.1,.29]});S.caps(.05,1.2,clay('#D8DCE2',{rough:.2,env:1}),[.45,.62,0],{to:ladle,r:[0,0,-.6]});ladle.position.set(3.2,Y+.4,2);g.add(ladle);g.pop(ladle);
    const spots=[];for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i/46)*1.4;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(inside(x*1.04,z*1.04))spots.push([x,z])}
    const lay=(x,z)=>{const b=S.cyl(.36,.36,.05,sm,[x,.235+Math.random()*.008,z],{to:pz,cast:false});const s=.8+Math.random()*.4;b.scale.setScalar(.1);b.scale.y=1;g.tw(b.scale,{x:s,z:s},.3,'out');blobs.push(b)};
    g.view([-.1,8.2,8.6],[-.1,1.6,.9]);
    await g.rub(pz,3.5,{tool:ladle,toolOff:[0,.25,.05],radius:1.5,line:rec.sk||['빨간 토마토 소스, 쓱쓱!','Red tomato sauce! Spread it!'],on:(q,k)=>{snd.squish();const l=pz.worldToLocal(q.clone());spots.sort((a,b)=>Math.hypot(b[0]-l.x,b[1]-l.z)-Math.hypot(a[0]-l.x,a[1]-l.z));const n=Math.ceil((1-k)*46);let c=0;while(spots.length&&(spots.length>n||(c<1&&Math.hypot(spots[spots.length-1][0]-l.x,spots[spots.length-1][1]-l.z)<.4))&&c<4){const s=spots.pop();lay(s[0],s[1]);c++}}});
    spots.forEach(s=>lay(s[0],s[1]));ladle.visible=false;
    /* cheese snow */
    const cb=S.group([3.1,Y+.05,2],g.scene);S.lathe('bowl',[[0,0],[.4,0],[.75,.3],[.86,.6],[.78,.6],[.62,.28],[0,.12]],clay('#FFFDF7',{rough:.3}),[0,0,0],{to:cb});for(let i=0;i<22;i++)S.box(.3,.07,.07,clay(i%2?'#FBD873':'#FFE9A3'),[rnd(-.4,.4),.5+rnd(0,.25),rnd(-.4,.4)],{to:cb,round:.03,r:[0,rnd(0,3),rnd(-.4,.4)]});cb.userData.mid=[0,.5,0];g.pop(cb);const cheese=[];
    await g.hold(cb,1,{line:['꾹~ 치즈 눈이 온다!','Press! Cheese snow!'],press:()=>g.fly(cb,[cx+.9,Y+2.1,cz-.2],.35,.3).then(()=>{cb.rotation.z=1.1}),off:()=>{},on:k=>{while(cheese.length<k*64){const a=rnd(0,PI*2),r=Math.sqrt(Math.random())*1.35,x=Math.cos(a)*r,z=Math.sin(a)*r;if(!inside(x*1.12,z*1.12))continue;const c=S.box(.3,.07,.07,clay(cheese.length%2?'#FBD873':'#FFE9A3',{rough:.5}),[x,2.2+Math.random(),z],{to:pz,round:.03,r:[0,rnd(0,3),0],cast:false});cheese.push(c);g.tw(c.position,{y:.29+Math.random()*.05},.5,'in');if(cheese.length%6===0)snd.noise(.05,3000,1,.04)}}});
    g.scene.remove(cb);S.box(.26,.06,.06,clay('#FBD873'),[0,.02,1.09],{to:bear.head,round:.02,r:[0,.3,.5]});bear.mood('wow');snd.giggle();await g.wait(.5);
    const kinds=rec.t||got,per=rec.t?1:kinds.length===1?3:kinds.length<=3?2:1;const placed=[];g.view([-.1,7,10],[-.1,1.8,1.1]);
    const bowls=kinds.map((k,i)=>{const o=S.group([kinds.length===1?3.2:kinds.length===2?(i?3.2:-3.6):[-3.7,3.1,3.6,-3.3,-3.2,-4.5,2.8][i],Y,kinds.length>=3?[1.9,2.95,1.4,.6,3.2,.05,.1][i]:2],g.scene);S.lathe('bowl',[[0,0],[.4,0],[.75,.3],[.86,.6],[.78,.6],[.62,.28],[0,.12]],clay(['#F8CDAF','#CFE3C2','#CFE0F3','#F9E0A8','#E3D3F3','#F9C6D4','#FFFDF7'][i],{rough:.3}),[0,0,0],{to:o});o.k=k;o.more=[];/* 그릇에 수북이 */if(rec.t)for(let j=0;j<5;j++){const t=TOP[k].mk();t.position.set(Math.cos(j*2.4)*.3,.34+(j%3)*.07,Math.sin(j*2.4)*.3);t.rotation.set(.3*(j%2?1:-1),j*1.4,.2);o.add(t);o.more.push(t)}if(kinds.length>5)o.scale.setScalar(.8);for(let j=0;j<per;j++){const t=TOP[k].mk();t.userData.k=k;t.scale.setScalar(rec.t?1.1:1.35);t.position.set(o.position.x+(j-(per-1)/2)*.42,Y+.55+j*.05,o.position.z+rnd(-.1,.1));t.rotation.x=.35;g.scene.add(t);t.userData.mid=[0,.1,0];placed.push(t)}g.pop(o,o.scale.x);return o});
    let left=placed.slice(),first=true,note=0;const tops=[],slots=[[-.7,-.3],[.65,-.4],[0,.6],[-.62,.52],[.75,.35],[0,-.75]].map(([x,z])=>{const q=Math.min(1,RAD(Math.atan2(z,x))*.72/Math.hypot(x,z));return[x*q,z*q]});
    const EN=rec.t?70:40,extra=[];for(let i=0;i<EN;i++){const a=i*2.4+.5,r=(rec.t?.05:.3)+Math.sqrt(i/EN)*(rec.t?1.4:1.1);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(inside(x*1.18,z*1.18))extra.push([x,z])}const used=[];const free=()=>{let b=null,bd=-1;for(const e of extra){let d=9;for(const u of used)d=Math.min(d,Math.hypot(u[0]-e[0],u[1]-e[1]));if(d>bd){bd=d;b=e}}return bd>(rec.t?.16:.3)?b:null};
    const land=async item=>{left=left.filter(x=>x!==item);const s=rec.t?(free()||[0,0]):slots.shift(),to=pz.localToWorld(new V3(s[0],.32,s[1]));await g.fly(item,to,.28,.5);item.rotation.set(0,rnd(0,3),0);pz.attach(item);tops.push(item);used.push(s);{const bo=bowls.find(b=>b.k===item.userData.k),m=rec.t?cnt(rec,item.userData.k)-1:kinds.length<=2?3:2;if(rec.t&&bo)bo.more.forEach((q,i)=>g.tw(q.scale,{x:.01,y:.01,z:.01},.25,'in',i*.05));for(let e=0;e<m;e++){const f=free();if(!f)break;used.push(f);const c=TOP[item.userData.k].mk();c.userData.k=item.userData.k;const z=(rec.t?1.05:1.35)*(.82+Math.random()*.24);c.scale.setScalar(z);c.position.set(f[0],1.5,f[1]);c.rotation.y=rnd(0,6);pz.add(c);tops.push(c);g.tw(c.position,{y:.31+Math.min(.12,tops.length*.004)+Math.random()*.03},.28,'in',e*.07)}}g.squash(pz,.05);snd.squish();M.tone([523,587,659,784,880,1047][note++%6],.2,'triangle',.12)};
    while(left.length){const {item}=await g.drag(left,pz,{quiet:!first,line:['피자에 올려 줘!','Put them on!'],hint:left[0]});first=false;const t=TOP[item.userData.k];g.say(t.ko+' 쏙!',t.en+'!');await land(item);
      const same=left.filter(x=>x.userData.k===item.userData.k);let go=kinds.length===1?same.slice(0,Math.max(0,same.length-1)):same;for(const o of go){o.position.y+=.1;await land(o)}
      /* 재료가 많을 때만(다섯 가지 넘게) 가운데 것 몇 가지를 친구가 도와줌 */
      while(kinds.length>5&&new Set(left.map(o=>o.userData.k)).size>4){const o=left[0],w=TOP[o.userData.k];g.say(w.ko+'!',w.en+'!');for(const q of left.filter(x=>x.userData.k===o.userData.k)){q.position.y+=.1;await land(q)}await g.wait(.25)}}
    faceOn(g,pz,true);
    await g.wait(.5);bowls.forEach(b=>g.tw(b.position,{y:-2},.5,'in'));
    /* oven */
    g.view([1.4,5.4,12.6],[2,2.2,0]);const mouth=g.oven.localToWorld(new V3(0,1.25,1.7));
    await g.drag(pz,mouth,{near:300,line:['화덕에 쏙!','Into the oven!'],hint:pz});await g.fly(pz,mouth,.55,1);await g.tw(pz.scale,{x:.62,y:.62,z:.62},.25);await g.fly(pz,g.oven.localToWorld(new V3(0,1.2,.9)),.4,.1);g.door.visible=true;g.pop(g.door);snd.thud();
    g.say('노릇노릇 구워져라!','Bake, bake!');snd.roll(g,'fire',3,.5);{const bk={k:0},on=k=>{g.hole.material.emissiveIntensity=.2+k*.9;snd.noise(.05,300,1,.02);dm.color.set(DOUGH).lerp(new TH.Color('#E9A85C'),k);if(Math.random()<.1)g.puff('steam',g.oven.localToWorld(new V3(0,5.4,0)),{n:1,size:.3,life:1.6,grow:1})};const st=g.every(()=>on(bk.k));g.react(g.door,()=>{snd.plop();g.squash(g.door,.08);g.puff('heart',g.oven.localToWorld(new V3(0,3.4,2)),{n:2,size:.16})});await g.tw(bk,{k:1},3,'lin');on(1);st();g.unreact(g.door)}
    cheese.forEach(c=>{c.material=clay('#FBCF62',{rough:.3});g.tw(c.scale,{x:1.25,y:.6,z:2.2},.4)});
    /* 구워지며 녹아 퍼진 치즈, 노릇한 자국까지 */{const sh=new TH.Shape();for(let q=0;q<=60;q++){const a=q/60*PI*2,rr=RAD(a)*(.8+.035*Math.sin(a*9)+.02*Math.sin(a*17+1));sh[q?'lineTo':'moveTo'](Math.cos(a)*rr,-Math.sin(a)*rr)}const e=new TH.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelSize:.04,bevelThickness:.03,bevelSegments:3});e.rotateX(-PI/2);T.mesh(e,cm,[0,.262,0],{to:pz,cast:false})}
    await g.tell('땡! 다 됐다!','Ding! Ready!',.8);await g.tw(g.door.scale,{x:.01,y:.01,z:.01},.25);g.door.visible=false;g.tw(g.hole.material,{emissiveIntensity:.12},.8);
    await g.fly(pz,mouth,.35,.1);g.tw(pz.scale,{x:1,y:1,z:1},.4);await g.fly(pz,[cx,Y,cz],.7,1.4);g.view([-.1,6.4,11],[-.1,2.1,.5]);const steam=g.every(()=>{if(Math.random()<.06)g.puff('steam',pz.position.clone().setY(Y+.4),{n:1,spread:.8,size:.22,life:1.5,grow:.8})});
    if(lv===2){for(let i=0;i<1;i++){await g.tell('앗 뜨거워! 후~','Hot! Blow!',.8);snd.wind();g.puff('heart',pz.position.clone().setY(Y+.6),{n:3,spread:.8,size:.16,v:[0,1.4,0]})}}steam();
    /* 여덟 조각: 롤러 칼로 가운데를 지나 한 번 쓱 할 때마다 둘 → 넷 → 여섯 → 여덟 */
    const HS=PI/8,mkP=()=>Array.from({length:8},(_,i)=>{const mid=(i+.5)*PI/4,a0=mid-HS,a1=mid+HS,o=S.group([cx,Y,cz],g.scene);
      const slab=(f,h,m,y)=>{const sh=new TH.Shape();sh.moveTo(0,0);for(let q=0;q<=12;q++){const a=lerp(a0+.02,a1-.02,q/12),rr=RAD(a)*f;sh.lineTo(Math.cos(a)*rr,-Math.sin(a)*rr)}sh.closePath();const e=new TH.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});e.rotateX(-PI/2);T.mesh(e,m,[0,y,0],{to:o})};
      slab(.96,.12,dm,.02);slab(.86,.04,sm,.16);slab(.8,.05,cm,.21);const rimP=[];for(let q=0;q<=6;q++){const a=lerp(a0+.075,a1-.075,q/6),rr=RAD(a)*.93;rimP.push([Math.cos(a)*rr,.18,Math.sin(a)*rr])}S.tube(rimP,.13,dm,{to:o});
      /* 올려 둔 그 자리 그대로 */for(const t of tops){let a=Math.atan2(t.position.z,t.position.x),d=a-mid;while(d>PI)d-=PI*2;while(d<-PI)d+=PI*2;if(Math.abs(d)>HS)continue;const q=clamp(Math.hypot(t.position.x,t.position.z),.5,RAD(a)*.68),lim=Math.max(.02,HS-.15/q);a=mid+clamp(d,-lim,lim);const c=TOP[t.userData.k].mk();c.position.set(Math.cos(a)*q,.31,Math.sin(a)*q);c.rotation.y=t.rotation.y;c.scale.copy(t.scale).multiplyScalar(.86);o.add(c)}
      o.userData.mid=[Math.cos(mid)*.95,.2,Math.sin(mid)*.95];o.userData.dir=[Math.cos(mid),Math.sin(mid)];o.ang=mid;return o});
    let pieces=null;const wh=new TH.Group(),disc=S.cyl(.42,.42,.06,clay('#D8DCE2',{rough:.15,env:1.2}),[0,0,0],{to:wh,r:[PI/2,0,0]});S.caps(.09,.8,clay('#E8766D'),[.55,.55,0],{to:wh,r:[0,0,-.8]});wh.position.set(3,Y+.7,2);g.add(wh);g.pop(wh);
    const SAY=[['두 조각!','Two pieces!'],['네 조각!','Four pieces!'],['여섯 조각!','Six pieces!'],['여덟 조각!','Eight pieces!']];
    await g.strokes([pz,wh],4,{near:380,hint:wh,line:['쓱, 잘라 보자!','Cut it!'],on:async i=>{let w=[2,0,3,1][i]*PI/4;if(Math.sin(w)<-.01)w+=PI;const f=[cx-Math.cos(w)*1.5,cz-Math.sin(w)*1.5],n=[cx+Math.cos(w)*1.6,cz+Math.sin(w)*1.6];wh.rotation.y=-w;await g.tw(wh.position,{x:f[0],y:Y+.95,z:f[1]},.2);await g.tw(wh.position,{y:Y+.55},.1,'in');snd.noise(.3,2400,2,.05);snd.fx('chop1',{v:.35});g.tw(disc.rotation,{y:disc.rotation.y+7},.34,'lin');await g.tw(wh.position,{x:n[0],z:n[1]},.34);g.tw(wh.position,{y:Y+1.1},.15);
      if(!pieces){pieces=mkP();pz.visible=false;pieces.forEach(o=>{o.userData.mid0=1})}const nx=-Math.sin(w),nz=Math.cos(w);for(const o of pieces){const k=o.userData.dir[0]*nx+o.userData.dir[1]*nz>0?.07:-.07;o.position.x+=nx*k;o.position.z+=nz*k}M.tone([523,659,784,1047][i],.25,'sine',.06);g.say(...SAY[i]);await g.wait(.3)}});
    g.tw(wh.position,{x:9,y:6},.5,'in').then(()=>g.scene.remove(wh));snd.up();await g.wait(.3);
    /* 나눠 먹기: 친구마다 한 조각, 그리고 나도 한 조각 */
    let hungry=lv>=5?[bear,...others]:[bear,toto],n=0;all.forEach(a=>{a.look=null});let rest=pieces.slice();const front=l=>l.slice().sort((p,q)=>q.userData.dir[1]-p.userData.dir[1])[0];
    g.view([-.1,5.2,12.2],[-.1,2.5,0]);
    while(hungry.length){hungry[0].mood('ah');const r=await g.drag(rest,hungry.map(a=>a.head),{near:260,pick:140,quiet:n>0,line:['한 조각씩 나눠 줘!','One for everyone!'],hint:front(rest)});rest=rest.filter(x=>x!==r.item);const a=hungry.find(x=>x.head===r.target);hungry=hungry.filter(x=>x!==a);a.mood('ah');const m=a.head.localToWorld(new V3(0,-.35,1.3));await g.fly(r.item,m.clone().sub(new V3(r.item.userData.dir[0]*.5,0,r.item.userData.dir[1]*.5)),.35,.4);const e=a.eat();await g.tw(r.item.scale,{x:.05,y:.05,z:.05},.5,'in');g.scene.remove(r.item);await e;a.mood('happy');a.bodyG&&g.tw(a.body.scale,{z:a.body.scale.z*1.08},.4,'back');g.say(['냠냠! 맛있다!','또 주세요!','배가 빵빵!'][n%3],['Yum yum!','More, please!','So full!'][n%3]);n++;await g.wait(.5)}
    const me=await g.tap(rest,{near:240,hint:front(rest),line:['나도 한 조각 먹을래!','A slice for me!']});snd.up();me.userData.mid=[me.userData.dir[0]*.9,.2,me.userData.dir[1]*.9];rest.filter(o=>o!==me).forEach(o=>g.tw(o.position,{z:o.position.z-.7},.5));g.tw(me.scale,{x:1.45,y:1.45,z:1.45},.5);let dy=me.ang+PI/2;while(dy>PI)dy-=PI*2;g.tw(me.rotation,{x:.3,y:dy},.5);await g.fly(me,[cx,Y+.35,cz+2.6],.55,1);snd.plop();
    for(let i=0;i<3;i++){await g.tap(me,{near:320,line:i?null:['콕콕! 냠냠 먹자!','Tap, tap! Yum, yum!']});snd.munch();g.puff('star',me,{n:3,size:.12,spread:.4});g.puff('drop',me,{n:4,size:.1,spread:.4,grav:6});const z=me.scale.x*[.78,.7,.02][i];await g.tw(me.scale,{x:z,y:z,z:z},.2,'in')}me.visible=false;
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
T.game('fire3d',{name:'소방차 출동',en:'Fire truck, go!',max:5,tour:1,look:{sky:['#9FD3EE','#D9EEF3','#F6F1DE'],shadow:12,fog:'#DDEEEF',fogNear:30,fogFar:75},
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
    if(M.BG.roof){M.BG.roof(h,{w:4,h:2.7,y:5.15,z:2.27,c:['#7DB9C9','#6DABBD','#93C9D6'],chim:[2,1.4]});M.BG.stones(h,{w:3.2,h:5.1,z:1.8,door:[-2.7,-1.1]});for(const[x,y]of[[1.35,3.75],[-1.7,3.85],[1.35,1.6]])for(const s of[-1,1]){S.box(.36,1.36,.1,clay('#F3A58F',{rough:.8}),[x+s*.98,y,1.84],{to:h,round:.05,cast:false});for(let i=0;i<4;i++)S.box(.26,.07,.04,clay('#FBE1D3',{rough:.8}),[x+s*.98,y-.42+i*.28,1.9],{to:h,round:.02,cast:false})}}
    S.box(1.4,2.4,.2,clay('#C98A62'),[-1.9,1.2,1.82],{to:h,round:.16});S.ball(.09,clay('#F6CB5C'),[-1.45,1.2,1.98],{to:h});g.wins=[[1.35,3.75],[-1.7,3.85],[1.35,1.6]].map(([x,y])=>{const w=S.group([x,y,1.82],h);S.box(1.5,1.4,.16,clay('#FFFDF7'),[0,0,0],{to:w,round:.12});S.box(1.2,1.1,.18,clay('#6D88A5',{rough:.4}),[0,0,.03],{to:w,round:.08,cast:false});S.box(1.7,.2,.5,clay('#FFFDF7'),[0,-.74,.14],{to:w,round:.07});return w});
    S.box(3.6,.4,.9,clay('#C98A62'),[2.2,.2,3],{to:h,round:.1});g.buds=[0,1,2].map(i=>{const f=C.THING.flower();f.scale.setScalar(.9);f.position.set(26+1.1+i*1.1,.35,-.4);f.userData.head.scale.setScalar(.3);f.userData.mid=[0,.9,0];g.scene.add(f);return f});
    g.tr=C.fireTruck();const tk=g.truck=g.tr.o;tk.position.set(-2.6,0,-1.7);g.scene.add(tk);tk.userData.mid=[0,1,0];g.react(tk,()=>{[523,392].forEach((f,i)=>M.tone(f,.2,'triangle',.12,i*.2));g.squash(tk,.06)});
    g.cat=C.animal(g,'cat',{at:[1.3,0,.6],s:.8});g.toto=C.animal(g,'bunny',{at:[-6.6,0,1],s:.8,ry:.5});g.bear=C.animal(g,'bear',{at:[21.4,0,.1],s:.95,ry:-.5});
    /* the shadow light walks with the camera */
    g.follow=x=>{g.sun.position.x=x-6;g.sun.target.position.x=x};
    g.upd.add(()=>g.follow(g.camLook.x));g.view([-1.6,5,16.6],[-1.4,2.9,-1],0);
  },
  async play(g,lv){
    const {cat,bear,toto,truck,tr}=g,EX=M.PLUS&&M.PLUS.fire[lv];if(lv===5&&EX){await EX(g,{});return}
    const nSm=EX?0:lv>=3?2:1;const smokes=[];
    const mk=(w,k)=>{const o=S.group([0,0,0],g.scene);g.wins[w].getWorldPosition(o.position);o.position.z+=.75;o.position.y+=.1;const m=clay('#E4E0E6',{own:1,rough:1,rim:.2,env:.5});for(const [x,y,z,r] of [[-.55,-.05,0,.5],[0,.22,.1,.62],[.55,0,0,.5],[.1,-.25,.22,.5],[-.25,.45,-.05,.36],[.35,.5,0,.32]])S.ball(r,m,[x,y,z],{to:o,cast:false});C.face(o,.12,.7,1.25);o.scale.setScalar(k);o.m=m;o.k0=k;o.w=w;return o};
    (lv>=3?[[0,1.05],[1,.85],[2,.7]]:[[2,1.05]]).slice(0,nSm).forEach(([w,k])=>smokes.push(mk(w,k)));
    g.upd.add(()=>smokes.forEach((o,i)=>{if(o.done)return;o.children.forEach((c,j)=>{c.userData.p0=c.userData.p0||c.position.clone();c.position.y=c.userData.p0.y+Math.sin(g.t*1.4+j+i)*.05});o.rotation.z=Math.sin(g.t*.9+i)*.06}));
    /* bell */
    const swing=g.every(()=>{g.bellB.rotation.z=Math.sin(g.t*3)*.18});
    await g.tap(g.bell,{near:150,line:['딸랑딸랑! 종을 쳐 봐!','Ring the bell!']});for(let i=0;i<3;i++){M.tone(880,.6,'sine',.14,i*.35);M.tone(1320,.4,'sine',.05,i*.35)}swing();cat.hop(2);toto.hop();
    if(EX&&lv===2)await g.tell('나무 위에서 야옹 소리가 나! 도와주자!','Meow from the tree top! Let us help!',2.4);else if(EX)await g.tell('숲속 모닥불이 너무 커졌대! 도와주자!','The campfire is too big! Let us help!',2.4);else await g.tell('곰네 집에 연기가 왔어. 도와주자!',"Smoke at Bear's house. Let's help!",2.4);
    /* helmet */
    const hel=S.group([4.4,1.2,1.6],g.scene),hm=clay('#F8C746',{rough:.3});S.lathe('helm',[[0,.62],[.42,.56],[.72,.3],[.8,0],[1.02,-.06],[1,-.12],[.72,-.1],[.7,-.02]],hm,[0,0,0],{to:hel});S.box(.18,.2,1.3,hm,[0,.5,0],{to:hel,round:.08});S.cookie('star',s=>SHAPE.star(s),.25,clay('#E5665E'),[0,.28,.72],{to:hel,s:.2,r:[-.3,0,0]});S.cyl(.8,.9,.9,clay('#D9A878'),[4.4,.45,1.6],{to:g.scene});g.pop(hel);
    const r=await g.drag(hel,[cat.head,toto.head],{line:['모자를 씌워 줘!','Put on the helmet!']});const who=r.target===cat.head?cat:toto;await g.fly(hel,who.head.localToWorld(new V3(0,.68,0)),.35,.4);who.head.attach(hel);g.tw(hel.scale,{x:1.08,y:1.08,z:1.08},.2);who.mood('happy');await who.hop(1,.4);if(who===toto){g.say('토토도 대원이야!','Toto too!')}
    await g.tell('준비 끝!','Ready!',.8);snd.roll(g,'motor',1,.4);await g.tw(g.shutter.position,{y:4.6},1);g.shutter.visible=false;
    await cat.walk([-.4,0,-.2],4);await g.tw(cat.root.scale,{x:.01,y:.01,z:.01},.3);cat.root.visible=false;
    /* drive: pull the truck to the right along the road */
    const drv=C.animal(g,'cat',{s:.42,quiet:true});truck.add(drv.root);drv.root.position.set(1.15,1.62,0);drv.root.rotation.y=PI/2;drv.mood('happy');{const h=hel.clone();drv.head.add(h);h.position.set(0,.68,0);h.rotation.set(0,0,0);h.scale.setScalar(1.08)}
    await g.tw(truck.position,{z:1.4,x:-1},.9);g.view([1.5,4.8,14],[1.2,2,0]);await g.wait(1);let x=-1;const END=21.4;const dogStop=lv===3?11:null;let dog=null;if(dogStop!=null)dog=C.animal(g,'dog',{at:[14.6,0,4.2],s:.85,ry:PI});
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
    if(EX){if(lv===4)drv.root.visible=false;await EX(g,{hel});roll();return}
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
    g.view([27.2,4.4,13],[27,2.4,0]);g.tw(bear.root.position,{x:31.5,z:.2},.7);const f0=await g.tap(g.buds,{near:260,line:['꽃을 콕!','Tap a flower!']});for(const f of [f0,...g.buds.filter(b=>b!==f0)]){await g.wait(.22);M.tone([523,659,784][g.buds.indexOf(f)],.3,'triangle',.12);const hd=f.userData.head;g.tw(hd.scale,{x:1,y:1,z:1},.5,'back');snd.sparkle();g.puff('spark',hd,{n:5,size:.09})}
    const bow=S.group([26,-1,-8],g.scene);['#F7A6AE','#F9C79A','#FBE39A','#B4DDAE','#AFD5F0','#C9B5F0'].forEach((c,i)=>S.arc(9-i*.42,.22,PI,clay(c,{alpha:.75,rim:0}),[0,0,0],{to:bow,cast:false}));g.tw(bow.position,{y:.5},1.6,'out');await g.tell('꽃이 피었네!','Flowers!',1);
    /* warm bread for everyone */
    toto.root.position.set(22.4,0,2.2);const guests=[bear,hero,toto];await Promise.all([bear.walk([28.4,0,2],4),hero.walk([24.8,0,2],3),toto.walk([26.6,0,2],4)]);g.view([26.6,4.2,12.4],[26.6,1.9,1]);
    const bk=S.group([26.6,0,4.4],g.scene);S.cyl(1.3,1.1,.5,clay('#D9A878'),[0,.4,0],{to:bk});S.ring(1.3,.12,clay('#C98A62'),[0,.66,0],{to:bk,r:[PI/2,0,0]});let br=[0,1,2].map(i=>{const o=S.group([26.6+(i-1)*.78,.95,4.4],g.scene);S.ball(1,clay('#E9A85C',{rough:.6}),[0,0,0],{to:o,s:[.42,.32,.36]});for(let j=-1;j<2;j++)S.caps(.03,.24,clay('#FBE0B0'),[j*.17,.29-Math.abs(j)*.05,.04],{to:o,r:[PI/2,0,.5],cast:false});return o});
    let hungry=guests.slice(),q=0;hungry.forEach(a=>a.mood('ah'));while(br.length){const r2=await g.drag(br,hungry.map(a=>a.head),{near:230,quiet:q++>0,line:['같이 빵 먹자! 하나씩!','Bread for everyone!']});br=br.filter(b=>b!==r2.item);const a=hungry.find(h=>h.head===r2.target);hungry=hungry.filter(h=>h!==a);await g.fly(r2.item,a.head.localToWorld(new V3(0,-.3,1.2)),.3,.4);const e=a.eat();await g.tw(r2.item.scale,{x:.02,y:.02,z:.02},.5,'in');g.scene.remove(r2.item);await e;a.mood('happy');if(q===1&&br.length===2){const b=br.shift(),a2=hungry.shift();await g.fly(b,a2.head.localToWorld(new V3(0,-.3,1.2)),.4,.8);const e2=a2.eat();await g.tw(b.scale,{x:.02,y:.02,z:.02},.5,'in');g.scene.remove(b);await e2;a2.mood('happy')}}
    if(lv>=9){g.view([22.4,4.4,13],[22,2,1]);g.truck.userData.mid=[0,1.1,0];const sp=new TH.Group();S.box(1.1,.6,.7,clay('#FBD35E',{rough:1}),[0,0,0],{to:sp,round:.2});sp.position.set(25,1,3.4);g.add(sp);g.pop(sp);await g.rub(truck,3,{tool:sp,toolOff:[0,.1,.5],radius:1.6,line:['소방차도 쓱쓱 씻자!','Wash the fire truck!'],on:q3=>{snd.squish();g.puff('foam',q3,{n:1,spread:.3,size:.2,life:1.4,v:[0,.3,.4]});if(Math.random()<.3)g.puff('bubble',q3,{n:1,size:.18})}});g.scene.remove(sp);g.puff('spark',truck,{n:12,spread:1.6,size:.12});snd.sparkle()}
    guests.forEach(a=>a.dance(true));g.joy(new V3(26.4,4.4,2));await g.tell('도와줘서 고마워! 최고야!','Thanks for helping! Great job!',3);guests.forEach(a=>a.dance(false));roll();
  }
});
})();
