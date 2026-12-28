/* 말랑 놀이터 3D 놀이 ⑫ 사진 낱말카드(photo3d)
   진짜 사진 28개 주제(장수는 photos/cover.js). 주제 사진을 콕 고르면 카드가 한 장씩 나와 한국어, 영어로 이름을 말해 줍니다. 사진을 콕 하면 다시 말해 줍니다.
   1 여덟 장 보기 · 2 둘 중 찾기 · 3 셋 중 찾기(가끔 영어로만) · 4, 5 색 조각을 떼며 무엇인지 맞히기. 다음에 같은 주제를 고르면 이어서 다음 카드가 나옵니다.
   사진과 소리는 photos/<주제><번호>.js 에 여덟 장씩 들어 있고, 고른 주제의 것만 불러옵니다. 고르고 만드는 법: 설계/사진카드/ */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K)return;
const {S,clay,TH,V3,snd}=T,PI=Math.PI,KEY='mallang_3d_photo';
const shuf=a=>a.slice().sort(()=>Math.random()-.5);
/* ---------- 불러오기 ---------- */
const P={index:[],covers:{},packs:{},credits:null,put(n,l){P.packs[n]=l},cover(i,c){P.index=i;P.covers=c},credit(l){P.credits=l}};M.PHOTO=P;
const W={};
const load=(n,has)=>has()?Promise.resolve(true):W[n]||(W[n]=new Promise(r=>{const e=document.createElement('script'),end=ok=>{clearTimeout(t);if(!ok){delete W[n];e.remove()}r(ok)};const t=setTimeout(()=>end(false),20000);e.src='photos/'+n+'.js';e.onload=()=>end(has());e.onerror=()=>end(false);document.head.appendChild(e)}));
const pack=n=>load(n,()=>!!P.packs[n]);
P.loadCredits=()=>load('credits',()=>!!P.credits);
/* 녹음된 낱말 소리. 없으면 기기 목소리로 */
const AB={};let cur=[],turn=0;
const buf=(k,b)=>AB[k]?Promise.resolve(AB[k]):new Promise((ok,no)=>{const a=M.actx(),s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const p=a.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)}).then(b=>AB[k]=b).catch(()=>null);
const quiet=()=>{turn++;cur.forEach(s=>{try{s.stop()}catch(e){}});cur=[]};
function word(g,c,only,again){quiet();const me=turn,L=only||(M.S&&M.S.lang)||'both';if(!M.S||!M.S.sound)return Promise.resolve();const l=[];if(L!=='en')l.push(['sk','k']);if(L!=='ko')l.push(['se','e']);
  if(!M.actx||!M.actx()||l.some(q=>!c[q[0]])){g.say(L==='en'?'':c.k+'!',L==='ko'?'':cap(c.e)+'!');return g.wait(1.5)}
  g.say('','');if(M.TUNE&&M.TUNE.hush)M.TUNE.hush(1800);
  return Promise.all(l.map(q=>buf(c.i+q[0],c[q[0]]))).then(bs=>{if(me!==turn)return;const a=M.actx();let t=a.currentTime+.05;bs.forEach(b=>{if(!b)return;const s=a.createBufferSource(),v=a.createGain();s.buffer=b;v.gain.value=1;s.connect(v);v.connect(a.destination);s.start(t);cur.push(s);t+=b.duration+.35});
    /* 다 듣고 가만히 보고 있으면 한국어로 한 번 더 */
    if(again&&bs[0]&&L==='both'){g.wait(t-a.currentTime+.55).then(()=>{if(me!==turn||!g.alive||g.talking())return;const s=a.createBufferSource();s.buffer=bs[0];s.connect(a.destination);s.start();cur.push(s)})}
    return g.wait(Math.max(.3,t-a.currentTime))})}
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* ---------- 카드 한 장: 흰 테두리 사진 ---------- */
const FONT='Jua,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
const pics=new Set();
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new TH.CanvasTexture(c);t.colorSpace=TH.SRGBColorSpace||'srgb';t.anisotropy=4;pics.add(t);return t};
const free=()=>{pics.forEach(t=>t.dispose());pics.clear()};
const image=b=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='data:image/webp;base64,'+b});
const plane=(w,h,map,z,to)=>{const m=new TH.Mesh(new TH.PlaneGeometry(w,h),new TH.MeshBasicMaterial({map,transparent:true,toneMapped:false}));m.position.z=z;to.add(m);return m};
/* 사진을 W×H 안에 꼭 맞게. 흰 테두리와 둥근 모서리는 그림으로 */
async function card(c,mw,mh,rim='#FFFDF7',label){const im=c.im||(c.im=await image(c.p));const a=c.a,b=.2,h=Math.min(mh,mw/a),w=h*a,o=new TH.Group(),fw=w+b*2,fh=h+b*2+(label?.72:0),px=150;
  const t=c.tx&&!label?c.tx:canvas(Math.round(fw*px),Math.round(fh*px),(x,X,Y)=>{x.fillStyle=rim;rr(x,0,0,X,Y,.24*px);x.fill();x.save();rr(x,b*px,b*px,w*px,h*px,.13*px);x.clip();if(im){x.imageSmoothingQuality='high';x.drawImage(im,b*px,b*px,w*px,h*px)}x.restore();if(label){x.fillStyle='#5B4A55';x.textAlign='center';x.textBaseline='middle';let s=74;do{x.font='700 '+s+'px '+FONT;s-=4}while(x.measureText(label).width>X-50&&s>30);x.fillText(label,X/2,Y-.46*px)}});
  S.box(fw-.06,fh-.06,.16,clay('#EFE4D6',{rough:.6}),[0,0,-.09],{to:o,round:.07});plane(fw,fh,t,.012,o);o.w=fw;o.h=fh;o.c=c;o.userData.mid=[0,0,.1];return o}
/* 낱말판: 큰 한글과 작은 영어 (읽지 않아도 됨, 글자와 친해지기) */
function board(g){const o=S.group([-.35,1.12,1.2],g.scene);S.box(5.6,1.35,.22,clay('#FFFDF7',{rough:.5}),[0,0,-.13],{to:o,round:.24});let m=null;o.set=c=>{o.now=c;draw(c);try{const f='700 100px Jua';if(!document.fonts.check(f,c.k+c.e))document.fonts.load(f,c.k+c.e).then(()=>{if(o.now===c&&o.parent)draw(c)})}catch(e){}};const draw=c=>{const t=canvas(1100,250,(x,w,h)=>{x.textAlign='center';x.textBaseline='middle';let a=128;x.fillStyle='#5B4A55';do{x.font='700 '+a+'px '+FONT;a-=6}while(x.measureText(c.k).width>w*.9);x.fillText(c.k,w/2,h*.36);let b=66;x.fillStyle='#8E6CC9';do{x.font='600 '+b+'px '+FONT;b-=4}while(x.measureText(c.e).width>w*.9);x.fillText(c.e,w/2,h*.8)});if(m){pics.delete(m.material.map);m.material.map.dispose();m.material.map=t;m.material.needsUpdate=true}else m=plane(5.3,1.2,t,.02,o)};return o}
const arrow=(g,p)=>{const o=S.group(p,g.scene);S.cyl(.86,.93,.34,clay('#F59BB8',{rough:.35}),[0,0,0],{to:o,r:[PI/2,0,0]});S.cookie('phArrow',s=>{s.moveTo(-.42,.17);s.lineTo(.04,.17);s.lineTo(.04,.48);s.lineTo(.58,0);s.lineTo(.04,-.48);s.lineTo(.04,-.17);s.lineTo(-.42,-.17);s.closePath()},.1,clay('#FFFDF7',{rough:.4}),[-.05,0,.24],{to:o});o.userData.mid=[0,0,.2];g.upd.add((dt,t)=>{if(!o.off)o.position.x=p[0]+Math.sin(t*2.6)*.09});return o};
const camera=(k=1)=>{const o=new TH.Group();S.box(1.7,1.15,.8,clay('#F59BB8',{rough:.3}),[0,0,0],{to:o,round:.18});S.box(.6,.26,.5,clay('#FFFDF7'),[-.2,.66,0],{to:o,round:.08});S.cyl(.43,.43,.42,clay('#5F5A68'),[0,-.02,.5],{to:o,r:[PI/2,0,0]});S.cyl(.31,.31,.06,clay('#8FD0F5',{rough:.08,env:1.8}),[0,-.02,.73],{to:o,r:[PI/2,0,0]});S.cyl(.13,.13,.14,clay('#FBD35E'),[.55,.62,0],{to:o});o.scale.setScalar(k);return o};
const swipe=(g,o,x,d=.5)=>g.tw(o.position,{x},d,'io');
const gone=(g,l)=>l.forEach(o=>g.tw(o.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>{o.visible=false}));
/* 서로 비슷해서 한 문제에 같이 내지 않는 낱말들. ALL 은 무엇이든 답이 될 수 있어 문제에서 뺌 */
const ALIKE='강아지 개|소 젖소 송아지 버팔로|닭 수탉 암탉 병아리|오리 거위 청둥오리 백조|알파카 라마 양|사자 암사자|곰 북극곰|토끼 산토끼|까마귀 까치 비둘기|올빼미 부엉이|배 보트 요트 돛단배 유람선|물고기 열대어 생선 고등어 참치|조개 조개껍데기|물범 물개 바다사자 바다코끼리|고래 돌고래 범고래|상어 고래상어 귀상어|귤 오렌지|쿠키 과자 초코빵|케이크 초코케이크 컵케이크 머핀 생일|자동차 택시 스포츠카 승합차 경찰차 견인차|기차 고속열차 지하철 트램|버스 스쿨버스|트럭 덤프트럭 쓰레기차 포크레인|비행기 경비행기|시계 알람시계 손목시계|컵 머그컵 유리컵 물컵|그릇 접시|침대 침실 이불 베개 커튼|소파 쿠션 의자|집 문|냄비 팬|모자 털모자|티셔츠 셔츠 스웨터 긴팔|자켓 코트 우비|드레스 치마|블록 레고|공 축구공 농구공 볼풀|색연필 연필 크레파스 붓|바다 파도 해변 모래|달 보름달 초승달|나무 숲 소나무 버드나무 야자나무 가을 봄|나뭇잎 낙엽 단풍잎 잎 가을 새싹|하늘 구름 해|잔디 풀|트리 크리스마스트리 크리스마스장식|종 방울|북 드럼세트 봉고|기타 우쿨렐레|바이올린 첼로|빵 식빵 토스트|국 수프 찌개|달걀 계란프라이 오믈렛|주스 오렌지주스|소시지 핫도그 햄|감자칩 감자튀김|달리다 뛰다 점프하다|자다 침대|입 입술 이|손 손가락 엄지손가락 손톱|발 발가락|다리 무릎|얼굴 볼 이마 눈 눈썹 코 입 입술 목 머리카락|아빠 부모님|아기 어린이 여동생 사랑하다 행복하다|웃다 행복하다|왕관 화관|보물 구슬 루비 반지 목걸이|상추 양배추 야채|콩 완두콩|파란색 하늘색|풍선 생일|산타 선물|강 호수|눈사람 눈송이 눈덩이|쥐 햄스터 두더지|도마뱀 왕도마뱀 이구아나 도롱뇽|가재 랍스터 게 대게|조개 홍합 가리비|벌 벌집|거미 거미줄|파스타 스파게티|통닭 치킨 크로켓|밥 쌀|피자 피자빵|주스 사과주스 오렌지주스 레몬에이드|코코아 핫초코|크림 생크림 케이크|전차 트램 기차|트럭 화물차|배 여객선 해적선 유람선 보트 카누|역마차 마차|오토바이 스쿠터 사륜바이크|텔레비전 컴퓨터 노트북|화장실 변기 세면대|담요 이불|서랍장 옷장|신발 운동화 부츠 장화 슬리퍼 실내화 샌들 발레슈즈|목도리 스카프|벙어리장갑 장갑|책가방 배낭 캐리어|금메달 동전|달 반달 보름달 초승달|우주 은하|화성 목성 해왕성 태양 토성 지구 해|혜성 별똥별|우주선 인공위성|로켓 로켓발사|초원 언덕 잔디 계곡 산|정글 숲 나무 대나무|강 호수 시냇물 폭포 계곡|빙하 이글루|돌멩이 바위 운석|배구 배구공|볼링 볼링공|공 야구공 럭비공 배구공 축구공 농구공|축구 축구공|농구 농구공|롤러스케이트 아이스스케이트|수영 수영장 헤엄치다 수영하다|나무 바나나나무 야자나무 바오밥나무|밧줄 호스|발 뒤꿈치|손 주먹|눈 눈물|입 혀|수경 선글라스 안경|구명튜브 튜브|목욕하다 씻다 욕조|차다 공놀이|교실 유치원 학교|그림 색칠하다 칠하다|물감 붓 색깔|공책 책|오븐 전자레인지|스펀지 수세미|에스컬레이터 계단|꽃병 화분 부케|정원 꽃|도로 횡단보도|머리끈 머리띠|아파트 집|양동이 물뿌리개'.split('|').map(q=>new Set(q.split(' '))),ALL='과일 야채 색깔 장난감 꽃 부엌 반짝이 어린이'.split(' '),nm=c=>c.k.replace(/ /g,'');
const alike=(a,b)=>nm(a)===nm(b)||a.e===b.e||ALIKE.some(s=>s.has(nm(a))&&s.has(nm(b)));
const VERB={act:1,color:1,people:1};

T.game('photo3d',{name:'사진 낱말카드',en:'Photo word cards',max:5,look:{sky:['#BFE0F5','#E9F3F5','#FFF6E6'],shadow:10},
  build(g){free();K.hud(g);C.room(g,{stripe:['#E6F1FA','#DCEAF6'],lower:'#F9D9DF',lowerH:1.5,floor:['#EBCDA8','#E3C29B'],z:-4.4});K.bake(C.garland(g.scene,{y:8.7,z:-4,lamp:1,n:23,w:20,dip:3}));
    g.toto=C.animal(g,'bunny',{at:[-4.55,0,-.9],s:.86,ry:.38});const cam=camera(.5);cam.position.set(-3.2,.62,.3);cam.rotation.y=.35;g.add(cam);g.cam3=cam;g.view([0,4.3,11.7],[0,3.7,0],0)},
  async play(g,lv){
    const toto=g.toto,near={near:170};await load('cover',()=>P.index.length>0);
    if(!P.index.length){toto.mood('wow');await g.tell('사진을 못 가져왔어. 조금 있다가 다시 해 보자!','No photos yet. Let us try again later!',2.6);return}
    const st=Object.assign({page:0,at:{}},M.store.get(KEY,null)||{}),N=6,PG=Math.ceil(P.index.length/N);st.pg=(st.pg||0)%PG;
    /* 주제 고르기: 대표 사진 여섯과 다음 화살표. 토토는 그동안 오른쪽에 */
    const GO=[3.85,1.4,1.5],home=toto.root.position.x;toto.root.position.x=4.3;const gp=[3.98,4.75,-.4],go=arrow(g,gp);go.visible=false;toto.wave(2);let th=null,doors=[];
    for(let first=true;!th;first=false){const l=P.index.slice(st.pg*N,st.pg*N+N);doors=await Promise.all(l.map(([k,ko,en])=>card({p:P.covers[k],a:4/3},2.2,1.6,'#FFFDF7',ko)));
      doors.forEach((o,i)=>{o.th=l[i];o.position.set(-3.62+(i%3)*2.58,i<3?5.35:2.4,-.7);o.rotation.z=(i%3-1)*(i<3?-.025:.025);g.scene.add(o);g.pop(o,1,.35+i*.08)});if(!go.visible)g.pop(go);snd.whoosh();
      const h=await g.tap([...doors,go],{near:170,hint:doors[(Math.random()*doors.length)|0],quiet:!first,line:['무슨 사진을 볼까?','What shall we look at?']});
      if(h===go){g.squash(go,.14);doors.forEach((o,i)=>{g.tw(o.position,{x:o.position.x-14},.5,'in').then(()=>g.scene.remove(o))});st.pg=(st.pg+1)%PG;await g.wait(.45);continue}
      th=h.th;g.squash(h,.08);g.puff('star',h,{n:7,size:.18,spread:.9});g.say(th[1]+'!',cap(th[2])+'!');toto.hop(1,.4);gone(g,doors.filter(o=>o!==h).concat(go));
      const [k,,,n]=th,V=[8,6,5,4,3][lv-1],at=(st.at[k]||0)%n,ids=Array.from({length:Math.min(V,n)},(_,i)=>(at+i)%n),ps=[...new Set(ids.map(i=>k+((i>>3)+1)))];
      const ok=await Promise.all([Promise.all(ps.map(pack)),g.wait(1.1)]);g.tw(h.scale,{x:.01,y:.01,z:.01},.3,'in').then(()=>g.scene.remove(h));
      if(!ok[0].every(Boolean)){toto.mood('wow');await g.tell('사진을 못 가져왔어. 다른 걸 골라 보자!','Not ready. Let us pick another!',2);toto.mood('idle');th=null;continue}
      th.pool=lv<4?null:ps.flatMap(q=>P.packs[q]);th.cards=ids.map(i=>P.packs[k+((i>>3)+1)][i&7]);th.next=(at+ids.length)%n}
    gp[0]=GO[0];go.position.set(...GO);g.tw(toto.root.position,{x:home},.7,'io');
    const [k]=th,cards=th.cards,bd=board(g),seen=[];g.pop(bd);bd.visible=false;gone(g,[g.cam3]);
    /* 한 장씩 보기 */
    const slot=i=>[(i%2?1:-1)*4.55,(g.vh&&g.vh<=480?5.3:6.35)-(i>>1)*1.02,-.2];
    const show=async(c,from=9)=>{const o=await card(c,6.7,4.55);o.position.set(from,4.45,.5);g.scene.add(o);snd.whoosh();toto.look=o;await g.tw(o.position,{x:0},.5,'out');bd.set(c);if(!bd.visible)g.pop(bd);return o};
    for(let i=0;i<cards.length;i++){const c=cards[i],o=await show(c);M.PHOTO.now=c;g.squash(o,.03);await word(g,c,null,i>1);if(!go.visible||go.scale.x<.5){go.visible=true;g.pop(go)}
      for(;;){const h=await g.tap([o,go,...seen],{hint:go,near:170,quiet:i>1,line:i?['또 볼까?','One more?']:['다음 사진도 콕!','Tap for the next!']});if(h===go)break;g.squash(h,.05);g.puff('heart',h,{n:4,size:.16,spread:.8});if(h===o)toto.hop(1,.35);else bd.set(h.c);await word(g,h.c);if(h!==o)bd.set(c)}
      g.squash(go,.12);const s=slot(i),q=Math.min(1.7/o.w,.98/o.h);g.tw(o.scale,{x:q,y:q,z:q},.45);g.tw(o.position,{x:s[0],y:s[1],z:s[2]},.45);g.tw(o.rotation,{z:(i%2?-1:1)*.05},.45);o.userData.base=null;g.wait(.5).then(()=>{o.userData.base=null});seen.push(o);await g.wait(.25)}
    st.at[k]=th.next;try{M.store.set(KEY,{pg:st.pg,at:st.at})}catch(e){}
    gone(g,[bd]);gone(g,[go]);go.off=1;toto.look=null;toto.clap();
    /* 색 조각 떼며 맞히기 */
    const fair=(th.pool||cards).filter(c=>!ALL.includes(nm(c))),used=shuf(fair.length>2?fair:cards);let ui=0;const nx=()=>used[ui++%used.length];
    for(let r=0;r<[0,0,0,2,2][lv-1];r++){const c=nx(),o=await card(c,6.7,4.55);seen.forEach(s=>s.visible=false);o.position.set(0,4.3,.5);const w=o.w-.4,h=o.h-.4,tl=[];for(let i=0;i<6;i++){const b=S.box(1,1,.12,clay(C.RAIN[(i+r)%7][0],{rough:.45}),[((i%3)-1)*w/3,(i<3?.25:-.25)*h,.1],{to:o,round:.05,s:[w/3+.02,h/2+.02,1]});tl.push(b)}g.scene.add(o);g.pop(o);
      let left=tl.slice();for(let j=0;j<3;j++){const b=await g.tap([o,...left],{hint:left[0],near:200,quiet:j>0||r>0,line:['무슨 사진일까? 조각을 콕!','What is it? Tap a piece!']});const f=left.includes(b)?b:left[0],m=j<2?[f,left.find(x=>x!==f&&Math.random()<.6)||left.find(x=>x!==f)]:left.slice();left=left.filter(x=>!m.includes(x));m.forEach((x,i)=>{snd.plop();g.tw(x.position,{z:3,y:x.position.y-6},.6,'in',i*.06).then(()=>{x.visible=false});g.tw(x.rotation,{z:1.2},.6,'in',i*.06)});if(j<2){g.say(j?'이제 알겠다!':'조금 보인다!',j?'I think I know!':'I can see a bit!');await g.wait(.75)}}
      snd.sparkle();toto.mood('wow');g.puff('star',o,{n:9,size:.2,spread:1.6});await word(g,c);toto.mood('happy');g.squash(o,.05);await g.wait(.5);await g.tw(o.position,{x:-12},.45,'in');g.scene.remove(o)}
    /* 어디 있지? */
    for(let r=0;r<[0,3,5,2,4][lv-1];r++){const c=nx(),it=[c];for(const x of shuf(used))if(it.length<(lv<=2?2:3)&&!it.some(y=>alike(x,y)))it.push(x);for(const x of cards)if(it.length<2&&!it.includes(x))it.push(x);it.sort(()=>Math.random()-.5);const n=it.length;seen.forEach(s=>s.visible=false);
      const os=await Promise.all(it.map(x=>card(x,n===2?4:2.85,3.6)));os.forEach((o,i)=>{o.it=[o.c.k+'!',cap(o.c.e)+'!'];o.position.set((i-(n-1)/2)*(n===2?4.7:3.35),4.3,.5);g.scene.add(o);g.pop(o,1,.35+i*.07)});await g.wait(.3);
      const en=lv>=3&&r%3===2&&(!M.S||M.S.lang!=='ko'),q=VERB[k]?[c.k+'! 어떤 사진일까?',cap(c.e)+'! Which one?']:[c.k+'! 어디 있을까?',cap(c.e)+'! Where is it?'];
      const VX=window.ML_VOX;if(VX){VX.join('ko',q[0],[c.sk,q[0].slice(c.k.length+2)]);VX.join('en',q[1],[c.se,q[1].slice(c.e.length+2)])}
      await K.ask(g,os,it.indexOf(c),en?['',q[1]]:q,{near:n===2?230:170});gone(g,os.filter(o=>o.c!==c));const R=os[it.indexOf(c)];g.tw(R.position,{x:0,y:4.4,z:1.6},.45);toto.hop(1,.4);await word(g,c);await g.wait(.35);g.tw(R.position,{y:12},.45,'in').then(()=>g.scene.remove(R));await g.wait(.3)}
    /* 본 사진을 줄에 걸고, 제일 좋은 사진 고르기 */
    seen.forEach((o,i)=>{o.visible=true;const n=seen.length,c=n>4?Math.ceil(n/2):n,y=n>4&&i>=c?2.55:5.35,m=n>4&&i>=c?n-c:c,j=n>4&&i>=c?i-c:i,q=Math.min(2.3/o.w,2/o.h);g.tw(o.position,{x:(j-(m-1)/2)*2.5+(y<3?.75:0),y:n>4?y:4.4,z:.4},.6);g.tw(o.scale,{x:q,y:q,z:q},.6);g.wait(.65).then(()=>{o.userData.base=null})});snd.up();await g.wait(.8);
    const f=await g.tap(seen,{near:170,hint:seen[(Math.random()*seen.length)|0],line:['제일 좋은 사진은 뭐야?','Which one do you like best?']});gone(g,seen.filter(o=>o!==f));g.tw(f.position,{x:0,y:4.4,z:.9},.6);g.tw(f.scale,{x:1,y:1,z:1},.6,'back');g.tw(f.rotation,{z:0},.4);await word(g,f.c);
    toto.mood('happy');toto.dance(true);g.joy(new V3(0,5.6,2.4));g.puff('heart',f,{n:10,size:.22,spread:2.2});await K.earn(g,f,toto.head,1);await g.tell('사진 놀이 끝! 정말 잘 봤어!','All done! Great looking!',2)}
});
M.S12={camera,load,pack,card,word,free,gone,find:(n,i)=>(P.packs[n]||[]).find(c=>c.i===i)};
/* ---------- 부모 설정의 사진 출처 ---------- */
const btn=document.getElementById('openPhotoCredit');
if(btn)btn.onclick=async()=>{const m=document.createElement('div');m.className='modal';m.style.zIndex=130;const s=document.createElement('div');s.className='sheet';const h=document.createElement('h3');h.textContent='사진 출처';const p=document.createElement('p');p.className='hint';p.textContent='불러오는 중…';const ul=document.createElement('ul');ul.style.cssText='max-height:55vh;overflow:auto;font-size:14px;line-height:1.5;text-align:left;padding-left:18px;word-break:break-word';const b=document.createElement('button');b.className='btn alt';b.textContent='닫기';b.onclick=()=>m.remove();s.append(h,p,ul,b);m.append(s);document.body.appendChild(m);
  if(!await P.loadCredits()){p.textContent='출처를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.';return}
  p.textContent=`낱말카드 사진 ${P.credits.length}장의 출처와 이용 조건입니다. 크기를 줄이거나 잘라서 썼습니다.`;
  for(const [ko,t,a,l,u,lu] of P.credits){const li=document.createElement('li');li.append(ko+' · ');const link=(txt,url)=>{if(/^https?:\/\//.test(url)){const e=document.createElement('a');e.href=url;e.target='_blank';e.rel='noopener noreferrer';e.textContent=txt;li.append(e)}else li.append(txt)};link(t||'원본',u);li.append(' · '+(a||'작가 정보 없음')+' · ');link(l||'이용 조건',lu);ul.append(li)}};
})();
