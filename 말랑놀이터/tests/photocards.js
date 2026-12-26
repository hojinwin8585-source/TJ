// 사진 낱말카드 자료 검사: 모든 묶음의 사진·소리·출처. node tests/photocards.js  (브라우저에서 여는 확인은 play3d.js photo3d)
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..','photos');let bad=0;const ok=(n,c,x='')=>{console.log((c?'통과 ':'실패 ')+n+' '+x);if(!c)bad++};
let index=[],covers={},credits=[];const packs={},ML={PHOTO:{put:(n,l)=>packs[n]=l,cover:(i,c)=>{index=i;covers=c},credit:l=>credits=l}};
for(const f of fs.readdirSync(D))new Function('ML',fs.readFileSync(path.join(D,f),'utf8'))(ML);
ok('주제마다 대표 사진',index.length>=20&&index.every(q=>covers[q[0]]),index.length);
const miss=[],bi=[],bs=[],bw=[];let n=0;
for(const [k,,,c] of index){let m=0;for(let j=1;j<=Math.ceil(c/8);j++){const l=packs[k+j];if(!l){miss.push(k+j);continue}m+=l.length;for(const q of l){n++;const b=Buffer.from(q.p,'base64');if(b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP'||b.readUInt32LE(4)+8>b.length||!(q.a>.3&&q.a<2.4))bi.push(q.k);
  if(!/[가-힣]/.test(q.k)||!/^[A-Za-z][A-Za-z' .-]*$/.test(q.e))bw.push(q.k+'/'+q.e);for(const s of['sk','se'])if(q[s]){const a=Buffer.from(q[s],'base64');if(a.length<1200||!(a.toString('latin1',0,3)==='ID3'||a[0]===255))bs.push(q.k)}}}if(m!==c)miss.push(k+' 수')}
ok('묶음이 모두 있음',!miss.length,miss.join());ok('사진 파일',!bi.length,n+'장 '+bi.join());ok('소리 파일',!bs.length,bs.join());ok('낱말',!bw.length,bw.join());
const nc=credits.filter(c=>!c[3]||!/^https?:/.test(c[4]));ok('사진마다 출처와 이용 조건',credits.length>500&&!nc.length,credits.length+' '+nc.slice(0,5).map(c=>c[0]).join());
process.exit(bad?1:0);
