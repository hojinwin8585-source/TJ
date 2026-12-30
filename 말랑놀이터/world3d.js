/* 말랑 놀이터 3D 마을 (ML.W3D) — 태블릿 가로에서 홈 화면을 대신합니다.
   먼저 동그란 섬 여섯 개(isle.js)에서 고르면 그 섬의 거리가 나옵니다. 길을 옆으로 밀면 집이 지나가고, 집을 콕 하면 문이 열리며 그 놀이로 들어갑니다. 왼쪽 위 단추나 끝에 선 기차로 섬 고르기에 돌아옵니다.
   3D를 못 쓰는 기기에서는 예전 홈이 그대로 나옵니다. 장면 대본: 설계/3D/놀이작가.md 1번 */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,clamp}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const home=document.getElementById('home'),old={enter:M.games.home.enter,exit:M.games.home.exit};
/* 계절(themes.winter · themes.seollal): 12~2월은 눈 오는 마을, 설날 무렵에는 설날 집이 맨 앞. M.__today='2027-02-01' 로 미리 볼 수 있습니다 */
const CFT=((M.CFG||window.MLCFG||{}).themes)||{};
const SEASON=M.SEASON={now:()=>M.__today?new Date(M.__today+'T12:00:00'):new Date(),
  winter(d=SEASON.now()){const w=(CFT.winter||{}).months||[12,1,2];return w.includes(d.getMonth()+1)},
  seol(d=SEASON.now()){const q=CFT.seollal||{},b=q.daysBefore==null?14:q.daysBefore,a=q.daysAfter==null?7:q.daysAfter;return(q.dates||[]).some(x=>{const t=new Date(x+'T00:00:00');if(isNaN(t))return false;const k=(d-t)/864e5;return k>=-b&&k<a+1})}};
const GAP=7,FIRST=0;let mode=null,keepX=0,mainX=0,leaving=false,lastHi=0,showDone=false,showT=0;

const css=`
#home.w3on>*:not(.w3host):not(.home-top):not(.isles){display:none!important}
#home.w3on .home-top{position:fixed!important;z-index:40!important;right:calc(env(safe-area-inset-right,0px) + 16px)!important;top:calc(env(safe-area-inset-top,0px) + 12px)!important;left:auto!important}
#home.w3on .home-top .logo{display:none}
#home.w3on .home-top .gear-wrap{opacity:.75}
.w3host{z-index:5}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const host=document.createElement('div');host.className='t3 w3host';host.hidden=true;host.innerHTML='<div class="t3-veil"></div>';home.appendChild(host);
const veil=host.querySelector('.t3-veil');

/* ============================== parts of a house ============================== */
/* a round-topped door that swings open; warm light behind it */
function door(to,c,p=[0,0,0],k=1){
  const o=S.group(p,to);o.scale.setScalar(k);const arch=s=>{s.moveTo(-.72,0);s.lineTo(.72,0);s.lineTo(.72,1.35);s.absarc(0,1.35,.72,0,PI,false);s.lineTo(-.72,0)};
  S.cookie('dframe',s=>{s.moveTo(-.9,0);s.lineTo(.9,0);s.lineTo(.9,1.35);s.absarc(0,1.35,.9,0,PI,false);s.lineTo(-.9,0)},.16,clay('#FFFBF3'),[0,0,0],{to:o});
  S.cookie('dlight',arch,.05,clay('#FFE3A3',{glow:'#FFC766',glowI:.55,rim:0}),[0,.02,.12],{to:o,cast:false});
  const h=S.group([-.72,.02,.2],o);const d=S.cookie('dleaf',arch,.1,clay(c),[.72,0,0],{to:h});S.ball(.09,clay('#F6CB5C',{rough:.25}),[1.2,.95,.14],{to:h});S.cookie('dwin',s=>s.absarc(0,0,.3,0,PI*2),.05,clay('#CFEAF5',{rough:.15,env:1.2}),[.72,1.45,.1],{to:h,cast:false});
  return h;
}
const pane=(to,x,y,z,k=1,c='#CFEAF5')=>{const o=S.group([x,y,z],to);o.scale.setScalar(k);S.box(1.15,1.15,.12,clay('#FFFBF3'),[0,0,0],{to:o,round:.12});S.box(.9,.9,.08,clay(c,{rough:.15,env:1.2,glow:'#FFE9B0',glowI:.12}),[0,0,.05],{to:o,round:.1,cast:false});S.box(.08,.9,.06,clay('#FFFBF3'),[0,0,.1],{to:o,cast:false});S.box(.9,.08,.06,clay('#FFFBF3'),[0,0,.1],{to:o,cast:false});return o};
const body=(to,w,h,c,d=3)=>S.box(w,h,d,clay(c),[0,h/2,0],{to,round:.35});
const played=id=>{try{const i=M.Progress.get(id);return i.level>1||i.clears>0}catch(e){return false}};

/* ============================== the nine houses ============================== */
const HOUSE=[
 {id:'pizza3d',say:['피자 가게!','Pizza!'],pal:'bear',build(g,o){body(o,4.6,3,'#FBE3C0');o.door=door(o,'#E8766D',[0,0,1.55]);pane(o,-1.6,1.8,1.55,.85);pane(o,1.6,1.8,1.55,.85);
    const r=S.group([0,3.1,0],o);const tri=s=>{s.moveTo(-3,0);s.quadraticCurveTo(0,-.55,3,0);s.lineTo(.2,3.2);s.quadraticCurveTo(0,3.4,-.2,3.2);s.lineTo(-3,0)};const m=S.cookie('pzroof',tri,2.6,clay('#FBCF62',{rough:.4}),[0,.1,-1.3],{to:r});S.tube([[-3,.12,1.5],[-1.5,-.18,1.62],[0,-.26,1.66],[1.5,-.18,1.62],[3,.12,1.5]],.34,clay('#E5AE6B'),{to:r});
    [[-1.2,.85],[.9,.7],[-.1,1.75]].forEach(([x,y])=>S.cyl(.38,.38,.14,clay('#E5605A'),[x,y,1.42],{to:r,r:[PI/2,0,0]}));[[.1,.8],[.55,1.55],[-1.95,.45]].forEach(([x,y])=>S.ball(1,clay('#7DB86B'),[x,y,1.42],{to:r,s:[.2,.12,.06]}));C.face(r,1.2,1.5,1.6);
    S.box(.7,1.4,.7,clay('#E79A7B'),[2,5.2,-.6],{to:o,round:.1});const ch=S.group([2,6.1,-.6],o);g.every(()=>{if(o.visible&&Math.random()<.018)g.puff('heart',ch,{n:1,size:.22,v:[.1,.9,0],life:2.6})})},
  left(g,o,a){const p=C.plate(.7);p.position.set(.8,.05,2.9);o.add(p);const s=S.cookie('slice',s=>{s.moveTo(-.4,0);s.lineTo(.4,0);s.lineTo(0,.8);s.closePath()},.1,clay('#FBCF62'),[.8,.16,3.2],{to:o,r:[-PI/2,0,0]});a.mood('happy')}},
 {id:'ball3d',say:['별빛 무도회 이야기!','The star ball story!'],pal:'doll',build(g,o){const w=clay('#FFF1F5'),rf=clay('#F28FB0'),gd=clay('#F6CB5C',{rough:.22,metal:.2,env:1.2});S.box(4,2.7,2.6,w,[0,1.35,0],{to:o,round:.3});o.door=door(o,'#A98BEA',[0,0,1.35]);const tw=(x,z,r,h,k)=>{S.cyl(r*.94,r,h,w,[x,h/2,z],{to:o});S.ring(r*.98,.12,gd,[x,h,z],{to:o,r:[PI/2,0,0]});S.lathe('trf'+k,[[r*1.3,0],[r*.72,.8*k],[r*.3,1.7*k],[0,2.5*k]],rf,[x,h+.02,z],{to:o});S.ball(.14,gd,[x,h+2.5*k+.06,z],{to:o});S.cookie('twin',s=>{s.moveTo(-.3,-.4);s.lineTo(.3,-.4);s.lineTo(.3,.15);s.absarc(0,.15,.3,0,PI,false);s.lineTo(-.3,-.4)},.05,clay('#FFE3A3',{glow:'#FFC766',glowI:.55,rim:0}),[x,h-.85,z+r*.97],{to:o,cast:false})};
    tw(-2.3,.3,.8,3.5,.85);tw(2.3,.3,.8,3.5,.85);tw(0,-.5,1.15,4.7,1);const s=S.group([0,3.35,1.3],o);S.cookie('badge',q=>SHAPE.star(q),.1,clay('#FFD75E',{glow:'#FFD75E',glowI:.35}),[0,0,0],{to:s,s:1.05});C.face(s,.02,.16,2);g.upd.add((dt,t)=>{s.rotation.z=Math.sin(t*1.5)*.1});for(let i=0;i<7;i++)S.box(.42,.42,.4,w,[-1.75+i*.58,2.85,1.1],{to:o,round:.08})}},
 {id:'mermaid3d',say:['인어공주 만나자!',"Let's meet the mermaid!"],pal:'mermaid',build(g,o){body(o,4.4,2.8,'#BFE6E2');o.door=door(o,'#F28CB0',[0,0,1.55]);for(const s of[-1,1]){S.ball(.62,clay('#FFFBF3'),[1.55*s,1.75,1.42],{to:o,s:[1,1,.2]});S.ball(.47,clay('#9AD8EA',{rough:.12,env:1.3}),[1.55*s,1.75,1.5],{to:o,s:[1,1,.2],cast:false})}
    const k=S.group([0,2.75,.1],o),m=clay('#F7A9BC'),n=clay('#FCD0DA');for(let i=0;i<9;i++){const a=(i/8-.5)*2.5;S.ball(1,i%2?n:m,[Math.sin(a)*1.55,Math.cos(a)*1.35+.35,0],{to:k,s:[.52,1.55,.95],r:[0,0,-a]})}S.ball(1,m,[0,.1,.1],{to:k,s:[2.1,.4,1.2]});S.ball(.5,clay('#FFFFFF',{rough:.08,env:1.6}),[0,.75,1.1],{to:k});C.face(k,.75,1.6,1.5);
    const w=S.ball(1,clay('#7CCBE0',{rough:.08,env:1.3}),[2.5,.03,3.1],{to:o,s:[1.75,.07,1],cast:false});S.ball(1,clay('#F6E7C4'),[2.5,.0,3.1],{to:o,s:[2,.07,1.2],cast:false});S.ball(1,clay('#C9BFB4'),[2.7,.2,2.85],{to:o,s:[.75,.42,.55]});
    g.every(()=>{if(o.visible&&Math.random()<.025)g.puff('bubble',k,{n:1,size:rnd(.2,.36),spread:1.6,v:[0,1,.2],life:3})})},
  left(g,o){const s=M.S3.starfish(g,.75);s.o.position.set(-2.4,0,3);o.add(s.o)}},
 {id:'bath3d',say:['목욕하자!','Bath time!'],pal:'dog',build(g,o){body(o,4.6,2.9,'#CFEAF5');o.door=door(o,'#6FB7E3',[0,0,1.55]);pane(o,-1.6,1.75,1.55,.85);pane(o,1.6,1.75,1.55,.85);
    const t=S.group([0,3,0],o);S.lathe('rooftub',[[0,0],[1.7,0],[2.3,.5],[2.6,1.5],[2.75,1.6],[2.6,1.7],[2.4,1.55],[2.1,.6],[0,.4]],clay('#FFFDF9',{rough:.25}),[0,.15,0],{to:t,s:[1,1,.66]});for(const x of[-1.4,1.4])S.ball(.32,clay('#F6CB5C',{rough:.25}),[x,.1,.8],{to:t});
    for(let i=0;i<11;i++){const a=i/11*PI*2;S.ball(rnd(.42,.72),clay('#FFFFFF',{rough:.5}),[Math.cos(a)*1.7,1.85+rnd(-.1,.2),Math.sin(a)*1],{to:t})}S.ball(.9,clay('#FFFFFF',{rough:.5}),[0,2.1,0],{to:t});
    const d=S.group([.5,2.75,.5],t);S.ball(.5,clay('#FBDD74'),[0,0,0],{to:d,s:[1.15,.8,.9]});S.ball(.36,clay('#FBDD74'),[.35,.5,0],{to:d});S.ball(1,clay('#F39A3E'),[.72,.46,0],{to:d,s:[.18,.08,.14]});for(const s of[-1,1])S.ball(.05,clay('#33231D',{rim:0}),[.55,.6,.2*s],{to:d,cast:false});g.upd.add((dt,tt)=>{d.rotation.z=Math.sin(tt*1.4)*.1;d.position.y=2.75+Math.sin(tt*1.4)*.06});
    g.every(()=>{if(o.visible&&Math.random()<.03)g.puff('bubble',t,{n:1,size:rnd(.2,.42),spread:1.6,v:[0,1,.2],life:3})})},
  left(g,o,a){const y=2.1;for(const x of[2.7,5])S.cyl(.07,.09,2.3,clay('#C98A62'),[x-.1,1.15,.6],{to:o});S.tube([[2.6,2.2,.6],[3.75,2.02,.6],[4.9,2.2,.6]],.025,clay('#FFFDF7'),{to:o});['#F7A6AE','#FBD35E'].forEach((c,i)=>S.box(.75,.95,.06,clay(c),[3.25+i*1,1.6,.6],{to:o,round:.05}));a.mood('happy')},
  before(g,o,a){a.mudG=S.group([0,0,0],a.bodyG);const m=clay('#A27C5C',{rough:.95,rim:0});[[-.35,1.2,.62,.17],[.3,.75,.62,.2],[.6,1.25,.35,.14]].forEach(([x,y,z,r])=>S.ball(1,m,[x,y,z],{to:a.mudG,s:[r,r*.8,.08],cast:false}))}},
 {id:'princess3d',say:['예쁜 옷!','Dress up!'],pal:'doll',build(g,o){body(o,4.4,2.8,'#F9D9E0');o.door=door(o,'#D98BB0',[-.9,0,1.55]);o.win=S.group([1.15,1.65,1.55],o);S.cookie('pwin',s=>{s.moveTo(-.85,-1);s.lineTo(.85,-1);s.lineTo(.85,.5);s.absarc(0,.5,.85,0,PI,false);s.lineTo(-.85,-1)},.14,clay('#FFFBF3'),[0,0,0],{to:o.win});S.cookie('pwin2',s=>{s.moveTo(-.68,-.85);s.lineTo(.68,-.85);s.lineTo(.68,.5);s.absarc(0,.5,.68,0,PI,false);s.lineTo(-.68,-.85)},.05,clay('#FFE9C9',{glow:'#FFD48A',glowI:.3}),[0,0,.1],{to:o.win,cast:false});
    const k=S.group([0,2.7,0],o);const pts=[[0,3],[.35,2.95],[.6,2.3],[1.25,1.3],[2.35,.45],[2.95,.1],[2.9,-.05],[0,-.05]].reverse();S.lathe('skirtroof',pts,clay('#F29DB8'),[0,0,0],{to:k,s:[1,1,.75]});for(let i=0;i<22;i++){const a=i/22*PI*2;S.ball(.24,clay(i%2?'#FFFDF7':'#FBD3DF'),[Math.cos(a)*2.85,.05,Math.sin(a)*2.12],{to:k})}
    const cr=S.group([0,3,0],k);S.cyl(.6,.52,.35,clay('#F6CB5C',{rough:.22,metal:.2,env:1.2}),[0,.1,0],{to:cr});for(let i=0;i<5;i++){const a=i/5*PI*2+.3;S.cone(.16,.5,clay('#F6CB5C',{rough:.22,metal:.2,env:1.2}),[Math.cos(a)*.48,.5,Math.sin(a)*.48],{to:cr});S.ball(.09,clay(['#EE7C77','#8CC8EC','#FFFDF7'][i%3],{rough:.2}),[Math.cos(a)*.48,.82,Math.sin(a)*.48],{to:cr})}
    for(const s of[-1,1]){S.cyl(.62,.66,3.6,clay('#FBE6EC'),[2.5*s,1.8,0],{to:o});S.cone(.85,1.5,clay('#C9A5DE'),[2.5*s,4.3,0],{to:o})}}},
 {id:'fire3d',say:['소방차 출동!','Fire truck, go!'],pal:'cat',build(g,o){const m=clay('#EE8A7E');S.box(5,2.4,3,m,[0,1.2,0],{to:o,round:.3});const v=S.cyl(2.5,2.5,3,m,[0,2.3,0],{to:o,r:[PI/2,0,0]});S.ring(2.42,.16,clay('#FFFBF3'),[0,2.3,1.5],{to:o});
    S.box(3.3,2.6,.1,clay('#6A5A5E',{rim:0}),[0,1.3,1.5],{to:o,round:.05,cast:false});const tq=C.fireTruck(),tk=tq.root||tq.o||tq.g||tq;tk.scale.setScalar(.72);tk.rotation.y=-PI/2+.0;tk.position.set(0,.05,-.35);o.add(tk);o.truck=tk;
    const d=o.shutter=S.group([0,2.6,1.62],o);for(let i=0;i<5;i++)S.box(3.3,.5,.14,clay(i%2?'#FFF8EC':'#F6EBDD'),[0,-.25-i*.52,0],{to:d,round:.06});
    const b=S.group([0,3.65,1.62],o);S.lathe('bellr',[[.42,0],[.36,.1],[.28,.42],[.12,.56],[0,.58]],clay('#F6CB5C',{rough:.2,metal:.25,env:1.2}),[0,-.2,.1],{to:b});S.ball(.09,clay('#C08350'),[0,-.24,.1],{to:b});g.upd.add((dt,t)=>{b.rotation.z=Math.sin(t*1.8)*.08});
    S.cyl(.5,.55,1.7,m,[-1.9,4.4,-.6],{to:o});S.cone(.8,.9,clay('#C95E57'),[-1.9,5.7,-.6],{to:o})},
  left(g,o){[-1.9,-1.45,1.9,2.35].forEach((x,i)=>{const f=C.flower(['#F7A6AE','#FBD35E','#C9B5F0','#FFFDF7'][i],1.6);f.position.set(x*1.25,0,2.3);o.add(f)})},
  extra(g,o,a){const h=S.group([0,.62,.05],a.head);S.ball(1,clay('#E5605A',{rough:.3}),[0,0,0],{to:h,s:[.95,.62,.9]});S.cyl(1.05,1.1,.12,clay('#E5605A',{rough:.3}),[0,-.05,.05],{to:h});S.cookie('badge',s=>SHAPE.star(s),.1,clay('#F6CB5C'),[0,.25,.86],{to:h,s:.24})}},
 {id:'count3d',say:['과일 세자!','Count fruit!'],pal:'bunny',build(g,o){body(o,4.4,2.8,'#E3EFC9');o.door=door(o,'#8DC77F',[0,0,1.55]);pane(o,-1.55,1.7,1.55,.85);pane(o,1.55,1.7,1.55,.85);
    const b=S.group([0,2.7,0],o);S.lathe('roofbk',[[0,0],[2,0],[2.5,.7],[2.85,1.5],[2.65,1.5],[2.3,.9],[0,.9]],clay('#D9A878',{rough:.85}),[0,.1,0],{to:b,s:[1,1,.72]});for(let i=0;i<3;i++)S.ring(2.2+i*.24,.1,clay('#C08E60'),[0,.4+i*.45,0],{to:b,r:[PI/2,0,0],s:[1,.72,1]});
    [['orange',-1.55,1.75,.3,1.7],['apple',1.5,1.75,.4,1.75],['banana',-.1,1.9,.95,1.5],['grapes',.1,2.6,-.1,1.7],['strawberry',-1,2.75,-.2,1.5],['apple',.95,2.7,-.3,1.5]].forEach(([k,x,y,z,s])=>{const f=C.THING[k]();f.position.set(x,y,z);f.scale.setScalar(s);b.add(f)})},
  left(g,o){const b=S.group([2.6,0,2.5],o);S.lathe('smbk',[[0,0],[.5,0],[.7,.6],[.62,.6],[.5,.3],[0,.3]],clay('#D9A878',{rough:.85}),[0,0,0],{to:b});[['apple',-.2,.7,.1],['orange',.25,.7,-.05],['strawberry',0,.85,.2]].forEach(([k,x,y,z])=>{const f=C.THING[k]();f.scale.setScalar(.62);f.position.set(x,y,z);b.add(f)})}},
 {id:'shapes3d',say:['블록 쌓자!','Build blocks!'],pal:'bear',build(g,o){S.box(4.2,3.1,3,clay('#F8CE5E'),[0,1.55,0],{to:o,round:.2});o.door=door(o,'#6FB7E3',[0,0,1.55]);const w=S.cookie('rw',s=>s.absarc(0,0,1,0,PI*2),.12,clay('#FFFBF3'),[0,4.25,1.42],{to:o,s:[.62,.62,1]});S.cookie('rw',s=>s.absarc(0,0,1,0,PI*2),.12,clay('#CFEAF5',{rough:.15,env:1.2}),[0,4.25,1.5],{to:o,s:[.46,.46,1],cast:false});
    S.cookie('troof',s=>{s.moveTo(-2.7,0);s.lineTo(2.7,0);s.lineTo(0,2.9);s.closePath()},2.6,clay('#EE7C77'),[0,3.15,-1.3],{to:o});C.face(o,2.62,1.56,1.7);
    S.box(1.1,1.1,1.1,clay('#6FB7E3'),[-2.85,.55,.9],{to:o,round:.14});S.cyl(.55,.55,.9,clay('#9ACB86'),[2.9,.45,.8],{to:o});S.cookie('minitri',s=>{s.moveTo(-.65,0);s.lineTo(.65,0);s.lineTo(0,1.05);s.closePath()},.9,clay('#EE7C77'),[2.9,.95,.35],{to:o})},
  left(g,o){const h=S.group([4,0,1.4],o);S.box(1.2,1,1,clay('#FBE3C0'),[0,.5,0],{to:h,round:.1});S.cookie('minitri',s=>{s.moveTo(-.65,0);s.lineTo(.65,0);s.lineTo(0,1.05);s.closePath()},.9,clay('#EE9A86'),[0,1,-.45],{to:h,s:[1.2,.8,1]});S.cookie('rw',s=>s.absarc(0,0,1,0,PI*2),.12,clay('#FFE9A8',{glow:'#FFC85A',glowI:.6}),[0,.55,.5],{to:h,s:[.24,.24,.6]})}},
 {id:'words3d',say:['선물이다!','A present!'],pal:'cat',build(g,o){S.box(4.4,3.3,3.2,clay('#8CC8EC'),[0,1.65,0],{to:o,round:.25});for(const x of[-1.45,1.45])S.box(.5,3.32,3.26,clay('#FBD35E'),[x,1.66,0],{to:o,round:.05});o.door=door(o,'#F59BAA',[0,0,1.62]);
    const l=o.lid=S.group([0,3.3,0],o);S.box(4.9,.9,3.7,clay('#8CC8EC'),[0,.35,0],{to:l,round:.25});for(const x of[-1.45,1.45])S.box(.54,.94,3.76,clay('#FBD35E'),[x,.35,0],{to:l,round:.05});const b=M.P3.bow('#F59BAA');b.scale.setScalar(4);b.position.set(0,1.45,0);l.add(b)},
  left(g,o,a){const k=(M.store.get('mallang_3d_met',[])||[]).slice(-1)[0]||'ball';o.lid.position.y=3.85;o.lid.rotation.z=.07;if(C.THING[k]){const t=C.THING[k]();const bb=new TH.Box3().setFromObject(t).getSize(new V3());t.scale.setScalar(1.3/Math.max(bb.x,bb.y,bb.z));t.position.set(2.8,.5,2.3);o.add(t)}}},
 {id:'band3d',say:['음악 하자!',"Let's play music!"],pal:'dog',build(g,o){body(o,4,2.7,'#FBE3C0');o.door=door(o,'#F0A35E',[0,0,1.55]);pane(o,-1.45,1.7,1.52,.75);pane(o,1.45,1.7,1.52,.75);
    const d=o.drum=S.group([0,2.75,0],o);S.cyl(2.5,2.4,1.9,clay('#EE7C77'),[0,1,0],{to:d});S.cyl(2.46,2.46,.16,clay('#FFF8EA'),[0,1.98,0],{to:d});for(const y of[.12,1.9])S.ring(2.48,.16,clay('#F6CB5C',{rough:.3}),[0,y,0],{to:d,r:[PI/2,0,0]});for(let i=0;i<14;i++){const a=i/14*PI*2;S.caps(.06,1.6,clay('#FFFDF7'),[Math.cos(a)*2.47,1,Math.sin(a)*2.47],{to:d,r:[0,-a,0]}).rotateX(i%2?.32:-.32)}
    for(const s of[-1,1]){S.cyl(.16,.18,3,clay('#D9A878'),[2.5*s,1.5,1.2],{to:o});S.ball(.72,clay(s<0?'#8CC8EC':'#9ACB86'),[2.5*s,3.1,1.2],{to:o,s:[1,1.2,1]});for(let i=0;i<5;i++)S.ball(.1,clay('#FFFDF7'),[2.5*s+Math.cos(i*1.3)*.5,3.1+Math.sin(i*1.3)*.5,1.75],{to:o,cast:false})}
    for(const s of[-1,1]){const k=S.group([.7*s,5.1,.3],o);S.caps(.09,1.6,clay('#D9A06B'),[0,0,0],{to:k,r:[.5,0,.6*s]})}},
  left(g,o){g.upd.add((dt,t)=>{const k=Math.max(0,Math.sin(t*2.2));o.drum.scale.y=1+k*.035;o.drum.scale.x=o.drum.scale.z=1-k*.012});g.every(()=>{if(o.visible&&Math.random()<.012)g.puff('note',o.drum,{n:1,size:.3,v:[.2,1,0],life:2.4,spread:1.4})})}}
];
/* 놀이공원 · 시장 · 냉장고 부엌: 동전으로 이어지는 세 집. 피자 가게와 무도회 성 바로 다음에 섭니다 */
/* 무지개 유니콘: 별 달린 성 바로 다음 */
if(M.S10)HOUSE.splice(2,0,{id:'uni3d',say:['유니콘이다!','A unicorn!'],pal:'koala',build(g,o){for(let i=0;i<7;i++)S.arc(3.1-i*.27,.15,PI,clay(C.RAIN[i][0],{rough:.4}),[0,1,-1.1],{to:o});for(const s of[-1,1]){const c=C.cloud(1.05);c.position.set(2.35*s,.8,-.7);o.add(c)}const u=M.S10.unicorn(g,{look:['gR','gR','gR',0,0,0],still:1});u.o.scale.setScalar(.95);u.o.position.set(0,0,.5);u.o.rotation.y=.5;o.add(u.o)}});
/* 사진 낱말카드: 큰 사진기를 지붕에 인 사진관 */
const photoShop=M.S12&&{id:'photo3d',say:['사진 낱말카드!','Photo word cards!'],pal:'bunny',build(g,o){const r=shop(o,'#E3F0FB','#6FB7E3','#8CC8EC');const b=M.S12.camera(1.75);b.position.set(0,1.2,.3);r.add(b);g.every(()=>{if(o.visible){b.rotation.z=Math.sin(g.t*1.6)*.05;if(Math.random()<.012)g.puff('star',b,{n:4,size:.24,spread:1.3})}});
  [['cat',-2.75,.12],['flower',2.75,-.12]].forEach(([k,x,a],i)=>{const q=S.group([x,1.5,1.5],o);S.box(1.35,1.6,.12,clay('#FFFDF7'),[0,0,0],{to:q,round:.06});S.box(1.1,1.1,.06,clay(i?'#CDE8B8':'#FBE0A6'),[0,.13,.06],{to:q,round:.04,cast:false});const t=i?C.flower('#F78DB8',1.1):C.THING.apple();if(i)t.position.set(0,-.4,.16);else{t.scale.setScalar(.72);t.position.set(0,-.2,.2)}q.add(t);q.rotation.z=a;S.cyl(.07,.07,1.1,clay('#D9A878'),[0,-1.1,-.05],{to:q})})}};
/* 반짝 보석 공방: 큰 보석을 지붕에 인 집 */
if(M.S11)HOUSE.splice(M.S10?3:2,0,{id:'gem3d',say:['반짝 보석 공방!','The jewel studio!'],pal:'cat',build(g,o){const r=shop(o,'#EBDCFA','#8E6CC9','#C3A2F5');const b=M.S11.gem(3,6,1.55);b.position.set(0,1.75,.4);r.add(b);g.every(()=>{if(o.visible){b.rotation.y=Math.sin(g.t*1.2)*.5;if(Math.random()<.03)g.puff('spark',b,{n:1,size:.26,spread:1.2})}});['#8FD0F5','#FBE08C','#9FE6CC','#F7A3C6','#C3A2F5','#8FD0F5'].forEach((c,i)=>{const s=i<3?-1:1,j=i%3;M.S11.crystal(o,[s*(2.45+j*.42),0,1.5-j*.3],[1.9,1.3,.8][j],.3,c,[0,i,-s*.14*j])});[0,1,4].forEach((k,i)=>{const q=M.S11.gem(k,[0,2,3][i],.3);q.position.set(-1.5+i*1.5,.15,1.35);r.add(q)})}});
if(M.S8)HOUSE.splice(M.S11?4:3,0,
 {id:'claw3d',say:['놀이공원 가자!','To the funfair!'],pal:'pig',build(g,o){M.S8.castle(o,[0,0,-.7],.5);const w=M.S8.wheel(g,[-1.7,0,-1.9],2.3,o);w.position.y=-.2;const m=S.group([1.5,0,1],o),c=clay('#F279A0',{rough:.25,env:1});S.box(1.5,.85,1.1,c,[0,.42,0],{to:m,round:.1});S.box(1.4,1.15,1,clay('#FFF3F8',{rough:.3}),[0,1.4,-.04],{to:m,round:.05});S.box(1.55,.42,1.15,c,[0,2.15,0],{to:m,round:.12});[['A',2],['가',0]].forEach(([l,i],j)=>{const p=M.S8.plush(j?1:4,l,i);p.scale.setScalar(.52);p.position.set(j?.32:-.32,.86,.42);m.add(p)});S.ball(.17,clay('#F0506A',{rough:.2,env:1.2}),[.4,.5,.55],{to:m,s:[1,1,.6]})}},
 {id:'ride3d',say:['놀이기구 타자!','Let us ride!'],pal:'koala',build(g,o){const c=M.S8.carousel(g,[0,0,0],.92,1);o.add(c);c.position.set(0,0,-.3);const b=M.S8.balloon(g,[0,0,0],'#8CC8EC',.75);o.add(b);b.position.set(-2.5,5.2,-2.4)}},
 {id:'market3d',say:['시장 가자!','To the market!'],pal:'bear',build(g,o){const s=M.S8.stall(g,0,M.S8.STALL[0]);s.scale.setScalar(.62);s.position.set(0,0,0);o.add(s);['banana','orange','pineapple','grapes','peach'].forEach((k,i)=>{const f=M.PT.food(k,.72);f.position.set(-1.5+i*.75,1.02+f.userData.h/2,.75);o.add(f)})}},
 {id:'cook3d',say:['냉장고 요리!','Fridge cooking!'],pal:'cat',build(g,o){const r=shop(o,'#E3F4EC','#EE7C77','#8FCBB8'),p=M.S8.DISH.soup.v();p.scale.setScalar(1.15);r.add(p);['carrot','mushroom','broccoli','corn','tomato'].forEach((k,i)=>{const f=M.PT.food(k,1.05);f.position.set(-1.05+i*.52,1.42+(i%2)*.18,(i%2)*.35-.1);r.add(f)});g.upd.add(()=>{if(o.visible&&Math.random()<.02)g.puff('steam',[o.position.x,6,0],{n:1,size:.4,grow:1,life:2})})}});
if(photoShop)HOUSE.splice(1,0,photoShop);
/* 파스타 가게: 지붕에 돌돌 만 스파게티 한 접시 */
if(M.S14)HOUSE.splice(2,0,{id:'pasta3d',say:['파스타 가게!','Pasta time!'],pal:'cat',build(g,o){const r=shop(o,'#FFF1DA','#8FBF6E','#EE8A72');const p=C.plate(2.1);r.add(p);const n=M.S14.nest(['#F9DC94','#FBE4A6'].map(c=>clay(c,{rough:.45})),1.35);n.position.y=.18;n.scale.y=1.25;r.add(n);S.ball(1,clay('#E2452F',{rough:.16,env:1.1}),[0,1.12,0],{to:r,s:[.72,.26,.72]});for(let i=0;i<7;i++){const a=i*.9;S.ball(1,clay('#E2452F',{rough:.16,env:1.1}),[Math.cos(a)*.75,.95-(i%2)*.2,Math.sin(a)*.75],{to:r,s:[.24,.2+.1*(i%3),.2],cast:false})}for(let i=0;i<3;i++)S.ball(.3,clay('#A5603F',{rough:.6}),[Math.cos(i*2.1)*.42,1.42,Math.sin(i*2.1)*.42],{to:r});for(const s of[-1,1])S.ball(1,clay('#5E9E4A',{rough:.4}),[s*.2,1.75,0],{to:r,s:[.3,.05,.16],r:[0,0,s*.4]});C.face(r,.62,1.5,1.7);M.PT.bake(r);g.every(()=>{if(o.visible&&Math.random()<.02)g.puff('steam',[o.position.x+rnd(-.6,.6),5.6,0],{n:1,size:.4})})}});
/* 찰칵 사파리: 지프와 기린이 기다리는 풀밭 */
if(M.S13)HOUSE.splice(1,0,{id:'safari3d',say:['사파리 사진 여행!','A photo safari!'],pal:'bear',build(g,o){const w=clay('#C99A6B'),q=S.group([0,0,0],o);for(const s of[-1,1]){S.cyl(.26,.32,4.6,w,[2.6*s,2.3,-.6],{to:q});for(const y of[1,2.2,3.4])S.ring(.3,.06,clay('#FBE9C8'),[2.6*s,y,-.6],{to:q,r:[PI/2,0,0]})}S.box(6.4,1.15,.4,clay('#E8B469'),[0,4.75,-.6],{to:q,round:.2});S.box(5.9,.75,.1,clay('#FFF6DE'),[0,4.75,-.37],{to:q,round:.12,cast:false});
  [['#F78DB8',-2.1],['#8CC1F0',-.7],['#FBC93F',.7],['#9FD98A',2.1]].forEach(([c,x])=>{S.ball(1,clay(c),[x,4.7,-.3],{to:q,s:[.24,.2,.08],cast:false});for(let i=0;i<4;i++)S.ball(.085,clay(c),[x+(i-1.5)*.17,4.95-Math.abs(i-1.5)*.05,-.3],{to:q,cast:false})});
  const a=M.S13.acacia(1.05);a.position.set(-1.6,0,-2.1);q.add(a);M.PT.bake(q);const gi=M.WILD.beast(g,'giraffe',{s:.86,at:[1.2,0,-1.5],quiet:true});o.add(gi.root);gi.mood('happy');const el=M.WILD.beast(g,'elephant',{s:.6,at:[-1.7,0,-.3],quiet:true});o.add(el.root);const j=M.S13.jeep(g);j.scale.setScalar(.66);j.position.set(.35,0,1.05);j.rotation.y=-.2;o.add(j)}});
/* 우리 집 꾸미기: 창마다 색이 다른 큰 집 */
if(M.S17)HOUSE.push({id:'house3d',say:['우리 집을 꾸미자!','Let us decorate our house!'],pal:'bunny',build(g,o){body(o,5,4.6,'#FFF1F4');o.door=door(o,'#F2789A',[0,0,1.55]);['#F59BC0','#B79BEB','#7D8FE0','#F79A4B','#5EB3EE'].forEach((c,i)=>{const x=i<3?(i-1)*1.55:(i===3?-1.65:1.65),y=i<3?3.65:1.7;S.box(1.12,1.12,.14,clay('#FFFDF7'),[x,y,1.55],{to:o,round:.1});S.box(.9,.9,.12,clay(c),[x,y,1.62],{to:o,round:.08});S.cookie('hrt',s=>SHAPE.heart(s),.1,clay('#FFFDF7'),[x,y,1.72],{to:o,s:.24})});S.cookie('gable2',s=>{s.moveTo(-3,0);s.lineTo(3,0);s.lineTo(0,2.3);s.closePath()},3.2,clay('#A78BE8'),[0,4.6,0],{to:o});S.cyl(.62,.62,.2,clay('#FFFDF7'),[0,5.4,1.7],{to:o,r:[PI/2,0,0]});S.cookie('hrt',s=>SHAPE.heart(s),.1,clay('#F2789A'),[0,5.4,1.86],{to:o,s:.38});S.box(.7,1.3,.7,clay('#F9B9C8'),[1.6,6.2,-.3],{to:o,round:.08})}});
/* 눈사람 집: 이야기 섬. 겨울(12~2월)에는 맨 앞(ISLE) */
if(M.S15)HOUSE.push({id:'snow3d',say:['눈사람 만들자!','Build a snowman!'],pal:'bunny',build(g,o){body(o,4.4,2.8,'#E3F1FA');o.door=door(o,'#6FB7E3',[0,0,1.55]);pane(o,-1.55,1.65,1.52,.8);pane(o,1.55,1.65,1.52,.8);
  const w=clay('#FFFFFF',{rough:.9});S.ball(1,w,[0,2.85,0],{to:o,s:[2.5,.5,1.7]});for(const s of[-1,1])S.ball(1,w,[2.6*s,.3,1.6],{to:o,s:[.8,.45,.6]});
  const sm=M.S15.snowman(g,{still:true,look:{h:0,hc:0,n:0,sc:'#EE5F5B',a:1,bt:2}});sm.o.scale.setScalar(.62);sm.o.position.set(0,3.05,0);o.add(sm.o)}});
/* 설날 집: 기와지붕 한옥과 지붕 위 복주머니. 이야기 섬에 늘 있고, 설날 무렵에는 맨 앞에 섭니다 */
const SEOL_H=M.S16&&{id:'seol3d',say:['설날이다!','Happy New Year!'],pal:'bunny',build(g,o){body(o,4.6,2.6,'#F6EBDD');const wd=clay('#8B5E3C');for(const x of[-2.1,2.1])S.box(.24,2.6,.24,wd,[x,1.3,1.5],{to:o,round:.05});S.box(4.6,.22,.24,wd,[0,2.5,1.52],{to:o,round:.05});
  o.door=door(o,'#C98A62',[0,0,1.55]);pane(o,-1.55,1.5,1.52,.78,'#FFF6E6');pane(o,1.55,1.5,1.52,.78,'#FFF6E6');
  S.cookie('hanok',q=>{q.moveTo(-3.4,.35);q.quadraticCurveTo(-2.2,0,0,0);q.quadraticCurveTo(2.2,0,3.4,.35);q.lineTo(3.1,.62);q.quadraticCurveTo(1.6,1.6,0,1.7);q.quadraticCurveTo(-1.6,1.6,-3.1,.62);q.closePath()},3.4,clay('#5A6578',{rough:.6}),[0,2.6,-1.7],{to:o});
  const p=M.S16.pouch('#E5605A');p.scale.setScalar(1.5);p.position.set(0,4.15,0);o.add(p);
  const k=M.S16.kite();k.scale.setScalar(.6);k.position.set(-2.9,4.7,.4);o.add(k);g.upd.add((dt,t)=>{k.rotation.z=.2+Math.sin(t*1.5)*.08})}};
if(SEOL_H)HOUSE.push(SEOL_H);
/* the little train at the end: each wagon goes to the older plays */
const WAGON=[{go:'zone-cook',c:'#F7B08A',say:['맛있는 놀이!','Yummy plays!'],it:g=>{const o=new TH.Group();S.cone(.42,1,clay('#E3B06F'),[0,.5,0],{to:o,r:[PI,0,0]});S.ball(.5,clay('#F9B9C6'),[0,1.15,0],{to:o});S.ball(.4,clay('#FFF6E0'),[0,1.7,0],{to:o});S.ball(.13,clay('#E5605A',{rough:.2}),[0,2.12,0],{to:o});return o}},
 {go:'zone-salon',c:'#EBA3BC',say:['예쁘게 꾸미자!','Make it pretty!'],it:g=>{const o=new TH.Group(),m=clay('#C9A5DE');S.box(1.7,.4,.24,m,[0,1.5,0],{to:o,round:.12});for(let i=0;i<7;i++)S.caps(.07,.7,m,[-.7+i*.233,1.05,0],{to:o});o.rotation.z=.12;return o}},
 {go:'zone-school',c:'#8CC8EC',say:['배우며 놀자!','Learn and play!'],it:g=>{const o=new TH.Group();for(const s of[-1,1]){S.box(1,1.2,.12,clay('#FFFDF7'),[.5*s,1,0],{to:o,round:.05,r:[-.35,-.3*s,0]});S.box(1.08,1.28,.1,clay('#E8766D'),[.52*s,.98,-.1],{to:o,round:.05,r:[-.35,-.3*s,0]})}S.cookie('badge',s=>SHAPE.star(s),.1,clay('#F6CB5C'),[.5,1.05,.12],{to:o,s:.26,r:[-.35,-.3,0]});S.cookie('hrt',s=>SHAPE.heart(s),.1,clay('#F59BAA'),[-.5,1.05,.12],{to:o,s:.26,r:[-.35,.3,0]});return o}},
 {go:'zone-music',c:'#B9D99B',say:['노래하자!',"Let's sing!"],it:g=>{const o=new TH.Group();['#EE7C77','#F6A04A','#FBD35E','#8DC77F','#6FB7E3'].forEach((c,i)=>S.box(.3,1.5-i*.18,.16,clay(c),[-.76+i*.38,1.05,0],{to:o,round:.06}));for(const y of[.7,1.4])S.box(2.1,.1,.1,clay('#C98A62'),[0,y,-.1],{to:o});return o}},
 {go:'zone-myroom',c:'#CDB6E6',say:['토토네 방!',"Toto's room!"],it:g=>{const o=C.THING.bed();o.scale.setScalar(1.05);o.position.y=.35;const w=new TH.Group();w.add(o);return w}}].filter(w=>document.getElementById(w.go));

/* ============================== the four little towns the train goes to ============================== */
const roof=(o,c,y=3)=>S.cookie('gable',s=>{s.moveTo(-2.7,0);s.lineTo(2.7,0);s.lineTo(0,1.9);s.closePath()},3,clay(c),[0,y,0],{to:o});
/* most shops: a body, a door, two windows, a striped awning and one big thing on the roof */
function shop(o,wall,dr,aw,h=3){body(o,4.6,h,wall);o.door=door(o,dr,[0,0,1.55]);pane(o,-1.6,1.65,1.55,.82);pane(o,1.6,1.65,1.55,.82);if(aw)for(let i=0;i<7;i++)S.caps(.34,.5,clay(i%2?'#FFFDF7':aw),[-2.04+i*.68,h-.12,1.72],{to:o,r:[.9,0,0],s:[1,1,.5]});S.box(4.9,.3,3.3,clay('#FFFBF3'),[0,h+.05,0],{to:o,round:.12});return S.group([0,h+.2,0],o)}
const HOUSE2={
 cook:[
 {id:'ice3d',say:['아이스크림 가게!','Ice cream!'],pal:'cat',build(g,o){const r=shop(o,'#FBE6F0','#F59BB8','#F7B3C2');const k=M.S5.cone();k.scale.setScalar(2);k.position.set(0,2.5,0);r.add(k);['#FFF1CC','#F7B3C2','#A9DDC0'].forEach((c,i)=>{const s=M.S5.scoop(c);s.scale.setScalar(2-.35*i);s.position.set(0,2.6+i*1.15,0);r.add(s);if(i===1)C.face(s,.3,.62,1.1)});S.ball(.3,clay('#E5605A',{rough:.15}),[0,6.3,0],{to:r})}},
 {id:'cake3d',say:['케이크 공방!','The cake studio!'],pal:'bear',build(g,o){const r=shop(o,'#FFF1D6','#D98C78','#F3B36B');[[2.2,1.1,'#F9B9C8'],[1.6,1,'#FFFBF2'],[1,.9,'#F9B9C8']].forEach(([q,h,c],i)=>{const y=i*1.02;S.cyl(q,q,h,clay(c),[0,y+h/2,0],{to:r,s:[1,1,.8]});for(let j=0;j<14;j++){const a=j/14*PI*2;S.ball(.2,clay('#FFFDF7'),[Math.cos(a)*q,y+h,Math.sin(a)*q*.8],{to:r})}});C.face(r,.6,1.78,2);for(const x of[-.4,.4]){S.cyl(.09,.09,.8,clay(x<0?'#6FB7E3':'#8DC77F'),[x,3.4,0],{to:r});S.ball(1,clay('#FFC24D',{glow:'#FF9A2E',glowI:.8}),[x,3.98,0],{to:r,s:[.11,.2,.11]})}}},
 {id:'burger3d',say:['햄버거 가게!','Burgers!'],pal:'dog',build(g,o){const r=shop(o,'#E8F2DC','#E5605A','#8DC77F');r.scale.setScalar(2);const put=(x,y)=>{x.position.y=y;r.add(x)};put(M.S6.bun(false),0);put(M.S6.LAY.lettuce[3](),.45);S.cyl(1.2,1.2,.36,clay('#8A5A42'),[0,.68,0],{to:r});put(M.S6.LAY.cheese[3](),.93);put(M.S6.LAY.tomato[3](),1.08);put(M.S6.bun(true),1.2)}},
 {id:'bread3d',say:['토토네 빵집!',"Toto's bakery!"],pal:'pig',build(g,o){const r=shop(o,'#FFE9C9','#C98A62','#F6A04A');const L=S.group([0,.2,0],r);S.cookie('loafb',s=>{s.moveTo(-1.9,0);s.lineTo(1.9,0);s.lineTo(1.84,1.7);s.bezierCurveTo(2.7,2,2.2,3.2,1,3.1);s.quadraticCurveTo(0,3.5,-1,3.1);s.bezierCurveTo(-2.2,3.2,-2.7,2,-1.84,1.7);s.closePath()},1.5,clay('#E6A45C',{rough:.5}),[0,0,0],{to:L});S.cookie('loafc',s=>{s.moveTo(-1.65,.18);s.lineTo(1.65,.18);s.lineTo(1.6,1.8);s.bezierCurveTo(2.3,2.05,1.9,2.95,.95,2.87);s.quadraticCurveTo(0,3.2,-.95,2.87);s.bezierCurveTo(-1.9,2.95,-2.3,2.05,-1.6,1.8);s.closePath()},.1,clay('#FFF1D2',{rough:.8}),[0,0,.78],{to:L});C.face(L,1.45,.92,3.2)}},
 {id:'dumpling3d',say:['만두 가게!','Dumplings!'],pal:'cat',build(g,o){const r=shop(o,'#FFEFD8','#C9665A','#F0837A');const s=M.DUMP.steamer();s.position.set(0,.05,0);r.add(s);const t=M.DUMP.steamer();t.position.set(0,.78,0);r.add(t);[[-.95,.5],[.95,.5],[0,-.7]].forEach(([x,z],i)=>{const d=M.DUMP.ready('animal',['carrot'],{n:1,c:['#FFF9EE','#FBD0D3','#FBE08C'][i]});d.face(['rabbit','pig','chick'][i]);d.scale.setScalar(1.25);d.position.set(x,.95,z);r.add(d)});g.upd.add((dt,q)=>{if(o.visible&&Math.random()<.02)g.puff('steam',t,{n:1,size:.5,v:[0,1.2,0]})})}},
 {id:'cook3d',same:1}],
 salon:[
 {id:'dress3d',say:['드레스 공방!','Dress workshop!'],pal:'doll',build(g,o){const r=shop(o,'#E3F2EF','#8CC8EC','#A5E3CB');const d=M.P3.display('dress',M.P3.DRESS[17]);d.scale.setScalar(1.75);d.position.set(0,2.15,.1);r.add(d);[['#F58CB4',-1.9],['#57A8E8',1.9]].forEach(([c,x])=>{S.cyl(.5,.42,.7,clay('#FFFDF7'),[x,.35,.5],{to:r});S.cyl(.42,.42,.08,C.fab('g'+c),[x,.71,.5],{to:r});const q=S.group([x,0,0],r);C.face(q,.35,.98,1)})}},
 {id:'hair3d',say:['동물 미용실!','Pet hair salon!'],pal:'dog',build(g,o){const r=shop(o,'#DDF0E4','#B79AE6','#CDB6EE');const h=S.group([0,1.6,0],r);S.ball(1.5,clay('#FFF3E4'),[0,-.2,0],{to:h});C.face(h,-.35,1.36,2.6);for(let i=0;i<15;i++){const a=i*2.4,y=.4+(i/15)*1.3,q=Math.sqrt(Math.max(.1,3-y*y));S.ball(.68,clay('#F7B3CB',{rough:1}),[Math.cos(a)*q*.95,y,Math.min(.75,Math.sin(a)*q*.9)],{to:h})}const b=M.P3.bow('g#F7C948');b.scale.setScalar(2.4);b.position.set(1,1.5,1.1);h.add(b)}},
 {id:'nail3d',say:['네일숍!','Nail shop!'],pal:'bunny',build(g,o){const r=shop(o,'#F3E6F8','#F07FA0','#F59BB8');['#6FB7E3','RAIN','#F7C948'].forEach((c,i)=>{const b=M.S5.bottle(i===2?'g#F7C948':c,i===1?2.3:1.7)();b.position.set((i-1)*1.75,0,i===1?.1:.3);r.add(b)})}},
 {id:'face3d',say:['예쁘게 꾸미자!','Beauty time!'],pal:'doll',build(g,o){const r=shop(o,'#FCE4EA','#D98BB0','#F9C6D0');S.cookie('mirh',s=>SHAPE.heart(s,2.5),.2,C.fab('g#F7C948'),[0,2.3,0],{to:r,s:.92});S.cookie('mirh2',s=>SHAPE.heart(s,2.2),.1,clay('#D5EDF5',{rough:.05,env:1.7}),[0,2.3,.18],{to:r,s:.92,cast:false});C.face(r,2.5,.32,3)}},
 {id:'princess3d',say:['예쁜 옷!','Dress up!'],pal:'mermaid',same:1}],
 school:[
 {id:'draw3d',say:['반짝이 그림!','Sparkle drawing!'],pal:'cat',build(g,o){const r=shop(o,'#FDEEF6','#F27FB2','#F9C6D8');['#EE5F62','#F9C93E','#74C169','#5B8FE0','#9A76DC'].forEach((c,i)=>{const p=S.group([-1.7+i*.85,0,0],r),h=2.1+[0,.5,.9,.5,0][i],m=i===2?C.fab('g#F58CB4'):clay(c,{rough:.25,env:1});S.cyl(.38,.38,h,m,[0,h/2,0],{to:p});S.cone(.38,.7,clay('#F6DDB8'),[0,h+.35,0],{to:p});S.cone(.16,.3,m,[0,h+.57,0],{to:p});p.rotation.z=(2-i)*.09;if(i===2)C.face(p,1.5,.38,1.3)})}},
 {id:'trace3d',say:['글자 길 놀이!','Letter road!'],pal:'bunny',build(g,o){const r=shop(o,'#E9F6DD','#74C169','#A9D6B2');const m=C.fab('gR');[['가',-1.2,[[[-.55,.6],[.3,.6],[.2,-.8]],[[.75,.95],[.75,-1]],[[.75,0],[1.15,0]]]],['A',1.25,[[[0,.95],[-.75,-1]],[[0,.95],[.75,-1]],[[-.42,-.25],[.42,-.25]]]]].forEach(([k,x,ss],i)=>{const q=S.group([x,1.35,.1],r);q.rotation.z=i?-.1:.08;ss.forEach(p=>p.slice(1).forEach((e,j)=>S.tube([p[j],e].map(([a,b])=>[a,b,0]),.25,i?clay('#5B8FE0',{rough:.25}):clay('#EE5F62',{rough:.25}),{to:q})));ss.flat().forEach(([a,b])=>S.ball(.25,i?clay('#5B8FE0',{rough:.25}):clay('#EE5F62',{rough:.25}),[a,b,0],{to:q}))});void m;const b=M.MORE.ladybug();b.scale.setScalar(1.3);b.position.set(0,3.1,.4);r.add(b)}},
 {id:'pair3d',say:['짝꿍 카드!','Matching cards!'],pal:'bear',build(g,o){const r=shop(o,'#E6F1FC','#8CC1F0','#FBD35E');[['strawberry',-.62,.12],['strawberry',.62,-.12]].forEach(([k,x,a])=>{const c=S.group([x,1.12,.1],r);c.rotation.z=a;S.box(1.15,1.45,.14,clay('#FFFDF7'),[0,0,0],{to:c,round:.14});const f=M.PT.food(k,.95);f.position.set(0,-.1,.35);c.add(f)})}},
 {id:'maze3d',say:['숲속 길!','Forest walk!'],pal:'bunny',build(g,o){const b=clay('#B98A62');S.cyl(2,2.4,4.2,b,[0,2.1,0],{to:o});for(const s of[-1,1])S.ball(1,b,[2*s,.25,.7],{to:o,s:[.9,.4,.7]});o.door=door(o,'#E8766D',[0,0,2.2]);pane(o,-1.2,2.9,1.9,.6);C.face(o,3.3,2.12,2.4);[[0,5.4,0,2],[-1.7,4.7,.2,1.5],[1.7,4.7,.2,1.5],[0,6.7,-.2,1.3]].forEach(([x,y,z,q],i)=>S.ball(q,clay(i%2?'#A5D39A':'#8FC485'),[x,y,z],{to:o}))}},
 {id:'farm3d',say:['동물 농장!','The farm!'],pal:'pig',build(g,o){S.box(4.8,3.2,3,clay('#E58078'),[0,1.6,0],{to:o,round:.15});o.door=door(o,'#FFF8EC',[0,0,1.55]);S.cookie('barn',s=>{s.moveTo(-2.5,0);s.lineTo(2.5,0);s.lineTo(1.7,1.5);s.lineTo(0,2.3);s.lineTo(-1.7,1.5);s.closePath()},3,clay('#C96159'),[0,3.15,0],{to:o,s:[1.1,1.1,1]});C.face(o,4.3,1.62,2.4);const c=C.THING.cow();c.position.set(3.2,0,.9);c.scale.setScalar(.75);o.add(c);S.cyl(.8,.8,1.2,clay('#F2CE74',{rough:1}),[-3,.8,.8],{to:o,r:[0,0,PI/2]})}},
 {id:'paint3d',say:['색칠하자!',"Let's paint!"],pal:'bear',build(g,o){const r=shop(o,'#FFF6E4','#6FB7E3',null);S.cookie('palet',s=>{s.absellipse(0,0,2.6,1.75,0,PI*2)},.3,clay('#E3B889'),[0,1.8,0],{to:r});C.RAIN.forEach((c,i)=>{const a=PI*(1.08-i*.193);S.ball(1,clay(c[0],{rough:.2,env:1}),[Math.cos(a)*1.95,1.9+Math.sin(a)*1.12,.25],{to:r,s:[.38,.36,.16]})});C.face(r,1.35,.24,2.2);S.caps(.12,2.6,clay('#D9A06B'),[2.2,2.6,.4],{to:r,r:[0,0,-.7]});S.ball(1,C.fab('gR'),[1.1,1.65,.45],{to:r,s:[.26,.4,.22],r:[0,0,-.7]})}}],
 music:[
 {id:'dance3d',say:['춤추자!',"Let's dance!"],pal:'cat',build(g,o){S.box(5,4,3,clay('#D9B6E3'),[0,2,0],{to:o,round:.3});o.door=door(o,'#F6A04A',[0,0,1.55]);for(const s of[-1,1])for(let i=0;i<3;i++)S.caps(.3,3,clay(i%2?'#EE8CA4':'#F6A5B8'),[s*(1.25+i*.5),1.9,1.62],{to:o});for(let i=0;i<8;i++)S.ball(1,clay(i%2?'#EE8CA4':'#F6A5B8'),[-2.4+i*.69,3.8,1.6],{to:o,s:[.46,.5,.25]});S.cookie('star',s=>SHAPE.star(s),.25,C.fab('g#F7C948'),[0,5.3,.2],{to:o,s:1.5});C.face(o,5.25,.52,2.4)}},
 {id:'xylo3d',say:['실로폰을 치자!','Xylophone time!'],pal:'dog',build(g,o){const r=shop(o,'#EFE6FB','#9A76DC','#CDB6EE');const q=S.group([0,1.5,0],r);q.rotation.x=.5;for(const s of[-1,1])S.box(5,.2,.2,clay('#C98A62'),[0,s*.75,-.2],{to:q,round:.06});['#EE5F62','#F68E45','#F9C93E','#74C169','#45B3C9','#5B8FE0','#9A76DC','#F27FB2'].forEach((c,i)=>{const b=S.box(.52,2.9-i*.2,.24,clay(c,{rough:.22,env:1.1}),[-2.1+i*.6,0,0],{to:q,round:.1});g.every(()=>{if(o.visible)b.position.z=Math.max(0,Math.sin(g.t*3-i*.7))*.18})})}},
 {id:'band3d',same:1},
  {id:'find3d',say:['숨은 그림을 찾자!','Find the hidden pictures!'],pal:'dog',build(g,o){const r=shop(o,'#E9F6E4','#6DB36B','#A9D98C');for(const[x,z,k]of[[-1.7,-.3,1],[1.7,-.3,1],[0,-.7,1.25]]){const b=S.group([x,.1,z],r);S.ball(.95*k,clay('#7ABF72',{rough:.9}),[0,.55*k,0],{to:b});S.ball(.6*k,clay('#A0D88A',{rough:.9}),[-.5*k,.35*k,.5],{to:b});S.ball(.55*k,clay('#8CCB7C',{rough:.9}),[.5*k,.35*k,.5],{to:b})}const m=M.FIND.glass();m.scale.setScalar(2.3);m.position.set(.1,1.9,1);r.add(m);const c=M.FIND.thing(g,'cat',1.15);c.position.set(.1,2.36,.8);r.add(c)}},
  {id:'mess3d',say:['어질러진 집에서 찾자!','Search the messy house!'],pal:'bear',build(g,o){const r=shop(o,'#FBEBDD','#EE8C6B','#F9C9A4');S.box(3.7,1.25,1.7,clay('#F0C48E'),[0,.62,0],{to:r,round:.12});S.box(3.9,.24,1.9,clay('#E2AE72'),[0,1.2,0],{to:r,round:.08});[['suit','#6FB7E3',-1.2,2.05,-.1,.2],['hat','#F9C93E',.05,1.85,.35,-.1],['umbr','#EE5F62',1.15,2.15,-.1,-.3],['glove','#A070D6',-.5,1.75,.6,.3],['bow','#F58CB4',.75,1.6,.75,0]].forEach(([k,c,x,y,z,a])=>{const t=M.PT.norm(M.FIND.MB[k](c),1.45);t.position.set(x,y,z);t.rotation.z=a;r.add(t)});M.FIND&&S.cookie('star',s=>SHAPE.star(s),.25,clay('#FFFDF7'),[0,.6,.9],{to:r,s:[.36,.36,.3]})}},
  {id:'diff3d',say:['틀린 그림을 찾자!','Spot the difference!'],pal:'cat',build(g,o){const r=shop(o,'#FCE4EA','#E98AA8','#F9B9CC');[-1,1].forEach(s=>{const q=S.group([s*1.2,1.35,.1],r);q.rotation.z=-.07*s;S.box(2.15,2.35,.2,clay('#FFFDF7'),[0,0,0],{to:q,round:.12});S.box(1.8,2,.1,clay(s<0?'#CDE9F7':'#CDE9F7'),[0,0,.1],{to:q,round:.06});const t=M.FIND.thing(g,'balloon',1.5,s<0?'#EE5F62':'#57A8E8');t.position.set(0,.05,.45);q.add(t)});}},
  {id:'laby3d',say:['미로를 찾아가자!','Maze adventure!'],pal:'bunny',build(g,o){const r=shop(o,'#E4F2D3','#7FC27A','#A9D98F');const q=S.group([0,1.7,.15],r);q.rotation.x=.12;S.box(3.5,2.9,.3,clay('#F3E3B8',{rough:.9}),[0,0,0],{to:q,round:.12});const h=clay('#7FC27A',{rough:.95}),f=(x,y,l,v)=>{S.box(v?.24:l+.24,v?l+.24:.24,.42,h,[x,y,.24],{to:q,round:.12})};f(0,1.35,3.3);f(0,-1.35,3.3);f(-1.65,0,2.7,1);f(1.65,0,2.7,1);f(-.85,.45,1.8,1);f(0,-.45,1.8,1);f(.85,.45,1.8,1);['#F78DB8','#FFFFFF','#FBD35E'].forEach((c,i)=>{for(let j=0;j<4;j++)S.ball(.09,clay(c),[-1.5+i*.4+j*.8,1.38,.5],{to:q,cast:false})});const a=C.animal(g,'bunny',{s:.26,quiet:true});a.root.position.set(-1.25,-1.15,.3);q.add(a.root);const c=M.S7.food('carrot');c.scale.setScalar(.62);c.position.set(1.25,-.7,.45);q.add(c)}}],
 myroom:[
 {id:'xmas3d',say:['크리스마스!','Christmas!'],pal:'bear',build(g,o){body(o,4.4,2.6,'#C98A62');for(let i=0;i<4;i++)S.caps(.32,3.9,clay(i%2?'#D9A078':'#CF9468'),[0,.4+i*.62,1.32],{to:o,r:[0,0,PI/2]});o.door=door(o,'#E5605A',[0,0,1.75]);const t=S.group([0,2.6,0],o);[[2.6,1.9,.95,'#6DB187'],[2,1.7,2.1,'#7DBE94'],[1.3,1.5,3.1,'#8ECAA2']].forEach(([r,h,y,c],k)=>{S.cone(r,h,clay(c,{rough:.9}),[0,y,0],{to:t,s:[1,1,.8]});for(let i=0;i<9;i++){const a=i/9*PI*2+k*.3;S.ball(.2,C.fab('g'+C.RAIN[(i+k)%7][0]),[Math.cos(a)*r*.93,y-h/2+.1,Math.sin(a)*r*.76],{to:t})}});S.cookie('star',s=>SHAPE.star(s),.25,C.fab('g#F7C948'),[0,4.3,0],{to:t,s:.6});C.face(t,1,1.55,2)},extra(g,o,a){M.S7.santa(a)}},
 {id:'tidy3d',say:['깨끗이 정리!','Clean up!'],pal:'bunny',build(g,o){const r=shop(o,'#E3EEF7','#F0A35E','#8CC8EC');S.box(3.6,1.7,2.2,clay('#F0A35E'),[0,.85,0],{to:r,round:.2});C.face(r,.85,1.14,3);const l=S.group([0,1.7,-1],r);S.box(3.8,.25,2.3,clay('#E58F4C'),[0,0,1.1],{to:l,round:.1});l.rotation.x=-1.1;[['ball',-.9],['car',.1],['star',1.05]].forEach(([k,x])=>{const t=M.S6.thing(k,1.3);t.position.set(x,2.1,.1);r.add(t)})}},
 {id:'day3d',say:['잘 자, 잘 잤어?','Good night, good morning!'],pal:'cat',build(g,o){body(o,4.6,3,'#C9D7F2');o.door=door(o,'#7C80C4',[0,0,1.55]);pane(o,-1.6,1.7,1.55,.82,'#FFE9A8');pane(o,1.6,1.7,1.55,.82,'#FFE9A8');roof(o,'#6F7FC4');const m=C.THING.moon();m.scale.setScalar(1.25);m.position.set(-1.1,5.2,.4);o.add(m);const s=C.THING.sun();s.scale.setScalar(1.15);s.position.set(1.6,5,.2);o.add(s);for(const x of[-.9,.1,1])S.cookie('star',v=>SHAPE.star(v),.25,C.fab('g#F7C948'),[x,3.55,1.6],{to:o,s:.2})}},
 {id:'pet3d',say:['동물 꾸미기 가게!','Pet beauty shop!'],pal:'cat',build(g,o){const r=shop(o,'#FDEAF1','#B48AE8','#F9C6D8'),a=S.group([0,1.35,.5],r);S.ball(1,clay('#FBDDD9'),[0,0,0],{to:a,s:[1.05,.98,.9]});C.face(a,-.08,.88,1.5);const w=clay('#FFFFFF',{rough:1,rim:.6});for(const [x,y,q] of[[0,.98,.52],[-.44,.86,.38],[.44,.86,.38],[-1.08,.2,.38],[1.08,.2,.38],[-1.18,-.28,.44],[1.18,-.28,.44],[-1.16,-.76,.36],[1.16,-.76,.36]])S.ball(q,w,[x,y,-.05],{to:a});const b=M.PET.polka('#F58CB4');b.position.set(.05,1.5,.4);b.scale.setScalar(1.2);a.add(b)}},
 {id:'doctor3d',say:['동물 병원!','Animal doctor!'],pal:'dog',build(g,o){const r=shop(o,'#EAF5F2','#8FD0C4',null);S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F48FA6'),[0,1.7,0],{to:r,s:[1.75,1.75,3]});S.box(.55,1.7,.2,clay('#FFFDF7'),[0,1.9,.62],{to:r,round:.08});S.box(1.7,.55,.2,clay('#FFFDF7'),[0,1.9,.62],{to:r,round:.08})}}]
};
/* 섬마다 집 4~12채. 마흔여덟 놀이가 모두 어느 한 섬에 있음(world3d 검사가 확인) */
const ALLH=[...HOUSE,...Object.values(HOUSE2).flat()].filter(h=>h.build),ISLE={
 cook:['pizza3d','pasta3d','dumpling3d','burger3d','ice3d','cake3d','market3d','cook3d','bread3d'],
 salon:['princess3d','dress3d','gem3d','pet3d','hair3d','nail3d','face3d'],
 story:[...(SEASON.seol()?['seol3d']:[]),...(SEASON.winter()?['snow3d']:[]),'mermaid3d','ball3d','uni3d','xmas3d',...(SEASON.winter()?[]:['snow3d']),...(SEASON.seol()?[]:['seol3d'])],
 park:['ride3d','claw3d','safari3d','farm3d','fire3d'],
 school:['photo3d','find3d','mess3d','laby3d','diff3d','count3d','shapes3d','words3d','trace3d','draw3d','pair3d','paint3d','maze3d'],
 myroom:['house3d','bath3d','day3d','doctor3d','tidy3d','xylo3d','band3d','dance3d']};
for(const k in ISLE)ISLE[k]=ISLE[k].map(id=>ALLH.find(h=>h.id===id)).filter(h=>h&&T.games[h.id]);
const book=()=>{const o=new TH.Group();for(const s of[-1,1]){S.box(1,1.2,.12,clay('#FFFDF7'),[.5*s,1,0],{to:o,round:.05,r:[-.35,-.3*s,0]});S.box(1.08,1.28,.1,clay('#6FB7E3'),[.52*s,.98,-.1],{to:o,round:.05,r:[-.35,-.3*s,0]})}S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F59BAA'),[.5,1.05,.1],{to:o,s:[.22,.22,.3],r:[-.35,-.3,0]});return o};
const homey=()=>{const o=new TH.Group();S.box(1.5,1,1.1,clay('#FBE3C0'),[0,.75,0],{to:o,round:.1});S.cookie('minitri',s=>{s.moveTo(-.65,0);s.lineTo(.65,0);s.lineTo(0,1.05);s.closePath()},.9,clay('#EE8C82'),[0,1.25,-.05],{to:o,s:[1.55,1,1.4]});C.face(o,.78,.56,1.4);return o};

/* ============================== the street ============================== */
/* town = null: 섬 고르기(isle.js). 아니면 그 섬의 거리: 집 4~7채와, 끝에 선 기차(섬 고르기로 돌아가는 칸 · 예전 그림책 놀이 칸) */
let town=null;
/* 예전 그림책(2D) 놀이는 모두 3D가 있어서 거리에 칸을 두지 않음. 부모 설정의 '예전 그림책 놀이'에서만 엶 */
const houses=()=>ISLE[town],wagons=()=>[{go:'home',c:'#F7B08A',say:['다른 섬으로 가자!','Off to the islands!'],it:homey,back:1}];
function build(g){
  const HOUSE=houses(),WAGON=wagons();g.houses=[];g.spots=[];const END=(HOUSE.length-1)*GAP+6.2+WAGON.length*3.3+3.2;
  const pic=M.BG&&M.BG.out(g,{cook:'castle',salon:'castle',story:'wood',park:'park',school:'field',myroom:'castle'}[town]||'castle',{z:-21,k:1.12,follow:.9,gx:END/2});if(!pic){const q=C.ground(g,'#B4DB97');q.position.x=END/2;q.scale.x=Math.max(1,(END+90)/120)}const road=S.box(END+60,.08,3.4,clay('#F3E0BE',{rough:1,rim:0}),[END/2,.02,4.3],{to:g.scene,cast:false,round:.03});for(let i=0;i<Math.ceil((END+24)/2.6);i++)S.box(1.2,.05,.16,clay('#FFFBF0',{rim:0}),[-11+i*2.6,.07,4.4],{to:g.scene,cast:false,round:.02});
  if(!pic)for(let i=0;i<9;i++)C.hill(g.scene,-14+i*11,-15-(i%2)*3,9+(i%3)*2,5+(i%3)*1.4,['#C5E5AC','#B7DDA0','#CDE8B8'][i%3]);
  const clouds=[];for(let i=0;i<8;i++){const c=C.cloud(1+(i%3)*.25);c.position.set(-7+i*9.6,7.7+(i%2)*.8,-8);g.scene.add(c);clouds.push(c);cycle(g,c,[()=>{snd.squish();g.squash(c,.2)},()=>{snd.water();g.puff('drop',c,{n:6,spread:.8,grav:6,size:.16,v:[0,-1,0],life:1.4});g.squash(c)},()=>{const e=[-1,1].map(s=>S.ball(.3,clay('#FFFFFF'),[.28*s,.8,0],{to:c,s:[.5,1.3,.5]}));snd.giggle();g.wait(2.2).then(()=>e.forEach(q=>c.remove(q)))}]);const x0=c.position.x;g.upd.add((dt,t)=>{c.position.x=x0+Math.sin(t*.1+i)*1.2})}
  const sun=S.group([9,8.6,-10],g.scene);S.ball(1.2,clay(town==='park'?'#FFF1C2':'#FFD766',{glow:town==='park'?'#FFF1C2':'#FFD766',glowI:.35}),[0,0,0],{to:sun,cast:false});C.face(sun,0,1.08,2.4);g.upd.add(()=>{sun.position.x=g.camLook.x*.93+4.6});cycle(g,sun,[()=>{snd.giggle();g.squash(sun,.12)},()=>{snd.sparkle();g.puff('heart',sun,{n:4,size:.3})},()=>{snd.whoosh();sun.rotation.z=0;g.tw(sun.rotation,{z:PI*2},1.8)}]);

  const WIN=SEASON.winter();
  /* 겨울: 눈송이 열 개가 천천히(themes.christmas.home 규칙), 길가에 눈 둑 */
  if(WIN){const w=clay('#FFFFFF',{rough:.9}),N=Math.min(10,(CFT.winter||{}).flakes||10),fl=[];
    for(let i=0;i*5<END+10;i++){S.ball(1,w,[-4+i*5+rnd(-1,1),.05,2.35],{to:g.scene,s:[rnd(.7,1.2),.28,.45],cast:false});S.ball(1,w,[-2+i*5+rnd(-1,1),.05,6.4],{to:g.scene,s:[rnd(.6,1),.24,.4],cast:false})}
    for(let i=0;i<N;i++)fl.push(S.ball(rnd(.06,.1),w,[rnd(-12,12),rnd(1,9),rnd(-2,5)],{to:g.scene,cast:false}));
    g.upd.add((dt,t)=>{const cx=g.camLook.x;fl.forEach((f,i)=>{f.position.y-=dt*(.45+i%3*.12);f.position.x+=Math.sin(t*.8+i)*dt*.25;if(f.position.y<.1||Math.abs(f.position.x-cx)>14){f.position.set(cx+rnd(-12,12),9,rnd(-2,5))}})})}
  if(M.BG&&M.BG.lush)for(let i=0;i*15-14<END+16;i++)M.BG.lush(g,{back:[-3.6,-6.8],front:[6.6,7.8],x0:-14+i*15,x1:1+i*15,seed:70+i*5,fly:1,n:.85});
  HOUSE.forEach((H,i)=>{const o=S.group([FIRST+i*GAP,0,0],g.scene);H.build(g,o);o.H=H;o.i=i;o.userData.mid=[0,2.2,1.6];
    const x=o.position.x;let a;
    if(H.pal==='doll'){a=C.doll(g,{});a.root.scale.setScalar(.78);a.root.position.set(x+2.1,0,2.75);dressUp(a)}
    else if(H.pal==='mermaid'){a=M.S3.mermaid(g,{at:[x+2.65,1.35,2.95],s:.62});a.crown(2);a.mood('happy')}
    else a=C.animal(g,H.pal,{at:[x+(i%2?-1.95:1.95),0,2.8],s:.62,ry:i%2?.25:-.25,quiet:true,own:H.id==='bath3d'});
    H.extra&&H.extra(g,o,a);if(played(H.id))H.left&&H.left(g,o,a);else H.before&&H.before(g,o,a);
    o.pal=a;g.houses.push(o);g.spots.push(o);
    cycle(g,a.root,[()=>{snd.giggle();a.wave(3);a.mood&&a.mood('happy')},()=>{snd.giggle();a.tickle?a.tickle():a.hop&&a.hop(1,.3)},()=>{snd.up();a.spin?a.spin(.8):a.hop&&a.hop()}]);a.root.userData.far=1;
    /* between two houses: a tree, flowers, a mushroom, a street lamp */
    const mx=x+GAP/2;const t=i%2?C.pine(1.25):C.tree(1.15,i%4?'#8FC485':'#A5CF86');t.position.set(mx,0,-1.6);g.scene.add(t);if(WIN&&i%2){const w=clay('#FFFFFF',{rough:.9}),k=1.25;S.cone(.5*k,.5*k,w,[0,2.3*k,0],{to:t,cast:false});S.cone(.72*k,.32*k,w,[0,1.7*k,0],{to:t,cast:false})}
    cycle(g,t,[()=>{snd.whoosh();sway(g,t)},()=>{sway(g,t);const f=C.THING.apple();f.scale.setScalar(.6);f.position.set(mx+.4,2,0);g.scene.add(f);snd.plop();g.fly(f,[mx+.6,.3,1.6],.7,.4).then(()=>{g.squash(f);return g.fly(f,g.toto.root.position.clone().setY(1.5),.6,1.4)}).then(()=>{g.scene.remove(f);g.toto.eat()})},()=>{snd.up();const b=S.group([mx,2.2,.2],g.scene);S.ball(.22,clay('#8CC8EC'),[0,0,0],{to:b,s:[1.2,.9,.9]});S.ball(.17,clay('#8CC8EC'),[.2,.2,0],{to:b});S.cone(.06,.16,clay('#F6A04A'),[.4,.2,0],{to:b,r:[0,0,-PI/2]});g.fly(b,[mx+5,8,-3],2.2,1).then(()=>g.scene.remove(b))}]);
    const fl=[0,1,2].map(k=>{const f=C.flower(['#F7A6AE','#FBD35E','#C9B5F0','#FFFDF7'][(i+k)%4],1.7);f.position.set(mx-.7+k*.7,0,2.1+(k%2)*.35);g.scene.add(f);return f});fl.forEach((f,k)=>cycle(g,f,[()=>{snd.plop();g.squash(f,.3)},()=>{snd.sparkle();g.puff('leaf',f,{n:4,size:.16,v:[0,1.4,.3]})},()=>fl.forEach((q,z)=>g.wait(z*.14).then(()=>{M.tone([523,659,784][z],.25,'triangle',.12);g.squash(q,.3)}))]));
    if(i%2===0){const m=S.group([mx-1.3,0,5.9],g.scene);m.scale.setScalar(.8);S.cyl(.22,.28,.6,clay('#FFF6E6'),[0,.3,0],{to:m});S.lathe('mush',[[0,.55],[.85,.5],[.8,.8],[.5,1.12],[0,1.25]],clay('#EE7C77'),[0,0,0],{to:m});[[0,1.15,.35],[-.45,.95,.3],[.45,.9,.4]].forEach(p=>S.ball(.13,clay('#FFFDF7'),p,{to:m,cast:false}));cycle(g,m,[()=>{M.tone(196,.2,'triangle',.25);g.squash(m,.2)},()=>{snd.up();g.tw(m.scale,{x:1.05,y:1.35,z:1.05},.4,'back')},()=>{snd.plop();g.tw(m.scale,{x:.8,y:.8,z:.8},.4,'back')}])}
    else{const l=S.group([mx+.2,0,1.2],g.scene);S.cyl(.09,.13,2.4,clay('#8B7A86'),[0,1.2,0],{to:l});const bm=clay('#FFF3CF',{own:1,glow:'#FFC95E',glowI:.1});S.ball(.36,bm,[0,2.6,0],{to:l});S.cyl(.12,.3,.16,clay('#8B7A86'),[0,2.95,0],{to:l});cycle(g,l,[()=>{snd.sparkle();g.tw(bm,{emissiveIntensity:.9},.8)},()=>{snd.plop();g.tw(l.rotation,{z:.25},.3).then(()=>g.tw(l.rotation,{z:0},.5,'back'))},()=>{snd.oh();g.tw(bm,{emissiveIntensity:.1},.8)}])}
  });
  /* the train */
  const x0=(HOUSE.length-1)*GAP+6;const tr=S.group([x0,0,.9],g.scene);for(const z of[-.6,.6])S.box(WAGON.length*3.3+4,.1,.12,clay('#B9A7A0'),[WAGON.length*1.65,.06,z],{to:tr,round:.03});
  g.train=tr;WAGON.forEach((w,i)=>{const o=S.group([1.3+i*3.3,0,0],tr);S.box(2.7,.95,1.9,clay(w.c),[0,.95,0],{to:o,round:.22});S.box(2.84,.2,2.04,clay('#FFFBF3'),[0,1.42,0],{to:o,round:.08});for(const x of[-.8,.8])for(const z of[-.95,.95])C.wheel(o,x,.36,z,.36);if(i)S.box(.7,.16,.2,clay('#8B7A86'),[-1.65,.6,0],{to:o});const it=w.it(g);it.position.y+=1.3;it.scale.multiplyScalar(1.05);o.add(it);o.W=w;o.userData.mid=[0,1.7,.6];g.spots.push(o)});
  const en=S.group([1.3+WAGON.length*3.3,0,0],tr);S.box(2.4,.9,1.8,clay('#EE7C77'),[0,.95,0],{to:en,round:.2});S.cyl(.75,.75,1.5,clay('#EE7C77'),[.5,1.75,0],{to:en,r:[0,0,PI/2]});S.box(1.2,2,1.8,clay('#E5605A'),[-.7,2,0],{to:en,round:.2});S.box(1.5,.24,2.1,clay('#FBD35E'),[-.7,3.05,0],{to:en,round:.1});S.cyl(.3,.2,.7,clay('#FBD35E'),[.8,2.75,0],{to:en});C.face(en,1.95,.8,1.4);for(const x of[-.7,.7])for(const z of[-.92,.92])C.wheel(en,x,.42,z,.42);en.userData.mid=[0,1.7,.6];cycle(g,en,[()=>{snd.noise(.4,700,1,.16);g.puff('smoke',en.localToWorld(new V3(.8,3.3,0)),{n:4,size:.4,v:[-.3,1.3,0],life:2})},()=>{M.tone(659,.25,'triangle',.14);M.tone(784,.4,'triangle',.14,.26)},()=>{snd.up();g.squash(en,.12)}]);
  g.minX=1.6;g.maxX=END-7.6;
  g.toto=C.animal(g,'bunny',{at:[keepX-3.2,0,5.6],s:.6});cycle(g,g.toto.root,[()=>{hi(true);g.toto.wave(3)},()=>{snd.giggle();g.toto.tickle()},()=>{snd.up();g.toto.spin(.8)}]);
}
const sway=(g,t)=>g.tw(t.rotation,{z:.12},.18).then(()=>g.tw(t.rotation,{z:-.1},.28)).then(()=>g.tw(t.rotation,{z:0},.4,'back'));
/* the same thing answers three ways, one after another */
function cycle(g,o,fs){let n=0;g.react(o,()=>{fs[n%fs.length]();n++});return o}
/* the outfit the child chose last; dress and hair are always there, also when nothing (or nonsense) was saved */
function dressUp(d){M.P3.sockets(d);let w=M.store.get('mallang_3d_princess',null);w=Object.assign({dress:[0,0],hair:[0,0],shoes:[0,0]},w&&typeof w==='object'?w:{});
  M.P3.CAT.forEach(([k,L])=>{const v=w[k];if(!v)return;const col=C.fabOK(v[1])?v[1]:undefined;const def=L[v[0]]||(k==='dress'||k==='hair'?L[0]:null);if(!def)return;M.P3.wear(d.q,k,def,col);if(k==='dress')d.slip.visible=false})}
function hi(force){const n=Date.now();if(!force&&n-lastHi<40000)return;lastHi=n;{const v=SEASON.seol()&&(CFT.seollal||{}).voice;if(v)M.say(v.ko+' 어디 갈까?',v.en+' Where to go?');else if(SEASON.winter())M.say('눈이 와요! 어디 갈까?','It is snowing! Where to go?');else M.say('안녕! 어디 갈까?','Hi! Where to go?')}}

/* ============================== swipe, touch, go in ============================== */
function start(){
  leaving=false;home.classList.add('w3on');
  if(!town){host.hidden=true;back.hidden=true;M.ISLE.show(home,id=>{town=id;keepX=0;if(M.current()==='home'&&mode==='3d')start()},helloIsle());return}
  M.ISLE.open&&M.ISLE.hide();host.hidden=false;back.hidden=false;veil.classList.remove('off');
  const g=T.open(host,{sky:SEASON.winter()?['#B4D6EE','#E4F0F7','#FFFFFF']:['#A6DAF2','#DDF2F3','#FFF6E2'],shadow:12});g.id='home';g.sway=.5;
  build(g);let x=clamp(keepX||g.minX,g.minX,g.maxX),v=0,held=false,last=x;
  const cam=()=>{g.camPos.set(x,5.4,18.6);g.camLook.set(x,3.05,0)};cam();
  g.toto.root.position.x=x-3.4;
  requestAnimationFrame(()=>setTimeout(()=>veil.classList.add('off'),60));g.wait(.8).then(()=>{if(!g.alive||leaving)return;
    if(!showDone&&M.PT){showDone=true;showT=g.t+1.6;M.say('펑펑! 반가워!','Hooray! Welcome!');M.PT.fireworks(g,{n:12,at:[x,7.2,-1],w:14,h:3.4,r:2.5,gap:.2});g.toto.hop(3,.5)}else hi()});
  g.upd.add(dt=>{
    if(leaving)return;const k=worldPerPx(g);
    if(!held){x+=v*dt;v*=Math.pow(.06,dt);if(Math.abs(v)<.05)v=0;if(x<g.minX){x=lerp(x,g.minX,1-Math.pow(.002,dt));v=0}if(x>g.maxX){x=lerp(x,g.maxX,1-Math.pow(.002,dt));v=0}}
    keepX=x;cam();g.sun.position.x=x-6;g.sun.target.position.x=x;
    /* Toto hops along the road after the child */
    const T0=g.toto,tx=x-3.4,d=tx-T0.root.position.x;if(Math.abs(d)>.35&&!T0.busyHop){const st=clamp(d,-1.5,1.5);T0.busyHop=true;T0.root.rotation.y=st>0?.9:-.9;g.tw(T0.root.position,{x:T0.root.position.x+st*(Math.abs(d)>6?3:1)},.3);T0.hop(1,.35);g.wait(.32).then(()=>{T0.busyHop=false;if(Math.abs(x-3.4-T0.root.position.x)<.6)g.tw(T0.root.rotation,{y:0},.3)})}
    /* only what is near is drawn */
    for(const o of g.houses){const n=Math.abs(o.position.x-x)<15;o.visible=n;o.pal.root.visible=n}g.train.visible=x>g.houses[g.houses.length-1].position.x-14;
    if(Math.abs(x-last)>.02)last=x;
    /* a quiet while: the nearest friend waves, its door peeks open */
    if(g.idle>5&&!(g.t%5>dt)){const o=near(g,x);if(o&&o.pal){o.pal.wave&&o.pal.wave(2);if(o.door)g.tw(o.door.rotation,{y:-.35},.4).then(()=>g.wait(.6)).then(()=>leaving||g.tw(o.door.rotation,{y:0},.4))}}
  });
  const step={type:'swipe',hintAt:()=>near(g,x),down(p){held=true;v=0;p.hit=T.under([...g.spots,...g.live.map(l=>l.o)],p.x,p.y,110);p.t0=performance.now();if(p.hit)g.squash(p.hit.o,.05);snd.plop();return true},
    move(p){if(!held||leaving)return;if(p.moved<14)return;const d=-p.dx*worldPerPx(g);x+=(x<g.minX&&d<0)||(x>g.maxX&&d>0)?d*.3:d;const n=performance.now(),q=Math.max(8,n-(p.tl||n-16));p.tl=n;v=lerp(v,d/q*1000,.45)},
    up(p){held=false;if(leaving)return;if(p.moved<24){v=0;const h=p.hit&&p.hit.o;if(!h)return;if(h.H||h.W)enterDoor(g,h);else{const l=g.live.find(q=>q.o===h);l&&l.f(p.hit.p)}}else{v=clamp(performance.now()-(p.tl||0)>90?0:v,-16,16);if(x<=g.minX||x>=g.maxX)snd.squish()}}};
  g.step=step;g.hand.start({type:'tap',at:()=>{const o=near(g,x);return o?g.screen(T.center(o)):[-200,-200]},ko:'집을 콕 눌러 봐!',en:'Tap a house!',after:5200});
}
function worldPerPx(g){const h=host.clientHeight||innerHeight;return 2*Math.tan(g.cam.fov*PI/360)*18.4/h}
const near=(g,x)=>{let b=null,bd=1e9;for(const o of g.spots){const q=o.getWorldPosition(new V3()).x,d=Math.abs(q-x);if(d<bd){bd=d;b=o}}return b};
async function enterDoor(g,o){
  if(leaving)return;leaving=true;g.hand.stop();const w=(o.H||o.W);if(g.t<showT)await g.wait(showT-g.t);   // the very first touch: the fireworks first, then in
  snd.up();M.say(w.say[0],w.say[1]);g.squash(o,.09);
  const p=o.getWorldPosition(new V3());keepX=clamp(p.x,g.minX,g.maxX);
  if(o.W&&o.W.back){snd.fx('whistle',{v:.45});snd.roll(g,'chug',1.5,.5);g.toto.hop(2,.5);g.tw(g.train.position,{x:g.train.position.x+9},1.2,'in');await g.wait(.85);veil.classList.remove('off');await g.wait(.5);if(M.current()!=='home')return;town=null;keepX=0;stop();start();return}
  if(o.pal){o.pal.mood&&o.pal.mood('happy');o.pal.hop&&o.pal.hop(2,.35)}
  if(o.H){snd.fx('open',{v:.6,at:.15});if(o.door)g.tw(o.door.rotation,{y:-1.9},.6);if(o.shutter)g.tw(o.shutter.position,{y:4.6},.7);g.toto.look=o;const dx=o.H.id==='princess3d'?-.9:0;
    g.toto.walk([p.x+dx,0,2.6],9,PI);await g.wait(.25);g.view([p.x+dx,2.6,9],[p.x+dx,1.5,0],1.1)}
  else{snd.fx('open',{v:.5});g.toto.hop(2,.5);g.view([p.x,3.4,10.5],[p.x,1.7,.9],1)}
  await g.wait(.75);veil.classList.remove('off');await g.wait(.5);if(M.current()==='home')M.go(o.H?o.H.id:o.W.go);
}
function stop(){T.close();home.classList.remove('w3on');host.hidden=true;back.hidden=true;if(town||M.current()!=='home')M.ISLE.hide()}
/* 거리에서 섬 고르기로 돌아가는 단추 */
const back=document.createElement('button');back.type='button';back.className='t3-back';back.setAttribute('aria-label','섬 고르기');back.innerHTML=M.Shell.ICON.back;back.hidden=true;host.appendChild(back);
back.addEventListener('click',()=>{if(leaving||!town||mode!=='3d')return;leaving=true;snd.up();veil.classList.remove('off');setTimeout(()=>{if(M.current()!=='home'||mode!=='3d')return;town=null;keepX=0;stop();start()},380)});
let isleHi=0;function helloIsle(){const n=Date.now();if(n-isleHi<40000)return false;isleHi=n;return true}

M.games.home.enter=()=>{if(mode==='3d')stop();if(T.on()){if(mode==='2d')old.exit&&old.exit();mode='3d';try{start()}catch(e){console.error('mallang3d','home',e);stop();mode='2d';old.enter()}}else{mode='2d';old.enter()}};
M.games.home.exit=()=>{if(mode==='3d')stop();else old.exit&&old.exit();mode=null};
let rz=0;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(M.current()==='home'&&(T.on()?'3d':'2d')!==mode){const was=mode;if(was==='3d'){stop();mode=null}else{old.exit&&old.exit();mode=null}M.games.home.enter()}},200)});
M.W3D={house:id=>ALLH.find(h=>h.id===id),towns:Object.fromEntries(Object.entries(ISLE).map(([k,l])=>[k,l.map(h=>h.id)])),get wagons(){return town?wagons().map(w=>w.go):[]},get town(){return town},go(t){town=t||null;keepX=0;if(M.current()==='home'){M.games.home.exit();M.games.home.enter()}},get mode(){return mode},spot(id){const g=T.G;if(!g||!g.spots)return null;const o=g.spots.find(q=>(q.H&&q.H.id===id)||(q.W&&q.W.go===id));if(!o)return null;const s=g.screen(T.center(o)),r=T.canvas.getBoundingClientRect();return[s[0]+r.left,s[1]+r.top]},look(x){keepX=x;if(M.current()==='home'){M.games.home.exit();M.games.home.enter()}},GAP};
if(M.current()==='home'&&T.on()){mode='2d';M.games.home.enter()}
})();
