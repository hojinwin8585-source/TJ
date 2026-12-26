/* 말랑 놀이터 3D 놀이 ⑪ 반짝 보석 공방(gem3d)
   보석 동굴에서 돌을 콕콕 깨 보석을 찾고 → 닦아서 반짝이게 하고 → 구슬을 규칙대로 꿰어 → 공주에게 걸어 줍니다.
   1 마음대로 꿰기 · 2 두 색 번갈아 · 3 세 색 차례 · 4 같은 색 둘, 다른 색 하나 · 5 모양 규칙. 3단계부터 보석 모양 이름 찾기.
   만든 목걸이는 이 기기에 남아(mallang_3d_gem) 별빛 무도회의 공주가 걸고 나옵니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT,P3=M&&M.P3,B=M&&M.BG;if(!T||!C||!K||!P3||!B)return;
const {S,SHAPE,clay,TH,V3,snd,lerp,tex}=T,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a);
const shuf=a=>a.slice().sort(()=>Math.random()-.5),gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
const KEY='mallang_3d_gem';
/* ---------- 보석: 바깥선에서 깎은 면을 만듦 ---------- */
const ring=(n,r0=0)=>Array.from({length:n},(_,i)=>{const a=i/n*PI*2+r0;return[Math.cos(a),Math.sin(a)]});
const heart=()=>{const s=new TH.Shape();SHAPE.heart(s);const p=s.getPoints(5).map(q=>[q.x*.98,q.y*.98]);const o=[];p.forEach(q=>{const l=o[o.length-1];if(!l||Math.hypot(l[0]-q[0],l[1]-q[1])>.05)o.push(q)});if(Math.hypot(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<.05)o.pop();return o};
const star=()=>Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?.58:1.12;return[Math.cos(a)*r,Math.sin(a)*r]});
const KINDS=[['동그라미','circle',()=>ring(10,.3)],['네모','square',()=>ring(4,PI/4)],['세모','triangle',()=>ring(3,PI/2).map(p=>[p[0]*1.12,p[1]*1.12-.12])],['하트','heart',heart],['별','star',star]];
const GEO=[];
function cut(k){if(GEO[k])return GEO[k];let P=KINDS[k][2]();let ar=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)P=P.reverse();
  /* 변이 긴 모양은 변마다 한 번 더 나눠 면을 늘림 */
  if(P.length<6){const Q=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];Q.push([lerp(p[0],q[0],.12),lerp(p[1],q[1],.12)],[lerp(p[0],q[0],.88),lerp(p[1],q[1],.88)])});P=Q}
  const v=[],t=(...a)=>a.forEach(p=>v.push(...p)),n=P.length,z=.34,f=.6;
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],A=[a[0]*f,a[1]*f,z],D=[b[0]*f,b[1]*f,z],m=[(a[0]+b[0])/2*.86,(a[1]+b[1])/2*.86,z*.52],a0=[a[0],a[1],0],b0=[b[0],b[1],0];
    t([0,0,z+.03],A,D);t(A,a0,m);t(A,m,D);t(D,m,b0);t(a0,b0,m);t([0,0,-.5],b0,a0)}
  const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(v,3));g.setAttribute('uv',new TH.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();tint(g);g.userData.keep=1;return GEO[k]=g}
/* 면마다 밝기를 다르게: 깎은 보석처럼 보이게 */
function tint(g){const n=g.attributes.position.count,c=new Float32Array(n*3),N=g.attributes.normal;for(let i=0;i<n;i+=3){const h=(Math.sin(i*12.9898)*43758.5453)%1,v=.62+.75*Math.abs(h)+Math.max(0,N.getY(i))*.35;for(let j=0;j<9;j++)c[i*3+j]=v}g.setAttribute('color',new TH.Float32BufferAttribute(c,3))}
const SH=new Map(),shine=c=>{let m=SH.get(c);if(!m){m=clay(c,{own:1,rough:.05,env:2.1,metal:.2,glow:c,glowI:.16,rim:.8});m.vertexColors=true;SH.set(c,m)}return m};
const glint=o=>{const m=new TH.Mesh(new TH.PlaneGeometry(1,1),new TH.MeshBasicMaterial({map:tex('glint',64,64,(x,w)=>{const c=w/2;x.clearRect(0,0,w,w);const q=x.createRadialGradient(c,c,0,c,c,c*.5);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,w,w);x.fillStyle='#fff';x.beginPath();x.moveTo(c,0);x.quadraticCurveTo(c,c,w,c);x.quadraticCurveTo(c,c,c,w);x.quadraticCurveTo(c,c,0,c);x.quadraticCurveTo(c,c,c,0);x.fill()}),transparent:true,depthWrite:false,toneMapped:false}));const r=o.r;m.position.set(-r*.36,r*.4,r*.44);m.scale.setScalar(r*.95);o.add(m);const f=Math.random()*6;m.onBeforeRender=()=>{const t=performance.now()/1000,k=.35+.65*Math.pow(Math.max(0,Math.sin(t*1.9+f)),2);m.scale.setScalar(r*.95*k);m.rotation.z=Math.sin(t*.7+f)*.4};return m};
const polish=o=>{o.gem.material=shine(COL[o.c][0]);if(!o.gl)o.gl=glint(o)};
const dull=()=>clay('#A99CA6',{rough:.95});
const COL=[0,1,2,3,4,6].map(i=>C.RAIN[i]).concat([['#F78DB8','분홍','Pink']]);
function gem(k,c,r=.6){const o=new TH.Group(),m=T.mesh(cut(k),c==null?dull():shine(COL[c][0]),[0,0,0],{to:o,s:r});o.gem=m;o.k=k;o.c=c;o.r=r;o.userData.mid=[0,0,.2];if(c!=null&&r>.12)o.gl=glint(o);return o}
/* ---------- 목걸이 걸기: spec={b:[[모양,색]…6], p:[모양,색]} ---------- */
const ok=s=>s&&Array.isArray(s.b)&&s.b.length===6&&[...s.b,s.p].every(q=>Array.isArray(q)&&KINDS[q[0]]&&COL[q[1]]);
function wear(d,s){if(!ok(s))return null;if(d.neck)d.neck.parent.remove(d.neck);const n=d.neck=new TH.Group();d.bodyG.add(n);const gold=clay('#F6CB5C',{rough:.22,metal:.3,env:1.3}),at=t=>{const a=t*1.75;return[Math.sin(a)*(.2+.13*Math.max(0,Math.cos(a))),2.24-.22*Math.pow(Math.max(0,Math.cos(a)),.8),Math.cos(a)*(.15+.2*Math.max(0,Math.cos(a)))+.02]};
  const N=21;for(let i=0;i<N;i++){const t=i/(N-1)*2-1;S.ball(.021,gold,at(t),{to:n,cast:false})}
  s.b.forEach((q,i)=>{const t=(i<3?i-3:i-2)*.17,p=at(t),o=gem(q[0],q[1],.068);o.position.set(p[0],p[1]-.02,p[2]+.045);o.rotation.y=t*1.5;n.add(o)});const p=at(0),o=gem(s.p[0],s.p[1],.15);o.position.set(p[0],p[1]-.13,p[2]+.075);o.rotation.x=-.12;n.add(o);S.ring(.035,.012,gold,[0,p[1]+.01,p[2]+.07],{to:n,cast:false});return n}
const saved=()=>{const s=M.store.get(KEY,null);return ok(s)?s:null};

/* ---------- 보석 동굴 ---------- */
B.ART.cave=x=>{const W=2048,H=704;let q=x.createLinearGradient(0,0,0,H);['#6D5BB4','#9A83D6','#D9B4EA','#FBDDEB'].forEach((c,i)=>q.addColorStop(i/3,c));x.fillStyle=q;x.fillRect(0,0,W,H);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  q=x.createRadialGradient(1024,420,10,1024,420,620);q.addColorStop(0,'rgba(255,246,214,.95)');q.addColorStop(.4,'rgba(255,226,240,.5)');q.addColorStop(1,'rgba(255,226,240,0)');x.fillStyle=q;x.fillRect(0,0,W,H);
  const wall=(c,d,y0,am)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(W-d,H);let a=W-d;for(let i=0;i<=26;i++){const t=i/26*PI,X=1024+Math.cos(t)*(1024-d*.9),Y=H-Math.sin(t)*(H-y0)+(r()-.5)*am;x.lineTo(X,Y)}x.lineTo(0,H);x.closePath();x.fill()};
  wall('rgba(122,102,190,.45)',420,150,50);wall('rgba(104,84,172,.6)',260,90,56);wall('#5F4E9E',110,40,50);
  const cry=(X,Y,w,h,t,c)=>{x.save();x.translate(X,Y);x.rotate(t);x.fillStyle=c[1];x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-h*.7);x.lineTo(0,-h);x.lineTo(w,-h*.7);x.lineTo(w,0);x.fill();x.fillStyle=c[0];x.beginPath();x.moveTo(-w,0);x.lineTo(-w,-h*.7);x.lineTo(0,-h);x.lineTo(-w*.1,-h*.66);x.lineTo(-w*.1,0);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(-w*.8,-h*.1);x.lineTo(-w*.8,-h*.66);x.lineTo(-w*.5,-h*.74);x.lineTo(-w*.5,-h*.1);x.fill();x.restore()};
  const CC=[['#FFB6D3','#E57FAE'],['#A9E2FA','#6CB3E4'],['#D3B8FF','#9C7BE0'],['#FFE5A0','#EDBB55'],['#B2F0D6','#69C6A4']];for(const[X,k]of[[120,1.5],[330,1],[520,.7],[1530,.7],[1730,1.05],[1930,1.5]])for(let i=0;i<5;i++)cry(X+(i-2)*42*k,H+6,20*k,(120+r()*120)*k,(i-2)*.2,CC[(i+Math.round(X/90))%5]);
  for(let i=0;i<9;i++){const X=[210,420,640,860,1180,1400,1600,1800,90][i],k=.5+r()*.5;x.save();x.translate(X,30+Math.abs(X-1024)*.04);x.rotate(PI);cry(0,0,18*k,(110+r()*70)*k,0,CC[i%5]);x.restore()}
  for(let i=0;i<70;i++){const X=r()*W,Y=60+r()*560,R=1.5+r()*4;x.fillStyle='rgba(255,252,230,.9)';x.beginPath();x.moveTo(X,Y-R*2);x.lineTo(X+R*.5,Y-R*.5);x.lineTo(X+R*2,Y);x.lineTo(X+R*.5,Y+R*.5);x.lineTo(X,Y+R*2);x.lineTo(X-R*.5,Y+R*.5);x.lineTo(X-R*2,Y);x.lineTo(X-R*.5,Y-R*.5);x.fill()}};
let CG=null;const crystal=(to,p,h,w,c,r=[0,0,0])=>{if(!CG){const v=[],n=6,q=(...a)=>a.forEach(z=>v.push(...z));for(let i=0;i<n;i++){const a=i/n*PI*2,b=(i+1)/n*PI*2,A=[Math.cos(a),0,Math.sin(a)],D=[Math.cos(b),0,Math.sin(b)],A1=[A[0],.72,A[2]],D1=[D[0],.72,D[2]];q(A,A1,D);q(D,A1,D1);q(A1,[0,1,0],D1)}CG=new TH.BufferGeometry();CG.setAttribute('position',new TH.Float32BufferAttribute(v,3));CG.setAttribute('uv',new TH.Float32BufferAttribute(new Float32Array(v.length/3*2),2));CG.computeVertexNormals();tint(CG);CG.userData.keep=1}return T.mesh(CG,shine(c),p,{to,s:[w,h,w],r})};
const cluster=(g,x,z,k,c)=>{const o=S.group([x,0,z],g.scene);[[0,1.9,0],[-.42,1.3,.34],[.42,1.45,-.3],[-.1,.95,.12],[.75,.8,-.55]].forEach(([dx,h,t],i)=>crystal(o,[dx*k,0,(i%2)*.25*k],h*k,.24*k,c[i%c.length],[0,i,t]));g.react(o,()=>{[1047,1319,1568].forEach((f,i)=>M.tone(f,.35,'sine',.08,i*.08));g.squash(o,.08);g.puff('spark',[x,1.6*k,z+.6],{n:6,size:.15,spread:.6})});return o};

/* 동굴 바닥: 조약돌, 반짝 보석 조각, 빛 웅덩이 */
function gemFloor(g){const q=S.group([0,0,0],g.scene),r=B.L?B.L.rng(23):Math.random;for(const[x,z,a,b,c]of[[-1.5,-2.2,3.2,1,'#D8C6F2'],[4.2,1.6,2.6,.9,'#CDB8EC'],[-4.6,3.4,2.4,.8,'#D3C0EF'],[.6,4.6,3,.8,'#CDB8EC']])S.cyl(1,1,.02,clay(c,{rough:1,rim:0}),[x,.012,z],{to:q,s:[a,1,b],cast:false});
  for(let i=0;i<34;i++){const x=(r()-.5)*17,z=-4.2+r()*10;if(Math.abs(x)<5.2&&z>-.4&&z<3.6)continue;const k=.14+r()*.22;if(i%3===0){const c=clay(['#F7A3C6','#8FD0F5','#FBE08C','#9FE6CC','#C3A2F5'][(i/3|0)%5],{rough:.25,env:1});for(const[a,h,l]of[[0,2.4,0],[.7,1.6,-.4],[-.7,1.5,.4]])S.cone(k*.62,k*h,c,[x+a*k,k*h*.45,z],{to:q,r:[0,0,l]})}else S.ball(1,clay(['#A996CC','#B7A6D8','#9A88C0'][i%3],{rough:1}),[x,k*.35,z],{to:q,s:[k*1.3,k*.7,k]})}K.bake(q)}
T.game('gem3d',{name:'반짝 보석 공방',en:'Jewel studio',max:5,look:{sky:['#8E7BD0','#E9C8EE','#FFEFF5'],shadow:12},
  build(g){B.base(g)},
  async play(g,lv){
    const old=saved();let bear,toto,rocks;
    /* 보석 셋: 모양은 모두 다르고 색도 모두 다름 */
    const ks=shuf([0,1,2,3,4]).slice(0,3),cs=shuf(COL.map((c,i)=>i)).slice(0,3);if(lv<=2&&!ks.includes(3)&&!ks.includes(4))ks[0]=3+(Math.random()*2|0);
    await B.scene(g,()=>{B.back(g,'cave',{z:-11,k:.62});C.ground(g,'#C3ABE3');cluster(g,-7.4,-3,1.5,['#F7A3C6','#C3A2F5']);cluster(g,7.5,-3.2,1.6,['#8FD0F5','#9FE6CC']);cluster(g,-3.2,-5,.9,['#FBE08C','#F7A3C6']);cluster(g,3.4,-5.2,.95,['#C3A2F5','#8FD0F5']);B.drift(g,'mote',{n:16});gemFloor(g);
      bear=C.animal(g,'bear',{at:[-5.9,0,-.6],s:1,ry:.4});const hat=S.group([0,.72,.05],bear.head);S.ball(1,clay('#FBD04E',{rough:.35}),[0,0,0],{to:hat,s:[.74,.46,.72]});S.cyl(.84,.84,.07,clay('#F4BE36'),[0,-.1,.06],{to:hat});S.ball(.17,clay('#FFFDE8',{glow:'#FFF3B8',glowI:.7}),[0,.12,.7],{to:hat});
      rocks=[-3.4,.1,3.6].map((x,i)=>{const o=S.group([x,0,1.2],g.scene),m=clay(['#9C8DB8','#A797C4','#9386B2'][i],{rough:1});o.half=[-1,1].map(s=>{const h=S.group([0,0,0],o);S.ball(1,m,[.42*s,.72,0],{to:h,s:[.72,.82,.78],r:[0,0,.2*s]});S.ball(1,m,[.75*s,.34,.32],{to:h,s:[.5,.42,.5]});return h});const c=COL[cs[i]][0];for(const[a,b]of[[-.3,1],[.25,.62],[.05,1.28]])crystal(o.half[a<0?0:1],[a,b,.66],.3,.09,c,[1.1,0,-a]);o.userData.mid=[0,.8,.6];o.i=i;g.upd.add((dt,t)=>{if(!o.open&&t%3<.02)g.puff('spark',[x,1.3,2.1],{n:2,size:.14,spread:.4})});return o})},{eye:[0,4.4,13.6],look:[0,2.5,0]});
    const left=rocks.slice(),gems=[];
    while(left.length){const n=rocks.length-left.length,h=await g.tap(left,{near:240,quiet:n>1,line:n?['또 콕! 무슨 보석일까?','Tap again! What gem?']:['돌이 반짝반짝! 콕 깨 볼까?','The rock is sparkling! Tap!']});left.splice(left.indexOf(h),1);h.open=true;
      snd.thud();g.squash(h,.12);await g.wait(.22);snd.fx('crack',{v:.7});g.puff('smoke',h,{n:5,size:.24});h.half.forEach((q,j)=>{const s=j?1:-1;g.tw(q.position,{x:.95*s,y:-.1},.45,'out');g.tw(q.rotation,{z:-.75*s},.45,'out')});g.wait(.5).then(()=>gone(g,h.half));
      const o=gem(ks[h.i],null,.62);o.c=cs[h.i];o.position.set(h.position.x,.7,1.5);g.add(o);g.pop(o);await g.fly(o,[h.position.x,2,2.4],.55,.5);g.tw(o.scale,{x:1.35,y:1.35,z:1.35},.3);snd.sparkle();g.say(KINDS[o.k][0]+' 보석!','A '+KINDS[o.k][1]+' gem!');const y0=o.position.y,f=h.i;g.upd.add((dt,t)=>{if(!o.hold){o.position.y=y0+Math.sin(t*1.8+f)*.1;o.rotation.y=Math.sin(t*1.3+f)*.4}});gems.push(o);bear.hop(1,.3);await g.wait(.85)}
    if(lv>=3){const r=Math.random()*3|0;await K.ask(g,gems,r,[KINDS[gems[r].k][0]+' 보석은 어디 있지?','Where is the '+KINDS[gems[r].k][1]+' gem?'],{near:170})}
    bear.mood('happy');await g.tell('흙이 묻었네. 공방에서 닦아 주자!','A bit dusty. Let us polish them!',1.3);

    /* 공방: 닦기 */
    let tray;const G=gems.map(o=>[o.k,o.c]);let board;
    await B.scene(g,()=>{if(M.TUNE)M.TUNE.at('castle');C.room(g,{stripe:['#F6E3F2','#EFD6EC'],lower:'#CDB4E8',lowerH:1.5,floor:['#EBCDA8','#E3C29B'],z:-4.4});C.windowBox(g.scene,[-3.1,4.75,-4.2],{w:2.8,h:2.5,curtain:'#F7B3CB'});K.bake(C.garland(g.scene,{y:8.1,lamp:1,n:21,dip:3}));
      const sh=C.shelf(g.scene,[2.5,3.75,-3.9],3.8);[0,3,5].forEach((c,i)=>{S.cyl(.4,.36,.62,clay('#F4FBFF',{alpha:.45,rough:.08,env:1.6}),[-1.2+i*1.2,.4,0],{to:sh});for(let j=0;j<5;j++){const q=gem((i+j)%5,(c+j)%7,.15);q.position.set(-1.2+i*1.2+(j%3-1)*.17,.22+(j>2?.24:0),.1);sh.add(q)}});
      S.box(13,.4,4.2,clay('#FFF7F0'),[0,.75,1.6],{to:g.scene,round:.14});S.box(12.4,1,3.4,clay('#D9BDE8'),[0,.2,1.5],{to:g.scene,round:.1});
      toto=C.animal(g,'bunny',{at:[-5.4,.2,-1.1],s:1,ry:.4});tray=S.group([0,1.02,2],g.scene);S.cyl(3.3,3.4,.16,clay('#F6CB5C',{rough:.25,metal:.3,env:1.2}),[0,0,0],{to:tray,s:[1,1,.48]});S.cyl(3.1,3.1,.18,clay('#8E6CC9',{rough:1}),[0,.03,0],{to:tray,s:[1,1,.46]});
      gems.length=0;G.forEach(([k,c],i)=>{const o=gem(k,null,.78);o.c=c;o.position.set(-1.95+i*1.95,1.75,2.3);o.rotation.x=-.45;g.scene.add(o);gems.push(o)})},{eye:[0,5.4,11.6],look:[0,2.5,0]});
    const cl=new TH.Group();for(let i=0;i<5;i++)S.ball(1,C.fab('h#F9B9CC'),[(i-2)*.24,Math.sin(i*2)*.06,Math.cos(i*1.7)*.1],{to:cl,s:[.3,.15,.42]});cl.position.set(4.3,1.3,3);g.add(cl);g.pop(cl);
    /* 보석은 하나씩: 손이 닿은 그 보석만 닦입니다 */let sh=0;await g.rub(gems,1.7,{time:1.9,tool:cl,toolOff:[0,.1,.65],radius:.7,line:['보석을 하나씩 쓱쓱 닦아 주자!','Rub the gems, one by one!'],on:q=>{snd.squish();g.puff('spark',q,{n:1,size:.15})},each:o=>{polish(o);snd.sparkle();g.squash(o,.18);g.puff('star',o,{n:8,size:.18,spread:.7});M.tone([659,784,988][sh++],.4,'triangle',.12);if(sh<3)g.say(['반짝! 이제 옆에 있는 보석!','반짝반짝! 하나 남았네!'][sh-1],['Shiny! Now the next one!','So shiny! One more!'][sh-1])}});
    gone(g,[cl]);toto.mood('wow');await g.tell('우와! 눈부시게 반짝여!','Wow! So shiny!',1.1);toto.mood('happy');
    gems.forEach((o,i)=>{g.tw(o.scale,{x:.7,y:.7,z:.7},.4);g.fly(o,[4.9,1.55+i*1.25,.7],.5,.6)});g.tw(tray.position,{z:3.3,y:1},.4);

    /* 구슬 꿰기: 벨벳 판 위에 여섯 자리 + 가운데 */
    board=S.group([0,3.9,-.9],g.scene);S.box(6.6,4.7,.3,clay('#F6CB5C',{rough:.25,metal:.3,env:1.2}),[0,0,-.12],{to:board,round:.3});S.box(6.2,4.3,.3,clay('#5E4A9C',{rough:1}),[0,0,0],{to:board,round:.24});g.pop(board);g.view([0,5.2,12.6],[0,3.1,0],.7);
    const pos=i=>{const t=(i<3?i-3:i-2)*.36;return[Math.sin(t)*2.75,1.75-Math.cos(t)*2.55,.3]},line=clay('#F6CB5C',{rough:.25,metal:.3,env:1.2});for(let i=0;i<=30;i++){const t=(i/30*2-1)*1.5;S.ball(.05,line,[Math.sin(t)*2.75,1.75-Math.cos(t)*2.55,.22],{to:board,cast:false})}
    const spot=[0,1,2,3,4,5].map(i=>{const q=S.ring(.4,.045,clay('#B9A3EC',{rim:0}),pos(i),{to:board,cast:false});return q}),beads=Array(6).fill(null),name=q=>lv===5?[KINDS[q[0]][0],KINDS[q[0]][1]]:[COL[q[1]][1],COL[q[1]][2]];
    const put=async(o,i,q)=>{beads[i]=q;const w=board.localToWorld(new V3(...pos(i)));w.z+=.12;await g.fly(o,w,.42,.6);board.attach(o);snd.plop();g.squash(o,.14);g.puff('spark',o,{n:5,size:.14,spread:.4});spot[i].visible=false};
    const mk=(q,p,r=.52)=>{const o=gem(q[0],q[1],r);o.position.set(...p);o.q=q;g.add(o);g.pop(o);return o},TX=(j,n)=>[(j-(n-1)/2)*2.3,1.75,3.7];
    if(lv===1){const all=shuf(COL.map((c,i)=>i));for(let r=0;r<3;r++){const it=[0,1,2,3].map(j=>mk([[0,3,4][(j+r)%3],all[(j+r*2)%7]],TX(j,4),.62)),h=await g.tap(it,{near:170,quiet:r>1,hint:it[1],line:r?['또 하나 골라 봐!','Pick one more!']:['어떤 구슬을 꿸까?','Which bead?']});gone(g,it.filter(o=>o!==h));g.say(...name(h.q));const tw=mk(h.q,h.position.toArray(),.52);g.tw(h.scale,{x:.84,y:.84,z:.84},.2);await Promise.all([put(h,r,h.q),put(tw,5-r,h.q)]);await g.wait(.35)}}
    else{const a=shuf([0,1,2,3,4,5,6]).slice(0,3),z=shuf([0,1,3,4]),A=lv===5?[z[0],a[0]]:[0,a[0]],D=lv===5?[z[1],a[0]]:[0,a[1]],E=[0,a[2]],pat={2:[A,D],3:[A,D,E],4:[A,A,D],5:[A,D]}[lv]||[A,D],full=[0,1,2,3,4,5].map(i=>pat[i%pat.length]);
      /* 구슬 네 개는 아이가 하나씩 콕 해서 꿰기 */const bd=[0,1,2,3].map(i=>mk(full[i],[-2.7+i*1.8,1.75,3.7],.6));for(let i=0;i<4;i++){const o=bd[i];await g.tap([o],{near:200,quiet:i>0,line:['차례차례 구슬을 꿰어 볼까?','Let us string the beads!']});g.tw(o.scale,{x:.85,y:.85,z:.85},.2);g.say(name(full[i])[0]+'!',name(full[i])[1]+'!');M.tone([523,587,659,784][i],.3,'triangle',.13);await put(o,i,full[i])}
      for(let i=4;i<6;i++){const alt=[...new Set([A,D,...(lv===3?[E]:[])])],it=shuf(alt).map((q,j)=>mk(q,TX(j,alt.length),.66)),r=it.findIndex(o=>o.q===full[i]);spot[i].material=clay('#FFE79A',{glow:'#FFE08A',glowI:.6,rim:0});it.forEach(o=>o.it=[name(o.q)[0]+'!',name(o.q)[1]+'!']);await K.ask(g,it,r,lv===5?['다음은 무슨 모양일까?','What shape comes next?']:['다음은 무슨 색일까?','What color comes next?'],{near:190});g.say('맞아! '+name(full[i])[0]+'!','Yes! '+name(full[i])[1]+'!');gone(g,it.filter((o,j)=>j!==r));g.tw(it[r].scale,{x:.79,y:.79,z:.79},.2);await put(it[r],i,full[i]);await g.wait(.6)}}
    /* 가운데에는 동굴에서 찾은 보석 */
    gems.forEach((o,i)=>{o.hold=1;g.tw(o.scale,{x:1,y:1,z:1},.4);g.fly(o,[-2.7+i*2.7,1.9,3.6],.5,.7)});await g.wait(.55);const pd=await g.tap(gems,{near:210,hint:gems[1],line:['가운데엔 어떤 보석이 좋을까?','Which gem for the middle?']});gone(g,gems.filter(o=>o!==pd));g.say(COL[pd.c][1]+' '+KINDS[pd.k][0]+'!',COL[pd.c][2]+' '+KINDS[pd.k][1]+'!');
    const w=board.localToWorld(new V3(0,-1.25,.42));await g.fly(pd,w,.5,.9);board.attach(pd);snd.up();g.puff('star',pd,{n:10,size:.2,spread:.9});g.squash(board,.05);const spec={b:beads,p:[pd.k,pd.c]};try{M.store.set(KEY,spec)}catch(e){}
    toto.clap();await g.tell('목걸이 완성! 공주님께 드리자!','The necklace is done! For the princess!',1.6);

    /* 공주에게 */
    let d,nk;await B.scene(g,()=>{B.back(g,'hall',{k:M.PIC&&M.PIC.hall?.76:1});B.floor(g,'#F6DDE8','#E9C6DB');B.rays(g,4,'#FFF1C8',{fan:1,a:.2,gap:3});
      d=P3.sockets(C.doll(g,{at:[.4,0,.4],s:1.75,eye:'#7A5BB5'}));if(d.slip)d.slip.visible=false;const L=P3.DRESS.slice(-6);P3.wear(d.q,'hair',P3.HAIR[0],['#A8643C','#6B4630','#E0B060'][Math.random()*3|0]);P3.wear(d.q,'dress',L[Math.random()*L.length|0]);P3.wear(d.q,'shoes',P3.SHOES[0]);P3.wear(d.q,'crown',P3.CROWN[6]);d.mood('happy');
      toto=C.animal(g,'bunny',{at:[-3.6,0,1.4],s:.95,ry:.4});bear=C.animal(g,'bear',{at:[4.9,0,.6],s:.95,ry:-.4});toto.look=bear.look=d.head;
      nk=S.group([-1.5,3.1,2.9],g.scene);for(let i=0;i<=22;i++){const t=(i/22*2-1)*1.6;S.ball(.032,line,[Math.sin(t)*.72,.35-Math.cos(t)*.68,0],{to:nk,cast:false})}spec.b.forEach((q,i)=>{const t=(i<3?i-3:i-2)*.38,o=gem(q[0],q[1],.15);o.position.set(Math.sin(t)*.72,.35-Math.cos(t)*.68,.05);nk.add(o)});const o=gem(spec.p[0],spec.p[1],.3);o.position.set(0,-.55,.1);nk.add(o);nk.userData.mid=[0,0,.2];g.upd.add((dt,t)=>{nk.rotation.z=Math.sin(t*2)*.08})},{eye:[0,4.7,12.4],look:[0,2.9,0]});
    await g.tap([nk,d.root],{hint:nk,near:320,line:['목걸이를 걸어 주자! 콕!','Put on the necklace! Tap!']});await g.fly(nk,d.bodyG.localToWorld(new V3(0,2.1,.5)),.6,.9);g.scene.remove(nk);wear(d,spec);g.pop(d.neck);snd.sparkle();g.puff('spark',d.neck,{n:1,size:.01});g.puff('star',d.bodyG.localToWorld(new V3(0,2,.5)),{n:12,size:.2,spread:1});d.mood('wow');g.view([.3,4.3,7.4],[.3,3.5,0],1);await g.wait(1.3);d.mood('happy');await g.tell('정말 예뻐! 고마워!','So pretty! Thank you!',1.7);
    await g.tap([d.root,toto.root,bear.root],{hint:new V3(1.6,1.4,2),near:500,line:['반짝반짝! 빙글 돌아 볼까?','Sparkle! Shall we twirl?']});g.view([0,4.7,12.4],[0,2.9,0],.7);d.spin(1);snd.up();toto.dance(true);bear.dance(true);for(let i=0;i<6;i++)g.wait(i*.22).then(()=>g.puff('spark',[.4+Math.sin(i*2)*1.6,2+i*.5,1.4],{n:6,size:.2,spread:.8}));g.joy(new V3(.4,5.4,1));await g.tell('보석처럼 반짝이는 하루야!','What a sparkly day!',2.8)}
});
M.S11={gem,wear,saved,KINDS,COL,crystal,cut};
})();
