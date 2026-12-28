/* 말랑 놀이터 3D 놀이 ⑯ 설날(seol3d)
   토토에게 색동 한복을 입혀 주고, 할머니·할아버지께 세배를 하면 복주머니를 받아요. 그다음 떡국을 끓여 같이 먹습니다.
   단계: 1 저고리 색(2개 중) · 세배 꾹 · 복주머니 콕 · 떡 콕 · 젓기 쓱쓱 · 고명 하나 · 대접 콕 /
         2 치마 색도 고르기, 고르기 3개 / 3 고명을 이름으로 찾기 + 마당에서 연날리기 /
         4 만두 하나 둘 셋 / 5 고명 둘 + 연을 더 높이 */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!M.BG)return;
const {S,SHAPE,clay,TH,V3,snd,clamp}=T,PI=Math.PI;
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const gold=()=>clay('#F6CB5C',{rough:.22,metal:.25,env:1.2}),cream=()=>clay('#FFFDF7');
/* 저고리·치마 색: [색, 이름, 영어] */
const TOP=[['#F48FA6','분홍','Pink'],['#F7C948','노랑','Yellow'],['#8CC8EC','하늘','Sky blue'],['#9ACB86','연두','Green'],['#C3A2F5','보라','Purple']];
const SKIRT=[['#E5605A','빨강','Red'],['#5C70C4','남색','Navy'],['#F58CB4','분홍','Pink'],['#8FD0C4','민트','Mint'],['#B48AE8','보라','Purple']];
const SEK=['#EE5F5B','#FBD23F','#6CC070','#57A8E8','#F58CB4'];

/* ---------- 한복: 동물 배우 위에 입힙니다 ---------- */
function hanbok(a){
  const top=S.group([0,0,0],a.bodyG),bot=S.group([0,0,0],a.bodyG),slv=[a.armL,a.armR].map(q=>S.group([0,0,0],q));
  return{
    top(c){top.clear();S.ball(1,clay(c,{rough:.75}),[0,1.32,0],{to:top,s:[.84,.56,.74]});
      for(const s of[-1,1])S.box(.13,.5,.06,cream(),[.13*s,1.52,.68],{to:top,round:.03,r:[0,0,.5*s]});
      S.box(.12,.46,.05,clay('#E5605A'),[.2,1.1,.71],{to:top,round:.03,r:[.15,0,.25]});S.ball(.1,clay('#E5605A'),[.14,1.32,.7],{to:top,s:[1.3,.8,.6]});
      slv.forEach((q,j)=>{q.clear();const s=j?1:-1;for(let i=0;i<4;i++)S.ring(.19,.06,clay(SEK[i],{rough:.7}),[(.12+i*.025)*s,-.12-i*.12,0],{to:q,r:[PI/2,0,.24*s],cast:false})})},
    skirt(c){bot.clear();S.lathe('hskirt',[[.98,.06],[.94,.36],[.84,.7],[.74,1.02],[0,1.02]],clay(c,{rough:.75}),[0,0,0],{to:bot,s:[1,1,.92]});S.ring(.98,.04,gold(),[0,.08,0],{to:bot,r:[PI/2,0,0],s:[1,.92,1],cast:false})}}}
/* 할머니·할아버지: 회색 코알라에 안경, 할머니는 쪽머리와 분홍 저고리 */
function elder(g,gran,at,ry){
  const a=C.animal(g,'koala',{at,s:.82,ry});const hb=hanbok(a);hb.top(gran?'#F9C6D0':'#C9D7F2');hb.skirt(gran?'#B48AE8':'#7D9BE0');
  for(const s of[-1,1])S.ring(.2,.03,clay('#6B4636',{rough:.3}),[.36*s,.08,.88],{to:a.head,cast:false});
  if(gran){S.ball(.32,clay('#E8E8EE'),[0,.55,-.75],{to:a.head});S.caps(.04,.8,gold(),[0,.55,-.95],{to:a.head,r:[0,0,PI/2]})}
  else S.ball(1,clay('#E8E8EE'),[0,-.62,.72],{to:a.head,s:[.32,.18,.12]});
  S.cyl(1,1,.22,clay('#E5605A',{rough:.8}),[0,.11,0],{to:a.root,s:[1.05,1,1.05]});
  return a}
/* 복주머니 */
function pouch(c){const o=new TH.Group();S.lathe('pouch',[[0,0],[.45,.08],[.56,.35],[.48,.6],[.2,.72],[.3,.84],[0,.86]],clay(c,{rough:.6}),[0,0,0],{to:o});S.ring(.21,.05,gold(),[0,.72,0],{to:o,r:[PI/2,0,0]});S.cookie('flower',q=>SHAPE.flower(q),.08,gold(),[0,.36,.5],{to:o,s:.16});o.userData.mid=[0,.4,.5];return o}
/* 떡국 냄비와 대접 */
function pot(to,p){const o=S.group(p,to);S.lathe('tpot',[[0,0],[1.05,0],[1.15,.2],[1.15,1],[1.22,1.06],[1.08,1.08],[1.05,1.0],[1.03,.72],[0,.7]],clay('#7A6A68',{rough:.4,env:.8}),[0,0,0],{to:o});for(const s of[-1,1])S.caps(.08,.36,clay('#4A3A38'),[1.28*s,.9,0],{to:o,r:[0,0,PI/2]});const soup=S.cyl(1.05,1.05,.06,clay('#F3E6C8',{rough:.3,env:1}),[0,.86,0],{to:o,cast:false});o.soup=soup;o.in=S.group([0,.92,0],o);o.userData.mid=[0,1,.5];return o}
function bowl(to,p){const o=S.group(p,to);S.lathe('tbowl',[[0,0],[.5,0],[.82,.28],[.95,.6],[.86,.62],[.72,.35],[0,.3]],clay('#FFFDF7',{rough:.25}),[0,0,0],{to:o});S.ring(.9,.04,clay('#5C70C4'),[0,.5,0],{to:o,r:[PI/2,0,0],cast:false});S.cyl(.82,.82,.04,clay('#F3E6C8',{rough:.3}),[0,.5,0],{to:o,cast:false});o.top=S.group([0,.54,0],o);o.userData.mid=[0,.4,.5];return o}
const tteok=(to,p,k=1)=>S.ball(1,clay('#FFFFFF',{rough:.5}),p,{to,s:[.26*k,.07*k,.18*k],r:[0,Math.random()*3,0]});
const mandu=(to,p)=>{const o=S.group(p,to);S.ball(1,clay('#FFF6E6',{rough:.6}),[0,0,0],{to:o,s:[.36,.22,.26]});for(let i=0;i<4;i++)S.ball(.06,clay('#FFF6E6'),[-.18+i*.12,.17,0],{to:o,cast:false});return o};
/* 고명: [이름, 영어, 만드는 법] */
const TOPPING=[
  ['달걀','Egg',to=>{for(let i=0;i<6;i++)S.box(.42,.04,.07,clay(i%2?'#FBD23F':'#FFF6DC'),[(Math.random()-.5)*.9,.02,(Math.random()-.5)*.7],{to,round:.02,r:[0,Math.random()*3,0],cast:false})}],
  ['김','Seaweed',to=>{for(let i=0;i<7;i++)S.box(.22,.02,.14,clay('#2F3A34',{rough:.5}),[(Math.random()-.5)*.9,.04,(Math.random()-.5)*.7],{to,round:.01,r:[0,Math.random()*3,0],cast:false})}],
  ['파','Green onion',to=>{for(let i=0;i<8;i++)S.ring(.06,.025,clay('#6CC070'),[(Math.random()-.5)*.9,.04,(Math.random()-.5)*.7],{to,r:[PI/2,0,0],cast:false})}]
];
const dish=(k)=>{const o=new TH.Group();S.cyl(.7,.62,.12,cream(),[0,-.5,0],{to:o});const t=S.group([0,-.42,0],o);TOPPING[k][2](t);t.scale.setScalar(1.4);return o};
function kite(){const o=new TH.Group();S.box(1.4,1.8,.06,cream(),[0,0,0],{to:o,round:.03});S.ring(.3,.05,clay('#5C70C4'),[0,.1,.05],{to:o,cast:false});
  [['#EE5F5B',-.62],['#5C70C4',.62]].forEach(([c,x])=>S.box(.16,1.8,.07,clay(c),[x,0,.02],{to:o,round:.02,cast:false}));S.box(1.4,.18,.07,clay('#FBD23F'),[0,.81,.03],{to:o,round:.02,cast:false});
  for(const s of[-1,1])S.box(.12,1.3,.03,clay(s<0?'#EE5F5B':'#6CC070'),[.42*s,-1.5,0],{to:o,round:.02,r:[0,0,.12*s],cast:false});o.userData.mid=[0,0,.3];return o}
function stand(g,x,thing,y=1){const o=S.group([x,y,4],g.scene);S.cyl(.95,1,.14,cream(),[0,-.62,0],{to:o});S.ring(.95,.06,clay('#E5605A',{rough:.3}),[0,-.56,0],{to:o,r:[PI/2,0,0]});o.add(thing);o.userData.mid=[0,0,.3];g.pop(o);return o}
const eun=w=>((w.charCodeAt(w.length-1)-44032)%28)?'은':'는';
const row=n=>Array.from({length:n},(_,j)=>(j-(n-1)/2)*2.9);
/* 병풍: 벽 앞에 접힌 그림 판 여섯 장 */
/* ---------- 한옥 방 꾸미기: 그림 병풍, 창호 문, 이불장, 청사초롱, 항아리, 조각보 ---------- */
const HP=Math.PI,OAK='#B97A50',OAK2='#9C6240';
const flat=(to,map,w,h,at,r)=>T.mesh(new TH.PlaneGeometry(w,h),new TH.MeshBasicMaterial({map,transparent:true,toneMapped:false}),at,{to,cast:false,r});
/* 병풍 여섯 폭이 이어져 해, 산, 소나무, 꽃, 두루미가 있는 한 장의 그림이 됩니다 */
const mural=k=>T.tex('seolmu'+k,192,480,(c,W,H)=>{c.save();c.translate(-k*W,0);const A=W*6,el=(x,y,a,b,q,r=0)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y,a,b,r,0,HP*2);c.fill()};
  const sk=c.createLinearGradient(0,0,0,H);sk.addColorStop(0,'#D8ECF2');sk.addColorStop(.55,'#FFF3DC');sk.addColorStop(1,'#FFE9CF');c.fillStyle=sk;c.fillRect(0,0,A,H);
  el(A*.2,92,46,46,'#F28C78');el(A*.8,84,38,38,'#FFFDF2');
  [['#B9D3DE',.46,70],['#9CC6B9',.58,60],['#86B894',.7,46]].forEach(([q,y,a],n)=>{c.fillStyle=q;c.beginPath();c.moveTo(0,H);for(let x=0;x<=A;x+=12)c.lineTo(x,H*y-Math.abs(Math.sin(x/A*HP*(3+n)+n*.9))*a);c.lineTo(A,H);c.fill()});
  c.fillStyle='#A9D8E8';c.beginPath();c.moveTo(0,H);for(let x=0;x<=A;x+=12)c.lineTo(x,H*.86+Math.sin(x/38)*6);c.lineTo(A,H);c.fill();c.strokeStyle='#EAF8FB';c.lineWidth=4;for(let i=0;i<16;i++){c.beginPath();c.arc(40+i*74,H*.95+(i%2)*10,20,HP*1.1,HP*1.9);c.stroke()}
  const pine=(x,y,z)=>{c.strokeStyle='#8E5B40';c.lineWidth=15*z;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-28*z,y-70*z,x+30*z,y-110*z,x,y-190*z);c.stroke();[[-46,-120],[44,-140],[-30,-186],[26,-206]].forEach(([a,b])=>{el(x+a*z,y+b*z,52*z,20*z,'#5E9C74');el(x+a*z,y+b*z-9*z,38*z,13*z,'#7DB98C')})};pine(A*.09,H*.84,1);pine(A*.93,H*.84,.95);
  const crane=(x,y,z,d)=>{c.save();c.translate(x,y);c.scale(d*z,z);el(0,0,34,13,'#FFFFFF',-.15);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-8,-4);c.lineTo(-52,-44);c.lineTo(18,-8);c.fill();c.fillStyle='#4A4452';c.beginPath();c.moveTo(-30,0);c.lineTo(-56,12);c.lineTo(-24,9);c.fill();c.strokeStyle='#FFFFFF';c.lineWidth=7;c.beginPath();c.moveTo(28,-6);c.quadraticCurveTo(46,-30,60,-28);c.stroke();el(62,-29,7,7,'#FFFFFF');el(62,-34,5,3,'#EE6A66');c.strokeStyle='#E9A45C';c.lineWidth=4;c.beginPath();c.moveTo(68,-29);c.lineTo(82,-26);c.stroke();c.restore()};crane(A*.36,150,1,1);crane(A*.63,190,.9,-1);
  const peony=(x,y,z,q,q2)=>{el(x-34*z,y+26*z,26*z,12*z,'#7DB98C',.5);el(x+34*z,y+26*z,26*z,12*z,'#7DB98C',-.5);for(let i=0;i<7;i++){const a=i/7*HP*2;el(x+Math.cos(a)*22*z,y+Math.sin(a)*20*z,19*z,17*z,q)}for(let i=0;i<5;i++){const a=i/5*HP*2+.4;el(x+Math.cos(a)*11*z,y+Math.sin(a)*10*z,12*z,11*z,q2)}el(x,y,7*z,7*z,'#FBD35E')};
  [['#F08BA6','#FBC3D0'],['#F6B65E','#FDE0A6'],['#E9706C','#F9B0A4'],['#B79BEB','#DDCFF8'],['#F08BA6','#FBC3D0']].forEach(([a,b],i)=>peony(A*(.24+i*.13),H*(.79-(i%2)*.05),1.15,a,b));c.restore()});
function screen(g){const o=S.group([0,0,-3.3],g.scene),w=1.62,h=3.7;for(let i=0;i<6;i++){const p=S.group([(i-2.5)*w*.985,0,i%2?.16:-.02],o);p.rotation.y=i%2?.14:-.14;S.box(w,h,.1,clay('#A9573F',{rough:.5}),[0,h/2+.08,0],{to:p,round:.05,cast:true});S.box(w-.14,h-.14,.04,clay('#F6CB5C',{rough:.35}),[0,h/2+.08,.05],{to:p,round:.02,cast:false});flat(p,mural(i),w-.24,h-.26,[0,h/2+.08,.09])}return o}
/* 종이 바른 창호 문: 빛이 은은하게 */
const LATT=['#FFF9EA','#FFEFC9'];
const lattice=(k)=>T.tex('seollt'+k,256,320,(c,W,H)=>{const q=c.createRadialGradient(W/2,H*.4,20,W/2,H*.5,H*.7);q.addColorStop(0,LATT[0]);q.addColorStop(1,LATT[1]);c.fillStyle=q;c.fillRect(0,0,W,H);c.globalAlpha=.32;c.strokeStyle='#A9865F';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(k?W:0,H*.95);c.quadraticCurveTo(W*.5,H*.7,k?W*.2:W*.8,H*.34);c.stroke();c.fillStyle='#EE8FA2';[[.35,.62],[.55,.5],[.7,.4],[.45,.36],[.62,.66]].forEach(([x,y])=>{for(let i=0;i<5;i++){const a=i/5*HP*2;c.beginPath();c.arc((k?1-x:x)*W+Math.cos(a)*9,y*H+Math.sin(a)*9,8,0,HP*2);c.fill()}});c.globalAlpha=1;c.strokeStyle=OAK;c.lineWidth=9;for(let i=1;i<5;i++){c.beginPath();c.moveTo(W*i/5,0);c.lineTo(W*i/5,H);c.stroke()}for(const y of[.1,.18,.46,.54,.82,.9]){c.beginPath();c.moveTo(0,H*y);c.lineTo(W,H*y);c.stroke()}});
function door(to,x,y,z,w,h){const o=S.group([x,y,z],to);S.box(w*2+.5,h+.44,.16,clay(OAK2),[0,0,0],{to:o,round:.05,cast:true});for(const s of[-1,1]){S.box(w+.04,h+.1,.12,clay(OAK),[s*w/2,0,.06],{to:o,round:.03,cast:false});flat(o,lattice(s>0?1:0),w-.16,h-.12,[s*w/2,0,.13]);S.ring(.11,.028,clay('#F6CB5C',{rough:.3}),[s*.16,-.05,.17],{to:o})}return o}
/* 청사초롱 */
function lantern(to,x,y,z,k=1){const o=S.group([x,y,z],to);o.scale.setScalar(k);S.cyl(.02,.02,3,clay('#C9554F'),[0,2,0],{to:o});for(const q of[.52,-.62])S.cyl(.36,.36,.09,clay(OAK2),[0,q,0],{to:o});S.cyl(.4,.46,.58,clay('#EE6A62',{glow:'#FF9A78',glowI:.45,rough:.6}),[0,.21,0],{to:o,cast:true});S.cyl(.46,.4,.52,clay('#4F86CF',{glow:'#6FA8EE',glowI:.4,rough:.6}),[0,-.33,0],{to:o});S.cyl(.03,.03,.34,clay('#F6CB5C'),[0,-.84,0],{to:o});S.cone(.1,.3,clay('#F6CB5C'),[0,-1.1,0],{to:o});return o}
/* 이불장: 자개 서랍장 위에 알록달록 이불 */
function chest(to,x,z,ry){const o=S.group([x,0,z],to);o.rotation.y=ry;o.scale.setScalar(1.05);S.box(2.7,1.7,1,clay('#7E4433',{rough:.35}),[0,1.02,0],{to:o,round:.08,cast:true});S.box(2.9,.14,1.1,clay('#94523D',{rough:.4}),[0,1.93,0],{to:o,round:.05});for(const s of[-1,1])S.box(.2,.24,.8,clay('#5F3226'),[s*1.1,.12,0],{to:o,round:.05});
  for(const s of[-1,1]){S.box(1.18,1.36,.05,clay('#8F4E3B',{rough:.35}),[s*.64,1.02,.5],{to:o,round:.03});for(let i=0;i<5;i++){const a=i/5*HP*2+HP/2;S.ball(1,clay(['#F9D7E4','#CDEBF0','#FFF3C9'][i%3],{rough:.2}),[s*.64+Math.cos(a)*.24,1.08+Math.sin(a)*.24,.54],{to:o,s:[.15,.15,.03]})}S.ball(.08,clay('#F6CB5C',{rough:.25}),[s*.64,1.08,.55],{to:o});S.ring(.09,.025,clay('#F6CB5C',{rough:.25}),[s*.14,1.02,.56],{to:o})}
  [['#EE7C86','#FBD96A'],['#6DBDB4','#FFFDF6'],['#F6B65E','#EE7C86'],['#8E9BE0','#FBD96A']].forEach(([a,b],i)=>{S.box(2.3-i*.08,.4,.95,clay(a,{rough:.95}),[0,2.2+i*.4,0],{to:o,round:.18,cast:true});S.box(.5,.41,.97,clay(b,{rough:.95}),[-.5+(i%2)*1,2.2+i*.4,0],{to:o,round:.18,cast:false})});return o}
/* 항아리 */
function jar(to,x,y,z,k,q='#8B5A44',lid=1){const o=S.group([x,y,z],to);o.scale.setScalar(k);S.lathe('seoljr',[[0,0],[.42,0],[.72,.5],[.74,.85],[.5,1.22],[.44,1.3],[.4,1.3],[0,1.25]],clay(q,{rough:.32}),[0,0,0],{to:o,cast:true});S.ring(.7,.022,clay('#FFFFFF',{rough:.6}),[0,.62,0],{to:o,r:[HP/2,0,0]});if(lid){S.cyl(.56,.6,.1,clay(q,{rough:.32}),[0,1.35,0],{to:o});S.ball(.12,clay(q,{rough:.32}),[0,1.46,0],{to:o})}return o}
function moonjar(to,x,y,z,k){const o=S.group([x,y,z],to);o.scale.setScalar(k);S.lathe('seolmj',[[0,0],[.24,0],[.56,.42],[.56,.62],[.26,1],[.28,1.1],[0,1.05]],clay('#FFFDF6',{rough:.25}),[0,0,0],{to:o,cast:true});for(let b=0;b<3;b++){const a=(b-1)*.5;S.tube([[0,1,0],[a*.5,1.7,0],[a*1.5,2.3+b%2*.3,0]],.035,clay('#8E5B40'),{to:o});for(let i=0;i<5;i++)S.ball(1,clay(i%2?'#F9B8C6':'#F08BA6'),[a*(.5+i*.24),1.6+i*.2+(b%2)*.06,.05*(i%2?1:-1)],{to:o,s:[.13,.13,.09]})}return o}
/* 조각보를 이은 줄 */
function bojagi(to,y,z){const Q=['#F59BAF','#FBD96A','#8CCBB8','#8E9BE0','#F6B65E','#C9B2EA','#EE8F86'];for(let i=0;i<13;i++){const k=(i-6)/6,x=k*9,yy=y+k*k*.75;S.box(.92,.92,.05,clay(Q[i%7],{rough:.95}),[x,yy,z],{to,round:.03,r:[0,0,HP/4+k*.12],cast:false});S.box(.42,.42,.06,clay('#FFFDF6',{rough:.95}),[x,yy,z+.01],{to,round:.02,r:[0,0,HP/4+k*.12],cast:false})}}
const mat=()=>T.tex('seolmt',512,512,(c,W)=>{c.fillStyle='#C9554F';c.fillRect(0,0,W,W);c.fillStyle='#F6CB5C';c.fillRect(20,20,W-40,W-40);c.fillStyle='#F7E6BE';c.fillRect(32,32,W-64,W-64);c.fillStyle='#EBD39E';for(let y=36;y<W-36;y+=14)for(let x=36+(y/14%2)*14;x<W-36;x+=28)c.fillRect(x,y,14,7);c.strokeStyle='#D9716A';c.lineWidth=9;for(const r of[96,62]){c.beginPath();c.arc(W/2,W/2,r,0,HP*2);c.stroke()}c.fillStyle='#6DBDB4';for(let i=0;i<8;i++){const a=i/8*HP*2;c.beginPath();c.ellipse(W/2+Math.cos(a)*79,W/2+Math.sin(a)*79,15,9,a,0,HP*2);c.fill()}});
function beams(b,z){for(const x of[-8.6,8.6])S.cyl(.3,.32,9.6,clay(OAK,{rough:.6}),[x,4.8,z+.5],{to:b,cast:true});S.box(24,.55,.5,clay(OAK,{rough:.6}),[0,8.25,z+.35],{to:b,round:.06});for(let i=-5;i<=5;i++)S.cyl(.2,.2,1.5,clay('#C98A62',{rough:.6}),[i*1.75,8.85,z+.9],{to:b,r:[HP/2,0,0]})}
function hanok(g){const z=-4.4,b=S.group([0,0,0],g.scene);beams(b,z);door(b,0,5.95,z+.14,1.15,2.7);for(const s of[-1,1])door(b,s*5.6,5.2,z+.14,1.05,3.1);bojagi(b,7.15,z+.5);
  for(const s of[-1,1]){lantern(b,s*3.05,6.05,-3.3,.95);lantern(b,s*7.7,5.5,-2.9,1.1)}
  chest(b,-6.6,-3.1,.2);const t=S.group([6.5,0,-3],b);S.box(2.3,.14,1.05,clay('#8F4E3B',{rough:.4}),[0,1.15,0],{to:t,round:.05,cast:true});for(const s of[-1,1])S.box(.14,1.1,.9,clay('#7E4433'),[s*.95,.58,0],{to:t,round:.05});moonjar(t,-.4,1.22,0,1.05);jar(t,.72,1.22,0,.5,'#6FA8A0');jar(b,8,0,-2.4,.85);
  K.bake(b);flat(g.scene,mat(),10.4,6,[0,.025,.4],[-HP/2,0,0]).receiveShadow=true}
/* 시골 부엌: 그릇 선반, 말린 마늘과 고추, 항아리, 아궁이 */
function buttumak(g){const z=-4.2,b=S.group([0,0,0],g.scene);beams(b,z);door(b,0,5.9,z+.14,1.25,2.7);
  for(const s of[-1,1]){const q=S.group([s*5.3,4.15,z],b);M.RM.FUR.dishes(q,{})}
  for(let k=0;k<2;k++){const o=S.group([[-2.6,2.75][k],7.7,z+.55],b);S.cyl(.03,.03,2.6,clay('#C9A26A'),[0,-1.2,0],{to:o});for(let i=0;i<9;i++){const s=i%2?1:-1;if(k)S.caps(.085,.34,clay('#E2504A',{rough:.35}),[s*.2,-.4-i*.25,.05],{to:o,r:[0,0,s*.7]});else{S.ball(1,clay('#FFF6EA',{rough:.6}),[s*.2,-.4-i*.25,.05],{to:o,s:[.21,.2,.2]});S.cone(.07,.2,clay('#EBD9BC'),[s*.2,-.2-i*.25,.05],{to:o})}}}
  for(const s of[-1,1])lantern(b,s*7.9,6.6,-2.9,1);
  S.box(5.4,1.9,1.7,clay('#E9CDA4',{rough:.95}),[0,.95,-3.1],{to:b,round:.14,cast:true});S.box(5.7,.2,1.9,clay('#D9A878',{rough:.8}),[0,1.95,-3.1],{to:b,round:.08});for(const s of[-1,1]){S.lathe('seolsot',[[0,0],[.7,0],[.86,.3],[.92,.34],[.7,.5],[.2,.68],[0,.7]],clay('#5F5A66',{rough:.35}),[s*1.35,2.05,-3.1],{to:b,cast:true});S.ball(.12,clay('#5F5A66',{rough:.35}),[s*1.35,2.8,-3.1],{to:b})}
  jar(b,-7.4,0,-2.9,1.5);jar(b,-5.6,0,-2.7,1.1,'#A06B4F');jar(b,5.2,0,-2.9,1.35);jar(b,6.9,0,-2.7,1.65,'#A06B4F');jar(b,8.2,0,-1.9,.9,'#6F4636');K.bake(b)}

T.game('seol3d',{name:'설날',en:'Lunar New Year',max:5,look:{sky:['#F6E7D3','#FFF4E6'],shadow:11},
  build(g){M.BG.base(g)},
  async play(g,lv){
    const B=M.BG,n=lv<=1?2:3;let toto,hb,gp,gm;const look={t:null,s:null};
    const pick=async(list,make,line)=>{const ix=shuf(list.map((q,i)=>i)).slice(0,n),xs=row(ix.length),it=ix.map((k,j)=>{const o=stand(g,xs[j],make(k));o.k=k;return o});
      const h=await g.tap(it,{near:210,hint:it[1]||it[0],line});gone(g,it.filter(o=>o!==h));return h};
    const room=()=>{C.room(g,{stripe:['#F8EBD8','#F3E2CC'],floor:['#E9C79E','#E2BC90'],lower:'#E8D2B4',lowerH:1.3,z:-4.4,skirt:'#C98A62'});hanok(g);screen(g)};
    /* 1. 한복 입기 */
    await B.scene(g,()=>{room();toto=C.animal(g,'bunny',{at:[0,0,1.2],s:1.05});hb=hanbok(toto)},{eye:[0,4.6,14.6],look:[0,2.3,0]});
    await g.tell('오늘은 설날이에요!','It is Lunar New Year!',1.2);toto.hop(1,.4);
    await g.tell('토토에게 예쁜 한복을 입혀 주자!','Let us dress Toto in a hanbok!',1.3);
    const cloth=(c,w)=>{const q=new TH.Group();S.ball(1,clay(c,{rough:.75}),[0,w?-.1:0,0],{to:q,s:w?[.7,.55,.4]:[.6,.4,.4]});if(!w)for(const s of[-1,1])S.box(.1,.36,.05,cream(),[.1*s,.12,.38],{to:q,round:.02,r:[0,0,.5*s]});return q};
    if(lv>=2){const sk=await pick(SKIRT,k=>cloth(SKIRT[k][0],1),['치마는 무슨 색으로 할까?','What color skirt?']);g.say(SKIRT[sk.k][1]+' 치마!','A '+SKIRT[sk.k][2].toLowerCase()+' skirt!');
      await g.fly(sk,toto.bodyG.getWorldPosition(new V3()).add(new V3(0,.6,.7)),.5,1);gone(g,[sk]);hb.skirt(SKIRT[sk.k][0]);look.s=sk.k}
    else{hb.skirt(SKIRT[0][0]);look.s=0}
    const tp=await pick(TOP,k=>cloth(TOP[k][0],0),lv>=2?['저고리도 골라 볼까?','And a jacket?']:['저고리는 무슨 색으로 할까?','What color jacket?']);g.say(TOP[tp.k][1]+' 저고리!','A '+TOP[tp.k][2].toLowerCase()+' jacket!');
    await g.fly(tp,toto.bodyG.getWorldPosition(new V3()).add(new V3(0,1.4,.6)),.5,1);gone(g,[tp]);hb.top(TOP[tp.k][0]);look.t=tp.k;snd.sparkle();g.puff('spark',toto.head,{n:10,size:.14,spread:1});toto.mood('happy');await g.wait(.8);
    snd.sparkle();toto.spin&&toto.spin(.8);await g.tell('와! 색동 한복이 예뻐요!','Wow! A beautiful hanbok!',1.4);
    /* 2. 세배하고 복주머니 받기 */
    await B.scene(g,()=>{room();gp=elder(g,false,[-1.7,0,-.6],.15);gm=elder(g,true,[1.7,0,-.6],-.15);
      toto=C.animal(g,'bunny',{at:[0,0,2.6],s:.95,ry:PI});hb=hanbok(toto);hb.top(TOP[look.t][0]);hb.skirt(SKIRT[look.s][0]);toto.root.rotation.y=PI},{eye:[0,4.4,14.6],look:[0,2,0]});
    await g.tell('할머니, 할아버지 댁에 왔어요!','We are at Grandma and Grandpa’s house!',1.4);
    gm.wave&&gm.wave(2);await g.tell('세배를 해 볼까요?','Shall we bow to them?',1);
    await g.hold(toto.root,1,{near:380,line:['토토를 꾹! 공손하게 절해요.','Press Toto! Bow nicely.'],on:k=>{toto.bodyG.rotation.x=.9*clamp(k||0,0,1)}});
    await g.tw(toto.bodyG.rotation,{x:.9},.25);await g.wait(.3);await g.tw(toto.bodyG.rotation,{x:0},.4,'back');
    await g.tell('새해 복 많이 받으세요!','Happy New Year!',1.4);
    gp.mood('happy');gm.mood('happy');gp.clap(2);gm.clap(2);await g.tell('우리 토토, 착하구나!','What a kind bunny!',1.2);
    g.tw(toto.root.position,{x:-3.7,z:2},.7);g.tw(toto.root.rotation,{y:.55},.6);await g.wait(.6);const pc=pouch('#E5605A'),pw=S.group([0,.75,2.4],g.scene);pw.add(pc);pw.userData.mid=[0,.4,.5];pc.scale.setScalar(1.3);g.pop(pw);snd.up();
    await g.tap(pw,{near:320,line:['복주머니를 콕! 열어 보자!','Tap the lucky pouch!']});
    g.squash(pw,.2);const st=S.group([1.1,2.2,1.6],g.scene);S.cookie('star',q=>SHAPE.star(q),.25,gold(),[0,0,0],{to:st,s:.42});g.pop(st);g.tw(st.position,{y:3.4},.7,'back');g.every(dt=>{st.rotation.y+=dt*1.6});
    g.joy(st);await g.tell('반짝반짝 복이 나왔어요!','Sparkly good luck!',1.4);gone(g,[pw]);
    /* 3. 떡국 끓이기 */
    let pt,bl,pl;
    await B.scene(g,()=>{C.room(g,{tile:['#F7EEDF','#EEDFC8'],floorTile:['#F7F1E6','#E9DDCB'],lower:'#E3C9A6',lowerH:1.5,z:-4.2});buttumak(g);C.table(g.scene,[0,0,.6],3.6,1.4);
      pt=pot(g.scene,[-.75,1.4,.7]);pt.scale.setScalar(1.42);pl=S.group([2.2,1.42,1.4],g.scene);S.cyl(.9,.8,.1,cream(),[0,.05,0],{to:pl});for(let i=0;i<7;i++)tteok(pl,[(Math.random()-.5)*1,.16+i*.02,(Math.random()-.5)*.7]);pl.userData.mid=[0,.3,.5];
      toto=C.animal(g,'bunny',{at:[-4.2,0,2.2],s:.85,ry:.6});hb=hanbok(toto);hb.top(TOP[look.t][0]);hb.skirt(SKIRT[look.s][0]);
      g.every(()=>{if(Math.random()<.04)g.puff('steam',[-.8,2.5,.6],{n:1,size:.22,spread:.4,v:[0,.8,0],life:2})})},{eye:[0,6.6,13.2],look:[0,1.5,.2]});
    await g.tell('설날에는 떡국을 먹어요!','On New Year we eat rice cake soup!',1.4);
    await g.tap(pl,{near:300,line:['떡을 콕! 냄비에 넣자!','Tap the rice cakes! Into the pot!']});
    for(let i=0;i<4;i++){const q=tteok(g.scene,[2.2,1.7,1.4],1.2);await g.fly(q,pt.in.localToWorld(new V3((i-1.5)*.4,0,(i%2-.5)*.4)),.35,1.2);g.scene.remove(q);tteok(pt.in,[(i-1.5)*.4,0,(i%2-.5)*.4],1.2);snd.plop();g.puff('drop',pt.in,{n:3,size:.08,spread:.5})}
    gone(g,[pl]);
    if(lv>=4){const mp=S.group([2.2,1.42,1.4],g.scene);S.cyl(.9,.8,.1,cream(),[0,.05,0],{to:mp});const ms=[0,1,2].map(i=>mandu(mp,[(i-1)*.55,.3,0]));mp.userData.mid=[0,.3,.5];g.pop(mp);
      for(let i=0;i<3;i++){await g.tap(mp,{near:300,quiet:i>0,line:['만두도 콕! 하나씩 넣자!','Dumplings too! One by one!']});const q=ms[i];q.visible=false;const f=mandu(g.scene,[2.2+(i-1)*.55,1.72,1.4]);await g.fly(f,pt.in.localToWorld(new V3((i-1)*.5,.05,.2)),.35,1.1);g.scene.remove(f);mandu(pt.in,[(i-1)*.5,.05,.2]);snd.plop();M.tone([523,659,784][i],.28,'triangle',.12);g.say(['하나!','둘!','셋!'][i],['One!','Two!','Three!'][i]);await g.wait(.3)}
      gone(g,[mp])}
    const ld=S.group([.6,2.4,1.5],g.scene);S.caps(.06,1.6,clay('#C98A62'),[0,.5,0],{to:ld,r:[0,0,-.5]});S.ball(1,clay('#C98A62'),[-.42,-.28,0],{to:ld,s:[.28,.12,.28]});g.pop(ld);
    const sw=[...pt.in.children].map(c=>[c,Math.atan2(c.position.z,c.position.x),Math.hypot(c.position.x,c.position.z)]);let sa=0;await M.STIR(g,pt,{tool:ld,top:pt.in,r:1.02,pals:[toto],near:320,toolOff:[0,.45,.1],radius:.95,line:['국자로 빙글빙글! 저어 주자!','Stir with the ladle! Round and round!'],sfx:'water',on:(q,k,m,h,da)=>{sa+=da*.8;sw.forEach(([c,a,r])=>{c.position.x=Math.cos(a+sa)*r;c.position.z=Math.sin(a+sa)*r});if(Math.random()<.3)g.puff('steam',pt.in,{n:1,size:.2,spread:.5,v:[0,.9,0]})}});gone(g,[ld]);snd.sparkle();g.say('보글보글 다 됐다!','Bubble bubble, all done!');await g.wait(.8);
    /* 대접에 담고 고명 얹기 */
    bl=bowl(g.scene,[1.9,1.42,1.6]);g.pop(bl);for(let i=0;i<4;i++)tteok(bl.top,[(i-1.5)*.32,0,(i%2-.5)*.3]);if(lv>=4)mandu(bl.top,[0,.06,.05]);snd.plop();await g.wait(.5);
    const nt=lv>=5?2:1,used=[];
    for(let i=0;i<nt;i++){let h;const ix=shuf([0,1,2].filter(k=>!used.includes(k))).slice(0,lv<=1?2:3),xs=row(ix.length),it=ix.map((k,j)=>{const o=stand(g,xs[j],dish(k),.9);o.k=k;return o});
      if(lv>=3){const r=Math.random()*it.length|0;await K.ask(g,it,r,[TOPPING[ix[r]][0]+eun(TOPPING[ix[r]][0])+' 어디 있지?','Where is the '+TOPPING[ix[r]][1].toLowerCase()+'?'],{near:190});h=it[r]}
      else h=await g.tap(it,{near:210,hint:it[1]||it[0],line:['떡국 위에 무엇을 올릴까?','What goes on top?']});
      gone(g,it.filter(o=>o!==h));await g.fly(h,bl.top.getWorldPosition(new V3()).add(new V3(0,.6,0)),.45,1);gone(g,[h]);TOPPING[h.k][2](bl.top);used.push(h.k);snd.sparkle();g.say(TOPPING[h.k][0]+'!',TOPPING[h.k][1]+'!');await g.wait(.6)}
    await g.tap(bl,{near:300,line:['떡국을 콕! 할머니께 드리자!','Tap the soup! Give it to Grandma!']});
    /* 다 같이 먹기 */
    await B.scene(g,()=>{room();gp=elder(g,false,[-2.2,0,-.2],.25);gm=elder(g,true,[2.2,0,-.2],-.25);toto=C.animal(g,'bunny',{at:[0,0,1.4],s:.9});hb=hanbok(toto);hb.top(TOP[look.t][0]);hb.skirt(SKIRT[look.s][0]);
      const tb=S.group([0,0,2.6],g.scene);S.box(4.6,.2,1.8,clay('#C98A62'),[0,.75,0],{to:tb,round:.08});for(const x of[-2,2])S.box(.2,.7,1.5,clay('#B97A52'),[x,.35,0],{to:tb,round:.06});
      [-1.4,0,1.4].forEach(x=>{const b=bowl(tb,[x,.85,0]);b.scale.setScalar(.55);for(let i=0;i<3;i++)tteok(b.top,[(i-1)*.3,0,0])})},{eye:[0,4.6,14.8],look:[0,2,0]});
    gp.eat();gm.eat();await toto.eat();await g.tell('냠냠, 정말 맛있어요!','Yum! So tasty!',1.2);
    gm.mood('happy');gp.mood('happy');await g.tell('떡국을 먹고 한 살 더 먹었어요!','Now we are one year older!',1.5);
    /* 4. 마당에서 연날리기 (3단계부터) */
    if(lv>=3){let kt;
      await B.scene(g,()=>{B.back(g,'garden',{z:-16,k:.8});C.ground(g,'#CFE3B4');toto=C.animal(g,'bunny',{at:[-2.6,0,1.4],s:.95,ry:.4});hb=hanbok(toto);hb.top(TOP[look.t][0]);hb.skirt(SKIRT[look.s][0]);
        kt=S.group([.4,2.6,1],g.scene);kt.add(kite());kt.userData.mid=[0,0,.3];[0,1,2].forEach(i=>{const c=C.cloud(1+i*.3);c.position.set(-7+i*7,7+i%2,-4);g.scene.add(c)})},{eye:[0,4.8,15],look:[0,3.4,0]});
      await g.tell('바람이 솔솔 불어요. 연을 날려 보자!','A breeze! Let us fly a kite!',1.4);
      const hi=lv>=5?7.4:6.2,y0=2.6;let tgt=y0;g.every((dt,t)=>{kt.position.y+=(tgt-kt.position.y)*Math.min(1,dt*2);kt.rotation.z=Math.sin(t*2.2)*.12;kt.position.x=.4+Math.sin(t*.9)*.6});
      await g.hold(kt,1,{near:400,line:['연을 꾹! 하늘 높이 날리자!','Press the kite! Up, up!'],on:k=>{tgt=y0+(hi-y0)*clamp(k||0,0,1);snd.wind()}});
      tgt=hi;snd.slide(400,1100,.7,.07,'sine');toto.hop(2,.5);g.puff('star',[kt.position.x,hi,1],{n:8,size:.2,spread:1});await g.tell('훨훨! 연이 높이 날아요!','Up it goes!',1.6)}
    snd.sparkle();g.joy(toto.head);toto.dance(true);
    await g.tell('새해 복 많이 받아요! 또 놀러 와요!','Happy New Year! Come again!',2.6);toto.dance(false)}
});
M.S16={hanbok,pouch,kite};
})();
