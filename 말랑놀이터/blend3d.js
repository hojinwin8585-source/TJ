/* 말랑 놀이터 — 블렌더로 만든 모양 불러오기(ML.BL). 모양은 bl-*.js 에 있고, 만드는 법은 설계/블렌더.
   점마다 색 · 거칠기 · 그늘이 구워져 있어서 그림 파일 없이도 진짜처럼 보입니다. 없는 모양은 원래 것을 그대로 씁니다. 이름 뒤에 ~ 가 붙은 것은 작게 보일 때 쓰는 가벼운 모양. */
(()=>{'use strict';
const M=window.ML,D=window.MLBL||{},T=M&&M.T3,C=M&&M.C3,K=M&&M.PT;if(!T||!C||!K)return;
const {TH}=T,LIN=new Uint16Array(256);for(let i=0;i<256;i++){const c=i/255;LIN[i]=Math.round((c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4))*65535)}
const geo=k=>T.geo('bl_'+k,()=>{const d=D[k],b=atob(d.d),n=d.v,U=new Uint8Array(b.length);for(let i=0;i<U.length;i++)U[i]=b.charCodeAt(i);
  const V=new DataView(U.buffer),P=new Float32Array(n*3),N=new Int8Array(n*3),c=new Uint16Array(n*3),r=new Uint8Array(n),q=d.s/65535;let o=0;
  for(let a=0;a<3;a++)for(let i=0;i<n;i++,o+=2)P[i*3+a]=d.o[a]+V.getUint16(o,true)*q;for(let a=0;a<3;a++)for(let i=0;i<n;i++)N[i*3+a]=V.getInt8(o++);for(let a=0;a<3;a++)for(let i=0;i<n;i++)c[i*3+a]=LIN[U[o++]];for(let i=0;i<n;i++)r[i]=U[o++];
  const ix=new Uint16Array(d.f*3);for(let i=0;i<ix.length;i++,o+=2)ix[i]=V.getUint16(o,true);
  const G=new TH.BufferGeometry();G.setAttribute('position',new TH.BufferAttribute(P,3));G.setAttribute('normal',new TH.BufferAttribute(N,3,true));G.setAttribute('color',new TH.BufferAttribute(c,3,true));G.setAttribute('rgh',new TH.BufferAttribute(r,1,true));G.setAttribute('uv',new TH.BufferAttribute(new Float32Array(n*2),2));G.setIndex(new TH.BufferAttribute(ix,1));return G});
const MT=new Map(),mat=(tint='#FFFFFF')=>{let m=MT.get(tint);if(m)return m;m=new TH.MeshStandardMaterial({color:tint,vertexColors:true,roughness:1,metalness:0,envMapIntensity:.85,side:TH.DoubleSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float rgh;varying float vRgh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRgh=rgh;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRgh;').replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.05,roughness*vRgh);').replace('#include <opaque_fragment>','float rimF=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);outgoingLight+=diffuseColor.rgb*rimF*.3;\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'blend';m.userData.bl=1;MT.set(tint,m);return m};
const has=k=>!!D[k]&&!M.__noBlend;
/* 모양 하나. o: tint 물들일 색 · to 붙일 곳 · p 자리 · s 크기 · r 돌림 */
function mesh(k,o={}){const m=new TH.Mesh(geo(k),mat(o.tint));m.castShadow=o.cast!==false;m.receiveShadow=true;if(o.p)m.position.set(...o.p);if(o.r)m.rotation.set(...o.r);if(o.s!=null)Array.isArray(o.s)?m.scale.set(...o.s):m.scale.setScalar(o.s);if(o.to)o.to.add(m);return m}
const FACE={bread:o=>C.face(o,.02,.42,1.3),cookie:o=>C.face(o,.02,.135,1.1)};
const make=(k,lo)=>{const o=new TH.Group();mesh(lo&&D[k+'~']?k+'~':k,{to:o});if(FACE[k])FACE[k](o);return o};
/* 지금 있는 재료와 물건을 바꿔 끼움 */
for(const k in K.FOOD){const f=K.FOOD[k][5];K.FOOD[k][5]=lo=>has(k)?make(k,lo):f()}
for(const k of['apple','orange','strawberry','banana','grapes','watermelon','tomato']){const f=C.THING[k];C.THING[k]=(...a)=>{if(!has(k))return f(...a);const o=make(k);if(C.NM[k])o.userData.nm=C.NM[k];return o}}
if(M.S7&&M.S7.food){const f=M.S7.food;M.S7.food=(k,...a)=>has(k)&&/^(carrot|corn|fish)$/.test(k)?make(k):f(k,...a)}
const LT=new Map(),lite=c=>{let v=LT.get(c);if(!v){v='#'+new TH.Color(c).lerp(new TH.Color('#FFFFFF'),.22).getHexString();LT.set(c,v)}return v};
M.BL={has,mesh,make,mat,geo,lite};
})();
