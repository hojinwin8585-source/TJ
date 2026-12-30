/* 말랑 놀이터 — 미리 녹음한 말 (window.ML_VOX)
   기기에 목소리가 없거나 기계 같아도 늘 같은 또렷한 목소리로 말하게 합니다. 놀이마다 voice/<묶음>.js 를 그때 받습니다.
   녹음에 없는 말(아이 이름이 든 말 등)만 기기 목소리로 넘어갑니다. 만드는 법: 설계/목소리/ */
(()=>{
const PACK={ball3d:'ball',bath3d:'care',princess3d:'care',dress3d:'care',gem3d:'gem',cake3d:'cake',xylo3d:'more',draw3d:'more',trace3d:'more',bread3d:'more',burger3d:'home',tidy3d:'home',day3d:'home',doctor3d:'home',house3d:'house',maze3d:'land',farm3d:'land',paint3d:'land',dance3d:'land',xmas3d:'land',face3d:'beauty',count3d:'learn',shapes3d:'learn',words3d:'learn',band3d:'learn',claw3d:'park',market3d:'park',cook3d:'park',pasta3d:'pasta',dumpling3d:'pasta',photo3d:'photo',pizza3d:'play',fire3d:'play',ride3d:'ride',pair3d:'ride',safari3d:'safari',seol3d:'seol',ice3d:'shop',pet3d:'pet',hair3d:'shop',nail3d:'beauty',snow3d:'snow',mermaid3d:'story',uni3d:'uni',find3d:'find',mess3d:'mess',diff3d:'find',laby3d:'laby'};
const FOOD=['find','mess','home','cake','park','pasta','play','shop','ride','learn','house'];
const HAVE='b_bakery b_chores b_clothes b_coloring b_dishes b_explore b_icecream b_jobs b_learn b_makeup b_maze b_nailshop b_pizzashop b_play2 b_play3 b_princess b_restaurant b_room b_routine b_salon b_xmas ball ball3d band3d base bath3d beauty book burger3d cake cake3d care claw3d cook3d count3d dance3d day3d doctor3d dress3d dumpling3d face3d farm3d find fire3d first food gem3d hair3d home house house3d ice3d laby land market3d maze3d mermaid3d mess more nail3d paint3d pair3d park pasta pasta3d pet3d photo3d pizza3d play princess3d ride ride3d safari safari3d seol seol3d shapes3d shop snow snow3d story tidy3d uni uni3d words3d xmas3d';   // 있는 묶음 이름들(묶기.py 가 적음)
/* 예전 그림책 놀이가 어느 파일 것인지: 그 파일의 말(b_파일)과 함께 쓰는 말(book)만 받음 */
const BOOK={};Object.entries({play2:'dishes chores routine jobdress jobmatch dispatch dressup makeup nails sounds videos',play3:'bread cake stamps',pizzashop:'pizza',salon:'petsalon',nailshop:'nailshop',maze:'maze',learn:'jelly shapes trace',explore:'explore rhythm music',dishes:'dishes2',chores:'chores2',bakery:'bakery',restaurant:'restaurant',icecream:'icecream2',routine:'routine2',makeup:'makeup2',clothes:'clothes',jobs:'jobs',xmas:'xmashouse',coloring:'coloring',room:'zone-myroom'}).forEach(([f,l])=>l.split(' ').forEach(i=>BOOK[i]='b_'+f));
const V={},ST={};let wait=0,turn=0;
const key=(l,s)=>(l==='ko'?'k':'e')+String(s||'').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
function load(p){return ST[p]||(ST[p]=new Promise(r=>{wait++;const e=document.createElement('script');e.src='voice/'+p+'.js';const f=ok=>{wait--;if(!ok)delete ST[p];r(ok);e.remove()};e.onload=()=>f(true);e.onerror=()=>f(false);document.head.appendChild(e)}))}
/* join: 낱말 소리 + 이어지는 말로 한 문장을 만듦(예: "사자!" + "어디 있을까?"). 조각은 녹음된 글이거나 소리(base64) */
const get=(l,s)=>{const c=V[key(l,s)];if(!Array.isArray(c))return c||null;const p=c.map(x=>x.length>60?x:V[key(l,x)]);return p.every(Boolean)?p:null};
window.ML_VOX={PACK,FOOD,HAVE,key,load,put(p,o){Object.assign(V,o)},get,join(l,s,parts){const k=key(l,s);if(!V[k]&&parts.every(Boolean))V[k]=parts},
  list(id){const p=PACK[id],h=HAVE.split(' ');return(!id||id==='home'?['first','base']:p?[id,p,'base',FOOD.includes(p)?'food':'']:[BOOK[id],id==='clothes'||id==='dressup'?'b_princess':'','book','base']).filter((x,i,a)=>x&&h.includes(x)&&a.indexOf(x)===i)},/* 급한 것부터 하나씩: 지금 놀이의 말 → 함께 쓰는 말. 다른 놀이로 옮기면 남은 줄은 그만두고 새 놀이 것부터 */
  async need(id){const t=++turn,l=this.list(id);for(const p of l){if(t!==turn)return;await load(p)}},get busy(){return wait>0},get size(){return Object.keys(V).length}};
})();
