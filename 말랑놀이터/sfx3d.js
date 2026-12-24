/* 말랑 놀이터 — 효과음 담당(ML.SFX). 소리 파일은 snd-fx.js(ML.FX)
   놀이는 따로 소리를 고르지 않아도 됩니다. 안내말의 뜻을 보고(RULE) 손동작에 맞는 소리가 납니다: "지글지글 굽자" 를 꾹 누르면 지글지글, "쓱쓱 빗어 주자" 를 문지르면 빗질 소리.
   따로 정하고 싶으면 g.tap/hold/rub/drag 의 {sfx:'이름'}. 직접 낼 때는 M.SFX.play('coin').
   말하는 동안에는 작아지고, 화면을 나가면 저절로 멎습니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,FX=M&&M.FX;if(!T||!FX)return;
const {snd}=T,rnd=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.random()*l.length|0],now=()=>performance.now();
const B={},W={},last={};let bus=null,live=0,loopAt=0;
const ac=()=>M.S&&M.S.sound&&M.actx?M.actx():null;
function out(a){if(bus&&bus.a===a)return bus.g;const g=a.createGain(),c=a.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.004;c.release.value=.16;const m=a.createGain();m.gain.value=.55;/* 눌러 준 만큼 저절로 커지는 것을 되돌림 */g.connect(c);c.connect(m);m.connect(a.destination);bus={a,g};return g}
const talk=()=>{try{return window.ML_VOICE&&ML_VOICE.speaking()?.62:1}catch(e){return 1}};
function load(a,k){if(B[k])return Promise.resolve(B[k]);if(W[k])return W[k];const s=atob(FX.D[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  return W[k]=new Promise((ok,no)=>{const p=a.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)}).then(b=>B[k]=b).catch(()=>null)}
const log=(k,w)=>{if(M.__sfxLog)M.__sfxLog.push([k,w||''])};
/* 한 번 내기. v 크기(0~1), rate 높낮이, at 몇 초 뒤, gap 같은 소리 사이 최소 ms */
const TONAL=/^(honk|coin|register|doorbell|twinkle|magic|harp|tada|correct|ovenbell|whistle|sneeze|snore|hen|sheep|frog)$/;
function play(k,o={}){if(Array.isArray(k))k=pick(k);if(!FX.D[k])return false;const n=now();if(n-(last[k]||0)<(o.gap==null?70:o.gap))return true;last[k]=n;log(k,o.why);const a=ac();if(!a)return true;if(live>13)return true;
  const at=a.currentTime+(o.at||0),v=(o.v==null?.6:o.v)*talk();live++;setTimeout(()=>{live--},900);
  load(a,k).then(b=>{if(!b)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.playbackRate.value=(o.rate||1)*(TONAL.test(k)?1:rnd(.95,1.06));g.gain.value=v;s.connect(g);g.connect(out(a));s.start(Math.max(at,a.currentTime))});return true}
/* 이어지는 소리. on(true) 를 계속 불러 주는 동안만 납니다(안 부르면 0.3초 뒤 저절로 멎음) */
function loop(k,o={}){if(Array.isArray(k))k=pick(k);const v=o.v==null?.5:o.v;let src=null,g=null,t0=0,next=0,dead=null,first=true;
  const kill=()=>{if(src){try{src.stop()}catch(e){}src=null}};
  return{k,on(b=true){if(!b||!FX.D[k])return;const n=now();loopAt=n;if(first){first=false;log(k,'loop '+(o.why||''))}const a=ac();if(!a)return;
    if(!FX.L[k]){if(n>=next){play(k,{v,gap:0});next=n+((B[k]?B[k].duration:.6)*.92+(o.rest||0))*1000}return}
    if(n-t0<90)return;t0=n;const t=a.currentTime;
    if(!src){if(!B[k]){load(a,k);return}src=a.createBufferSource();g=a.createGain();src.buffer=B[k];src.loop=true;src.loopStart=.1;src.loopEnd=.1+FX.L[k];src.playbackRate.value=o.rate||1;g.gain.value=.0001;src.connect(g);g.connect(out(a));src.start(t,.1)}
    g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v*talk(),t,.035);g.gain.setTargetAtTime(.0001,t+.3,.06);clearTimeout(dead);dead=setTimeout(kill,1100)}}}

/* ---------- 안내말 → 소리. t 콕, d 끌어다 놓기, h 꾹, r 쓱쓱 (앞에 있는 것이 먼저) ---------- */
const POP=['pop1','pop2','pop3'];
const RULE=[
  [/하나 더! 이쪽/,{d:'plop'}],[/훌러덩/,{t:'swoosh'}],[/맛을 볼까/,{d:'gulp'}],[/접시에.*담아/,{d:'pan'}],[/돌돌 굴리/,{r:'sizzle'}],[/보글보글 삶/,{r:'boil',h:'boil'}],[/뒤집개로 볶/,{r:'sizzle'}],[/조각을/,{t:'cardflip'}],[/꼬르륵/,{t:'hihi'}],[/무슨|어떤|어느|골라|어디로|제일 좋은/,{t:'choose'}],[/창문/,{t:'open'}],[/톡톡 닦자/,{r:'fabric'}],[/물을 뿌려/,{r:'shower',h:'shower'}],[/멈춰/,{t:'honk'}],
  [/끄자!$/,{t:'snap'}],[/침대로 데려/,{d:'fabric'}],[/파랑새|구름/,{t:'twinkle',h:'magic'}],[/길을 따라/,{r:'step'}],[/부풀/,{h:'grow',t:'grow',r:'grow'}],
  [/치카|이를 닦/,{r:'teeth',t:'bubbles',d:'bubbles'}],
  [/썰/,{t:'slice',r:'chop1',h:'chop1'}],
  [/바닥을 닦|쓱싹/,{r:'sweep',h:'sweep'}],
  [/재봉틀|드르르/,{h:'sew',r:'sew',t:'sew1'}],
  [/지글|굽|구워|볶|노릇|바삭/,{h:'sizzle',r:'sizzle',t:'pan',d:'pan'}],
  [/보글|삶/,{h:'boil',r:'boil',t:'bubbles',d:'splash'}],
  [/위이잉|갈자|주스를/,{h:'blender',t:'machine'}],
  [/물을 받|헹구|쏴아|샤워/,{h:'shower',r:'shower',t:'splash'}],
  [/거품|세수|뽀글|씻/,{r:'scrub',h:'scrub',t:'bubbles',d:'bubbles'}],
  [/물방울|비눗방울/,{h:'bubbles',t:'bubblepop',r:'bubbles'}],
  [/바람|말리/,{h:'dryer',r:'dryer'}],
  [/후~|촛불/,{h:'blow',t:'blow'}],
  [/빗/,{r:'comb',t:'comb1'}],
  [/치즈 눈|솔솔|가루|뿌리자|치즈를/,{h:'sprinkle',r:'sprinkle',t:'sprinkle1',d:'sprinkle1'}],
  [/크림을 짜|시럽|주르륵|쭉쭉, 소스/,{h:'squeeze',r:'squeeze',t:'squirt'}],
  [/소스|버무|크림/,{r:'spread',h:'squeeze',t:'pop1'}],
  [/섞|저어|휘휘/,{r:'whisk',h:'whisk',t:'whisk1'}],
  [/칠하|칠해|붓|물감/,{r:'paint',h:'paint',t:'splash',d:'splash'}],
  [/퍼 보자|풀어|흙을/,{r:'spread',h:'spread'}],
  [/얼음|녹여|닦/,{r:'polish',h:'polish',t:'twinkle'}],
  [/벗기|벗겨|껍질/,{r:'crinkle',t:'tear',h:'crinkle'}],
  [/넓게|납작|반죽/,{r:'dough',t:'pat',h:'dough'}],
  [/잘라/,{r:'slice',t:'slice',h:'slice'}],
  [/약을 발라/,{r:'spread',h:'spread'}],
  [/반창고|붕대/,{t:'snap',d:'snap',r:'fabric',h:'fabric'}],
  [/콩닥|소리를 들어/,{r:'heartbeat',h:'heartbeat',t:'heartbeat',d:'heartbeat'}],
  [/열이 있/,{h:'grow',t:'grow',d:'pop2'}],
  [/토닥/,{r:'pat',h:'pat',t:'pat'}],
  [/부풀|날아오르|사다리/,{h:'grow',t:'grow',r:'grow'}],
  [/반짝이 줄|빙글빙글, 반짝/,{r:'fairy',h:'fairy'}],
  [/환하게|불을 켜/,{h:'fairy',t:'magic'}],
  /* 여기부터는 주로 콕과 끌기 */
  [/둥둥|찰랑|빠아앙|네 차례/,{t:'none',d:'none'}],
  [/퐁당/,{t:'splash',d:'splash'}],[/꼬옥|일어나|아기 유니콘이야|해 주세요|도와줄까|놀러 가|손 흔들|시원한 것/,{t:'hihi',d:'hihi'}],[/뒤집/,{t:'cardflip'}],[/발그레/,{r:'pat',h:'pat',t:'pat'}],
  [/춤추자|돌아 볼까/,{r:'fairy',h:'fairy'}],[/숨었|또 누가|또 하나 있/,{t:'swish1',d:'put'}],[/꼬르륵|생일/,{t:'hihi'}],
  [/똑똑|문을 콕|집에 가/,{t:'knock'}],
  [/창문|바위 뒤|나무 구멍|조개/,{t:'open',h:'open'}],
  [/커튼|막을/,{t:'swoosh'}],
  [/편지/,{t:'paper'}],[/사진|찰칵/,{t:'shutter'}],[/종을|딸랑/,{t:'doorbell',r:'doorbell',h:'doorbell'}],
  [/상자가|뚜껑|냉동고|열어/,{t:'open',h:'open'}],[/냉장고/,{t:'fridge',d:'fridge'}],
  [/동전|돈/,{d:'coin',t:'coin'}],[/조각을|짝꿍/,{t:'cardflip'}],
  [/케이크를|냠냠|먹|배고프|딸기를|당근을 (주|드)|사탕|비타민/,{t:'munch',d:'munch'}],
  [/마시|짠!/,{t:'clink',d:'clink'}],
  [/뽑자/,{t:'cork',h:'machine'}],[/오이를 떼|떼자/,{t:'peel'}],
  [/골라|무슨|어떤|어느|누구|무엇|어디|뭐|할까/,{t:'choose',d:'put'}],
  [/폴짝|점프|뛰|발판|슝/,{t:'boing',d:'boing'}],
  [/꽃/,{t:'grow1',d:'twinkle'}],
  [/무지개|별꽃|폭죽|깨워/,{t:'magic',h:'magic'}],
  [/왕관|목걸이|반지|보석|드레스|별을|별님|아기 별|등불|반짝|꾸미|꾸며|빛/,{t:'twinkle',d:'twinkle',h:'fairy'}],
  [/리본|머리|모자|씌워|목도리|달아|달자|입혀/,{t:'fabric',d:'fabric'}],
  [/이불|수건|덮어/,{t:'fabric',d:'fabric',h:'fabric'}],
  [/춤|노래|빙글/,{t:'harp',h:'harp'}],[/거울|짜잔/,{t:'tada'}],
  [/도장|단추|눌러|치마에|손톱에/,{t:'stamp',h:'machine',d:'stamp'}],
  [/접시/,{t:'plate',d:'plate'}],[/화덕/,{d:'swoosh'}],[/바퀴/,{d:'stamp'}],
  [/다그닥|말을 콕/,{t:'hoof',d:'hoof'}],[/흔들흔들/,{h:'jingle',t:'jingle',r:'jingle'}],
  [/산호|딩동/,{t:'bubblepop',d:'splash'}],[/출발|자라를|말을|기차|태워|건너/,{t:'boing',d:'boing'}],
  [/안녕|인사|안아|토끼를|친구|엄마|개구리/,{t:'hihi',d:'hihi'}],
  [/주자|줄까|한 조각|쏙|선반|옷을/,{t:'put',d:'put'}],[/까\?|볼까|있지\?|뽑을/,{t:'choose'}],[/바구니|담자|넣|꽂|붙이|올리|올려/,{t:'put',d:'put'}],
  [/꾹/,{h:'grow'}],[/쓱/,{r:'polish'}]
];
/* 이어지는 소리의 한 토막만 콕에 쓸 때, 또는 두 소리를 겹칠 때 */
/* 웃음 대신 맑은 실로폰 소리 "또로롱". 사람 목소리를 흉내 낸 웃음은 어색해서 쓰지 않습니다 */
let chT=0,chN=0;const CH=[[784,988,1175],[880,1047,1319],[659,784,988]];
function chime(why){const n=now();log('chime',why);if(n-chT<450)return true;chT=n;CH[chN++%3].forEach((f,i)=>{M.tone(f,.3,'sine',.075,i*.075);M.tone(f*4,.07,'sine',.014,i*.075)});return true}
const SPECIAL={none:()=>{},swish1:o=>{play('swish',{v:.45,why:o});play('pop2',{v:.45,at:.12})},choose:o=>{play(POP,{v:.55,why:o});play('correct',{v:.26,at:.05})},sew1:o=>play('machine',{v:.5,why:o}),comb1:o=>play('fabric',{v:.4,why:o}),sprinkle1:o=>play('jingle',{v:.3,rate:1.3,why:o}),whisk1:o=>play('pan',{v:.4,why:o}),
  grow1:o=>{play('grow',{v:.4,rate:1.4,why:o});play('twinkle',{v:.3,at:.3})},hihi:o=>chime(o),munch:o=>{play(['munch','bite'],{v:.6,why:o})},laugh:o=>chime(o)};
let lastLine='';
function find(type,o){if(o&&o.sfx)return typeof o.sfx==='string'?o.sfx:o.sfx[type];const l=(o&&o.line&&o.line[0])||(o&&o.line?'':lastLine);if(!l)return null;lastLine=l;for(const[re,m]of RULE)if(m[type]&&re.test(l))return m[type];return null}
const V={knock:.7,splash:.6,heartbeat:.9,shutter:.6,chop1:.6,machine:.42,magic:.42,tada:.4,harp:.4,twinkle:.42,fairy:.4,coin:.55,munch:.6,fridge:.7,swoosh:.5,sizzle:.42,boil:.45,shower:.34,scrub:.42,sprinkle:.38,dryer:.3,blender:.3,sew:.34,teeth:.5,comb:.45,paint:.45,polish:.38,spread:.45,whisk:.42,squeeze:.42,sweep:.42,fire:.45,blow:.55,grow:.38,bubbles:.5,crinkle:.55,dough:.55};
const go=(k,why)=>SPECIAL[k]?SPECIAL[k](why):play(k,{v:V[k]||.55,why});
/* 손동작 하나가 끝났을 때 (t 콕, d 놓기) */
function act(type,o){const k=find(type,o);if(k)go(k,type);else play(type==='d'?'put':POP,{v:.55,why:type+' 기본 '+((o&&o.line&&o.line[0])||lastLine)})}
/* 꾹/쓱쓱 하는 동안 */
function during(type,o){const k=find(type,o)||(type==='h'?'grow':'polish');return loop(k,{v:V[k]||.45,why:type+(find(type,o)?'':' 기본 '+((o&&o.line&&o.line[0])||'')),rest:k==='chop1'?.12:k==='step'?.14:0})}

/* ---------- 원래 쓰던 짧은 소리들도 새 소리로 ---------- */
const O=Object.assign({},snd),busy=()=>now()-loopAt<160;
Object.assign(snd,{
  fx:(k,o)=>play(k,o),roll:(g,k,sec,v)=>{const l=loop(k,{v:v||.4}),t0=g.t,s=g.every(()=>{if(g.t-t0>sec)s();else l.on()})},
  noise:(d,...a)=>{if(d<=.1&&busy())return;O.noise(d,...a)},
  squish:()=>{if(!busy())play('dough',{v:.42,gap:170,rate:1.15})},bubble:()=>{if(!busy())play('bubblepop',{v:.32,gap:110,rate:rnd(.8,1.5)})},
  water:()=>{if(!busy())play(['splash','drip'],{v:.42,gap:260})},wind:()=>{if(!busy())play('blow',{v:.35,gap:420})},splash:()=>{if(!busy())play('splash',{v:.5,gap:260})},
  plop:()=>play(POP,{v:.5}),up:()=>play('pick',{v:.42}),whoosh:()=>play('swoosh',{v:.45,gap:200}),thud:()=>play('land',{v:.7,gap:60}),
  giggle:()=>chime(''),munch:()=>{play(['munch','bite','munch'],{v:.6,gap:300});},
  oh:()=>play('pop2',{v:.4,rate:.8}),sparkle:()=>play(['twinkle','twinkle','fairy'],{v:.42,gap:180})});

/* ---------- 말에 어울리는 소리 ---------- */
const SAY=[[/^땡|띵!|띵동/,'ovenbell',.5],[/에취/,'sneeze',.45],[/쿨쿨|잘 자|코~/,'snore',.3],[/짜잔|완성!|다 됐다!/,'tada',.32],[/^와[!,~ ]|우와|멋지|예쁘다/,'twinkle',.26],[/야호|만세|신난다|최고/,'harp',.26],
  [/풍덩|첨벙/,'splash',.6],[/칙칙|폭폭/,'whistle',.36],[/쪽!|사랑/,'pop3',.4],[/출발!/,'slidewhistle',.26],[/꿀꺽|시원하/,'gulp',.6],[/개굴|개구리/,'frog',.3],[/메에/,'sheep',.4],[/꼬꼬/,'hen',.4]];
const mute=/\?$/;
if(M.say&&!M.say.__fx){const say=M.say;M.say=function(ko,en,q){try{if(typeof ko==='string'&&!mute.test(ko)&&T.on&&T.on())for(const[re,k,v]of SAY)if(re.test(ko)){play(k,{v,at:.05,gap:1500,why:'말'});break}}catch(e){}return say.apply(this,arguments)};M.say.__fx=1}

/* ---------- 무대마다: 나타나기, 날아가기, 반짝이 ---------- */
let popN=0;
function stage(g){const pop=g.pop,fly=g.fly,puff=g.puff;let pt=0,ft=0,ut={};
  g.pop=(o,s,d)=>{const n=now();if(g.t>.25&&n-pt>120){pt=n;play(POP[popN++%3],{v:.17,gap:60,rate:rnd(.95,1.25)})}return pop(o,s,d)};
  g.fly=(o,to,d=.6,h=1.2)=>{const n=now();if(n-ft>240&&d>=.35){const q=to.isVector3?to:{x:to[0],y:to[1],z:to[2]};if(Math.hypot(o.position.x-q.x,o.position.y-q.y,o.position.z-q.z)>1.6){ft=n;play('swish',{v:.2,gap:120,rate:rnd(.85,1.2)})}}return fly(o,to,d,h)};
  const PF={star:['twinkle',.16],spark:['fairy',.14],bubble:['bubbles',.24],foam:['bubbles',.2],drop:['drip',.24],leaf:['fabric',.14],flour:['fabric',.16],note:['harp',.12]};
  g.puff=(k,at,o)=>{const p=PF[k],n=now();if(p&&(!o||(o.n||6)>2)&&n-(ut[k]||0)>900&&!busy()){ut[k]=n;play(p[0],{v:p[1],gap:400})}return puff(k,at,o)}}
/* 자주 쓰는 소리는 첫 손길 때 미리 풀어 둠 */
const warm=()=>{removeEventListener('pointerdown',warm,true);setTimeout(()=>{const a=ac();if(a)['pop1','pop2','pop3','put','pick','twinkle','swish','correct','land','dough','munch'].forEach((k,i)=>setTimeout(()=>load(a,k),i*40))},60)};addEventListener('pointerdown',warm,true);
M.SFX={play,loop,act,during,stage,find,names:Object.keys(FX.D),RULE,ready:ks=>{const a=ac();if(a)ks.forEach(k=>load(a,k))}};
})();
