/* 말랑 놀이터 — 가게에서 파는 모양(ML.PK)
   딸기는 한 팩, 달걀은 한 판, 바나나는 한 송이. 크기도 저마다 다릅니다(REL). 시장, 냉장고, 장바구니가 같이 씁니다.
   pack(재료, 크기) → 가운데가 0인 모형 · ask(재료) → ["딸기 한 팩","a pack of strawberries"] */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K)return;
const {S,SHAPE,clay,tex,TH,V3}=T,PI=Math.PI,G0=()=>new TH.Group(),{FOOD,food,bake,norm}=K;
const one=(o,k,s,p,r)=>{const f=food(k,s);f.position.set(...p);if(r)f.rotation.set(...r);o.add(f);return f};
/* 그릇들: 투명한 팩, 스티로폼 접시, 소쿠리, 종이 상자, 봉지 */
const clear=(o,w,h,d,label)=>{const g=S.box(w,h,d,clay('#F4FBFF',{alpha:.3,rough:.05,env:1.9}),[0,h/2,0],{to:o,round:.08,cast:false});g.renderOrder=3;S.box(w+.06,.07,d+.06,clay('#FFFFFF',{alpha:.6,rough:.1,env:1.4}),[0,h,0],{to:o,round:.03,cast:false}).renderOrder=4;S.box(w*.96,.05,d*.96,clay('#FFFFFF',{rough:.4}),[0,.03,0],{to:o,round:.02});if(label){S.box(w*.5,h*.42,.02,clay(label,{rough:.5}),[0,h*.5,d/2+.02],{to:o,round:.01,cast:false});S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#FFFDF7'),[0,h*.5,d/2+.04],{to:o,s:[h*.13,h*.13,.05],cast:false})}};
const tray=(o,w,d,c='#FFFFFF',h=.16)=>{S.box(w,.08,d,clay(c,{rough:.6}),[0,.04,0],{to:o,round:.04});for(const s of[-1,1]){S.box(.09,h,d,clay(c,{rough:.6}),[s*w/2,h/2+.03,0],{to:o,round:.04});S.box(w,h,.09,clay(c,{rough:.6}),[0,h/2+.03,s*d/2],{to:o,round:.04})}};
const sieve=(o,c='#E8766D',r=.92)=>{S.lathe('sieve',[[0,0],[.62,0],[.72,.05],[1,.4],[.93,.42],[.66,.1],[0,.07]],clay(c,{rough:.4}),[0,0,0],{to:o,s:r});S.ring(.97*r,.045,clay(c,{rough:.4}),[0,.41*r,0],{to:o,r:[PI/2,0,0]});for(let i=0;i<14;i++){const a=i/14*PI*2;S.ball(1,clay('#FFFFFF',{alpha:.5}),[Math.cos(a)*.9*r,.24*r,Math.sin(a)*.9*r],{to:o,s:[.04,.05,.04],cast:false})}};
/* 소쿠리에 수북이 */
const heapOf=(k,s,c,n=5)=>()=>{const o=G0();sieve(o,c);const P=[[-.36,.38,.3],[.36,.38,.3],[0,.38,-.36],[-.02,.84,.04],[.02,.4,.62],[-.55,.42,-.25],[.55,.42,-.25]];for(let i=0;i<n;i++)one(o,k,s,P[i],[.15*(i%2?1:-1),i*1.3,.1*(i%3-1)]);return o};
const row=(k,s,n,gap,rz,base)=>()=>{const o=G0();if(base)tray(o,base[0],base[1],base[2]);for(let i=0;i<n;i++)one(o,k,s,[(i-(n-1)/2)*gap,s*.32+(i%2)*.03,0],[0,(i-1)*.12,rz]);return o};
const PACK={
  strawberry:()=>{const o=G0();for(let i=0;i<6;i++)one(o,'strawberry',.5,[-.5+(i%3)*.5,.28,i<3?-.24:.26],[(i%2?.5:-.3),i*1.1,.4*(i%3-1)]);for(let i=0;i<5;i++)one(o,'strawberry',.52,[-.5+i*.25,.6,(i%2?-.18:.16)],[.35,i*2,.3*(i%3-1)]);clear(o,1.65,.72,1.05,'#F2647A');return o},
  egg:()=>{const o=G0(),p=clay('#B9AFA6',{rough:.95});S.box(2.1,.32,1.1,p,[0,.16,0],{to:o,round:.1});for(let i=0;i<10;i++){const x=-.8+(i%5)*.4,z=i<5?-.24:.26;S.ring(.19,.05,p,[x,.33,z],{to:o,r:[PI/2,0,0],cast:false});S.ball(1,clay(i%3?'#F6D9BC':'#F9E4CC',{rough:.5}),[x,.42,z],{to:o,s:[.17,.22,.17]})}return o},
  banana:()=>{const o=G0();for(let i=0;i<5;i++){const h=S.group([0,0,(i-2)*.2],o);h.rotation.set((i-2)*.24,0,0);one(h,'banana',1.4,[0,-.35-Math.abs(i-2)*.04,0],[0,0,0])}S.caps(.1,.26,clay('#8A7A3E'),[.55,.12,0],{to:o,r:[0,0,-.7]});return o},
  apple:heapOf('apple',.7,'#E8766D'),orange:heapOf('orange',.66,'#6FB7E3',6),lemon:heapOf('lemon',.62,'#8CC47C',6),peach:heapOf('peach',.7,'#F59BB8',4),tomato:heapOf('tomato',.66,'#8CC47C',6),potato:heapOf('potato',.72,'#F6B63F'),sweetpotato:heapOf('sweetpotato',.92,'#E8766D',4),
  onion:()=>{const o=G0();for(let i=0;i<4;i++)one(o,'onion',.72,[[-.3,.32,-.7,.02][i]*1,[.32,.32,.86,1.3][i],[.1,-.1,0,.05][i]],[0,i,0]);o.children[2].position.set(0,.84,0);const m=clay('#E5504A',{alpha:.85});for(let i=0;i<6;i++){const a=i/6*PI;S.tube(Array.from({length:13},(_,j)=>{const t=j/12*PI*2;const y=.72-Math.cos(t)*.74,r=Math.sin(t)*.68*(1-.18*Math.max(0,y-.7));return[Math.cos(a)*r,y,Math.sin(a)*r]}),.018,m,{to:o,cast:false})}for(let j=0;j<5;j++)S.ring(.42+.24*Math.sin((j+.6)/5*PI),.016,m,[0,.22+j*.27,0],{to:o,r:[PI/2,0,0],cast:false});S.ball(.13,m,[0,1.52,0],{to:o});return o},
  carrot:()=>{const o=G0();for(let i=0;i<4;i++)one(o,'carrot',1.35,[(i-1.5)*.3,.2+(i%2)*.2,0],[.1,0,(i-1.5)*.1]);S.tube([[-.62,.5,.2],[0,.56,.36],[.62,.5,.2]],.05,clay('#E5504A'),{to:o});return o},
  cucumber:()=>{const o=G0();for(let i=0;i<4;i++)one(o,'cucumber',1.5,[0,.2+(i>2?.32:0),((i%3)-1)*.34],[0,0,.06]);S.arc(.5,.045,PI,clay('#FBD35E'),[0,.18,0],{to:o,r:[0,PI/2,0]});return o},
  eggplant:row('eggplant',1.25,3,.5,.1),corn:row('corn',1.35,3,.52,.05),
  paprika:()=>{const o=G0();one(o,'paprika',.78,[-.5,.42,.05]);one(o,'greenpepper',.74,[.5,.4,.05]);const h=G0(),m=clay('#FBC93F',{rough:.2,env:1.1});for(let i=0;i<4;i++){const a=i/4*PI*2+.4;S.ball(1,m,[Math.cos(a)*.14,0,Math.sin(a)*.14],{to:h,s:[.24,.36,.24]})}S.cyl(.04,.06,.2,clay('#7DB86B'),[0,.4,0],{to:h});h.position.set(0,.42,.1);o.add(h);clear(o,1.75,.86,.9);return o},
  greenpepper:heapOf('greenpepper',.74,'#FBD35E',5),
  mushroom:()=>{const o=G0();for(let i=0;i<6;i++)one(o,'mushroom',.58,[-.5+(i%3)*.5,.34+(i>2?.1:0),i<3?-.26:.26],[.3*(i%2?1:-1),i,0]);tray(o,1.7,1.1,'#7FA8D9',.26);return o},
  grapes:()=>{const o=G0();one(o,'grapes',1.2,[0,.45,0],[.5,0,0]);tray(o,1.4,1.1,'#FFFFFF',.12);return o},
  shrimp:()=>{const o=G0();for(let i=0;i<6;i++)one(o,'shrimp',.62,[-.5+(i%3)*.5,.26+(i>2?.1:0),i<3?-.26:.26],[-.5,i*.4,0]);tray(o,1.8,1.15,'#4F6C9A',.16);return o},
  clam:()=>{const o=G0();sieve(o,'#6FB7E3',.95);for(let i=0;i<8;i++)one(o,'clam',.55,[Math.cos(i*2.4)*.42*(i<6?1:.3),.32+(i>5?.3:.03*i),Math.sin(i*2.4)*.42*(i<6?1:.3)],[-.6,i*1.2,.2]);return o},
  fish:()=>{const o=G0();tray(o,1.9,1.25,'#FFFFFF',.14);for(let i=0;i<14;i++)S.box(.2,.14,.2,clay('#E3F5FF',{alpha:.75,rough:.05,env:1.8}),[Math.cos(i*2.4)*.72,.14,Math.sin(i*2.4)*.46],{to:o,round:.04,r:[i,i*2,0],cast:false});for(let i=0;i<2;i++)one(o,'fish',1.45,[(i-.5)*.1,.34,(i-.5)*.52],[-1.05,0,0]);return o},
  squid:()=>{const o=G0();tray(o,1.7,1.2,'#FFFFFF',.14);for(let i=0;i<2;i++)one(o,'squid',1.2,[(i-.5)*.72,.32,0],[-1.05,0,(i-.5)*.2]);return o},
  meat:()=>{const o=G0();for(let i=0;i<3;i++)one(o,'meat',.95,[(i-1)*.36,.32+i*.05,0],[-.75,(i-1)*.15,0]);tray(o,1.75,1.15,'#3F4050',.14);return o},
  bacon:()=>{const o=G0();one(o,'bacon',1.35,[0,.2,0]);clear(o,1.65,.3,1.05,'#E5605A');return o},
  sausage:()=>{const o=G0();for(let i=0;i<5;i++)S.caps(.13,.72,clay('#D9705C',{rough:.3}),[(i-2)*.29,.2,0],{to:o,r:[PI/2,0,0]});clear(o,1.65,.42,1.2,'#F6B63F');return o},
  cookie:()=>{const o=G0();for(let i=0;i<5;i++)one(o,'cookie',.62,[(i-2)*.24,.36,0],[0,1.25,0]);tray(o,1.6,.8,'#F6D9A6',.24);return o},
  donut:()=>{const o=G0(),c=['#F59BB8','#8A5A42','#FBE3A0','#A9DDC0'];S.box(1.7,.3,1.5,clay('#FFFDF7',{rough:.7}),[0,.14,0],{to:o,round:.05});S.box(1.7,.05,1.4,clay('#F59BB8',{rough:.7}),[0,.75,-.98],{to:o,round:.02,r:[1.15,0,0]});c.forEach((q,i)=>{const x=(i%2-.5)*.76,z=i<2?-.35:.37;S.ring(.22,.13,clay('#E3B06F',{rough:.7}),[x,.38,z],{to:o,r:[PI/2,0,0]});S.ring(.22,.125,clay(q,{rough:.25,env:1}),[x,.44,z],{to:o,r:[PI/2,0,0]});for(let j=0;j<8;j++)S.caps(.014,.05,clay(['#FFFDF7','#FBD35E','#6FB7E3'][j%3]),[x+Math.cos(j*.8)*.22,.565,z+Math.sin(j*.8)*.22],{to:o,r:[PI/2,0,j],cast:false})});return o},
  croissant:()=>{const o=G0();tray(o,1.8,1.1,'#D9A878',.14);for(let i=0;i<3;i++)one(o,'croissant',.8,[(i-1)*.52,.32+(i===1?.12:0),0],[-.5,.3,0]);return o},
  muffin:row('muffin',.72,3,.6,0,[1.95,.8,'#F9C6D4'])};
/* 진짜 크기 차이: 1 이 보통 */
const REL={watermelon:1.28,pumpkin:1.18,pineapple:1.28,cereal:1.22,milk:1.08,rice:1.12,lettuce:1,broccoli:.92,jam:.76,honey:.82,yogurt:.74,butter:.8,cheese:.82,tofu:.8,tuna:.7,seaweed:.95,noodle:1.02,
  strawberry:1.08,egg:1.24,banana:1.12,grapes:1.05,apple:1.12,orange:1.12,lemon:1.02,peach:1.1,tomato:1.12,potato:1.14,sweetpotato:1.18,onion:1.14,carrot:1.14,cucumber:1.16,eggplant:1.14,corn:1.16,paprika:1.12,greenpepper:1.08,mushroom:1.06,
  shrimp:1.1,clam:1.08,fish:1.28,crab:1.12,squid:1.18,octopus:1.12,meat:1.12,bacon:1.1,sausage:1.12,bread:1.14,baguette:1.3,croissant:1.1,donut:1.06,muffin:1.12,cookie:.98};
/* 세는 말 */
const U={strawberry:['한 팩','a pack of strawberries'],egg:['한 판','a carton of eggs'],banana:['한 송이','a bunch of bananas'],grapes:['한 송이','a bunch of grapes'],watermelon:['한 통','a watermelon'],pineapple:['한 개','a pineapple'],pumpkin:['한 덩이','a pumpkin'],lettuce:['한 봉지','some lettuce'],broccoli:['한 송이','some broccoli'],
  apple:['한 바구니','a basket of apples'],orange:['한 바구니','a basket of oranges'],lemon:['한 바구니','a basket of lemons'],peach:['한 바구니','a basket of peaches'],tomato:['한 바구니','a basket of tomatoes'],potato:['한 바구니','a basket of potatoes'],sweetpotato:['한 바구니','a basket of sweet potatoes'],greenpepper:['한 바구니','a basket of peppers'],clam:['한 바구니','a basket of clams'],
  onion:['한 망','a bag of onions'],carrot:['한 묶음','a bunch of carrots'],cucumber:['한 묶음','some cucumbers'],eggplant:['세 개','three eggplants'],corn:['세 개','three ears of corn'],paprika:['한 팩','a pack of peppers'],mushroom:['한 팩','a pack of mushrooms'],
  shrimp:['한 접시','a tray of shrimp'],fish:['두 마리','two fish'],squid:['두 마리','two squid'],crab:['한 마리','a crab'],octopus:['한 마리','an octopus'],seaweed:['한 봉지','some seaweed'],meat:['한 팩','a pack of meat'],bacon:['한 팩','a pack of bacon'],sausage:['한 봉지','a pack of sausages'],
  milk:['한 통','a carton of milk'],cheese:['한 조각','a piece of cheese'],butter:['한 개','some butter'],yogurt:['한 개','a yogurt'],tofu:['한 모','a block of tofu'],bread:['한 봉지','a loaf of bread'],baguette:['한 개','a baguette'],croissant:['세 개','three croissants'],donut:['한 상자','a box of donuts'],muffin:['세 개','three muffins'],cookie:['한 봉지','a pack of cookies'],
  cereal:['한 상자','a box of cereal'],jam:['한 병','a jar of jam'],honey:['한 병','a jar of honey'],tuna:['한 캔','a can of tuna'],noodle:['한 봉지','a pack of noodles'],rice:['한 봉지','a bag of rice']};
const TPL=new Map();
/* ---------- 고를 때는 진짜 사진 ----------
   foodpic.js (배경을 떼어 낸 식자재 사진)를 놀이가 시작될 때 한 번만 받아 둡니다. 사진은 늘 카메라를 바라보고 서 있고, 못 받았으면 빚은 모형을 씁니다 */
const PIC={};let pj=null;
function pics(){return pj||(pj=new Promise(r=>{const e=document.createElement('script');e.src='foodpic.js';e.onerror=()=>{pj=null;e.remove();r(false)};e.onload=()=>{const d=M.FOODPIC||{};Promise.all(Object.keys(d).map(k=>{const i=new Image();i.src='data:image/webp;base64,'+d[k];return(i.decode?i.decode():new Promise(q=>i.onload=q)).then(()=>{PIC[k]=i}).catch(()=>{})})).then(()=>{delete M.FOODPIC;r(true)})};document.head.appendChild(e)}))}
const wait=(ms=4000)=>Promise.race([pics(),new Promise(r=>setTimeout(r,ms))]);
const cq=new TH.Quaternion(),rq=new TH.Quaternion(),ax=new V3(0,0,1),vp=new V3(),vs=new V3(),dq=new TH.Quaternion();
function face2(r,sc,cam){this.matrixWorld.decompose(vp,dq,vs);cam.getWorldQuaternion(cq);let z=0;for(let p=this.parent;p&&!p.isScene;p=p.parent)z+=p.rotation.z;cq.multiply(rq.setFromAxisAngle(ax,z));this.matrixWorld.compose(vp,cq,vs)}
function photo(k,size=1){const i=PIC[k];if(!i)return null;const a=i.width/i.height,w=a>=1?1:a,h=a>=1?1/a:1,o=G0(),ph=S.group([0,0,0],o);
  const t=tex('fp-'+k,i.width,i.height,x=>x.drawImage(i,0,0));t.wrapS=t.wrapT=TH.ClampToEdgeWrapping;t.premultiplyAlpha=true;const m=T.mesh(new TH.PlaneGeometry(w,h),new TH.MeshBasicMaterial({map:t,transparent:true,premultipliedAlpha:true,alphaTest:.04,toneMapped:false,side:TH.DoubleSide,fog:false}),[0,0,.02],{to:ph,cast:false});m.onBeforeRender=face2;m.frustumCulled=false;m.renderOrder=2;
  const b=T.mesh(new TH.CircleGeometry(.5,24),new TH.MeshBasicMaterial({color:'#6B4A3A',transparent:true,opacity:.17,depthWrite:false}),[0,-h/2+.012,0],{to:ph,cast:false,r:[-PI/2,0,0]});b.scale.set(w*.86,.34,1);
  ph.scale.setScalar(size);o.userData.h=h*size;o.userData.photo=b;return o}
function pack(k,size=1){const z=size*(REL[k]||1);let o=photo(PIC['p_'+k]?'p_'+k:k,z*1.14);if(o){o.k=k;return o}if(PACK[k]){if(!TPL.has(k))TPL.set(k,bake(norm(PACK[k](),1)));const t=TPL.get(k);const c=t.clone();c.scale.setScalar(z);o=G0();o.add(c);o.userData.h=t.userData.h*z}else o=food(k,z);o.k=k;return o}
M.PK={pack,photo,pics,wait,PIC,PACK,REL,ask:k=>[FOOD[k][0]+' '+(U[k]?U[k][0]:''),U[k]?U[k][1]:FOOD[k][1]]};
})();
