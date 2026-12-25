/* 3D 마을 홈 검사: node tests/world3d.js — 밀기, 건물 9개 들어갔다 나오기, 기차가 데려가는 다섯 동네와 그 안의 집, 세로로 돌려도 가로로 눕혀 나오는지, 어른 단추 */
const {chromium}=require('playwright');const path=require('path');
let bad=0;const ok=(n,c,i)=>{if(!c)bad++;console.log((c?'통과':'실패')+' | '+n+(i?' | '+i:''))};
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const cx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true}),p=await cx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
  await p.addInitScript(()=>{window.__t3NoDraw=1;localStorage.setItem('mallang_cast',JSON.stringify({hero:{setup:true,name:'하은'}}));localStorage.setItem('mallang_settings',JSON.stringify({timer:0}))});
  await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.evaluate(()=>{ML.__t3Speed=3;ML.__t3Ratio=.2});await p.waitForTimeout(800);
  const c=await cx.newCDPSession(p),T=(t,q)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:q}),cur=()=>p.evaluate(()=>ML.current());
  const tap=async(x,y)=>{await T('touchStart',[{x,y,id:1}]);await p.waitForTimeout(60);await T('touchEnd',[])};
  ok('가로 화면에서는 3D 마을이 홈',await p.evaluate(()=>ML.W3D.mode)==='3d'&&await p.locator('.w3host').isVisible());
  const g=await p.locator('#gear').boundingBox();ok('어른 설정 단추가 화면 안에 보임',g&&g.x+g.width<=1180&&g.y>=0&&await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y).closest('#gear'),[g.x+g.width/2,g.y+g.height/2]));
  const x0=await p.evaluate(()=>ML.T3.G.camLook.x);await T('touchStart',[{x:900,y:500,id:1}]);for(let i=1;i<=8;i++){await T('touchMove',[{x:900-i*70,y:500,id:1}]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(700);
  const x1=await p.evaluate(()=>ML.T3.G.camLook.x);ok('옆으로 밀면 마을이 흐르고, 놀이로 잘못 들어가지 않음',x1-x0>4&&await cur()==='home',x0.toFixed(1)+' → '+x1.toFixed(1));
  const names=await p.evaluate(()=>({h:ML.W3D.houses,w:ML.W3D.wagons,t:ML.W3D.towns}));
  const walk=async(hs,ws,town)=>{for(let i=0;i<hs.length+ws.length;i++){const id=hs[i]||ws[i-hs.length];if(town&&hs[i]&&names.h.includes(id))continue;
    await p.evaluate(x=>ML.W3D.look(x),i<hs.length?i*7:(hs.length-1)*7+6+3.3*(i-hs.length)+1.3);await p.waitForTimeout(450);
    const at=await p.evaluate(k=>ML.W3D.spot(k),id),inside=at&&at[0]>60&&at[0]<1120&&at[1]>60&&at[1]<780;if(inside)await tap(...at);
    await p.waitForFunction(k=>ML.current()===k,id,{timeout:9000}).catch(()=>{});const got=await cur();
    if(got===id){await p.waitForTimeout(250);await p.locator('#'+id+' [data-go="home"]').first().click();await p.waitForTimeout(700)}
    ok('콕 하면 들어가고, 뒤로 단추로 마을에 돌아옴: '+id,inside&&got===id&&await cur()==='home'&&(await p.evaluate(()=>ML.W3D.town))===town,got)}};
  await walk(names.h,[],null);
  /* each wagon goes to a little town; its last wagon opens the old picture-book plays, the other one comes back */
  const ride=async(id,x,want)=>{await p.evaluate(x=>ML.W3D.look(x),x);await p.waitForTimeout(450);const at=await p.evaluate(k=>ML.W3D.spot(k),id);if(at)await tap(...at);await p.waitForFunction(w=>ML.W3D.town===w,want,{timeout:9000}).catch(()=>{});await p.waitForTimeout(700);return(await p.evaluate(()=>ML.W3D.town))===want&&await cur()==='home'};
  for(let i=0;i<names.w.length;i++){const t=names.w[i].slice(5),hs=names.t[t];ok('기차를 타면 동네로: '+t,await ride(names.w[i],(names.h.length-1)*7+6+3.3*i+1.3,t));
    await walk(hs,[],t);const X=(hs.length-1)*7+6+1.3;await p.evaluate(x=>ML.W3D.look(x),X+3.3);await p.waitForTimeout(450);const at=await p.evaluate(k=>ML.W3D.spot(k),names.w[i]);if(at)await tap(...at);await p.waitForFunction(k=>ML.current()===k,names.w[i],{timeout:9000}).catch(()=>{});const got=await cur();if(got!=='home'){await p.locator('#'+got+' [data-go="home"]').first().click();await p.waitForTimeout(700)}ok('그림책 칸은 예전 놀이로: '+names.w[i],got===names.w[i],got);
    ok('집 칸은 큰 마을로: '+t,await ride('home',X,null))}
  await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(700);ok('세로로 돌려도 3D 마을이 가로로 눕혀 나옴',await p.evaluate(()=>ML.W3D.mode==='3d'&&ML_DOOR.turned&&innerWidth>innerHeight)&&await p.locator('.w3host').isVisible());
  await p.setViewportSize({width:1024,height:768});await p.waitForTimeout(900);ok('다시 가로로 돌리면 3D 마을',await p.evaluate(()=>ML.W3D.mode==='3d'&&!ML_DOOR.turned)&&await p.locator('.w3host').isVisible());
  ok('오류 없음',!errs.length,[...new Set(errs)].slice(0,4).join(' | '));await b.close();console.log(bad?'실패 '+bad+'개':'모두 통과');process.exit(bad?1:0);
})().catch(e=>{console.error('실패',e.message.split('\n')[0]);process.exit(1)});
