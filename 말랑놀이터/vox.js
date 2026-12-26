/* 말랑 놀이터 — 미리 녹음한 말 (window.ML_VOX)
   기기에 목소리가 없거나 기계 같아도 늘 같은 또렷한 목소리로 말하게 합니다. 놀이마다 voice/<묶음>.js 를 그때 받습니다.
   녹음에 없는 말(아이 이름이 든 말 등)만 기기 목소리로 넘어갑니다. 만드는 법: 설계/목소리/ */
(()=>{
const PACK={ball3d:'ball',bath3d:'care',princess3d:'care',dress3d:'care',gem3d:'gem',cake3d:'home',burger3d:'home',tidy3d:'home',day3d:'home',doctor3d:'home',house3d:'house',maze3d:'land',farm3d:'land',paint3d:'land',dance3d:'land',xmas3d:'land',face3d:'land',count3d:'learn',shapes3d:'learn',words3d:'learn',band3d:'learn',claw3d:'park',market3d:'park',cook3d:'park',pasta3d:'pasta',photo3d:'photo',pizza3d:'play',fire3d:'play',ride3d:'ride',pair3d:'ride',safari3d:'safari',seol3d:'seol',ice3d:'shop',hair3d:'shop',nail3d:'shop',snow3d:'snow',mermaid3d:'story',uni3d:'uni'};
const FOOD=['home','park','pasta','play','shop','ride','learn','house'];
const HAVE='ball ball3d band3d base bath3d book1 book2 book3 book4 book5 burger3d cake3d care claw3d cook3d count3d dance3d day3d doctor3d dress3d face3d farm3d fire3d first food gem gem3d hair3d home house house3d ice3d land learn market3d maze3d mermaid3d nail3d paint3d pair3d park pasta pasta3d photo3d pizza3d play princess3d ride ride3d safari safari3d seol seol3d shapes3d shop snow snow3d story tidy3d uni uni3d words3d xmas3d';   // 있는 묶음 이름들(묶기.py 가 적음)
const V={},ST={};let wait=0;
const key=(l,s)=>(l==='ko'?'k':'e')+String(s||'').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
function load(p){return ST[p]||(ST[p]=new Promise(r=>{wait++;const e=document.createElement('script');e.src='voice/'+p+'.js';const f=ok=>{wait--;if(!ok)delete ST[p];r(ok);e.remove()};e.onload=()=>f(true);e.onerror=()=>f(false);document.head.appendChild(e)}))}
/* join: 낱말 소리 + 이어지는 말로 한 문장을 만듦(예: "사자!" + "어디 있을까?"). 조각은 녹음된 글이거나 소리(base64) */
const get=(l,s)=>{const c=V[key(l,s)];if(!Array.isArray(c))return c||null;const p=c.map(x=>x.length>60?x:V[key(l,x)]);return p.every(Boolean)?p:null};
window.ML_VOX={PACK,FOOD,HAVE,key,load,put(p,o){Object.assign(V,o)},get,join(l,s,parts){const k=key(l,s);if(!V[k]&&parts.every(Boolean))V[k]=parts},
  list(id){const p=PACK[id],h=HAVE.split(' ');return['base',id,p,FOOD.includes(p)?'food':'',...(!id||p||id==='home'?[]:h.filter(x=>/^book/.test(x)))].filter((x,i,a)=>x&&h.includes(x)&&a.indexOf(x)===i)},need(id){const l=this.list(id);(HAVE.includes('first')?load('first'):Promise.resolve()).then(()=>l.forEach(load))},get busy(){return wait>0},get size(){return Object.keys(V).length}};
})();
