/* 동물 미용실 v2 — 가게 앞에서 손님을 골라 데려오고, 손가락을 따라오는 도구로 씻기고, 마음대로 꾸며 줘요 (만 2세 기준)
   동작은 콕, 쓱쓱, 카드 고르기(동물에게 끌어다 놓아도 됨, 자리는 대충이어도 붙음). 꾸미기는 아이가 거울을 눌러야 끝나요.
   숫자는 MLCFG.games.petsalon (lobby, needs, tools, reactions, dressing, progressBar, levels, petStates, itemUnlock, photoItems), touch, calm, sound, progress 에서 읽습니다.
   2-나: 칸마다 변하는 모습(ART.petLayer), 단계표(levels)와 단계 엔진(ML.Progress, 별 3칸), 손님이 늘수록 장식이 늘어남(itemUnlock), 사진 장식 자리(photoItems). */
(()=>{
'use strict';
const M=window.ML,P=M&&M.P2,A=window.ART;if(!P||!A||!M.Guide||!P.makeTool)return;
const {say,sfx,tone,pick,rand,shuffle,cap,games,actx,store,batchim}=M;
const {life,noise,SFX}=P;
const id='petsalon',L=life(id),OL=A.OL,S=`stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const cur=()=>M.current();
const CF=M.CFG,CALM=CF.calm,PAL=CALM.palette,VO=CF.voice,BLOOM=(CALM.colorPolicy||{}).bloomMs||600;
const PS=(CF.games||{}).petsalon||{},NEEDS=PS.needs||[],TOOLS=PS.tools||{},COV=TOOLS.coverage||{},DRS=PS.dressing||{},LOB=PS.lobby||{};
const WAITING=LOB.waiting||3,IDLE_HINT=DRS.idleHintMs||30000,MIRROR_AFTER=8000;
/* P18-가: motion (threeBeats, secondary, squash, particles, toolFeel, tapAlso, hair), fluffyFix and the long-haired customers (hairCustomers) */
const MOT=CF.motion||{},PART=Object.assign({max:40,fadeMs:800},MOT.particles||{}),HC=PS.hairCustomers||{},HC_FROM=HC.from||2;
const HAIRK=(HC.new||[]).filter(k=>A.KINDS[k.id]);
/* hairCustomers.flow: 씻기 → 헹굼 → 수건으로 꾹꾹 → 드라이 → 빗질 → 머리 모양 고르기 → (장식 → 거울: the free dressing as for everyone) */
const HAIR_FLOW=['foam','rinse','towel','dry','brush','style'];
const STYLES=(HC.styles||[]).map(ko=>A.HAIR_STYLES.find(s=>s.ko===ko)).filter(Boolean);
const isHair=k=>HAIRK.some(h=>h.id===k);
const TAP_MS=450;        // motion.tapAlso has no number: one tap plays one stroke of about half a second
const BEAT={ready:150,after:400};   // motion.threeBeats: 준비 0.15초 → 동작 → 여운 0.4초
const LOG=[],LINKS=[];   // LINKS: the link scenes and how long each took (tests)
const praise=(ko,en)=>{const p=M.nextPraise();return[ko?ko+' '+p[0]:p[0],en?en+' '+p[1]:p[1]]};
const word=k=>{const w=VO.actionWords[k];if(w)say(w.ko,w.en)};
const KINDS=VO.animalNames;   // [{id,ko,en,name}]
/* ---------- levels (games.petsalon.levels) through ML.Progress ----------
   This salon plays the levels whose customers are animals it can draw (1~3). 4 (family faces) and 5 (things from home) come with P4 and P6. */
const PROG=M.Progress||null,LEVELS=(PS.levels||[]).filter(l=>l&&l.level);
/* P4: level 4's customers are the family faces ('가족 얼굴'); without photos that level runs with the animals */
const FAM='가족 얼굴';
const PLAY_MAX=Math.max(1,(i=>i<0?LEVELS.length:i)(LEVELS.findIndex(l=>!(l.customers||[]).length||!(l.customers||[]).every(k=>A.KINDS[k]||k===FAM))));
const BRUSH_FROM=(TOOLS.brush||{}).from||3;
const LEAVES_N=Math.max(1,+(String(((CF.flow||{}).extraSteps||{}).pickLeaves||'').match(/잎\s*(\d+)/)||[0,5])[1]);   // '잎 5개'
const PATS_N=Math.max(1,+(String(((CF.flow||{}).extraSteps||{}).towel||'').match(/콕\s*(\d+)/)||[0,3])[1]);        // '콕 3번'
const LINK_MS=Math.round((+(String(((CF.flow||{}).beats||[])[3]||'').match(/(\d+(?:\.\d+)?)\s*초/)||[0,1.5])[1])*1000);   // '이음 장면(1.5초)'
const lvNo=()=>{const n=PROG?PROG.get(id).level:1;return Math.max(1,Math.min(PLAY_MAX,n|0||1))};
const LV=()=>LEVELS[lvNo()-1]||{customers:KINDS.map(k=>k.id),steps:['foam','rinse','dry'],choose:['head','neck','face'],optionsPerChoice:3,colors:99};
/* a washing step is ready at this level: in the level's steps, or the brush from tools.brush.from */
/* P12-나 flow.extraSteps: pick (나뭇잎 떼기) comes with its customer, towel (수건 톡톡) comes with the dryer, perfume (향수) after dressing at any level */
const EXTRA=['pick','towel','perfume'];
const stepOk=(s,n=lvNo())=>s==='brush'?n>=BRUSH_FROM:s==='pick'||s==='perfume'?true:s==='towel'?stepOk('dry',n):((LEVELS[n-1]||LV()).steps||[]).includes(s);
const stepsOf=(need,n)=>((need&&need.steps)||[]).filter(s=>stepOk(s,n));
/* needs that can come at this level (needs[].from), with at least one step this level has (party has none and needs none) */
const needPool=(n=lvNo())=>NEEDS.filter(x=>(x.from||1)<=n&&(!(x.steps||[]).length||stepsOf(x,n).length));
const openSlots=()=>(LV().choose||['head']).filter(k=>['head','neck','face'].includes(k));
const isFace=k=>String(k).startsWith('fc_');
/* the family faces that have a photo, as customers (ids fc_<face>) */
function faceKinds(){const F=M.Faces;if(!F)return[];try{F.register();return F.list().map(r=>({id:F.kindOf(r.id),ko:F.nameKo(r),en:F.nameEn(r),name:F.nameKo(r),face:1}))}catch(e){return[]}}
const kindOf=k=>KINDS.find(a=>a.id===k)||HAIRK.find(a=>a.id===k)||(isFace(k)&&faceKinds().find(a=>a.id===k))||{id:k,ko:'친구',en:'friend',name:'친구'};
const hairOn=()=>HAIRK.length>0&&lvNo()>=HC_FROM;
const ya=w=>w+(batchim(w)?'아':'야'),iya=w=>w+(batchim(w)?'이야':'야');
const LINE={
  lobby:['누구를 데려올까? 친구를 콕 눌러 봐!','Who comes in next? Tap a friend!'],
  comeIn:a=>[`${ya(a.ko)}, 들어와!`,`Come in, ${a.en}!`],
  muddy:n=>[`안녕! 나는 ${iya(n)}. 진흙에서 놀았어. 깨끗하게 씻겨 줄래?`,`Hi! I'm ${n}. I played in the mud. Can you wash me?`],
  leaves:n=>[`안녕! 나는 ${iya(n)}. 나뭇잎이 잔뜩 붙었어. 씻고 말려 줄래?`,`Hi! I'm ${n}. Leaves all over me! Can you wash and dry me?`],
  tangled:n=>[`안녕! 나는 ${iya(n)}. 털이 엉켰어. 빗어 줄래?`,`Hi! I'm ${n}. My fur is all tangled. Can you comb me?`],
  brush:['손가락을 대면 빗이 따라가요. 쓱쓱 빗어 줘!','The comb follows your finger. Comb comb!'],
  smooth:['매끈매끈!','So smooth!'],
  foam:['손가락으로 쓱쓱! 거품을 내 줘!','Rub rub to make bubbles!'],
  rinse:['손가락을 대면 샤워기가 따라가요. 거품을 씻어 줘!','The shower follows your finger. Wash the bubbles away!'],
  dry:['손가락을 대면 드라이기가 따라가요. 보송보송 말려 줘!','The dryer follows your finger. Blow dry!'],
  dress:['머리나 목이나 얼굴을 콕 눌러 봐! 예쁘게 꾸며 줘!','Tap the head, neck or face to dress up!'],
  tickle:['히히, 간지러워!','Hee hee, that tickles!'],
  sneeze:['에취!','Achoo!'],
  shake:['부르르!','Shake shake!'],
  mirror:['다 꾸몄으면 거울을 콕!','All done? Tap the mirror!'],
  /* P12-나 extra steps (config has what they are, not these sentences) */
  pick:['나뭇잎을 콕콕 떼어 줘!','Pick off the leaves! Tap tap!'],
  picked:['나뭇잎이 다 떨어졌어!','All the leaves are off!'],
  pat:['수건으로 톡톡! 콕 눌러 봐!','Pat pat with the towel! Tap!'],
  perfume:['향수를 칙! 콕 눌러 봐!','A spritz of perfume! Tap!'],
  smell:['음~ 좋은 냄새!','Mmm, smells nice!'],
  /* P18 long-haired customers (config has the flow, not these sentences) */
  hair:n=>[`안녕! 나는 ${iya(n)}. 머리를 감고 예쁘게 해 줄래?`,`Hi! I'm ${n}. Can you wash my hair and make it pretty?`],
  towel:['수건으로 꾹꾹 닦아 줘!','Pat pat with the towel!'],
  style:['어떤 머리를 해 줄까? 하나 골라 봐!','Which hairstyle? Pick one!'],
  knot:['머리를 콕콕 눌러 봐!','Tap tap the hair!'],
  styled:['예쁜 머리 완성!','Pretty hair!'],
  thanks:['고마워!','Thank you!'],
  /* P4 family faces: the name greeting, and the wish for a hair wash */
  here:a=>[`${a.ko}${M.Faces?M.Faces.iga(a.ko):'가'} 오셨어요!`,`${cap(a.en)} is here!`],
  famWash:a=>[`${a.ko}${M.Faces?M.Faces.iga(a.ko):'가'} 머리를 감고 싶대요! 거품을 내 줄래?`,`${cap(a.en)} wants a hair wash! Make some bubbles!`]
};

/* ---------- colours: calm for choosing (hex, light), vivid for the finished result ---------- */
const COLORS=CALM.choiceColors.map(c=>[c.ko,c.en,c.hex,c.light,c.vivid]);
/* ---------- things to wear. Each is drawn around (0,0) and takes (colour, light colour) ---------- */
const WEAR={
  head:[
    {ko:'리본',en:'ribbon',d:(c,l)=>`<path class="rb-tail" d="M-6 6L-20 34L-2 26Z" fill="${l}" ${S}/><path class="rb-tail" d="M6 6L20 34L2 26Z" fill="${l}" ${S}/><path d="M0 0L-40 -24Q-50 0 -40 24Z" fill="${c}" ${S}/><path d="M0 0L40 -24Q50 0 40 24Z" fill="${c}" ${S}/><circle r="11" fill="${l}" ${S}/><path d="M-32 -12q6 -2 10 2" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8" fill="none"/>`},
    {ko:'왕관',en:'crown',d:(c,l)=>`<path d="M-36 20L-42 -18L-18 2L0 -30L18 2L42 -18L36 20Z" fill="#FFD23F" ${S}/><rect x="-37" y="14" width="74" height="13" rx="5" fill="#FFB800" ${S}/><circle cy="-30" r="6.5" fill="${c}" ${S}/><circle cx="-42" cy="-18" r="5.5" fill="${l}" ${S}/><circle cx="42" cy="-18" r="5.5" fill="${l}" ${S}/><circle cy="3" r="6" fill="${c}"/>`},
    {ko:'꽃',en:'flower',d:(c,l)=>`${[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*Math.PI*2/5;return `<circle cx="${(22*Math.cos(a)).toFixed(1)}" cy="${(22*Math.sin(a)).toFixed(1)}" r="16" fill="${c}" ${S}/>`}).join('')}<circle r="13" fill="#FFE066" ${S}/><circle cx="-4" cy="-4" r="3.5" fill="#fff" opacity=".8"/>`},
    {ko:'고깔모자',en:'party hat',d:(c,l)=>`<path d="M0 -44L30 24H-30Z" fill="${c}" ${S}/><path d="M-13 -14L17 -6M-21 4L25 14" stroke="${l}" stroke-width="7" stroke-linecap="round"/><circle cy="-46" r="10" fill="${l}" ${S}/><path d="M-34 24Q0 36 34 24" stroke="${OL}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-34 24Q0 36 34 24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`},
    {ko:'별 머리핀',en:'star clip',d:(c,l)=>A.star(0,0,36,c,S)+`<circle cx="-10" cy="-8" r="4" fill="#fff" opacity=".8"/>`},
    {ko:'하트 머리핀',en:'heart clip',d:(c,l)=>`<path d="M0 30C-44 0 -38 -34 -18 -34C-8 -34 -2 -28 0 -20C2 -28 8 -34 18 -34C38 -34 44 0 0 30Z" fill="${c}" ${S}/><ellipse cx="-16" cy="-18" rx="7" ry="4.5" fill="#fff" opacity=".7" transform="rotate(-30 -16 -18)"/>`},
    /* 2-나 itemUnlock.toDraw */
    {ko:'머리띠',en:'headband',d:(c,l)=>`<path d="M-50 30Q-52 -26 0 -28Q52 -26 50 30" fill="none" stroke="${OL}" stroke-width="17" stroke-linecap="round"/><path d="M-50 30Q-52 -26 0 -28Q52 -26 50 30" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M-36 -8Q-30 -20 -18 -24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>${[-26,0,26].map((x,i)=>`<circle cx="${x}" cy="${(-28+Math.abs(x)*.28).toFixed(1)}" r="6.5" fill="${l}" ${S}/>`).join('')}`},
    {ko:'밀짚모자',en:'sun hat',d:(c,l)=>`<ellipse cy="16" rx="54" ry="15" fill="${l}" ${S}/><path d="M-28 16Q-30 -28 0 -30Q30 -28 28 16Z" fill="${l}" ${S}/><path d="M-28 6Q0 16 28 6L28 14Q0 24 -28 14Z" fill="${c}" ${S}/><g transform="translate(20 4)">${[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*Math.PI*2/5;return `<circle cx="${(7*Math.cos(a)).toFixed(1)}" cy="${(7*Math.sin(a)).toFixed(1)}" r="5.5" fill="${c}" ${S}/>`}).join('')}<circle r="4.5" fill="#FFE066" stroke="${OL}" stroke-width="2"/></g><path d="M-18 -16Q-12 -24 -2 -25" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`}
  ],
  neck:[
    {ko:'나비넥타이',en:'bow tie',d:(c,l)=>`<path d="M0 0L-34 -18Q-40 0 -34 18Z" fill="${c}" ${S}/><path d="M0 0L34 -18Q40 0 34 18Z" fill="${c}" ${S}/><rect x="-8" y="-9" width="16" height="18" rx="6" fill="${l}" ${S}/>`},
    {ko:'목도리',en:'scarf',d:(c,l)=>`<path d="M12 6L26 44L8 46L2 12Z" fill="${c}" ${S}/><path d="M-48 -10Q0 14 48 -10L46 8Q0 32 -46 8Z" fill="${c}" ${S}/><path d="M-30 2l4 12M-8 8l2 12M14 8l-2 12M34 0l-4 12" stroke="${l}" stroke-width="5" stroke-linecap="round"/>`},
    {ko:'목걸이',en:'necklace',d:(c,l)=>`${[-40,-28,-15,0,15,28,40].map((x,i)=>`<circle cx="${x}" cy="${(-6+14*(1-Math.pow(x/40,2))).toFixed(1)}" r="7" fill="${i%2?l:c}" ${S}/>`).join('')}<path d="M0 34C-18 22 -16 8 -8 8C-4 8 -1 11 0 14C1 11 4 8 8 8C16 8 18 22 0 34Z" fill="${c}" ${S}/>`},
    {ko:'방울 목걸이',en:'bell collar',d:(c,l)=>`<path d="M-46 -8Q0 14 46 -8L45 4Q0 26 -45 4Z" fill="${c}" ${S}/><circle cy="20" r="13" fill="#FFD23F" ${S}/><path d="M-8 22h16M0 22v8" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><circle cx="-4" cy="14" r="3" fill="#fff" opacity=".8"/>`},
    /* 2-나 itemUnlock.toDraw */
    {ko:'꽃목걸이',en:'flower lei',d:(c,l)=>[-42,-28,-14,0,14,28,42].map((x,i)=>{const y=-8+18*(1-Math.pow(x/42,2));return `<g transform="translate(${x} ${y.toFixed(1)})">${[0,1,2,3,4].map(j=>{const a=-Math.PI/2+j*Math.PI*2/5;return `<circle cx="${(6*Math.cos(a)).toFixed(1)}" cy="${(6*Math.sin(a)).toFixed(1)}" r="5.5" fill="${i%2?l:c}" stroke="${OL}" stroke-width="2.4"/>`}).join('')}<circle r="3.6" fill="#FFE066"/></g>`}).join('')},
    {ko:'진주 목걸이',en:'pearl necklace',d:(c,l)=>`${[-44,-36,-27,-18,-9,0,9,18,27,36,44].map(x=>{const y=-8+16*(1-Math.pow(x/44,2));return `<circle cx="${x}" cy="${y.toFixed(1)}" r="5.6" fill="${l}" stroke="${OL}" stroke-width="2.4"/><circle cx="${x-1.8}" cy="${(y-1.8).toFixed(1)}" r="1.7" fill="#fff"/>`}).join('')}<path d="M0 14Q10 26 0 36Q-10 26 0 14Z" fill="${c}" ${S}/><circle cx="-2" cy="24" r="2.2" fill="#fff" opacity=".8"/>`}
  ],
  face:[
    {ko:'동그란 안경',en:'round glasses',d:(c,l)=>`<circle cx="-26" r="20" fill="rgba(255,255,255,.35)" stroke="${OL}" stroke-width="9"/><circle cx="26" r="20" fill="rgba(255,255,255,.35)" stroke="${OL}" stroke-width="9"/><path d="M-7 -2Q0 -8 7 -2" stroke="${OL}" stroke-width="9" fill="none"/><circle cx="-26" r="20" fill="none" stroke="${c}" stroke-width="4.5"/><circle cx="26" r="20" fill="none" stroke="${c}" stroke-width="4.5"/><path d="M-7 -2Q0 -8 7 -2" stroke="${c}" stroke-width="4.5" fill="none"/>`},
    {ko:'선글라스',en:'sunglasses',d:(c,l)=>`<path d="M-46 -12H-8Q-6 16 -27 16Q-46 16 -46 -12Z" fill="#4A3F6B" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="M46 -12H8Q6 16 27 16Q46 16 46 -12Z" fill="#4A3F6B" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="M-8 -8H8" stroke="${c}" stroke-width="5"/><path d="M-40 -6l8 10M14 -6l8 10" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`},
    {ko:'볼 스티커',en:'cheek stickers',card:'translate(0 -44) scale(1.7)',d:(c,l)=>`<g transform="translate(-48 26) scale(.36)"><path d="M0 30C-44 0 -38 -34 -18 -34C-8 -34 -2 -28 0 -20C2 -28 8 -34 18 -34C38 -34 44 0 0 30Z" fill="${c}" ${S}/></g><g transform="translate(48 26)">${A.star(0,0,13,c,S)}</g>`},
    /* 2-나 itemUnlock.toDraw */
    {ko:'하트 안경',en:'heart glasses',d:(c,l)=>{const H=x=>`M${x} 18C${x-30} 0 ${x-26} -22 ${x-12} -22C${x-6} -22 ${x-1} -18 ${x} -12C${x+1} -18 ${x+6} -22 ${x+12} -22C${x+26} -22 ${x+30} 0 ${x} 18Z`;
      return `<path d="${H(-26)}" fill="rgba(255,255,255,.35)" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/><path d="${H(26)}" fill="rgba(255,255,255,.35)" stroke="${OL}" stroke-width="9" stroke-linejoin="round"/><path d="M-8 -6Q0 -12 8 -6" stroke="${OL}" stroke-width="9" fill="none"/><path d="${H(-26)}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="round"/><path d="${H(26)}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-8 -6Q0 -12 8 -6" stroke="${c}" stroke-width="4.5" fill="none"/><path d="M-36 -10l6 -4M16 -10l6 -4" stroke="${l}" stroke-width="3" stroke-linecap="round"/>`}},
    {ko:'별 스티커',en:'star stickers',card:'translate(0 -44) scale(1.7)',d:(c,l)=>`<g transform="translate(-48 26)">${A.star(0,0,13,c,S)}</g><g transform="translate(-34 40)">${A.star(0,0,7,l,`stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"`)}</g><g transform="translate(48 26)">${A.star(0,0,13,c,S)}</g><g transform="translate(34 40)">${A.star(0,0,7,l,`stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"`)}</g>`}
  ]
};
const SLOTS=['head','neck','face'];
/* every drawn decoration by its English name (itemUnlock uses these names) */
const ITEM={};SLOTS.forEach(k=>WEAR[k].forEach((it,i)=>{ITEM[it.en]=Object.assign({slot:k,legacy:i},it)}));
/* ---------- itemUnlock: start items, then one more every everyCustomers customers in 'order' ---------- */
const UNL=PS.itemUnlock||{},UNL_EVERY=Math.max(1,UNL.everyCustomers||3),UNL_ORDER=(UNL.order||[]).filter(n=>ITEM[n]),UNL_SLOT=UNL.slotOf||{};
const slotOfItem=n=>UNL_SLOT[n]||(ITEM[n]||{}).slot;
/* ---------- photoItems (P6 puts them in the closet with a category): same rules as drawn ones, a photo instead of a drawing ---------- */
const PHO=PS.photoItems||{},PHO_SLOT=PHO.fromWardrobe||{},WCATS=((CF.wardrobe||{}).categories)||[];
/* P6 우리 물건: head things the grown-up added (items.js) come as photo decorations of the head place */
const ourItems=()=>{try{return M.Items?M.Items.forPlace('salon').map(r=>({id:'photo:'+r.id,slot:'head',photo:r.img,ko:r.ko,en:r.en})):[]}catch(e){return[]}};
function photoItems(){
  const list=store.get('mallang_closet',[]);if(!Array.isArray(list))return ourItems();
  return ourItems().concat(list.map((c,k)=>{if(!c||!c.img)return null;const cat=WCATS.find(w=>w.id===c.cat||w.ko===c.cat||w.id===c.category||w.ko===c.category);const slot=cat&&PHO_SLOT[cat.ko];if(!slot)return null;
    return{id:'photo:'+(c.id||k),slot,photo:c.img,ko:c.name||cat.ko,en:c.en||cat.en}}).filter(Boolean));
}
const itemOf=n=>ITEM[n]||(String(n).startsWith('photo:')?photoItems().find(p=>p.id===n)||null:null);
/* one decoration drawn around (0,0): drawn ones in their colour, photos as they are */
const itemSVG=(it,c,l)=>!it?'':it.photo?`<image href="${it.photo}" x="-54" y="-50" width="108" height="100" preserveAspectRatio="xMidYMid meet"/>`:it.d(c,l);
/* saved frames from before 2-나 keep {idx}: the position in the old lists */
const wornId=(slot,w)=>w?(w.id||(WEAR[slot]&&WEAR[slot][w.idx]&&WEAR[slot][w.idx].en)||null):null;
const SLOT={head:'translate(100 24) scale(.8)',neck:'translate(100 168) scale(.86)',face:'translate(100 100)'};
const SLOT_PT={head:[100,24],neck:[100,168],face:[100,100]},SLOT_SCALE={head:.8,neck:.86,face:1};
const HINT_PT={head:[100,20],neck:[100,164],face:[146,86]};
const ASK={head:['머리에 뭘 달아 줄까? 하나 골라 봐!','What goes on the head? Pick one!'],neck:['목에는 뭘 걸어 줄까?','What goes around the neck?'],face:['얼굴에는 뭘 해 줄까?','What goes on the face?']};

/* ---------- little drawings ---------- */
const ICON={
  sponge:`<svg viewBox="0 0 100 100"><rect x="14" y="26" width="72" height="50" rx="16" fill="${PAL.butter}" ${S}/><circle cx="26" cy="40" r="4" fill="#DDBB60"/><circle cx="74" cy="38" r="4" fill="#DDBB60"/><circle cx="72" cy="62" r="5" fill="#DDBB60"/><circle cx="28" cy="64" r="4.5" fill="#DDBB60"/><g class="tf"><circle class="tf-eye" cx="42" cy="47" r="3.8" fill="${OL}"/><circle class="tf-eye" cx="58" cy="47" r="3.8" fill="${OL}"/><path class="tf-smile" d="M44 55Q50 61 56 55" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path class="tf-grin" opacity="0" d="M43 54Q50 65 57 54Z" fill="#B8474B" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g><circle cx="22" cy="24" r="9" fill="#fff" ${S}/><circle cx="80" cy="76" r="7" fill="#fff" ${S}/></svg>`,
  shower:`<svg viewBox="0 0 100 100"><path d="M86 6Q88 28 62 36" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M86 6Q88 28 62 36" fill="none" stroke="#C8CDD6" stroke-width="6.5" stroke-linecap="round"/><path d="M22 60Q22 34 52 34Q82 34 82 60Z" fill="${PAL.sky}" ${S}/><g class="tf"><circle class="tf-eye" cx="44" cy="47" r="3.6" fill="${OL}"/><circle class="tf-eye" cx="60" cy="47" r="3.6" fill="${OL}"/><path class="tf-smile" d="M47 53Q52 57 57 53" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path class="tf-grin" opacity="0" d="M46 52Q52 60 58 52Z" fill="#B8474B" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g><rect x="18" y="58" width="68" height="11" rx="5.5" fill="#CFE5F4" ${S}/>${[28,40,52,64,76].map(x=>`<circle cx="${x}" cy="63.5" r="2.2" fill="#8FC3E6"/>`).join('')}</svg>`,
  dryer:`<svg viewBox="0 0 100 100"><path d="M52 52L60 90H44L40 54Z" fill="${PAL.lilac}" ${S}/><path d="M16 24H62Q84 24 84 40Q84 56 62 56H16Z" fill="${PAL.rose}" ${S}/><rect x="8" y="26" width="12" height="28" rx="4" fill="#8F7F9C" ${S}/><g class="tf"><g class="tf-eye"><circle cx="40" cy="36" r="4.5" fill="${OL}"/><circle cx="41.5" cy="34.5" r="1.5" fill="#fff"/></g><g class="tf-eye"><circle cx="58" cy="36" r="4.5" fill="${OL}"/><circle cx="59.5" cy="34.5" r="1.5" fill="#fff"/></g><path class="tf-smile" d="M42 44Q49 52 56 44" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/><path class="tf-grin" opacity="0" d="M41 43Q49 55 57 43Z" fill="#B8474B" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/></g></svg>`,
  /* 2-나 tools.brush: a round comb with a little face */
  brush:`<svg viewBox="0 0 100 100"><rect x="40" y="52" width="20" height="40" rx="10" fill="${PAL.lilac}" ${S}/><path d="M14 54Q14 18 50 18Q86 18 86 54Z" fill="${PAL.peach}" ${S}/>${[22,32,42,52,62,72].map(x=>`<path d="M${x+3} 54V70" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M${x+3} 54V69" stroke="${PAL.peach}" stroke-width="2.5" stroke-linecap="round"/>`).join('')}<g class="tf"><circle class="tf-eye" cx="41" cy="36" r="3.8" fill="${OL}"/><circle class="tf-eye" cx="59" cy="36" r="3.8" fill="${OL}"/><path class="tf-smile" d="M44 44Q50 50 56 44" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path class="tf-grin" opacity="0" d="M43 43Q50 54 57 43Z" fill="#B8474B" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g><path d="M24 40Q28 28 40 24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
  /* P18 hairCustomers.flow 수건: a folded towel with a little face */
  towel:`<svg viewBox="0 0 100 100"><path d="M16 30Q16 20 26 20H74Q84 20 84 30V74Q84 84 74 84H26Q16 84 16 74Z" fill="${PAL.sky}" ${S}/><path d="M16 64H84" stroke="${OL}" stroke-width="3.5"/><path d="M24 74H76" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 7" opacity=".75"/><path d="M26 28Q30 24 38 24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><g class="tf"><circle class="tf-eye" cx="41" cy="42" r="3.8" fill="${OL}"/><circle class="tf-eye" cx="59" cy="42" r="3.8" fill="${OL}"/><path class="tf-smile" d="M44 50Q50 56 56 50" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path class="tf-grin" opacity="0" d="M43 49Q50 60 57 49Z" fill="#B8474B" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g></svg>`,
  mirror:`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="44" rx="30" ry="36" fill="${PAL.butter}" ${S}/><ellipse cx="50" cy="44" rx="21" ry="27" fill="#EAF3F6" ${S}/><path d="M38 30Q43 22 53 21" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 81V92M36 94H64" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M50 81V92M36 94H64" stroke="${PAL.butter}" stroke-width="3.5" stroke-linecap="round"/>${A.twinkle(82,16,7,'#F0D58A')}</svg>`,
  /* rules.sameLayoutEverywhere / shell.header.left: back is always the same round arrow (64px), one level up (salon → shop front → town) */
  back:`<svg viewBox="0 0 48 48"><path d="M17 13H29Q40 13 40 25Q40 37 29 37H16" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M19 4L8 13L19 22" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  star:'<svg viewBox="0 0 20 20"><path d="M10 1l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 14.5 4.7 17.4l1.2-6L1.4 7.3l6-.7z" fill="#F0D58A" stroke="#5B3A29" stroke-width="1.2"/></svg>'
};
/* P12 touch.tool.intro: the name the tool says when it jumps out of the tray */
const TOOL_NAME={towel:['수건!','Towel!'],foam:['수세미!','Sponge!'],rinse:['샤워기!','Shower!'],dry:['드라이기!','Dryer!'],brush:['빗!','Comb!']};
/* tool pictures and their working point (sponge bottom, shower head, dryer mouth) */
const TOOL_OF={
  foam:{icon:ICON.sponge,effect:'foam',anchor:[.5,.86],gapScale:.35,log:'rub',alive:'sponge'}   /* 수세미는 문지르는 도구라 손가락에 더 가깝게 */,
  rinse:{icon:ICON.shower,effect:'water',anchor:[.52,.69],log:'water',alive:'shower'},
  dry:{icon:ICON.dryer,effect:'wind',anchor:[.08,.4],log:'dry',alive:'dryer'},
  brush:{icon:ICON.brush,effect:'brush',anchor:[.5,.7],gapScale:.35,log:'brush',alive:'brush'},
  towel:{icon:ICON.towel,effect:'towel',anchor:[.5,.8],gapScale:.35,log:'towel',alive:'sponge'}
};
/* need bubbles: what the customer wants, as a picture (no letters) */
const NEED_ICON={
  muddy:`<path d="${A.blob(30,23,12,.55,8,5)}" fill="#8A5A36"/><circle cx="45" cy="13" r="3.2" fill="#8A5A36"/><circle cx="16" cy="33" r="2.6" fill="#8A5A36"/>`,
  leaves:`<g transform="translate(26 24) rotate(-30)"><path d="M0 -14Q12 -4 0 14Q-12 -4 0 -14Z" fill="#9CC48F" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -10V11" stroke="#6E9E66" stroke-width="1.8"/></g><g transform="translate(40 22) rotate(35) scale(.7)"><path d="M0 -14Q12 -4 0 14Q-12 -4 0 -14Z" fill="#C9D98A" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/></g>`,
  tangled:`<path d="M15 28q4-10 8 0t8 0t8 0t6 0M17 18q4-8 8 0t8 0t8 0" stroke="#B98154" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  party:`<g transform="translate(30 23) scale(.34)">${WEAR.head[0].d(PAL.rose,'#F6D3DB')}</g>`,
  /* P4 a family face comes to wash its hair: soft bubbles */
  wash:`<g fill="#fff" stroke="#9FD0F0" stroke-width="2.4"><circle cx="26" cy="26" r="11"/><circle cx="41" cy="19" r="7.5"/><circle cx="40" cy="33" r="6"/></g><circle cx="22" cy="22" r="3" fill="#E8F6FF"/>`,
  /* P18 long hair: a little comb */
  hair:`<g transform="translate(13 5) scale(.34)">${ICON.brush.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</g>`
};
const bubble=need=>`<svg viewBox="0 0 60 56"><path d="M10 4H50Q58 4 58 12V34Q58 42 50 42H26L15 52L17 42H10Q2 42 2 34V12Q2 4 10 4Z" fill="#FFFDF9" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>${NEED_ICON[need]||''}</svg>`;
const LEAF=(x,y,r,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r}) scale(${s.toFixed(2)})"><path d="M0 -13Q12 -3 0 13Q-12 -3 0 -13Z" fill="#9CC48F" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -9V10" stroke="#6E9E66" stroke-width="1.6"/></g>`;
/* P12-나 pictures: the step strip icons, the perfume bottle, the towel that wraps the customer */
const PERFUME=`<svg viewBox="0 0 100 100"><path d="M40 20H60V32H40Z" fill="#E3C79E" ${S}/><path d="M30 8H54Q60 8 60 14V20H40V14Q34 14 30 18Z" fill="${PAL.lilac}" ${S}/><circle cx="24" cy="18" r="9" fill="${PAL.rose}" ${S}/>
  <path d="M26 40Q26 32 34 32H66Q74 32 74 40V82Q74 90 66 90H34Q26 90 26 82Z" fill="#EADFF7" ${S}/><path d="M34 46Q34 40 40 40" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M50 76C34 66 36 52 44 52C47 52 49 54 50 57C51 54 53 52 56 52C64 52 66 66 50 76Z" fill="${PAL.rose}" ${S}/></svg>`;
const STEP_ICON={
  foam:()=>ICON.sponge,rinse:()=>ICON.shower,towel:()=>ICON.towel,dry:()=>ICON.dryer,brush:()=>ICON.brush,perfume:()=>PERFUME,
  pick:()=>`<svg viewBox="-24 -24 48 48">${LEAF(-4,2,-30,1.25)}${LEAF(9,-6,40,.8)}</svg>`,
  dress:()=>`<svg viewBox="-58 -56 116 112">${WEAR.head[0].d(PAL.rose,'#F6D3DB')}</svg>`,
  style:()=>`<svg viewBox="0 0 100 100"><path d="M64 34Q92 28 88 60Q86 76 74 84Q78 64 64 54Z" fill="#E9C27A" ${S}/><circle cx="44" cy="52" r="28" fill="#E9C27A" ${S}/><path d="M24 50Q30 30 52 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="66" cy="36" r="8" fill="${PAL.rose}" ${S}/></svg>`
};
const WRAP=`<svg viewBox="0 0 200 140" preserveAspectRatio="none" style="overflow:visible"><path d="M10 34Q10 14 40 12Q100 4 160 12Q190 14 190 34L196 118Q196 134 176 134H24Q4 134 4 118Z" fill="${PAL.sky}" ${S}/>
  <path d="M12 40Q100 26 188 40" stroke="#EAF4FB" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M18 106H182" stroke="#fff" stroke-width="5" stroke-dasharray="10 9" stroke-linecap="round" opacity=".8"/>
  <path d="M60 50Q66 90 56 128M140 50Q134 90 144 128" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".25" stroke-linecap="round"/></svg>`;
const DROP=(x,y,s)=>`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})" d="M0 -9Q8 3 0 7Q-8 3 0 -9Z" fill="#9FD0F0" stroke="#6FB2DC" stroke-width="1.5"/>`;

/* ---------- backgrounds ---------- */
const TUB=`<svg viewBox="0 0 300 150"><ellipse cx="150" cy="142" rx="130" ry="8" fill="rgba(91,58,41,.16)"/><rect x="52" y="118" width="22" height="24" rx="8" fill="${PAL.butter}" ${S}/><rect x="226" y="118" width="22" height="24" rx="8" fill="${PAL.butter}" ${S}/>
  <path d="M22 34H278Q282 108 240 126H60Q18 108 22 34Z" fill="${PAL.rose}" ${S}/><path d="M44 54Q46 96 70 110" stroke="#fff" stroke-width="9" opacity=".5" fill="none" stroke-linecap="round"/>
  <rect x="10" y="22" width="280" height="24" rx="12" fill="#F6D3DB" ${S}/>${[[40,20,13],[66,12,10],[250,18,14],[224,10,9],[150,16,11],[110,10,8],[190,12,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#CDE9FA" stroke-width="2"/>`).join('')}</svg>`;
const BG=`<svg class="ps-mirror" viewBox="0 0 200 220"><ellipse cx="100" cy="110" rx="92" ry="102" fill="${PAL.butter}" ${S}/><ellipse cx="100" cy="110" rx="76" ry="86" fill="#EAF3F6" ${S}/><path d="M56 62Q78 40 110 40" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".85"/></svg>
  <div class="ps-shelf"><span>${A.polish(PAL.rose)}</span><span>${A.lipstick(PAL.lilac)}</span><span>${A.polish(PAL.sky)}</span></div>
  <svg class="ps-win" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="18" fill="${PAL.sky}" ${S}/><path d="M50 6V94M6 50H94" stroke="${OL}" stroke-width="3.5"/><circle cx="72" cy="28" r="10" fill="${PAL.butter}"/></svg>
  <div class="ps-rug"></div>`;
/* shop front: papercraft layers without outlines (ART.paper style), calm colours, one soft shadow per layer */
const PF='filter="url(#psPaper)"';
const PAPER_DEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="psPaper" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#5B3A29" flood-opacity=".22"/></filter></defs></svg>`;
const LB_WALL=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#F3E7DC"/><rect y="58" width="100" height="16" fill="#EEDFD1"/><path d="M0 72Q50 70 100 72V100H0Z" fill="#E7D8C6"/><path d="M0 91Q50 89.5 100 91V100H0Z" fill="#DDCBB5"/></svg>`;
const LB_AWN=`<svg viewBox="0 0 200 40" preserveAspectRatio="none"><g ${PF}><path d="M0 0H200V22${Array.from({length:10},(_,i)=>`Q${195-i*20} 36 ${190-i*20} 22`).join('').replace(/^/,'')}Q5 36 0 22Z" fill="#E8A0AE"/></g><rect width="200" height="9" fill="#F2C4CC"/></svg>`;
const LB_WIN=`<svg viewBox="0 0 160 124" preserveAspectRatio="xMidYMid meet"><g ${PF}><rect x="4" y="4" width="152" height="96" rx="16" fill="#D9BFA6"/></g><g ${PF}><rect x="14" y="14" width="132" height="76" rx="10" fill="#DCEBF0"/></g>
  <g ${PF}><ellipse cx="62" cy="54" rx="22" ry="27" fill="#F0D58A"/><ellipse cx="62" cy="54" rx="15" ry="20" fill="#EEF5F7"/></g><g ${PF}><path d="M100 90V64Q100 54 112 54H122Q134 54 134 64V90Z" fill="#E8A0AE"/><rect x="96" y="74" width="42" height="9" rx="4.5" fill="#F2C4CC"/></g>
  <path d="M24 84L52 18H66L38 84Z" fill="#fff" opacity=".35"/><rect x="78" y="14" width="5" height="76" fill="#D9BFA6"/>
  <g ${PF}><rect x="10" y="98" width="140" height="16" rx="6" fill="#C9A98A"/></g><g ${PF}><circle cx="30" cy="98" r="10" fill="#A9CFA0"/><circle cx="52" cy="95" r="12" fill="#9CC293"/><circle cx="108" cy="96" r="11" fill="#A9CFA0"/><circle cx="130" cy="98" r="9" fill="#9CC293"/></g>
  <circle cx="40" cy="90" r="4" fill="#E8A0AE"/><circle cx="56" cy="86" r="4" fill="#F0D58A"/><circle cx="116" cy="88" r="4" fill="#E8A0AE"/></svg>`;
const PAW=`<g fill="#E8A0AE"><ellipse cx="0" cy="5" rx="8" ry="6.5"/><circle cx="-8" cy="-5" r="3.4"/><circle cx="-2.8" cy="-9" r="3.4"/><circle cx="2.8" cy="-9" r="3.4"/><circle cx="8" cy="-5" r="3.4"/></g>`;
const LB_DOOR=`<svg viewBox="0 0 120 172" preserveAspectRatio="xMidYMax meet"><g ${PF}><path d="M6 166V52Q6 6 60 6Q114 6 114 52V166Z" fill="#C9A98A"/></g><g ${PF}><path d="M17 166V56Q17 18 60 18Q103 18 103 56V166Z" fill="#A9CFA0"/></g>
  <g ${PF}><circle cx="60" cy="60" r="21" fill="#DCEBF0"/></g><g transform="translate(60 61)">${PAW}</g><path d="M46 52Q52 44 60 43" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>
  <g ${PF}><rect x="28" y="96" width="64" height="58" rx="8" fill="#B8D9AF"/></g><g ${PF}><circle cx="90" cy="112" r="5.5" fill="#F0D58A"/></g><g ${PF}><rect x="0" y="162" width="120" height="10" rx="4" fill="#DCCBB6"/></g></svg>`;
const LB_CHAIR=`<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMax meet"><g ${PF}><rect x="20" y="2" width="80" height="50" rx="18" fill="#E3BE98"/></g><g ${PF}><rect x="12" y="68" width="9" height="16" rx="3" fill="#B88A66"/><rect x="99" y="68" width="9" height="16" rx="3" fill="#B88A66"/></g><g ${PF}><rect x="6" y="48" width="108" height="20" rx="9" fill="#D2A582"/></g></svg>`;
const FRAME=(inner)=>`<svg viewBox="0 0 100 112"><g ${PF}><rect x="3" y="3" width="94" height="104" rx="12" fill="#E3BE98"/></g><g ${PF}><rect x="11" y="11" width="78" height="88" rx="7" fill="${inner?'#EEF5F7':'#EFE4D8'}"/></g>${inner?`<g transform="translate(16 18) scale(.34)">${inner}</g>`:''}</svg>`;

const css=`
#petsalon{gap:8px}
.psstars{display:flex;gap:2px;flex:none;margin-left:auto}
#petsalon .bar .round{width:64px;height:64px;padding:10px}
#petsalon .bar .round svg{display:block;width:100%;height:100%}
.ps-salon{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.ps-stage{flex:1;min-height:0;position:relative;border-radius:30px;overflow:hidden;touch-action:none;box-shadow:0 6px 14px rgba(91,74,66,.12);
  background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 88%,var(--berry)),color-mix(in srgb,var(--bg) 72%,var(--peach)))}
.ps-mirror{position:absolute;left:50%;top:15%;width:62%;max-width:300px;transform:translateX(-50%);pointer-events:none;opacity:.95}
.ps-shelf{position:absolute;right:3%;top:16%;width:22%;display:flex;align-items:flex-end;justify-content:center;gap:2px;padding-bottom:4px;border-bottom:8px solid #D2A582;border-radius:0 0 6px 6px;pointer-events:none}
.ps-shelf span{width:30%}.ps-shelf svg{width:100%;height:auto;display:block}
.ps-win{position:absolute;left:3%;top:16%;width:20%;pointer-events:none}
.ps-rug{transition:bottom .45s ease-in-out;position:absolute;left:50%;bottom:5%;width:78%;height:10%;transform:translateX(-50%);border-radius:50%;background:color-mix(in srgb,var(--paper) 70%,var(--berry));border:3px solid ${OL};opacity:.8;pointer-events:none}
.ps-pet{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);z-index:3;pointer-events:none;transition:bottom .45s ease-in-out}
.ps-pet.up{bottom:24%}
.ps-stage.up .ps-rug{bottom:19%}
.ps-pet .psbase svg,.ps-pet .over{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ps-pet .ears{transform-box:fill-box;transform-origin:50% 100%}
.ps-pet.enter{animation:psin .9s cubic-bezier(.3,1.3,.5,1)}
@keyframes psin{from{transform:translateX(120%)}to{transform:translateX(-50%)}}
.ps-pet.leave{animation:psout .8s ease-in forwards}
@keyframes psout{to{transform:translateX(-220%)}}
.ps-pet.callme{animation:pscall .7s ease-in-out}
@keyframes pscall{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.05)}}
.ps-pet .ps-bt{position:absolute;inset:0;transform-origin:50% 96%}
/* motion.squash: a decoration lands with a 착 (flat → tall → settles); motion.secondary: ribbon tails sway twice */
.ps-pet .pop{animation:pspop .6s cubic-bezier(.3,1.5,.5,1);transform-box:fill-box;transform-origin:50% 85%}
@keyframes pspop{0%{transform:scale(1.28,.7);opacity:.3}35%{transform:scale(.9,1.12);opacity:1}65%{transform:scale(1.05,.96)}100%{transform:scale(1)}}
.ps-pet .pop .rb-tail{animation:psrib .9s ease-out;transform-box:fill-box;transform-origin:50% 0}
@keyframes psrib{0%{transform:rotate(0)}20%{transform:rotate(16deg)}45%{transform:rotate(-11deg)}70%{transform:rotate(5deg)}100%{transform:rotate(0)}}
.ps-card.style{background:color-mix(in srgb,var(--paper) 86%,var(--peach))}
.ps-wrap{position:absolute;z-index:5;pointer-events:none;transform-origin:50% 0;opacity:0}
.ps-wrap svg{width:100%;height:100%;display:block}
.ps-tub{position:absolute;left:50%;bottom:3%;transform:translateX(-50%) translateY(130%);z-index:4;pointer-events:none;transition:transform .7s cubic-bezier(.3,1.2,.5,1)}
.ps-tub.on{transform:translateX(-50%)}
.ps-tub svg{width:100%;height:auto;display:block}
.ps-pfx{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}
.ps-pfx .pf{position:absolute;width:0;height:0}
.ps-pfx .pf svg{position:absolute;left:-15px;top:-15px;width:30px;height:30px;overflow:visible}
.ps-pfx .pf.pop{animation:pfpop ease-out forwards}
@keyframes pfpop{from{transform:scale(.6);opacity:1}to{transform:scale(1.7);opacity:0}}
.ps-pfx .pf.fly{animation:pffly ease-out forwards}
@keyframes pffly{from{transform:translate(0,0) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--rot,0deg));opacity:0}}
#petsalon .ani-idle .eyes,#petsalon .wave{animation:none}
@keyframes psbloom{from{opacity:0}to{opacity:1}}
.ps-pet .bloom{animation:psbloom .6s ease-out both}
/* the progress meter in the tool tray (its base styles used to live in pizzashop.js) */
.pzmeter{display:flex;align-items:center;gap:12px;width:100%;padding:0 4px}
.pzmeter .mi{flex:none;width:72px;height:72px;border-radius:22px;background:radial-gradient(circle at 35% 25%,#fff,#F3F0FA);padding:7px;box-shadow:inset 0 -5px 0 rgba(46,42,79,.1),0 5px 0 rgba(46,42,79,.14)}
.pzmeter .mi svg{width:100%;height:100%;display:block}
.pzmeter .mbar{flex:1;min-width:0;height:36px;border-radius:18px;background:#F1ECF8;border:4px solid #5B3A29;overflow:hidden;box-shadow:inset 0 4px 0 rgba(46,42,79,.08)}
.pzmeter .mbar i{display:block;height:100%;width:0;border-radius:0 12px 12px 0;background:repeating-linear-gradient(45deg,#FF8FB1 0 14px,#FFB3C9 14px 28px);box-shadow:inset 0 5px 0 rgba(255,255,255,.45);transition:width .25s}
.pzmeter .mstar{flex:none;width:60px;height:60px;filter:grayscale(1) opacity(.4);transition:filter .2s}
.pzmeter .mstar svg{width:100%;height:100%;display:block}
.pzmeter .mstar.full{filter:none;animation:bounce .6s}
.ps-panel{flex:none;height:170px;display:flex;gap:10px;align-items:center;justify-content:center;padding:6px 0;touch-action:none}
.ps-panel .pzmeter .mi{width:150px;height:150px;padding:10px}
.ps-panel .pzmeter{background:color-mix(in srgb,var(--paper) 80%,transparent);border-radius:28px;padding:12px 10px;box-shadow:0 3px 10px rgba(91,74,66,.1)}
.ps-panel .pzmeter .mbar i{background:${PAL.rose};box-shadow:none;border-radius:0 12px 12px 0;transition:width .3s ease-out}
.ps-card{flex:1;min-width:0;max-width:200px;height:124px;border-radius:28px;border:0;padding:8px;background:var(--paper);display:grid;place-items:center;touch-action:none;
  box-shadow:0 4px 12px rgba(91,74,66,.16);transition:transform .15s,opacity .2s}
.ps-card svg{width:100%;height:100%;display:block;pointer-events:none}
.ps-card:active{transform:translateY(5px)}
.ps-card.worn{box-shadow:0 0 0 4px color-mix(in srgb,var(--berry) 70%,#fff),0 4px 12px rgba(91,74,66,.16)}
.ps-card.lift{opacity:.4}
.ps-card.in{animation:pscard .3s ease-out both}
.ps-card{position:relative}
.ps-card .ps-badge{position:absolute;right:6px;top:4px;width:36px;height:36px;pointer-events:none}
.ps-card .ps-badge svg{width:100%;height:100%}
.ps-pet .wiggle{animation:pswig .7s ease-in-out;transform-box:fill-box;transform-origin:50% 50%}
@keyframes pswig{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}
@keyframes pscard{from{transform:translateY(24px);opacity:0}}
.ps-mirbtn{position:absolute;right:10px;bottom:10px;width:116px;height:116px;border-radius:50%;border:0;padding:12px;background:var(--paper);z-index:9;opacity:0;transition:opacity .8s ease-out;
  box-shadow:0 5px 0 rgba(46,42,79,.14),0 8px 14px rgba(91,74,66,.14);display:grid;place-items:center}
.ps-mirbtn.on{opacity:1}
.ps-mirbtn svg{width:100%;height:100%;display:block;pointer-events:none}
.ps-mirbtn:active{transform:translateY(4px)}
.ps-float{position:absolute;z-index:60;pointer-events:none;will-change:transform}
.ps-float svg{width:100%;height:100%;display:block;overflow:visible}
.ps-photo{position:absolute;z-index:8;pointer-events:none;opacity:0;transition:opacity .35s}
.ps-photo.on{opacity:1}
.ps-photo svg{width:100%;height:100%;display:block}
/* shop front */
.ps-lobby{flex:1;min-height:0;position:relative;border-radius:30px;overflow:hidden;box-shadow:0 6px 14px rgba(91,74,66,.12);background:#F3E7DC;touch-action:manipulation}
.ps-lobby>div{position:absolute;pointer-events:none}
.ps-lobby svg{display:block;width:100%;height:100%}
.lb-bg{inset:0}
.lb-awn{left:0;right:0;top:0;height:9%}
.lb-frames{left:4%;right:4%;top:11%;height:16%;display:flex;justify-content:center;gap:4%}
.lb-frame{height:100%;aspect-ratio:100/112;position:relative}
.lb-frame.new{animation:lbnew .6s ease-out}
@keyframes lbnew{from{transform:scale(.6);opacity:0}}
.lb-win{left:4%;width:44%;top:37%;height:26%}
.lb-door{left:53%;width:40%;top:28%;height:44.5%}
.lb-seats{inset:0}
.lb-slot{position:absolute}
.lb-chair{position:absolute;left:0;right:0;bottom:0;height:46%}
.lb-cust{position:absolute;left:0;bottom:0;width:100%;height:100%;border:0;padding:0;background:none;pointer-events:auto;touch-action:manipulation;transition:transform 2s linear}
.lb-cust .lb-ani{position:absolute;left:3%;right:3%;bottom:19%;aspect-ratio:200/230}
.lb-cust .lb-bub{position:absolute;right:-2%;top:0;width:42%;aspect-ratio:60/56}
.lb-cust.walk .lb-ani{animation:lbwalk .66s ease-in-out 3}
.lb-cust.arriving{pointer-events:none}
.lb-cust:active .lb-ani{transform:translateY(3px)}
@keyframes lbwalk{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.lb-walker{position:absolute;z-index:5;pointer-events:none}
@media ${M.Shell.LAND}{
.lb-win{width:24%;top:13%;height:24%}.lb-frames{left:29%;right:41%;top:13%;height:15%}.lb-door{left:61%;width:28%;top:12%;height:61%}
.ps-salon{flex-direction:row;gap:10px}
.ps-panel{width:var(--lt);height:auto;flex-direction:column;gap:14px}
.ps-card{flex:0 1 auto;width:var(--lc);height:var(--lc);grid-template:minmax(0,1fr)/minmax(0,1fr)}
.ps-panel .pzmeter{flex-direction:column;width:var(--lt);height:min(100%,560px);padding:16px 10px}
.ps-panel .pzmeter .mbar{flex:1;width:46px;height:auto;border-radius:23px;display:flex;align-items:flex-end}
.ps-panel .pzmeter .mbar i{width:100%!important;height:var(--p,0%);border-radius:12px 12px 0 0;transition:height .3s ease-out}
.ps-panel .pzmeter .mi{order:3;width:var(--lc);height:var(--lc)}.ps-panel .pzmeter .mstar{order:1}.ps-panel .pzmeter .mbar{order:2}
}
`;
const stEl=document.createElement('style');stEl.textContent=css;document.head.appendChild(stEl);

/* P16: the screen and its header come from the common shell (ML.Shell.screen): same back picture, size and place on every screen */
const SCR=M.Shell.screen(id,{title:'동물 미용실',pre:PAPER_DEFS,backId:'psHome',backs:[{id:'psBack',label:'가게 앞으로'}],after:'<div class="psstars" id="psStars"></div>',body:`<div class="ps-lobby" id="psLobby"><div class="lb-bg">${LB_WALL}</div><div class="lb-awn">${LB_AWN}</div><div class="lb-frames" id="psFrames"></div><div class="lb-win">${LB_WIN}</div><div class="lb-door" id="psDoor">${LB_DOOR}</div><div class="lb-seats" id="psSeats"></div></div>
<div class="ps-salon" id="psSalon" hidden><div class="ps-stage" id="psStage">${BG}<div class="ps-pet" id="psPet"><div class="ps-bt"><div class="psbase"></div><svg class="over" viewBox="0 0 200 230">${A.animalOverlay()}</svg></div></div>
<div class="ps-tub" id="psTub">${TUB}</div><div class="ps-wrap" id="psWrap">${WRAP}</div><div class="ps-pfx" id="psPfx"></div><button class="ps-mirbtn" id="psMirBtn" aria-label="거울" hidden>${ICON.mirror}</button></div>
<div class="ps-panel" id="psPanel"></div></div>`}),sec=SCR.sec,stripEl=SCR.strip;
const $=s=>sec.querySelector(s);
const stage=$('#psStage'),petEl=$('#psPet'),baseEl=petEl.querySelector('.psbase'),overEl=petEl.querySelector('.over'),ovBody=overEl.querySelector('.ov-body'),ovHead=overEl.querySelector('.ov-head'),tub=$('#psTub'),panel=$('#psPanel'),pfx=$('#psPfx'),mirBtn=$('#psMirBtn'),wrapEl=$('#psWrap');
const lobbyEl=$('#psLobby'),salonEl=$('#psSalon'),seatsEl=$('#psSeats'),framesEl=$('#psFrames'),doorEl=$('#psDoor'),homeBtn=$('#psHome'),backBtn=$('#psBack');
const G=M.Guide.make(sec,{say});
const DATA=Object.assign({served:0,wall:[]},store.get('mallang_salon',{}));if(!Array.isArray(DATA.wall))DATA.wall=[];
/* itemUnlock.storage = mallang_salon.items: unlocked (in order), fresh (not shown on a card yet), photoSeen (photo decorations already shown once) */
DATA.items=Object.assign({unlocked:[],fresh:[],photoSeen:[]},DATA.items||{});['unlocked','fresh','photoSeen'].forEach(k=>{if(!Array.isArray(DATA.items[k]))DATA.items[k]=[]});
const save=()=>store.set('mallang_salon',DATA);
/* one more decoration every UNL_EVERY customers (served so far), independent of the level */
function unlockByServed(){
  const want=Math.min(UNL_ORDER.length,Math.floor(DATA.served/UNL_EVERY)),U=DATA.items;let added=[];
  while(U.unlocked.length<want){const n=UNL_ORDER.find(x=>!U.unlocked.includes(x));if(!n)break;U.unlocked.push(n);U.fresh.push(n);added.push(n)}
  if(added.length)save();return added;
}
unlockByServed();
if(PROG)PROG.register(id,{max:PLAY_MAX,name:'동물 미용실',seg:'setSalonLv'});
/* P12: living characters (alive.js). al = the customer in the salon, lobbyAl = the three waiting outside */
const AL=M.Alive||null;let al=null,lobbyAl=[],turns=null,lastTickle=0;
const alPlay=(n,o)=>{if(al&&al.play(n,o))LOG.push('play:'+n)};   // started now or right after the current one
const alMood=m=>{if(al)al.setMood(m)};
function lobbyAlive(){
  if(!AL)return;lobbyAl.forEach(h=>h.detach());lobbyAl=[];if(turns)turns.stop();
  seatsEl.querySelectorAll('.lb-cust .lb-ani').forEach(e=>{const b=e.closest('.lb-cust'),c=lobby[+b.dataset.i];lobbyAl.push(AL.attach(e,{kind:c?c.kind:'bunny',waiting:true}))});
  turns=AL.takeTurns(lobbyAl);
}
function lobbyAliveOff(){lobbyAl.forEach(h=>h.detach());lobbyAl=[];if(turns){turns.stop();turns=null}}
let view='lobby',phase='',mood='idle',raf=0,lastMiss=0,misses=0,toolE=null,st=null,lobby=[],seatIdx=-1,cards=null,mirrorShown=false,mirrorT=0,dd=null,cd=null,flying=0;
const killTool=()=>{if(toolE){toolE.destroy();toolE=null}};
const clearFloats=()=>{sec.querySelectorAll('.ps-float,.ps-photo').forEach(f=>f.remove());pfx.innerHTML=''};

/* ---------- coverage cells over the pet picture (viewBox 0 0 200 230), grid from tools.coverage (ART.petCells) ---------- */
const GR=COV.grid||[6,6];
const CELLS=A.petCells(GR,COV.insidePetOnly!==false);

/* ---------- drawing ---------- */
/* the customer's look, cell by cell (ART.petLayer: muddy → foamy → wet → fluffy); head cells go into the head group so they move with the head (P12) */
function drawOver(popSlot){
  if(!st)return;const L0=A.petLayer(st.kind,CELLS,st.cells),out={b:L0.b,h:L0.h};st.states=L0.states;
  const look=A.petState(st.cells);if(look!==st.look){st.look=look;LOG.push('look:'+(look||'clean'));drawPet()}
  ['neck','face','head'].forEach(k=>{const w=st.wear[k];if(!w||st.drag===k)return;const it=itemOf(w.id);if(!it)return;const col=COLORS[w.col]||COLORS[0],viv=itemSVG(it,col[4],col[3]);
    const b=st.bloom&&st.bloom.slot===k?performance.now()-st.bloom.t:1e9,wig=st.wiggle&&st.wiggle.slot===k&&performance.now()-st.wiggle.t<700?' wiggle':'';
    out[k==='neck'?'b':'h']+=`<g data-slot="${k}" data-item="${it.id||it.en}" transform="${SLOT[k]}">`+(b<BLOOM&&!it.photo?`<g class="${popSlot===k?'pop':''}"><g>${itemSVG(it,col[2],col[3])}</g><g class="bloom" style="animation-duration:${BLOOM}ms;animation-delay:${-Math.round(b)}ms">${viv}</g></g>`:`<g class="${(popSlot===k?'pop':'')+wig}">${viv}</g>`)+`</g>`});
  if(phase==='dress'&&!st.hintOff)openSlots().forEach(k=>{if(!st.wear[k])out[k==='neck'?'b':'h']+=A.twinkle(HINT_PT[k][0],HINT_PT[k][1],10,'#F0D58A')});
  ovBody.innerHTML=out.b;ovHead.innerHTML=out.h;
  A.fluffSet(baseEl,st.cells);hairSync();   // P18: the soft outline and the hair follow the cells without a redraw
}
function drawPet(m,extra){mood=m||mood;if(!st)return;
  baseEl.innerHTML=A.animal(st.kind,mood,Object.assign({lash:true,state:st.look||'',layer:false,cells:st.cells,grid:GR,hairStyle:st.style,knots:st.knots,brushed:st.brushed,hairD:hairDAvg()},extra||{}));
  if(al){al.refresh();hairSync()}}
/* P18 motion.hair: how dry each strand is (wet → towel a little → dry), from the cell under its root */
const hairDOf=v=>!v||v.shaken||!((v.rinse||0)>0)?1:Math.min(1,.3*(v.towel||0)+(v.dry||0)*1.4);
const hairDAvg=()=>st&&st.hairy?st.cells.reduce((s,v)=>s+hairDOf(v),0)/st.cells.length:1;
const nearCell=(x,y)=>{let b=0,bd=1e9;CELLS.forEach((c,i)=>{const d=(c.cx-x)**2+(c.cy-y)**2;if(d<bd){bd=d;b=i}});return b};
function hairSync(){if(!al||!st||!st.hairy)return;al.hair({d:al.strands().map(s=>hairDOf(st.cells[nearCell(s.x,s.y)])),neat:st.brushed})}
/* motion.threeBeats on the whole customer: ready (a little squash) → act → after (a bounce that settles) */
const btEl=petEl.querySelector('.ps-bt');
function beat(k){
  if(!btEl||!btEl.animate)return;let kf,ms;
  if(k==='down'){kf=[{transform:'scale(1,1)'},{transform:'scale(1.045,.94)'},{transform:'scale(1.02,.98)'}];ms=BEAT.ready+120}
  else if(k==='up'){kf=[{transform:'scale(1.02,.98)'},{transform:'scale(.97,1.045) translateY(-2%)'},{transform:'scale(1.015,.985)'},{transform:'scale(1,1)'}];ms=BEAT.after}
  else{kf=[{transform:'scale(1,1)'},{transform:'scale(1.05,.93)',offset:.25},{transform:'scale(.96,1.05) translateY(-3%)',offset:.55},{transform:'scale(1.02,.98)',offset:.8},{transform:'scale(1,1)'}];ms=BEAT.ready+BEAT.after+150}
  btEl.getAnimations().forEach(a=>a.cancel());btEl.animate(kf,{duration:ms,easing:'ease-out',fill:k==='down'?'forwards':'none'});LOG.push('beat:'+k);
}
/* the face area on screen (head circle of the picture), so a big tool turns see-through over it */
const faceRect=()=>{const r=petEl.getBoundingClientRect(),u=r.width/200,v=r.height/230;return{left:r.left+40*u,right:r.left+160*u,top:r.top+48*v,bottom:r.top+150*v,width:120*u,height:102*v}};
function rd(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawOver()})}
const svgInner=s=>s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
function wearSVG(wear){return['neck','face','head'].map(k=>{const it=itemOf(wornId(k,wear[k]));if(!it)return'';const col=COLORS[wear[k].col]||COLORS[0];return `<g transform="${SLOT[k]}">${itemSVG(it,col[4],col[3])}</g>`}).join('')}
function portrait(kind,wear,m,hs){return svgInner(A.animal(kind,m||'happy',Object.assign({lash:true},hs&&hs.style?{hairStyle:hs.style,knots:hs.knots,brushed:true}:{})))+wearSVG(wear||{})}
function size(){
  const r=stage.getBoundingClientRect();if(!r.width)return;
  const w=Math.round(Math.max(150,Math.min(r.width*.74,r.height*.66*200/230))),h=Math.round(w*230/200);petEl.style.width=w+'px';petEl.style.height=h+'px';
  const tw=Math.round(w*1.28),th=tw*150/300,petBottom=r.height*.09,rimY=r.height-petBottom-h*(28/230);
  tub.style.width=tw+'px';tub.style.bottom=Math.round(r.height-(rimY-th*(22/150))-th)+'px';
}
/* progress: the 3-star row at the top (ML.Progress). n = how many to show filled (default: the saved clears) */
function stars(n){$('#psStars').innerHTML=PROG?PROG.stars(id,n):''}
function meter(icon){panel.innerHTML=`<div class="pzmeter"><span class="mi">${icon}</span><div class="mbar"><i></i></div><span class="mstar">${ICON.star}</span></div>`}
function prog(p){p=Math.max(0,Math.min(1,p));const b=panel.querySelector('.mbar i');if(b){b.style.width=(p*100)+'%';b.style.setProperty('--p',(p*100)+'%')}const s=panel.querySelector('.mstar');if(s)s.classList.toggle('full',p>=1)}
function anim(cls){petEl.classList.remove('enter','callme','leave');void petEl.offsetWidth;if(cls)petEl.classList.add(cls)}
const secXY=(x,y)=>{const sr=sec.getBoundingClientRect();return[x-sr.left,y-sr.top]};
const petXY=(fx,fy)=>{const r=petEl.getBoundingClientRect();return secXY(r.left+r.width*fx,r.top+r.height*fy)};
const petPt=(sx,sy)=>{const r=petEl.getBoundingClientRect();return[r.left+r.width*sx/200,r.top+r.height*sy/230]};   // pet units → client
const toPet=e=>{const r=petEl.getBoundingClientRect();return[(e.clientX-r.left)/r.width*200,(e.clientY-r.top)/r.height*230]};
const inPet=e=>{const r=petEl.getBoundingClientRect(),px=r.width*.12,py=r.height*.06;return e.clientX>r.left-px&&e.clientX<r.right+px&&e.clientY>r.top-py&&e.clientY<r.bottom+py};
const MISS=VO.onWrongPlace.map(m=>[m.ko,m.en]);
function miss(){misses++;if(st)st.wrong++;G.nudge();if(['foam','rinse','dry'].includes(phase))anim('callme');const n=performance.now();if(n-lastMiss<2400)return;lastMiss=n;const c=pick(MISS);say(c[0],c[1])}
function spawn(html,x,y,cls,o={}){
  if(pfx.childElementCount>=PART.max)return;   // motion.particles.max
  const e=document.createElement('i');e.className='pf '+cls;e.innerHTML=`<svg viewBox="-15 -15 30 30">${html}</svg>`;
  e.style.left=x+'px';e.style.top=y+'px';e.style.setProperty('--dx',(o.dx||0)+'px');e.style.setProperty('--dy',(o.dy||0)+'px');e.style.setProperty('--rot',(o.rot||0)+'deg');
  const ms=o.ms||PART.fadeMs;e.style.animationDuration=ms+'ms';pfx.appendChild(e);setTimeout(()=>e.remove(),ms+60);
}
const cellXY=i=>{const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),c=CELLS[i];return[r.left-s.left+r.width*c.dx/200,r.top-s.top+r.height*c.dy/230]};
const unitPx=()=>petEl.getBoundingClientRect().width/200;

/* ============================== shop front (가게 앞) ============================== */
/* customers of this level (levels[].customers) with needs of this level (needs[].from) */
const famLevel=()=>(LV().customers||[]).includes(FAM)&&faceKinds().length>0;
const levelKinds=()=>{
  if(famLevel()){const fk=faceKinds();return fk.concat(KINDS)}   // faces first; animals only sit in when there are fewer faces than chairs
  const ks=(LV().customers||[]).map(k=>KINDS.find(a=>a.id===k)).filter(Boolean);return ks.length?ks:KINDS};
function newCustomer(avoidKinds,wantNeed){
  /* P18: a long-haired customer (hairCustomers, from level HC_FROM) wants the whole hair flow */
  if(wantNeed==='hair'){const hs=HAIRK.filter(k=>!avoidKinds.includes(k.id)),k=pick(hs.length?hs:HAIRK);return{kind:k.id,need:'hair',name:k.name||k.ko,inside:false}}
  const pool=levelKinds();let kinds=pool.filter(k=>!avoidKinds.includes(k.id));
  if(famLevel()){const fk=kinds.filter(k=>k.face);if(fk.length)kinds=fk}   // a family face whenever one is not already waiting
  const k=pick(kinds.length?kinds:pool),NP=needPool();
  /* a family face comes to have its hair washed (foam, rinse, dry); no mud */
  const need=k.face?(NP.find(n=>n.id==='muddy')||NP[0]):NP.find(n=>n.id===wantNeed)||pick(NP)||{id:'party',steps:[]};
  return{kind:k.id,need:need.id,name:k.name||k.ko,inside:false};
}
/* a waiting customer this level cannot serve (after the parent lowers the level, or a quiet step down) goes home */
const validCust=c=>!!c&&(c.need==='hair'?hairOn()&&isHair(c.kind):levelKinds().some(k=>k.id===c.kind)&&needPool().some(n=>n.id===c.need));
function fillLobby(avoid){
  while(lobby.length<WAITING)lobby.push(null);
  const NP=needPool().map(n=>n.id),fresh=lobby.every(c=>!c);
  /* a muddy customer always waits; from level HC_FROM one long-haired customer waits too (hairCustomers.from) */
  lobby.forEach((c,i)=>{if(c)return;const others=lobby.filter(Boolean),missing=NP.filter(n=>!others.some(o=>o.need===n)),avoidK=others.map(o=>o.kind).concat(avoid||[]);
    if(hairOn()&&!famLevel()&&!others.some(o=>o.need==='hair')&&others.some(o=>o.need==='muddy')){lobby[i]=newCustomer(avoidK,'hair');return}
    lobby[i]=newCustomer(avoidK,missing.includes('muddy')?'muddy':pick(missing.length?missing:NP))});
  if(fresh)shuffle(lobby);
  if(forceKind&&fresh){const k=forceKind;forceKind=null;lobby[0]={kind:k,need:isHair(k)?'hair':'muddy',name:kindOf(k).name||kindOf(k).ko,inside:false}}   // tests only
}
function seatBox(i){const r=lobbyEl.getBoundingClientRect(),W=r.width,H=r.height,bw=M.Shell.lobbyW(W,H,Math.round(Math.max(112,Math.min(W*.3,H*.26,210)))),gap=(W-3*bw)/4,bh=Math.round(bw*1.32);return{left:gap+i*(bw+gap),bottom:Math.round(H*.03),w:bw,h:bh,W,H}}
function custHTML(c,i){const a=kindOf(c.kind);return `<button class="lb-cust" data-i="${i}" aria-label="${a.ko}"><span class="lb-ani">${A.animal(c.kind,'idle',{lash:true})}</span><span class="lb-bub">${bubble(isFace(c.kind)?'wash':c.need)}</span></button>`}
function renderSeats(skip){
  seatsEl.innerHTML='';
  for(let i=0;i<WAITING;i++){const b=seatBox(i),slot=document.createElement('div');slot.className='lb-slot';slot.dataset.i=i;
    Object.assign(slot.style,{left:b.left+'px',bottom:b.bottom+'px',width:b.w+'px',height:b.h+'px'});
    slot.innerHTML=`<div class="lb-chair">${LB_CHAIR}</div>`+(lobby[i]&&!lobby[i].inside&&i!==skip?custHTML(lobby[i],i):'');seatsEl.appendChild(slot)}
  lobbyAlive();
}
function layoutLobby(){if(view!=='lobby'||!lobbyEl.getBoundingClientRect().width)return;seatsEl.querySelectorAll('.lb-slot').forEach(sl=>{const b=seatBox(+sl.dataset.i);Object.assign(sl.style,{left:b.left+'px',bottom:b.bottom+'px',width:b.w+'px',height:b.h+'px'})})}
function renderFrames(fresh){
  framesEl.innerHTML=[0,1,2].map(i=>{const w=DATA.wall[i];return `<div class="lb-frame${w?' full':''}${w&&fresh&&i===0?' new':''}">${FRAME(w?portrait(w.kind,w.wear,'happy',w):'')}</div>`}).join('');
}
seatsEl.addEventListener('click',e=>{const b=e.target.closest('.lb-cust');if(!b||b.classList.contains('arriving'))return;pickCustomer(+b.dataset.i,b)});
lobbyEl.addEventListener('pointerdown',e=>{actx();if(phase!=='lobby'||e.target.closest('.lb-cust'))return;miss()});
function showLobby(o={}){
  L.begin();killTool();G.stop();clearFloats();
  view='lobby';phase='lobby';st=null;seatIdx=-1;cards=null;dd=null;cd=null;L.onEnd(lobbyAliveOff);
  lobbyEl.hidden=false;salonEl.hidden=true;homeBtn.hidden=false;backBtn.hidden=true;
  lobby=lobby.map((c,i)=>c&&(validCust(c)||(o.served&&i===o.slot))?c:null);lobby.forEach(c=>{if(c)c.inside=false});fillLobby();
  renderFrames(!!o.served);wrapOff();
  const R=o.result;stars(R?R.filled-1:undefined);
  /* P12-나: the header shows the carrot basket in front of the shop (the same one as at home, ML.Room) */
  M.Shell.basket(stripEl,o.served&&M.Room?Math.max(0,M.Room.carrots()-1):undefined);
  if(o.served){
    phase='arrive';renderSeats(o.slot);
    /* flow.reward: the customer hands over one carrot on the way out → it flies up into the basket (saved by ML.Room) */
    L.later(()=>{const d=doorEl.getBoundingClientRect();const stop=M.Shell.reward(stripEl,d.left+d.width/2,d.top+d.height*.55,()=>LOG.push('reward'));L.onEnd(stop)},300);
    /* progress: after the mirror scene one star fills slowly; a full row → the level-up moment, then an empty row for the new level */
    if(R)L.later(()=>{if(PROG)PROG.fillStars($('#psStars'),R.filled);LOG.push('star:'+R.filled)},350);
    walkOut(o.served,()=>{
      if(R&&R.up){levelUpMoment(R.level,()=>{stars(0);arrive(o.slot)});return}
      if(R&&R.full)L.later(()=>{stars(0);arrive(o.slot)},500);else arrive(o.slot)});
  }else{renderSeats();greet()}
}
/* progress.levelUpMoment: the one new thing of the new level, shown big with its name (3 s). What is new comes from the level table */
function newThing(n){
  const cur=LEVELS[n-1]||{},prev=LEVELS[n-2]||{steps:[],choose:[],customers:[]};
  const step=(cur.steps||[]).find(s=>!(prev.steps||[]).includes(s)&&TOOL_OF[s]);
  if(step)return{art:TOOL_OF[step].icon,ko:TOOL_NAME[step][0],en:TOOL_NAME[step][1],what:'step:'+step};
  const slot=(cur.choose||[]).find(k=>!(prev.choose||[]).includes(k)&&ITEM[((UNL.start||{})[k]||[])[0]]);
  if(slot){const it=ITEM[UNL.start[slot][0]],c=COLORS[0];return{art:`<svg viewBox="-58 -56 116 112"><g transform="${it.card||''}">${it.d(c[4],c[3])}</g></svg>`,ko:it.ko+'!',en:cap(it.en)+'!',what:'slot:'+slot}}
  if(BRUSH_FROM===n)return{art:ICON.brush,ko:TOOL_NAME.brush[0],en:TOOL_NAME.brush[1],what:'step:brush'};
  const kind=(cur.customers||[]).find(k=>!(prev.customers||[]).includes(k)&&A.KINDS[k]);
  if(kind){const a=kindOf(kind);return{art:A.animal(kind,'happy',{lash:true}),ko:a.ko+'!',en:cap(a.en)+'!',what:'kind:'+kind}}
  /* P4: level 4 brings the family */
  if((cur.customers||[]).includes(FAM)&&!(prev.customers||[]).includes(FAM)){const fk=M.Faces&&M.Faces.list()[0];
    return{art:fk?A.personHead(fk.photo,M.Faces.look(fk)):A.animal('bunny','happy',{lash:true}),ko:'가족이 놀러 와요!',en:'The family is visiting!',what:'family'}}
  return null;
}
function levelUpMoment(n,then){
  const t=newThing(n);LOG.push('levelup:'+n+(t?':'+t.what:''));if(!t||!PROG){then();return}
  phase='levelup';let stop=PROG.moment(lobbyEl,t,()=>{stop=null;if(view==='lobby')then()});L.onEnd(()=>{if(stop)stop()});
}
function greet(){phase='lobby';say(LINE.lobby[0],LINE.lobby[1],true);
  G.start({type:'tap',at:()=>{const b=seatsEl.querySelector('.lb-slot:nth-child(2) .lb-cust')||seatsEl.querySelector('.lb-cust');if(!b)return[sec.clientWidth/2,sec.clientHeight/2];const r=b.getBoundingClientRect();return secXY(r.left+r.width/2,r.top+r.height*.55)},ko:LINE.lobby[0],en:LINE.lobby[1]})}
/* the served customer walks out of the door and away */
function walkOut(c,then){
  const lr=lobbyEl.getBoundingClientRect(),dr=doorEl.getBoundingClientRect(),w=Math.round(seatBox(0).w*.92),h=Math.round(w*230/200);
  const wk=document.createElement('div');wk.className='lb-walker';wk.innerHTML=`<svg viewBox="0 0 200 230" style="overflow:visible">${portrait(c.kind,c.wear,'happy',c)}</svg>`;
  Object.assign(wk.style,{width:w+'px',height:h+'px',left:(dr.left-lr.left+dr.width/2-w/2)+'px',top:(dr.bottom-lr.top-h)+'px'});lobbyEl.appendChild(wk);
  const dist=lr.right-dr.left+w;
  wk.animate([{transform:'translate(0,0)'},{transform:`translate(${dist*.25}px,-8px)`},{transform:`translate(${dist*.5}px,0)`},{transform:`translate(${dist*.75}px,-8px)`},{transform:`translate(${dist}px,0)`}],{duration:1500,easing:'linear',fill:'forwards'});
  L.later(()=>{wk.remove();then&&then()},1550);L.onEnd(()=>wk.remove());
}
/* a new customer walks in slowly and sits on the empty chair (one at a time, lobby.arrive) */
function arrive(i){
  const gone=lobby[i]&&lobby[i].kind;lobby[i]=null;fillLobby([gone]);const c=lobby[i],slot=seatsEl.querySelector(`.lb-slot[data-i="${i}"]`);if(!slot||!c){greet();return}
  slot.insertAdjacentHTML('beforeend',custHTML(c,i));const b=slot.lastElementChild,lr=lobbyEl.getBoundingClientRect(),sr=slot.getBoundingClientRect();
  const fromLeft=i<WAITING-1,dx=fromLeft?-(sr.right-lr.left+10):(lr.right-sr.left+10);
  b.classList.add('arriving');b.style.transition='none';b.style.transform=`translateX(${dx}px)`;void b.offsetWidth;b.style.transition='';b.classList.add('walk');b.style.transform='translateX(0)';
  tone(523,.12,'sine',.08);tone(659,.12,'sine',.08,.25);
  L.later(()=>{b.classList.remove('arriving','walk');const a=kindOf(c.kind),hl=isFace(c.kind)?LINE.here(a):[a.ko+'!',cap(a.en)+'!'];say(hl[0],hl[1]);if(isFace(c.kind))LOG.push('here:'+hl[0]);lobbyAlive();greet()},2050);
}
function pickCustomer(i,btn){
  if(phase!=='lobby'||view!=='lobby')return;const c=lobby[i];if(!c)return;
  phase='pick';G.touch();G.stop();actx();sfx.pop();
  const a=kindOf(c.kind),l=isFace(c.kind)?LINE.here(a):LINE.comeIn(a);say(l[0],l[1]);LOG.push('pick:'+c.kind);if(isFace(c.kind))LOG.push('here:'+l[0]);
  const lr=lobbyEl.getBoundingClientRect(),dr=doorEl.getBoundingClientRect(),br=btn.getBoundingClientRect();
  const dx=dr.left+dr.width/2-(br.left+br.width/2),dy=dr.bottom-dr.height*.25-(br.top+br.height/2);
  btn.style.transition='none';
  btn.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-40}px) scale(.85)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.55)`,opacity:0}],{duration:500,easing:'ease-in-out',fill:'forwards'});
  L.later(()=>enterSalon(i),560);
}
backBtn.addEventListener('click',()=>{if(view!=='salon')return;actx();sfx.pop();showLobby()});

/* ============================== in the salon ============================== */
function freshState(c){
  const R=A.rng((Date.now()&0xffff)+c.kind.length*97);
  const cells=CELLS.map(()=>({mud:0,mr:10,leaf:0,lr:0,foam:0,rinse:0,towel:0,dry:0,tangle:0,brush:0,shaken:0}));
  if(c.need==='muddy'){cells.forEach(x=>{x.mud=R()<.7?1:0;x.mr=9+R()*6});let k=0;while(cells.filter(x=>x.mud).length<7&&k<99)cells[(R()*cells.length)|0].mud=1,k++}
  if(c.need==='leaves'){cells.forEach(x=>{x.lr=Math.round(R()*360)});const want=LEAVES_N,on=[];let k=0;
    /* flow.extraSteps.pickLeaves: 잎 5개, spread over the body so each one is easy to tap */
    while(on.length<want&&k<400){const i=(R()*cells.length)|0,c0=CELLS[i];k++;if(on.includes(i))continue;if(k<300&&on.some(j=>Math.hypot(CELLS[j].dx-c0.dx,CELLS[j].dy-c0.dy)<(k<200?44:30)))continue;on.push(i)}
    on.forEach(i=>{cells[i].leaf=1})}
  if(c.need==='tangled'){cells.forEach((x,i)=>{x.tangle=!CELLS[i].face&&R()<.55?1:0});let k=0;while(cells.filter(x=>x.tangle).length<8&&k<99){const i=(R()*cells.length)|0;if(!CELLS[i].face)cells[i].tangle=1;k++}}
  const hairy=c.need==='hair',need=NEEDS.find(n=>n.id===c.need)||{steps:[]},all=hairy?HAIR_FLOW.filter(s=>s!=='style'||STYLES.length):stepsOf(need);
  /* P12-나: the washing steps (plan) and the step strip: + dressing when it fits (flow.stepStrip 2~4), + perfume (needs[].steps) */
  const steps=all.filter(s=>s!=='perfume'),perfume=all.includes('perfume'),fin=perfume?['dress','perfume']:['dress'];
  const strip=steps.length+fin.length<=M.Shell.STRIP_MAX?steps.concat(fin):steps.concat(perfume?['perfume']:[]);
  return{kind:c.kind,need:c.need,name:c.name,steps,plan:steps.slice(),strip,si:0,perfume,perfumed:false,pats:0,hairy,style:null,knots:0,brushed:false,styleRot:0,level:lvNo(),cells,look:'',states:[],wear:{},used:{},drag:null,bloom:null,wiggle:null,hintOff:false,doneRatio:{},wrong:0,idle:0,lastTouch:0};
}
function enterSalon(i){
  L.begin();killTool();G.stop();clearFloats();
  const c=lobby[i];if(!c){showLobby();return}
  view='salon';phase='enter';seatIdx=i;c.inside=true;st=freshState(c);cards=null;mirrorShown=false;
  lobbyEl.hidden=true;salonEl.hidden=false;homeBtn.hidden=true;backBtn.hidden=false;
  panel.innerHTML='';tub.classList.remove('on');mirBtn.hidden=true;mirBtn.classList.remove('on');petEl.classList.remove('up');stage.classList.remove('up');
  if(AL){al=AL.attach(petEl,{kind:st.kind});const me=al;L.onEnd(()=>{me.detach();if(al===me)al=null})}
  st.look=A.petState(st.cells);size();drawPet('idle');drawOver();stars();anim('enter');
  /* bigMoments: comes in with two hops and a wave; moods: dirty = sad, party = happy */
  alMood(c.need==='party'||c.need==='hair'||isFace(c.kind)?'happy':'sad');L.later(()=>{alPlay('hop',{n:2,wave:true});if(al)al.sound('hehe')},900);
  const need=NEEDS.find(n=>n.id===c.need)||{},hello=isFace(c.kind)?LINE.famWash(kindOf(c.kind)):c.need==='party'&&need.say?need.say:(LINE[c.need]||LINE.muddy)(c.name);   // LINE.hair for the long-haired customers
  L.later(()=>say(hello[0],hello[1],true),500);
  showStrip(st.strip[0]);
  if(!st.steps.length){L.later(()=>{drawPet('idle');toDress()},2600);return}
  L.later(()=>nextStep(),2600);
}
/* ============================== P12-나: the step strip and the link scenes between steps ============================== */
/* flow.stepStrip: the customer's steps in the header (ML.Shell.steps), the current one big; key not in the strip = everything before is done */
function showStrip(key){
  if(!st)return;let i=key==null?st.strip.length:st.strip.indexOf(key,st.si);
  if(i<0)i=key==='dress'&&st.strip.includes('perfume')?st.strip.indexOf('perfume'):st.strip.length;
  st.si=i;st.stripShown=M.Shell.steps(stripEl,st.strip.map(k=>(STEP_ICON[k]||STEP_ICON.dress)()),i);LOG.push('strip:'+i+'/'+st.strip.length);
}
const tubSteps=['foam','rinse'];
function nextStep(){
  const k=st.steps.shift(),tubOn=tub.classList.contains('on');
  if(!k){if(tubOn)link('wrap',toDress);else toDress();return}
  const inTub=tubSteps.includes(k);
  if(inTub&&!tubOn){link('plop',()=>runStep(k));return}
  if(!inTub&&tubOn){link(k==='towel'?'out':'wrap',()=>runStep(k));return}
  runStep(k);
}
function runStep(k){
  showStrip(k);
  if(k==='style'){styleStep();return}
  if(k==='pick'){pickStep();return}
  if(k==='towel'&&!st.hairy){patStep();return}
  toolStep(k);
}
function toDress(){link('spin',()=>{drawPet('idle');dress()})}
/* the towel that wraps the customer's body (link scene 'wrap' and the towel step) */
function placeWrap(){const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect();
  Object.assign(wrapEl.style,{left:(r.left-s.left-r.width*.07)+'px',width:(r.width*1.14)+'px',top:(r.top-s.top+r.height*.43)+'px',height:(r.height*.54)+'px'})}
const wrapOff=()=>wrapEl.getAnimations().forEach(a=>a.cancel());
function wrapIn(){wrapOff();placeWrap();wrapEl.animate([{opacity:0,transform:'scaleY(.15)'},{opacity:1,transform:'scaleY(1.04)',offset:.7},{opacity:1,transform:'scaleY(1)'}],{duration:420,easing:'ease-out',fill:'forwards'});noise(.25,{type:'lowpass',freq:700,vol:.08})}
function wrapOut(){wrapOff();wrapEl.style.opacity='1';const a=wrapEl.animate([{opacity:1,transform:'translateY(0) scaleY(1)'},{opacity:0,transform:'translateY(36%) scaleY(.85)'}],{duration:450,easing:'ease-in',fill:'forwards'});a.onfinish=()=>{wrapEl.style.opacity='';wrapOff()}}
/* flow.beats 4: a short link scene (1.5 s) between steps — into the tub (plop), wrapped in a towel (wrap), out of the tub (out), the chair turns (spin) */
function link(kind,then){
  phase='link';killTool();G.stop();panel.innerHTML='';if(al){al.setTool(null);al.wind(null)}LOG.push('link:'+kind);const rec={k:kind,t:performance.now(),ms:0};LINKS.push(rec);if(LINKS.length>20)LINKS.shift();
  const ms=kind==='out'?Math.round(LINK_MS*.5):LINK_MS,r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),cx=r.left-s.left+r.width/2;
  if(kind==='plop'){
    tub.classList.add('on');noise(.4,{type:'lowpass',freq:900,vol:.2});
    L.later(()=>{if(btEl.animate)btEl.animate([{transform:'translateY(0)'},{transform:'translateY(-14%) scale(.97,1.04)',offset:.4},{transform:'translateY(2%) scale(1.06,.93)',offset:.78},{transform:'translateY(0) scale(1)'}],{duration:700,easing:'ease-in-out'})},300);
    L.later(()=>{const tr=tub.getBoundingClientRect(),y=tr.top-s.top+tr.height*.18;tone(300,.12,'sine',.1);tone(220,.18,'sine',.08,.08);noise(.3,{type:'bandpass',freq:900,q:.7,vol:.1});
      for(let k=0;k<6;k++){const a=(k/5-.5)*2.2;spawn(DROP(0,0,1.1),cx+Math.sin(a)*r.width*.35,y,'fly',{dx:Math.sin(a)*60,dy:-50-Math.cos(a)*30,rot:a*50,ms:750})}
      if(al)al.sound('hehe')},820);
  }else if(kind==='wrap'){
    tub.classList.remove('on');L.later(wrapIn,150);L.later(()=>{beat('tap');if(al)al.kick(.7);tone(523,.1,'sine',.07);tone(659,.12,'sine',.07,.12)},650);L.later(wrapOut,1000);
  }else if(kind==='out'){tub.classList.remove('on');tone(440,.1,'sine',.06)}
  else if(kind==='spin'){
    tub.classList.remove('on');petEl.classList.add('up');stage.classList.add('up');
    L.later(()=>{if(btEl.animate)btEl.animate([{transform:'scaleX(1)'},{transform:'scaleX(-1) translateY(-3%)',offset:.5},{transform:'scaleX(1)'}],{duration:1000,easing:'ease-in-out'});
      [523,659,784].forEach((f,k)=>tone(f,.14,'sine',.06,k*.16))},380);
    L.later(()=>{const r2=petEl.getBoundingClientRect(),c2=r2.left-s.left+r2.width/2,y2=r2.top-s.top+r2.height*.3;[[-.55,0],[.55,-.1],[0,-.5]].forEach(([dx,dy],k)=>L.later(()=>spawn(A.twinkle(0,0,9,'#F0D58A'),c2+dx*r2.width,y2+dy*r2.height,'pop',{ms:600}),k*90))},1100);
  }
  L.later(()=>{if(st&&phase==='link'){rec.ms=Math.round(performance.now()-rec.t);then()}},ms);
}

/* ============================== P12-나 flow.extraSteps ============================== */
const stToSec=(x,y)=>{const sr=stage.getBoundingClientRect();return secXY(x+sr.left,y+sr.top)};
const leafLeft=()=>st?st.cells.map((c,i)=>c.leaf?i:-1).filter(i=>i>=0):[];
/* pickLeaves: 'Tap tap' — each tap on the customer takes off the nearest leaf, it falls down (잎 5개) */
function pickStep(){
  phase='pick';H.dress=false;meter(STEP_ICON.pick());prog(0);alMood('sad');st.lastTouch=performance.now();
  let introStop=P.toolIntro?P.toolIntro(stage,panel.querySelector('.mi'),STEP_ICON.pick(),{ko:'나뭇잎!',en:'Leaves!'}):null;L.onEnd(()=>{if(introStop)introStop()});
  say(LINE.pick[0],LINE.pick[1],true);
  G.start({type:'tap',at:()=>{const i=leafLeft()[0];if(i==null)return petXY(.5,.5);return stToSec(...cellXY(i))},ko:LINE.pick[0],en:LINE.pick[1]});
}
function pickLeaf(e){
  G.touch();if(!inPet(e)){miss();return}const left=leafLeft();if(!left.length)return;
  const sr=stage.getBoundingClientRect(),x=e.clientX-sr.left,y=e.clientY-sr.top;let best=left[0],bd=1e9;
  left.forEach(i=>{const [cx,cy]=cellXY(i),d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best=i}});
  const c=st.cells[best],[lx,ly]=cellXY(best);c.leaf=0;LOG.push('pick:'+best);
  spawn(LEAF(0,0,c.lr,1.1),lx,ly,'fly',{dx:(lx<sr.width/2?-1:1)*(30+rand(40)),dy:sr.height-ly,rot:200,ms:1300});
  tone(880+rand(300),.07,'sine',.08);beat('tap');if(al)al.kick(.5);drawOver();
  const n=leafLeft().length;prog(1-n/Math.max(1,LEAVES_N));
  if(n)return;
  phase='picked';G.stop();prog(1);SFX.sparkle();drawPet('happy');alMood('happy');alPlay('clap');const t=praise(LINE.picked[0],LINE.picked[1]);say(t[0],t[1]);
  L.later(()=>{if(st){drawPet('idle');nextStep()}},1800);
}
/* towel: 'Tap 3 times' — the towel wraps the customer, pat pat, then unwraps */
function patStep(){
  phase='towel';H.dress=false;meter(ICON.towel);prog(0);st.pats=0;alMood('shiver');st.lastTouch=performance.now();
  const nm=TOOL_NAME.towel;let introStop=P.toolIntro?P.toolIntro(stage,panel.querySelector('.mi'),ICON.towel,{ko:nm[0],en:nm[1]}):null;L.onEnd(()=>{if(introStop)introStop()});
  say(LINE.pat[0],LINE.pat[1],true);
  G.start({type:'tap',at:()=>petXY(.5,.62),ko:LINE.pat[0],en:LINE.pat[1]});
}
function pat(e){
  G.touch();if(!inPet(e)){miss();return}if(st.pats>=PATS_N)return;st.pats++;LOG.push('pat:'+st.pats);
  if(st.pats===1)wrapIn();else{placeWrap();wrapEl.animate([{transform:'scale(1,1)'},{transform:'scale(1.04,.9)',offset:.35},{transform:'scale(1,1)'}],{duration:380,easing:'ease-out',composite:'add'})}
  beat('tap');if(al)al.kick(.6);tone(520+st.pats*90,.08,'sine',.08);
  const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect();for(let k=0;k<2;k++)spawn(DROP(0,0,.9),r.left-s.left+r.width*(.3+.4*Math.random()),r.top-s.top+r.height*.5,'fly',{dx:(Math.random()-.5)*80,dy:-40,rot:40,ms:600});
  st.cells.forEach(c=>{if(c.rinse>0)c.towel=Math.min(1,st.pats/PATS_N)});drawOver();prog(st.pats/PATS_N);
  if(st.pats<PATS_N)return;
  phase='patted';G.stop();L.later(wrapOut,450);SFX.sparkle();drawPet('happy');alPlay('clap');const w=VO.actionWords.clean,t=praise(w.ko,w.en);say(t[0],t[1]);
  L.later(()=>{if(st){drawPet('idle');nextStep()}},1800);
}
/* perfume: after dressing, 'Tap once' — a cloud of little hearts spreads slowly, then the mirror moment */
function perfumeStep(){
  phase='perfume';H.dress=false;G.stop();cards=null;mirBtn.classList.remove('on');mirBtn.hidden=true;st.hintOff=true;drawOver();showStrip('perfume');LOG.push('perfume:ask');
  panel.innerHTML=`<button class="ps-card in ps-perf" aria-label="향수" style="flex:none;width:150px;height:150px;max-width:none">${PERFUME}</button>`;
  say(LINE.perfume[0],LINE.perfume[1]);
  G.start({type:'tap',at:()=>{const b=panel.querySelector('.ps-perf');if(!b)return petXY(.5,.5);const r=b.getBoundingClientRect();return secXY(r.left+r.width/2,r.top+r.height/2)},ko:LINE.perfume[0],en:LINE.perfume[1]});
}
const HEART=c=>`<path transform="scale(1.7)" d="M0 9C-13 0-11-10-5.5-10C-2.5-10-.6-8 0-5.5C.6-8 2.5-10 5.5-10C11-10 13 0 0 9Z" fill="${c}" stroke="#E89AAE" stroke-width="1.4" stroke-linejoin="round"/>`;
function spritz(){
  if(phase!=='perfume'||!st)return;phase='spritz';st.perfumed=true;LOG.push('perfume');G.stop();actx();
  const b=panel.querySelector('.ps-perf');if(b&&M.bounce)M.bounce(b);noise(.35,{type:'highpass',freq:2600,vol:.07});
  const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),cx=r.left-s.left+r.width/2,cy=r.top-s.top+r.height*.62;
  for(let k=0;k<8;k++)L.later(()=>{const a=(k/7-.5)*2.6;spawn(HEART(k%2?'#F6C3CF':'#FBE0E6'),cx+Math.sin(a)*r.width*.18,cy,'fly',{dx:Math.sin(a)*r.width*.45,dy:-r.height*(.35+.1*(k%3)),rot:(k%2?12:-12),ms:2400})},k*110);
  for(let k=0;k<3;k++)L.later(()=>spawn('<circle r="22" fill="#FBE0E6" opacity=".6"/>',cx+(k-1)*r.width*.25,cy-r.height*.15,'pop',{ms:1800}),k*160);
  drawPet('happy');if(al){al.sound('wow');al.kick(.6)}alPlay('hop');L.later(()=>say(LINE.smell[0],LINE.smell[1]),500);
  L.later(()=>{if(st&&phase==='spritz'){panel.innerHTML='';mirrorMoment()}},2300);
}
panel.addEventListener('click',e=>{if(e.target.closest('.ps-perf'))spritz()});
function toolStep(key){
  phase=key;H.dress=false;const T=TOOL_OF[key],lk=T.log;meter(T.icon);prog(0);
  if(key==='foam')alMood('ticklish');else if(key==='dry')alMood('shiver');   // moods: 씻는 중 = 간질간질, 젖음 = 부르르
  /* touch.tool.intro: the tool jumps out of the tray and says its name */
  const nm=TOOL_NAME[key];let introStop=P.toolIntro?P.toolIntro(stage,panel.querySelector('.mi'),T.icon,{ko:nm[0],en:nm[1]}):null;L.onEnd(()=>{if(introStop)introStop()});
  if(key==='foam'){const w=VO.actionWords.rub;say(w.ko,w.en,true);say(LINE.foam[0],LINE.foam[1],true)}   // queued after the tool's name
  else if(key==='brush')say(LINE.brush[0],LINE.brush[1],true);
  else if(key==='towel')say(LINE.towel[0],LINE.towel[1],true);
  else{const w=(key==='rinse'?CF.sound.shower:CF.sound.dryer).warnBefore;LOG.push('warn:'+lk);say(w.ko,w.en,true);say(LINE[key][0],LINE[key][1],true)}
  st.lastTouch=performance.now();
  let lastS=0,lastPop=0,qk=0,belly=0,nose=0,lastF=null,lastT=0,lastP=0;killTool();
  /* P18: the wind of the dryer (from its mouth W to the finger F) in picture units; the comb and the water press the hair down */
  const toU=(x,y)=>{const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect();return[(x+s.left-r.left)/r.width*200,(y+s.top-r.top)/r.height*230]};
  const windOf=(Fp,Wp)=>{const [x,y]=toU(Fp.x,Fp.y);if(key==='dry'&&Wp){let dx=Fp.x-Wp.wx,dy=Fp.y-Wp.wy;const l=Math.hypot(dx,dy)||1;return{x,y,dx:dx/l,dy:dy/l,p:1}}
    if(key==='brush'||key==='rinse')return{x,y,dx:0,dy:1,p:key==='brush'?.5:.3};return null};
  const furCol=()=>{const H=A.HAIR[st.kind];return H?H.col:(A.KINDS[st.kind]||{}).body||'#fff'};
  const MOTE=c=>`<circle r="5" fill="${c}" stroke="#E9DCCF" stroke-width="1.5"/><circle cx="-1.5" cy="-1.5" r="1.6" fill="#fff" opacity=".8"/>`;
  const towelFx=key!=='towel'?null:({x,y,rad,now})=>{const k=.9+.1*Math.sin(now/180);return `<circle cx="${x}" cy="${y}" r="${(rad*.75*k).toFixed(1)}" fill="#EAF4FB" opacity=".35"/><circle cx="${x}" cy="${y}" r="${(rad*.75*k).toFixed(1)}" fill="none" stroke="#CFE5F4" stroke-width="3" stroke-dasharray="6 7"/>`};
  const side=F=>{const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect();return F.x+s.left<r.left+r.width/2?'l':'r'};
  /* the comb draws its own effect: a few soft lines where its teeth pass */
  const brushFx=key!=='brush'?null:({x,y,rad,now})=>{const w=Math.sin(now/140)*rad*.15;let o=`<circle cx="${x}" cy="${y}" r="${(rad*.6).toFixed(1)}" fill="#fff" opacity=".3"/>`;
    for(let i=-2;i<=2;i++)o+=`<path d="M${(x-rad*.55).toFixed(1)} ${(y+i*rad*.16+w).toFixed(1)}Q${x} ${(y+i*rad*.16-w).toFixed(1)} ${(x+rad*.55).toFixed(1)} ${(y+i*rad*.16+w).toFixed(1)}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>`;return o};
  toolE=P.makeTool(stage,{tool:T.icon,effect:T.effect,fx:brushFx||towelFx||undefined,tapAnim:TAP_MS,tilt:true,anchor:T.anchor,gapScale:T.gapScale,cells:CELLS.map(c=>[c.fx,c.fy]),cfg:()=>TOOLS,target:()=>petEl.getBoundingClientRect(),face:faceRect,
    onMiss:miss,
    onTouch:()=>{G.touch();LOG.push('press:'+lk);const now=performance.now();st.idle=Math.max(st.idle,now-st.lastTouch);if(introStop){introStop();introStop=null}if(al)al.setTool(T.alive);beat('down')},
    onRelease:()=>{G.release();lastF=null;if(al){al.setTool(null);al.wind(null);al.kick(.45)}beat('up');if(st)st.lastTouch=performance.now()},
    /* motion.tapAlso: one tap = one puff of wind / one spray / one stroke, with its animation */
    onTap:(Fp,Wp)=>{LOG.push('tap:'+lk);beat('tap');const w=windOf(Fp,Wp);if(al&&w)al.gust(w,TAP_MS);
      if(key==='rinse'||key==='dry')for(let k=0;k<4;k++){const a=(k/4-.5)*1.6;spawn(DROP(0,0,.9),Fp.x,Fp.y,'fly',{dx:Math.sin(a)*60+(w?w.dx*40:0),dy:-20-Math.cos(a)*30,rot:a*60})}},
    sound:n=>{if(key==='foam')return null;const h=P.holdSound(key==='dry'?'dryer':'shower',{count:key==='dry'&&n===1});LOG.push('sound:'+lk);return h},
    onCell:(i,v,pv,why)=>{const c=st.cells[i];c[key]=v;
      const n=performance.now();
      if(key==='rinse'&&v>=1&&pv<1){const [x,y]=cellXY(i);if(c.foam>.2)spawn(`<circle r="9" fill="none" stroke="#CDE9FA" stroke-width="3"/><circle r="4" fill="#fff"/>`,x,y,'pop',{ms:450});
        if(c.leaf)spawn(LEAF(0,0,c.lr,.9),x,y,'fly',{dx:(Math.random()-.5)*60,dy:90,rot:120,ms:900});
        if(why!=='auto'&&n-lastPop>90){lastPop=n;tone(900+rand(500),.05,'sine',.06)}}
      if(key==='dry'&&v>=.5&&pv<.5&&st.cells[i].rinse>0){const [x,y]=cellXY(i),dir=lastF&&lastF.x>x?-1:1;spawn(DROP(0,0,1),x+6,y-4,'fly',{dx:dir*70,dy:-30,rot:dir*60,ms:650});
        /* fluffyFix: the fur there puffs up and settles (the outline bump, 0.4 s) and three little fluffs float up and fade */
        const fc=furCol();for(let k=0;k<3;k++)spawn(MOTE(fc),x+(k-1)*10,y,'fly',{dx:(k-1)*14+dir*10,dy:-34-k*6,rot:0});LOG.push('puff:'+i)}
      if(key==='towel'&&v>=1&&pv<1){const [x,y]=cellXY(i);spawn(DROP(0,0,.8),x,y,'pop',{ms:500})}
      if(key==='foam'&&v>=1&&pv<1&&why!=='auto'&&n-lastPop>110){lastPop=n;tone(700+rand(600),.05,'sine',.06)}
      if(key==='brush'&&v>=1&&pv<1&&c.tangle){const [x,y]=cellXY(i);spawn(A.twinkle(0,0,8,'#fff'),x,y,'pop',{ms:500});if(why!=='auto'&&n-lastPop>110){lastPop=n;tone(1000+rand(400),.05,'sine',.06)}}
      rd()},
    onProgress:(p,ratio,why)=>{prog(p);if(key==='foam'&&why==='move'){const n=performance.now();if(n-lastS>130){lastS=n;SFX.scrub()}}
      const k=Math.floor(ratio*3);if(k>qk&&k<3&&key!=='brush'&&key!=='towel'){qk=k;word(key==='foam'?'bubbles':key==='rinse'?'water':'dry')}},
    onMove:(pt,d)=>{lastF=pt;const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),px=(pt.x+s.left-r.left)/r.width*200,py=(pt.y+s.top-r.top)/r.height*230;
      if(Math.hypot(px-100,py-196)<34){belly+=d;if(belly>r.width*.9){belly=0;tickle()}}},
    onFrame:(F,t,Wp)=>{lastF=F;const dt=lastT?Math.min(.1,(t-lastT)/1000):0;lastT=t;
      /* motion.hair: strands lie down with the wind and their tips follow later; particles fly with it (motion.particles) */
      const w=windOf(F,Wp);if(al&&w)al.wind(w);
      if(key==='dry'&&w&&t-lastP>140){lastP=t;spawn(Math.random()<.5?DROP(0,0,.8):MOTE(furCol()),F.x,F.y,'fly',{dx:w.dx*80+(Math.random()-.5)*30,dy:w.dy*80-10,rot:w.dx*80})}
      /* the side the tool works on (wink, wet ear) and the wind direction (the dryer sits on the other side of the finger) */
      if(al){const sd=side(F);al.setTool(T.alive,{side:sd,wind:key==='dry'?(F.x>stage.clientWidth/2?1:-1):0})}
      if(key==='foam'&&!st.used.sneeze){const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),px=(F.x+s.left-r.left)/r.width*200,py=(F.y+s.top-r.top)/r.height*230;
        if(Math.hypot(px-100,py-116)<30){nose+=dt;if(nose>.5)sneeze()}}},
    onAutoFinish:rest=>{rest.slice(0,6).forEach((i,k)=>L.later(()=>{const [x,y]=cellXY(i);spawn(A.twinkle(0,0,10,'#F0D58A'),x,y,'pop',{ms:600})},k*90))},
    onDone:()=>{st.doneRatio[key]=toolE?toolE.doneRatio:0;killTool();if(al){al.setTool(null);al.wind(null)}G.stop();prog(1);
      if(key==='brush'&&st.hairy){st.brushed=true;LOG.push('brushed')}   // motion.hair.afterDry: brushed hair lies neat with a shine
      drawPet('happy');drawOver();SFX.sparkle();if(al)al.kick(.8);
      const w=key==='brush'?{ko:LINE.smooth[0],en:LINE.smooth[1]}:VO.actionWords[key==='foam'?'bubbles':key==='rinse'||key==='towel'?'clean':'fluffy'],t=praise(w.ko,w.en);say(t[0],t[1]);
      /* bigMoments: each step ends with a hop and a clap; after rinsing it shakes the water off first */
      if(key==='rinse')L.later(shake,700);else alPlay('clap');
      if(key==='dry')alMood('happy');   // 보송 = 활짝
      L.later(()=>{drawPet('idle');nextStep()},key==='rinse'?2400:1800)}});
  L.onEnd(killTool);
  G.start({type:'scrub',at:()=>petXY(.5,.5),ko:LINE[key][0],en:LINE[key][1]});
}
/* ============================== hairstyle (머리 모양 고르기) ============================== */
const styleOf=id=>STYLES.find(s=>s.id===id)||null;
function styleStep(){
  phase='style';H.dress=false;killTool();if(al){al.setTool(null);al.wind(null)}st.style=null;st.knots=0;
  showStyleCards();say(LINE.style[0],LINE.style[1],true);
  G.start({type:'tap',at:()=>{const b=panel.querySelector('.ps-card');if(!b)return petXY(.5,.5);const r=b.getBoundingClientRect();return secXY(r.left+r.width/2,r.top+r.height/2)},ko:LINE.style[0],en:LINE.style[1]});
}
/* three cards (the customer's own head with that style); tapping the hair again shows the others */
function showStyleCards(){
  const n=Math.min(3,STYLES.length),list=Array.from({length:n},(_,k)=>STYLES[(st.styleRot*n+k)%STYLES.length]);panel.innerHTML='';
  list.forEach((s,k)=>{const b=document.createElement('button');b.className='ps-card style in';b.style.animationDelay=(k*60)+'ms';b.dataset.style=s.id;b.setAttribute('aria-label',s.ko);
    b.innerHTML=A.animal(st.kind,'happy',{lash:true,hairStyle:s.id,knots:s.knots,brushed:true}).replace('viewBox="0 0 200 230" style="overflow:visible"','viewBox="4 -22 192 188" style="overflow:hidden"');
    if(st.style===s.id)b.classList.add('worn');panel.appendChild(b)});
  LOG.push('styles:'+list.map(s=>s.id).join(','));
}
function chooseStyle(id){
  const s=styleOf(id);if(!s||phase!=='style')return;actx();sfx.pop();st.style=id;st.knots=0;LOG.push('style:'+id);
  panel.querySelectorAll('.ps-card.style').forEach(b=>b.classList.toggle('worn',b.dataset.style===id));
  beat('tap');drawPet('happy');say(s.ko+'!',cap(s.en)+'!');say(LINE.knot[0],LINE.knot[1],true);
  G.start({type:'tap',at:()=>{const [x,y]=petPt(100,60);return secXY(x,y)},ko:LINE.knot[0],en:LINE.knot[1]});
}
/* one tap on the hair = one knot (ready → act → after), the strands bounce and settle */
function knot(){
  const s=styleOf(st.style);if(!s||st.knots>=s.knots)return;st.knots++;LOG.push('knot:'+st.knots);G.touch();
  beat('tap');drawPet('happy');if(al)al.kick(1);tone(660+st.knots*110,.1,'sine',.09);
  const [x,y]=petPt(100,44),sr=stage.getBoundingClientRect();[[-24,-6],[22,-10],[0,-26]].forEach(([dx,dy],k)=>L.later(()=>spawn(A.twinkle(0,0,8,'#F0D58A'),x-sr.left+dx,y-sr.top+dy,'pop',{ms:PART.fadeMs}),k*80));
  if(st.knots<s.knots)return;
  phase='styled';G.stop();panel.innerHTML='';const p=praise(LINE.styled[0],LINE.styled[1]);say(p[0],p[1]);SFX.sparkle();alPlay('clap');
  L.later(()=>{if(st){drawPet('idle');toDress()}},1800);
}
panel.addEventListener('click',e=>{const b=e.target.closest('.ps-card.style');if(!b||phase!=='style'||!st)return;chooseStyle(b.dataset.style)});

/* reactions: each at most once per customer (games.petsalon.reactions) */
/* reactions (P12: through Alive). Only the sneeze stays once per customer; giggles and faces keep coming (a few seconds apart) */
function tickle(){const n=performance.now();if(n-lastTickle<4000)return;lastTickle=n;st.used.tickle=1;LOG.push('react:tickle');const m=mood;drawPet('happy');if(al)al.sound('giggle');say(LINE.tickle[0],LINE.tickle[1]);L.later(()=>{if(st)drawPet(m==='happy'?'idle':m)},1000)}
function sneeze(){if(st.used.sneeze)return;st.used.sneeze=1;LOG.push('react:sneeze');drawPet('wow');alPlay('sneeze');say(LINE.sneeze[0],LINE.sneeze[1]);noise(.18,{type:'lowpass',freq:1200,vol:.12});
  const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),x=r.left-s.left+r.width/2,y=r.top-s.top+r.height*116/230;
  [-1,0,1].forEach(k=>spawn('<circle r="7" fill="#fff" stroke="#CDE9FA" stroke-width="2"/>',x,y,'fly',{dx:k*40,dy:-40-Math.abs(k)*10,ms:700}));L.later(()=>drawPet('idle'),700)}
function shake(){st.used.shake=1;LOG.push('react:shake');if(!st.steps.includes('dry')){st.cells.forEach(c=>{if(c.rinse>0)c.shaken=1});drawOver()}alPlay('shiver');say(LINE.shake[0],LINE.shake[1]);noise(.6,{type:'bandpass',freq:700,q:.8,vol:.08});
  const r=petEl.getBoundingClientRect(),s=stage.getBoundingClientRect(),cx=r.left-s.left+r.width/2,cy=r.top-s.top+r.height*.45;
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2;spawn(DROP(0,0,1.1),cx+Math.cos(a)*r.width*.3,cy+Math.sin(a)*r.height*.3,'fly',{dx:Math.cos(a)*70,dy:Math.sin(a)*70,rot:a*57,ms:750})}}
/* a new decoration: turns to look in the mirror and twirls (bigMoments) */
function peek(){if(!st||phase!=='dress')return;st.used.peek=1;LOG.push('react:peek');drawPet('happy');alPlay('peekMirror');tone(1046,.12,'sine',.06);L.later(()=>{if(phase==='dress'&&mood==='happy')drawPet('idle')},2400)}

/* ============================== free dressing (자유 꾸미기) ============================== */
const H={dress:false};
function dress(){
  phase='dress';H.dress=true;killTool();if(al)al.setTool(null);alMood('happy');panel.innerHTML='';showStrip('dress');tub.classList.remove('on');petEl.classList.add('up');stage.classList.add('up');st.hintOff=false;drawPet('idle');drawOver();
  say(LINE.dress[0],LINE.dress[1],true);
  G.start({type:'tap',at:()=>{const [x,y]=petPt(...SLOT_PT.head);return secXY(x,y)},ko:LINE.dress[0],en:LINE.dress[1]});
}
const wornCount=()=>Object.keys(st?st.wear:{}).length;
/* only the slots of this level (levels[].choose) can be dressed: a tap anywhere on the pet opens the nearest open one */
function slotAt(e){const [,y]=toPet(e),want=y<62?'head':y<142?'face':'neck',open=openSlots();if(open.includes(want))return want;
  const order={head:['head','face','neck'],face:['face','head','neck'],neck:['neck','face','head']}[want];return order.find(k=>open.includes(k))||open[0]||'head'}
function itemAt(e){
  for(const k of ['face','head','neck']){if(!st.wear[k]||st.drag===k)continue;const g=overEl.querySelector(`g[data-slot="${k}"]`);if(!g)continue;const r=g.getBoundingClientRect(),m=6;
    if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)return k}
  return null;
}
/* ---------- the decorations a slot can show now: start items + unlocked ones (itemUnlock) + photo decorations (photoItems) ---------- */
const levelCols=()=>COLORS.map((c,i)=>i).slice(0,Math.max(1,Math.min(COLORS.length,LV().colors||COLORS.length)));
function drawnPool(slot){const U=DATA.items,start=((UNL.start||{})[slot]||[]).filter(n=>ITEM[n]);return start.concat(U.unlocked.filter(n=>slotOfItem(n)===slot&&ITEM[n]&&!start.includes(n)))}
const fill=(t,it)=>String(t||'').replace(/\{ko\}이\(가\)/g,it.ko+(batchim(it.ko)?'이':'가')).replace(/\{ko\}/g,it.ko).replace(/\{en\}/g,it.en);
/* cards: optionsPerChoice for the tapped slot; tapping the same slot again shows others.
   A new decoration comes first with a little ribbon and its name (itemUnlock.newBadge, newVoice); at most one photo decoration among them (photoItems.mix) */
function openCards(slot,keep){
  if(!st)return;st.hintOff=true;
  if(!(keep&&cards&&cards.slot===slot)){
    const n=Math.max(1,LV().optionsPerChoice||3),pool=drawnPool(slot),U=DATA.items,photos=photoItems().filter(x=>x.slot===slot);
    const rot=cards&&cards.slot===slot?cards.rot+1:(st['rot_'+slot]||0);st['rot_'+slot]=rot;
    const fresh=pool.filter(x=>U.fresh.includes(x)),rest=pool.filter(x=>!fresh.includes(x));
    const unseen=photos.filter(x=>!U.photoSeen.includes(x.id)),photo=unseen[0]||(photos.length&&rot%2===0?photos[(rot/2)%photos.length|0]:null);
    const room=n-(photo?1:0),ids=fresh.slice(0,room);
    if(rest.length){const start=(rot*Math.max(1,room-ids.length))%rest.length;for(let k=0;ids.length<room&&k<rest.length;k++)ids.push(rest[(start+k)%rest.length])}
    if(photo)ids.push(photo.id);
    const cols=shuffle(levelCols().slice());
    cards={slot,rot,items:ids.map((x,k)=>({id:x,col:cols[k%cols.length],isNew:fresh.includes(x),photo:x===(photo&&photo.id)}))};
    panel.innerHTML='';
    const nw=cards.items.find(c=>c.isNew),pn=cards.items.find(c=>c.photo&&!U.photoSeen.includes(c.id));
    if(nw){const it=ITEM[nw.id],v=UNL.newVoice||[];say(fill(v[0],it),fill(v[1],it));LOG.push('new:'+nw.id);U.fresh=U.fresh.filter(x=>x!==nw.id)}
    else if(pn){const it=itemOf(pn.id),v=PHO.voice||[];say(fill(v[0],it),fill(v[1],it))}
    else say(ASK[slot][0],ASK[slot][1]);
    cards.items.forEach(c=>{if(c.photo&&!U.photoSeen.includes(c.id))U.photoSeen.push(c.id)});
    cards.items.filter(c=>c.isNew).forEach(c=>{U.fresh=U.fresh.filter(x=>x!==c.id)});save();
    cards.items.forEach((c,k)=>{const it=itemOf(c.id),col=COLORS[c.col],b=document.createElement('button');b.className='ps-card in'+(c.isNew?' new':'')+(c.photo?' photo':'');b.style.animationDelay=(k*60)+'ms';
      b.setAttribute('aria-label',c.photo?it.ko:`${col[0]} ${it.ko}`);b.dataset.hex=col[2];b.dataset.k=k;b.dataset.item=c.id;
      b.innerHTML=`<svg viewBox="-58 -56 116 112"><g transform="${it.card||''}">${itemSVG(it,col[2],col[3])}</g></svg>`+(c.isNew?`<span class="ps-badge">${BADGE.ribbon}</span>`:c.photo?`<span class="ps-badge">${BADGE.heart}</span>`:'');panel.appendChild(b)});
  }
  markWorn();drawOver();
}
/* small corner marks on a card (no letters): a ribbon for a new decoration, a heart frame for a photo one */
const BADGE={
  ribbon:`<svg viewBox="-20 -20 40 40"><path d="M-3 3L-10 16L-1 12Z" fill="#F6D3DB" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M3 3L10 16L1 12Z" fill="#F6D3DB" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M0 0L-16 -10Q-20 0 -16 10Z" fill="#E89AAE" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M0 0L16 -10Q20 0 16 10Z" fill="#E89AAE" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><circle r="4.5" fill="#F6D3DB" stroke="${OL}" stroke-width="2"/></svg>`,
  heart:`<svg viewBox="-20 -20 40 40"><path d="M0 15C-22 0 -19 -17 -9 -17C-4 -17 -1 -14 0 -10C1 -14 4 -17 9 -17C19 -17 22 0 0 15Z" fill="#FFFDF9" stroke="#E89AAE" stroke-width="4" stroke-linejoin="round"/><path d="M0 15C-22 0 -19 -17 -9 -17C-4 -17 -1 -14 0 -10C1 -14 4 -17 9 -17C19 -17 22 0 0 15Z" fill="none" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/></svg>`
};
function markWorn(){if(!cards)return;const w=st.wear[cards.slot];panel.querySelectorAll('.ps-card').forEach((b,k)=>{const c=cards.items[k];b.classList.toggle('worn',!!(w&&c&&w.id===c.id&&(c.photo||w.col===c.col)))})}
function floatItem(slot,iid,col,vivid,cx,cy,px){
  const it=itemOf(iid),c=COLORS[col]||COLORS[0],f=document.createElement('div');f.className='ps-float';
  f.innerHTML=`<svg viewBox="-58 -56 116 112">${it?(vivid?itemSVG(it,c[4],c[3]):itemSVG(it,c[2],c[3])):''}</svg>`;
  const [x,y]=secXY(cx,cy);Object.assign(f.style,{width:px+'px',height:(px*112/116)+'px',left:(x-px/2)+'px',top:(y-px*112/116/2)+'px'});sec.appendChild(f);return f;
}
function flyTo(f,cx,cy,px,ms,then,fade){
  const r=f.getBoundingClientRect(),dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2),s=px/r.width;
  const a=f.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${s})`,opacity:fade?0:1}],{duration:ms,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
  const done=()=>{f.remove();then&&then()};a.onfinish=done;a.oncancel=()=>f.remove();
}
const slotPx=slot=>unitPx()*116*SLOT_SCALE[slot];
const panelPt=()=>{const r=panel.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
/* put an item on (from a card tap or a drop), swapping out what was there */
function putOn(slot,iid,col,fromEl){
  if(!st||phase!=='dress')return;const old=st.wear[slot];
  if(old&&old.id===iid&&old.col===col){alPlay('hop');sfx.pop();if(fromEl)fromEl.remove();return}
  const [tx,ty]=petPt(...SLOT_PT[slot]);
  if(old){const f=floatItem(slot,old.id,old.col,true,tx,ty,slotPx(slot)),[px,py]=panelPt();delete st.wear[slot];drawOver();flyTo(f,px,py,80,450,null,true)}
  flying++;
  const done=()=>{flying=Math.max(0,flying-1);if(!st||phase!=='dress')return;
    st.wear[slot]={id:iid,col};st.bloom={slot,t:performance.now()};LOG.push('wear:'+slot);
    drawPet('happy');drawOver(slot);L.later(()=>{if(st&&st.bloom&&performance.now()-st.bloom.t>=BLOOM){st.bloom=null;drawOver()}},BLOOM+60);
    sfx.pop();SFX.sparkle();const it=itemOf(iid),c=COLORS[col];
    if(it&&it.photo){const v=PHO.voice||[];say(fill(v[0],it),fill(v[1],it))}else if(it)say(`${c[0]} ${it.ko}!`,`${cap(c[1])} ${it.en}!`);
    markWorn();if(al){al.sound('wow');al.kick(.6)}
    peek();if(mirBtn.hidden)G.stop();armMirror();
  };
  if(fromEl){flyTo(fromEl,tx,ty,slotPx(slot),350,done)}else done();
}
function takeOff(slot,f){
  if(!st)return;delete st.wear[slot];st.drag=null;LOG.push('off:'+slot);drawOver();markWorn();
  sfx.pop();tone(520,.08,'sine',.1,.05);alPlay('oops');say('어?','Oh?');   // bigMoments: '어?' and touches its head
  const [px,py]=panelPt();if(f)flyTo(f,px,py,70,420,null,true);
  if(!wornCount())hideMirror();
}
/* tap on a worn item: the next colour of this level (photo decorations sparkle and sway instead, photoItems.colorTap) */
function colorNext(slot){
  const w=st.wear[slot];if(!w)return;const it=itemOf(w.id);
  if(it&&it.photo){st.wiggle={slot,t:performance.now()};LOG.push('sparkle:'+slot);drawOver();L.later(()=>{if(st){st.wiggle=null;drawOver()}},720);
    const [x,y]=petPt(...SLOT_PT[slot]),s=stage.getBoundingClientRect();[[-30,-20],[28,-14],[0,26]].forEach(([dx,dy],k)=>L.later(()=>spawn(A.twinkle(0,0,9,'#F0D58A'),x-s.left+dx,y-s.top+dy,'pop',{ms:600}),k*90));
    tone(1175,.1,'sine',.08);tone(1568,.12,'sine',.07,.1);return}
  const cols=levelCols(),ix=cols.indexOf(w.col);w.col=cols[(ix+1)%cols.length];st.bloom={slot,t:performance.now()};LOG.push('color:'+slot);
  drawOver(slot);L.later(()=>{if(st&&st.bloom&&performance.now()-st.bloom.t>=BLOOM){st.bloom=null;drawOver()}},BLOOM+60);
  const c=COLORS[w.col];say(c[0]+'!',cap(c[1])+'!');tone(880,.1,'sine',.1);openCards(slot,true);
}
/* the mirror button: shows quietly 8 s after the first item, ends only when pressed */
function armMirror(){if(mirrorShown){showMirror();return}if(mirrorT)return;mirrorT=1;L.later(()=>{mirrorT=0;if(phase!=='dress')return;mirrorShown=true;if(wornCount())showMirror()},MIRROR_AFTER)}
function showMirror(){if(!mirBtn.hidden||phase!=='dress')return;mirBtn.hidden=false;requestAnimationFrame(()=>mirBtn.classList.add('on'));
  G.start({type:'tap',wait:true,quiet:true,after:IDLE_HINT,at:()=>{const r=mirBtn.getBoundingClientRect();return secXY(r.left+r.width/2,r.top+r.height/2)}})}
function hideMirror(){mirBtn.classList.remove('on');mirBtn.hidden=true;G.stop()}

stage.addEventListener('pointerdown',e=>{
  if(view!=='salon')return;e.preventDefault();actx();
  if(phase==='pick'&&st){pickLeaf(e);return}
  if(phase==='towel'&&st&&!st.hairy&&!toolE){pat(e);return}
  if(phase==='perfume'&&st){G.touch();if(inPet(e))spritz();else miss();return}
  if(phase==='style'&&st){G.touch();if(!inPet(e)){miss();return}if(st.style)knot();else{st.styleRot++;sfx.pop();showStyleCards()}return}
  if(phase!=='dress'||!st||e.target.closest('.ps-mirbtn'))return;
  G.touch();
  const k=itemAt(e);
  if(k){dd={slot:k,id:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,f:null};try{stage.setPointerCapture(e.pointerId)}catch(_){}return}
  if(inPet(e)){const s=slotAt(e);openCards(s);sfx.pop();return}
  miss();
});
stage.addEventListener('pointermove',e=>{
  if(!dd||e.pointerId!==dd.id||!st)return;
  if(!dd.moved&&Math.hypot(e.clientX-dd.x0,e.clientY-dd.y0)>12){dd.moved=true;const w=st.wear[dd.slot];if(!w){dd=null;return}st.drag=dd.slot;drawOver();
    dd.f=floatItem(dd.slot,w.id,w.col,true,e.clientX,e.clientY,slotPx(dd.slot));tone(520,.06,'triangle',.1)}
  if(dd.moved&&dd.f){const [x,y]=secXY(e.clientX,e.clientY),w=dd.f.offsetWidth,h=dd.f.offsetHeight;dd.f.style.left=(x-w/2)+'px';dd.f.style.top=(y-h/2)+'px'}
});
const endItemDrag=e=>{
  G.release();if(!dd||(e&&e.pointerId!==dd.id))return;const d=dd;dd=null;if(!st||phase!=='dress'){if(d.f)d.f.remove();return}
  if(!d.moved){colorNext(d.slot);return}
  const r=petEl.getBoundingClientRect(),[sx,sy]=petPt(...SLOT_PT[d.slot]),out=e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom||Math.hypot(e.clientX-sx,e.clientY-sy)>r.width*.5;
  if(out)takeOff(d.slot,d.f);
  else flyTo(d.f,sx,sy,slotPx(d.slot),200,()=>{if(st){st.drag=null;drawOver()}});
};
stage.addEventListener('pointerup',endItemDrag);stage.addEventListener('pointercancel',e=>{if(dd&&dd.f){const d=dd;dd=null;d.f.remove();if(st){st.drag=null;drawOver()}}G.release()});
/* cards: tap = put on; drag onto the pet (anywhere on it) = put on; drop elsewhere = goes back */
panel.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.ps-card');if(!b||!cards||phase!=='dress'||cd)return;e.preventDefault();actx();G.touch();
  cd={b,k:+b.dataset.k,slot:cards.slot,id:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,f:null};try{b.setPointerCapture(e.pointerId)}catch(_){}
});
panel.addEventListener('pointermove',e=>{
  if(!cd||e.pointerId!==cd.id)return;
  if(!cd.moved&&Math.hypot(e.clientX-cd.x0,e.clientY-cd.y0)>12){cd.moved=true;const c=cards&&cards.items[cd.k];if(!c){cd=null;return}cd.item=c;
    cd.f=floatItem(cd.slot,c.id,c.col,false,e.clientX,e.clientY,cd.b.getBoundingClientRect().width*.9);cd.b.classList.add('lift');tone(520,.06,'triangle',.1)}
  if(cd.moved&&cd.f){const [x,y]=secXY(e.clientX,e.clientY),w=cd.f.offsetWidth,h=cd.f.offsetHeight;cd.f.style.left=(x-w/2)+'px';cd.f.style.top=(y-h/2)+'px'}
});
const endCard=e=>{
  G.release();if(!cd||(e&&e.pointerId!==cd.id))return;const d=cd;cd=null;d.b.classList.remove('lift');
  if(!st||phase!=='dress'||!cards||cards.slot!==d.slot){if(d.f)d.f.remove();return}
  const c=cards.items[d.k];if(!c){if(d.f)d.f.remove();return}
  if(flying){if(d.f)d.f.remove();return}
  if(!d.moved){const r=d.b.getBoundingClientRect();const f=floatItem(d.slot,c.id,c.col,false,r.left+r.width/2,r.top+r.height/2,r.width*.85);putOn(d.slot,c.id,c.col,f);return}
  const pr=petEl.getBoundingClientRect(),over=e.clientX>pr.left&&e.clientX<pr.right&&e.clientY>pr.top&&e.clientY<pr.bottom;
  if(over&&e.type!=='pointercancel')putOn(d.slot,c.id,c.col,d.f);
  else{const r=d.b.getBoundingClientRect();flyTo(d.f,r.left+r.width/2,r.top+r.height/2,r.width*.85,250)}
};
panel.addEventListener('pointerup',endCard);panel.addEventListener('pointercancel',endCard);

/* ---------- mirror moment: spin and smile → soft click → becomes a frame on the shop wall → thank you, wave, out ---------- */
mirBtn.addEventListener('click',()=>{
  if(phase!=='dress'||!st||mirBtn.hidden)return;actx();
  if(st.perfume&&!st.perfumed){sfx.pop();perfumeStep();return}   // flow.extraSteps.perfume: 꾸미기 뒤 향수 칙
  mirrorMoment();
});
function mirrorMoment(){
  phase='mirror';showStrip(null);H.dress=false;G.stop();cards=null;panel.innerHTML='';mirBtn.classList.remove('on');mirBtn.hidden=true;st.hintOff=true;LOG.push('mirror');
  petEl.classList.remove('up');stage.classList.remove('up');drawPet('happy');drawOver();sfx.pop();beat('tap');
  L.later(()=>{alPlay('dance');sweep()},450);   // bigMoments: dance (4 beats), then thanks and a wave
  L.later(()=>{noise(.05,{type:'lowpass',freq:2200,vol:.12});noise(.07,{type:'lowpass',freq:1400,vol:.1,when:.07});photo()},2900);   // the photo after the dance
  L.later(()=>{
    const rec={kind:st.kind,wear:JSON.parse(JSON.stringify(st.wear))};if(st.style){rec.style=st.style;rec.knots=st.knots}DATA.wall.unshift(rec);DATA.wall=DATA.wall.slice(0,3);DATA.served++;save();unlockByServed();
    drawPet('happy');alPlay('wave');say(LINE.thanks[0],LINE.thanks[1]);tone(1318,.4,'sine',.12);tone(1046,.6,'sine',.12,.3)},4300);
  L.later(()=>{anim('leave')},5900);
  L.later(()=>{const c=lobby[seatIdx]||{kind:st.kind};const served={kind:st.kind,wear:st.wear,style:st.style,knots:st.knots};const i=seatIdx;lobby[i]=c;
    /* progress: was this round hard (progress.struggle)? then one star; three stars open the next level */
    let result=null;if(PROG){PROG.struggle(id,{wrong:st.wrong,idleMs:st.idle});result=PROG.clear(id)}
    showLobby({served,slot:i,result})},6700);
}
function sweep(){[1318,1568,2093].forEach((f,i)=>tone(f,.25,'sine',.06,i*.12))}
function photo(){
  if(isFace(st.kind)&&M.Face&&M.Faces){try{M.Face.react(petEl,'happy',M.Faces.byKind(st.kind))}catch(e){}}
  const r=petEl.getBoundingClientRect(),sr=stage.getBoundingClientRect(),w=r.width*.92,h=w*112/100;
  const f=document.createElement('div');f.className='ps-photo';f.innerHTML=FRAME(portrait(st.kind,st.wear,'happy',st));
  Object.assign(f.style,{width:w+'px',height:h+'px',left:(r.left-sr.left+r.width/2-w/2)+'px',top:(r.top-sr.top+r.height*.5-h/2)+'px'});stage.appendChild(f);
  requestAnimationFrame(()=>f.classList.add('on'));
  L.later(()=>{const a=f.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${-(r.left-sr.left)-w*.2}px,${-(r.top-sr.top)-h*.25}px) scale(.3)`,opacity:.2}],{duration:1000,easing:'ease-in',fill:'forwards'});a.onfinish=()=>f.remove()},500);
  L.onEnd(()=>f.remove());
}

/* debug hook for tests: send the waiting customers home so new ones of this level come */
let forceKind=null;
M.__psReset=o=>{lobby=[];forceKind=o&&o.kind||null;return true};
/* debug hook for tests */
M.__ps=()=>{
  const grid=Array.from({length:GR[1]},()=>Array(GR[0]).fill(null));const v=toolE?toolE.grid:null;
  if(v)CELLS.forEach((c,i)=>{grid[c.row][c.col]=+v[i].toFixed(3)});
  const tl=stage.querySelector('.tl-tool'),fxs=stage.querySelector('.tl-fx');
  return{view,phase,misses,bar:(panel.querySelector('.mbar i')||{style:{}}).style.width,
    lobby:lobby.map(c=>c&&{kind:c.kind,need:c.need,inside:c.inside}),customer:st?{kind:st.kind,need:st.need,steps:st.steps.slice()}:null,
    grid,cells:toolE?toolE.cellPts().map((p,i)=>({col:CELLS[i].col,row:CELLS[i].row,x:p[0],y:p[1],v:toolE.grid[i]})):[],
    ratio:toolE?toolE.ratio:null,doneRatio:st?Object.assign({},st.doneRatio):{},rub:toolE?toolE.progress:null,
    tool:tl&&tl.style.display==='block'?(r=>({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,bottom:r.bottom}))(tl.getBoundingClientRect()):null,
    fx:fxs&&fxs.style.display==='block'?{kind:fxs.getAttribute('class'),parts:fxs.childElementCount}:null,
    wear:st?Object.keys(st.wear):[],worn:st?Object.fromEntries(Object.entries(st.wear).map(([k,w])=>{const it=itemOf(w.id)||{};return[k,{item:it.photo?it.id:it.en,color:it.photo?null:COLORS[w.col][1],photo:!!it.photo}]})):{},
    wearCol:st?Object.fromEntries(Object.entries(st.wear).map(([k,w])=>[k,{hex:COLORS[w.col][2],vivid:COLORS[w.col][4]}])):{},
    slotPts:st?Object.fromEntries(SLOTS.map(k=>[k,petPt(...SLOT_PT[k])])):{},
    itemPts:st?Object.fromEntries(Object.keys(st.wear).map(k=>{const g=overEl.querySelector(`g[data-slot="${k}"]`);if(!g)return[k,null];const r=g.getBoundingClientRect();return[k,[r.left+r.width/2,r.top+r.height/2]]})):{},
    cards:cards?{slot:cards.slot,items:cards.items.map(c=>c.photo?c.id:ITEM[c.id].en),isNew:cards.items.map(c=>!!c.isNew),photo:cards.items.map(c=>!!c.photo),
      badges:[...panel.querySelectorAll('.ps-card')].map(b=>b.querySelector('.ps-badge')?(b.classList.contains('new')?'ribbon':'heart'):null)}:null,
    level:lvNo(),progress:PROG?PROG.get(id):null,starsOn:sec.querySelectorAll('#psStars .mlp-star.on').length,starsN:sec.querySelectorAll('#psStars .mlp-star').length,
    moment:!!lobbyEl.querySelector('.mlp-moment'),look:st?st.look:null,states:st?st.states.slice():[],
    stateGrid:st?(()=>{const g=Array.from({length:GR[1]},()=>Array(GR[0]).fill(null));CELLS.forEach((c,i)=>{g[c.row][c.col]=st.states[i]||null});return g})():null,
    plan:st?st.plan.slice():null,slots:openSlots(),optionsPerChoice:LV().optionsPerChoice,colors:levelCols().length,
    items:{unlocked:DATA.items.unlocked.slice(),fresh:DATA.items.fresh.slice(),photoSeen:DATA.items.photoSeen.slice()},
    pools:Object.fromEntries(SLOTS.map(k=>[k,drawnPool(k)])),
    mirror:!mirBtn.hidden,served:DATA.served,wall:DATA.wall.length,frames:framesEl.querySelectorAll('.lb-frame.full').length,
    hairy:st?st.hairy:false,hair:st&&st.hairy?{style:st.style,knots:st.knots,brushed:st.brushed,strands:al?al.strands():[]}:null,styles:STYLES.map(s=>s.id),
    fluff:[...baseEl.querySelectorAll('.ps-fb')].map(e=>+(e.style.getPropertyValue('--f')||0)),
    used:st?Object.keys(st.used):[],guide:G.state(),log:LOG.slice(),
    strip:{keys:st?st.strip.slice():[],at:st?st.si:-1,n:+(stripEl.dataset.n||0),shown:stripEl.querySelectorAll(':scope > span[data-i]').length,
      on:(stripEl.querySelector(':scope > span.on')||{dataset:{}}).dataset.i,done:stripEl.querySelectorAll(':scope > span.done').length,big:(e=>e?Math.round(e.getBoundingClientRect().width):0)(stripEl.querySelector(':scope > span.on')),
      basket:!!stripEl.querySelector('.sh-basket'),basketN:+((stripEl.querySelector('.rm-basket-art')||{dataset:{}}).dataset.n||0)},
    carrots:M.Room?M.Room.carrots():null,leaves:st?leafLeft().length:0,pats:st?st.pats:0,perfume:st?{wants:st.perfume,done:st.perfumed}:null,
    links:LOG.filter(x=>/^link:/.test(x)).map(x=>x.slice(5)),linkMs:LINKS.map(r=>({k:r.k,ms:r.ms})),alive:al?al.state():null,lobbyAlive:lobbyAl.map(h=>h.state())};
};
/* rules.depth hook: what this game is made of, per level (processes = washing steps + dressing + mirror) */
M.__psDepth=()=>LEVELS.slice(0,PLAY_MAX).map((l,i)=>{const n=i+1,ns=needPool(n),most=ns.reduce((a,x)=>stepsOf(x,n).length>a.length?stepsOf(x,n):a,[]);
  return{level:n,processes:most.length+2,steps:most.concat(['dress','mirror']),needs:ns.map(x=>x.id),hands:['rub','tap','card'].concat(ns.some(x=>stepsOf(x,n).includes('pick'))?['tap leaves']:[]),someone:!!AL,choice:true,ending:'거울·사진·액자·당근'}});
function exitAll(){wrapOff();L.begin();killTool();G.stop();clearFloats();lobbyAliveOff();if(al){al.detach();al=null}dd=null;cd=null;cards=null;lobby.forEach(c=>{if(c)c.inside=false})}
games[id]={enter:()=>{requestAnimationFrame(()=>{if(cur()===id)showLobby()})},exit:()=>{exitAll();view='lobby';phase=''},resize:()=>{size();layoutLobby()}};
window.addEventListener('resize',()=>{if(cur()===id){size();layoutLobby()}});

/* tile icon in the salon building */
document.querySelectorAll('.tile[data-go="petsalon"] .ic').forEach(ic=>{ic.innerHTML=A.animal('cat','happy',{bow:'#FF6F91'});const s=ic.querySelector('svg');if(s){s.style.width='1.5em';s.style.height='1.6em'}});
})();
