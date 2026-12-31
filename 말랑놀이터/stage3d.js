/* 말랑 놀이터 3D 무대 (ML.T3) — 태블릿 가로 화면에서 쓰는 진짜 3D 무대 하나.
   화면 하나(canvas)를 놀이마다 옮겨 쓰고, 놀이는 async 대본으로 씁니다.
     T3.game(id, {name, en, max, look, build(G), play(G, level)})
   대본에서 쓰는 손동작 네 가지: G.tap(콕) · G.rub(쓱쓱) · G.drag(끌어다 놓기) · G.hold(꾹)
   손동작마다 안내 손이 저절로 붙고, 가까이만 만져도 인정합니다. 실패는 없습니다.
   세로 휴대폰이거나 3D가 안 되는 기기에서는 켜지지 않고 예전 그림판이 그대로 나옵니다. */
(()=>{
'use strict';
const M=window.ML,TH=window.THREE;if(!M||!TH)return;
const V3=TH.Vector3,PI=Math.PI,TAU=PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const E={
  lin:t=>t,io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out:t=>1-Math.pow(1-t,3),in:t=>t*t*t,
  back:t=>1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2),
  bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375}
};

/* ---------- can we? ---------- */
let glOK=null;
function supported(){
  if(glOK!==null)return glOK;
  try{const c=document.createElement('canvas');glOK=!!(c.getContext('webgl2'))}catch(e){glOK=false}
  return glOK;
}
const forced=(()=>{try{return new URLSearchParams(location.search).get('v')}catch(e){return null}})();   // ?v=2d / ?v=3d (시험용)
const on=()=>forced==='2d'?false:supported()&&(forced==='3d'||innerWidth>innerHeight);

/* ---------- renderer (made on first use) ---------- */
let R=null,canvas=null,ENV=null,G=null,raf=0,last=0,ratio=1,slow=0,host=null;
const ray=new TH.Raycaster(),tmpA=new V3(),tmpB=new V3(),tmp2=new TH.Vector2();
function init(){
  if(R)return R;
  canvas=document.createElement('canvas');canvas.className='t3-cv';
  R=new TH.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.outputColorSpace=TH.SRGBColorSpace;R.toneMapping=TH.NeutralToneMapping;R.toneMappingExposure=1;
  R.shadowMap.enabled=true;R.shadowMap.type=TH.PCFShadowMap;
  ratio=M.__t3Ratio||Math.min(window.devicePixelRatio||1,1.75);R.setPixelRatio(ratio);
  const pm=new TH.PMREMGenerator(R),re=new TH.RoomEnvironment();ENV=pm.fromScene(re,.05).texture;pm.dispose();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(M.current()!=='home')M.go('home')});
  bindInput();
  return R;
}
function size(){
  if(!R||!host)return;const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;
  R.setSize(w,h,false);if(G){G.vw=w;G.vh=h;G.cam.aspect=w/h;fitFov();G.cam.updateProjectionMatrix()}
}
/* the scenes are composed for 4:3 ~ 16:10; a narrower window gets a wider lens so nothing falls off the sides */
function fitFov(){const a=G.cam.aspect,base=G.fov||32,want=1.38;G.cam.fov=a>=want?base:2*Math.atan(Math.tan(base*PI/360)*want/a)*180/PI}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,80)});

/* ---------- materials: soft clay with a light rim (cached by colour) ---------- */
const MATS=new Map();
function rim(m,amt){
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    `float rimF=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);outgoingLight+=diffuseColor.rgb*rimF*${amt.toFixed(2)};\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'rim'+amt.toFixed(2);return m;
}
function clay(color,o={}){
  const key=o.own?null:color+JSON.stringify(o);if(key&&MATS.has(key))return MATS.get(key);
  const m=new TH.MeshStandardMaterial({color,roughness:o.rough==null?.62:o.rough,metalness:o.metal||0,envMapIntensity:o.env==null?.55:o.env,
    transparent:o.alpha!=null&&o.alpha<1,opacity:o.alpha==null?1:o.alpha,side:o.side||TH.FrontSide,emissive:o.glow||0,emissiveIntensity:o.glowI==null?1:o.glowI,map:o.map||null,depthWrite:!(o.alpha<.6)});
  rim(m,o.rim==null?.42:o.rim);if(key)MATS.set(key,m);return m;
}
const TU={value:0};   // one clock for all twinkling cloth
const TEX=new Map();
function tex(key,w,h,draw,rx=1,ry=1){
  const k=key+rx+','+ry;if(TEX.has(k))return TEX.get(k);
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=TH.RepeatWrapping;t.repeat.set(rx,ry);TEX.set(k,t);return t;
}

/* ---------- shapes ---------- */
const GEO=new Map(),geo=(k,f)=>{let g=GEO.get(k);if(!g){g=f();g.userData.keep=true;GEO.set(k,g)}return g};
function mesh(g,m,p,o={}){
  const x=new TH.Mesh(g,typeof m==='object'?m:clay(m,o.mat||{}));if(p)x.position.set(p[0],p[1],p[2]);
  if(o.s)Array.isArray(o.s)?x.scale.set(...o.s):x.scale.setScalar(o.s);if(o.r)x.rotation.set(...o.r);
  x.castShadow=o.cast!==false;x.receiveShadow=o.recv!==false;if(o.to)o.to.add(x);return x;
}
const big=(r,o)=>{const s=o&&o.s;return r*(s?(Array.isArray(s)?Math.max(...s):s):1)>.24};
const S={
  ball:(r,m,p,o)=>mesh(big(r,o)?geo('b',()=>new TH.SphereGeometry(1,30,20)):geo('bs',()=>new TH.SphereGeometry(1,14,10)),m,p,Object.assign({},o,{s:o&&o.s?(Array.isArray(o.s)?o.s.map(v=>v*r):o.s*r):r})),
  caps:(r,l,m,p,o)=>mesh(geo('c'+r+','+l,()=>new TH.CapsuleGeometry(r,l,5,r>.15?18:10)),m,p,o),
  box:(w,h,d,m,p,o={})=>{const rr=Math.min(o.round==null?.12:o.round,w/2.01,h/2.01,d/2.01);return mesh(geo(`x${w},${h},${d},${rr}`,()=>new TH.RoundedBoxGeometry(w,h,d,3,rr)),m,p,o)},
  cyl:(r1,r2,h,m,p,o)=>mesh(geo(`y${r1},${r2},${h}`,()=>new TH.CylinderGeometry(r1,r2,h,40)),m,p,o),
  cone:(r,h,m,p,o)=>mesh(geo(`k${r},${h}`,()=>new TH.ConeGeometry(r,h,36)),m,p,o),
  ring:(r,t,m,p,o)=>mesh(geo(`t${r},${t}`,()=>new TH.TorusGeometry(r,t,r>.5?12:8,r>.5?44:22)),m,p,o),
  arc:(r,t,a,m,p,o)=>mesh(geo(`a${r},${t},${a}`,()=>new TH.TorusGeometry(r,t,6,16,a)),m,p,o),
  lathe:(key,pts,m,p,o)=>{if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();return mesh(geo('l'+key,()=>new TH.LatheGeometry(pts.map(q=>new TH.Vector2(q[0],q[1])),40)),m,p,o)},
  /* flat cookie-like shape with round edges */
  cookie:(key,draw,depth,m,p,o)=>mesh(geo('e'+key+depth,()=>{const s=new TH.Shape();draw(s);const g=new TH.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:4,curveSegments:20});g.translate(0,0,-depth/2);return g}),m,p,o),
  tube:(pts,r,m,o)=>mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts.map(q=>new V3(...q))),28,r,10),m,null,o),
  /* a lock of hair: a tube that is flat, thick in the middle and pointed at the end. r = widest half width */
  lock:(pts,r,m,o={})=>{const n=o.n||16,k=8,c=new TH.CatmullRomCurve3(pts.map(q=>new V3(...q))),g=new TH.TubeGeometry(c,n,1,k),a=g.attributes.position,uv=g.attributes.uv,p=new V3(),v=new V3(),out=new V3(),root=o.root==null?.55:o.root,tip=o.tip==null?.06:o.tip;
    for(let i=0;i<=n;i++){const t=i/n;c.getPointAt(t,p);const f=r*(t<.45?root+(1-root)*Math.sin(t/.45*Math.PI/2):tip+(1-tip)*Math.cos((t-.45)/.55*Math.PI/2));out.set(p.x,0,p.z).normalize();for(let j=0;j<=k;j++){const q=i*(k+1)+j;v.set(a.getX(q),a.getY(q),a.getZ(q)).sub(p);const d=v.dot(out);v.addScaledVector(out,-d*(1-(o.flat||.55)));v.multiplyScalar(f);a.setXYZ(q,p.x+v.x,p.y+v.y,p.z+v.z);uv.setXY(q,j/k,t)}}
    g.computeVertexNormals();return mesh(g,m,null,o)},
  /* a skirt with soft folds: like a lathe, but the cloth waves more and more towards the hem */
  pleat:(key,pts,m,p,o={})=>mesh(geo('pl'+key,()=>{if(pts[0][1]>pts[pts.length-1][1])pts=pts.slice().reverse();const N=132,c=new TH.CatmullRomCurve3(pts.map(q=>new V3(q[0],q[1],0))),K=26,g=new TH.LatheGeometry(c.getPoints(K).map(q=>new TH.Vector2(Math.max(.001,q.x),q.y)),N),a=g.attributes.position,lo=pts[0][1],hi=pts[pts.length-1][1],F=o.folds||13;
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r0=Math.hypot(x,z),op=o.open?o.open(y):0,ph=op+(Math.atan2(x,z)+Math.PI*2)%(Math.PI*2)*(1-op/Math.PI)+((i/(K+1)|0)===N?(Math.PI*2-op*2):0),th=Math.PI/2-ph,k=Math.pow(Math.max(0,(hi-y)/(hi-lo)),1.15),w=1+k*(o.amp||.06)*(Math.cos(th*F)+.35*Math.cos(th*F*2+1.1)*.6);a.setXYZ(i,Math.sin(ph)*r0*w,y+k*k*.035*Math.cos(th*F),Math.cos(ph)*r0*w)}
    g.computeVertexNormals();return g}),m,p,o),
  group:(p,to)=>{const g=new TH.Group();if(p)g.position.set(...p);if(to)to.add(g);return g}
};
const SHAPE={
  heart(s,k=1){s.moveTo(0,-.9*k);s.bezierCurveTo(-1.5*k,.1*k,-.9*k,1.15*k,0,.45*k);s.bezierCurveTo(.9*k,1.15*k,1.5*k,.1*k,0,-.9*k)},
  star(s,k=1){for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=(i%2?.5:1)*k;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath()},
  tri(s,k=1){s.moveTo(-.95*k,-.75*k);s.lineTo(.95*k,-.75*k);s.lineTo(0,.95*k);s.closePath()},
  square(s,k=1){const a=.8*k;s.moveTo(-a,-a);s.lineTo(a,-a);s.lineTo(a,a);s.lineTo(-a,a);s.closePath()},
  circle(s,k=1){s.absarc(0,0,.92*k,0,TAU)},
  flower(s,k=1){for(let i=0;i<=60;i++){const a=i/60*TAU,r=(.72+.24*Math.cos(a*5))*k;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}},
  moon(s,k=1){s.absarc(0,0,.95*k,PI*.28,PI*1.72,false);s.absarc(.42*k,0,.72*k,PI*1.6,PI*.4,true)}
};

/* ---------- sounds that fit the hand ---------- */
const snd=(()=>{
  let buf=null;const ok=()=>M.S.sound&&M.actx();
  function noise(d,f,q,v,to,type='bandpass'){const a=ok();if(!a)return;if(!buf){buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const b=buf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}
    const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;s.buffer=buf;s.loop=true;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.04,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t,Math.random());s.stop(t+d+.05)}
  function slide(f1,f2,d,v,type='sine'){const a=ok();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05)}
  let lt={};const gap=(k,ms,f)=>{const n=performance.now();if(n-(lt[k]||0)<ms)return;lt[k]=n;f()};
  return{noise,slide,fx(){},roll(){},
    squish:()=>gap('sq',150,()=>{slide(260+Math.random()*90,150,.14,.12);noise(.1,700,1,.05)}),
    bubble:()=>gap('bu',90,()=>slide(420+Math.random()*500,900+Math.random()*700,.08,.07)),
    water:()=>gap('wa',150,()=>noise(.3,1700,.6,.06,1200)),
    wind:()=>gap('wi',220,()=>noise(.4,500,.8,.07,750)),
    plop:()=>slide(500,180,.16,.2),up:()=>slide(300,720,.22,.13),whoosh:()=>noise(.35,400,1,.1,1800),
    thud:()=>slide(150,70,.16,.28),giggle:()=>[0,.1,.2,.3].forEach((d,i)=>M.tone(620+(i%2)*120+i*20,.09,'triangle',.09,d)),
    munch:()=>[0,.18,.36].forEach(d=>setTimeout(()=>noise(.09,1000,1.2,.13),d*1000)),
    oh:()=>slide(420,330,.22,.09,'triangle'),sparkle:()=>[1047,1319,1568,2093].forEach((f,i)=>M.tone(f,.28,'sine',.06,i*.07))};
})();

/* ---------- a stage for one visit; leaving throws it away and every pending wait dies with it ---------- */
function newStage(look={}){
  const scene=new TH.Scene();
  const sky=look.sky||['#CFE6EE','#F7F0E4'];
  scene.background=tex('sky'+sky.join(),8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);sky.forEach((s,i)=>g.addColorStop(i/(sky.length-1),s));c.fillStyle=g;c.fillRect(0,0,w,h)});
  scene.environment=ENV;scene.environmentIntensity=look.env==null?.42:look.env;
  if(look.fog)scene.fog=new TH.Fog(look.fog,look.fogNear||26,look.fogFar||60);
  const hemi=new TH.HemisphereLight(look.top||0xffffff,look.ground||0xE8CDB0,look.hemi||1.0);scene.add(hemi);
  const sun=new TH.DirectionalLight(look.sun||0xFFF3E0,look.sunI||1.75);sun.position.set(...(look.sunAt||[-5,11,8]));sun.castShadow=true;
  const sw=look.shadow||9;Object.assign(sun.shadow.camera,{left:-sw,right:sw,top:sw,bottom:-sw,near:1,far:40});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=5;scene.add(sun,sun.target);
  const cam=new TH.PerspectiveCamera(32,1.4,.1,120);
  const g={scene,cam,sun,hemi,fov:look.fov||32,alive:true,t:0,tweens:new Set(),upd:new Set(),live:[],step:null,free:true,round:0,timers:new Set(),camPos:new V3(0,4,13),camLook:new V3(0,2,0),fit:1,sx:0,sy:0,snap:6,sway:look.sway==null?1:look.sway,shake:0};
  g.add=o=>{scene.add(o);return o};
  g.never=new Promise(()=>{});
  g.wait=s=>new Promise(r=>{const h={left:s,f:r};g.timers.add(h)});
  g.every=f=>{g.upd.add(f);return()=>g.upd.delete(f)};
  /* tween any numeric props: tw(obj.position,{y:2},.4,'out') */
  g.tw=(o,to,d=.5,e='io',delay=0)=>new Promise(r=>{
    for(const w of g.tweens)if(w.o===o)for(const k in to)delete w.to[k];
    g.tweens.add({o,to:Object.assign({},to),from:null,d:Math.max(.001,d),e:E[e]||E.io,t:-delay,r});
  });
  g.pop=(o,s=1,d=.45)=>{o.visible=true;o.scale.setScalar(.001);return g.tw(o.scale,{x:s,y:s,z:s},d,'back')};
  /* 통통: 늘 지금 크기로 돌아감(예전에는 처음 크기를 기억해서, 자란 눈덩이가 다시 작아졌음). 커지거나 사라지는 중이면 그 끝 크기를 따르고, 도중에 다른 움직임이 크기를 바꾸면 물러남 */
  const sqz=new Map();g.squash=(o,k=.18)=>{const s=o.scale,q=sqz.get(o),pend=[...g.tweens].find(w=>w.o===s&&'x'in w.to&&'y'in w.to);let b;if(q&&(!pend||pend===q.w))b=q.b;else if(pend)b=new V3(pend.to.x,pend.to.y,'z'in pend.to?pend.to.z:s.z);else b=s.clone();if(b.x<.02)return Promise.resolve();
    const me={b,w:null},go=(to,d,e)=>{const r=g.tw(s,to,d,e);me.w=[...g.tweens].pop();return r};sqz.set(o,me);if(!pend||q)s.copy(b);
    return go({x:b.x*(1+k),y:b.y*(1-k),z:b.z*(1+k)},.1,'out').then(()=>{if(sqz.get(o)!==me)return;if([...g.tweens].some(w=>w.o===s&&'x'in w.to)){sqz.delete(o);return}return go({x:b.x,y:b.y,z:b.z},.4,'back').then(()=>{if(sqz.get(o)===me)sqz.delete(o)})})};
  g.fly=(o,to,d=.6,h=1.2)=>{const a=o.position.clone(),b=to.isVector3?to.clone():new V3(...to),k={t:0};
    const stop=g.every(()=>{o.position.lerpVectors(a,b,k.t);o.position.y+=Math.sin(k.t*PI)*h});return g.tw(k,{t:1},d,'io').then(()=>{stop();o.position.copy(b)})};
  g.view=(p,l,d=1.4)=>{if(d){const[f,x,y]=aimAt(g,p,l);g.vEnd=g.t+d;g.tw(g,{fit:f,sx:x,sy:y},d)}else{g.fit=1;g.sx=g.sy=0;g.snap=6;g.vEnd=0}if(!d){g.camPos.set(...p);g.camLook.set(...l);return Promise.resolve()}return Promise.all([g.tw(g.camPos,{x:p[0],y:p[1],z:p[2]},d),g.tw(g.camLook,{x:l[0],y:l[1],z:l[2]},d)])};
  g.world=(o,v=new V3())=>o.isVector3?v.copy(o):Array.isArray(o)?v.set(...o):o.getWorldPosition(v);
  g.screen=o=>{const v=g.world(o,tmpA).project(cam),r=canvas.getBoundingClientRect();return[(v.x+1)/2*r.width,(1-v.y)/2*r.height]};
  let saidN=0;g.say=(ko,en,q)=>{saidN++;M.say(ko,en||'',q)};
  /* 여러 개 가운데 하나를 골랐는데 놀이가 곧 말하지 않으면, 그 물건의 이름을 불러 줌(낱말 하나라도 더 듣게) */
  const nameOf=o=>{for(let p=o;p&&p!==g.scene;p=p.parent)if(p.userData&&p.userData.nm)return p.userData.nm;const s=new Set();o.traverse&&o.traverse(q=>{if(q.userData&&q.userData.nm)s.add(q.userData.nm)});return s.size===1?[...s][0]:null};
  g.called=(list,o)=>{if(list.length<2||o.noname)return h=>{};return h=>{const nm=nameOf(h);if(!nm)return;const n=saidN;g.wait(.22).then(()=>{if(g.alive&&saidN===n)g.say(nm[0]+'!',nm[1].replace(/^./,c=>c.toUpperCase())+'!')})}};
  /* say and leave time to hear it */
  const talking=()=>{try{return M.S.sound&&window.ML_VOICE&&ML_VOICE.speaking()}catch(e){return false}};g.talking=talking;
  /* 아이가 듣고 볼 틈: 글자 수만큼은 꼭 기다리고, 아직 말하는 중이면 조금 더(많아야 1.6초) */
  /* 말하고 잠깐 기다림. 아이가 화면을 콕 하면 바로 다음으로 넘어갑니다(빠르기는 아이가 정함) */
  g.tell=(ko,en,min)=>new Promise(res=>{M.say(ko,en||'');const t0=g.t,W=Math.max((min||0)*.68,Math.min(2.1,.55+ko.length*.075));let ok=false;const skip=()=>{if(g.t-t0>Math.max(.6,W*.4))fin()},fin=()=>{if(ok)return;ok=true;if(g.skip===skip)g.skip=null;res()};g.skip=skip;g.wait(W).then(async()=>{for(let i=0;i<9&&!ok&&talking();i++)await g.wait(.15);fin()})});
  addFX(g);addHands(g);if(M.SFX)M.SFX.stage(g);
  return g;
}

/* ---------- particles: soft little things, few and slow ---------- */
function addFX(g){
  const pool=[];
  const kinds={
    bubble:()=>S.ball(1,clay('#EAF7FF',{alpha:.5,rough:.08,env:1.6,rim:.9}),null,{cast:false}),
    foam:()=>S.ball(1,clay('#FFFFFF',{rough:.9}),null,{cast:false}),
    drop:()=>S.ball(1,clay('#9AD4F2',{alpha:.85,rough:.1,env:1.3}),null,{cast:false}),
    steam:()=>S.ball(1,clay('#FFFFFF',{alpha:.32,rough:1,rim:0}),null,{cast:false,recv:false}),
    smoke:()=>S.ball(1,clay('#C9C4CE',{alpha:.5,rough:1,rim:.1}),null,{cast:false,recv:false}),
    heart:()=>S.cookie('heart',s=>SHAPE.heart(s),.25,clay('#F48FA6'),null,{cast:false}),
    star:()=>S.cookie('star',s=>SHAPE.star(s),.25,clay('#F6CE62',{glow:'#6B4A00',glowI:.5}),null,{cast:false}),
    spark:()=>S.ball(1,new TH.MeshBasicMaterial({color:'#FFF3C4',transparent:true}),null,{cast:false,recv:false}),
    note:()=>{const n=new TH.Group(),m=clay('#B49BE6');S.ball(.7,m,[0,0,0],{to:n,s:[1,.8,.7],cast:false});S.cyl(.14,.14,2.2,m,[.6,1.1,0],{to:n,cast:false});S.box(.9,.3,.25,m,[.95,2.1,0],{to:n,cast:false});return n},
    leaf:()=>S.ball(1,clay('#9CCB8C'),null,{s:[1,.15,.6],cast:false}),
    flour:()=>S.ball(1,clay('#FFF9EE',{alpha:.7}),null,{cast:false})
  };
  g.puff=(kind,at,o={})=>{
    const n=o.n||6,p=g.world(at,new V3());
    for(let i=0;i<n;i++){
      let it=pool.find(x=>!x.on&&x.kind===kind);
      if(!it){if(pool.length>150)return;it={kind,m:kinds[kind](),v:new V3()};it.m.userData.fx=1;pool.push(it);g.scene.add(it.m)}
      const sp=o.spread==null?.4:o.spread,vv=o.v||[0,1.2,0],vs=o.vs==null?.9:o.vs;
      it.on=true;it.m.visible=true;it.age=-(o.stagger||0)*i;it.life=(o.life||1.3)*(.8+Math.random()*.4);it.s=(o.size||.12)*(.6+Math.random()*.8);it.g=o.grav||0;it.grow=o.grow||0;it.spin=(Math.random()-.5)*2;
      it.m.position.set(p.x+(Math.random()-.5)*2*sp,p.y+(Math.random()-.5)*2*sp,p.z+(Math.random()-.5)*2*sp*(o.flat==null?1:o.flat));
      it.v.set(vv[0]+(Math.random()-.5)*2*vs,vv[1]+(Math.random()-.5)*vs,vv[2]+(Math.random()-.5)*2*vs);it.floor=o.floor;it.m.scale.setScalar(.0001);
    }
  };
  g.upd.add(dt=>{for(const it of pool){if(!it.on)continue;it.age+=dt;if(it.age<0)continue;const k=it.age/it.life;if(k>=1){it.on=false;it.m.visible=false;continue}
    it.v.y-=it.g*dt;it.m.position.addScaledVector(it.v,dt);if(it.floor!=null&&it.m.position.y<it.floor){it.m.position.y=it.floor;it.v.multiplyScalar(.2)}
    const e=k<.2?E.out(k/.2):k>.7?1-(k-.7)/.3:1;it.m.scale.setScalar(Math.max(.0001,it.s*(1+it.grow*k)*e));if(it.kind==='heart'||it.kind==='star'||it.kind==='note')it.m.rotation.set(0,Math.sin(it.age*2+it.spin)*.6,it.spin*.2)}});
  g.joy=at=>{snd.sparkle();g.puff('star',at,{n:5,spread:.9,v:[0,1.3,.3],vs:1.1,size:.17,life:1.9,stagger:.07});g.puff('heart',at,{n:4,spread:.9,v:[0,1.1,.3],vs:1,size:.15,life:2,stagger:.1})};
}

/* ---------- hands ---------- */
let P=null;   // the one finger we follow
const SEEN={};   // 놀이마다 그 손놀림을 몇 번째 하는지(처음 한 번만 손이 일찍 나와 보여 줌)
const PICK=/골라|어떤|무슨|누구|누가|어느|뭐|무엇|제일/;
const HOW={tap:['여기를 콕 눌러 봐!','Tap right here!',/콕|눌러|누르|톡/],pick:['하나를 콕 골라 봐!','Tap the one you like!',/골라|콕|눌러/],hold:['여기를 꾹 눌러 봐!','Press and hold!',/꾹|눌러/],rub:['손가락으로 쓱쓱 문질러 봐!','Rub it with your finger!',/문질|쓱쓱|손가락/],stir:['손가락으로 빙글빙글 돌려 봐!','Go round and round!',/빙글|돌려/],cut:['손가락으로 쓱 그어 봐!','Swipe with your finger!',/그어|쓱|콕/],drag:['손가락으로 끌어다 놓아 봐!','Drag it over there!',/끌어|옮겨|콕/]};
const NEAR=140,NEAR3=110; // px: how close counts as touching (one thing / a choice of three)
const far=()=>G&&G.miss>=1?1.4:1;   // after a miss everything gets easier to reach (설계/3D/터치상담.md)
function toRay(x,y){const r=canvas.getBoundingClientRect();tmp2.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(tmp2,G.cam);return ray}
function under(list,x,y,near){near=(near||(list.length>2?NEAR3:NEAR))*far();
  const os=list.filter(o=>o&&o.parent&&vis(o));if(!os.length)return null;
  toRay(x,y);const h=ray.intersectObjects(os,true).find(q=>!q.object.userData.ghost);
  if(h){let o=h.object;while(o&&!os.includes(o))o=o.parent;if(o)return{o,p:h.point}}
  let best=null,bd=near;const r=canvas.getBoundingClientRect();
  for(const o of os){const c=G.screen(center(o)),d=Math.hypot(c[0]-(x-r.left),c[1]-(y-r.top));if(d<bd){bd=d;best=o}}
  return best?{o:best,p:center(best).clone(),near:true}:null;
}
const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
function center(o){if(o.isVector3)return o;const c=o.userData.mid;if(c)return o.localToWorld(tmpB.set(...c));return o.getWorldPosition(tmpB)}
/* the point on a plane facing the camera through `at` */
const pl=new TH.Plane(),nn=new V3();
function onPlane(x,y,at,flat){toRay(x,y);if(flat)pl.set(nn.set(0,1,0),-at.y);else{G.cam.getWorldDirection(nn).negate();pl.setFromNormalAndCoplanarPoint(nn,at)}return ray.ray.intersectPlane(pl,new V3())}

function bindInput(){
  canvas.addEventListener('pointerdown',e=>{if(!G)return;e.preventDefault();
    if(P){const w=innerWidth,h=innerHeight,ed=Math.min(e.clientX,e.clientY,w-e.clientX,h-e.clientY);if(ed<30&&performance.now()-P.last<400)return;const q=P;P=null;if(G.step&&G.step.up)G.step.up(q,true);if(G.onUp)G.onUp(q)}
    try{canvas.setPointerCapture(e.pointerId)}catch(_){}
    P={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),last:performance.now(),moved:0};G.hand.touch();G.idle=0;
    const s=G.step;let used=false;if(s&&G.t-s.t0<.3)used=true;                       // a hurried double tap must not skip the next step
    else if(!s&&G.skip){G.skip();loose(P)}
    else if(s&&s.down){used=s.down(P);if(!used&&!loose(P)){G.miss=(G.miss||0)+1;G.nud=G.t+.5;if(s.missed)s.missed(P,G.miss)}else if(!used)G.miss=(G.miss||0)+.34}
    else loose(P)});
  canvas.addEventListener('pointermove',e=>{if(!P||e.pointerId!==P.id||!G)return;P.moved+=Math.hypot(e.clientX-P.x,e.clientY-P.y);P.dx=e.clientX-P.x;P.dy=e.clientY-P.y;P.x=e.clientX;P.y=e.clientY;P.last=performance.now();G.idle=0;if(G.step&&G.step.move)G.step.move(P);if(G.onMove)G.onMove(P)});
  const up=e=>{if(!P||e.pointerId!==P.id)return;const q=P;P=null;if(!G)return;G.hand.release();if(G.step&&G.step.up)G.step.up(q);if(G.onUp)G.onUp(q)};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
}
/* touching anything that is not the task still answers: characters giggle, things wobble */
function loose(p){
  const h=under(G.live.map(l=>l.o),p.x,p.y,40);if(!h)return false;const l=G.live.find(q=>q.o===h.o);if(l){const n=performance.now();if(n-(l.last||0)<350)return true;l.last=n;l.f(h.p)}return true
}
function addHands(g){
  /* 시작 전에는 아무 안내도 하지 않음: 막이 걷히고, 카메라가 멈추고, 하던 말이 끝나야 ready */
  const VL=host.querySelector('.t3-veil');let vt=0,tk=0;
  const ready=()=>{const s=g.step;if(!s)return false;if(VL&&!VL.classList.contains('off')){vt=g.t;return false}if(g.t-vt<.7)return false;for(const w of g.tweens)if(w.o===g.camPos)return false;if(g.talking()){if(!tk)tk=g.t;if(g.t-tk<8)return false}else tk=0;return g.t-(s.t0||0)>.35};
  /* 기다리는 동안: 친구들이 할 일을 쳐다보고(g.eyeOn → cast3d actor), 손가락이 말할 때마다 한 친구가 가리킴 */
  let cq=0;const inTree=(o,r)=>{for(;o&&o.isObject3D;o=o.parent)if(o===r)return true;return false};
  const cue=()=>{const o=g.eyeObj;if(!o)return;const l=(g.actors||[]).filter(a=>a.canPoint()&&vis(a.root)&&inTree(a.root,g.scene)&&(()=>{const v=a.head.getWorldPosition(tmpB).project(g.cam);return Math.abs(v.x)<.95&&Math.abs(v.y)<1})());if(!l.length)return;
    l.sort((a,b)=>(b.kind==='bunny')-(a.kind==='bunny'));const a=l[cq++%l.length];if(!o.isVector3&&inTree(o,a.root))a.wave(2);else a.point(center(o))};
  g.hand=M.Guide.make(host,{say:M.say,late:true,hold:()=>!ready(),cue:()=>g.wait(.12).then(cue)});g.idle=0;g.eyeV=new V3();
  g.react=(o,f)=>{g.live.push({o,f:f||(()=>{snd.plop();g.squash(o)})});return o};
  g.unreact=o=>{g.live=g.live.filter(l=>l.o!==o)};
  const begin=(s)=>{g.step=s;s.t0=g.t;g.miss=Math.max(0,Math.floor((g.miss||0)-1));const L=s.line;
    const w=s.how||(s.drag?'drag':s.strokes?'cut':s.stir?'stir':s.many&&s.many()?'pick':s.type),H=HOW[w]||HOW.tap,key=g.id+w,n=SEEN[key]=(SEEN[key]||0)+1,told=!!(L&&H[2].test(L[0]));s.nth=n;
    const Q=L||(g.lastL&&g.lastL[2]===w?g.lastL:null);g.lastL=Q&&[Q[0],Q[1],w];   // 되풀이하는 단계(line 없음)에서는 바로 앞의 말을 다시 들려줌
    g.hand.start({type:'tap',kind:()=>s.drag||s.demoOn?'lead':s.type==='hold'?'hold':s.type==='rub'?'scrub':'tap',at:()=>handAt(s),ko:Q&&Q[0],en:Q&&Q[1],how:[H[0],H[1],told||!!(Q&&H[2].test(Q[0]))],after:()=>s.quiz?6000:n===1&&!s.tch?(told?1600:1000):2600});
    if(L&&!s.quiet)M.say(L[0],L[1]||'',g.talking())};   // 앞말이 아직 나오는 중이면 끊지 않고 이어서
  const end=()=>{g.step=null;g.hand.stop()};
  /* ===== 어디를 · 무엇을 · 어떻게 =====
     부모 말: 시작도 하기 전에 동그라미가 뜨면 방해됨 → 테두리와 어둡게 하기는 쓰지 않음.
     1 말이 끝나면 만질 물건이 스스로 통통(고르는 것은 물결처럼 차례로, 문제도 모두 똑같이) 2 가만히 있을 때만 손이 나와 시범
     3 물건을 들고 있는 동안에만 놓을 곳이 통통(물건이 없는 자리면 옅은 점선) 4 말로 한마디(HOW) */
  const FO=document.createElement('div');FO.className='gfoc';FO.innerHTML='<i></i>'.repeat(4);host.appendChild(FO);const FI=[...FO.querySelectorAll('i')],SZ=new WeakMap(),bv=new V3(),NO={dx:0,dy:0,w:130,h:130,none:1};
  const area=o=>{if(o.isVector3)return NO;let c=SZ.get(o);if(c&&g.t-c.t<.4&&g.t>=c.t)return c;const r=canvas.getBoundingClientRect();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    o.traverseVisible(m=>{if(!m.isMesh||m.userData.ghost||m.userData.nofoc||(m.material&&m.material.opacity<.08))return;const q=m.geometry;if(!q.boundingBox)q.computeBoundingBox();const b=q.boundingBox;for(let i=0;i<8;i++){bv.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(m.matrixWorld).project(g.cam);const x=(bv.x+1)/2*r.width,y=(1-bv.y)/2*r.height;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}});
    const p=g.screen(center(o));if(x1<x0||x1-x0>r.width*.8)c={dx:0,dy:0,w:x1<x0?130:210,h:x1<x0?130:210,none:1};else c={dx:(x0+x1)/2-p[0],dy:(y0+y1)/2-p[1],w:Math.max(96,Math.min(r.width*.6,(x1-x0)*1.1+22)),h:Math.max(96,Math.min(r.height*.7,(y1-y0)*1.08+22))};c.t=g.t;SZ.set(o,c);return c};
  const pickOf=s=>{const m=s.many&&s.many();return m&&m.length>1?m:null},turnOf=(s,m)=>m[Math.floor(Math.max(0,g.t-s.t0)/1.15)%m.length];
  const objAt=s=>{const m=!s.quiz&&pickOf(s);return m?turnOf(s,m):s.hintAt&&s.hintAt()};
  const handAt=s=>{if(s.demoOn){const c=g.screen(s.demo.T.getWorldPosition(tmpB));return c}const o=objAt(s);if(!o)return[-200,-200];const c=g.screen(center(o)),a=area(o);return[c[0]+a.dx*.6,c[1]+a.dy*.6+Math.max(0,a.h/2-75)*.45]};
  let BT=[];
  g.upd.add(()=>{const s=g.step,h=g.hand.state().on;g.tk=g.talking();g.eyeOn=null;if(g.eyeS!==s){g.eyeS=s;g.eyeObj=null}if(!s||P||g.idle<.6||!(h||(s.nth&&!s.quiz)))return;let o=null;try{o=objAt(s)}catch(e){}g.eyeObj=o||null;if(o&&(o.isVector3||vis(o)))g.eyeOn=g.eyeV.copy(center(o))});
  g.upd.add(dt=>{const s=g.step;let on=0;BT=[];
    if(s){const m=pickOf(s),ok=ready();if(P){s.tch=1;s.rd=0}else if(ok)s.rd=(s.rd||0)+dt;
      if(ok&&g.nud&&g.t>g.nud&&!P){g.nud=0;if(!s.quiz)g.hand.nudge()}
      const T=2.8,add=(o,d,t)=>{if(!o||o.isVector3||!vis(o)||BT.length>7)return;const a=area(o);if(a.none)return;const k=((t-d)%T)/.72;if(t<d||k<0||k>1)return;BT.push([o,Math.min(.1,17/Math.max(a.w,a.h))*Math.abs(Math.sin(k*Math.PI*2))*(1-k*.45)])};
      const held=P&&s.goals&&s.goals();
      if(held)held.slice(0,4).forEach((o,k)=>{add(o,k*.12,g.t%1e4+T);if((o.isVector3||area(o).none)&&on<FI.length&&(o.isVector3||vis(o))){const c=g.screen(center(o)),e=FI[on++];e.style.cssText=`display:block;left:${c[0].toFixed(1)}px;top:${c[1].toFixed(1)}px;width:130px;height:130px`}});
      else if(!P&&s.nth&&s.rd>0&&!s.demoOn){const t=s.rd;if(m)m.forEach((o,k)=>add(o,.1+k*.17,t));else if(s.demo&&vis(s.demo.T))add(s.demo.T,.1,t);else{add(s.hintAt&&s.hintAt(),.1,t);if(s.drag)add(s.goalAt&&s.goalAt(),.85,t)}}}
    for(let i=on;i<FI.length;i++)if(FI[i].style.display!=='none')FI[i].style.display='none'});
  /* 통통은 그리는 순간에만 크기를 키웠다가 되돌림: 놀이가 스스로 바꾸는 크기·자리와 부딪치지 않음 */
  const sv=[];g.beat=()=>{for(const o of g.ac||[]){const n=o.userData.ndg;if(n&&n.lengthSq()>1e-5&&o.parent===g.scene){sv.push([o,o.position.clone(),o.scale.clone()]);o.position.add(n)}}for(const[o,k]of BT){if(!o.parent||k<.002)continue;const c=o.parent.worldToLocal(center(o).clone());sv.push([o,o.position.clone(),o.scale.clone()]);o.position.sub(c).multiplyScalar(1+k).add(c);o.scale.multiplyScalar(1+k)}};
  g.unbeat=()=>{for(const[o,p,q]of sv){o.position.copy(p);o.scale.copy(q)}sv.length=0};
  /* 도구 시범: 제자리 → 문지를 곳으로 가서 쓱쓱(또는 빙글빙글) → 제자리 */
  g.upd.add(()=>{const s=g.step,D=s&&s.demo;if(!D)return;const T=D.T,ok=g.hand.state().on&&!P&&vis(T);
    if(!ok){if(s.demoOn){s.demoOn=false;if(T.position.distanceTo(D.last)<.02)T.position.copy(D.p0)}return}
    if(!s.demoOn){for(const w of g.tweens)if(w.o===T.position)return;s.demoOn=true;D.p0=T.position.clone();D.t=g.t;D.last=D.p0.clone()}
    const k=((g.t-D.t)%3.8)/3.8,c=center(D.o()),f=D.off,q=tmpA.set(c.x+f[0],c.y+f[1],c.z+f[2]),a=(k-.3)/.45*TAU*2;if(D.stir){q.x+=Math.cos(a)*D.r*.6;q.z+=Math.sin(a)*D.r*.6}else{q.x+=Math.sin(a)*D.r*.55;q.y+=Math.sin(a*.5)*D.r*.16}
    const e=k<.1?0:k<.3?E.io((k-.1)/.2):k<.75?1:k<.92?1-E.io((k-.75)/.17):0;T.position.lerpVectors(D.p0,q,e);D.last.copy(T.position)});
  g.upd.add(dt=>{g.idle+=dt;if(g.step&&g.step.hintAt&&g.hand.state().on)g.hand.place();
    if(g.step&&g.step.drag&&g.hand.state().on&&!P){const s=g.step,a=s.hintAt(),b=s.goalAt&&s.goalAt();if(a&&b){const c1=g.screen(center(a)),c2=g.screen(center(b)),k=(g.t%2.4)/2.4,q=k<.15?0:k>.8?1:E.io((k-.15)/.65);const el=host.querySelector('.ghand');if(el){el.style.left=lerp(c1[0],c2[0],q)+'px';el.style.top=lerp(c1[1],c2[1],q)+'px';el.style.setProperty('opacity',k>.93?'0':'')}}}});

  /* 콕: returns the touched object. o.keep: list to choose from; wrong touches just wobble */
  g.tap=(objs,o={})=>new Promise(res=>{const list=Array.isArray(objs)?objs:[objs],nm=g.called(list.slice(),o);const done=(h)=>{end();nm(h);M.SFX?M.SFX.act('t',o):snd.plop();res(h);return true};
    const free=!o.one&&list.length>1&&(!o.hint||PICK.test(o.line&&o.line[0]||''));begin({type:'tap',keep:o.frame,line:o.line,quiet:o.quiet,quiz:o.one&&list.length>1,many:()=>{if(!free&&!o.one)return null;const l=(o.among||list).filter(vis);return l.length>8?l.filter((x,i)=>i%Math.ceil(l.length/8)===0):l},pts:()=>list,hintAt:()=>o.hint||list.find(vis),down:p=>{const h=under(list,p.x,p.y,o.near);return h?done(h.o):false},missed:(p,n)=>{if(n>=3&&list.length===1)done(list[0])}})});
  /* 꾹: 손은 1초 안에 떼도 되고, 보글보글·지글지글은 눈으로 볼 만큼(o.time초) 이어집니다. 세 번 콕 해도 됩니다 */
  g.hold=(obj,sec,o={})=>new Promise(res=>{let k=0,want=0,down=false,over=false;const list=Array.isArray(obj)?obj:[obj];sec=Math.min(sec,1);const TM=Math.max(sec*.9,(o.time||2.3)*.62),lp=M.SFX&&M.SFX.during('h',o);
    const stop=g.every(dt=>{if(lp&&(down||k<want)&&!over)lp.on();if(down)want=Math.min(1,want+dt/sec*.7);if(k>=want){return}k=Math.min(want,k+dt/TM);o.on&&o.on(k,dt);if(k>=1&&!over){over=true;stop();end();o.off&&o.off();res()}});
    const press=()=>{down=true;want=Math.min(1,Math.max(want,k)+.36);o.press&&!press.n++&&o.press();return true};press.n=0;
    begin({type:'hold',line:o.line,pts:()=>list,hintAt:()=>o.hint||list[0],down:p=>under(list,p.x,p.y,o.near)?press():false,move:p=>{if(p.moved>40){p.moved=0;if(down)want=Math.min(1,want+.1)}},up:()=>{if(down){down=false;o.off&&o.off()}},missed:(p,n)=>{if(n>=3)press()}})});
  /* 쓱쓱: 아이 손이 움직인 만큼만 나아갑니다. 아무리 빨라도 o.time×.6초(기본 1.6)는 걸려서 바뀌는 모습이 보입니다.
     콕 한 번 = 도구가 스스로 조금(35%), 그 뒤에는 멈춰서 기다림. o.stir: 그릇 안에서 국자가 손을 따라 돌고, on 의 다섯째 값으로 돈 각도를 줌. 콕 = 한 바퀴 */
  g.rub=(obj,need,o={})=>new Promise(res=>{let done=0,down=false,lastP=null,over=false,bank=0,lastH=null;const list=Array.isArray(obj)?obj.slice():[obj],TM=(o.time||2.6)*.6,EA=o.each,pr=new Map();const lp=M.SFX&&M.SFX.during('r',o);let mv=0;const T=o.tool,home=T&&T.position.clone(),hr=T&&T.rotation.clone();
    const put=(p,snap)=>{if(!T)return;const f=o.toolOff||[0,.1,.55];tmpA.set(p.x+f[0],p.y+f[1],p.z+f[2]);if(snap)g.tw(T.position,{x:tmpA.x,y:tmpA.y,z:tmpA.z},.12,'out');else{for(const w of g.tweens)if(w.o===T.position)g.tweens.delete(w);T.position.copy(tmpA)}};
    const fin=()=>{if(over)return;over=true;stop();down=false;if(own&&o.keepTool)T.rotation.z=hr.z;if(T&&!o.keepTool){g.tw(T.position,{x:home.x,y:home.y,z:home.z},.5);g.tw(T.rotation,{x:hr.x,y:hr.y,z:hr.z},.5)}o.off&&o.off();end();res()};
    /* 나아갈 때마다 음이 하나씩 올라가고, 3분의 1마다 반짝하며 통통 (o.plain 이면 놀이가 스스로 함) */
    const NT=[523,587,659,784,880,1047,1175,1319],cheer=(a,b,q,ob)=>{if(o.plain||b<=a)return;const i=Math.floor(a*8),j=Math.floor(b*8);if(j>i)M.tone(NT[Math.min(7,j-1)],.22,'sine',.055);if(b<1&&Math.floor(b*3)>Math.floor(a*3)){g.puff('star',q,{n:3,size:.13,spread:.35,v:[0,1.6,.5]});if(ob&&ob!==T&&!o.still)g.squash(ob,.035)}};
    let tl=0,tx=T?T.position.x:0,own=T&&!o.stir&&!o.plain,rz=T?T.rotation.z:0;
    const lean=dt=>{if(!own||!down)return;if(Math.abs(T.rotation.z-rz)>1e-4){own=false;return}const v=(T.position.x-tx)/Math.max(dt,.008);tx=T.position.x;tl=lerp(tl,clamp(-v*.045,-.34,.34),Math.min(1,dt*10));rz=T.rotation.z=hr.z+tl};
    const more=(d,q,m,h,da)=>{if(m>.004||d>0)mv=g.t;
      /* o.each: 여러 개를 하나씩. 손이 닿은 그것만 나아가고, 다 되면 멈춰서 다음 것을 만질 때까지 기다림 */
      if(EA){const ob=h&&h.o;if(!ob||!list.includes(ob))return;const v0=pr.get(ob)||0,v=Math.min(need,v0+d);pr.set(ob,v);cheer(v0/need,v/need,q,ob);o.on&&o.on(q,v/need,m,h,0);if(v>=need-1e-6){list.splice(list.indexOf(ob),1);bank=burst=0;lastP=lastH=null;EA(ob);if(!list.length)fin()}return}
      const d0=done;done=Math.min(need,done+d);cheer(d0/need,done/need,q,h&&h.o);o.on&&o.on(q,done/need,m,h,da||0);if(done>=need-1e-6)fin()};
    const ctr=()=>center(list[0]).clone(),RS=o.radius||1.1,turn=(a,b)=>{const c=ctr(),u=Math.atan2(b.z-c.z,b.x-c.x)-Math.atan2(a.z-c.z,a.x-c.x);return Math.atan2(Math.sin(u),Math.cos(u))};
    const at=p=>{const h=under(list,p.x,p.y,o.stir?260:EA&&!fresh?(o.grab||44):150);if(o.stir){if(!h&&!down)return null;const c=ctr(),q=onPlane(p.x,p.y,c.clone());if(!q)return null;q.y=c.y;if(q.distanceTo(c)>RS)q.sub(c).setLength(RS).add(c);return{q,h}}if(!h)return null;let q=h.p;if(h.near){q=onPlane(p.x,p.y,center(h.o).clone());if(!q)return null;const c=center(h.o).clone(),r=o.radius||1.1;if(q.distanceTo(c)>r)q=c.add(q.sub(c).setLength(r))}return{q,h}};
    const step=p=>{const a=at(p);if(!a){if(EA)lastP=null;return}if(EA&&lastH&&lastH.o!==a.h.o){lastP=null;bank=0}const d=lastP?lastP.distanceTo(a.q):0,da=o.stir&&lastP&&d?turn(lastP,a.q):0;lastP=a.q.clone();lastH=a.h;put(a.q,!d);bank=Math.min(need*(EA?.2:.12),bank+Math.min(d,.9));more(0,a.q,d,a.h,da)};
    let burst=0,fresh=false;const stop=g.every(dt=>{if(over)return;lean(dt);if(lp&&mv&&g.t-mv<.16)lp.on();if(burst>0&&lastP){const x=Math.min(burst,need*dt/TM);burst-=x;if(o.stir){const c=ctr(),w=Math.atan2(lastP.z-c.z,lastP.x-c.x)+x/need*18,r=Math.max(RS*.6,Math.hypot(lastP.x-c.x,lastP.z-c.z));lastP=new V3(c.x+Math.cos(w)*r,c.y,c.z+Math.sin(w)*r);put(lastP);more(x,lastP,x,lastH,x/need*18)}else more(x,lastP,x,lastH)}else if(bank>0&&lastP){const x=Math.min(bank,need*dt/TM);bank-=x;more(x,lastP,0,lastH)}else if(down&&lastP&&!o.stir)more(need*dt*.14,lastP,0,lastH)});
    begin({type:'rub',stir:o.stir,demo:T&&!o.nodemo?{T,o:()=>o.hint||list[0],off:o.toolOff||[0,.1,.55],r:RS,stir:o.stir}:null,line:o.line,pts:()=>T?[...list,T]:list,hintAt:()=>o.hint||list[0],down:p=>{const h=under(T?[...list,T]:list,p.x,p.y,150);if(!h)return false;down=true;lastP=null;o.press&&o.press();if(h.o===T){lastP=center(list[0]).clone();put(lastP,true)}else{fresh=true;step(p);fresh=false}return true},
      move:p=>{if(down)step(p)},up:p=>{if(down&&!over&&p.moved<24)burst=Math.max(burst,need*(EA?.5:.35));down=false;o.off&&o.off()},missed:(p,n)=>{if(n>=3){lastP=center(list[0]).clone();lastH={o:list[0],p:lastP};put(lastP,true);burst=Math.max(burst,need*(EA?.5:.35))}}})});
  /* 쓱싹: 아이가 손을 한 번 그을 때마다(또는 콕 할 때마다) 딱 한 번씩. 길게 한 번 그어도 한 번. n번 하면 끝. 저절로는 절대 나아가지 않습니다. o.on(i,n) 이 끝나야 다음 번이 됩니다 */
  g.strokes=(obj,n,o={})=>new Promise(res=>{const list=Array.isArray(obj)?obj:[obj];let i=0,q=0,busy=false,over=false,down=false,acc=0,lx=0,ly=0;
    const run=async()=>{if(busy||over||!q)return;busy=true;q--;await o.on(i++,n);busy=false;acc=0;if(over)return;if(i>=n){over=true;end();res()}else run()},add=()=>{if(i+q<n&&q<1){q++;run()}};
    begin({type:'rub',strokes:n,line:o.line,quiet:o.quiet,pts:()=>list,hintAt:()=>o.hint||list[0],down:p=>{if(!under(list,p.x,p.y,o.near||260))return false;down=true;acc=0;lx=p.x;ly=p.y;add();return true},
      move:p=>{if(!down)return;acc+=Math.hypot(p.x-lx,p.y-ly);lx=p.x;ly=p.y;if(!busy&&acc>(o.px||90)){acc=0;add()}},up:()=>{down=false},missed:(p,m)=>{if(m>=3)add()}})});
  /* 끌어다 놓기: items → targets. match(item,target) optional. Returns {item,target}. Being near is enough; let go elsewhere → it floats back.
     One tap on the item carries it over by itself. Let go too early → it waits right there, nearer to the goal */
  g.drag=(items,targets,o={})=>new Promise(res=>{const its=Array.isArray(items)?items:[items],tg=Array.isArray(targets)?targets:[targets],okFor=(i,t)=>!o.match||o.match(i,t);
    let cur=null,off=new V3(),from=null,plane=null;const posOf=t=>t.isVector3?t:center(t).clone();
    const drop=(it,t)=>{end();M.SFX?M.SFX.act('d',o):snd.plop();res({item:it,target:t})};
    const parentPos=(it,w)=>it.parent&&it.parent!==g.scene?it.parent.worldToLocal(w):w;
    const hint=()=>o.hint||its.find(i=>vis(i)&&tg.some(t=>okFor(i,t)));
    begin({type:'tap',drag:true,line:o.line,quiet:o.quiet,pts:()=>[...its,...tg],hintAt:hint,goalAt:()=>{const i=hint();return i&&tg.find(t=>okFor(i,t))},goals:()=>cur?tg.filter(t=>okFor(cur,t)):null,
      down:p=>{const h=under(o.also?[...its,...o.also]:its,p.x,p.y,o.pick);if(!h)return false;if(o.also&&o.also.includes(h.o)){end();snd.plop();res({item:h.o,target:null,also:true});return true}cur=h.o;from=cur.position.clone();const w=center(cur).clone();plane=w.clone();const q=onPlane(p.x,p.y,plane);off.copy(cur.getWorldPosition(new V3())).sub(q);snd.up();cur.userData.held=true;if(!(cur.userData.saidAt>g.t-6)){cur.userData.saidAt=g.t;g.called(its,o)(cur)}
        for(const w2 of g.tweens)if(w2.o===cur.position)g.tweens.delete(w2);o.lift&&o.lift(cur);return true},
      move:p=>{if(!cur)return;const q=onPlane(p.x,p.y,plane);if(!q)return;q.add(off);q.y+=.15;q.z+=.35;cur.position.copy(parentPos(cur,q));
        const t=close(p);if(t&&o.over)o.over(cur,t)},
      up:(p,swapped)=>{if(!cur)return;const it=cur,cur0=cur.position.clone();cur=null;if(swapped)p.moved=99;it.userData.held=false;
        let t=close(p,it);
        if(!t&&p.moved<24)t=tg.find(q=>okFor(it,q));
        if(t){drop(it,t);return}
        const wrong=close(p,it,true);if(wrong&&o.wrong){o.wrong(it,wrong);g.fly(it,from,.45,.4)}
        else{const c=g.screen(center(it)),r=canvas.getBoundingClientRect(),ok=c[0]>70&&c[0]<r.width-70;g.miss=(g.miss||0)+1;const n=from.clone();if(ok)n.x=cur0.x;
          if(g.miss>=2&&!o.learn){const w2=parentPos(it,posOf(tg.find(q=>okFor(it,q))||tg[0]).clone());n.x=lerp(n.x,w2.x,.5)}snd.plop();g.fly(it,n,.35,.1)}
        g.squash(it)}});
    function close(p,it=cur,any){const r=canvas.getBoundingClientRect(),w=g.screen(center(it)).slice();let b=null,bd=Math.max(o.near||0,o.learn?200:240)*far();for(const t of tg){if(!any&&!okFor(it,t))continue;if(any&&okFor(it,t))continue;const c=g.screen(posOf(t)),d=Math.min(Math.hypot(c[0]-(p.x-r.left),c[1]-(p.y-r.top)),Math.hypot(c[0]-w[0],c[1]-w[1]));if(d<bd){bd=d;b=t}}return b}
  });
}

/* whatever has to be touched now must be on the screen, with room for a finger: if not, the camera backs up a little */
function fitStep(g,dt){if(g.t<(g.vEnd||0))return;g.fN=(g.fN||0)+1;if(g.fN%3&&!g.snap)return;const n=frameNeed(g);if(!n)return;
  const q=g.snap?1:Math.min(1,dt*3*4.5);if(n.k>1.004)g.fit=Math.min(1.9,g.fit*(1+(n.k-1)*q));if(Math.abs(n.x)>.004)g.sx=clamp(g.sx+n.x*q,-.5,.5);if(Math.abs(n.y)>.004)g.sy=clamp(g.sy+n.y*q,-.4,.4);if(g.snap)g.snap--}
/* 화면 가장자리에 얼굴이 반만 걸린 친구: 조금 걸렸으면 안으로, 많이 걸렸으면 화면 밖으로 살짝 비켜 줌(그릴 때만) */
const rgt=new V3(),fwd=new V3();
function edgeStep(g,dt){if(/^(find|mess|diff)3d$/.test(g.id))return;g.eN=(g.eN||0)+1;const look=g.eN%6===0&&g.t>=(g.vEnd||0)+.3,s=g.step,tg=look&&s&&s.pts?[...s.pts(),...(s.goalAt?[s.goalAt()]:[])]:[];
  for(const o of g.ac||[]){const u=o.userData;if(look){let x=0;const h=u.head||o;if(o.parent===g.scene&&vis(o)&&!u.held&&!tg.some(t=>{for(;t&&t.isObject3D;t=t.parent)if(t===o)return true;return false})){const b=boxOf(g,h,'e');if(b){const w=b[2]-b[0],iw=Math.min(1,b[2])-Math.max(-1,b[0]),it=Math.min(1,b[3])-Math.max(-1,b[1]);
      const t=b[3]-b[1],low=b[1]<-1&&it<t*.88/* 밑에서 이마만 보임 */;if(w<1.2&&it>.05&&iw>0&&(iw<w*.97||low)){const L=low&&iw>=w*.97?b[0]+b[2]<0:b[0]<-1;if(iw>=w*.6&&!low)x=L?-.975-b[0]:.975-b[2];else{const f=boxOf(g,o,'e')||b;x=L?-1.03-Math.max(f[2],b[2]):1.03-Math.min(f[0],b[0])}
        g.cam.getWorldDirection(fwd);rgt.setFromMatrixColumn(g.cam.matrixWorld,0);h.getWorldPosition(fb);x*=fb.sub(g.cam.position).dot(fwd)/g.cam.projectionMatrix.elements[0]}}}
      /* 걷는 중이면 기다림 */const p=u.ndP;u.ndP=o.position.x;u.ndX=p!==undefined&&Math.abs(p-o.position.x)>.05?0:x}
    if(u.ndX===undefined)continue;const n=u.ndg||(u.ndg=new V3());if(u.ndX||n.lengthSq()>1e-5){if(!u.ndR)u.ndR=new V3(1,0,0);if(u.ndX)u.ndR.copy(rgt);const c=n.dot(u.ndR),q=Math.min(1,dt*6);n.copy(u.ndR).multiplyScalar(c+(u.ndX-c)*q)}}}
/* 화면 담기: 만질 것·놓을 곳의 전체 크기와, 화면에 있는 친구들의 머리(귀, 모자까지)가 가장자리에 잘리지 않게. 살짝 옮겨 보고, 그래도 안 되면 물러남 */
const EXT=new WeakMap(),DIR=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)if(a||b||c)DIR.push(new V3(a,b,c));
function hull(o,key){const e=EXT.get(o);if(e&&e.key===key)return e.p;o.updateWorldMatrix(true,true);const inv=o.matrixWorld.clone().invert(),m4=new TH.Matrix4(),best=DIR.map(()=>-1e9),p=DIR.map(()=>null),v=new V3();
  (function walk(m){if(!m.visible||m.userData.ghost||m.userData.st)return;const gm=m.isMesh&&m.geometry&&m.geometry.attributes.position,mt=m.material;if(gm&&!(mt&&mt.transparent&&mt.opacity<.3)){m4.multiplyMatrices(inv,m.matrixWorld);const st=Math.max(1,Math.floor(gm.count/70));for(let i=0;i<gm.count;i+=st){v.fromBufferAttribute(gm,i).applyMatrix4(m4);for(let d=0;d<26;d++){const k=v.dot(DIR[d]);if(k>best[d]){best[d]=k;p[d]=v.clone()}}}}for(const c of m.children)walk(c)})(o);
  const r=p.filter(Boolean);EXT.set(o,{key,p:r});return r}
const fb=new V3();
function boxOf(g,o,key){const b=[9,9,-9,-9];const add=q=>{q.project(g.cam);if(q.z>1)return;b[0]=Math.min(b[0],q.x);b[1]=Math.min(b[1],q.y);b[2]=Math.max(b[2],q.x);b[3]=Math.max(b[3],q.y)};if(o.isVector3)add(fb.copy(o));else for(const p of hull(o,key))add(fb.copy(p).applyMatrix4(o.matrixWorld));return b[2]<b[0]?null:b}
const onLens=(g,o)=>{for(;o;o=o.parent)if(o===g.cam)return true;return false};
function frameNeed(g){if(/^(find|mess|diff)3d$/.test(g.id))return null;const s=g.step,L=[],key=s?s.t0:0;let k=1,lens=false;
  if(g.t>(g.acT||0)){g.acT=g.t+.6;g.ac=[];(function f(o,d){for(const c of o.children){if(!c.visible)continue;if(c.userData.actor)g.ac.push(c);else if(d<4)f(c,d+1)}})(g.scene,0)}
  if(s&&s.pts){const l=s.pts().slice();if(s.goalAt)l.push(s.goalAt());if(s.keep)l.push(...s.keep());for(const o of l){if(o&&!o.isVector3&&onLens(g,o)){lens=true;continue}if(!o||(!o.isVector3&&(!o.parent||!vis(o)||o.userData.held)))continue;const b=boxOf(g,o,key);if(b&&!((b[2]-b[0])*(b[3]-b[1])>2)&&!(b[0]>1.6||b[2]<-1.6||b[1]>1.6||b[3]<-1.6&&!o.isVector3)||b&&s.goalAt&&l.length<4)L.push(b)}}
  /* 옷장 쟁반처럼 화면에 붙은 것이 있으면 카메라를 옮기지 않음(쟁반도 따라 움직이므로) */if(lens)return g.sx||g.sy?{k:1,x:-g.sx,y:-g.sy}:null;
  for(const o of g.ac||[]){if(!o.parent||!vis(o))continue;const h=o.userData.head||o,b=boxOf(g,h,key);if(!b)continue;const w=b[2]-b[0],t=b[3]-b[1],iw=Math.min(1,b[2])-Math.max(-1,b[0]),it=Math.min(1,b[3])-Math.max(-1,b[1]);if(iw<w*.55||it<t*.55||w>1.5||t>1.5)continue;{/* 오른쪽 위 단계 표시, 왼쪽 위 뒤로 단추 밑으로 */const vw=g.vw||1000,vh=g.vh||700,sm=vh<=480,hy=(sm?64:84)/vh*2-.045,rx=1-(sm?210:270)/vw*2,lx=-1+(sm?84:104)/vw*2;/* 친구 때문에 화면이 많이 밀리지 않게: 모자라는 만큼은 edgeStep이 친구를 옮김 */L.push([Math.max(b[0],-1.12),Math.max(b[1],-.93),Math.min(b[2],1.12),b[3]+hy*Math.max(clamp((b[2]-rx)/.12,0,1),clamp((lx-b[0])/.12,0,1))])}}
  if(!L.length)return null;const B=[9,9,-9,-9];for(const b of L){B[0]=Math.min(B[0],b[0]);B[1]=Math.min(B[1],b[1]);B[2]=Math.max(B[2],b[2]);B[3]=Math.max(B[3],b[3])}
  const X=.965,Y=.955;k=Math.max((B[2]-B[0])/(2*X),(B[3]-B[1])/(2*Y),1);const f=1/k,cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2;let x=0,y=0;
  if(k>1.001){x=-cx;y=-cy;if(B[2]-B[0]<2*X)x=B[0]<-X?-X-B[0]:B[2]>X?X-B[2]:0;if(B[3]-B[1]<2*Y)y=B[1]<-Y?-Y-B[1]:B[3]>Y?Y-B[3]:0}else{x=B[0]<-X?-X-B[0]:B[2]>X?X-B[2]:0;y=B[1]<-Y?-Y-B[1]:B[3]>Y?Y-B[3]:0}
  return{k,x,y}}
/* 카메라를 이 자리로 옮기면 무엇이 잘릴지 미리 보고, 가는 길에 함께 맞춤 */
function shiftCam(g){const w=g.vw||1000,h=g.vh||700;if(g.sx||g.sy)g.cam.setViewOffset(w,h,-g.sx*w/2,g.sy*h/2,w,h);else if(g.cam.view&&g.cam.view.enabled)g.cam.clearViewOffset()}
function putCam(g,sw){const c=g.camPos,l=g.camLook,k=g.fit*(g.wide||1),s=sw?g.sway:0;g.cam.position.set(l.x+(c.x-l.x)*k+Math.sin(g.t*.23)*.18*s,l.y+(c.y-l.y)*k+Math.sin(g.t*.31)*.07*s,l.z+(c.z-l.z)*k);g.cam.lookAt(l);shiftCam(g)}
function aimAt(g,p,l){const c0=g.camPos.clone(),l0=g.camLook.clone(),o=[g.fit,g.sx,g.sy];g.camPos.set(...p);g.camLook.set(...l);g.fit=1;g.sx=g.sy=0;const st=g.step;g.step=null;for(let i=0;i<4;i++){putCam(g);g.cam.updateMatrixWorld();const n=frameNeed(g);if(!n)break;g.fit=Math.min(1.5,g.fit*n.k);g.sx=clamp(g.sx+n.x,-.5,.5);g.sy=clamp(g.sy+n.y,-.4,.4)}const r=[g.fit,g.sx,g.sy];g.step=st;g.camPos.copy(c0);g.camLook.copy(l0);[g.fit,g.sx,g.sy]=o;putCam(g);g.cam.updateMatrixWorld();return r}

/* ---------- loop ---------- */
function frame(now){
  raf=requestAnimationFrame(frame);if(!G||document.hidden)return;
  let dt=(now-last)/1000;last=now;if(dt<=0)return;const real=dt;dt=Math.min(dt,.25)*(M.__t3Speed||1);
  const g=G;g.t+=dt;TU.value=g.t%600;
  for(const h of [...g.timers]){h.left-=dt;if(h.left<=0){g.timers.delete(h);h.f()}}
  for(const w of [...g.tweens]){w.t+=dt;if(w.t<0)continue;if(!w.from){w.from={};for(const k in w.to)w.from[k]=w.o[k]}
    const k=Math.min(1,w.t/w.d),e=w.e(k);for(const p in w.to)w.o[p]=w.from[p]===undefined?w.to[p]:lerp(w.from[p],w.to[p],e);if(k>=1){g.tweens.delete(w);w.r()}}
  for(const f of [...g.upd])f(dt,g.t);
  fitStep(g,dt);putCam(g,1);edgeStep(g,dt);
  if(M.__t3NoDraw||window.__t3NoDraw){g.scene.updateMatrixWorld();g.cam.updateMatrixWorld()}else{g.beat();R.render(g.scene,g.cam);g.unbeat()}
  /* a slow tablet gets fewer pixels, not fewer frames */
  if(real>.034)slow++;else slow=Math.max(0,slow-2);if(slow>45&&ratio>.8&&!M.__t3Ratio){ratio=Math.max(.8,ratio*.82);R.setPixelRatio(ratio);size();slow=0;if(!M.__t3NoDraw&&!window.__t3NoDraw)R.render(g.scene,g.cam)/* 크기를 바꾸면 화면이 비므로 바로 다시 그림 */}
}
function open(el,look){
  init();close();host=el;el.appendChild(canvas);G=newStage(look);size();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);return G;
}
function close(){
  cancelAnimationFrame(raf);P=null;if(!G)return;const g=G;G=null;g.alive=false;g.hand.destroy();g.tweens.clear();g.timers.clear();g.upd.clear();
  g.scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});if(g.sun.shadow.map)g.sun.shadow.map.dispose();
  M.stopTalk&&M.stopTalk();
}

/* ---------- frame around the canvas: back button, stars (pictures only) ---------- */
const css=`
.t3{position:fixed!important;inset:0;padding:0!important;margin:0!important;max-width:none!important;width:auto!important;overflow:hidden;background:#EFE8DD;z-index:5;border-radius:0!important}
.t3 .t3-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:0}
.t3 .t3-back{position:absolute;z-index:30;left:calc(env(safe-area-inset-left,0px) + 16px);top:calc(env(safe-area-inset-top,0px) + 14px);width:76px;height:76px;border:0;border-radius:50%;padding:16px;background:#FFFDF9;box-shadow:0 5px 0 rgba(91,74,66,.16),0 10px 18px rgba(91,74,66,.14)}
.t3 .t3-back:active{transform:translateY(3px)}
.t3 .t3-back svg{width:100%;height:100%;display:block}
.t3 .t3-stars{position:absolute;z-index:29;right:calc(env(safe-area-inset-right,0px) + 20px);top:calc(env(safe-area-inset-top,0px) + 18px);padding:10px 16px;border-radius:999px;background:rgba(255,253,249,.85);display:flex;pointer-events:none}
.t3 .t3-stars .mlp-star{width:36px;height:36px}
.t3 .ghand{z-index:25;transform:scale(1)}
.t3 .gfoc{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20}
.t3 .gfoc i{display:none;position:absolute;transform:translate(-50%,-50%)}
.t3 .gfoc i::before{content:'';position:absolute;inset:0;border-radius:44%;border:5px dashed rgba(255,143,180,.75);animation:gfoc 1.3s ease-in-out infinite}
@keyframes gfoc{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
.t3 .t3-lv{font:700 24px/36px Jua,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;color:#7A5B48;margin-right:10px;white-space:nowrap}
.t3 .t3-stars span{display:flex}
.t3 .t3-veil{position:absolute;inset:0;background:#FBF6EE;z-index:28;opacity:1;pointer-events:none;transition:opacity .55s ease}
.t3 .t3-veil.off{opacity:0}
@media (max-height:480px){.t3 .t3-back{width:60px;height:60px;padding:12px}.t3 .t3-stars .mlp-star{width:26px;height:26px}.t3 .t3-lv{font-size:18px;line-height:26px}.t3 .ghand{transform:scale(.72)}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const GAMES={};
function game(id,def){
  if(document.getElementById(id))return;
  const sec=document.createElement('section');sec.id=id;sec.className='screen t3';sec.hidden=true;
  sec.innerHTML=`<button type="button" class="t3-back" data-go="home" aria-label="뒤로">${M.Shell.ICON.back}</button><div class="t3-stars"><b class="t3-lv"></b><span></span></div><div class="t3-veil"></div>`;
  document.getElementById('home').parentElement.appendChild(sec);
  GAMES[id]=def;def.id=id;M.NAMES[id]=def.name;M.Progress.register(id,{max:def.max||5,name:def.name+' (3D)'});
  const starsEl=sec.querySelector('.t3-stars span'),lvEl=sec.querySelector('.t3-lv'),veil=sec.querySelector('.t3-veil');let stopAfter=null;
  M.games[id]={
    enter(){
      veil.classList.remove('off');const g=open(sec,def.look);g.id=id;g.sec=sec;starsEl.innerHTML=M.Progress.stars(id);if(window.ML_VOX)ML_VOX.need(id);if(M.PK&&/^(cook|market|pizza|burger|pasta|dumpling)3d$/.test(id))M.PK.pics();if(M.CUT&&/^(cook|market|pizza|burger|pasta|dumpling|cake|ice|count|bread|ball|seol|doctor|day)3d$/.test(id))M.CUT.pics();const w0=def.look&&def.look.wide;g.wide=w0||(/^(find|mess|diff|laby|photo|pair|trace|draw)3d$/.test(id)?1:1.15);/* 부모 말: 너무 확대되어 가깝다 → 한 걸음 물러난 카메라. 화면을 꽉 채워 짠 찾기 놀이는 그대로 */
      const run=async()=>{
        await def.build(g);if(M.RM)M.RM.deco(g);requestAnimationFrame(()=>setTimeout(()=>veil.classList.add('off'),60));
        while(g.alive){
          const lv=M.__t3Level||(def.tour?M.Progress.tour(id):M.Progress.get(id).level);g.level=lv;g.round++;lvEl.textContent=def.pick?'':lv+(def.story?'편':'단계');
          await def.play(g,lv);if(!g.alive)return;
          if(M.TUNE)M.TUNE.cheer();const r=M.Progress.clear(id);if(def.story&&!M.__t3Level){M.Progress.set(id,lv%def.max+1);r.up=r.full=false}else if(def.tour&&!M.__t3Level)M.Progress.step(id,lv);if(def.pick)r.up=false;   // 이야기 놀이: 단계 = 다음 편 · tour: 다음에는 다른 것
          g.finished=(g.finished||0)+1;M.__t3Done=(M.__t3Done||0)+1;
          await new Promise(res=>{stopAfter=M.Progress.after(id,r,{starsEl,host:sec,thing:null,then:res})});
          await g.wait(.6);
          /* 한 판이 끝나면 저절로 또 시작하지 않습니다. 이어서 할지 다른 놀이로 갈지 아이가 고르고, 안 고르면 마을로 */
          if(!M.__t3Level&&M.END){const to=await M.END.ask(g,def,lv);if(!g.alive)return;if(to==='home'||to&&GAMES[to]){veil.classList.remove('off');await g.wait(.5);if(g.alive)M.go(to);return}}
          veil.classList.remove('off');await g.wait(.6);
          /* a fresh stage for the next round */
          if(!g.alive)return;M.games[id].exit();M.games[id].enter();return;
        }
      };
      run().catch(e=>{console.error('mallang3d',id,e);if(M.current()===id)M.go('home')});
    },
    exit(){if(stopAfter){stopAfter();stopAfter=null}close()}
  };
}

/* 작은 3D 물건을 그림 한 장으로(끝 화면의 카드). 화면에는 보이지 않게 한 번 그리고 바로 되돌립니다 */
function snap(mk,w=420,h=300,bg='#FFF4E2'){if(M.__t3NoDraw||window.__t3NoDraw||!R||!G||!G.alive)return'';try{const s=new TH.Scene();s.background=new TH.Color(bg);s.environment=G.scene.environment;s.environmentIntensity=G.scene.environmentIntensity;s.add(new TH.HemisphereLight(0xffffff,0xE9D8C6,1.1));const l=new TH.DirectionalLight(0xFFF3E0,1.7);l.position.set(-3,5,6);s.add(l);s.add(mk());
  const c=new TH.PerspectiveCamera(26,w/h,.1,60);c.position.set(1.1,1.2,5.4);c.lookAt(0,0,0);const d=R.getPixelRatio(),z=R.getSize(new TH.Vector2());w=Math.min(w,canvas.width);h=Math.min(h,canvas.height);
  R.setViewport(0,0,w/d,h/d);R.setScissor(0,0,w/d,h/d);R.setScissorTest(true);R.render(s,c);const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h);R.setScissorTest(false);R.setViewport(0,0,z.x,z.y);R.render(G.scene,G.cam);return o.toDataURL('image/jpeg',.88)}catch(e){return''}}
M.T3={TU,snap,on,under,center:o=>center(o).clone(),supported,open,close,game,games:GAMES,clay,tex,S,SHAPE,snd,E,V3,TH,mesh,geo,clamp,lerp,
  get G(){return G},get canvas(){return canvas},
  /* what the hand should do right now, in page pixels (used by the automatic player in tests/) */
  probe(){if(!G)return null;const s=G.step,r=canvas.getBoundingClientRect(),f=o=>{if(!o)return null;const c=G.screen(center(o));return[c[0]+r.left,c[1]+r.top]};
    return{id:G.id,level:G.level,round:G.round,finished:G.finished||0,type:s&&!(G.t-s.t0<.35)?(s.drag?'drag':s.type):null,at:s?f(s.hintAt()):null,to:s&&s.goalAt?f(s.goalAt()):null,t:G.t,t0:s?s.t0:null,calls:R.info.render.calls,tris:R.info.render.triangles}}};
})();
