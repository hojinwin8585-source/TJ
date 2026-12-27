/* 말랑 놀이터 — 방 꾸미기(ML.RM). 벽지 무늬, 벽 아래 널판, 액자, 깔개, 창 햇살, 구석 가구로 방 안을 채웁니다.
   모두 벽 앞에 붙여 두고 한 덩어리로 합쳐(bake) 태블릿에서도 가볍습니다. 놀이에 쓰는 가운데 자리는 비워 둡니다.
   놀이 화면을 다 만든 뒤 stage3d 가 ML.RM.deco(g) 를 부릅니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K||!K.bake)return;
const {S,SHAPE,clay,TH,V3,snd,tex}=T,PI=Math.PI;
const INK='#6B4636',WOOD='#D9AC7C',WOOD2='#C4915F',CREAM='#FFF9EE',LEAF=['#86C07B','#6FB06C','#A3D28F'];
/* ---------- 평평한 무늬: 가운데 (0,0), 크기 1 ---------- */
const P=(c,f,col)=>{c.fillStyle=col;c.beginPath();f(c);c.fill()},el=(c,x,y,a,b,r=0)=>{c.moveTo(x+Math.cos(r)*a,y+Math.sin(r)*a);c.ellipse(x,y,a,b,r,0,7)};
const D={
  heart:(c,k)=>P(c,c=>{c.moveTo(0,.85);c.bezierCurveTo(-1.35,-.1,-.8,-1,0,-.38);c.bezierCurveTo(.8,-1,1.35,-.1,0,.85)},k),
  star:(c,k)=>{c.lineJoin='round';c.lineWidth=.26;c.strokeStyle=k;P(c,c=>{for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?.42:.84;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath()},k);c.stroke()},
  dot:(c,k)=>P(c,c=>el(c,0,0,.42,.42),k),
  bubble:(c,k)=>{P(c,c=>el(c,0,0,.8,.8),k);c.globalAlpha*=.8;P(c,c=>el(c,-.28,-.32,.22,.14,-.7),'#fff')},
  flower:(c,k)=>{P(c,c=>{for(let i=0;i<5;i++){const a=i/5*PI*2-PI/2;el(c,Math.cos(a)*.48,Math.sin(a)*.48,.4,.36,a)}},k);P(c,c=>el(c,0,0,.27,.27),'#FFF6CF')},
  cloud:(c,k)=>P(c,c=>{el(c,-.5,.15,.42,.36);el(c,0,-.1,.52,.5);el(c,.52,.16,.42,.34);c.rect(-.5,.1,1,.4)},k),
  moon:(c,k)=>P(c,c=>{c.arc(0,0,.85,.35,5.2);c.bezierCurveTo(-.1,-.55,-.1,.35,.8,.3)},k),
  drop:(c,k)=>P(c,c=>{c.moveTo(0,-.95);c.bezierCurveTo(.2,-.4,.62,0,.62,.36);c.arc(0,.36,.62,0,PI);c.bezierCurveTo(-.62,0,-.2,-.4,0,-.95)},k),
  fish:(c,k)=>{P(c,c=>{el(c,-.12,0,.66,.44);c.moveTo(.4,0);c.lineTo(.95,-.42);c.lineTo(.95,.42);c.closePath()},k);P(c,c=>el(c,-.46,-.1,.08,.08),'#fff')},
  plus:(c,k)=>P(c,c=>{c.roundRect(-.26,-.8,.52,1.6,.16);c.roundRect(-.8,-.26,1.6,.52,.16)},k),
  crown:(c,k)=>P(c,c=>{c.moveTo(-.8,.6);c.lineTo(-.9,-.45);c.lineTo(-.4,.02);c.lineTo(0,-.75);c.lineTo(.4,.02);c.lineTo(.9,-.45);c.lineTo(.8,.6);c.closePath();el(c,-.9,-.5,.14,.14);el(c,0,-.8,.15,.15);el(c,.9,-.5,.14,.14)},k),
  bow:(c,k)=>{P(c,c=>{c.moveTo(0,0);c.bezierCurveTo(-.4,-.8,-1,-.6,-.95,0);c.bezierCurveTo(-1,.6,-.4,.7,0,0);c.bezierCurveTo(.4,-.8,1,-.6,.95,0);c.bezierCurveTo(1,.6,.4,.7,0,0)},k);P(c,c=>el(c,0,0,.22,.25),'#FFFFFF')},
  paw:(c,k)=>P(c,c=>{el(c,0,.3,.5,.42);el(c,-.58,-.12,.2,.26,-.3);el(c,-.22,-.5,.2,.27);el(c,.22,-.5,.2,.27);el(c,.58,-.12,.2,.26,.3)},k),
  berry:(c,k)=>{P(c,c=>{c.moveTo(0,.9);c.bezierCurveTo(-.9,.4,-.9,-.5,0,-.45);c.bezierCurveTo(.9,-.5,.9,.4,0,.9)},k);P(c,c=>{for(const a of[-.9,-.45,0,.45,.9])el(c,a*.42,-.52+Math.abs(a)*.12,.2,.12,PI/2+a)},'#9CCB86')},
  leaf:(c,k)=>P(c,c=>{c.moveTo(0,-.9);c.bezierCurveTo(.75,-.35,.6,.5,0,.9);c.bezierCurveTo(-.6,.5,-.75,-.35,0,-.9)},k),
  cup:(c,k)=>{P(c,c=>{c.moveTo(-.55,.1);c.lineTo(.55,.1);c.lineTo(.4,.85);c.lineTo(-.4,.85);c.closePath()},'#E9BE92');P(c,c=>{el(c,-.3,-.05,.38,.3);el(c,.3,-.05,.38,.3);el(c,0,-.36,.36,.32)},k);P(c,c=>el(c,0,-.72,.14,.14),'#EE7C77')},
  lemon:(c,k)=>{P(c,c=>el(c,0,0,.8,.8),k);P(c,c=>el(c,0,0,.62,.62),'#FFFDF2');P(c,c=>{for(let i=0;i<6;i++){const a=i/6*PI*2;c.moveTo(Math.cos(a)*.1,Math.sin(a)*.1);c.arc(Math.cos(a)*.1,Math.sin(a)*.1,.46,a-.42,a+.42);c.closePath()}},k)},
  note:(c,k)=>{P(c,c=>{el(c,-.4,.55,.3,.23,-.3);el(c,.42,.38,.3,.23,-.3);c.rect(-.2,-.7,.13,1.2);c.rect(.6,-.86,.13,1.2)},k);P(c,c=>{c.moveTo(-.2,-.7);c.lineTo(.73,-.9);c.lineTo(.73,-.55);c.lineTo(-.2,-.35);c.closePath()},k)},
  splat:(c,k)=>P(c,c=>{el(c,0,0,.52,.48);for(let i=0;i<7;i++){const a=i*.9,r=.58+(i%3)*.12;el(c,Math.cos(a)*r,Math.sin(a)*r,.17+(i%2)*.06,.13,a)}},k),
  shell:(c,k)=>{P(c,c=>{for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.52;c.moveTo(0,.6);el(c,Math.cos(a)*.42,.45+Math.sin(a)*.8,.6,.2,a)}},k)},
  bone:(c,k)=>P(c,c=>{c.rect(-.5,-.16,1,.32);for(const x of[-.58,.58])for(const y of[-.2,.2])el(c,x,y,.25,.25)},k),
};
const at=(c,x,y,s,r,f)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f(c);c.restore()};
/* ---------- 액자 그림 ---------- */
const faceDraw=(c,o)=>{const q=(f,k)=>P(c,f,k);if(o.ear==='long')for(const s of[-1,1]){q(c=>el(c,s*.3,-.85,.2,.55,s*.12),o.c);q(c=>el(c,s*.3,-.83,.1,.4,s*.12),'#F8B7C6')}else if(o.ear==='cat')for(const s of[-1,1]){q(c=>{c.moveTo(s*.72,-.2);c.lineTo(s*.66,-.98);c.lineTo(s*.12,-.6);c.closePath()},o.c)}else for(const s of[-1,1]){q(c=>el(c,s*.55,-.52,.27,.27),o.c);q(c=>el(c,s*.55,-.52,.14,.14),'#F8CDB6')}
  q(c=>el(c,0,0,.8,.7),o.c);if(o.m)q(c=>el(c,0,.24,.36,.26),o.m);for(const s of[-1,1]){q(c=>el(c,s*.32,-.04,.085,.11),INK);q(c=>el(c,s*.29,-.08,.03,.035),'#fff');q(c=>el(c,s*.52,.2,.13,.08),'#F8A7B4')}q(c=>el(c,0,.13,.075,.055),INK);c.strokeStyle=INK;c.lineWidth=.045;c.lineCap='round';c.beginPath();c.moveTo(-.14,.24);c.quadraticCurveTo(-.06,.34,0,.24);c.quadraticCurveTo(.06,.34,.14,.24);c.stroke()};
const FACE={bunny:{c:'#FFFFFF',ear:'long'},bear:{c:'#C98A55',m:'#F2D3AC'},cat:{c:'#F6A75A',ear:'cat',m:'#FFF1DC'},dog:{c:'#FFF6E6',m:'#FFFFFF'},panda:{c:'#FFFFFF'}};
const PICT={
  bunny:c=>at(c,.5,.62,.36,0,c=>faceDraw(c,FACE.bunny)),bear:c=>at(c,.5,.56,.4,0,c=>faceDraw(c,FACE.bear)),cat:c=>at(c,.5,.58,.4,0,c=>faceDraw(c,FACE.cat)),
  rainbow:c=>{['#F0706C','#F79A4B','#FBD04A','#74C76A','#5EB3EE','#8B7BE0'].forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=.055;c.beginPath();c.arc(.5,.72,.42-i*.052,PI,0);c.stroke()});at(c,.16,.74,.15,0,c=>D.cloud(c,'#fff'));at(c,.84,.74,.15,0,c=>D.cloud(c,'#fff'))},
  flowers:c=>{[['#F78DB8',.3,.42,.17],['#FBC93F',.68,.36,.15],['#B79BEB',.52,.62,.16]].forEach(([k,x,y,s])=>{c.strokeStyle='#7DB86B';c.lineWidth=.025;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,.8,.5,1);c.stroke();at(c,x,y,s,0,c=>D.flower(c,k))})},
  balloons:c=>{[['#F0706C',.3,.36],['#5EB3EE',.68,.3],['#FBD04A',.5,.48]].forEach(([k,x,y])=>{c.strokeStyle='#C9A98C';c.lineWidth=.012;c.beginPath();c.moveTo(x,y+.15);c.lineTo(.5,.95);c.stroke();P(c,c=>el(c,x,y,.14,.17),k);P(c,c=>el(c,x-.05,y-.06,.03,.05,.5),'#FFFFFFAA')})},
  cake:c=>{P(c,c=>c.roundRect(.18,.55,.64,.28,.05),'#F8B7C6');P(c,c=>c.roundRect(.28,.36,.44,.22,.05),'#FFF0D2');P(c,c=>{for(let i=0;i<6;i++)el(c,.24+i*.105,.57,.055,.05)},'#fff');[.36,.5,.64].forEach((x,i)=>{P(c,c=>c.rect(x-.015,.22,.03,.14),['#5EB3EE','#FBD04A','#8B7BE0'][i]);P(c,c=>el(c,x,.18,.025,.045),'#F79A4B')})},
  whale:c=>{P(c,c=>{el(c,.46,.6,.3,.2);c.moveTo(.7,.6);c.lineTo(.92,.36);c.lineTo(.96,.56);c.closePath()},'#6DB5E8');P(c,c=>el(c,.42,.7,.22,.09),'#E9F6FD');P(c,c=>el(c,.3,.57,.022,.026),INK);at(c,.42,.27,.08,.4,c=>D.drop(c,'#8FD0F5'));at(c,.54,.29,.07,-.4,c=>D.drop(c,'#8FD0F5'))},
  duck:c=>{P(c,c=>{el(c,.48,.62,.28,.2);el(c,.62,.4,.15,.15)},'#FBD34E');P(c,c=>el(c,.8,.42,.08,.035),'#F39A3E');P(c,c=>el(c,.65,.37,.02,.025),INK);for(let i=0;i<4;i++)P(c,c=>el(c,.16+i*.23,.86,.13,.05),'#9FD8F0')},
  icecream:c=>{P(c,c=>{c.moveTo(.34,.5);c.lineTo(.66,.5);c.lineTo(.5,.95);c.closePath()},'#E9B77E');[['#F8A9C4',.4,.4],['#A8E0C4',.6,.4],['#FFF0C9',.5,.24]].forEach(([k,x,y])=>P(c,c=>el(c,x,y,.14,.14),k));P(c,c=>el(c,.5,.09,.04,.04),'#EE6A66')},
  dress:c=>{P(c,c=>{c.moveTo(.4,.16);c.lineTo(.6,.16);c.lineTo(.6,.44);c.quadraticCurveTo(.88,.72,.86,.88);c.quadraticCurveTo(.5,.98,.14,.88);c.quadraticCurveTo(.12,.72,.4,.44);c.closePath()},'#F59BC0');P(c,c=>c.rect(.4,.4,.2,.06),'#FBD35E');[[.3,.7],[.5,.64],[.7,.72],[.42,.82],[.6,.84]].forEach(([x,y])=>at(c,x,y,.05,0,c=>D.star(c,'#FFF6CF')))},
  sun:c=>{c.strokeStyle='#FBC93F';c.lineWidth=.05;c.lineCap='round';for(let i=0;i<10;i++){const a=i/10*PI*2;c.beginPath();c.moveTo(.5+Math.cos(a)*.3,.5+Math.sin(a)*.3);c.lineTo(.5+Math.cos(a)*.4,.5+Math.sin(a)*.4);c.stroke()}P(c,c=>el(c,.5,.5,.23,.23),'#FBD35E');P(c,c=>{el(c,.42,.48,.022,.03);el(c,.58,.48,.022,.03)},INK);c.strokeStyle=INK;c.lineWidth=.018;c.beginPath();c.arc(.5,.52,.07,.4,PI-.4);c.stroke()},
};
const poster=(nm,w,h)=>tex('rmpo'+nm+(w/h).toFixed(1),256,Math.round(256*h/w),(c,W,H)=>{const pic=M.PIC&&M.PIC[nm];if(pic){const k=Math.max(W/pic.width,H/pic.height)*1.15;c.drawImage(pic,(W-pic.width*k)/2,(H-pic.height*k)*.35,pic.width*k,pic.height*k);return}
  const bg={bunny:'#CDE8F6',bear:'#FBE3B4',cat:'#D4EBD0',rainbow:'#DDF0FA',flowers:'#FFF3DA',balloons:'#DFF1FA',cake:'#E6DCF7',whale:'#DDF0F8',duck:'#E3F4F8',icecream:'#FFE9EF',dress:'#E9E0F8',sun:'#D3ECF8'}[nm]||'#FFF3DA';c.fillStyle=bg;c.fillRect(0,0,W,H);c.save();const s=Math.min(W,H);c.translate((W-s)/2,(H-s)/2);c.scale(s,s);(PICT[nm]||PICT.sun)(c);c.restore()});
function frame(to,z,nm,x,y,w,h,col){const o=S.group([x,y,z+.1],to);S.box(w+.3,h+.3,.14,clay(col||WOOD),[0,0,0],{to:o,round:.06,cast:true});S.box(w+.08,h+.08,.06,clay(CREAM),[0,0,.07],{to:o,cast:false,round:.02});T.mesh(new TH.PlaneGeometry(w-.06,h-.06),new TH.MeshBasicMaterial({map:poster(nm,w,h),toneMapped:false}),[0,0,.115],{to:o,cast:false});return o}
/* ---------- 벽지 무늬 ---------- */
function paper(to,z,y0,kinds,cols,o={}){const key='rmwp'+kinds.join('')+cols.join('')+(o.k||1);const map=tex(key,512,512,(c,W)=>{const s=W/4;for(let j=0;j<4;j++)for(let i=0;i<4;i++){if((i+j)%2)continue;const n=(i+j*2)/2|0,k=kinds[(n+j)%kinds.length];at(c,(i+.5)*s,(j+.5)*s,s*.3*(o.k||1)*(k==='dot'?.7:1),((i*7+j*3)%5-2)*.1,c=>D[k](c,cols[(n+i)%cols.length]))}for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i+j)%2)at(c,(i+.5)*s,(j+.5)*s,s*.07,0,c=>D.dot(c,cols[(i+j)%cols.length]))},24/5.2,(11.5-y0)/5.2);
  T.mesh(new TH.PlaneGeometry(24,11.5-y0),new TH.MeshBasicMaterial({map,transparent:true,opacity:o.op||.6,depthWrite:false,toneMapped:false}),[0,(11.5+y0)/2,z+.015],{to,cast:false}).renderOrder=-1}
/* 벽 아래쪽 널판 */
function panels(to,z,h,c){for(let i=-6;i<=6;i++)S.box(1.55,h*.62,.06,clay(c,{rough:.8,rim:0}),[i*1.95,h*.47,z+.22],{to,cast:false,round:.05})}
/* 무늬 깔개 */
function rug(to,x,z,rx,rz,cols,kind='heart'){const map=tex('rmrg'+cols.join('')+kind,512,512,(c,W)=>{c.translate(W/2,W/2);[[250,cols[0]],[226,'#FFFDF6'],[206,cols[1]],[132,cols[2]||'#FFFDF6']].forEach(([r,k])=>P(c,c=>el(c,0,0,r,r),k));for(let i=0;i<12;i++){const a=i/12*PI*2;at(c,Math.cos(a)*169,Math.sin(a)*169,24,a+PI/2,c=>D[kind](c,'#FFFDF6'))}for(let i=0;i<24;i++){const a=i/24*PI*2;P(c,c=>el(c,Math.cos(a)*238,Math.sin(a)*238,5,5),'#FFFDF6')}});
  const m=T.mesh(new TH.CircleGeometry(1,48),new TH.MeshStandardMaterial({map,transparent:true,roughness:1,envMapIntensity:.4}),[x,.03,z],{to,cast:false,r:[-PI/2,0,0]});m.scale.set(rx,rz,1);m.receiveShadow=true}
/* 창에서 바닥으로 드는 햇살 */
function sun(to,x,z,k=1){const map=tex('rmsun',256,256,(c,W)=>{c.filter='blur(5px)';c.fillStyle='#FFF7D6';for(const a of[0,1])for(const b of[0,1]){const f=(u,v)=>[(26+u*110+v*78),(24+v*208)];const p=[[a*.52,b*.52],[a*.52+.45,b*.52],[a*.52+.45,b*.52+.45],[a*.52,b*.52+.45]].map(q=>f(...q));c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.closePath();c.fill()}});
  const m=T.mesh(new TH.PlaneGeometry(4.6*k,3.6*k),new TH.MeshBasicMaterial({map,transparent:true,opacity:.42,depthWrite:false,toneMapped:false}),[x,.045,z],{to,cast:false,r:[-PI/2,0,0]});m.renderOrder=1}
/* ---------- 가구와 소품 ---------- */
const G=(to,x,y,z,ry=0,k=1)=>{const o=S.group([x,y,z],to);o.rotation.y=ry;o.scale.setScalar(k);return o},BK=['#EE7C77','#F9B65C','#FBD96A','#8CCB8A','#74BCEB','#A58BE0','#F59BC0'];
const toy=(to,k,x,y,z,s=1)=>{const o=G(to,x,y,z,0,s);({
  ball(){S.ball(.3,clay('#74BCEB'),[0,.3,0],{to:o});S.ring(.29,.05,clay('#FFFDF6'),[0,.3,0],{to:o,r:[.4,.3,0]})},
  bear(){S.ball(.24,clay('#C98A55'),[0,.22,0],{to:o,s:[1,1.05,.9]});S.ball(.22,clay('#C98A55'),[0,.58,0],{to:o});for(const s of[-1,1]){S.ball(.08,clay('#C98A55'),[s*.16,.76,0],{to:o});S.ball(.09,clay('#C98A55'),[s*.2,.06,.16],{to:o});S.ball(.028,clay(C.INK),[s*.08,.61,.2],{to:o})}S.ball(.09,clay('#F2D3AC'),[0,.54,.17],{to:o,s:[1,.8,.7]})},
  bunny(){S.ball(.22,clay('#FFFFFF'),[0,.2,0],{to:o});S.ball(.21,clay('#FFFFFF'),[0,.53,0],{to:o});for(const s of[-1,1]){S.caps(.055,.26,clay('#FFFFFF'),[s*.09,.86,0],{to:o,r:[0,0,-s*.14]});S.ball(.026,clay(C.INK),[s*.08,.56,.19],{to:o})}S.ball(.03,clay('#F592A8'),[0,.49,.21],{to:o})},
  blocks(){[['#EE7C77',-.22,.16],['#74BCEB',.16,.16],['#FBD96A',-.03,.48]].forEach(([c,a,b])=>S.box(.32,.32,.32,clay(c),[a,b,0],{to:o,round:.05}))},
  plant(){const q=C.plant(1)();o.add(q)},jar(){o.add(C.jar(BK[(x*7|0)&5])())},
  clock(){S.cyl(.34,.34,.14,clay('#FBD35E'),[0,.4,0],{to:o,r:[PI/2,0,0]});S.cyl(.27,.27,.04,clay('#FFFDF6'),[0,.4,.08],{to:o,r:[PI/2,0,0]});S.box(.035,.2,.02,clay(C.INK),[0,.47,.11],{to:o,round:.01});S.box(.15,.035,.02,clay(C.INK),[.06,.4,.11],{to:o,round:.01});for(const s of[-1,1])S.ball(.1,clay('#EE7C77'),[s*.24,.72,0],{to:o})},
  star(){S.cookie('rmst',s=>SHAPE.star(s,1,.55),.3,clay('#FBD35E',{rough:.35}),[0,.36,0],{to:o,s:.34})},
  crown(){S.cyl(.26,.22,.18,clay('#F6CB5C',{rough:.25}),[0,.1,0],{to:o});for(let i=0;i<6;i++){const a=i/6*PI*2;S.cone(.07,.22,clay('#F6CB5C',{rough:.25}),[Math.cos(a)*.22,.28,Math.sin(a)*.22],{to:o});S.ball(.045,clay(BK[i]),[Math.cos(a)*.22,.4,Math.sin(a)*.22],{to:o})}},
  bottle(){S.cyl(.16,.18,.5,clay(BK[Math.abs(x*9|0)%7],{rough:.25}),[0,.25,0],{to:o});S.cyl(.07,.07,.16,clay('#FFFDF6'),[0,.56,0],{to:o});S.ball(.09,clay('#F6CB5C'),[0,.66,0],{to:o})},
  towel(){[0,1,2].forEach(i=>S.box(.7,.17,.5,clay(['#F8B7C6','#FFFDF6','#A9D6EA'][i],{rough:1}),[0,.1+i*.17,0],{to:o,round:.08}))},
  vase(){S.lathe('rmvs',[[0,0],[.16,0],[.24,.18],[.2,.38],[.1,.5],[.13,.58]],clay('#A9CDE6',{rough:.25}),[0,0,0],{to:o});[['#F78DB8',-.2,.95],['#FBC93F',.18,.9],['#FFFFFF',0,1.12]].forEach(([c,a,b])=>{S.cyl(.018,.018,b-.5,clay('#7DB86B'),[a*.6,(b+.5)/2,0],{to:o,r:[0,0,-a*.7]});for(let i=0;i<5;i++){const w=i/5*PI*2;S.ball(1,clay(c),[a+Math.cos(w)*.11,b+Math.sin(w)*.11,.04],{to:o,s:[.09,.09,.05]})}S.ball(.06,clay('#FFE7A0'),[a,b,.08],{to:o})})},
})[k]();return o};
const FUR={
  /* 책장: 책과 장난감이 가득 */
  bookcase(to,o){const w=2.5,h=o.h||3.7,n=3,c=clay(o.c||WOOD),bk=clay(o.back||'#F3DDBE');S.box(w,h,.1,bk,[0,h/2,-.38],{to,round:.03});for(const s of[-1,1])S.box(.16,h,.85,c,[s*(w/2),h/2,0],{to,round:.05,cast:true});for(let i=0;i<=n;i++)S.box(w+.1,.14,.85,c,[0,.1+i*(h-.17)/n,0],{to,round:.05});
    const sh=(h-.17)/n,row=[o.a||['books','bear'],o.b||['blocks','books'],o.d||['books','ball']],top=o.top||['plant','star'];row.forEach((r,i)=>r.forEach((q,j)=>{const x=(j-.5)*1.15,y=.17+i*sh;if(q==='books'){let bx=x-.5;for(let b=0;b<5;b++){const bw=.14+((b*5+i*3)%3)*.035,bh=.56+((b*7+i)%4)*.07;S.box(bw,bh,.5,clay(BK[(b*3+i*2+j)%7],{rough:.85}),[bx+bw/2,y+bh/2,.02],{to,round:.03});bx+=bw+.03}}else toy(to,q,x,y,.05,1)}));top.forEach((q,j)=>toy(to,q,(j-.5)*1.2,h+.02,0,1.1))},
  /* 큰 화분 */
  bigplant(to,o){S.lathe('rmpt',[[0,0],[.42,0],[.6,.85],[.66,.95],[.56,.95],[.5,.8],[0,.8]],clay(o.c||'#F2A98C',{rough:.5}),[0,0,0],{to,cast:true});S.cyl(.52,.52,.1,clay('#8B6248'),[0,.82,0],{to});for(let i=0;i<11;i++){const a=i*2.4,r=.25+(i%4)*.17,y=1.5+i*.17;S.tube([[0,.8,0],[Math.cos(a)*r*.4,(y+.8)/2,Math.sin(a)*r*.4],[Math.cos(a)*r,y,Math.sin(a)*r]],.03,clay(LEAF[1]),{to});S.ball(1,clay(LEAF[i%3]),[Math.cos(a)*(r+.25),y+.12,Math.sin(a)*(r+.25)],{to,s:[.46,.09,.27],r:[0,-a,.45],cast:i%2===0})}},
  /* 꽃 놓인 둥근 탁자 */
  vasetable(to,o){S.cyl(.85,.85,.14,clay(CREAM),[0,1.45,0],{to,cast:true});S.cyl(.12,.16,1.4,clay(WOOD),[0,.72,0],{to});S.cyl(.5,.58,.12,clay(WOOD),[0,.06,0],{to});S.cyl(.88,.98,.32,clay(o.c||'#F8B7C6',{rough:1}),[0,1.36,0],{to});toy(to,o.t||'vase',0,1.52,0,1.35)},
  /* 서랍장 */
  dresser(to,o){const c=clay(o.c||'#FFF6EE',{rough:.5});S.box(2.7,1.9,.95,c,[0,1.1,0],{to,round:.12,cast:true});for(const s of[-1,1])S.box(.18,.3,.7,clay('#F6CB5C',{rough:.3}),[s*1.1,.12,0],{to,round:.05});for(let j=0;j<2;j++)for(const s of[-1,1]){S.box(1.16,.74,.08,clay(o.d||'#F8CBD9',{rough:.6}),[s*.63,.72+j*.82,.48],{to,round:.08});S.ball(.07,clay('#F6CB5C',{rough:.25}),[s*.63,.72+j*.82,.56],{to})}(o.top||['crown','vase','bottle']).forEach((q,j,l)=>toy(to,q,(j-(l.length-1)/2)*.85,2.06,0,1))},
  /* 바퀴 달린 정리대 */
  trolley(to,o){const c=clay(o.c||'#F8B7C6',{rough:.4});for(const y of[.55,1.35,2.15]){S.box(1.7,.12,.9,c,[0,y,0],{to,round:.05,cast:true});S.box(1.7,.2,.05,c,[0,y+.12,.45],{to,round:.02})}for(const s of[-1,1])for(const z of[-.36,.36]){S.cyl(.045,.045,2,clay('#F6CB5C',{rough:.3}),[s*.8,1.35,z],{to});S.ball(.13,clay('#8C7A74'),[s*.8,.18,z],{to})}(o.a||[['towel'],['bottle','bottle','jar'],['bottle','jar','bottle']]).forEach((r,i)=>r.forEach((q,j)=>toy(to,q,(j-(r.length-1)/2)*.55,.61+i*.8,0,.82)))},
  /* 바구니: 수건이나 털실 */
  basket(to,o){S.lathe('rmbk',[[0,0],[.62,0],[.76,.9],[.68,.9],[.56,.1],[0,.1]],clay('#E3BE8B',{rough:.95}),[0,0,0],{to,cast:true});for(const y of[.25,.5,.76])S.ring(.66+y*.12,.045,clay('#C99D67',{rough:.95}),[0,y,0],{to,r:[PI/2,0,0]});(o.c||['#F8B7C6','#A9D6EA','#FBE3A0','#C9B2EA']).forEach((c,i)=>{const a=i*1.7;S.ball(.32,clay(c,{rough:1}),[Math.cos(a)*.28,.92+(i%2)*.14,Math.sin(a)*.28],{to})})},
  /* 선물 상자 더미 */
  gifts(to){[[0,0,1.3,.95,'#F59BC0','#FFFDF6'],[1.05,.05,.95,.75,'#8CCBEF','#FBD35E'],[.15,.95,.85,.65,'#FBD96A','#EE7C77']].forEach(([x,y,w,h,c,r])=>{S.box(w,h,w,clay(c),[x,y+h/2,0],{to,round:.06,cast:true});S.box(w+.02,h+.02,.17,clay(r),[x,y+h/2,0],{to,round:.02});S.box(.17,h+.02,w+.02,clay(r),[x,y+h/2,0],{to,round:.02});for(const s of[-1,1])S.ball(.16,clay(r),[x+s*.15,y+h+.1,0],{to,s:[1.1,.7,.6],r:[0,0,s*.4]})})},
  /* 기린 키재기 */
  giraffe(to){S.box(1.15,5,.1,clay('#FFF6DE'),[0,3.1,0],{to,round:.1,cast:true});const y=clay('#FBCB57'),b=clay('#C98A4E');S.box(.4,3.6,.1,y,[-.1,2.6,.08],{to,round:.18});S.ball(.36,y,[.02,4.6,.12],{to,s:[1.15,.85,.4]});S.ball(.2,clay('#FFE3B4'),[.3,4.5,.18],{to,s:[1,.8,.5]});S.ball(.045,clay(C.INK),[.02,4.7,.28],{to});for(const s of[-.14,.08]){S.cyl(.03,.03,.3,b,[s,4.98,.1],{to});S.ball(.06,b,[s,5.14,.1],{to})}[[-.18,1.4],[.02,1.9],[-.2,2.5],[0,3],[-.18,3.6],[.02,4]].forEach(([a,q])=>S.ball(.12,b,[a,q,.12],{to,s:[1,1.2,.3]}));for(let i=0;i<9;i++)S.box(i%2?.16:.28,.05,.04,clay('#EE8F86'),[.4,1.1+i*.42,.08],{to,round:.01})},
  /* 이젤 그림 */
  easel(to,o){const c=clay(WOOD);for(const s of[-1,1])S.box(.13,4,.13,c,[s*.62,1.95,-.1],{to,r:[-.09,0,-s*.1],round:.04,cast:true});S.box(1.9,.14,.3,c,[0,1.3,.12],{to,round:.04});frame(to,.02,o.pic||'rainbow',0,2.4,1.7,1.7,'#FFFDF6')},
  /* 긴 조명 */
  lamp(to,o){S.cyl(.5,.56,.12,clay('#F6CB5C',{rough:.3}),[0,.06,0],{to});S.cyl(.055,.055,4,clay('#F6CB5C',{rough:.3}),[0,2,0],{to});S.cyl(.42,.78,.95,clay(o.c||'#FFE3EA',{glow:o.g||'#FFD9A0',glowI:.35}),[0,4.2,0],{to,cast:true})},
  /* 풍선 다발 */
  balloons(to){[['#F0706C',-.5,4.9,.1],['#74BCEB',.45,5.1,0],['#FBD35E',0,4.3,.35],['#A58BE0',-.05,5.6,-.1],['#8CCB8A',.75,4.35,.1]].forEach(([c,x,y,z])=>{S.ball(.46,clay(c,{rough:.22,env:1}),[x,y,z],{to,s:[1,1.18,1],cast:true});S.tube([[x,y-.54,z],[x*.5,2.6,z*.5],[0,.85,0]],.012,clay('#D9BFA8'),{to})});S.box(.6,.6,.6,clay('#F59BC0'),[0,.3,0],{to,round:.06});S.ring(.12,.04,clay('#FFFDF6'),[0,.66,0],{to})},
  /* 옷감 두루마리 통 */
  rolls(to){S.cyl(.75,.68,1.1,clay('#E3BE8B',{rough:.9}),[0,.55,0],{to,cast:true});['#F59BC0','#FBD96A','#8CCBEF','#C3A2F5','#8CCB8A','#F9A66C'].forEach((c,i)=>{const a=i/6*PI*2;S.cyl(.19,.19,2.3+(i%3)*.3,clay(c,{rough:.9}),[Math.cos(a)*.38,1.7+(i%3)*.12,Math.sin(a)*.38],{to,r:[Math.sin(a)*.14,0,-Math.cos(a)*.14],cast:i%2===0});})},
  /* 옷 마네킹 */
  mannequin(to,o){S.cyl(.5,.56,.1,clay('#F6CB5C',{rough:.3}),[0,.05,0],{to});S.cyl(.05,.05,1.6,clay('#F6CB5C',{rough:.3}),[0,.8,0],{to});S.lathe('rmdr'+(o.k||0),[[0,1.05],[1.02,1.05],[.98,1.2],[.62,1.9],[.34,2.55],[.36,2.75],[.5,3.15],[.42,3.42],[.12,3.5],[0,3.5]],clay(o.c||'#C3A2F5',{rough:.5}),[0,0,0],{to,cast:true});S.cyl(.36,.38,.16,clay('#FBD35E',{rough:.3}),[0,2.62,0],{to});for(let i=0;i<9;i++){const a=i/9*PI*2;S.ball(.09,clay('#FFF6CF'),[Math.cos(a)*.86,1.45,Math.sin(a)*.86],{to})}S.ball(.12,clay('#F6CB5C',{rough:.3}),[0,3.62,0],{to})},
  /* 벽에 거는 조리 도구 */
  pans(to,o){S.cyl(.05,.05,3.4,clay('#F6CB5C',{rough:.3}),[0,0,.2],{to,r:[0,0,PI/2]});for(const s of[-1,1])S.ball(.09,clay('#F6CB5C',{rough:.3}),[s*1.7,0,.2],{to});[-1.25,-.42,.42,1.25].forEach((x,i)=>{const c=clay((o.c||['#EE8F86','#8CCBEF','#FBD96A','#8CCB8A'])[i],{rough:.35});S.box(.09,.75,.05,clay(WOOD2),[x,-.42,.22],{to,round:.02});if(i%2)S.box(.42,.62,.07,c,[x,-1.05,.22],{to,round:.1,cast:true});else{S.cyl(.42-.04*i,.4-.04*i,.14,c,[x,-1.12,.24],{to,r:[PI/2,0,0],cast:true});S.cyl(.33-.04*i,.33-.04*i,.04,clay('#6F6470',{rough:.4}),[x,-1.12,.32],{to,r:[PI/2,0,0]})}})},
  /* 선반 위 접시와 컵 */
  dishes(to,o){for(const y of[0,1.25]){S.box(3,.14,.75,clay(WOOD),[0,y,.35],{to,round:.05,cast:true});for(let i=0;i<4;i++){const x=-1.1+i*.73;if((i+(y?1:0))%2){S.cyl(.32,.32,.07,clay(['#FFFDF6','#F8CBD9','#CDE8F6'][i%3],{rough:.3}),[x,y+.42,.22],{to,r:[PI/2-.18,0,0]});S.cyl(.2,.2,.03,clay('#F6CB5C',{rough:.4}),[x,y+.42,.27],{to,r:[PI/2-.18,0,0]})}else{S.cyl(.2,.16,.36,clay(BK[(i*2+(y?3:0))%7],{rough:.3}),[x,y+.26,.4],{to});S.ring(.11,.035,clay(BK[(i*2+(y?3:0))%7],{rough:.3}),[x+.23,y+.27,.4],{to})}}}},
  /* 매달린 등 */
  pend(to,o){const c=o.c||'#FBD35E';S.cyl(.02,.02,3,clay('#B99A86'),[0,1.7,0],{to});S.lathe('rmpd',[[.62,0],[.56,.2],[.3,.48],[.1,.56],[0,.56]],clay(c,{rough:.4,side:TH.DoubleSide}),[0,0,0],{to,cast:false});S.ball(.2,clay('#FFF6D8',{glow:'#FFE3A0',glowI:.8}),[0,.02,0],{to})},
  bunting(to,o){C.garland(to,{y:0,z:0,n:19,w:19})},
};
/* ---------- 놀이마다 꾸미기 ----------
   wp: 벽지 [무늬, 색, 크기, 진하기]   pn: 널판 색   rug:[x,z,rx,rz,색,무늬]   sun:[x,z]   pic:[이름,x,y,w,h,색]…   f:[가구,x,z,각도,크기,고르기]…  w:[벽 소품,x,y,크기,고르기]… */
const HT=['#F8C3D0','#F9DDA6','#CDE3F6','#D6CBF3'];
const ROOM={
  bath3d:{wp:[['bubble','fish','drop'],['#B8DCEB','#C9E7E0','#BFD8F2'],.9,.6],pn:'#CFEAE8',sun:[-2.8,1.2],pic:[['duck',.9,5.9,1.6,1.5,'#FFFDF6'],['whale',6.6,3.1,1.2,1.1,'#F6B8C6']],f:[['trolley',-7.2,-2.7,.25,1,{c:'#A9D6EA',a:[['towel'],['bottle','bottle','jar'],['towel']]}],['bigplant',7,-2.6,0,1.05,{c:'#F8B7C6'}],['basket',-4.7,-3,0,1]],w:[]},
  princess3d:{wp:[['crown','star','heart'],['#F6C5D8','#F7DDA0','#DCCBF5'],.75,.62],pn:'#FDE6EE',rug:[-.9,.4,3.9,2.5,['#F59BC0','#F9C9DC','#FFF3F8'],'heart'],pic:[['castle',-3.9,6.6,1.7,1.4,'#F6CB5C']],f:[['dresser',4.6,-3.7,0,1.05,{top:['bottle','crown','vase']}],['lamp',-7.6,-3.4,0,1]],w:[]},
  dress3d:{wp:[['flower','bow','star'],['#F8C3D0','#F9DDA6','#E3D6F8','#FFFFFF'],.75,.62],pn:'#FDEDE3',sun:[-4,1.4],pic:[['dress',-1.9,6.6,1.5,1.6,'#F6CB5C']],f:[['rolls',7.2,-3,0,1.05],['mannequin',-7.6,-3.2,0,1,{c:'#F59BC0'}],['basket',5.4,-3.4,0,1]],w:[]},
  hair3d:{wp:[['bow','flower','dot'],['#F8C3D0','#F9CFA6','#BFE3D0'],.75,.6],pn:'#BFE0CF',sun:[-4.6,1.3],pic:[['cat',-2.75,5.2,1.1,1.2,'#F6A8BC'],['bunny',2.75,5.2,1.1,1.2,'#8CCBB0']],f:[['trolley',3.2,-3.3,-.1,1,{c:'#F8B7C6',a:[['towel'],['bottle','jar','bottle'],['bottle','bottle','bottle']]}],['bigplant',-7.1,-3,0,1.1],['vasetable',7.2,-3,0,1,{c:'#A9D3BC'}]],w:[]},
  pet3d:{wp:[['paw','bow','heart'],['#FFFFFF','#F8C3D0','#CDE3F6'],.7,.55],pn:'#CDC3EE',pic:[['cat',-6.2,6,1.4,1.4,'#F6A8BC'],['bunny',6.3,6.2,1.4,1.4,'#FBD35E']],f:[['bigplant',-7.9,-2.9,0,1.05],['trolley',-5.2,-3,.1,1,{c:'#F8B7C6',a:[['towel'],['bottle','jar','bottle'],['towel']]}],['lamp',8.6,-3.4,0,1]],w:[]},
  words3d:{wp:[['star','cloud','heart'],['#F9DDA6','#CDE8D0','#CDE3F6','#F8CBD9'],.8,.62],pn:'#EAF4E2',sun:[-3.6,1],pic:[['bear',-1.1,6,1.3,1.3,'#74BCEB']],f:[['bookcase',-7.4,-3.2,.25,1,{}],['bookcase',6.9,-3.2,-.25,.95,{a:['blocks','books'],b:['books','bunny'],d:['ball','books'],top:['clock','plant']}]],w:[]},
  tidy3d:{wp:[['star','paw','dot'],['#F9DDA6','#CDE3F6','#F8CBD9','#CDE8D0'],.8,.62],pn:'#C2DCEE',sun:[-3.6,1.4],pic:[['balloons',-1.6,5.7,1.3,1.5,'#EE8F86'],['sun',.9,5.9,1.4,1.3,'#FBD35E']],f:[['bookcase',-6.9,-3.1,.22,.95,{h:3.4,a:['books','ball'],b:['bunny','books'],d:['books','blocks'],top:['star','plant']}],['bigplant',7.3,-2.9,0,1]],w:[]},
  day3d:{wp:[['cloud','star','moon'],['#FFFFFF','#F9DDA6','#CDDCF6'],.95,.7],pn:'#CBDcF2',sun:[4,1.2],pic:[['bunny',-5.6,5.8,1.3,1.4,'#8CCBEF'],['rainbow',-3.4,6.3,1.6,1.3,'#F6A8BC'],['undersea',-1.2,5.8,1.4,1.2,'#FBD35E']],f:[['bookcase',7,-3.1,-.25,.95,{a:['bear','books'],b:['books','clock'],d:['bunny','books'],top:['plant','ball']}],['basket',-7,-2.2,0,1.05]],w:[]},
  doctor3d:{wp:[['heart','plus','bone'],['#F8CBD0','#BFE6DC','#CDE3F6'],.72,.6],pn:'#C4E8E0',pic:[['bear',-3.4,3.2,1.1,1.1,'#8CCBB0'],['sun',2.3,6.3,1.2,1.2,'#FBD35E']],f:[['giraffe',-7.4,-3.6,.2,1.05],['trolley',6.6,-3,-.2,1.1,{c:'#FFFDF6',a:[['towel'],['bottle','jar','bottle'],['jar','bottle','jar']]}],['bigplant',2.9,-3.5,0,.85,{c:'#A9D6EA'}]],w:[]},
  paint3d:{wp:[['splat','star','dot'],['#F8C3D0','#F9DDA6','#CDE3F6','#CDE8D0'],.85,.6],pn:'#F7D6B8',sun:[-4.4,1.2],f:[['easel',6.6,-2.9,-.25,1.05,{pic:'rainbow'}],['bookcase',-7.7,-3.2,.3,.95,{a:['jar','jar'],b:['books','jar'],d:['jar','blocks'],top:['bear','plant']}]],w:[]},
  xmas3d:{wp:[['star','bow','heart'],['#F9DDA6','#F4B7AE','#C5DFBF'],.8,.62],pn:'#C6DFC0',sun:[-4.6,1.4],pic:[['bear',-1.9,6.1,1.2,1.3,'#E58078']],f:[['gifts',-7.3,-3,.2,1.05]],w:[]},
  dance3d:{wp:[['note','star','dot'],['#DCC6F2','#F8CBE0','#F9E3B0'],.85,.6]},
  nail3d:{wp:[['flower','heart','dot'],['#F8C3D0','#DCCBF5','#F9DDA6'],.75,.62],pn:'#D9C8F2',pic:[['flowers',-1.6,6.1,1.4,1.5,'#F6CB5C'],['cat',.8,6.1,1.4,1.5,'#F6A8BC']],f:[['vasetable',-7.1,-2.8,0,1.1,{c:'#C9B2EA'}],['bigplant',7.3,-2.8,0,1.1,{c:'#F8B7C6'}]],w:[]},
  face3d:{wp:[['heart','star','bow'],['#F9C9D8','#F9DDA6','#DCCBF5'],.75,.6],pn:'#F8CDD9',sun:[-4.4,1],rug:[0,1,4.4,2.7,['#F59BC0','#F9C9DC','#FFF3F8'],'star'],f:[['dresser',6.7,-3,-.15,1,{top:['bottle','vase','crown']}],['lamp',-7.4,-3.2,0,1.05]],w:[]},
  cake3d:{wp:[['cup','star','dot'],['#F8B7C6','#F9DDA6','#CDE3F6'],.8,.6],pn:'#F9D8B8',pic:[['cake',1.1,6,1.5,1.4,'#F6A8BC']],f:[['balloons',7.4,-2.8,0,.95],['gifts',-7.6,-2.6,.2,1.05]],w:[['dishes',-2.0,3.2,0,{}]]},
  burger3d:{wp:[['leaf','dot','berry'],['#CDE8C0','#F9DDA6','#F8C3BC'],.72,.55],pn:'#A8D2B4',f:[['bigplant',-7.3,-2.8,0,1.1,{c:'#FBD96A'}],['bigplant',7.3,-2.8,0,1.05,{c:'#EE8F86'}]],w:[['pans',.2,4.8,1,{}]]},
  ice3d:{wp:[['berry','star','cup'],['#F8B7C6','#CDE8D0','#DCCBF5'],.72,.55],pn:'#F9D3DE',pic:[['icecream',1.3,6,1.3,1.5,'#C9B2EA']],f:[['balloons',-7.5,-2.8,0,.95],['bigplant',7.3,-2.8,0,1.1,{c:'#C9B2EA'}]],w:[]},
  pizza3d:{wp:[['leaf','dot','berry'],['#CDE3B8','#F9DDA6','#F8BDB0'],.68,.5],pn:'#F2B49E'},
  pasta3d:{wp:[['leaf','berry','dot'],['#CDE3B8','#F8BDB0','#F9DDA6'],.68,.5],pn:'#F1AE9E',f:[['bigplant',7.3,-2.8,0,1.05]],w:[]},
  cook3d:{wp:[['lemon','leaf','dot'],['#F9E08F','#CDE8C0','#F8CBBC'],.66,.5],pn:'#AEDBCB'},
  photo3d:{wp:[['star','cloud','heart'],['#FFFFFF','#F9DDA6','#F8CBD9'],.8,.6],pn:'#FBE6EA'},
  gem3d:{wp:[['star','heart','crown'],['#F7DDA0','#F6C5D8','#DCCBF5'],.72,.6],pn:'#DCC8F0'},
};
/* 방 안 장면이면(벽이 있으면) 꾸밉니다. 장면이 바뀌면 앞 장면과 함께 사라집니다 */
function deco(g){
  const id=g.id,o=ROOM[id],R=g.roomQ;if(!o||!R||R.done||!R.o.parent)return null;R.done=1;
  const z=R.z,lh=R.lh,root=S.group([0,0,0],R.o),flat=S.group([0,0,0],root),b=S.group([0,0,0],root);
  if(o.wp)paper(flat,z,lh+.3,o.wp[0],o.wp[1],{k:o.wp[2],op:o.wp[3]});
  if(o.pn&&R.low)panels(b,z,lh,o.pn);
  if(o.rug)rug(flat,...o.rug);if(o.sun)sun(flat,...o.sun);
  (o.pic||[]).forEach(q=>frame(b,z,...q));
  (o.w||[]).forEach(([k,x,y,s,p])=>{const q=S.group([x,y,z],b);FUR[k](q,p||{})});
  (o.f||[]).forEach(([k,x,zz,ry,s,p])=>FUR[k](G(b,x,0,zz,ry,s||1),p||{}));
  b.traverse(m=>{if(m.isMesh)m.userData.rm=1});K.bake(b);root.userData.deco=1;return root}
M.RM={deco,ROOM,FUR,frame,paper,rug,D};
})();
