/* 인어공주 이야기 끝의 아기 사진: node tests/story3d.js — 사진은 여기서 그린 가짜 그림. 액자에 나오는지, 없을 때 건너뛰는지, 어른 설정에서 빼지는지, 밖으로 나가지 않는지 */
const {chromium}=require('playwright');const path=require('path');
let bad=0;const ok=(n,c,i)=>{if(!c)bad++;console.log((c?'통과':'실패')+' | '+n+(i?' | '+i:''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const run=async(lv,photo)=>{const p=await b.newPage({viewport:{width:1180,height:820},hasTouch:true}),errs=[],out=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&/mallang/.test(m.text())&&errs.push(m.text()));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))out.push(r.method()+' '+r.url()+' '+(r.postData()||''))});
  await p.addInitScript(ph=>{window.__t3NoDraw=1;if(localStorage.getItem('mallang_cast'))return;const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,64,32);localStorage.setItem('mallang_cast',JSON.stringify({hero:{setup:true,name:'하은',photo:ph?c.toDataURL('image/jpeg'):null}}));localStorage.setItem('mallang_settings',JSON.stringify({timer:0}))},photo);
  await p.goto('file://'+path.resolve(__dirname,'..','index.html')+'?v=3d');await p.evaluate(l=>{ML.__t3Speed=5;ML.__t3Ratio=.2;ML.__t3Level=l;const o=ML.say;ML.said=[];ML.say=(...a)=>{ML.said.push(a[0]);return o(...a)};ML.go('mermaid3d')},lv);
  const pics=()=>p.evaluate(()=>{let n=0;ML.T3.G&&ML.T3.G.scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='CircleGeometry'&&o.material.map&&o.material.map.image.width===512)n++});return n});
  let seen=0,done=false;const t0=Date.now();while(Date.now()-t0<50000){await p.waitForTimeout(80);seen=Math.max(seen,await pics());const s=await p.evaluate(()=>ML.T3.probe());if(!s)continue;if(s.finished){done=true;break}if(!s.type||!s.at)continue;const [x,y]=s.at,m=p.mouse;await m.move(x,y);await m.down();if(s.to)await m.move(...s.to,{steps:4});if(s.type==='hold')await p.waitForTimeout(400);if(s.type==='rub')for(let k=0;k<12;k++)await m.move(x+Math.sin(k*1.7)*80,y+Math.cos(k)*50);await m.up()}
  return{p,done,seen,errs,out,said:await p.evaluate(()=>ML.said)}};
 const [A,B,C]=await Promise.all([run(1,true),run(7,true),run(1,false)]);
 ok('1편 끝: 액자에 아기 사진, 이름을 불러 줌',A.done&&A.seen===1&&A.said.includes('하은이랑 마리는 친구!'),A.said.slice(-2).join(' / '));
 ok('7편 끝: 사진을 콕 하면 안아 줌',B.done&&B.seen===1&&B.said.includes('우리는 영원한 바다 친구!'));
 ok('사진이 없으면 1편은 액자 없이 끝남',C.done&&C.seen===0&&!C.said.some(t=>/마리는 친구/.test(t)));
 ok('사진이 밖으로 나가지 않음',![...A.out,...B.out].some(u=>/^POST|data:image|base64/.test(u)),[...new Set([...A.out,...B.out].map(u=>u.slice(0,60)))].slice(0,3).join(' , '));
 const p=A.p;await p.evaluate(()=>{ML.go('home');document.getElementById('settings').hidden=false});await p.waitForTimeout(300);const del=p.locator('#setBabyPhoto .bp-del');await del.scrollIntoViewIfNeeded();
 ok('어른 설정에 아기 사진 줄(작은 사진, 고르기, 빼기)',await p.locator('#setBabyPhoto .bp-pic').isVisible()&&await p.locator('#setBabyPhoto .bp-pick').isVisible()&&await del.isVisible());
 const has=()=>p.evaluate(()=>!!JSON.parse(localStorage.getItem('mallang_cast')).hero.photo);await del.click();const one=await has();await del.click();ok('빼기는 두 번 눌러야 지워짐',one&&!(await has()));
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#setBabyPhoto .bp-pick').click()]);await fc.setFiles({name:'a.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});
 await p.locator('#cropSave').click({timeout:5000});await p.waitForTimeout(200);ok('사진을 골라 맞추면 저장됨',await has());
 ok('오류 없음',!A.errs.length&&!B.errs.length&&!C.errs.length,[...A.errs,...B.errs,...C.errs].slice(0,3).join(' | '));await b.close();console.log(bad?'실패 '+bad+'개':'모두 통과');process.exit(bad?1:0)})().catch(e=>{console.error('실패',e.message.split('\n')[0]);process.exit(1)});
