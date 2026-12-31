/* 말랑 놀이터 — 들어가는 문과 "언제나 가로" (ML_DOOR). index.html 의 <body> 바로 뒤에서 가장 먼저 읽습니다.
   1) 열면 종이 공예 표지(문)가 나오고(세로·가로 그림이 따로), 누르면 폭죽이 터지며 가로 화면으로 들어갑니다. 예전 세로 화면은 나오지 않습니다. ?v=3d 를 가로로 열면 문이 없습니다(시험용).
   2) 기기가 화면 돌리기를 허락하면(안드로이드) 진짜로 돌리고, 아니면(아이폰·아이패드·회전 잠금) 화면을 눕혀서 그립니다(turn).
      눕힌 동안에는 좌표(clientX/Y, getBoundingClientRect, innerWidth/Height)와 CSS(가로·세로 조건, vw/vh, 안전 영역)를 모두 가로 기준으로 바꿔 주므로
      놀이 코드는 아무것도 모릅니다.
   ?v=2d 는 예전 세로 화면(시험용)이라 문이 나오지 않습니다. WebGL 이 없는 기기도 예전 화면 그대로. */
(()=>{
'use strict';
const D=window.ML_DOOR={turned:false,open:false,entered:false};
const W=window,doc=document,root=doc.documentElement;
const forced=(()=>{try{return new URLSearchParams(location.search).get('v')}catch(e){return null}})();
const gl=(()=>{try{const c=doc.createElement('canvas'),x=c.getContext('webgl2');const ok=!!x;const l=x&&x.getExtension('WEBGL_lose_context');l&&l.loseContext();return ok}catch(e){return false}})();
D.on=forced!=='2d'&&gl;if(!D.on)return;

/* ============================== 눕히기 ============================== */
const wD=Object.getOwnPropertyDescriptor(W,'innerWidth'),hD=Object.getOwnPropertyDescriptor(W,'innerHeight');
const rw=()=>wD.get?wD.get.call(W):root.clientWidth,rh=()=>hD.get?hD.get.call(W):root.clientHeight;
D.real=()=>[rw(),rh()];
const up=()=>rh()>rw();                                   // 기기를 세로로 들고 있나
if(wD.get&&wD.configurable){
  Object.defineProperty(W,'innerWidth',{configurable:true,get:()=>D.turned?rh():rw(),set(){}});
  Object.defineProperty(W,'innerHeight',{configurable:true,get:()=>D.turned?rw():rh(),set(){}});
}
/* 손끝 좌표: 화면(X,Y) → 눕힌 놀이판 (Y, 폭-X) */
const ME=MouseEvent.prototype,cx=Object.getOwnPropertyDescriptor(ME,'clientX').get,cy=Object.getOwnPropertyDescriptor(ME,'clientY').get;
const gx=function(){return D.turned?cy.call(this):cx.call(this)},gy=function(){return D.turned?rw()-cx.call(this):cy.call(this)};
for(const k of['clientX','pageX','x'])Object.defineProperty(ME,k,{configurable:true,enumerable:true,get:gx});
for(const k of['clientY','pageY','y'])Object.defineProperty(ME,k,{configurable:true,enumerable:true,get:gy});
const rect0=Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect=function(){const r=rect0.call(this);return D.turned?new DOMRect(r.top,rw()-r.right,r.height,r.width):r};
const ctm0=W.SVGGraphicsElement&&SVGGraphicsElement.prototype.getScreenCTM;
if(ctm0)SVGGraphicsElement.prototype.getScreenCTM=function(){const m=ctm0.call(this);if(!D.turned||!m)return m;
  const q=(this.ownerSVGElement||this).createSVGMatrix();q.a=0;q.b=-1;q.c=1;q.d=0;q.e=0;q.f=rw();return q.multiply(m)};
/* 화면 조건: 눕힌 동안은 폭과 높이, 가로와 세로를 맞바꿔 읽음 */
const swapQ=q=>q.replace(/orientation\s*:\s*(landscape|portrait)/g,(m,a)=>'orientation:'+(a==='landscape'?'portrait':'landscape')).replace(/\b((?:min-|max-)?(?:device-)?)(width|height)\b/g,(m,a,b)=>a+(b==='width'?'height':'width'));
const ENV={left:'top',top:'right',right:'bottom',bottom:'left'};
const swapV=t=>t.replace(/(\d)([dsl]?)v([wh])\b/g,(m,n,a,b)=>n+a+'v'+(b==='w'?'h':'w')).replace(/safe-area-inset-(left|top|right|bottom)/g,(m,a)=>'safe-area-inset-'+ENV[a]);
const mm0=W.matchMedia&&W.matchMedia.bind(W);
if(mm0)W.matchMedia=q=>{const a=mm0(q),s=swapQ(q);if(s===q)return a;const b=mm0(s);
  return{media:q,get matches(){return(D.turned?b:a).matches},onchange:null,addEventListener(t,f){a.addEventListener(t,f);W.addEventListener('ml-turn',f)},removeEventListener(t,f){a.removeEventListener(t,f);W.removeEventListener('ml-turn',f)},addListener(f){this.addEventListener('change',f)},removeListener(f){this.removeEventListener('change',f)}}};
let undo=[];
function flipCSS(){
  undo.forEach(f=>f());undo=[];if(!D.turned)return;
  const walk=list=>{for(const r of list){
    if(r.media&&r.media.mediaText){const t=r.media.mediaText,s=swapQ(t);if(s!==t){r.media.mediaText=s;undo.push(()=>{r.media.mediaText=t})}}
    if(r.style){const t=r.style.cssText;if(/\dv[wh]\b|\d[dsl]v[wh]\b|safe-area-inset/.test(t)){const s=swapV(t);if(s!==t){r.style.cssText=s;undo.push(()=>{r.style.cssText=t})}}}
    if(r.cssRules&&r.cssRules.length)walk(r.cssRules)}};
  for(const sh of doc.styleSheets){if(sh.ownerNode&&sh.ownerNode.id==='doorCss')continue;let l=null;try{l=sh.cssRules}catch(e){}if(l)walk(l)}
}
D.refresh=flipCSS;
function lay(){const b=doc.body;if(!b)return;const s=b.style;
  if(D.turned){const w=rw(),h=rh();s.position='fixed';s.left=s.top='0';s.right=s.bottom='auto';s.width=h+'px';s.height=w+'px';s.transformOrigin='0 0';s.transform=`translateX(${w}px) rotate(90deg)`}
  else for(const k of['position','left','top','right','bottom','width','height','transformOrigin','transform'])s[k]=''}
function setTurn(v){if(D.turned===v){lay();return}D.turned=v;root.classList.toggle('ml-turn',v);lay();flipCSS();W.dispatchEvent(new Event('ml-turn'));W.dispatchEvent(new Event('resize'))}

/* ============================== 문 (종이 공예 표지) ============================== */
const css=`
#door{position:fixed;inset:0;z-index:200;border:0;padding:0;margin:0;background:#8E7FD6;overflow:hidden;display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation;transition:opacity .5s ease;-webkit-tap-highlight-color:transparent}
#door[hidden]{display:none!important}
#door.bye{opacity:0;pointer-events:none}
#door svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#door .mv{transform-box:fill-box;transform-origin:50% 100%}
#door .sway{transform-box:fill-box;transform-origin:50% 0;animation:dSway 5s ease-in-out infinite}
#door .drift{animation:dDrift 11s ease-in-out infinite}
#door .bob{animation:dBob 6s ease-in-out infinite}
#door .hop{transform-box:fill-box;transform-origin:50% 100%;animation:dHop 3.4s ease-in-out infinite}
#door .go{transform-box:fill-box;transform-origin:50% 50%;animation:dGo 2.4s ease-in-out infinite}
#door .tw{transform-box:fill-box;transform-origin:50% 50%;animation:dTw 3.6s ease-in-out infinite}
#door .spin{transform-box:fill-box;transform-origin:50% 50%;animation:dSpin 3.6s cubic-bezier(.5,0,.3,1) infinite}
#door.load .go{animation:none;opacity:.75}
#door .art{transform-origin:50% 50%;transition:transform .9s cubic-bezier(.5,0,.3,1)}
#door.turning .art{transform:rotate(90deg) scale(1.12)}
#door.turning .go,#door.turning .ti{opacity:0;transition:opacity .25s}
@keyframes dSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes dDrift{0%,100%{transform:translateX(-14px)}50%{transform:translateX(14px)}}
@keyframes dBob{0%,100%{transform:translateY(-6px)}50%{transform:translateY(7px)}}
@keyframes dHop{0%,70%,100%{transform:none}78%{transform:translateY(-22px) scale(.97,1.04)}88%{transform:scale(1.05,.95)}}
@keyframes dGo{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}
@keyframes dTw{0%,100%{opacity:.45;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
@keyframes dSpin{0%,18%{transform:rotate(0)}52%,82%{transform:rotate(-90deg)}100%{transform:rotate(-90deg);opacity:0}}
html.door-on #app{visibility:hidden}
#turnTip{position:fixed;inset:0;z-index:190;display:grid;place-items:center;background:rgba(74,60,120,.38);pointer-events:none;transition:opacity .5s}
#turnTip svg{width:200px;height:200px}
#turnTip.bye{opacity:0}
`;
const st=doc.createElement('style');st.id='doorCss';st.textContent=css;doc.head.appendChild(st);

/* 종이 한 장: 그림자 + 두께 + 앞면 + 가장자리 빛 */
const paper=(d,c,o={})=>{const[t,k]=[o.t===undefined?6:o.t,o.k||'#00000022'];return`<g${o.s===0?'':` filter="url(#${o.s||'sh'})"`}>${t?`<path d="${d}" fill="${c}" transform="translate(0 ${t})"/><path d="${d}" fill="${k}" transform="translate(0 ${t})"/>`:''}<path d="${d}" fill="${c}" stroke="#FFFFFF" stroke-opacity="${o.e||.45}" stroke-width="2.5"/></g>`};
const R=(x,y,w,h,r=0)=>`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${-(w-2*r)}q${-r} 0 ${-r} ${-r}v${-(h-2*r)}q0 ${-r} ${r} ${-r}z`;
const cloud=(x,y,s)=>{const p=(a,b)=>`${(x+a*s).toFixed(1)} ${(y+b*s).toFixed(1)}`;return`M${p(-90,30)}C${p(-125,30)} ${p(-122,-14)} ${p(-84,-14)}C${p(-82,-52)} ${p(-30,-62)} ${p(-14,-36)}C${p(4,-70)} ${p(62,-58)} ${p(58,-20)}C${p(104,-26)} ${p(116,30)} ${p(82,30)}z`};
const star=(x,y,r,k=.5)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*k:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'z'};
const arch=(x,y,w,h)=>`M${x} ${y+h}v${-(h-w/2)}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z`;
const win=(x,y,w,h)=>paper(arch(x-6,y-6,w+12,h+10),'#F6C7D6',{t:3})+`<path d="${arch(x,y,w,h)}" fill="#FFE49A"/><path d="M${x+w/2} ${y}v${h}M${x} ${y+h*.55}h${w}" stroke="#F6C7D6" stroke-width="5"/>`;
const roof=(x,y,w,h,c)=>{const n=Math.round(w/34);let d=`M${x} ${y-h}C${x+w*.12} ${y-h*.45} ${x+w*.34} ${y-h*.16} ${x+w/2} ${y}`;for(let i=0;i<n;i++)d+=`q${-w/n/2} 26 ${-w/n} 0`;return paper(d+`C${x-w*.34} ${y-h*.16} ${x-w*.12} ${y-h*.45} ${x} ${y-h}z`,c,{t:5})};
const flag=(x,y,c)=>`<path d="M${x} ${y}v-46" stroke="#F3D27A" stroke-width="6" stroke-linecap="round"/>`+paper(`M${x+2} ${y-46}l40 12l-40 14z`,c,{t:3});
function rainbow(cx0,cy0,r,w){return['#F28B9B','#F9B27C','#FBE08A','#A9DBA0','#93C9F0','#B7A2EC'].map((c,i)=>{const a=r-i*w,b=a-w-1;return paper(`M${cx0-a} ${cy0}A${a} ${a} 0 0 1 ${cx0+a} ${cy0}H${cx0+b}A${b} ${b} 0 0 0 ${cx0-b} ${cy0}z`,c,{t:0,s:i?0:'sh',e:.35})}).join('')}
function letter(ch,x,y,s,c,r){const t=`text-anchor="middle" font-size="${s}" font-family="Jua,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif" font-weight="700" stroke-linejoin="round"`;
  return`<g transform="translate(${x} ${y}) rotate(${r})"><text ${t} y="7" fill="#00000030" stroke="#6A4FA8" stroke-opacity=".35" stroke-width="50">${ch}</text><text ${t} fill="#FFF9EE" stroke="#FFF9EE" stroke-width="48">${ch}</text>${ch==='말'?'<circle cx="-32" cy="-88" r="22" fill="#FFF9EE"/>':''}<text ${t} y="4" fill="#00000026">${ch}</text><text ${t} fill="${c}" stroke="${c}" stroke-width="7">${ch}</text><text ${t} y="-3" fill="#FFFFFF" fill-opacity=".18">${ch}</text></g>`}
/* 토토: 하얀 토끼 */
const toto=`<g class="hop">${paper('M-34 -128C-62 -210 -38 -246 -20 -238C0 -230 2 -176 -6 -128z','#FFFDF8',{t:4})}<path d="M-28 -146C-42 -196 -30 -222 -21 -218C-11 -212 -10 -178 -14 -146z" fill="#F9B9C8"/>${paper('M8 -128C4 -190 28 -240 48 -230C66 -220 58 -168 36 -126z','#FFFDF8',{t:4})}<path d="M18 -146C16 -186 32 -214 42 -210C52 -204 46 -172 32 -146z" fill="#F9B9C8"/>
${paper('M-44 -10C-58 -62 -34 -84 0 -84C34 -84 58 -62 44 -10C40 8 -40 8 -44 -10z','#FFFDF8',{t:5})}<ellipse cx="0" cy="-28" rx="24" ry="22" fill="#FCD9E2"/>
${paper('M-62 -104C-62 -150 -34 -160 0 -160C34 -160 62 -150 62 -104C62 -66 34 -56 0 -56C-34 -56 -62 -66 -62 -104z','#FFFDF8',{t:4})}
<ellipse cx="-24" cy="-108" rx="8" ry="10" fill="#4A3B52"/><ellipse cx="24" cy="-108" rx="8" ry="10" fill="#4A3B52"/><circle cx="-21" cy="-112" r="3" fill="#fff"/><circle cx="27" cy="-112" r="3" fill="#fff"/><ellipse cx="-40" cy="-88" rx="11" ry="7" fill="#F9B9C8"/><ellipse cx="40" cy="-88" rx="11" ry="7" fill="#F9B9C8"/><path d="M-6 -94h12l-6 7z" fill="#EE8AA0"/><path d="M-12 -82q6 8 12 0q6 8 12 0" fill="none" stroke="#4A3B52" stroke-width="3.5" stroke-linecap="round"/>
${paper('M44 -62C66 -92 82 -92 84 -80C86 -66 66 -46 48 -40z','#FFFDF8',{t:3})}</g>`;
/* 돌아가는 태블릿 */
const pad=`${paper(R(-34,-50,68,100,12),'#5D4E8C',{t:5})}<path d="${R(-26,-41,52,82,5)}" fill="#BFE3F7"/><path d="M-26 22q26 -26 52 0v14q0 5 -5 5h-42q-5 0 -5 -5z" fill="#A9DBA0"/><circle cx="10" cy="-18" r="9" fill="#FBE08A"/>`;
const ring=`<path d="M58 -48A76 76 0 0 1 74 18" fill="none" stroke="#FFF9EE" stroke-width="11" stroke-linecap="round"/><path d="M60 8l14 18l16 -16" fill="none" stroke="#FFF9EE" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" /><path d="M-58 48A76 76 0 0 1 -74 -18" fill="none" stroke="#FFF9EE" stroke-width="9" stroke-linecap="round"/><path d="M-60 -8l-14 -18l-16 16" fill="none" stroke="#FFF9EE" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
const DEFS=`<defs><linearGradient id="dSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A62C4"/><stop offset=".45" stop-color="#B196E4"/><stop offset=".78" stop-color="#F6BFD6"/><stop offset="1" stop-color="#FFE3CF"/></linearGradient><radialGradient id="dGlow"><stop offset="0" stop-color="#FFF3C4" stop-opacity=".95"/><stop offset="1" stop-color="#FFF3C4" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#4A2F6E" flood-opacity=".32"/></filter><filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .35  .9 0 0 0 -.38"/></filter></defs>`;
const sparkle=(x,y,s,d)=>`<path class="tw" style="animation-delay:${d}s" d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}z" fill="#FFF6D2"/>`;
const hang=(x,l,c,r,d)=>`<g class="sway" style="animation-delay:${d}s"><path d="M${x} -40V${l}" stroke="#F8E7B4" stroke-width="3"/>${paper(star(x,l+r*.8,r,.52),c,{t:4})}</g>`;
D.kit={paper,R,cloud,star,arch,win,roof,flag,rainbow,sparkle,hang,toto,DEFS};
const cols=['#F2789A','#F59A52','#4FB37C','#4A9BE0','#9470DB'];
const title=()=>letter('말',296,236,150,cols[0],-7)+letter('랑',462,222,150,cols[1],5)+letter('놀',246,392,138,cols[2],-5)+letter('이',396,398,138,cols[3],3)+letter('터',546,388,138,cols[4],6);
const island=()=>`${paper('M150 800C160 762 260 748 400 748C540 748 640 762 650 800C654 830 600 836 584 868C560 908 520 890 496 924C470 962 430 950 404 984C380 950 336 962 312 926C286 888 244 906 220 866C202 836 146 830 150 800z','#B98A6A',{t:8})}
<path d="M250 852l36 18M340 884l30 26M470 872l-24 34M560 846l-30 20" stroke="#A07355" stroke-width="9" stroke-linecap="round" opacity=".7"/>
${paper('M140 792C150 748 270 730 400 730C530 730 650 748 660 792C664 822 628 814 604 830C580 846 556 822 528 834C500 846 480 826 452 838C424 850 396 826 366 838C336 848 316 824 286 834C256 844 236 820 206 830C172 838 136 822 140 792z','#9FD694',{t:7,k:'#2F7D4633'})}
${paper(R(292,560,216,196,6),'#FFF6EA')}${paper(R(238,612,74,146,6),'#FFEFF4')}${paper(R(488,612,74,146,6),'#F2ECFF')}${paper(R(352,470,96,100,6),'#FFF6EA')}
${flag(400,384,'#F28B9B')}${roof(400,480,132,104,'#A78BE8')}${flag(275,522,'#93C9F0')}${roof(275,618,104,104,'#F48FB1')}${flag(525,522,'#FBE08A')}${roof(525,618,104,104,'#F48FB1')}
${[0,1,2,3,4,5].map(i=>paper(R(290+i*37,542,28,26,4),'#FFE3EC',{t:3})).join('')}
${win(380,500,40,54)}${win(257,652,36,52)}${win(507,652,36,52)}${win(312,610,32,46)}${win(456,610,32,46)}
${paper(arch(352,630,96,128),'#F6C7D6',{t:4})}<path d="${arch(363,642,74,116)}" fill="#FFD98A"/><g class="dr">${paper(arch(363,642,74,116),'#C98BD8',{t:0})}<path d="M400 644v112" stroke="#A96CBE" stroke-width="4"/><circle cx="390" cy="708" r="5" fill="#FBE08A"/><circle cx="410" cy="708" r="5" fill="#FBE08A"/></g>
<path d="M352 760C340 790 372 800 366 822L438 822C446 800 420 786 448 760z" fill="#FBE7C4"/>
${paper('M176 772c-24 -40 0 -74 24 -74c26 0 46 34 24 74z','#7FC48A',{t:4})}${paper('M584 774c-24 -46 0 -84 26 -84c28 0 48 38 24 84z','#8FD09A',{t:4})}
${[[232,790,'#F9B9C8'],[322,800,'#FBE08A'],[476,802,'#C9B5F0'],[566,796,'#F9B9C8']].map(([x,y,c])=>[0,1,2,3,4].map(i=>`<circle cx="${x+Math.cos(i*1.257)*9}" cy="${y+Math.sin(i*1.257)*9}" r="7.5" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="6" fill="#FFF6D2"/>`).join('')}
<g transform="translate(262 826) scale(.62)">${toto}</g>`;
const goBtn=()=>`${paper(R(196,892,408,132,66),'#3FBFA6',{t:12,k:'#0C5C4C55'})}<circle cx="272" cy="958" r="42" fill="#FFF9EE"/><path d="M260 934l36 24l-36 24z" fill="#3FBFA6" stroke="#3FBFA6" stroke-width="8" stroke-linejoin="round"/><text x="456" y="978" text-anchor="middle" font-size="60" font-family="Jua,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif" font-weight="700" fill="#FFF9EE">들어가기</text>`;
const grain=(w,h)=>`<rect width="${w}" height="${h}" filter="url(#gr)" opacity=".2" style="mix-blend-mode:multiply;pointer-events:none"/>`;
function art(){
  return`<svg viewBox="0 0 800 1200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}<rect width="800" height="1200" fill="url(#dSky)"/>
<g class="art"><circle cx="400" cy="640" r="380" fill="url(#dGlow)"/>
${[[60,90],[180,54],[330,34],[520,60],[640,120],[740,60],[90,330],[716,350],[150,470],[668,500]].map(([x,y],i)=>sparkle(x,y,9+i%3*4,-i*.5)).join('')}
<g class="drift" style="animation-delay:-3s">${paper(cloud(130,520,1.15),'#D9C8F4')}${paper(cloud(690,560,1.2),'#E6D2F6')}</g>
${rainbow(400,760,272,23)}
${hang(168,70,'#FBE08A',34,-1)}${hang(634,46,'#F9B9C8',30,-2.4)}
<g class="bob">${island()}</g>
<g class="drift">${paper(cloud(160,950,1.5),'#FFF4F8')}${paper(cloud(660,960,1.55),'#FFF9F2')}${paper(cloud(20,1080,1.9),'#FFFDFB')}${paper(cloud(780,1090,1.9),'#FFFDFB')}</g></g>
<g class="ti">${title()}</g><g class="go">${goBtn()}</g>
<g class="ti" transform="translate(400 1084) scale(.6)">${ring}<g class="spin">${pad}</g></g>${grain(800,1200)}</svg>`;
}
/* 가로로 열었을 때: 왼쪽에 이름과 단추, 오른쪽에 성 */
function artWide(){
  return`<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}<rect width="1200" height="800" fill="url(#dSky)"/>
<g class="art"><circle cx="840" cy="380" r="380" fill="url(#dGlow)"/>
${[[70,150],[210,90],[560,120],[610,210],[1120,170],[1060,90],[90,420],[1140,360],[560,470],[600,60]].map(([x,y],i)=>sparkle(x,y,9+i%3*4,-i*.5)).join('')}
<g class="drift" style="animation-delay:-3s">${paper(cloud(600,330,1),'#D9C8F4')}${paper(cloud(1130,300,1.1),'#E6D2F6')}</g>
<g transform="translate(512 -162) scale(.82)">${rainbow(400,760,272,23)}</g>
${hang(610,130,'#FBE08A',30,-1)}${hang(1090,120,'#F9B9C8',28,-2.4)}
<g transform="translate(512 -162) scale(.82)"><g class="bob">${island()}</g></g>
<g class="drift">${paper(cloud(640,700,1.4),'#FFF4F8')}${paper(cloud(1080,690,1.6),'#FFF9F2')}${paper(cloud(850,770,1.7),'#FFFDFB')}${paper(cloud(60,740,1.7),'#FFFDFB')}${paper(cloud(380,790,1.7),'#FFFDFB')}</g></g>
<g class="ti" transform="translate(-52 26) scale(.95)">${title()}</g><g transform="translate(-28 -332) scale(.9)"><g class="go">${goBtn()}</g></g>${grain(1200,800)}</svg>`;
}
let el=null,ready=false,want=false,busy=false;
function show(){
  if(el||!doc.body)return;el=doc.createElement('button');el.id='door';el.type='button';el.setAttribute('aria-label','말랑 놀이터, 가로 화면으로 들어가기');el.className=ready?'':'load';el.innerHTML=up()?art():artWide();el.dataset.up=up()?1:0;
  doc.body.appendChild(el);D.open=true;{const v=doc.getElementById('bootVeil');if(v)v.remove()}   /* 표지가 곧 준비 중 화면이라 막은 걷음 */
  root.classList.add('door-on');el.addEventListener('click',enter);
}
/* 들어갈 때 터지는 종이 폭죽 */
function burst(){if(!el||!el.animate)return;const w=rw(),h=rh(),c=['#F9B9C8','#FBE08A','#A9DBA0','#93C9F0','#C9B5F0','#FFF9EE'];
  [[.5,.3],[.22,.42],[.78,.4],[.36,.18],[.66,.2]].forEach(([x,y],k)=>{for(let i=0;i<16;i++){const b=doc.createElement('span'),a=i*.393+k,q=(.55+(i%3)*.25)*Math.min(w,h)*.3,z=10+i%4*5;
    b.style.cssText=`position:absolute;left:${x*w}px;top:${y*h}px;width:${z}px;height:${z}px;margin:${-z/2}px;background:${c[(i+k)%6]};border-radius:${i%2?'50%':'3px'};opacity:0;pointer-events:none`;el.appendChild(b);
    b.animate([{transform:'translate(0,0) scale(.3)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${Math.cos(a)*q}px,${Math.sin(a)*q}px) scale(1) rotate(200deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*q*1.1}px,${Math.sin(a)*q+h*.09}px) scale(.7) rotate(320deg)`,opacity:0}],{duration:1300,delay:k*110,easing:'cubic-bezier(.15,.6,.4,1)'})}})}
function hide(){if(!el)return;const e=el;el=null;D.open=false;root.classList.remove('door-on');e.classList.add('bye');setTimeout(()=>e.remove(),600)}
/* 진짜로 돌릴 수 있는 기기(안드로이드 크롬)만 전체 화면 + 가로 고정. 아이폰·아이패드에는 lock 이 없어서 눕혀 그림 */
async function lock(){
  const o=screen.orientation;if(!(o&&o.lock&&root.requestFullscreen))return;
  const full=root.requestFullscreen({navigationUI:'hide'}).then(()=>o.lock('landscape'));
  await Promise.race([full.catch(()=>{if(doc.fullscreenElement&&doc.exitFullscreen)return doc.exitFullscreen().catch(()=>{})}),new Promise(r=>setTimeout(r,1200))]);
}
async function enter(e){
  if(busy)return;const M=W.ML;
  if(!ready){want=true;return}
  busy=true;const wide=!up();burst();if(!wide)el.classList.add('turning');
  try{M.sfx&&M.sfx.ding&&M.sfx.ding();M.T3&&M.T3.snd.fx&&M.T3.snd.fx('tada',{v:.4});wide?M.say('말랑 놀이터! 출발!','Let\'s go!'):M.say('옆으로 돌려 주세요! 출발!','Turn it sideways! Let\'s go!')}catch(_){}
  const t=lock();await new Promise(r=>setTimeout(r,wide?1250:1150));await t;await new Promise(r=>setTimeout(r,60));
  D.entered=true;fit();for(let i=0;i<30&&M.W3D&&M.current()==='home'&&M.W3D.mode!=='3d';i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,120));busy=false;hide();if(!up())setTurn(false);
}
/* 지금 어떻게 들고 있는지에 맞춤 */
function fit(){
  if(!up()){setTurn(false);if(D.entered||forced==='3d'){if(el&&!busy)hide();return}if(busy)return;if(el&&el.dataset.up==='1'){el.remove();el=null}show();return}
  if(!D.entered&&!busy&&el&&el.dataset.up==='0'){el.remove();el=null}
  if(D.entered)setTurn(true);else if(!busy)show();
}
/* 놀다가 세로로 돌리면: 놀이는 그대로 가로로 두고, 돌리라는 그림만 잠깐 */
let tip=null;
function turnTip(){if(tip)return;tip=doc.createElement('div');tip.id='turnTip';tip.innerHTML=`<svg viewBox="-100 -100 200 200">${DEFS}${ring}<g class="tipin">${pad}</g></svg>`;root.appendChild(tip);const t=tip;setTimeout(()=>t.classList.add('bye'),1700);setTimeout(()=>{t.remove();tip=null},2300)}
let wasUp=up(),land=!up();
W.addEventListener('resize',e=>{if(!e.isTrusted)return;const u=up();if(!u)land=true;
  if(u&&!wasUp&&land&&ready&&(D.entered||forced==='3d')){D.entered=true;turnTip()}wasUp=u;fit()});
D.ready=()=>{ready=true;if(el)el.classList.remove('load');if(D.turned)flipCSS();if(want){want=false;enter()}};
D.skip=()=>{D.entered=true;fit();hide()};   // 시험용: 문을 지나 바로 들어감
D.show=()=>{D.entered=false;setTurn(false);fit()};
if(doc.body)fit();else doc.addEventListener('DOMContentLoaded',fit);
W.addEventListener('load',()=>setTimeout(D.ready,0));
})();
