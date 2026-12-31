/* 말랑 놀이터 — 장소마다 다른 배경음악과 작은 자연 소리(ML.TUNE).
   가락은 모두 여기서 새로 지었습니다(다른 노래를 옮기지 않음). 어른 설정의 배경음이 '장소마다'일 때 index.html 의 BGM 이 부릅니다.
   소리 크기·말할 때 줄이기·끄기는 BGM 의 것을 그대로 따릅니다.
   가락 적는 법: 계이름*길이(8분음표 개수, 안 적으면 2). 8=높은 도, 0=쉼. '|' 는 마디. ch 는 마디마다의 화음(1=도 …) */
(()=>{
'use strict';
const M=window.ML=window.ML||{};
const TUNES={
  village:{bpm:104,key:0,per:8,tone:'pluck',amb:'bird',ch:'1 4 5 1 1 6 4 5 4 1 5 6 4 5 1 1',m:'5*1 3*1 5 8 5|6*1 5*1 4 6*4|5*1 4*1 2 5 4|3*6 0|5*1 3*1 5 8 10|8 6 8*4|6*1 6*1 8 6 4|5*6 0|8*1 6*1 8 6*4|5*1 3*1 5*6|4*1 2*1 4 5 7|8 6*6|6*1 5*1 4 6 8|7 5 6 7|8*4 5 3|1*6 0'},
  garden:{bpm:92,key:5,per:8,tone:'bell',amb:'bird',ch:'1 6 4 5 1 6 2 5 4 5 3 6 2 5 1 1',m:'3 5 8*4|6 8 5*4|4 6 8 6|5*6 0|3 5 8*4|10 8 6*4|4 6 9 8|7*6 0|8 6 4 6|7 5 2 5|3 5 7*4|8*6 0|9 8 6 4|5 7 9*4|8*8|0*8'},
  ball:{bpm:112,key:2,per:6,tone:'bell',amb:'star',ch:'1 5 6 3 4 1 2 5 1 5 6 3 4 5 1 1',m:'3*4 5|2*4 5|8*4 6|5*6|6*4 8|5*4 3|4 3 2|2*4 5|3*4 5|9*4 7|8*4 10|7*6|6 8 10|9 7 5|8*6|8*4 0'},
  sea:{bpm:76,key:5,per:8,tone:'soft',amb:'bubble',ch:'1 3 4 1 4 1 2 5 6 3 4 1 4 5 1 1',m:'5*3 3*1 1*4|7*3 5*1 3*4|6*3 8*1 6*4|5*8|4*3 6*1 8*4|5*3 3*1 5*4|4 3 2*4|5*6 0|8*3 6*1 8*4|7*3 5*1 3*4|6 8 6*4|5*8|4*3 6*1 8*4|7*3 5*1 9*4|8*8|0*8'},
  forest:{bpm:100,key:7,per:6,tone:'soft',amb:'bird',ch:'1 1 4 1 2 5 1 5 4 1 4 1 2 5 1 1',m:'5 3 5|5 3 1|4 6 8|5*4 3|2 4 6|5*4 2|3 5 3|2*6|6 8 6|5*4 3|6*1 5*1 4 6|5*6|4 3 2|5*4 7|8*6|8 0*4'},
  night:{bpm:88,key:-2,per:8,tone:'bell',amb:'cricket',ch:'1 6 4 5 1 6 4 5 4 1 2 5 4 5 1 1',m:'3 5 8*4|6 5 3*4|4 6 8 6|5*6 0|10 9 8*4|6 8 5*4|6*1 5*1 4 3 4|5*6 0|6 8 6*4|5 8 5*4|4 6 4 2|5*8|6*1 6*1 8 6*4|7*1 7*1 9 7*4|8*8|0*8'},
  kitchen:{bpm:116,key:5,per:8,tone:'pluck',ch:'1 1 4 5 1 1 5 1 4 1 5 1 4 1 5 1',m:'1*1 3*1 5 3 5|8 5 3*4|4*1 5*1 6 4 6|5*1 4*1 2 5*4|1*1 3*1 5 3 5|8 10 8*4|9*1 8*1 7 5 7|8*6 0|6 8*1 6*1 4*4|5 8*1 5*1 3*4|4*1 4*1 2 4 2|3*1 4*1 5*6|6 8*1 6*1 4*4|5 8*1 5*1 3*4|2*1 3*1 4 5 7|8*6 0'},
  market:{bpm:112,key:-5,per:8,tone:'pluck',ch:'1 4 1 5 1 4 5 1 4 1 2 5 4 1 5 1',m:'5 5*1 6*1 5 3|6 6*1 8*1 6*4|5 3 1 3|2*6 0|5 5*1 6*1 5 8|6 6*1 8*1 10*4|9 7 5 7|8*6 0|8 6 4 6|5 3 5*4|4 2*1 4*1 6 4|5*6 0|8 6 4 6|5 3 5*4|7*1 7*1 9 7 5|8*6 0'},
  /* 겨울 큰 마을과 눈사람 만들기: 세 박자 종소리 */
  snow:{bpm:96,key:0,per:6,tone:'bell',amb:'star',ch:'1 5 1 5 4 1 5 1 6 5 4 1 4 1 5 1',m:'5*4 3|4*4 2|3 5 8|7*6|6*4 4|5*4 3|2 4 7|8*6|10*4 8|9*4 7|8 6 4|5*6|6*4 8|5*4 3|2 4 7|8*4 0'},
  /* 설날: 다섯 음(도레미솔라)으로 지은 가락 */
  seol:{bpm:92,key:2,per:8,tone:'pluck',amb:'bird',ch:'1 6 2 1 4 1 4 6 1 3 4 1 6 2 5 1',m:'5 6 8*4|6 5 3*4|2 3 5 6|5*8|8 6 5 6|8 9 8*4|6 5 3 5|6*8|5 6 8 9|10*4 9 8|6 5 6 8|5*8|3 5 6 5|3 2 1*4|2 3 5 3|1*6 0'},
  calm:{bpm:84,key:0,per:8,tone:'bell',ch:'1 5 6 3 4 1 4 5 1 5 6 3 4 5 1 1',m:'5*4 3*4|2*4 5*4|8*4 6*4|5*8|6*4 4*4|5*4 3*4|4 3 2*4|5*8|3*4 5*4|7*4 9*4|8*8|7*4 5*4|6 8 6*4|5 7 9*4|8*8|0*8'}
};
/* 놀이마다 정해진 곡. 이야기 놀이(STORY)는 지금 보이는 배경 그림을 따르고, 여기 없는 놀이(음악대·춤추는 무대·실로폰)는 스스로 연주하므로 음악이 쉽니다 */
const GAME={snow3d:'snow',seol3d:'seol',house3d:'garden',princess3d:'ball',dress3d:'ball',face3d:'ball',nail3d:'ball',hair3d:'garden',pet3d:'garden',bath3d:'sea',cake3d:'kitchen',burger3d:'kitchen',pizza3d:'kitchen',pasta3d:'kitchen',dumpling3d:'kitchen',cook3d:'kitchen',ice3d:'kitchen',market3d:'market',claw3d:'night',ride3d:'night',maze3d:'forest',farm3d:'village',fire3d:'village',tidy3d:'market',day3d:'calm',doctor3d:'calm',paint3d:'calm',count3d:'garden',shapes3d:'garden',words3d:'calm',photo3d:'calm',safari3d:'garden',pair3d:'garden',xmas3d:'night',mermaid3d:'sea',ball3d:'ball',uni3d:'garden',gem3d:'ball',draw3d:'calm',trace3d:'garden',bread3d:'kitchen',find3d:'garden',mess3d:'market',diff3d:'calm',laby3d:'forest'};
const PIC={castle:'garden',undersea:'sea',wood:'forest',hall:'ball',park:'night',cave:'night',savanna:'village',snowland:'calm'},STORY={safari3d:1,mermaid3d:1,ball3d:1,uni3d:1,gem3d:1};
const TOWN={cook:'kitchen',salon:'garden',story:'ball',park:'night',school:'calm',myroom:'market'};
const SC=[0,2,4,5,7,9,11],hz=(d,k)=>{const q=d-1,o=Math.floor(q/7);return 440*Math.pow(2,(60+k+SC[q-o*7]+12*o-69)/12)};
const parse=n=>{const t=TUNES[n]||TUNES.village;if(!t.bars)t.bars=t.m.split('|').map(b=>b.trim().split(/\s+/).map(q=>{const[a,l]=q.split('*');return[+a,l?+l:2]}));if(!t.cs)t.cs=t.ch.split(' ').map(Number);return t};
let place=null,cur='',bar=0,pass=0,amb=0,hush=0;
const now=()=>performance.now(),id=()=>{try{return M.current()}catch(e){return''}};
function note(a,out,f,t,d,v,kind){const o=a.createOscillator(),g=a.createGain(),at=kind==='soft'?.09:kind==='pad'?.25:.01;o.type=kind==='pluck'?'triangle':'sine';o.frequency.value=f;const e=kind==='pluck'?Math.min(d,.55):kind==='bell'?Math.max(d,1.1):d+.25;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);if(kind==='soft'||kind==='pad'){g.gain.setValueAtTime(v,t+Math.max(at,d*.6));g.gain.linearRampToValueAtTime(.0001,t+e)}else g.gain.exponentialRampToValueAtTime(.0001,t+e);
  o.connect(g);g.connect(out);o.start(t);o.stop(t+e+.05);if(kind==='bell')note(a,out,f*3,t,.2,v*.09,'pluck')}
const slide=(a,out,f1,f2,t,d,v)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05)};
const AMB={bird(a,o,t){if(M.REAL&&M.REAL.play(Math.random()<.5?'bird':'bird2',{out:o,v:1.5,at:Math.max(0,t-a.currentTime)}))return;const f=2100+Math.random()*700,n=2+(Math.random()*3|0);for(let i=0;i<n;i++)slide(a,o,f,f*(i%2?.82:1.22),t+i*.17,.12,.16)},
  bubble(a,o,t){if(M.SFX&&Math.random()<.45){M.SFX.play('wave',{v:.3});return}for(let i=0;i<4;i++){const f=320+Math.random()*340;slide(a,o,f,f*2,t+i*.14+Math.random()*.05,.09,.28)}},
  cricket(a,o,t){for(let i=0;i<6;i++)slide(a,o,3300,3380,t+i*.09+(i>2?.25:0),.05,.07)},
  star(a,o,t){[8,10,12,15].forEach((d,i)=>note(a,o,hz(d,14),t+i*.11,.4,.12,'bell'))}};
M.TUNE={TUNES,GAME,TOWN,parse,
  /* 배경 그림이 바뀔 때 scene3d 가 부름 */
  at(pic){place={id:id(),mood:PIC[pic]||null}},
  mood(){const g=id();if(g==='home')return M.W3D&&M.W3D.mode==='3d'?TOWN[M.W3D.town]||(M.SEASON&&M.SEASON.seol()?'seol':M.SEASON&&M.SEASON.winter()?'snow':'village'):undefined;if(!/3d$/.test(g))return undefined;if(!GAME[g])return null;return STORY[g]&&place&&place.id===g&&place.mood||GAME[g]},
  /* 놀이가 스스로 연주하는 동안에는 배경음악이 쉼 */
  hush(ms=700){hush=now()+ms},get hushed(){return now()<hush},
  /* BGM.tick 이 부름: 다음 마디를 예약하고, 그다음 마디가 시작하는 때를 돌려줌 */
  play(a,out,next,mood){
    if(mood!==cur){cur=mood;bar=0;pass=0;next=Math.max(next,a.currentTime+.5);amb=next+3}
    const t=parse(mood),u=30/t.bpm,n=t.bars.length;
    while(next<a.currentTime+.4){
      if(bar>=n){bar=0;pass++;if(pass%2===0){next+=t.per*u*2;continue}}
      const c=t.cs[bar],hi=pass%2;let p=next;
      for(const[d,l]of t.bars[bar]){if(d>0){note(a,out,hz(d,t.key+12),p,l*u,t.tone==='soft'?.44:.62,t.tone);if(hi&&l>=4)note(a,out,hz(d+2,t.key+12),p+.02,l*u,.16,'soft')}p+=l*u}
      /* 낮은 음과 펼친 화음: 세 박자는 쿵짝짝, 네 박자는 물결 */
      note(a,out,hz(c-7,t.key),next,t.per*u*.9,.42,'soft');
      if(t.per===6)for(const k of[2,4])for(const d of[c,c+2,c+4])note(a,out,hz(d,t.key),next+k*u,u*1.4,.1,'pluck');
      else[c,c+4,c+2,c+4].forEach((d,i)=>note(a,out,hz(d,t.key),next+(i*2+(t.tone==='pluck'?1:0))*u,u*2,.15,'pluck'));
      if(t.amb&&next>amb){AMB[t.amb](a,out,next+Math.random());amb=next+7+Math.random()*6}
      next+=t.per*u;bar++}
    return next},
  reset(){cur=''}
};
/* 박수와 짜잔: 놀이가 끝나 폭죽이 터질 때 */
M.TUNE.cheer=()=>{const T=M.T3;if(!M.S||!M.S.sound||!M.tone)return;[[523,0],[659,.12],[784,.24],[1047,.38],[1319,.38]].forEach(([f,d])=>M.tone(f,d>.3?.9:.2,'triangle',.11,d));if(M.REAL&&M.REAL.play('clap',{v:.5,at:.35}))return;if(T&&T.snd&&T.snd.noise)for(let i=0;i<26;i++)setTimeout(()=>T.snd.noise(.05,1100+Math.random()*1300,.9,.02+.03*Math.sin(i/25*Math.PI)),420+i*62+Math.random()*50)};
})();
