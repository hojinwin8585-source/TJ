/* 말랑 놀이터 — 풍성한 풀밭 꾸미기(ML.BG.lush). 덤불, 풀, 들꽃, 버섯, 돌, 나비로 바깥 장면의 앞과 뒤를 채웁니다.
   하나하나 적은 면으로 만들고 한 덩어리로 합쳐(bake) 태블릿에서도 가볍습니다. 놀이에 쓰는 가운데 자리는 비워 둡니다. */
(()=>{
'use strict';
const M=window.ML,T=M&&M.T3,C=M&&M.C3,B=M&&M.BG,K=M&&M.PT;if(!T||!C||!B||!K)return;
const {S,clay,TH,snd,tex}=T,PI=Math.PI;
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const PET=()=>T.geo('lpet',()=>new TH.SphereGeometry(1,8,6)),PUF=()=>T.geo('lpuf',()=>new TH.SphereGeometry(1,14,10)),BLD=()=>T.geo('lbld',()=>{const q=new TH.ConeGeometry(.07,1,5);q.translate(0,.5,0);return q}),STM=()=>T.geo('lstm',()=>{const q=new TH.CylinderGeometry(.025,.035,1,5);q.translate(0,.5,0);return q}),CAPG=()=>T.geo('lcap',()=>new TH.SphereGeometry(1,14,7,0,PI*2,0,PI/2));
const m=(q,c,p,o)=>T.mesh(q(),typeof c==='string'?clay(c,{rough:.9}):c,p,Object.assign({cast:false},o));
const tuft=(to,r,x,z,k,cs)=>{for(let i=0;i<6;i++){const a=(i-2.5)*.24+(r()-.5)*.2;m(BLD,cs[i%cs.length],[x+(i-2.5)*.07*k,0,z+(r()-.5)*.16*k],{to,r:[(r()-.5)*.5,0,-a],s:[k,(.45+r()*.45)*k,k]})}};
const bloom=(to,r,x,z,k,c,stem)=>{const h=(.42+r()*.45)*k,l=(r()-.5)*.25;m(STM,stem,[x,0,z],{to,s:[k,h,k],r:[0,0,l]});const X=x-Math.sin(l)*h,Y=Math.cos(l)*h,n=5+(r()*2|0);for(let i=0;i<n;i++){const a=i/n*PI*2;m(PET,c,[X+Math.cos(a)*.13*k,Y+Math.sin(a)*.09*k,z+.03+Math.sin(a)*-.08*k],{to,s:[.1*k,.09*k,.05*k]})}m(PET,'#FBD35E',[X,Y,z+.07*k],{to,s:.07*k})};
const bush=(to,r,x,z,k,cs,dot)=>{[[0,.55,0,.8],[-.72,.36,.06,.56],[.74,.38,.02,.6],[-.3,.9,-.05,.52],[.36,.92,-.05,.5]].forEach(([a,b,c,q],i)=>m(PUF,cs[i%cs.length],[x+a*k,b*k,z+c*k],{to,s:[q*k,q*.92*k,q*.8*k],cast:i<3}));if(dot)for(let i=0;i<9;i++){const a=r()*PI*2,b=r()*.9,X=Math.cos(a)*b,Y=.55+Math.sin(a)*b*.55;m(PET,dot[i%dot.length],[x+X*k,Math.max(.2,Y)*k,z+(.82-b*.3)*k],{to,s:[.12*k,.12*k,.07*k]});m(PET,'#FFF6CF',[x+X*k,Math.max(.2,Y)*k,z+(.89-b*.3)*k],{to,s:.045*k})}};
const shroom=(to,r,x,z,k,c)=>{m(PET,'#FFF3E0',[x,.2*k,z],{to,s:[.13*k,.24*k,.13*k]});m(CAPG,c,[x,.32*k,z],{to,s:[.36*k,.32*k,.36*k],cast:true});for(const[a,b]of[[-.12,.24],[.14,.2],[.02,.3]])m(PET,'#FFFDF6',[x+a*k,.32*k+b*k*.86,z+.2*k],{to,s:[.06*k,.05*k,.035*k]})};
const rock=(to,r,x,z,k,c)=>{m(PUF,c,[x,.16*k,z],{to,s:[.55*k,.36*k,.4*k],cast:true});m(PUF,c,[x+.5*k,.08*k,z+.12*k],{to,s:[.3*k,.2*k,.24*k]})};
const drift=(to,r,x,z,k)=>{m(PUF,'#FFFFFF',[x,0,z],{to,s:[1.3*k,.42*k,.7*k]});m(PUF,'#EEF5FD',[x+.9*k,0,z+.1],{to,s:[.8*k,.28*k,.5*k]})};
const PALS={
  meadow:{g:['#8DC96F','#A5D77F','#74B863'],b:['#8CCB7C','#7ABF72','#A0D88A'],f:['#F78DB8','#FFFFFF','#B79BEB','#FBC93F','#F79A6E','#8CC1F0'],dot:['#F78DB8','#FFFFFF','#FBD35E'],cap:'#EE7770',rock:'#CBC3D3',stem:'#79B85F'},
  savanna:{g:['#D9B85A','#E7CB74','#BFA548'],b:['#B5C268','#9DB25A','#C9CC7A'],f:['#F6A04A','#FFF3C4','#EE7C77','#FBD35E'],dot:['#F6A04A','#FFF3C4','#EE7C77'],cap:null,rock:'#D3AE86',stem:'#A9A24E'},
  night:{g:['#8FA6D8','#A5B8E6','#7E90CB'],b:['#8E9BE0','#7C87D0','#A6B0EC'],f:['#F7A3C6','#FFF3C4','#C3A2F5','#8FD0F5'],dot:['#FFF3C4','#F7A3C6','#C3A2F5'],cap:'#C3A2F5',rock:'#B9B0D8',stem:'#7E8FC4'},
  snow:{g:['#DCEBF7','#C9DEF2'],b:['#EAF3FC','#FFFFFF','#DCEAF8'],f:null,dot:['#EE7770','#EE7770'],cap:null,rock:'#C8D6E8',stem:'#fff'}
};
/* 살아 움직이는 나비. 콕 하면 한 바퀴 날아요 */
function fly(g,x,y,z,c,to){const o=S.group([x,y,z],to||g.scene),w=[-1,1].map(s=>{const q=S.group([0,0,0],o);m(PET,c,[.17*s,.07,0],{to:q,s:[.18,.15,.02]});m(PET,'#FFFDF4',[.13*s,-.09,.005],{to:q,s:[.11,.1,.02]});return q});m(PET,'#6A5560',[0,0,.01],{to:o,s:[.03,.16,.03]});const p=x*1.7+z;let k=1;o.userData.mid=[0,0,0];
  g.upd.add((dt,t)=>{const f=Math.sin(t*13+p)*.95;w[0].rotation.y=f;w[1].rotation.y=-f;o.position.set(x+Math.sin(t*.45+p)*1.5*k,y+Math.sin(t*1.1+p)*.45*k,z+Math.cos(t*.5+p)*.6);o.rotation.z=Math.sin(t*.9+p)*.3});g.react(o,()=>{[1047,1319,1568].forEach((h,i)=>M.tone(h,.18,'sine',.07,i*.06));g.puff('spark',o,{n:5,size:.13,spread:.4});k=1.7;g.wait(1.6).then(()=>{k=1})});return o}
/* o: x0,x1 좌우 · back [z앞,z뒤] · front [z뒤,z앞] · kind · seed · n 촘촘함 · hole [[x0,x1]…] 비울 곳 · fly 나비 수 */
B.lush=(g,o={})=>{const P=PALS[o.kind||'meadow'],r=rng(o.seed||7),x0=o.x0==null?-11:o.x0,x1=o.x1==null?11:o.x1,L=x1-x0,q=S.group([0,0,0],o.to||g.scene),n=o.n||1,hole=x=>(o.hole||[]).some(h=>x>h[0]&&x<h[1]),snow=o.kind==='snow';
  if(o.back){const [za,zb]=o.back,N=Math.round(L/2.3*n);for(let i=0;i<N;i++){const x=x0+(i+.5+(r()-.5)*.5)*L/N,z=zb+(r()*.5)*(za-zb);if(hole(x))continue;snow&&i%2?drift(q,r,x,z,1+r()*.6):bush(q,r,x,z,(.85+r()*.55)*(o.k||1),P.b.slice(i%2),i%3===2?null:P.dot)}
    for(let i=0;i<L*1.5*n;i++){const x=x0+r()*L,z=za-(r()*.7)*(za-zb)*.6;if(hole(x))continue;if(P.f&&i%5<3)bloom(q,r,x,z+.4,1.15+r()*.5,P.f[(i+(r()*3|0))%P.f.length],P.stem);else tuft(q,r,x,z+.4,.9+r()*.5,P.g)}
    if(P.cap)for(let i=0;i<L/7;i++){const x=x0+r()*L;if(!hole(x)){shroom(q,r,x,za+.2,1+r()*.6,P.cap);shroom(q,r,x+.5,za+.35,.65,P.cap)}}for(let i=0;i<L/6;i++){const x=x0+r()*L;if(!hole(x))rock(q,r,x,za+.1,.8+r()*.6,P.rock)}}
  if(o.front){const [za,zb]=o.front;for(let i=0;i<L*1.3*n;i++){const x=x0+r()*L,z=za+r()*(zb-za);if(hole(x)||(o.fhole||[]).some(h=>x>h[0]&&x<h[1]))continue;if(P.f&&i%2)bloom(q,r,x,z,.95+r()*.35,P.f[(i+(r()*3|0))%P.f.length],P.stem);else snow?i%5||drift(q,r,x,z,.5+r()*.3):tuft(q,r,x,z,.8+r()*.35,P.g)}}
  if(o.turf!==false){const t=tex('turf'+(snow?1:o.kind==='savanna'?2:0),512,512,(x,w,h)=>{const e=rng(31);x.lineCap='round';for(let i=0;i<620;i++){const X=e()*w,Y=e()*h,l=6+e()*13;x.strokeStyle=snow?(i%3?'rgba(255,255,255,.8)':'rgba(150,185,225,.22)'):o.kind==='savanna'?(i%2?'rgba(255,240,170,.4)':'rgba(170,125,40,.2)'):(i%2?'rgba(255,255,205,.42)':'rgba(70,140,60,.2)');x.lineWidth=2+e()*1.6;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+(e()-.5)*4,Y-l*.6,X+(e()-.5)*10,Y-l);x.stroke()}if(!snow)for(let i=0;i<26;i++){x.fillStyle=['rgba(255,255,255,.8)','rgba(255,214,120,.8)','rgba(247,160,195,.7)'][i%3];x.beginPath();x.arc(e()*w,e()*h,2.6,0,7);x.fill()}},1,1);const tt=t.clone();tt.wrapS=tt.wrapT=TH.RepeatWrapping;tt.repeat.set(L/4.2+4,7);tt.needsUpdate=true;const z0=o.turf||[-9,10],u=new TH.Mesh(new TH.PlaneGeometry(L+16,z0[1]-z0[0]),new TH.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false,toneMapped:false}));u.rotation.x=-PI/2;u.position.set((x0+x1)/2,.012,(z0[0]+z0[1])/2);u.renderOrder=-1;u.userData.ghost=1;(o.to||g.scene).add(u)}
  K.bake(q);const c=['#F78DB8','#8CC1F0','#FBC93F','#B79BEB'];for(let i=0;i<(o.fly||0);i++)fly(g,x0+(i+.5)*L/o.fly,2.6+(i%3)*1.1,-1.6+(i%2)*1.2,c[i%4],o.flyTo);return q};
B.L={tuft,bloom,bush,shroom,rock,drift,fly,m,PET,PUF,PALS,rng};
})();
