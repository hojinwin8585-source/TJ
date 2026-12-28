/* 말랑 놀이터 — 진짜 순서(ML.KIT): 요리와 꾸미기 놀이가 함께 쓰는 준비 동작.
   손 씻기 → 재료 씻기 → (썰기) → 불 켜기 → 기름·물 → (요리) → 그릇에 담기. 하나마다 손놀림은 한 번뿐입니다. */
(()=>{'use strict';
const M=window.ML,T=M.T3,C=M.C3;if(!T||!C)return;
const {S,clay,TH,V3,snd}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),G0=()=>new TH.Group();
const gone=(g,l)=>l.forEach(o=>o&&g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false;o.parent&&o.parent.remove(o)}));
const STEEL=()=>clay('#D8DEE8',{rough:.15,metal:.35,env:1.5});
/* 물그릇과 수도꼭지. 물은 저절로 쪼르륵 */
function basin(g,at,o={}){const q=S.group(at,g.scene),r=o.r||1.7,c=o.c||'#BFE3F2';S.lathe('kbas',[[0,0],[.62,0],[.7,.06],[1,.5],[1.06,.52],[1.04,.58],[.94,.56],[.64,.14],[0,.1]],clay(c,{rough:.2,env:1.1}),[0,0,0],{to:q,s:[r,r*1.15,r]});
  const w=S.cyl(.86*r,.8*r,.05,clay('#A9DDF5',{alpha:.7,rough:.05,env:1.8,own:1}),[0,.42*r,0],{to:q,cast:false});w.renderOrder=2;q.water=w;q.top=.42*r;
  const f=S.group([0,0,-r*1.02],q),m=STEEL();S.tube([[0,0,0],[0,1.9,0],[0,2.35,.25],[0,2.4,.75],[0,2.1,.95]],.13,m,{to:f});S.ball(.2,clay('#7CC5EC',{rough:.3}),[.32,1.5,0],{to:f});S.ball(.2,clay('#F48FA6',{rough:.3}),[-.32,1.5,0],{to:f});
  q.pour=async s=>{snd.fx('pour',{v:.35,d:s});const st=S.caps(.07,1.05,clay('#CDEEFB',{alpha:.85,rough:.05,env:1.6}),[0,1.45,-r*1.02+.95],{to:q,cast:false});const k=g.every(()=>{if(Math.random()<.4)g.puff('drop',q.localToWorld(new V3(rnd(-.3,.3),q.top,-r*.1)),{n:1,size:.07,grav:5,v:[0,1.6,0]})});await g.wait(s);k();q.remove(st)};
  q.userData.mid=[0,q.top,.2];return q}
const foam=(g,to,p,s)=>{const b=S.ball(1,clay('#FFFFFF',{rough:.3,env:1.2}),p,{to,cast:false,s:.01});g.tw(b.scale,{x:s,y:s*.85,z:s},.3,'back');return b};
/* 손 씻기: 토토가 대야에 손을 담그고, 아이가 비누로 뽀득뽀득 */
async function hands(g,o){const a=o.toto,y=o.y,x=o.x||0,z=o.z==null?1.75:o.z,R=a.root,p0=R.position.clone(),r0=R.rotation.y;
  g.tw(R.position,{x,y:p0.y+.75,z:-.25},.7);g.tw(R.rotation,{y:0},.5);a.busy++;const b=basin(g,[x,y,z],{r:1.12});b.children.at(-1).visible=false;g.pop(b);const was=[g.camPos.toArray(),g.camLook.toArray()];g.view([x,y+4.6,z+7.4],[x,y+.95,z-1],.9);await g.wait(.7);a.look=b;a.reach(true);snd.fx('splash',{v:.3});
  const sp=S.group([x+2.1,y+.35,z+.5],g.scene);S.box(.95,.42,.62,clay('#F9A8C0',{rough:.25,env:1}),[0,0,0],{to:sp,round:.18});g.pop(sp);const fs=[];b.userData.mid=[0,b.top+.25,0];
  await g.rub(b,2.2,{tool:sp,toolOff:[.1,.42,.3],radius:1,time:2.2,near:300,snd:'soap',line:o.line||['요리하기 전에 손부터 뽀득뽀득!','Wash your hands first! Scrub, scrub!'],on:(q,k)=>{while(fs.length<k*20){const i=fs.length,w=i*2.4,r=Math.sqrt((i+.5)/20)*.95;fs.push(foam(g,b,[Math.cos(w)*r*.85,b.top+.1+rnd(0,.12)*(1.2-r),Math.sin(w)*r*.85],rnd(.16,.3)));if(i%3===0)g.puff('bubble',b,{n:1,size:.16,v:[0,1.6,0],spread:.6})}}});
  gone(g,[sp,...fs]);g.puff('drop',b,{n:8,size:.12,v:[0,2.6,0],grav:6});snd.fx('splash',{v:.3});await g.wait(.35);g.puff('star',b,{n:6,size:.17,spread:.8});a.mood('happy');g.say('깨끗해졌다!','All clean!');await g.wait(.7);
  a.reach(false);a.busy--;a.look=null;gone(g,[b]);g.tw(R.position,{x:p0.x,y:p0.y,z:p0.z},.7);g.tw(R.rotation,{y:r0},.5);if(o.back!==false)g.view(...was,.8);await g.wait(.5)}
/* 재료 씻기: 흐르는 물에 채소와 과일을 살살. 고기, 치즈, 빵처럼 씻지 않는 것은 그대로 둠 */
const WASH='tomato mushroom onion broccoli greenpepper paprika carrot corn potato sweetpotato pumpkin cucumber eggplant lettuce apple strawberry grapes peach orange clam shrimp squid octopus crab banana shine cherry blueberry'.split(' ');
const NOT=/^(banana|orange)$/;
async function rinse(g,its,o){const l=its.filter(q=>q&&WASH.includes(q.k)&&!NOT.test(q.k));if(!l.length)return its;const y=o.y,x=o.x||0,z=o.z==null?2:o.z,was=[g.camPos.toArray(),g.camLook.toArray()];
  const b=basin(g,[x,y,z],{r:1.6});g.pop(b);g.view([x,y+4.2,z+7.6],[x,y+.75,z-.5],.8);await g.wait(.4);b.pour(1.6);const P=l.map((q,i)=>({q,s:q.scale.x,p:q.position.clone(),r:q.rotation.clone()})),HH=q=>(q.userData.h||.9)*q.scale.x/2,big=l.length>2?1.15:1.5;l.forEach(q=>{const s=q.scale.x*big;g.tw(q.scale,{x:s,y:s,z:s},.4)});const lift=q=>(q.userData.h||.9)*q.scale.x*.36;
  l.forEach((q,i)=>{const w=i/l.length*PI*2+.6,r=l.length>1?.68:0;g.fly(q,[x+Math.cos(w)*r,y+b.top+.12,z+.15+Math.sin(w)*r*.75],.45,.9).then(()=>{snd.fx('splash',{v:.24});g.puff('drop',q,{n:4,size:.1,v:[0,2.2,0],grav:6})})});its.filter(q=>!l.includes(q)).forEach((q,i)=>g.fly(q,[x+(i%2?-3:3),y+HH(q),z-.5+(i>>1)*1],.4,.5));await g.wait(.75);
  let sp=0;const st=g.every(dt=>{l.forEach((q,i)=>{q.rotation.y+=sp*dt*(i%2?1:-1);q.position.y=y+b.top+lift(q)+Math.sin(g.t*3.2+i)*.05});sp*=Math.exp(-1.6*dt)});
  await g.rub([b,...l],2,{time:2,radius:1.3,near:320,hint:b,still:1,snd:'water',line:['물에 살살, 깨끗이 씻자!','Rinse them in the water!'],on:(q,k,m)=>{sp=Math.min(6,sp+(m||0)*5);if(Math.random()<.35)g.puff('drop',q,{n:2,size:.1,v:[0,2.4,.4],grav:6})}});st();
  P.forEach(({q,s,p,r},i)=>{g.tw(q.scale,{x:s,y:s,z:s},.4);g.puff('star',q,{n:2,size:.14,spread:.3});g.fly(q,[x+(i-(P.length-1)/2)*1.2,y+1.6,z-.2],.4,.5);q.rotation.copy(r)});await g.wait(.45);gone(g,[b]);if(o.back)g.view(...was,.7);return its}
/* 불판: 냄비나 팬 밑에 두고 손잡이를 돌리면 파란 불이 켜짐 */
function stove(g,at,o={}){const q=S.group(at,g.scene),w=o.w||4.4;S.box(w,.26,o.d||3.1,clay('#F6F1EA',{rough:.3,env:.8}),[0,.13,0],{to:q,round:.12});S.cyl(1.25,1.32,.08,clay('#5E6272',{rough:.45}),[0,.28,-.1],{to:q});for(let i=0;i<4;i++)S.box(.18,.1,1.15,clay('#474B5A',{rough:.5}),[Math.cos(i*PI/2+PI/4)*.9,.34,-.1+Math.sin(i*PI/2+PI/4)*.9],{to:q,round:.04,r:[0,-i*PI/2-PI/4+PI/2,0]});
  const kb=S.group([o.kx==null?w/2-.52:o.kx,.3,(o.d||3.1)/2-.36],q);S.cyl(.36,.4,.26,clay('#F0837A',{rough:.3}),[0,0,.05],{to:kb,r:[PI/2-.5,0,0]});S.box(.11,.4,.12,clay('#FFFDF7'),[0,.08,.2],{to:kb,round:.05,r:[-.5,0,0]});kb.userData.mid=[0,.1,.25];q.knob=kb;q.top=.38;
  const fl=[],fm=[clay('#6FB8FF',{glow:'#4FA0FF',glowI:.9,own:1}),clay('#FFB45A',{glow:'#FF9A3C',glowI:.9,own:1})];for(let i=0;i<14;i++){const a=i/14*PI*2,f=S.cone(.13,.42,fm[i%2],[Math.cos(a)*1.24,.4,-.1+Math.sin(a)*1.24],{to:q,cast:false});f.visible=false;fl.push(f)}
  q.on=async()=>{snd.tick&&snd.tick();await g.tw(kb.rotation,{z:-1.2},.25,'back');snd.fx('fire',{v:.25});fl.forEach(f=>{f.visible=true});q.lit=g.every(()=>fl.forEach((f,i)=>{f.scale.y=.75+Math.sin(g.t*17+i*2)*.25}))};
  q.off=()=>{if(q.lit){q.lit();q.lit=null}fl.forEach(f=>{f.visible=false});g.tw(kb.rotation,{z:0},.2)};
  q.light=async line=>{await g.tap([kb],{near:200,hint:kb,line:line||['빨간 손잡이를 콕! 불을 켜자!','Tap the red knob! Turn on the heat!']});await q.on();g.say('뜨거우니까 조심!','Careful, it is hot!')};return q}
/* 기름 쪼르륵 */
async function oil(g,at,to){const b=S.group([at[0]+2,at[1]+2.2,at[2]],g.scene);S.lathe('oilb',[[0,0],[.34,0],[.36,.06],[.36,.8],[.13,1.1],[.13,1.4],[0,1.4]],clay('#F7D45C',{alpha:.85,rough:.08,env:1.6}),[0,0,0],{to:b});S.cyl(.17,.17,.18,clay('#6FB58A'),[0,1.46,0],{to:b});await g.pop(b,1,.25);await g.fly(b,[at[0]+.95,at[1]+1.6,at[2]],.35,.2);await g.tw(b.rotation,{z:2.1},.25);snd.fx('pour',{v:.25,d:.6});g.say('기름을 쪼르륵!','A little oil!');
  const p=S.ball(1,clay('#F9DC72',{alpha:.6,rough:.05,env:1.8}),[0,.03,0],{to,s:[.1,.03,.1],cast:false});await g.tw(p.scale,{x:.95,z:.95},.7,'out');g.tw(b.position,{x:9,y:7},.5,'in').then(()=>g.scene.remove(b));return p}
/* 물이 보글보글 끓음: top 은 물 높이 */
function boil(g,to,y,r){const l=[];for(let i=0;i<12;i++){const b=S.ball(1,clay('#FFFFFF',{alpha:.7,rough:.05,env:1.8}),[Math.cos(i*2.4)*r*Math.sqrt(i/12),y,Math.sin(i*2.4)*r*Math.sqrt(i/12)],{to,cast:false,s:.01});b.userData.ghost=1;l.push(b)}const st=g.every(()=>{l.forEach((b,i)=>b.scale.setScalar(.01+.16*Math.max(0,Math.sin((g.t*1.7+i*.7)%1*PI))));if(Math.random()<.06)g.puff('steam',to.localToWorld(new V3(rnd(-r,r)*.6,y+.5,0)),{n:1,size:.34})});return()=>{st();l.forEach(b=>to.remove(b))}}
/* 그릇: 국·주스·볶음밥을 덜어 담는 것 */
const cup=(c,r=.62)=>{const o=G0();S.cyl(r,r*.8,1.5,clay('#EAF7FF',{alpha:.3,rough:.05,env:2}),[0,.78,0],{to:o,cast:false});o.fill=S.cyl(r*.9,r*.72,1.2,clay(c,{rough:.2,own:1}),[0,.66,0],{to:o,cast:false});o.fill.scale.y=.01;o.fill.position.y=.08;S.caps(.055,1.7,clay('#F59BB8',{rough:.3}),[.18,1.15,0],{to:o,r:[0,0,-.2]});o.userData.mid=[0,.8,.3];return o};
const bowl=(c='#FFFDF7',r=1.05)=>{const o=G0();S.lathe('kbowl',[[0,0],[.45,0],[.5,.08],[1,.62],[.93,.62],[.46,.16],[0,.14]],clay(c,{rough:.3}),[0,0,0],{to:o,s:[r,r,r]});o.r=r;o.userData.mid=[0,.5,.3];return o};
/* 썬 재료는 그릇에 담긴 채 불판 양옆에 줄지어 기다림 */
function aside(g,pcs,o){pcs.forEach((p,i)=>{const L=i%2,j=i>>1,x=(L?1:-1)*(o.dx||3.75),z=(o.z||2)-1.55+j*1.4,b=pcs.bowls&&pcs.bowls[i];g.fly(p,[x,o.y+.2,z],.5,.6);if(b)g.fly(b,[x,o.y,z],.5,.6)})}
M.KIT={aside,basin,hands,rinse,stove,oil,boil,cup,bowl,gone,WASH};
})();
