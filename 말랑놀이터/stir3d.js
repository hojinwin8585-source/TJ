/* 말랑 놀이터 — 신나는 젓기(ML.STIR). 국자·거품기·주걱으로 빙글빙글 젓는 놀이가 모두 함께 씁니다.
   세 바퀴를 저으면 끝. 저을 때마다 소용돌이가 돌고 노래가 한 음씩 이어지고, 한 바퀴마다 깜짝 손님이 퐁 튀어 올랐다가 쏙 들어갑니다.
   await ML.STIR(g, 그릇, {tool, toolOff, radius, line, near, on, top:표면 그룹, r:표면 반지름, dry:물기 없음, pals:[친구], jump:()=>물건, sfx}) */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3;if(!T||!C)return;
const {S,SHAPE,TH,V3,snd,lerp,clamp,tex}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
/* 오래된 전래 가락 네 곡의 첫 마디. 끝까지 저으면 한 마디가 완성 */
const N={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99,A:880,B:987.77,c:1046.5},SONG=['CCGGAAGFFEEDDC','EDCDEEEDDDEGGC','CDECCDECEFGEFG','GAGFEFGDEFEFGc'];
/* 무지개 소용돌이 무늬 */
const spiral=()=>tex('stirwhirl',256,256,(x,w)=>{x.translate(w/2,w/2);['#FF9DB5','#FFC27A','#FFE98A','#A6E8A8','#9AD8FB','#CDB2FA'].forEach((c,a)=>{for(const[k,z,al]of[['#FFFFFF',1.5,.55],[c,1,.95]])for(let i=0;i<70;i++){const u=i/70,r=8+u*112,t=a/6*PI*2+u*PI*1.7;x.globalAlpha=al*Math.min(1,Math.sin(u*PI)*1.7);x.fillStyle=k;x.beginPath();x.arc(Math.cos(t)*r,Math.sin(t)*r,(1.5+u*7.5)*z,0,7);x.fill()}})});
const guest=()=>{const o=new TH.Group(),k=['star','heart','flower'][Math.random()*3|0],c=['g#F7C948','g#F58CB4','g#8CCBF2','g#B48AE8','g#8FDCA8'][Math.random()*5|0];S.cookie(k==='flower'?'flw':k,s=>SHAPE[k](s),.25,C.fab(c),[0,0,0],{to:o,s:[.5,.5,.9]});C.face(o,-.03,.2,.8);return o};
M.STIR=async(g,obj,o)=>{
  const R=o.r||1.2,top=o.top||obj,tool=o.tool,T0=tool&&tool.rotation.clone(),up=()=>top.getWorldPosition(new V3()),song=SONG[Math.random()*SONG.length|0],pals=o.pals||[],looks=pals.map(a=>a.look);
  let w=0,note=0,turn=0,fast=0,live=true,wh=null;
  if(!o.dry){wh=new TH.Mesh(new TH.PlaneGeometry(R*2,R*2),new TH.MeshBasicMaterial({map:spiral(),transparent:true,opacity:0,depthWrite:false,toneMapped:false,color:'#FFFFFF'}));wh.rotation.x=-PI/2;wh.renderOrder=3;wh.userData.ghost=1;wh.position.y=o.y==null?.05:o.y;top.add(wh)}
  if(tool)pals.forEach(a=>{a.look=tool});
  const stop=g.every(dt=>{w*=Math.exp(-1.5*dt);if(wh){wh.rotation.z-=w*dt*1.25;wh.scale.x=w<0?-1:1;wh.material.opacity=lerp(wh.material.opacity,clamp(Math.abs(w)*.34,0,.88),Math.min(1,dt*6))}
    if(live&&tool){const c=up(),a=Math.atan2(tool.position.z-c.z,tool.position.x-c.x),q=clamp(Math.hypot(tool.position.x-c.x,tool.position.z-c.z)/R,0,1)*.26;tool.rotation.z=lerp(tool.rotation.z,T0.z+Math.cos(a)*q,.25);tool.rotation.x=lerp(tool.rotation.x,T0.x-Math.sin(a)*q,.25)}});
  /* 깜짝 손님: 그릇에서 퐁 튀어 올라 한 바퀴 돌고 쏙 */
  const hop=async()=>{const p=up(),q=(o.jump&&o.jump())||guest(),k=q.scale.x,s=Math.random()<.5?-1:1;q.position.set(p.x+s*.15,p.y+.1,p.z);g.scene.add(q);q.scale.setScalar(.01);g.tw(q.scale,{x:k,y:k,z:k},.22,'back');g.puff(o.dry?'spark':'drop',p,{n:6,size:.13,v:[0,2.6,.5],grav:o.dry?2:7,spread:.4});snd.up();g.tw(q.rotation,{y:q.rotation.y+PI*2},.95);await g.tw(q.position,{x:p.x+s*.55,y:p.y+2.1,z:p.z+.5},.42,'out');g.puff('star',q,{n:3,size:.13,spread:.3});await g.tw(q.position,{x:p.x+s*.2,y:p.y-.1,z:p.z},.4,'in');g.scene.remove(q);snd.plop();if(!o.dry)g.puff('drop',p,{n:5,size:.12,v:[0,2,.4],grav:7,spread:.3})};
  const SAY=[['한 바퀴!','Once around!'],['두 바퀴!','Twice around!']];
  await g.rub(obj,3*PI*2*.8*(o.radius||1),{tool,stir:1,time:5,toolOff:o.toolOff,radius:o.radius||1,near:o.near,line:o.line,sfx:o.sfx,hint:o.hint,plain:1,on:(q,k,m,h,da)=>{
    w=clamp(w+(da||0)*1.5,-6,6);o.on&&o.on(q,k,m,h,da||0);
    while(note<song.length-1&&k>=(note+1)/song.length){M.tone(N[song[note]],.34,'triangle',.085);note++}
    if(turn<2&&k>=(turn+1)/3){g.say(...SAY[turn++]);hop();pals.forEach((a,i)=>g.wait(i*.12).then(()=>a.hop&&a.hop(1,.28)));g.squash(obj,.05)}
    if(Math.abs(w)>3.2&&g.t-fast>.16&&!o.dry){fast=g.t;g.puff('bubble',up(),{n:2,size:.2,spread:R*.6,flat:1,v:[0,1.5,.2],life:1})}}});
  /* 세 바퀴! 짠 */
  live=false;pals.forEach((a,i)=>{a.look=looks[i]});w=(w<0?-1:1)*7;M.tone(N[song[song.length-1]],.6,'triangle',.1);snd.fx&&snd.fx('harp',{v:.3});const p=up();p.y+=.4;g.puff('heart',p,{n:6,size:.2,spread:R*.5,v:[0,2.1,.4],life:1.7});g.puff('star',p,{n:7,size:.18,spread:R*.6,v:[0,2.5,.4],life:1.6});g.squash(obj,.1);pals.forEach(a=>a.mood&&a.mood('happy'));
  hop();await g.tell('세 바퀴! 짠!','Three times! Ta-da!',.9);
  g.wait(.6).then(()=>{stop();if(wh){top.remove(wh);wh.geometry.dispose()}})};
M.STIR.guest=guest;
})();
