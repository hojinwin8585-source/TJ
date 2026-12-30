/* 3D 놀이 끝까지 하기: node tests/play3d.js [놀이,놀이] [방식]
   45개 놀이 × 5단계(인어공주는 7편, 별빛 무도회는 6편, 찾기 놀이는 8단계)를 손가락(CDP 터치)으로 끝까지 해 봅니다. 방식: normal(시키는 대로) · tap(콕만) · rub(쓱쓱만) · thumb(왼손 엄지를 가장자리에 댄 채).
   OUT=snow 처럼 앞에 붙이면 공주 옷방·드레스 공방의 나들이 장소를 정합니다(outing3d.js).
   그리는 일은 끄고(ML.__t3NoDraw) 시간은 4배로 돌려 빨리 봅니다. 한 판의 터치 수가 설계/3D/터치상담.md의 한도를 넘지 않는지도 봅니다. */
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'?v=3d';
const ALL=['laby3d','find3d','mess3d','diff3d','xylo3d','draw3d','trace3d','bread3d','snow3d','seol3d','house3d','pasta3d','dumpling3d','safari3d','photo3d','gem3d','uni3d','ride3d','pair3d','claw3d','market3d','cook3d','ball3d','pizza3d','bath3d','princess3d','fire3d','count3d','shapes3d','words3d','band3d','mermaid3d','dress3d','ice3d','hair3d','nail3d','cake3d','burger3d','tidy3d','day3d','doctor3d','pet3d','maze3d','farm3d','paint3d','dance3d','xmas3d','face3d'];
const games=(process.argv[2]&&process.argv[2]!=='all')?process.argv[2].split(','):ALL,modes=(process.argv[3]||'normal,tap,rub,thumb').split(',');
const TURN=!!process.env.TURN;   // TURN=1: 세로로 든 채 눕혀서 그리는 화면(door.js)에서
const MAX=[0,11,13,14,15,16,16,16];   // 터치상담 1번 표 + 여유 2
/* 요리와 네일은 부모 의견에 따라 썰기·젓기·올리기를 아이가 직접 하므로 더 많습니다 */
/* 찾기 놀이는 부모가 정한 개수(5·10·15·20)만큼 */
const FIND={find3d:[5,10,15,20],mess3d:[5,10,15,20],diff3d:[3,5,6,7,8]};
/* 미로는 길이 꺾일 때마다 손을 뗐다고 치고 셉니다(아이는 한 번에 쭉 끌어도 됨) */
const LABY=[12,22,26,38,38,52,55,60];
const COOK=/^(pasta3d|dumpling3d|cook3d|burger3d|pizza3d|nail3d|bath3d|hair3d|face3d|princess3d|dress3d|gem3d|seol3d|cake3d|xylo3d|bread3d|snow3d|uni3d|pet3d)$/;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const jobs=[];for(const m of modes)for(const g of games)for(const l of (FIND[g]&&g!=='diff3d'?(m==='normal'?[1,2,3,4,5,8]:[1,3,6]):g==='mermaid3d'?[1,2,3,4,5,6,7]:g==='laby3d'?(m==='normal'?[1,2,3,4,5,6,7,8]:[1,4,8]):g==='doctor3d'?[1,2,3,4,5,6,7]:g==='cake3d'?[1,2,3,4,5,6,7,8,9,10,11,12]:g==='ball3d'||g==='farm3d'||g==='pet3d'||g==='draw3d'||g==='dumpling3d'?[1,2,3,4,5,6]:m==='normal'?[1,2,3,4,5]:[1,3,5]))jobs.push([g,l,m]);
  let bad=0,ok=0;
  async function one([id,lv,mode]){
    const cx=await b.newContext({viewport:TURN?{width:820,height:1180}:{width:1180,height:820},hasTouch:true});const p=await cx.newPage();const errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,300))});
    await p.addInitScript(()=>{window.__t3NoDraw=1;localStorage.setItem('mallang_cast',JSON.stringify({hero:{setup:true,name:'하은'}}));localStorage.setItem('mallang_settings',JSON.stringify({timer:0}))});
    await p.goto(URL);if(TURN){await p.waitForTimeout(150);await p.evaluate(()=>ML_DOOR.skip())}await p.evaluate(([i,l,o])=>{ML.__t3Speed=4;ML.__t3Ratio=.2;ML.__t3NoDraw=1;ML.__t3Level=l;ML.__t3Out=o;ML.go(i)},[id,lv,process.env.OUT||'']);
    const c=await cx.newCDPSession(p);let extra=mode==='thumb'?[{x:6,y:520,id:9}]:[];
    const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:TURN?pts.map(q=>({...q,x:820-q.y,y:q.x})):pts});
    if(extra.length){await p.waitForTimeout(500);await T('touchStart',extra)}
    const t0=Date.now();let n=0,done=false,last=null;const log=[];
    while(Date.now()-t0<75000){
      await p.waitForTimeout(80);const s=await p.evaluate(()=>{const q=ML.T3.probe();return Object.assign({cur:ML.current()},q,{finished:ML.__t3Done||0})});
      if(s.cur!==id){errs.push('놀이에서 나감: '+s.cur);break}if(s.finished){done=true;break}if(!s.type||!s.at)continue;
      const [x,y]=s.at;n++;log.push(s.type);const f=(a,b)=>{last={x:Math.round(a),y:Math.round(b),id:1};return[...extra,last]};
      await T('touchStart',f(x,y));
      if(mode==='rub'||(mode!=='tap'&&s.type==='rub')){/* 쓱쓱은 아이처럼 다 될 때까지(많아야 3초쯤) 문지릅니다 */const long=s.type==='rub'?110:14;for(let i=1;i<=long;i++){await T('touchMove',f(x+Math.sin(i*1.7)*80,y+Math.cos(i*1.2)*60));await p.waitForTimeout(12);if(i%6===0&&s.type==='rub'&&await p.evaluate(t=>{const q=ML.T3.probe();return !q||q.t0!==t},s.t0))break}
        if(s.type==='drag'&&s.to)await T('touchMove',f(s.to[0],s.to[1]))}
      else if(mode!=='tap'&&s.type==='drag'&&s.to){for(let i=1;i<=4;i++){await T('touchMove',f(x+(s.to[0]-x)*i/4,y+(s.to[1]-y)*i/4));await p.waitForTimeout(12)}}
      else if(mode!=='tap'&&s.type==='hold')await p.waitForTimeout(420);
      await T('touchEnd',extra.length?[last]:[]);await p.waitForTimeout(s.type==='rub'||s.type==='hold'?150:40);
    }
    const lim=id==='laby3d'?(mode==='normal'?LABY[lv-1]:99):FIND[id]?(FIND[id][lv-1]||20)+3:mode==='normal'?MAX[Math.min(lv,7)]+/* 부모님이 '실제 순서 그대로'를 부탁하셔서 요리 놀이는 손 씻기·씻기·불 켜기만큼 더 허용 */(COOK.test(id)?10:0)+(id==='cake3d'||id==='pizza3d'||id==='dumpling3d'?7:0)+(id==='ice3d'?5:0)/* 아이스크림은 아이가 네 스쿱까지 쌓음(부모님 부탁) *//* 케이크와 피자는 여러 번 자르고 셋이 나눠 먹음(부모님 부탁) */:99,over=n>lim;if(!done||errs.length||over){bad++;console.log('X',id,lv+'단계',mode,done?'끝':'못 끝냄','터치',n,over?'(한도 '+lim+' 넘음)':'',[...new Set(errs)].slice(0,3).join(' | '),done?'':log.slice(-5).join(','))}
    else{ok++;console.log('O',id,lv+'단계',mode,'터치',n,((Date.now()-t0)/1000).toFixed(0)+'초')}
    await cx.close();
  }
  await Promise.all([0,1,2].map(async()=>{while(jobs.length)await one(jobs.shift())}));
  console.log('passed:',ok,'failed:',bad);await b.close();process.exit(bad?1:0);
})();
