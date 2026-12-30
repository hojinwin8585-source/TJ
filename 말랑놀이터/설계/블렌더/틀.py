"""말랑 놀이터 - 블렌더 모델 공용 틀. 위 = +y, 앞 = +z (앱과 같은 방향).
점마다 색 · 거칠기 · 그늘(빛이 덜 드는 곳)을 구워, blend3d.js 에 작게 담는다."""
import bpy,bmesh,math,random,json,base64,struct,sys
import numpy as np
from mathutils import Vector,Matrix,noise,bvhtree
PI=math.pi;T2=2*PI
def lin(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def srgb(c):return 12.92*c if c<=.0031308 else 1.055*c**(1/2.4)-.055
def H(s):s=s.lstrip('#');return tuple(int(s[i:i+2],16)/255 for i in(0,2,4))
def mix(a,b,k):k=max(0,min(1,k));return tuple(x+(y-x)*k for x,y in zip(a,b))
def ramp(l,t):
    if t<=l[0][0]:return l[0][1]
    for(a,c),(b,d)in zip(l,l[1:]):
        if t<=b:return mix(c,d,(t-a)/(b-a))
    return l[-1][1]
def ss(a,b,x):x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)
def nz(p,s=1,o=0):return noise.noise(Vector((p[0]*s+o,p[1]*s+o*1.7,p[2]*s-o)))
def fb(p,s=1,o=0):return nz(p,s,o)+.5*nz(p,s*2.1,o+3)+.25*nz(p,s*4.3,o+7)
def spl(P,t):
    """점들을 지나는 부드러운 선"""
    n=len(P)-1;k=min(int(t*n),n-1);u=t*n-k;g=lambda i:Vector(P[max(0,min(n,i))]);a,b,c,d=g(k-1),g(k),g(k+1),g(k+2)
    return .5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
def sph(n):return[Vector((math.sqrt(1-v*v)*math.cos(i*2.39996),v,math.sqrt(1-v*v)*math.sin(i*2.39996)))for i in range(n)for v in[1-2*(i+.5)/n]]
class Mo:
    def __init__(s):s.v=[];s.c=[];s.r=[];s.f=[]
    def add(s,V,F,col,rough=.5,m=None):
        b=len(s.v)
        for i,p in enumerate(V):
            q=Vector(p);c=col(q,i)if callable(col)else col;s.c.append(c);s.r.append(rough(q,i)if callable(rough)else rough);s.v.append(m@q if m else q)
        s.f+=[tuple(b+i for i in f)for f in F];return s
    def grid(s,nu,nv,fn,col,rough=.5,m=None,wrap=True,caps=True):
        """fn(u 0~1 둘레, t 0~1 길이). 양 끝이 한 점으로 모이면 저절로 막힘"""
        V=[];UV=[]
        for j in range(nv+1):
            for i in range(nu if wrap else nu+1):V.append(Vector(fn(i/nu,j/nv)));UV.append((i/nu,j/nv))
        w=nu if wrap else nu+1;F=[]
        for j in range(nv):
            for i in range(nu):
                a,b=j*w+i,j*w+(i+1)%w;F.append((a,a+w,b+w,b))
        if wrap and caps:
            for j,rv in((0,0),(nv,1)):
                r=[j*w+i for i in range(w)]
                if(V[r[0]]-V[r[w//2]]).length>1e-3:F.append(tuple(r if not rv else r[::-1]))
        C=(lambda p,i:col(p,*UV[i]))if callable(col)else col;R=(lambda p,i:rough(p,*UV[i]))if callable(rough)else rough
        return s.add(V,F,C,R,m)
    def lathe(s,P,nu,nv,col,rough=.5,mod=None,m=None):
        def fn(u,t):
            p=spl([(x,y,0)for x,y in P],t);a=u*T2;r=max(0,p.x);y=p.y
            if mod:r,y=mod(a,t,r,y)
            return(math.cos(a)*r,y,math.sin(a)*r)
        return s.grid(nu,nv,fn,col,rough,m)
    def tube(s,P,rad,nu,nv,col,rough=.5,sec=None,m=None):
        Q=[spl(P,j/nv)for j in range(nv+1)];up=Vector((0,0,1));fr=[]
        for j in range(nv+1):
            d=(Q[min(nv,j+1)]-Q[max(0,j-1)]).normalized();n=(up-d*up.dot(d))
            n=n.normalized()if n.length>1e-4 else d.orthogonal().normalized();up=n;fr.append((n,d.cross(n)))
        def fn(u,t):
            j=round(t*nv);r=rad(t)if callable(rad)else rad;a=u*T2
            if sec:r*=sec(a,t)
            n,b=fr[j];return Q[j]+n*math.cos(a)*r+b*math.sin(a)*r
        return s.grid(nu,nv,fn,col,rough,m)
    def ball(s,p,r,col,rough=.5,nu=12,nv=8,sc=(1,1,1),m=None,mod=None):
        p=Vector(p)
        def fn(u,t):
            th=t*PI;d=Vector((math.sin(th)*math.cos(u*T2),math.cos(th),math.sin(th)*math.sin(u*T2)));k=r*(mod(d)if mod else 1);return p+Vector((d.x*sc[0]*k,d.y*sc[1]*k,d.z*sc[2]*k))
        return s.grid(nu,nv,fn,col,rough,m)
    def leaf(s,p,a,L,W,col,col2=None,lift=.35,droop=.6,fold=.25,nu=4,nv=8,rough=.5,wave=0,tip=1.0,m=None):
        """p 에서 a 쪽으로 뻗는 잎"""
        p=Vector(p);d=Vector((math.cos(a),0,math.sin(a)));q=Vector((-math.sin(a),0,math.cos(a)));col2=col2 or mix(col,(1,1,.8),.35)
        def fn(u,t):
            k=(u-.5)*2;w=W*(math.sin(PI*min(1,t**.8*.97+.03))**.75)*(1-t*.25*tip);return p+d*L*t+q*k*w+Vector((0,L*(lift*math.sin(t*PI*.62)-droop*t*t*.5)+abs(k)*w*fold+(wave*math.sin(t*14+k*2)*abs(k)if wave else 0),0))
        return s.grid(nu,nv,fn,lambda P,u,t:mix(col2,mix(col,(0,.15,0),.08*(1-t)),min(1,abs(u-.5)*3.2)),rough,m,wrap=False)
    def xf(s,m):s.v=[m@p for p in s.v];return s
LOW=0   # 멀리서 작게 보일 때 쓰는 가벼운 모양의 면 수
def ico(n):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1);bm.verts.ensure_lookup_table();V=[v.co.normalized()for v in bm.verts];F=[tuple(v.index for v in f.verts)for f in bm.faces];return V,F
def blob(m,B,c,col,rough=.85,n=5,cells=200,amp=.06,seed=0):
    """공 여러 개를 하나로 이은 덩어리. 겉은 잎 뭉치처럼 오톨도톨. col(점, 도드라짐 0~1, 뭉치 번호)"""
    V,F=ico(n);K=np.array([list(d)for d in sph(cells)]);rn=random.Random(seed);K=K+np.array([[rn.uniform(-1,1)*.35/cells**.5*1.7 for _ in range(3)]for _ in K]);K/=np.linalg.norm(K,axis=1)[:,None];c=Vector(c);P=[];C=[]
    for d in V:
        r=0
        for x,y,z,R in B:
            o=Vector((x,y,z))-c;b=d.dot(o);q=b*b-o.length_squared+R*R
            if q>0:r=max(r,b+math.sqrt(q))
        e=np.linalg.norm(K-np.array(d),axis=1);i=np.argsort(e)[:2];g=max(0,min(1,(e[i[1]]-e[i[0]])*cells**.5/2.2));p=c+d*(r*(1-amp)+amp*g**.6);P.append(p);C.append(col(p,g,int(i[0])))
    m.add(P,F,lambda p,i:C[i],rough);return m
def rot(ax,a):return Matrix.Rotation(a,4,ax)
def mov(*p):return Matrix.Translation(Vector(p))
def scl(x,y=None,z=None):y=x if y is None else y;z=x if z is None else z;return Matrix.Diagonal((x,y,z,1))
def to_bm(mo):
    bm=bmesh.new();c=bm.verts.layers.float_color.new('c');r=bm.verts.layers.float.new('r')
    for p,k,q in zip(mo.v,mo.c,mo.r):v=bm.verts.new(p);v[c]=(*[lin(max(0,min(1,x)))for x in k],1);v[r]=q
    bm.verts.ensure_lookup_table()
    for f in mo.f:
        try:bm.faces.new([bm.verts[i]for i in f])
        except ValueError:pass
    return bm
def run_mod(bm,mods):
    """블렌더 변형(면 줄이기 · 둥근 모서리 · 구멍 파기)을 거침"""
    me=bpy.data.meshes.new('t');bm.to_mesh(me);o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o)
    for k,a in mods:
        q=o.modifiers.new(k,k)
        for n,v in a.items():setattr(q,n,v)
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();b2=bmesh.new();b2.from_mesh(e);o.evaluated_get(dg).to_mesh_clear();bpy.data.objects.remove(o);return b2
DIR=[d for d in sph(96)]
def finish(mo,tris=None,mods=None,ao=.75,dist=.55,weld=1e-4,warm=1.0,ground=False):
    bm=to_bm(mo)
    if weld:bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=weld)
    bmesh.ops.triangulate(bm,faces=bm.faces)
    if mods:bm=run_mod(bm,mods);bmesh.ops.triangulate(bm,faces=bm.faces)
    global LOW
    if tris is None or tris>4200:tris=4200 if tris!=5200 else tris
    if LOW:tris=LOW
    if tris and len(bm.faces)>tris:bm=run_mod(bm,[('DECIMATE',{'ratio':tris/len(bm.faces),'use_collapse_triangulate':True})]);bmesh.ops.triangulate(bm,faces=bm.faces)
    for v in[v for v in bm.verts if not v.link_faces]:bm.verts.remove(v)
    bm.verts.index_update();bm.verts.ensure_lookup_table()
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.normal_update();c=bm.verts.layers.float_color['c'];r=bm.verts.layers.float['r'];vs=[v for v in bm.verts if v.link_faces]
    for i,v in enumerate(vs):v.index=i
    tree=bvhtree.BVHTree.FromBMesh(bm);P=np.array([v.co for v in vs],np.float32);N=np.array([v.normal for v in vs],np.float32);C=np.array([list(v[c])[:3]for v in vs]);R=np.array([v[r]for v in vs]);size=max(P.max(0)-P.min(0));A=np.zeros(len(vs))
    for i,v in enumerate(vs):
        n=v.normal;o=v.co+n*size*.004;hit=0;tot=0
        for d in DIR:
            k=d.dot(n)
            if k<=.05:continue
            tot+=k;h=tree.ray_cast(o,d,size*dist)
            if h[0]is not None:hit+=k*(1-.6*h[3]/(size*dist))
            elif ground and d.y<0 and o.y-P[:,1].min()<-d.y*size*dist:hit+=k*.6
        A[i]=1-hit/max(tot,1e-6)
    # 옆 점과 나눠 그늘을 부드럽게
    for _ in range(2):
        B=A.copy()
        for i,v in enumerate(vs):
            q=[A[e.other_vert(v).index]for e in v.link_edges if e.other_vert(v).link_faces];B[i]=A[i]*.5+.5*sum(q)/len(q)if q else A[i]
        A=B
    k=(1-ao)+ao*A;k=np.clip(k,0,1)[:,None]
    # 그늘은 까맣게가 아니라 제 색으로 진하게(빛이 물드는 느낌)
    C=np.clip(C,0,1);deep=C**(1+.55*warm);C=C*k+deep*(1-k)*.55*k
    I=np.array([[l.vert.index for l in f.loops]for f in bm.faces],np.uint32);return P,N,np.clip(C,0,1),R,I
def pack(name,d,out,fit=None):
    P,N,C,R,I=d
    if fit:
        lo,hi=P.min(0),P.max(0);k=fit[3]/max(hi-lo);P=(P-(lo+hi)/2)*k+np.array(fit[:3])
    lo,hi=P.min(0),P.max(0);sp=max(float(max(hi-lo)),1e-6);q=np.round((P-lo)/sp*65535).astype(np.uint16);assert len(P)<65536,name
    n=np.round(np.clip(N,-1,1)*127).astype(np.int8);sr=np.where(C<=.0031308,C*12.92,1.055*np.maximum(C,1e-9)**(1/2.4)-.055);c=np.round(np.clip(sr,0,1)*255).astype(np.uint8);r=np.round(np.clip(R,0,1)*255).astype(np.uint8)
    raw=b''.join([q.T.tobytes(),n.T.tobytes(),c.T.tobytes(),r.tobytes(),I.astype(np.uint16).tobytes()])
    out[name]={'v':len(P),'f':len(I),'o':[round(float(x),4)for x in lo],'s':round(sp,5),'d':base64.b64encode(raw).decode()}
    print(f'{name:12s} 점 {len(P):5d} 면 {len(I):5d} {len(raw)//1024}KB',flush=True)
