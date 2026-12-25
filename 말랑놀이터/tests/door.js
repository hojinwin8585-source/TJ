/* 들어가는 문과 언제나 가로: node tests/door.js   (SHOT_DIR=폴더 를 주면 캡처)
   세로로 열기 → 문만 보임 → 누르면 3D 마을이 가로로 → 집 들어갔다 나오기 → 그림책 놀이·부모 설정·쉬는 화면도 가로 → 진짜로 돌리기 → 다시 세로 */
const {chromium}=require('playwright');const path=require('path');const SHOT=process.env.SHOT_DIR||'';
let bad=0;const ok=(n,c,i)=>{if(!c)bad++;console.log((c?'통과':'실패')+' | '+n+(i!==undefined?' | '+i:''))};
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  await Promise.all([[390,844],[820,1180]].map(async([W,H])=>{const N=W+'x'+H+' ';
  const cx=await b.newContext({viewport:{width:W,height:H},hasTouch:true}),p=await cx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
  await p.addInitScript(()=>{delete Element.prototype.requestFullscreen;/* 아이패드처럼: 화면 고정이 없는 기기 */localStorage.setItem('mallang_cast',JSON.stringify({hero:{setup:true,name:'하은'}}));localStorage.setItem('mallang_settings',JSON.stringify({timer:0}));if(!window.SHOW)window.__t3NoDraw=1});
  const c=await cx.newCDPSession(p),T=(t,q)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:q}),cur=()=>p.evaluate(()=>ML.current());
  /* 놀이판 좌표(x,y) → 진짜 화면 좌표 */
  const tap=async(x,y,ms=60)=>{const q=await p.evaluate(()=>ML_DOOR.turned)?{x:W-y,y:x,id:1}:{x,y,id:1};await T('touchStart',[q]);await p.waitForTimeout(ms);await T('touchEnd',[])};
  const mid=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2,r.left,r.top,r.right,r.bottom]:null},s);
  const shot=n=>SHOT?p.screenshot({path:`${SHOT}/${W}-${n}.png`}):0;
  await p.goto(URL);await p.waitForTimeout(700);
  ok(N+'세로로 열면 문이 화면을 다 덮고, 예전 화면은 안 보임',await p.evaluate(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return ML_DOOR.open&&!!e.closest('#door')&&getComputedStyle(document.getElementById('app')).visibility==='hidden'}));
  await p.evaluate(()=>{ML.__t3Speed=3;ML.__t3Ratio=.2;ML.said=[];const s=ML.say;ML.say=(...a)=>{ML.said.push(a[0]);return s.apply(ML,a)}});
  await tap(W/2,H*.8);await p.waitForFunction(()=>ML.ISLE.open&&!document.getElementById('door'),null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(500);
  ok(N+'누르면 섬 고르기가 가로로',await p.evaluate(([W,H])=>ML.W3D.mode==='3d'&&ML_DOOR.turned&&innerWidth===H&&innerHeight===W,[W,H]),await p.evaluate(()=>innerWidth+'x'+innerHeight+' '+ML.said.join('/')));
  const g=await mid('#gear');ok(N+'어른 단추가 화면 안',g&&g[2]>=0&&g[3]>=0&&g[4]<=H&&g[5]<=W,g&&g.map(Math.round).join());
  await p.waitForTimeout(1600);   // 섬이 하나씩 뿅 커지는 동작이 끝난 뒤에 잼
  const L=await p.evaluate(()=>[...document.querySelectorAll('.isle')].map(b=>{const r=b.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]}));ok(N+'섬 여섯 개가 다 보이고 110px 이상',L.length===6&&L.every(r=>r[0]>=0&&r[1]>=-3&&r[2]<=H&&r[3]<=W+3&&r[2]-r[0]>=110),L.map(r=>r.map(Math.round).join()).join(' / '));await shot('isles');
  await tap((L[0][0]+L[0][2])/2,L[0][1]+(L[0][3]-L[0][1])*.45);await p.waitForFunction(()=>ML.W3D.town==='cook'&&ML.T3.G,null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(700);ok(N+'섬을 누르면 요리 거리로',await p.evaluate(()=>ML.W3D.town)==='cook');
  const x0=await p.evaluate(()=>ML.T3.G.camLook.x);await T('touchStart',[{x:W*.4,y:H*.75,id:1}]);for(let i=1;i<=8;i++){await T('touchMove',[{x:W*.4,y:H*.75-i*45,id:1}]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(600);
  const x1=await p.evaluate(()=>ML.T3.G.camLook.x);ok(N+'옆으로 밀면 마을이 흐름',x1-x0>3,x0.toFixed(1)+' → '+x1.toFixed(1));
  await p.evaluate(()=>ML.W3D.look(0));await p.waitForTimeout(500);const id=await p.evaluate(()=>ML.W3D.towns.cook[0]),at=await p.evaluate(k=>ML.W3D.spot(k),id);await tap(...at);await p.waitForFunction(k=>ML.current()===k,id,{timeout:9000}).catch(()=>{});
  ok(N+'집을 누르면 그 놀이로: '+id,await cur()===id);await p.waitForTimeout(500);const bk=await mid('#'+id+' .t3-back');await tap(bk[0],bk[1]);await p.waitForTimeout(800);ok(N+'뒤로 단추로 마을에',await cur()==='home'&&await p.evaluate(()=>ML.W3D.mode)==='3d',bk.map(Math.round).join());
  /* 그림책 놀이(예전 2D)도 가로 배치 */
  for(const z of['zone-cook','zone-school','bakery','coloring','words','jobs']){await p.evaluate(z=>ML.go(z),z);await p.waitForTimeout(600);
    const r=await p.evaluate(()=>{const s=[...document.querySelectorAll('#app .screen')].find(s=>!s.hidden),q=s.getBoundingClientRect(),out=[...s.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&getComputedStyle(e).visibility!=='hidden'&&(r.left<-2||r.right>innerWidth+2)&&!e.closest('[hidden]')}).length;return[Math.round(q.width),Math.round(q.height),out,matchMedia('(orientation:landscape)').matches]});
    ok(N+'그림책 놀이도 가로: '+z,r[0]>r[1]&&r[3],r.join());await shot(z)}
  await p.evaluate(()=>ML.go('home'));await p.waitForTimeout(500);const g2=await mid('#gear');await tap(g2[0],g2[1],2250);await p.waitForTimeout(300);
  const sh=await mid('#settings .sheet');ok(N+'톱니바퀴 2초 → 부모 설정이 화면 안',sh&&sh[2]>=0&&sh[3]>=-1&&sh[5]<=W+1,sh&&sh.map(Math.round).join());await shot('settings');
  await p.evaluate(()=>{document.getElementById('settings').hidden=true});
  await p.setViewportSize({width:H,height:W});await p.waitForTimeout(700);ok(N+'진짜로 돌리면 눕히기를 풂',await p.evaluate(()=>!ML_DOOR.turned&&ML.W3D.mode==='3d'&&!document.body.style.transform&&matchMedia('(orientation:landscape)').matches));
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400);ok(N+'다시 세로로 들면 그대로 가로 + 돌리라는 그림',await p.evaluate(()=>ML_DOOR.turned&&!ML_DOOR.open&&!!document.getElementById('turnTip')&&ML.W3D.mode==='3d'));await shot('tip');
  await p.waitForTimeout(2300);ok(N+'그림은 곧 사라짐',await p.evaluate(()=>!document.getElementById('turnTip')));
  ok(N+'오류 없음',!errs.length,[...new Set(errs)].slice(0,4).join(' | '))}));
  /* 화면 고정이 되는 기기(안드로이드): 눕히지 않고 진짜로 돌림 */
  {const p=await b.newPage({viewport:{width:800,height:1200}});await p.addInitScript(()=>{window.__t3NoDraw=1;Element.prototype.requestFullscreen=async()=>{};screen.orientation.lock=async k=>{window.LOCK=k;await window.spin()}});
  await p.exposeFunction('spin',()=>p.setViewportSize({width:1200,height:800}));await p.goto(URL);await p.waitForTimeout(700);await p.mouse.click(400,960);await p.waitForTimeout(3000);
  ok('화면 고정이 되는 기기는 진짜 가로로',await p.evaluate(()=>window.LOCK==='landscape'&&!ML_DOOR.turned&&!document.getElementById('door')&&ML.W3D.mode==='3d'));await p.close()}
  /* 가로로 열어도 표지, ?v=2d 는 예전 화면 */
  for(const[u,w,h,t]of[['',1180,820,'가로로 열어도 표지가 먼저'],['?v=2d',390,780,'?v=2d 는 예전 화면(시험용)']]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(URL+u);await p.waitForTimeout(700);ok(t,await p.evaluate(u=>!!document.getElementById('door')===!u&&!ML_DOOR.turned&&(ML.W3D.mode==='3d')===!u,u));await p.close()}
  await b.close();console.log(bad?'실패 '+bad+'개':'모두 통과');process.exit(bad?1:0);
})().catch(e=>{console.error('실패',e.message.split('\n').slice(0,3).join(' '));process.exit(1)});
