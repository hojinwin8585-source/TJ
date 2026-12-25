/* 태블릿 가로 화면 검사: node tests/landscape.js   (SIZE=1024x768 처럼 크기를 바꿀 수 있고, SHOT_DIR=폴더 를 주면 캡처를 저장)
   화면마다: 1) 오류 없음  2) 카드 110px 이상 · 화면 안에 다 보임 · 서로 안 겹침  3) 무대가 화면의 60% 이상
            4) 뒤로 가기 단추를 아무것도 가리지 않음  5) 가로 스크롤 없음
   시작 카드 · 손님이 있는 화면은 콕 눌러 한 단계 들어간 뒤에도 같은 검사를 합니다. */
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'?v=3d',SHOT=process.env.SHOT_DIR||'';
const [VW,VH]=(process.env.SIZE||'1180x820').split('x').map(Number);
const MIN=110,STAGE=.6;
const IDS=('zone-cook zone-salon zone-school zone-music zone-myroom pizza bakery restaurant dishes2 chores2 routine2 icecream2 xmashouse petsalon nailshop clothes '+
  'makeup2 coloring draw words maze jobs animals jelly shapes trace explore sounds rhythm music videos').split(' ');
/* what to tap to go one step in: a waiting customer or a start card */
const ENTER='.pz-lobby button,.bk-lobby button,.rs-lobby button,.ic-lobby button,.ps-lobby button,.ns-lobby button,.cl-lobby button,.mk-seat,.cl-mate,.sh-start .sh-card';
let fails=0,n=0;
const ok=(name,cond,info)=>{n++;if(!cond)fails++;if(!cond||process.env.V)console.log((cond?'통과':'실패')+' | '+name+(info?' | '+info:''))};

function look(a){
  const {MIN,ENTER}=a,W=innerWidth,H=innerHeight,cur=[...document.querySelectorAll('#app .screen')].find(s=>!s.hidden&&s.getClientRects().length);
  if(!cur)return null;
  const R=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
  const seen=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>1&&r.height>1&&c.visibility!=='hidden'&&+c.opacity>.05&&!e.closest('[hidden]')};
  const hit=(p,q)=>Math.min(p.r,q.r)-Math.max(p.l,q.l)>4&&Math.min(p.b,q.b)-Math.max(p.t,q.t)>4;
  const nm=e=>(e.className&&String(e.className.baseVal||e.className).split(' ')[0]||e.tagName)+(e.id?'#'+e.id:'');
  const scroller=e=>{for(let p=e.parentElement;p&&p!==cur.parentElement;p=p.parentElement){const o=getComputedStyle(p).overflowY;if((o==='auto'||o==='scroll')&&p.scrollHeight>p.clientHeight+2)return true}return false};
  const cards=[...cur.querySelectorAll('.ls-tray button,.ps-panel button,.ns-panel button,.sh-start .sh-card,.sh-tiles .tile,.sgrid>*,.animal-grid>*')].filter(seen);
  const bad=[],rs=cards.map(e=>({e,r:R(e)}));
  rs.forEach(({e,r})=>{
    if(Math.min(r.w,r.h)<MIN-.5)bad.push(`작음 ${nm(e)} ${Math.round(r.w)}x${Math.round(r.h)}`);
    if(!scroller(e)&&(r.l<-1||r.t<-1||r.r>W+1||r.b>H+1))bad.push(`화면 밖 ${nm(e)} ${Math.round(r.l)},${Math.round(r.t)}~${Math.round(r.r)},${Math.round(r.b)}`)});
  rs.forEach((p,i)=>rs.slice(i+1).forEach(q=>{if(!p.e.contains(q.e)&&!q.e.contains(p.e)&&hit(p.r,q.r))bad.push(`겹침 ${nm(p.e)}/${nm(q.e)}`)}));
  /* the stage: the common one, or the content below the header on the older screens */
  const head=cur.querySelector('.sh-head,.bar'),st=cur.querySelector('.ls-stage'),old=[...cur.children].filter(e=>e!==head&&seen(e));
  let area;if(st&&seen(st)){const r=R(st);area=r.w*r.h}else{const x=old.map(R),l=Math.min(...x.map(r=>r.l)),t=Math.min(...x.map(r=>r.t)),r=Math.max(...x.map(r=>r.r)),b=Math.min(H,Math.max(...x.map(r=>r.b)));area=(r-l)*(b-t);
    const c=cur.querySelector('canvas');if(c&&seen(c)){const q=R(c);area=q.w*q.h}}
  const back=[...cur.querySelectorAll('.sh-back,.sh-head button,.bar button')].filter(seen)[0],br=back&&R(back),over=[];
  if(back){[[.5,.5],[.25,.3],[.75,.3],[.25,.75],[.75,.75]].forEach(([x,y])=>{const e=document.elementFromPoint(br.l+br.w*x,br.t+br.h*y);if(!e||!(back===e||back.contains(e)))over.push(e?nm(e):'없음')});rs.forEach(({e,r})=>{if(e!==back&&hit(r,br))over.push(nm(e))})}
  const en=[...cur.querySelectorAll(ENTER)].filter(seen),e2=en[Math.min(1,en.length-1)],er=e2&&R(e2);
  return{id:cur.id,cards:cards.length,bad:[...new Set(bad)],area:area/(W*H),back:br&&[br.w,br.h],over:[...new Set(over)],wide:document.documentElement.scrollWidth>W+1,enter:er&&[er.l+er.w/2,er.t+er.h*.6]};
}

(async()=>{
  const t0=Date.now(),b=await chromium.launch();let next=0;if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
  const worker=async()=>{
    const ctx=await b.newContext({viewport:{width:VW,height:VH},hasTouch:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('mallang_settings',JSON.stringify({timer:0}))});await p.reload();await p.waitForTimeout(700);
    const check=async(name,shot)=>{
      const o=await p.evaluate(look,{MIN,ENTER});if(SHOT)await p.screenshot({path:path.join(SHOT,shot+'.png')});
      ok(name+': 화면이 열림',!!o);if(!o)return null;
      ok(name+': 카드 110px 이상 · 화면 안 · 안 겹침',!o.bad.length,o.bad.slice(0,4).join(' / '));
      ok(name+': 무대가 화면의 60% 이상',o.area>=STAGE,Math.round(o.area*100)+'%');
      ok(name+': 뒤로 가기 64px 이상, 가려지지 않음',o.back&&Math.min(...o.back)>=63.5&&!o.over.length,JSON.stringify(o.back)+' '+o.over.join(','));
      ok(name+': 가로 스크롤 없음',!o.wide);
      return o;
    };
    while(next<IDS.length){
      const id=IDS[next++];errs.length=0;
      await p.evaluate(x=>window.ML.go(x),id);await p.waitForTimeout(1300);
      const o=await check(id,id);
      if(o&&o.enter){
        await p.touchscreen.tap(o.enter[0],o.enter[1]);await p.waitForTimeout(3000);
        const q=await check(id+' 한 단계 안',id+'_in');ok(id+': 콕 누르면 안으로 들어감',q&&!(q.enter&&Math.abs(q.enter[0]-o.enter[0])<2&&Math.abs(q.enter[1]-o.enter[1])<2));
      }
      ok(id+': 오류 없음',!errs.length,errs.slice(0,2).join(' / ').slice(0,200));
    }
    await ctx.close();
  };
  await Promise.all([worker(),worker(),worker()]);await b.close();
  console.log(`${VW}x${VH} · 화면 ${IDS.length}개 · 검사 ${n}개 · 실패 ${fails}개 · ${((Date.now()-t0)/1000).toFixed(0)}초`);
  process.exit(fails?1:0);
})().catch(e=>{console.error('실패',e);process.exit(1)});
