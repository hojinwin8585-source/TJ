/* 3D 마을 홈 검사: node tests/world3d.js [섬,섬] — 밀기, 표지 → 섬 여섯 개 → 섬마다 집을 모두 들어갔다 나오기, 세로로 돌려도 가로로 눕혀 나오는지, 어른 단추 */
const {chromium}=require('playwright');const path=require('path');
let bad=0;const ok=(n,c,i)=>{if(!c)bad++;console.log((c?'통과':'실패')+' | '+n+(i?' | '+i:''))};
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const cx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true}),p=await cx.newPage(),errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
  await p.addInitScript(()=>{window.__t3NoDraw=1;delete Element.prototype.requestFullscreen;localStorage.setItem('mallang_cast',JSON.stringify({hero:{setup:true,name:'하은'}}));localStorage.setItem('mallang_settings',JSON.stringify({timer:0}))});
  await p.goto('file://'+path.resolve(__dirname,'..','index.html'));await p.evaluate(()=>{ML.__t3Speed=3;ML.__t3Ratio=.2});await p.waitForTimeout(800);
  const c=await cx.newCDPSession(p),T=(t,q)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:q}),cur=()=>p.evaluate(()=>ML.current());
  const tap=async(x,y)=>{await T('touchStart',[{x,y,id:1}]);await p.waitForTimeout(60);await T('touchEnd',[])};
  /* 표지 → 섬 고르기 */
  await p.evaluate(()=>{ML.said=[];const o=ML.say;ML.say=(...a)=>{ML.said.push(a[0]);return o.apply(ML,a)}});await p.waitForTimeout(700);await p.evaluate(()=>{window.__early=ML.said.length>0});ok('가로로 열면 표지가 먼저',await p.evaluate(()=>ML_DOOR.open&&!ML_DOOR.turned));await tap(590,410);await p.waitForFunction(()=>ML.ISLE.open&&!document.getElementById('door'),null,{timeout:9000}).catch(()=>{});await p.waitForTimeout(700);
  ok('누르면 섬 고르기가 홈',await p.evaluate(()=>ML.W3D.mode==='3d'&&ML.ISLE.open&&!ML.W3D.town));
  ok('인사는 문이 열린 뒤에',await p.evaluate(()=>/어느 섬에/.test((ML.said||[]).slice(-1)[0]||'')&&!window.__early),await p.evaluate(()=>(ML.said||[]).join('/')));
  const g=await p.locator('#gear').boundingBox();ok('어른 설정 단추가 화면 안에 보임',g&&g.x+g.width<=1180&&g.y>=0&&await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y).closest('#gear'),[g.x+g.width/2,g.y+g.height/2]));
  const isl=()=>p.evaluate(()=>[...document.querySelectorAll('.isle')].map(b=>{const r=b.getBoundingClientRect();return{id:b.dataset.isle,x:r.left,y:r.top,r:r.right,b:r.bottom}}));
  const L=await isl();ok('섬 여섯 개가 한 화면에 다 보이고 110px 이상, 서로 안 겹침',L.length===6&&L.every(o=>o.x>=0&&o.y>=-2&&o.r<=1180&&o.b<=822&&o.r-o.x>=110)&&L.every((a,i)=>L.slice(i+1).every(q=>a.r<=q.x+2||q.r<=a.x+2||a.b<=q.y+12||q.b<=a.y+12)),L.map(o=>o.id).join());
  const towns=await p.evaluate(()=>ML.W3D.towns),all=Object.values(towns).flat(),games=await p.evaluate(()=>Object.keys(ML.T3.games));
  ok('모든 놀이가 꼭 한 섬에 있음('+games.length+')',games.every(k=>all.filter(x=>x===k).length===1)&&all.length===games.length,games.filter(k=>!all.includes(k)).join());
  ok('섬과 놀이마다 음악이 있음',await p.evaluate(()=>[...Object.keys(ML.W3D.towns).map(t=>ML.TUNE.TOWN[t]),...Object.keys(ML.T3.games).filter(k=>!['band3d','dance3d','xylo3d'].includes(k)).map(k=>ML.TUNE.GAME[k])].every(m=>ML.TUNE.TUNES[m])));
  const enter=async t=>{const o=(await isl()).find(q=>q.id===t);await tap((o.x+o.r)/2,o.y+(o.b-o.y)*.45);await p.waitForFunction(t=>ML.W3D.town===t&&ML.T3.G&&!ML.ISLE.open,t,{timeout:9000}).catch(()=>{});await p.waitForTimeout(800);return await p.evaluate(()=>ML.W3D.town)===t&&await p.locator('.w3host').isVisible()};
  const isIsle=()=>p.waitForFunction(()=>ML.ISLE.open&&!ML.W3D.town,null,{timeout:9000}).then(()=>true,()=>false);
  const only=process.argv[2]?process.argv[2].split(','):Object.keys(towns);
  for(const t of only){const hs=towns[t];ok('섬을 누르면 그 거리로: '+t,await enter(t));await p.waitForTimeout(700);
    if(t===only[0]){const x0=await p.evaluate(()=>ML.T3.G.camLook.x);await T('touchStart',[{x:900,y:500,id:1}]);for(let i=1;i<=8;i++){await T('touchMove',[{x:900-i*70,y:500,id:1}]);await p.waitForTimeout(16)}await T('touchEnd',[]);await p.waitForTimeout(700);
      const x1=await p.evaluate(()=>ML.T3.G.camLook.x);ok('옆으로 밀면 마을이 흐르고, 놀이로 잘못 들어가지 않음',x1-x0>4&&await cur()==='home',x0.toFixed(1)+' → '+x1.toFixed(1))}
    const ws=await p.evaluate(()=>ML.W3D.wagons),zs=ws.filter(w=>w!=='home'),X=i=>(hs.length-1)*7+6+3.3*i+1.3;
    for(const [id,x] of [...hs.map((h,i)=>[h,i*7]),...zs.map(z=>[z,X(ws.indexOf(z))])]){
      await p.evaluate(x=>ML.W3D.look(x),x);await p.waitForTimeout(450);const at=await p.evaluate(k=>ML.W3D.spot(k),id),inside=at&&at[0]>60&&at[0]<1120&&at[1]>60&&at[1]<780;if(inside)await tap(...at);
      await p.waitForFunction(k=>ML.current()===k,id,{timeout:9000}).catch(()=>{});const got=await cur();
      if(got===id){await p.waitForTimeout(250);await p.locator('#'+id+' [data-go="home"]').first().click();await p.waitForTimeout(700)}
      ok('콕 하면 들어가고, 뒤로 단추로 그 거리에 돌아옴: '+id,inside&&got===id&&await cur()==='home'&&(await p.evaluate(()=>ML.W3D.town))===t,got)}
    if(t===only[0]){await p.evaluate(x=>ML.W3D.look(x),X(0));await p.waitForTimeout(450);const at=await p.evaluate(()=>ML.W3D.spot('home'));if(at)await tap(...at);ok('기차를 타면 섬 고르기로',await isIsle())}
    else{const b=await p.locator('.w3host .t3-back').boundingBox();await tap(b.x+b.width/2,b.y+b.height/2);ok('왼쪽 위 단추로 섬 고르기로: '+t,await isIsle())}
    await p.waitForTimeout(700)}
  await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(700);ok('세로로 돌려도 3D 마을이 가로로 눕혀 나옴',await p.evaluate(()=>ML.W3D.mode==='3d'&&ML_DOOR.turned&&innerWidth>innerHeight)&&await p.evaluate(()=>ML.ISLE.open));
  await p.setViewportSize({width:1024,height:768});await p.waitForTimeout(900);ok('다시 가로로 돌리면 3D 마을',await p.evaluate(()=>ML.W3D.mode==='3d'&&!ML_DOOR.turned&&ML.ISLE.open));
  ok('오류 없음',!errs.length,[...new Set(errs)].slice(0,4).join(' | '));await b.close();console.log(bad?'실패 '+bad+'개':'모두 통과');process.exit(bad?1:0);
})().catch(e=>{console.error('실패',e.message.split('\n')[0]);process.exit(1)});
