/* 말랑 놀이터 — 옷장 가게(ML.SHOP): 색 · 무늬 · 장식을 아주 많이 두고, 일부는 동전으로 엽니다.
   물건에 u:동전 수(1~3)를 적으면 잠긴 물건. 한 번 열면 이 기기에 남습니다: mallang_owned = {'갈래:이름': 1}
   동전은 놀이를 끝낼 때마다 받습니다(end3d.js). 모자라면 한 판에 한 번은 토토가 선물합니다. 실패는 없습니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K)return;
const {S,clay,TH,V3,snd}=T,KEY='mallang_owned',G0=()=>new TH.Group(),shuf=a=>a.slice().sort(()=>Math.random()-.5);
const load=()=>{const v=M.store.get(KEY,null);return v&&typeof v==='object'&&!Array.isArray(v)?v:{}};
const key=d=>(d.cat||'')+':'+((d.it||d.n||[''])[0]).replace(/[!?~ ]/g,'');
const cost=d=>d&&d.u&&!load()[key(d)]?d.u:0;
const own=d=>{const o=load();o[key(d)]=1;M.store.set(KEY,o)};
/* 고르는 순서: n개짜리 한 쪽에 열린 것 먼저, 잠긴 것은 한두 개씩 */
/* 옷감: 빨주노초·기본색은 처음부터, 특별한 섞임색과 두 색 무늬 몇 가지는 동전 하나 */
const PAY=new Set([...C.DUO.filter((d,i)=>i%5>2),...C.PATS.filter((d,i)=>i%4===3)].map(d=>d[0])),clothU=v=>PAY.has(v)?1:0;
const mix=(l,n=6,keep)=>{const f=l.filter(d=>!cost(d)),o=keep?f:shuf(f),c=shuf(l.filter(cost)),r=[],P=Math.ceil(l.length/n),k=Math.min(n-1,Math.ceil(c.length/P));while(o.length||c.length){const q=[];while(q.length<n-k&&o.length)q.push(o.shift());while(q.length<n&&c.length)q.push(c.shift());while(q.length<n&&o.length)q.push(o.shift());r.push(...q)}return r};
/* 다음 쪽 단추 */
const arrow=(k=1)=>{const o=G0();S.cyl(.46,.46,.16,clay('#FFFDF7'),[0,0,-.04],{to:o,r:[Math.PI/2,0,0]});S.cyl(.39,.39,.2,clay('#B48AE8',{rough:.3,env:1.1}),[0,0,0],{to:o,r:[Math.PI/2,0,0]});S.cookie('tri',s=>T.SHAPE.tri(s),.1,clay('#FFFFFF'),[.04,0,.12],{to:o,s:[.17,.17,.4],r:[0,0,-Math.PI/2]});o.scale.setScalar(k);o.userData.nm=null;return o};
/* 값표: 자물쇠와 작은 동전들 */
const tag=n=>{const o=G0();S.box(.3+n*.22,.34,.06,clay('#FFFDF7',{rough:.4}),[0,0,0],{to:o,round:.15,cast:false});const lk=G0();S.box(.17,.14,.06,clay('#B48AE8',{rough:.3}),[0,-.035,.04],{to:lk,round:.04,cast:false});S.arc(.05,.018,Math.PI,clay('#8F6AD0',{rough:.3}),[0,.03,.05],{to:lk,cast:false});lk.position.x=-(n*.11);o.add(lk);for(let i=0;i<n;i++){const c=K.coin(.2);c.position.set(.12-n*.11+.12+i*.21-.0,0,.06);o.add(c)}return o};
/* 잠긴 물건을 눌렀을 때. 열리면 true */
async function buy(g,cell,d){const n=cost(d);if(!n)return true;K.hud(g);const hud=()=>{const z=9,h=z*Math.tan(g.cam.fov*Math.PI/360);return g.cam.localToWorld(new V3(-h*g.cam.aspect+2.1,h-.55,-z))},at=()=>cell.getWorldPosition(new V3());
  if(K.purse.coins<n){if(g.gave){cell.rotation.z=0;await g.tw(cell.rotation,{z:.16},.09);await g.tw(cell.rotation,{z:-.16},.12);await g.tw(cell.rotation,{z:0},.1);snd.fx('coin',{v:.3});await g.tell('동전이 모자라요! 놀이를 하면 또 받아요!','Not enough coins! Play and get more!',1.6);return false}
    g.gave=1;await g.tell('토토가 동전을 선물할게!','Coins from Toto!',.9);const m=n+1-K.purse.coins;for(let i=0;i<m;i++){const c=K.coin(.6);c.position.copy(at()).add(new V3(-1.6,-.6,.6));g.add(c);snd.fx('coin',{v:.5});await g.fly(c,hud(),.4,.7);g.scene.remove(c);K.purse.add(1)}await g.wait(.2)}
  for(let i=0;i<n;i++){const c=K.coin(.55);c.position.copy(hud());g.add(c);K.purse.add(-1);snd.fx('coin',{v:.5});await g.fly(c,at().add(new V3(0,0,.3)),.34,.5);g.scene.remove(c);g.squash(cell,.12)}
  own(d);if(cell.tag){const t=cell.tag;cell.tag=null;g.tw(t.scale,{x:.01,y:.01,z:.01},.2,'in').then(()=>t.parent&&t.parent.remove(t))}snd.fx('twinkle',{v:.5});g.puff('star',at(),{n:10,size:.13,spread:.5,v:[0,1,.5]});g.say('짠! 열렸다!','Ta-da! Unlocked!');await g.wait(.75);return true}
M.SHOP={arrow,clothU,cost,own,mix,tag,buy,key,load};
})();
