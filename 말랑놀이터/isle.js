/* 말랑 놀이터 — 동그란 섬 고르기(ML.ISLE). 가로 화면의 첫 화면: 종이 공예 섬 여섯 개가 한눈에 보이고, 누르면 그 섬의 거리(world3d.js)로 들어갑니다.
   여섯 개가 모두 한 화면에 있어서 밀거나 찾을 필요가 없습니다. 그림은 door.js 의 종이 공구(ML_DOOR.kit)로 그립니다. */
(()=>{
'use strict';
const M=window.ML,K=window.ML_DOOR&&window.ML_DOOR.kit;if(!M||!K)return;
const {paper,R,cloud,star,arch,win,roof,flag,rainbow,toto,DEFS}=K;
const dot=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
const circ=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
const heart=(x,y,s)=>`M${x} ${y+s*.9}C${x-s*1.5} ${y-s*.2} ${x-s*.8} ${y-s*1.1} ${x} ${y-s*.35}C${x+s*.8} ${y-s*1.1} ${x+s*1.5} ${y-s*.2} ${x} ${y+s*.9}z`;
const hill=(y,a,b)=>`M0 ${y}Q85 ${y-a} 170 ${y}T340 ${y-b}V340H0z`;
const flower=(x,y,c,r=8)=>[0,1,2,3,4].map(i=>dot((x+Math.cos(i*1.257-1.57)*r*1.15).toFixed(1),(y+Math.sin(i*1.257-1.57)*r*1.15).toFixed(1),r,c)).join('')+dot(x,y,r*.75,'#FFF6D2');
const leaf=(x,y,s,c,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${paper('M0 0C-26 -20 -26 -62 0 -92C26 -62 26 -20 0 0z',c,{t:3})}<path d="M0 -6V-74" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="3"/></g>`;
const note=(x,y,c,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${paper('M-13 8a12 9 0 1 0 14 9V-26l24 -7v26a12 9 0 1 0 7 9V-48l-38 11V4q-3 0 -7 4z',c,{t:3})}</g>`;
/* 안쪽(동그라미 안에서 잘림)과 바깥쪽(테두리 위로 튀어나옴) */
const ART={
 cook:{sky:['#FFE2B0','#FFF3DA'],in:()=>`${[0,1,2,3,4,5].map(i=>`<path d="M0 ${40+i*34}H340M${28+i*56} 0V230" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="4"/>`).join('')}
${paper(R(46,92,96,12,5),'#D9A878',{t:4})}${paper(R(58,58,24,34,7),'#A9DBA0',{t:3})}${paper(R(90,52,26,40,7),'#F9B9C8',{t:3})}${paper('M0 236H340V340H0z','#F2A46F',{t:0})}<path d="M0 262H340" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="7" stroke-dasharray="26 18"/>`,
 out:()=>`<g transform="translate(118 206) rotate(-12)">${paper('M-78 -44Q0 -84 78 -44L6 86Q0 94 -6 86z','#FBD36B',{t:7,k:'#A8641F44'})}${paper('M-84 -40Q0 -88 84 -40Q88 -62 72 -68Q0 -106 -72 -68Q-88 -62 -84 -40z','#E9A25E',{t:4})}${paper(circ(-26,-28,17),'#EE7468',{t:3})}${paper(circ(28,-24,17),'#EE7468',{t:3})}${paper(circ(0,22,15),'#EE7468',{t:3})}<path d="M-6 -40q12 -8 16 4M-22 8q10 -8 14 4M22 12q10 -6 12 6" stroke="#6DBB66" stroke-width="8" stroke-linecap="round" fill="none"/></g>
<g transform="translate(240 210) rotate(8)">${paper('M-34 -18L0 88L34 -18z','#E6AE6C',{t:5})}<path d="M-22 6L16 32M-12 38L10 54M24 4L-14 36" stroke="#C98A4B" stroke-width="4"/>${paper(circ(0,-34,40),'#F9B9C8',{t:4})}${paper(circ(0,-82,32),'#FFF6E0',{t:4})}${paper(circ(0,-116,12),'#E5605A',{t:3})}${[[-18,-44,30,'#93C9F0'],[14,-24,-20,'#FBE08A'],[6,-54,60,'#A9DBA0'],[-10,-86,10,'#C9B5F0'],[14,-78,50,'#F28B9B']].map(([x,y,a,c])=>`<path d="M-6 0h12" transform="translate(${x} ${y}) rotate(${a})" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`).join('')}</g>
<g transform="translate(172 286)">${paper(circ(-34,-4,24),'#EE7468',{t:4})}<path d="M-34 -30l-12 6l12 2l12 -4z" fill="#6DBB66"/>${paper('M10 14C-6 -6 8 -30 30 -26C54 -30 66 -6 50 14C40 28 20 28 10 14z','#F59A52',{t:4})}<path d="M30 -26q2 -14 14 -16" stroke="#6DBB66" stroke-width="7" stroke-linecap="round" fill="none"/></g>`},
 salon:{sky:['#F7C9DD','#FFEAF1'],in:()=>`${[[60,70],[120,40],[230,46],[290,90],[40,150],[300,170]].map(([x,y],i)=>`<path d="${star(x,y,9+i%2*4)}" fill="#FFFFFF" opacity=".8"/>`).join('')}${paper(hill(262,26,-6),'#D9B8EE',{t:0})}${paper(hill(292,-14,14),'#C9A5E6',{t:0})}`,
 out:()=>`<g transform="translate(-22 -72) scale(.46)">${paper(R(300,560,200,196,6),'#FFF6EA')}${paper(R(246,612,74,146,6),'#FFEFF4')}${paper(R(488,612,74,146,6),'#F2ECFF')}${flag(400,460,'#F28B9B')}${roof(400,566,220,110,'#A78BE8')}${roof(283,618,104,104,'#F48FB1')}${roof(525,618,104,104,'#F48FB1')}${win(265,652,36,52)}${win(507,652,36,52)}${paper(arch(352,630,96,128),'#C98BD8',{t:4})}</g>
<g transform="translate(232 178)">${paper('M-20 -52Q0 -38 20 -52L26 -40Q20 -14 24 -6L74 92Q50 108 26 96Q0 112 -26 96Q-50 108 -74 92L-24 -6Q-20 -14 -26 -40z','#8FC7F2',{t:6})}<path d="M-44 60q44 24 88 0" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" fill="none" stroke-dasharray="2 15"/>${paper('M-24 -10h48v12h-48z','#FBE08A',{t:2})}${[[-26,30],[20,24],[0,52],[-40,82],[42,78]].map(([x,y])=>`<path d="${star(x,y,8)}" fill="#FFF6D2"/>`).join('')}</g>
<g transform="translate(150 292)">${paper('M-46 6L-54 -40L-26 -18L0 -52L26 -18L54 -40L46 6Q0 20 -46 6z','#F9CF63',{t:5})}${dot(0,-6,8,'#F28B9B')}${dot(-26,-4,6,'#93C9F0')}${dot(26,-4,6,'#A9DBA0')}</g>${paper(heart(292,282,24),'#F2789A',{t:5})}<path d="M280 274q4 -8 12 -6" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" fill="none"/>`},
 story:{sky:['#7568C9','#BCA2EA'],in:()=>`${paper('M112 54A40 40 0 1 0 138 106A34 34 0 0 1 112 54z','#FFF1C2',{t:2})}${[[176,48,10],[246,60,13],[288,124,9],[42,160,9],[150,100,7]].map(([x,y,r])=>`<path d="${star(x,y,r)}" fill="#FFF1C2"/>`).join('')}<g transform="translate(10 0)">${rainbow(196,236,118,13)}</g>
${paper('M0 226Q28 204 56 226T112 226T168 226T224 226T280 226T340 226V340H0z','#6EB9E8',{t:0})}`,
 out:()=>`<g transform="translate(192 232) rotate(6)">${paper('M-34 40C-40 -20 -22 -60 -6 -92C-40 -96 -62 -124 -56 -146C-34 -148 -12 -136 0 -116C10 -138 34 -150 56 -144C60 -120 36 -96 6 -92C-2 -56 30 -20 30 40z','#4FC1B0',{t:6,k:'#14655A44'})}<path d="M-26 10q13 14 26 0q13 14 26 0M-24 -18q11 12 22 0q10 10 20 0M-18 -44q9 10 18 0" stroke="#D5F5EC" stroke-width="5" stroke-linecap="round" fill="none"/></g>
${paper('M26 250Q52 228 78 250T130 250T182 250T234 250T286 250L314 250Q300 312 170 322Q46 312 26 250z','#8ED0F2',{t:0,s:'sh'})}<path d="M70 278q16 -10 32 0t32 0M190 286q16 -10 32 0t32 0" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round" fill="none"/>
<g transform="translate(92 262)">${paper('M0 26C-40 20 -46 -10 -34 -26Q-26 -40 -14 -32Q0 -48 14 -32Q26 -40 34 -26C46 -10 40 20 0 26z','#F9B9C8',{t:5})}<path d="M0 22V-30M-8 20L-22 -24M8 20L22 -24" stroke="#EE8AA0" stroke-width="4" stroke-linecap="round"/></g>${paper(star(266,256,30,.55),'#FBD36B',{t:5})}${dot(257,254,3.5,'#5A4A6A')}${dot(275,254,3.5,'#5A4A6A')}<path d="M260 263q6 6 12 0" stroke="#5A4A6A" stroke-width="3" stroke-linecap="round" fill="none"/>`},
 park:{sky:['#9BD6F5','#E4F6FB'],in:()=>`${paper(cloud(80,90,.5),'#FFFFFF',{t:3})}${paper(cloud(284,70,.42),'#FFFFFF',{t:3})}${paper(hill(256,30,-10),'#A9DBA0',{t:0})}${paper(hill(290,-16,10),'#8CCB8A',{t:0})}`,
 out:()=>`<g transform="translate(132 154)"><path d="M0 0L-46 122M0 0L46 122" stroke="#FFF9EE" stroke-width="13" stroke-linecap="round"/><g filter="url(#sh)">${dot(0,0,88,'none','stroke="#F2789A" stroke-width="12"')}${dot(0,0,64,'none','stroke="#FBD36B" stroke-width="6"')}${[0,1,2,3].map(i=>`<path d="M-86 0H86" transform="rotate(${i*45})" stroke="#FFF9EE" stroke-width="6"/>`).join('')}</g>${dot(0,0,18,'#FBD36B')}${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4+.2,x=Math.cos(a)*88,y=Math.sin(a)*88,c=['#F28B9B','#F9B27C','#FBE08A','#A9DBA0','#93C9F0','#B7A2EC','#F9B9C8','#8ED8CC'][i];return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${paper('M-17 0h34v8q0 16 -17 16q-17 0 -17 -16z',c,{t:2})}<path d="M-14 0Q0 -22 14 0" fill="none" stroke="${c}" stroke-width="5"/></g>`}).join('')}</g>
<g transform="translate(234 246)">${paper(R(-54,-22,108,68,6),'#FFF9EE',{t:5})}${[0,1,2].map(i=>`<path d="M${-40+i*36} -20v64" stroke="#93C9F0" stroke-width="15"/>`).join('')}${paper('M-66 -18Q-30 -34 0 -74Q30 -34 66 -18q-11 18 -22 0q-11 18 -22 0q-11 18 -22 0q-11 18 -22 0q-11 18 -22 0q-11 18 -22 0z','#F28B9B',{t:4})}<g transform="translate(0 -72) scale(.6)">${flag(0,0,'#FBE08A')}</g>${paper(arch(-18,2,36,44),'#8E7FD6',{t:0})}</g>
<g transform="translate(286 108)"><path d="M0 34q-6 30 4 54" stroke="#FFF9EE" stroke-width="4" fill="none"/>${paper('M0 36C-34 14 -34 -36 0 -38C34 -36 34 14 0 36z','#B7A2EC',{t:4})}<path d="M-14 -12q2 -12 12 -14" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" fill="none"/></g>`},
 school:{sky:['#B9E6D2','#F1FAE6'],in:()=>`${paper(circ(268,78,28),'#FFE28A',{t:0})}${paper(cloud(104,84,.5),'#FFFFFF',{t:3})}${paper(hill(236,34,-8),'#9FD694',{t:0})}${paper(hill(280,-14,14),'#7CC287',{t:0})}`,
 out:()=>{const T=(ch,x,y,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="56" font-weight="700" font-family="Jua,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif" fill="${c}">${ch}</text>`;return`<g transform="translate(92 176)">${paper('M-12 60C-10 20 -14 10 -10 -20h20C14 10 10 20 14 60z','#B98A6A',{t:4})}${paper(cloud(0,-46,.86),'#6DBB7C',{t:6})}${paper(circ(-34,-40,12),'#EE7468',{t:2})}${paper(circ(16,-64,12),'#EE7468',{t:2})}${paper(circ(40,-28,12),'#EE7468',{t:2})}</g>
<g transform="translate(150 262) rotate(-5)">${paper(R(-38,-38,76,76,12),'#FFF9EE',{t:8})}${T('가',0,20,'#F2789A')}</g><g transform="translate(238 258) rotate(6)">${paper(R(-38,-38,76,76,12),'#FFF9EE',{t:8})}${T('A',0,20,'#4A9BE0')}</g><g transform="translate(196 180) rotate(3)">${paper(R(-36,-36,72,72,12),'#FBE08A',{t:8})}${T('1',0,20,'#7D62C8')}</g>
<g transform="translate(282 176) rotate(22)">${paper(R(-12,-70,24,96,4),'#F59A52',{t:3})}${paper('M-12 26h24l-12 26z','#FFE7C4',{t:2})}<path d="M-4 42h8l-4 9z" fill="#5A4A6A"/>${paper(R(-12,-84,24,16,5),'#F9B9C8',{t:0})}</g>`}},
 myroom:{sky:['#CFE3FB','#FFF1E2'],in:()=>`${[0,1,2,3,4].map(i=>`<path d="M${30+i*70} 0V230" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="16"/>`).join('')}${paper(R(212,66,84,78,10),'#FFF9EE',{t:4})}<path d="${R(222,76,64,58,5)}" fill="#8FC7F2"/>${dot(268,94,9,'#FFE28A')}<path d="M222 122q32 -22 64 0v7q0 5 -5 5h-54q-5 0 -5 -5z" fill="#A9DBA0"/>${paper('M0 236H340V340H0z','#E9BE94',{t:0})}`,
 out:()=>`<g transform="translate(116 262) scale(.86)">${toto.replace('class="hop"','')}</g>
<g transform="translate(222 254)">${paper('M-70 -14h140q4 58 -38 62h-64q-42 -4 -38 -62z','#8ED8CC',{t:7,k:'#1F7D7044'})}${paper(R(-78,-26,156,18,9),'#FFF9EE',{t:4})}${[[-48,-34,18],[-20,-44,22],[14,-36,20],[42,-42,18],[60,-32,12]].map(([x,y,r])=>paper(circ(x,y,r),'#FFFFFF',{t:2})).join('')}<g transform="translate(10 -66)">${paper('M-26 8C-30 -12 -10 -18 0 -12C-2 -34 26 -36 26 -16l14 4l-14 8C26 14 -20 22 -26 8z','#FBD36B',{t:3})}${dot(14,-18,3.5,'#5A4A6A')}</g></g>${note(72,70,'#F2789A',.95)}${note(148,48,'#7D62C8',.8)}`}};
const LIST=[['cook','요리 섬','Yummy island'],['salon','공주 섬','Princess island'],['story','이야기 섬','Story island'],['park','놀이공원 섬','Funfair island'],['school','배움 섬','Learning island'],['myroom','토토네 섬',"Toto's island"]];
function pic(id){const a=ART[id];return`<svg viewBox="0 0 340 340" aria-hidden="true"><defs><linearGradient id="is-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.sky[0]}"/><stop offset="1" stop-color="${a.sky[1]}"/></linearGradient><clipPath id="ic-${id}"><circle cx="170" cy="170" r="146"/></clipPath></defs>
${paper(circ(170,170,158),'#FFF9EE',{t:9,k:'#8A6A4A44'})}<g clip-path="url(#ic-${id})"><rect width="340" height="340" fill="url(#is-${id})"/>${a.in()}</g><circle cx="170" cy="170" r="146" fill="none" stroke="#7A5A48" stroke-opacity=".16" stroke-width="5"/>${a.out()}</svg>`}

const css=`
.isles{position:absolute;inset:0;z-index:6;overflow:hidden;background:linear-gradient(#8FD0F3,#CDEBF6 46%,#FFF3DC 82%,#FFE9D2);display:grid;grid-template-columns:repeat(3,auto);grid-template-rows:1fr 1fr;justify-content:space-evenly;align-items:center;
  padding:calc(env(safe-area-inset-top,0px) + 1.5vh) calc(env(safe-area-inset-right,0px) + 5vw) calc(env(safe-area-inset-bottom,0px) + 1vh) calc(env(safe-area-inset-left,0px) + 5vw);transition:opacity .5s ease}
.isles[hidden]{display:none!important}
.isles.bye{opacity:0;pointer-events:none}
.isles .sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.isles .sky .dr{animation:isDrift 14s ease-in-out infinite}
.isle{position:relative;border:0;background:none;padding:0;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2vh;touch-action:manipulation;animation:isIn .7s cubic-bezier(.3,1.5,.5,1) backwards;animation-delay:calc(var(--i)*70ms);-webkit-tap-highlight-color:transparent}
.isle>span{display:block;will-change:transform;animation:isBob 6s ease-in-out infinite;animation-delay:calc(var(--i)*-1.1s)}
.isle svg{display:block;width:min(38vh,26vw);height:min(38vh,26vw);overflow:visible;transition:transform .25s cubic-bezier(.3,1.6,.5,1)}
.isle b{position:relative;font-weight:400;font-family:var(--display);font-size:clamp(17px,3.6vh,32px);line-height:1.15;color:#5B4A42;background:#FFF9EE;border-radius:999px;padding:.35em 1.1em .3em;margin-top:-1.6vh;box-shadow:0 4px 0 rgba(91,74,66,.16),0 8px 14px rgba(91,74,66,.14)}
.isle:active svg{transform:scale(.94)}
.isle.go{z-index:5}.isle.go svg{transform:scale(1.22);transition:transform .5s cubic-bezier(.3,1.5,.5,1)}.isle.go>span{animation:none}
.isles.pick .isle:not(.go){opacity:.35;transition:opacity .4s}
.isle.hey svg{animation:isHey 1s ease}
@keyframes isIn{from{opacity:0;transform:translateY(30px) scale(.7)}}
@keyframes isBob{0%,100%{transform:translateY(-5px)}50%{transform:translateY(5px)}}
@keyframes isDrift{0%,100%{transform:translateX(-26px)}50%{transform:translateX(26px)}}
@keyframes isHey{0%,100%{transform:none}25%{transform:scale(1.08) rotate(-4deg)}60%{transform:scale(1.08) rotate(4deg)}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
let el=null,H=null,k=0,busy=false,cb=null;const cur=()=>k%LIST.length,talk=()=>{try{return M.S.sound&&window.ML_VOICE&&ML_VOICE.speaking()}catch(e){return false}};
function make(host){
  el=document.createElement('div');el.className='isles';el.hidden=true;
  el.innerHTML=`<svg class="sky" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}<g class="dr">${paper(cloud(90,120,.9),'#FFFFFF',{t:4})}${paper(cloud(1110,330,1),'#FFFFFF',{t:4})}${paper(cloud(600,60,.8),'#FFFFFF',{t:4})}</g><g class="dr" style="animation-delay:-7s">${paper(cloud(60,620,1.5),'#FFFFFF',{t:5})}${paper(cloud(410,430,.7),'#F4FBFF',{t:4})}${paper(cloud(800,440,.7),'#F4FBFF',{t:4})}${paper(cloud(560,800,1.9),'#FFFFFF',{t:5})}${paper(cloud(1130,770,1.8),'#FFFFFF',{t:5})}</g></svg>`+
    LIST.map(([id,ko],i)=>`<button type="button" class="isle" data-isle="${id}" style="--i:${i}" aria-label="${ko}"><span>${pic(id)}</span><b>${ko}</b></button>`).join('');
  host.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('.isle');if(b)pick(b)});
  /* 기다리는 동안: 손가락이 섬을 하나씩 콕콕, 그 섬 이름도 같이 말함 */
  H=M.Guide.make(el,{say:(a,b)=>M.say(a,b),late:true,hold:()=>el.hidden||busy||covered()||(M.current&&M.current()!=='home')||talk(),cue:()=>{const b=el.querySelectorAll('.isle')[cur()];b.classList.remove('hey');void b.offsetWidth;b.classList.add('hey')}});
  el.addEventListener('pointerdown',()=>H.touch());for(const e of['pointerup','pointercancel'])el.addEventListener(e,()=>H.release());
}
async function pick(b){
  if(busy)return;busy=true;H.stop();const[id,ko,en]=LIST.find(l=>l[0]===b.dataset.isle),sn=M.T3&&M.T3.snd;b.classList.add('go');el.classList.add('pick');
  try{sn.up();sn.fx('magic',{v:.35,at:.15});M.say(ko+'으로 가자!','Off to the '+en+'!')}catch(e){}
  await new Promise(r=>setTimeout(r,850/(M.__t3Speed||1)));if(!el||el.hidden){busy=false;return}
  el.classList.add('bye');const f=cb;f&&f(id);const me=el;setTimeout(()=>{if(me.classList.contains('bye'))me.hidden=true},520);busy=false;
}
/* 표지가 아직 덮고 있으면 인사와 손짓을 미룸 */
const covered=()=>!!document.getElementById('door');
/* 한참 가만히 있으면 섬이 하나씩 손짓 */
function show(host,on,hello){
  if(!el)make(host);cb=on;busy=false;el.hidden=false;el.classList.remove('bye','pick');el.querySelectorAll('.go').forEach(b=>b.classList.remove('go'));
  k=0;H.start({type:'tap',after:3000,at:()=>{const b=el.querySelectorAll('.isle')[cur()];return[b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight*.55]},words:i=>{if(i)k++;const l=LIST[cur()];return i%3===2?['어느 섬에 갈까?','Which island?']:[l[1]+'으로 가자!','Off to the '+l[2]+'!']}});
  if(hello){const hi=()=>{if(el.hidden||busy||(M.current&&M.current()!=='home'))return;if(covered())return setTimeout(hi,200);el.querySelectorAll('.isle').forEach(b=>{b.style.animation='none';void b.offsetWidth;b.style.animation=''});const q=M.SEASON,v=q&&q.seol()&&(((M.CFG||window.MLCFG||{}).themes||{}).seollal||{}).voice;v?M.say(v.ko+' 어느 섬에 갈까?',v.en+' Which island?'):q&&q.winter()?M.say('눈이 와요! 어느 섬에 갈까?','It is snowing! Which island?'):M.say('안녕! 어느 섬에 갈까?','Hi! Which island?')};hi()}
}
function hide(){if(H)H.stop();if(el)el.hidden=true}
M.ISLE={LIST,pic,show,hide,get open(){return!!el&&!el.hidden&&!el.classList.contains('bye')}};
})();
