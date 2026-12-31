/* 말랑 놀이터 — 한 판이 끝난 뒤의 화면(ML.END)
   카드 세 장: 다음 단계(이야기는 다음 이야기) · 한 번 더 · 다른 놀이. 그림과 이름이 있고, 말로 하나씩 읽어 줄 때 그 카드가 통통 튑니다.
   규칙은 모든 놀이가 같습니다: "다음"은 언제나 한 단계 위, "한 번 더"는 언제나 같은 단계, 마지막 단계에서 "다음"은 "처음부터".
   오래 안 고르면 한 번 더 묻고, 그래도 안 고르면 마을로 갑니다. 저절로 다시 시작하지 않습니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,K=M&&M.PT;if(!T||!K)return;
const css=document.createElement('style');css.textContent=`
.t3-end{position:absolute;inset:0;z-index:27;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:min(3.6vh,30px);background:rgba(255,248,236,.62);opacity:0;transition:opacity .35s;font-family:Jua,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#5B4638;touch-action:manipulation}
.t3-end.on{opacity:1}
.te-steps{display:flex;align-items:center;gap:12px;background:#FFFDF8;border-radius:999px;padding:10px 20px;box-shadow:0 6px 16px rgba(91,74,66,.14)}
.te-steps i{font-style:normal;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:23px;background:#F3E8D8;color:#B8A28C}
.te-steps i.ok{background:#FBD35E;color:#7A4B12}.te-steps i.now{background:#F7A35C;color:#fff;box-shadow:0 0 0 5px rgba(247,163,92,.28)}
.te-coin{position:absolute;z-index:30;left:calc(50% - 26px + var(--x));top:46%;width:52px;height:52px;pointer-events:none;animation:tecoin .55s cubic-bezier(.3,1.6,.5,1) both;transition:left .5s cubic-bezier(.5,0,.7,1),top .5s cubic-bezier(.5,-.4,.7,1)}.te-coin svg{width:100%;height:100%;display:block}@keyframes tecoin{0%{transform:translateY(60px) scale(0)}100%{transform:none}}
.te-row{display:flex;gap:min(2.6vw,30px);align-items:stretch}
.te-card{position:relative;width:min(27vw,300px);border:0;border-radius:32px;padding:12px 12px 14px;background:#FFFDF8;box-shadow:0 9px 0 var(--d),0 18px 28px rgba(91,74,66,.2);font:inherit;color:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;transform:scale(.6);opacity:0;transition:transform .45s cubic-bezier(.3,1.5,.5,1),opacity .3s}
.t3-end.on .te-card{transform:none;opacity:1}
.te-card:active{transform:translateY(6px)!important;box-shadow:0 3px 0 var(--d)}
.te-pic{width:100%;aspect-ratio:7/5;border-radius:22px;overflow:hidden;background:var(--b);display:grid;place-items:center}
.te-pic img{width:100%;height:100%;object-fit:cover;display:block}
.te-name{font-size:min(3.1vw,33px);line-height:1.15;white-space:nowrap}
.te-sub{font-size:min(2vw,21px);line-height:1.1;color:#9A7F6B;white-space:nowrap;min-height:1.1em}
.te-badge{position:absolute;right:-12px;top:-14px;width:76px;height:76px;border-radius:50%;background:var(--c);display:grid;place-items:center;border:6px solid #FFFDF8;box-shadow:0 5px 12px rgba(91,74,66,.22)}
.te-badge svg{width:60%;height:60%;display:block}
.te-card.te-hop{animation:teHop .62s ease-in-out 2}
.te-card.te-go{animation:teHop 1s ease-in-out infinite;z-index:1}.te-card.te-go .te-pic{box-shadow:0 0 0 6px var(--c)}
.te-card.te-hop .te-pic{box-shadow:0 0 0 6px var(--c)}
@keyframes teHop{0%,100%{transform:none}40%{transform:translateY(-16px) scale(1.05)}}
@media (max-height:480px){.te-steps{padding:5px 12px;gap:8px}.te-steps i{width:28px;height:28px;font-size:16px}.te-card{width:min(24vw,200px);border-radius:24px;padding:8px 8px 10px;gap:4px}.te-badge{width:54px;height:54px;border-width:4px}.te-pic{border-radius:17px}}
`;document.head.appendChild(css);
const I={next:'<svg viewBox="0 0 40 40"><path d="M6 20h22M18 8l13 12-13 12" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  again:'<svg viewBox="0 0 40 40"><path d="M32 20a12 12 0 1 1-4-9" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M29.5 2.5v10h-10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  other:'<svg viewBox="0 0 40 40"><g fill="#fff"><rect x="5" y="5" width="13" height="13" rx="4"/><rect x="22" y="5" width="13" height="13" rx="4"/><rect x="5" y="22" width="13" height="13" rx="4"/><rect x="22" y="22" width="13" height="13" rx="4"/></g></svg>'};
const ro=w=>{const c=w.charCodeAt(w.length-1)-0xAC00,j=c>=0?c%28:0;return w+(j&&j!==8?'으로':'로')};
/* 그 단계에 처음 올라갔을 때만 우리 방 선물(ml-levelup). 세 번 끝내서 저절로 오른 때는 progress.js 가 이미 줌 */
const first=(id,n)=>{const b=M.store.get('mallang_best',null)||{};if((b[id]||1)>=n)return;b[id]=n;try{M.store.set('mallang_best',b)}catch(e){}document.dispatchEvent(new CustomEvent('ml-levelup',{detail:{game:id,level:n}}))};
const pics={};
const pic=(g,id,bg)=>pics[id+bg]||(pics[id+bg]=T.snap(()=>{const o=K.norm(K.icon(g,id),2.15);o.rotation.y=-.2;return o},420,300,bg));
/* 말이 끝날 때까지(많아야 max초) 기다리되, 고르면 바로 끝 */
const speak=async(g,ko,en,max,over)=>{const L=(M.S&&M.S.lang)||'both';g.say(L==='en'?'':ko,L==='en'?en:'');await g.wait(.7);for(let t=.7;t<max&&!over()&&g.talking();t+=.15)await g.wait(.15)};
async function ask(g,def,lv){
  const id=def.id,max=def.max||5,st=!!def.story,last=lv>=max,flow=!!def.flow,nx=last?(flow?lv:1):lv+1,to=(def.to&&T.games[def.to]&&def.to)||K.other(id),nm=M.NAMES[to]||'다른 놀이';K.other(id);
  const C=[{k:'next',name:last?(flow?'새 그림':'처음부터'):st?'다음 이야기':'다음 단계',sub:nx+(st?'편':'단계'),c:'#F59A4E',d:'#E9C9A2',b:'#FFEFD9',p:id,q:last?(flow?['새 그림을 찾아볼까?','Shall we try a new picture?']:['처음부터 다시 할까?','Start from the beginning?']):st?['다음 이야기를 볼까?','The next story?']:['다음 단계로 갈까?','The next level?']},
    {k:'again',name:'한 번 더',sub:lv+(st?'편':'단계'),c:'#5FAEE6',d:'#BFD9EC',b:'#E4F3FC',p:id,q:['한 번 더 할까?','One more time?']},
    {k:'other',name:'다른 놀이',sub:nm,c:'#79BF78',d:'#C5DFBE',b:'#E9F6E2',p:to,q:['다른 놀이를 할까?','A different game?']}];
  if(def.pick)Object.assign(C[0],{name:def.pick.name,sub:def.pick.sub,q:def.pick.q}),C[1].sub='똑같이';
  const el=document.createElement('div');el.className='t3-end';
  el.innerHTML=`<div class="te-steps"${def.pick?' style="display:none"':''}>${Array.from({length:max},(_,i)=>`<i class="${i+1===lv?'now':i+1<lv?'ok':''}">${i+1}</i>`).join('')}</div><div class="te-row">${C.map(c=>{const im=pic(g,c.p,c.b);return`<button type="button" class="te-card" data-k="${c.k}" aria-label="${c.name}" style="--c:${c.c};--d:${c.d};--b:${c.b}"><span class="te-pic">${im?`<img alt="" src="${im}">`:''}</span><span class="te-name">${c.name}</span><span class="te-sub">${c.sub}</span><span class="te-badge">${I[c.k]}</span></button>`}).join('')}</div>`;
  g.sec.appendChild(el);void el.offsetWidth;el.classList.add('on');T.snd.up();
  /* 놀이를 끝낼 때마다 동전 3~5개: 옷장·네일숍에서 새 것을 여는 데 씀 */
  {const n=3+(lv>2)+(lv>4);K.hud(g);const chip=g.sec.querySelector('.t3-coin');chip.classList.add('te-top');for(let i=0;i<n;i++){const c=document.createElement('span');c.className='te-coin';c.innerHTML=K.COINSVG;c.style.setProperty('--x',(i-(n-1)/2)*92+'px');g.sec.appendChild(c);setTimeout(()=>{if(!g.alive||!c.isConnected)return;const a=c.getBoundingClientRect(),b=chip.getBoundingClientRect(),k=g.sec.getBoundingClientRect().width/(g.sec.offsetWidth||1)||1;void k;c.classList.add('go');c.style.left=(chip.offsetLeft+4)+'px';c.style.top=(chip.offsetTop+4)+'px';void a;void b;T.snd.fx('coin',{v:.5})},750+i*170);setTimeout(()=>{c.remove();K.purse.add(1)},1250+i*170)}}
  let pick=null,go;const chosen=new Promise(r=>go=r),over=()=>!!pick||!g.alive;const t0=performance.now();
  el.addEventListener('click',e=>{const b=e.target.closest('.te-card');if(!b||pick||performance.now()-t0<350)return;pick=b.dataset.k;b.classList.add('te-hop');go(pick)});
  const cards=[...el.querySelectorAll('.te-card')];
  const read=async first=>{if(first)await speak(g,'참 잘했어요! 동전을 받았어!','Well done! Coins for you!',2.2,over);for(let i=0;i<3&&!over();i++){cards.forEach((b,j)=>b.classList.toggle('te-hop',i===j));T.snd.pop&&T.snd.pop();await speak(g,C[i].q[0],C[i].q[1],2.6,over)}if(!over())cards.forEach(b=>b.classList.remove('te-hop'))};
  /* flow: 깨면 다음 단계가 이어서 나오는 놀이(찾기). 다음 카드가 통통 튀는 동안 다른 카드를 고르지 않으면 저절로 넘어감 */
  if(flow)(async()=>{cards[0].classList.add('te-go');await speak(g,'참 잘했어요! 동전을 받았어!','Well done! Coins for you!',2.2,over);if(over())return;cards[0].classList.add('te-hop');await speak(g,C[0].q[0],C[0].q[1],2.6,over);await g.wait(2.6);if(!over()){pick='next';go('next')}})();
  else (async()=>{await read(true);await g.wait(4.5);if(!over())await read(false);await g.wait(9);if(!over()){pick='home';go('home')}})();
  await chosen;if(!g.alive)return null;
  const P=M.Progress,at=P.get(id).level;let r=null;
  if(def.pick&&(pick==='next'||pick==='again')){const a=pick==='again',q=a?['한 번 더 하자!','One more time!']:def.pick.go;if(a)def.pick.again();await speak(g,q[0],q[1],1.6,()=>!g.alive)}
  else if(pick==='next'){if(at!==nx){P.set(id,nx);if(!last&&!st)first(id,nx)}await speak(g,last?(flow?'새 그림이 나온다!':'처음부터 다시!'):st?nx+'번째 이야기!':nx+'단계 시작!',last?(flow?'Here comes a new picture!':'From the beginning!'):st?'Story '+nx+'!':'Level '+nx+'!',1.8,()=>!g.alive)}
  else if(pick==='again'){if(at!==lv)P.set(id,lv);await speak(g,'한 번 더 하자!','One more time!',1.6,()=>!g.alive)}
  else if(pick==='other'){r=to;await speak(g,ro(nm)+' 가자!',((T.games[to]||{}).en||'')+'!',2.2,()=>!g.alive)}
  else r='home';
  el.classList.remove('on');setTimeout(()=>el.remove(),400);return r}
M.END={ask,ro};
})();
