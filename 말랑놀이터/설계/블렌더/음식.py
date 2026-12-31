"""과일 · 채소 · 고기 · 생선 · 빵"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json
from 틀 import *
GR=H('#5E9E3E');GD=H('#3F7F2E');BR=H('#7A5638')
def stem(m,P,r=.035,c=BR,n=6,k=8):m.tube(P,lambda t:r*(1.25-.5*t+.45*ss(.85,1,t)),n,k,lambda p,u,t:mix(c,(.92,.82,.6),.35*ss(.75,1,t)+.12*math.sin(u*T2*3)),.8)
def star(m,y,n,L,W,r0=.02,col=GR,lift=.18,droop=.5,off=0,curl=0):
    for i in range(n):a=i/n*T2+off+.12*math.sin(i*5);m.leaf((math.cos(a)*r0,y,math.sin(a)*r0),a,L*(.88+.2*((i*7)%5)/5),W,col,None,lift+curl*(i%2),droop,.22,4,7,.55)
def apple():
    m=Mo();P=[(0,-.4),(.12,-.44),(.26,-.47),(.42,-.37),(.53,-.12),(.55,.12),(.47,.33),(.32,.42),(.16,.4),(.06,.33),(0,.3)]
    def mod(a,t,r,y):k=1-t;return r*(1+.035*math.cos(5*a)*k),y-.045*math.cos(5*a)*ss(.5,1,k)*ss(.02,.16,r)
    def col(p,u,t):
        a=u*T2;s=nz((math.cos(a)*5,p.y*.7,math.sin(a)*5));s2=nz((math.cos(a)*16,p.y*1.2,math.sin(a)*16),1,4)
        c=mix(H('#D6202C'),H('#F2705A'),.55*ss(-.1,.5,s)+.3*ss(0,.5,s2));c=mix(c,H('#F5CF6A'),.8*ss(.32,.42,p.y)*ss(.3,.05,math.hypot(p.x,p.z)))
        c=mix(c,H('#F3C063'),.35*ss(-.36,-.47,p.y));return mix(c,(1,.93,.8),.55 if nz(p,26)>.52 else 0)
    m.lathe(P,44,30,col,.26,mod);stem(m,[(0,.28,0),(.01,.42,0),(.05,.56,.01),(.1,.66,.02)],.028);m.leaf((.04,.5,.01),.35,.42,.15,GR,None,.5,.5,.3);return finish(m)
def orange():
    m=Mo();D=sph(420)
    def col(p,u,t):return mix(mix(H('#F58A1E'),H('#FBA63C'),.5+.8*nz(p,3)),H('#D96F10'),.32*ss(.25,.6,abs(nz(p,24))))
    m.ball((0,0,0),.52,col,.42,44,30,(1,.94,1),mod=lambda d:1-.012*ss(.1,.5,nz(d,15))-.09*math.exp(-((1-d.y)/.018))-.03*math.exp(-((1+d.y)/.01)))
    for i in range(5):a=i/5*T2;m.ball((math.cos(a)*.05,.452,math.sin(a)*.05),.05,GD,.6,6,4,(1,.4,1))
    m.ball((0,.468,0),.036,H('#B9A36A'),.8,6,4);m.leaf((.02,.47,0),.3,.46,.15,GR,None,.5,.45,.28);return finish(m)
TR={'berry':2600}
def strawberry(part=None):
    m=Mo();P=[(0,.35),(.09,.385),(.2,.36),(.3,.26),(.345,.1),(.325,-.08),(.265,-.25),(.18,-.4),(.095,-.5),(.035,-.545),(0,-.55)]
    sd=[];n=15
    for j in range(1,n):   # 씨: 비스듬히 엇갈린 줄, 끝으로 갈수록 촘촘
        t=.27+.7*(j-.5)/n;r=spl(P,t).x;c=max(4,int(round(T2*r/.128)))
        for i in range(c):sd.append(((i+(j%2)*.5+.13*math.sin(i*3+j*5))/c%1,t))
    def body(u,t):
        q=spl(P,t);a=u*T2;k=1+.035*math.cos(3*a+.6)*ss(0,.3,t)*ss(1,.7,t)+.02*math.cos(2*a);return Vector((math.cos(a)*q.x*k*1.02+.03*ss(.3,1,t)**2,q.y,math.sin(a)*q.x*k*.95))
    S=[body(*x)for x in sd];ax=lambda p:Vector((p.x,(p.y-.05)*.55,p.z)).normalized()
    def near(p):return min((p-s).length for s in S)
    def fn(u,t):p=body(u,t);return p-ax(p)*.013*math.exp(-(near(p)/.034)**2)
    def col(p,u,t):
        c=mix(H('#E3182B'),H('#F0323A'),.5+.7*nz(p,3));c=mix(c,H('#FBD9B8'),.85*ss(.3,.385,p.y)+.12*ss(.1,.3,p.y));c=mix(c,H('#C10F22'),.35*ss(-.2,-.5,p.y));return mix(c,H('#B00E20'),.35*math.exp(-(near(p)/.034)**2))
    if part!='calyx':m.grid(60,48,fn,col,.2)
    for s in S:
        if part=='calyx':break
        d=ax(s);up=(Vector((0,1,0))-d*d.y).normalized();q=d.cross(up);b=s-d*.009
        V=[b+up*.024,b+q*.0115-up*.004,b-up*.017,b-q*.0115-up*.004,b+d*.011];m.add(V,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],H('#F3C95C'),.35)
    for i in range(10):
        if part=='berry':break
        a=i/10*T2+.1*math.sin(i*5);k=i%2;m.leaf((math.cos(a)*.02,.385+.012*k,math.sin(a)*.02),a,(.33 if k else .29)*(.93+.14*((i*7)%5)/5),.075,H('#4E9A34'),H('#8CC95A'),.34 if k else .2,.95 if k else .8,.12,4,8,.55)
    if part!='berry':stem(m,[(0,.37,0),(.01,.47,0),(.05,.56,.01),(.1,.61,.02)],.022,H('#7DB24E'))
    d=finish(m,tris=TR.get(part,5200))
    if part in('berry','calyx'):   # 온전한 딸기와 자리가 딱 맞게
        R=strawberry('all')[0];lo,hi=R.min(0),R.max(0);f=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/크기.json'))['strawberry'];d=((d[0]-(lo+hi)/2)*(f[3]/max(hi-lo))+np.array(f[:3]),)+tuple(d[1:])
    return d
def sprig():
    """허브 한 줄기: 바닥 0 에서 위로"""
    m=Mo();g=H('#4F8A45');P=[(0,0,0),(.03,.3,.01),(-.02,.62,.03),(.05,.95,0)];m.tube(P,lambda t:.016*(1.2-t),5,10,H('#7A8F4A'),.7)
    for i in range(17):
        t=.14+.86*i/17;q=spl(P,t);a=i*2.4;L=.2*(1-.55*t)+.05
        m.leaf(q,a,L,.034,mix(g,H('#8CBF6A'),(i%3)/3),None,1.1,.25,.2,2,4,.6)
    return finish(m,tris=700,ao=.5)
def blueberry():
    m=Mo();m.lathe([(0,-.45),(.25,-.42),(.46,-.2),(.5,.02),(.42,.27),(.24,.4),(.17,.41),(.13,.34),(0,.32)],20,14,lambda p,u,t:mix(mix(H('#33407E'),H('#6C7FC0'),.45+.8*nz(p,3)),H('#232B58'),.8*ss(.9,.97,t)),.5,lambda a,t,r,y:(r,y+.035*max(0,math.cos(5*a))*(.12<r<.26 and y>.3)));return finish(m,tris=420)
def berryup():
    """케이크 위에 세우는 딸기: 꼭지를 떼고 뾰족한 쪽이 위. 바닥이 0, 키 1"""
    P,N,C,R,I=strawberry('berry');P=P.copy();N=N.copy();P[:,1:]*=-1;N[:,1:]*=-1;lo,hi=P.min(0),P.max(0);k=1/(hi[1]-lo[1]);P=(P-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]))*k;return P,N,C,R,I
def berryhalf():
    """반으로 자른 딸기: 자른 면이 +y, 뾰족한 쪽이 +x"""
    m=Mo();P=[(0,.35),(.09,.385),(.2,.36),(.3,.26),(.345,.1),(.325,-.08),(.265,-.25),(.18,-.4),(.095,-.5),(.035,-.545),(0,-.55)]
    def q(t):e=spl(P,t);return e.x,e.y
    m.grid(12,14,lambda u,t:(lambda a,x:(-x[1],-abs(math.sin(a))*x[0]*.72,math.cos(a)*x[0]))(PI*u,q(t)),lambda p,u,t:mix(mix(H('#E3182B'),H('#F0323A'),.5+.7*nz(p,3)),H('#FBD9B8'),.8*ss(-.3,-.385,p.x)),.2,wrap=False)
    for j in range(1,10):
        t=.27+.7*(j-.5)/10;x,y=q(t)
        for i in range(1,6):
            a=PI*(i+(j%2)*.5-.25)/6;n=Vector((.1,-math.sin(a),math.cos(a))).normalized();b=Vector((-y,-math.sin(a)*x*.72,math.cos(a)*x));k=n.cross(Vector((1,0,0))).normalized();m.add([b+Vector((.022,0,0)),b+k*.011,b-Vector((.016,0,0)),b-k*.011,b+n*.01],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],H('#F3C95C'),.35)
    O=[q(i/30)for i in range(31)]
    def edge(u):
        k=(u*2 if u<.5 else 2-u*2)*30;i=min(29,int(k));w=k-i;x=O[i][0]+(O[i+1][0]-O[i][0])*w;y=O[i][1]+(O[i+1][1]-O[i][1])*w;return -y,x*(1 if u<.5 else -1)
    def cf(p,u,t):
        c=ramp([(0,H('#FFF3EA')),(.16,H('#FCE3D8')),(.3,H('#F9B7AE')),(.42,H('#FBD9CF')),(.55,H('#F58A84')),(.8,H('#EC4650')),(.93,H('#DE2432')),(1,H('#C9142A'))],t);return mix(c,H('#FFEDE4'),.55*max(0,math.cos(u*T2*17))**4*ss(.3,.5,t)*ss(.97,.75,t))
    m.grid(68,9,lambda u,t:(lambda e:(e[0]*t+.05*(1-t)*0,.004+.012*(1-t*t)-.02*math.exp(-(t/.1)**2),e[1]*t))(edge(u)),cf,.22)
    P2,N,C,R,I=finish(m,tris=5200,ao=.4);lo,hi=P2.min(0),P2.max(0);k=1/(hi[0]-lo[0]);P2=(P2-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]))*k;return P2,N,C,R,I
def banana():
    m=Mo();P=[(-.8,.2,0),(-.72,.08,0),(-.5,-.17,0),(-.15,-.35,0),(.22,-.34,0),(.55,-.12,0),(.72,.16,0),(.77,.36,0),(.79,.5,0)]
    R=lambda t:ramp([(0,(.05,)),(.03,(.075,)),(.1,(.13,)),(.3,(.19,)),(.65,(.185,)),(.8,(.13,)),(.88,(.07,)),(1,(.065,))],t)[0]
    def col(p,u,t):
        c=mix(H('#F9D23C'),H('#FCE27A'),.5+.5*nz(p,3));e=abs(math.cos(u*T2*2.5));c=mix(c,H('#D9A928'),.35*ss(.93,1,e));c=mix(c,H('#A9B84A'),.7*ss(.8,.93,t)+.55*ss(.1,.03,t));c=mix(c,H('#4C3826'),ss(.045,.02,t)+ss(.965,.99,t))
        return mix(c,H('#8A5A2A'),.8*ss(.42,.5,nz(p,11,2)))
    m.tube(P,R,20,40,col,.46,lambda a,t:1+.045*math.cos(5*a));return finish(m)
def grapes():
    m=Mo();random.seed(3);B=[]
    for i in range(400):
        y=random.uniform(-.62,.42);w=.36*ss(-.72,.1,y)+.05;a=random.random()*T2;r=w*random.random()**.4;p=Vector((math.cos(a)*r,y,math.sin(a)*r*.92))
        if all((p-q).length>.198 for q in B):B.append(p)
    for i,p in enumerate(B):
        c=mix(H('#5B2E86'),H('#8B4FB4'),random.random());m.ball(p,.128,lambda q,u,t,c=c:mix(c,H('#C9A8E2'),.42*ss(.35,.05,t)+.15*max(0,nz(q,9))),.24,11,8,(1,1.08,1))
    stem(m,[(0,.35,0),(0,.55,0),(.02,.7,0),(.14,.76,0)],.03);
    for a,L in((.25,.52),(2.9,.42)):
        for k in(-.55,0,.55):m.leaf((0,.55,.02),a+k,L*(1 if k==0 else .75),.17,GR,None,.3,.75,.2,4,7)
    return finish(m,ao=.85)
def watermelon():
    m=Mo()
    def col(p,u,t):
        a=u*T2;w=.09*nz((p.y*5,a*2.2,0))+.05*nz((p.y*13,a*5,2));k=abs(((u+w*.55)*10)%1-.5)*2;c=mix(H('#7FBF5A'),H('#A8D67A'),.5+.8*nz(p,7));d=mix(H('#1F5E30'),H('#2F7A3C'),.5+nz(p,9));c=mix(d,c,ss(.36,.52,k+.12*nz(p,14)));return mix(c,H('#C9DE94'),.5*ss(.96,1,abs(math.cos(PI*t))))
    m.ball((0,0,0),.62,col,.3,72,40,(1,.98,1),mod=lambda d:1-.04*math.exp(-(1-d.y)/.01));stem(m,[(0,.58,0),(.02,.7,0),(.1,.78,.02),(.2,.75,.05)],.03,H('#8FA85A'));return finish(m)
def tomato():
    m=Mo();P=[(0,-.4),(.14,-.41),(.34,-.33),(.49,-.08),(.5,.1),(.41,.29),(.25,.37),(.1,.34),(0,.31)]
    def col(p,u,t):a=u*T2;return mix(mix(H('#DE2B20'),H('#F0563C'),.5+.7*nz((math.cos(a)*3,p.y,math.sin(a)*3))),H('#F2A24A'),.5*ss(.22,.06,math.hypot(p.x,p.z))*(p.y>0))
    m.lathe(P,40,24,col,.16,lambda a,t,r,y:(r*(1+.03*math.cos(6*a+.4)*ss(.2,.9,t)),y));star(m,.335,6,.34,.075,.02,GR,.45,.85,.3,.15);stem(m,[(0,.32,0),(.01,.42,0),(.05,.49,.01)],.03,GR);return finish(m)
def lemon():
    m=Mo()
    def fn(u,t):
        x=-1+2*t;a=u*T2;r=.43*(max(0,1-abs(x/.86)**2.3)**.55 if abs(x)<.86 else 0);n=.085*(max(0,1-(abs(x)-.0)**6))**.5;r=max(r,n*(1 if abs(x)>.7 else 0));r*=1+.018*nz((x*9,math.cos(a)*4,math.sin(a)*4),1.6);return(x*.72,math.cos(a)*r,math.sin(a)*r)
    m.grid(32,40,fn,lambda p,u,t:mix(mix(H('#F9D51E'),H('#FDE964'),.5+.8*nz(p,4)),H('#A9B84A'),.6*ss(.95,1,t)+.35*ss(.06,0,t)),.36);m.leaf((.62,.06,0),1.1,.46,.16,GR,None,.5,.4,.28);return finish(m,ao=.6)
def pineapple():
    m=Mo();nu,nv=64,40
    def cell(u,t):a=u*8+t*5;b=u*8-t*5;x=abs((a%1)-.5)*2;y=abs((b%1)-.5)*2;return max(x,y)
    def rr(t):return .47*math.sin(PI*(.1+.82*t))**.55
    def fn(u,t):r=rr(t)*(1+.11*(1-cell(u,t)**2.5)) if 0<t<1 else .12;a=u*T2;return(math.cos(a)*r,-.62+1.24*t,math.sin(a)*r)
    m.grid(nu,nv,fn,lambda p,u,t:ramp([(0,H('#8A5A1E')),(.18,H('#F7C23A')),(.55,H('#F0A32A')),(.85,H('#C67A1E')),(1,H('#7E5A22'))],cell(u,t)),.5)
    for i in range(30):
        a=i*2.4;k=i/30;L=.78-.34*k;m.leaf((math.cos(a)*.1*(1-k*.7),.56+.08*k,math.sin(a)*.1*(1-k*.7)),a,L*(.72-.62*k)+.06,.075,mix(GD,H('#79B457'),k),H('#B4D48A'),1.7+2.2*k*(1+k),.35*(1-k),.5,2,7,.5)
    return finish(m,ao=.85)
def peach():
    m=Mo()
    def fn(u,t):
        th=t*PI;d=Vector((math.sin(th)*math.cos(u*T2),math.cos(th),math.sin(th)*math.sin(u*T2)));g=math.exp(-(math.atan2(d.x,d.z)/.16)**2)*ss(-.9,.2,d.y);r=.53*(1-.085*g)-.11*math.exp(-(1-d.y)/.02);return(d.x*r*1.04,d.y*r*.98+.03*math.exp(-(1+d.y)/.02)*-1,d.z*r)
    m.grid(48,30,fn,lambda p,u,t:mix(mix(H('#FBC98A'),H('#F2697A'),ss(-.35,.3,p.x*.7+p.y*.5+.4*nz(p,3)+.05)),(1,.95,.88),.12+.1*nz(p,22)),.85);stem(m,[(0,.4,0),(.01,.54,0)],.03);m.leaf((.02,.44,0),.2,.56,.15,GR,None,.55,.6,.3);m.leaf((-.02,.44,0),2.7,.42,.12,GR,None,.5,.6,.3);return finish(m)
def carrot():
    m=Mo();cr=[.06,.17,.24,.36,.45,.52,.64,.71,.82,.9]
    def rr(u,t):r=ramp([(0,(.02,)),(.06,(.06,)),(.5,(.17,)),(.85,(.245,)),(.95,(.235,)),(1,(.1,))],t)[0];return r*(1-sum(.06*math.exp(-((t-c)/.009)**2)*ss(-.3,.4,math.sin(u*T2+c*40))for c in cr))
    m.grid(26,56,lambda u,t:(math.cos(u*T2)*rr(u,t)+.03*math.sin(t*5),-.78+1.12*t,math.sin(u*T2)*rr(u,t)),lambda p,u,t:mix(mix(H('#F47A16'),H('#FB9A3A'),.5+nz(p,6)),H('#C9560E'),.6*max([math.exp(-((t-c)/.012)**2)*ss(-.3,.4,math.sin(u*T2+c*40))for c in cr])+.4*ss(.95,1,t)),.5)
    for i in range(9):
        a=i*2.4;k=.07+.05*(i%3);e=Vector((math.cos(a)*(.2+.05*(i%2)),.95-.12*(i%3),math.sin(a)*(.2+.05*(i%2))));P=[(math.cos(a)*.03,.3,math.sin(a)*.03),(math.cos(a)*.08,.58,math.sin(a)*.08),tuple(e)];m.tube(P,.016,4,5,H('#8CBF5E'),.6)
        for j in range(6):
            q=spl(P,.42+j*.11);m.leaf(q,a+(1.1 if j%2 else -1.1),.17-.012*j,.05,mix(GR,H('#7CC04E'),(i%3)/2),None,.8,.2,.3,2,4)
    return finish(m,ao=.8)
def corn():
    m=Mo();random.seed(2)
    rr=lambda y:.27*(1-ss(.1,.78,y)**1.3*.82)*(.92+.08*ss(-.6,-.3,y))
    m.grid(20,12,lambda u,t:(math.cos(u*T2)*(rr(-.55+1.2*t)*.93),-.55+1.2*t,math.sin(u*T2)*(rr(-.55+1.2*t)*.93)),H('#E8A81E'),.5)
    m.ball((0,.68,0),.075,H('#F6CF52'),.4,10,6)
    for j in range(17):
        y=-.42+j*.066;n=15
        for i in range(n):
            a=(i+(j%2)*.5)/n*T2;r=rr(y);d=Vector((math.cos(a),0,math.sin(a)));s=r/.27;c=mix(H('#F9C62C'),H('#FDE27A'),random.random()*.8);q=Vector((-d.z,0,d.x));V=[];K=d*(r*.96)+Vector((0,y,0))
            for w in range(6):e=w/6*T2;V.append(K+q*math.cos(e)*.056*s+Vector((0,math.sin(e)*.036,0)))
            for w in range(6):e=w/6*T2;V.append(K+d*.034+q*math.cos(e)*.042*s+Vector((0,math.sin(e)*.026,0)))
            V.append(K+d*.046);m.add(V,[(w,(w+1)%6,6+(w+1)%6,6+w)for w in range(6)]+[(6+w,6+(w+1)%6,12)for w in range(6)],c,.24)
    for i,(a,L)in enumerate(((.5,1.05),(2.5,1.0),(3.8,.9),(5.4,1.08))):
        d=Vector((math.cos(a),0,math.sin(a)));q=Vector((-d.z,0,d.x))
        def fn(u,t,d=d,q=q,L=L):
            k=(u-.5)*2;w=.3*math.sin(PI*min(1,.18+t*.8))**.8;o=.29+.09*math.sin(t*2)+.3*t*t*t;return Vector((0,-.62+L*t*.95-.2*t**4,0))+d*(o-.13*k*k*(1-t*.6))+q*k*w
        m.grid(7,10,fn,lambda p,u,t:mix(mix(H('#6FAE3C'),H('#A9D46E'),.5+.5*math.sin(u*50)),H('#DCEBAE'),.6*ss(.25,0,t)),.6,wrap=False)
    m.ball((0,-.62,0),.13,H('#B9CF86'),.7,10,6,(1,.9,1));return finish(m,ao=.85)
def cucumber():
    m=Mo();random.seed(5);P=[(-.8,-.12,0),(-.76,-.115,0),(-.4,-.01,0),(0,.04,0),(.4,.02,0),(.72,-.08,0),(.8,-.115,0)]
    R=lambda t:.2*(1-abs(2*t-1)**7)**.5+.005;D=[(random.random(),random.uniform(.06,.94))for _ in range(70)]
    m.tube(P,R,28,46,lambda p,u,t:mix(mix(H('#2F7D34'),H('#5FAE4A'),ss(.55,1,abs(math.cos(u*T2*4)))*.7+.3*max(0,nz(p,8))),H('#CFE08A'),.7*ss(.86,1,t)),.34,lambda a,t:1+.018*math.cos(8*a))
    for u,t in D:
        a=u*T2;q=spl(P,t);r=R(t);m.ball((q.x,q.y+math.sin(a)*r,q.z+math.cos(a)*r),.02,H('#9CC97C'),.4,5,3)
    for i in range(5):a=i/5*T2;m.ball((.83,-.125+math.sin(a)*.05,math.cos(a)*.05),.045,H('#F9D44A'),.6,6,4,(.5,1,1))
    stem(m,[(-.78,-.12,0),(-.88,-.14,0),(-.95,-.1,0)],.035,GR);return finish(m,ao=.6)
def eggplant():
    m=Mo();P=[(0,-.72),(.14,-.71),(.31,-.6),(.38,-.38),(.34,-.1),(.24,.18),(.19,.36),(.13,.46),(0,.5)];b=lambda p:Vector((p.x+.16*ss(-.3,.7,p.y)**2,p.y,p.z))
    m.lathe(P,34,30,lambda p,u,t:mix(mix(H('#3C1650'),H('#6B2E86'),.35+.6*nz(p,1.6)),H('#E9D8C4'),.55*ss(.86,.93,t)),.1);star(m,.42,6,.34,.12,.03,H('#5A8F3C'),-.12,1.5,0,.05);m.ball((0,.43,0),.15,H('#5A8F3C'),.6,14,7,(1,.45,1));stem(m,[(0,.42,0),(0,.58,0),(.05,.76,0)],.055,H('#6FA04A'),8);m.v=[b(p)for p in m.v];m.xf(rot('Z',.35));return finish(m)
def onion():
    m=Mo();P=[(0,-.42),(.1,-.44),(.32,-.36),(.49,-.13),(.5,.04),(.38,.24),(.2,.36),(.09,.46),(.055,.6),(.04,.7),(0,.7)]
    def mod(a,t,r,y):return r*(1+.012*math.cos(11*a+y*3)+(.25*math.sin(5*a+y*9)*ss(.42,.65,y))),y
    m.lathe(P,46,30,lambda p,u,t:mix(mix(H('#D98A3A'),H('#F2BE74'),.5+.5*math.sin(u*T2*24+3*nz(p,2))*.6+.25*nz(p,3)),mix(H('#9C5A22'),H('#EBD2A0'),ss(.5,.7,p.y)),.55*ss(.88,1,abs(math.sin(u*T2*5.5+.5*nz(p,3))))+.5*ss(.4,.6,p.y)),.3,mod)
    for i in range(16):a=i*2.4;r=.02+.05*(i%3)/2;m.tube([(math.cos(a)*r,-.42,math.sin(a)*r),(math.cos(a)*(r+.05),-.5,math.sin(a)*(r+.05)),(math.cos(a+.5)*(r+.1),-.54,math.sin(a+.5)*(r+.1))],.007,3,3,H('#C9A878'),.9)
    return finish(m,ao=.6)
def lump(cols,sc,ey,seed,amp=.1,n=(40,28),rough=.85,sp=None):
    m=Mo();random.seed(seed);E=[random.choice(sph(60))for _ in range(ey)]
    def fn(u,t):
        th=t*PI;d=Vector((math.sin(th)*math.cos(u*T2),math.cos(th),math.sin(th)*math.sin(u*T2)));k=1+amp*1.6*nz(d,1.3,seed)+amp*.35*nz(d,4,seed);k-=sum(.07*math.exp(-((d-e).length/.13)**2)for e in E);return Vector((d.x*sc[0]*k,d.y*sc[1]*k,d.z*sc[2]*k))
    def col(p,u,t):
        th=t*PI;d=Vector((math.sin(th)*math.cos(u*T2),math.cos(th),math.sin(th)*math.sin(u*T2)));c=mix(cols[0],cols[1],.5+.7*fb(p,3,seed));c=mix(c,cols[2],.75*max([math.exp(-((d-e).length/.1)**2)for e in E]+[0]));return mix(c,cols[2],.55*ss(.38,.5,nz(p,17,seed)))
    m.grid(n[0],n[1],fn,col,rough);return m
def potato():return finish(lump((H('#D2A35E'),H('#E9C486'),H('#9A6B38')),(.62,.43,.44),9,4,.14),ao=.6)
def sweetpotato():
    m=Mo();P=[(-.88,-.1,0),(-.7,-.02,0),(-.35,.05,.02),(.05,.03,0),(.45,-.04,-.02),(.78,-.02,0),(.92,.08,0)];R=lambda t:.34*max(0,math.sin(PI*min(1,max(0,t))))**.75+.012
    m.tube(P,R,30,44,lambda p,u,t:mix(mix(H('#9C3F5C'),H('#C2708A'),.5+.8*fb(p,3)),H('#6A2A3E'),.6*ss(.3,.5,nz((p.x*3,p.y*14,p.z*14)))),.8,lambda a,t:1+.09*nz((math.cos(a),math.sin(a),t*7),1.3)-.05*ss(.35,.6,nz((t*22,math.cos(a),math.sin(a)))))
    m.xf(rot('Z',.25));return finish(m,ao=.6)
def mushroom():
    m=Mo();P=[(0,.52),(.2,.5),(.42,.38),(.58,.14),(.6,.02),(.54,-.05),(.46,-.03)]
    m.lathe(P,44,20,lambda p,u,t:mix(mix(H('#C08250'),H('#DDAA72'),.5+.8*fb(p,3)),H('#F1DDBE'),.35*ss(.82,.95,t)+.2*ss(.3,.5,nz(p,14,3))),.62)
    m.grid(72,5,lambda u,t:((lambda r,a:(math.cos(a)*r,-.03+.06*t-(.03 if int(round(u*72))%2 else 0)*ss(0,.3,t),math.sin(a)*r))(.5*(1-t)+.15*t,u*T2)),H('#E3C9A2'),.8,caps=False)
    m.lathe([(0,-.55),(.18,-.55),(.24,-.47),(.21,-.25),(.17,-.02),(.18,.06),(0,.06)],22,14,lambda p,u,t:mix(H('#FBF0DC'),H('#DDBE94'),.35*ss(.2,-.3,p.y)*(.5+nz(p,5))+.1*math.sin(u*T2*14)),.75);return finish(m)
def broccoli():
    m=Mo();random.seed(7);m.lathe([(0,-.62),(.2,-.62),(.21,-.4),(.18,-.15),(.26,.05),(0,.1)],16,10,lambda p,u,t:mix(H('#A9CE86'),H('#CFE6AE'),.5+.5*math.sin(u*T2*5)),.65)
    D=[(0,.2,0,.4),(.4,.02,.06,.3),(-.4,.03,.05,.3),(.2,.06,.36,.3),(-.21,.04,.35,.29),(.02,.05,-.36,.31),(.3,.1,-.24,.26),(-.29,.1,-.23,.27)]
    for i,(x,y,z,r)in enumerate(D):
        m.tube([(0,-.3,0),(x*.5,-.16,z*.5),(x*.9,y,z*.9)],.08,6,4,H('#B9D998'),.7)
        K=[d for d in sph(64)]
        def md(d,K=K):q=min((d-k).length for k in K);return 1+.1*max(0,1-(q/.2)**2)
        def col(p,u,t,x=x,y=y,z=z,r=r):
            q=(p-Vector((x,y,z))).length/r;return mix(H('#3F8A3A'),H('#93CF6E'),ss(.98,1.1,q)*.85+.3*nz(p,10))
        m.ball((x,y,z),r,col,.85,34,22,(1,.88,1),mod=md)
    return finish(m,tris=7600,ao=.9)
def pepper(c1,c2,sx,sy,seed):
    m=Mo();P=[(0,-.46),(.1,-.5),(.26,-.47),(.37,-.25),(.42,.02),(.43,.24),(.35,.42),(.2,.45),(.08,.37),(0,.35)]
    def mod(a,t,r,y):l=abs(math.cos(2*a+seed))**.6;return r*(.86+.2*l),y-.055*l*ss(.3,0,t)+.045*l*ss(.7,.88,t)*ss(.08,.2,r)
    m.lathe(P,48,28,lambda p,u,t:mix(mix(c1,c2,.4+.8*nz(p,2.4)),mix(c2,H('#B9D46A'),.5),.4*ss(.2,.08,math.hypot(p.x,p.z))),.1,mod);m.ball((0,.37,0),.13,GR,.5,12,6,(1,.5,1),mod=lambda d:1+.14*math.cos(5*math.atan2(d.z,d.x)));m.tube([(0,.38,0),(.01,.52,0),(.06,.66,.02),(.12,.74,.03)],lambda t:.05+.025*ss(.8,1,t),10,8,lambda p,u,t:mix(GR,H('#CFE0A0'),.6*ss(.93,1,t)+.15*math.sin(u*T2*5)),.55,lambda a,t:1+.1*math.cos(5*a));m.xf(scl(sx,sy,sx));return finish(m)
def paprika():return pepper(H('#D81E1E'),H('#F2503C'),1,1,.6)
def greenpepper():return pepper(H('#2E8A34'),H('#6BBE4C'),.94,1.1,.2)
def pumpkin():
    m=Mo();n=10;P=[(0,-.3),(.12,-.38),(.34,-.4),(.53,-.22),(.57,0),(.5,.24),(.32,.38),(.14,.35),(.05,.27),(0,.26)]
    m.lathe(P,80,24,lambda p,u,t:mix(mix(H('#EF7F1E'),H('#F9A840'),.5+.7*nz(p,3)),H('#B9560E'),.75*(1-abs(math.sin(u*PI*n)))**3),.42,lambda a,t,r,y:(r*(.84+.18*abs(math.sin(a*n/2))**.6),y+.04*abs(math.sin(a*n/2))*(1 if y>0 else -1)*ss(.05,.2,r)))
    m.tube([(0,.24,0),(0,.38,0),(.05,.5,0),(.15,.58,.03)],lambda t:.1-.05*ss(0,.5,t)+.035*ss(.8,1,t),14,10,lambda p,u,t:mix(H('#7C8F3E'),H('#C9C27E'),.5+.5*math.cos(u*T2*5+t*3)),.75,lambda a,t:1+.16*math.cos(5*a+t*3));m.tube([(.05,.4,0),(.3,.5,.1),(.42,.42,.2),(.5,.5,.24),(.56,.44,.3)],.014,4,14,H('#8FB554'),.6);m.leaf((.05,.38,-.05),2.7,.5,.24,GR,None,.35,.6,.15,6,8,wave=.04);return finish(m,ao=.85)
def lettuce():
    m=Mo();random.seed(9)
    for i in range(15):
        a=i*2.4;k=i/15;R=.12+.42*(1-k);h=.95-.3*(1-k);d=Vector((math.cos(a),0,math.sin(a)));q=Vector((-d.z,0,d.x));W=.44-.14*k
        def fn(u,t,d=d,q=q,R=R,h=h,W=W,i=i,k=k):
            s=(u-.5)*2;w=W*math.sin(PI*min(1,.16+t*.62))**.7;e=ss(.25,1,max(abs(s),t));rf=.075*e*math.sin(s*7+t*4+i)+.03*e*math.sin(s*12-t*6+i*2);o=.05+R*(math.sin(t*1.7))+rf+.1*t*t*(1-k);return Vector((0,-.55+h*t*(1-.1*s*s)+.05*e*math.sin(s*8+i),0))+d*(o-.2*s*s*(.6+k*.5))+q*s*w
        c0=mix(H('#79B93E'),H('#C5E27E'),k*.9);m.grid(18,12,fn,lambda p,u,t,c0=c0:mix(mix(H('#F1F7D4'),c0,ss(.08,.55,t)),H('#F1F7D4'),.75*math.exp(-((u-.5)/.055)**2)*(1-t*.8)+.2*ss(.8,1,abs(math.sin((u-.5)*24+t*9)))*(1-t)),.45,wrap=False)
    return finish(m,ao=.9)
def egg():
    m=Mo();m.lathe([(0,-.5),(.2,-.475),(.38,-.3),(.42,-.06),(.36,.2),(.22,.44),(.1,.55),(0,.58)],36,26,lambda p,u,t:mix(mix(H('#EDC29C'),H('#F6D6B8'),.5+.8*nz(p,3)),H('#C08A5E'),.4*ss(.44,.54,nz(p,20))),.55);return finish(m,ao=.5)
def cheese():
    bm=bmesh.new();c=bm.verts.layers.float_color.new('c');r=bm.verts.layers.float.new('r');P=[(-.66,-.32),(.66,-.32),(.66,.32)]
    vs=[bm.verts.new((x,y,z))for z in(-.36,.36)for x,y in P];bm.faces.new([vs[2],vs[1],vs[0]]);bm.faces.new(vs[3:]);[bm.faces.new([vs[i],vs[(i+1)%3],vs[3+(i+1)%3],vs[3+i]])for i in range(3)];bm.normal_update()
    me=bpy.data.meshes.new('ch');bm.to_mesh(me);o=bpy.data.objects.new('ch',me);sc=bpy.context.scene.collection;sc.objects.link(o)
    H0=[(.34,-.06,.34,.13),(.0,-.2,.35,.1),(.52,.15,.34,.09),(-.32,-.27,.33,.07),(.46,-.26,.36,.06),(.7,-.05,.1,.13),(.69,.18,-.14,.08),(.2,.13,.1,.12),(-.12,-.06,-.12,.09),(.45,.24,-.2,.08),(.25,-.1,-.38,.12),(.52,.1,-.38,.09)];cu=[]
    j=bmesh.new()
    for x,y,z,R in H0:bmesh.ops.create_icosphere(j,subdivisions=3,radius=R,matrix=mov(x,y,z))
    mj=bpy.data.meshes.new('h');j.to_mesh(mj);oj=bpy.data.objects.new('h',mj);sc.objects.link(oj)
    q=o.modifiers.new('b','BOOLEAN');q.operation='DIFFERENCE';q.object=oj;q.solver='EXACT';w=o.modifiers.new('v','BEVEL');w.width=.022;w.segments=2;w.limit_method='ANGLE';w.angle_limit=.6
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();m=Mo();V=[v.co.copy()for v in e.vertices];F=[tuple(p.vertices)for p in e.polygons];o.evaluated_get(dg).to_mesh_clear();[bpy.data.objects.remove(z)for z in(o,oj)]
    def col(p,i):
        q=max([math.exp(-(max(0,(p-Vector(h[:3])).length-h[3])/.02)**2)for h in H0]);return mix(mix(H('#FBCB3C'),H('#FDDC70'),.5+nz(p,3)),H('#DB8E14'),.8*q)
    m.add(V,F,col,.38);m.xf(rot('Y',-.35));return finish(m,ao=.85)
def sausage():
    m=Mo()
    for s in(-1,1):
        P=[(-.7,.06,0),(-.6,-.03,0),(-.3,-.14,0),(.05,-.15,0),(.4,-.06,0),(.62,.12,0),(.68,.23,0)];R=lambda t:.17*(1-abs(2*t-1)**9)**.5+.012
        def col(p,u,t):
            c=mix(H('#B8432E'),H('#DC6A48'),.5+.8*nz(p,4,s));a=math.sin(u*T2);cut=max([math.exp(-((t-.5-k*.13-a*.0)/.012)**2)for k in(-2,-1,0,1,2)])*ss(.2,.7,-a*.7+math.cos(u*T2)*.7);return mix(c,H('#F6C49A'),.8*cut)
        m.tube(P,R,20,44,col,.2,lambda a,t:1+.05*nz((t*9,math.cos(a),math.sin(a)))+(.12*math.cos(6*a)*(ss(.06,.01,t)+ss(.94,.99,t))),m=mov(.03*s,.17*s,.17*s))
        for e,(x,y)in enumerate(((-.73,.09),(.7,.28))):m.ball((x+.03*s,y+.17*s,.17*s),.045,H('#A83A28'),.4,8,5)
    return finish(m)
def bacon():
    m=Mo()
    for j in range(3):
        z0=(j-1)*.31
        def fn(u,t,j=j,z0=z0):
            a=u*T2;x=-.63+1.26*t;w=.135*(1+.12*nz((t*4,j,0)));y=.05*math.sin(t*13+j*1.3)+(j-1)*.03;return(x,y+.022*math.sin(a),z0+w*math.cos(a)+.03*nz((t*3,j*3,1)))
        def col(p,u,t,j=j,z0=z0):
            k=(p.z-z0)/.14+.35*nz((t*3.5,j*4,0))+.15*nz((t*10,p.z*10,j));return ramp([(-1,H('#A8342A')),(-.55,H('#C44A3A')),(-.4,H('#FBE0C8')),(-.12,H('#F9D3BC')),(.02,H('#B83E30')),(.38,H('#D0604C')),(.5,H('#FCE6D0')),(.72,H('#F6CDB4')),(.85,H('#A8342A'))],k)
        m.grid(22,40,fn,col,.3)
    return finish(m)
def meat():
    m=Mo()
    def out(a):return .55*(1+.18*math.cos(a-.5)+.1*math.cos(2*a+1)-.06*math.cos(3*a))
    def fn(u,t):
        a=u*T2;r=out(a);k=abs(2*t-1);e=(1-k**5)**.4 if k<1 else 0;return(math.cos(a)*r*1.18*max(.001,e),(t-.5)*.26+.02*nz((math.cos(a)*r*3*e,t,math.sin(a)*r*3*e)),math.sin(a)*r*.95*max(.001,e))
    # 윗면이 촘촘하도록 원판 두 장 + 옆면
    def top(s):
        def f(u,t):a=u*T2;r=out(a)*t;q=math.sqrt(max(0,1-t**8));return(math.cos(a)*r*1.18,s*(.02+.11*q)+.012*nz((math.cos(a)*r*5,s,math.sin(a)*r*5)),math.sin(a)*r*.95)
        def col(p,u,t):
            b=math.hypot(p.x+.32,p.z+.02);c=mix(H('#C2303A'),H('#E05A5E'),.5+.8*nz(p,4));mb=abs(nz((p.x*3.2,0,p.z*4.5),1,3)+.5*nz((p.x*8,0,p.z*8),1,5));c=mix(H('#FCE3DA'),c,ss(.02,.075,mb));c=mix(c,H('#FFF1E2'),ss(.8,.87,t+.03*nz((u*20,0,0))));c=mix(c,H('#FBEBD6'),ss(.17,.145,b));return mix(c,H('#C98A78'),ss(.095,.07,b))
        return f,col
    for s in(1,-1):f,c=top(s);m.grid(56,26,f,c,.32)
    m.xf(rot('X',.55));return finish(m,ao=.6)
def fish():
    m=Mo()
    def fn(u,t):
        a=u*T2;x=.68-1.12*t;h=.31*math.sin(PI*min(1,.04+t*.93))**.72*(1-.25*t)+.035*ss(.9,1,t);w=h*.62;return(x,math.sin(a)*h*(1 if math.sin(a)>0 else .92),math.cos(a)*w)
    def col(p,u,t):
        a=math.sin(u*T2);c=ramp([(-1,H('#F7F5F0')),(-.25,H('#E3ECF0')),(.15,H('#A9CBDD')),(.45,H('#4F93B8')),(1,H('#2B6488'))],a+.12*nz(p,7))
        sc=((t*22+(int(u*28)%2)*.5)%1);c=mix(c,(1,1,1),.16*(1-abs(sc*2-1)))if .28<t<.95 else c
        if a>.25 and .3<t<.9 and math.sin(t*60+3*nz(p,5))>.45:c=mix(c,H('#1F4A6A'),.65)
        return mix(c,H('#8AA9B8'),.7*math.exp(-((t-.25-.03*a*a*-1)/.012)**2)*(abs(a)<.85))
    m.grid(30,46,fn,col,.2)
    m.leaf  # 지느러미
    def fin(P,Q,n,c,z=0):
        V=[];F=[]
        for i in range(n+1):
            k=i/n;p=Vector(P[0]).lerp(Vector(P[1]),k);q=Vector(Q[0]).lerp(Vector(Q[1]),k)+Vector((.02 if i%2 else -.01,.03*math.sin(k*PI),0));V+=[p,q]
        for i in range(n):F.append((2*i,2*i+1,2*i+3,2*i+2))
        m.add(V,F,lambda p,i:mix(c,H('#DCEAF0'),.5*(i%2)+.2*((i//2)%2)),.45)
    B=H('#5E9DBE');fin([(.2,.27,0),(-.18,.2,0)],[(.06,.46,0),(-.3,.3,0)],9,B);fin([(.0,-.25,0),(-.2,-.17,0)],[(-.1,-.38,0),(-.3,-.24,0)],6,B);fin([(-.42,.0,0),(-.42,.05,0)],[(-.8,.3,0),(-.62,.03,0)],7,B);fin([(-.42,-.05,0),(-.42,.0,0)],[(-.8,-.33,0),(-.62,-.03,0)],7,B)
    for s in(-1,1):
        fin([(.3,-.02,.155*s),(.27,-.12,.15*s)],[(.04,.02,.27*s),(.08,-.17,.25*s)],6,B);m.ball((.5,.07,.118*s),.062,H('#FBF6E4'),.2,12,7,(1,1,.55));m.ball((.503,.07,.145*s),.036,H('#141414'),.05,10,6,(1,1,.6));m.ball((.516,.085,.164*s),.01,(1,1,1),.1,5,4)
    return finish(m)
def shrimp():
    m=Mo();A=lambda t:PI*1.12-t*3.9;C=lambda t:Vector((math.cos(A(t))*.4,math.sin(A(t))*.4,0));R=lambda t:.225*(1-t)**.55+.06
    def fn(u,t):a=u*T2;s=(t*8)%1;r=R(t)*(1+.07*(s-.5)*(t<.95));d=C(t).normalized();return C(t)+d*math.cos(a)*r*1.05+Vector((0,0,math.sin(a)*r*.88))
    def col(p,u,t):s=(t*8)%1;c=mix(H('#F9825E'),H('#FDBFA2'),ss(.1,.75,s));return mix(c,H('#FFE6D6'),.6*ss(.1,-.9,math.cos(u*T2)))
    m.grid(20,64,fn,col,.26)
    e=C(1);d=(C(1)-C(.96)).normalized();q=C(1).normalized()
    for k in(-1.0,-.5,0,.5,1.0):m.leaf((0,0,0),0,.32-.05*abs(k),.075,H('#F0603E'),H('#FCA88A'),.05,0,.1,3,6,.35,m=Matrix.Translation(e)@Matrix((( d.x,0,q.x,0),(d.y,0,q.y,0),(0,1,0,0),(0,0,0,1)))@rot('Y',-k*.7)@rot('X',0))
    h=C(0)
    for s in(-1,1):
        m.ball((h.x-.05,h.y+.03,.15*s),.042,H('#1B1414'),.05,9,6);m.tube([(h.x-.04,h.y-.1,.06*s),(h.x-.28,h.y+.02+.1*s,.1*s),(h.x-.36,h.y+.42,.12*s),(h.x-.2,h.y+.75+.05*s,.1*s)],.011,4,14,H('#E8573A'),.5)
        for i in range(5):t=.12+i*.1;p=C(t)*.55;m.tube([tuple(C(t)*.62+Vector((0,0,.06*s))),tuple(C(t)*.34+Vector((-.02,-.03,.12*s))),tuple(C(t)*.18+Vector((-.03,-.09,.1*s)))],.018,4,5,H('#F59478'),.5)
    m.leaf((h.x-.02,h.y+.12,0),PI,.24,.035,H('#E8573A'),None,-.2,.2,.1,2,4);return finish(m)
def croissant():
    m=Mo();N=7;P=[(-.74,-.36,.2),(-.62,-.1,.12),(-.34,.14,.02),(0,.22,0),(.34,.14,.02),(.62,-.1,.12),(.74,-.36,.2)]
    def seg(t):return t*N
    def R(t):k=seg(t);s=k%1;i=min(N-1,int(k));c=abs(t-.5)*2;return(.31*(1-c**1.7*.78))*(.9+.16*ss(0,.35,s)*ss(1.02,.5,s))
    def col(p,u,t):
        s=seg(t)%1;c=mix(H('#C9762A'),H('#E9A650'),.5+.7*nz((p.x*4,p.y*9,p.z*9)));c=mix(c,H('#8E4A18'),.6*ss(.3,.6,s)*ss(.95,.7,s)*(.5-.5*math.sin(u*T2)));return mix(c,H('#F9DDA0'),.8*(ss(.13,0,s)+ss(.93,1,s))+.35*ss(.2,1,math.sin(u*T2)))
    m.tube(P,R,30,84,col,.36,lambda a,t:1+.03*math.sin(a*2+t*40)*1);return finish(m,tris=4400,ao=.9)
def bread():
    m=Mo()
    def sec(a):
        c,s=math.cos(a),math.sin(a);x=.5*abs(c)**.42*(1 if c>0 else -1);y=(.5*abs(s)**.55 if s>0 else -.44*abs(s)**.35)
        if s>0:x*=1+.22*ss(.05,.4,s)*ss(.98,.4,s);y+=.045*abs(math.cos(a*1.0))**2*s-.02
        return x,y
    def fn(u,t):
        a=u*T2;x,y=sec(a);z=-.4+.78*t;e=(1-abs(2*t-1)**14)**.3 if 0<t<1 else 0;h=1+.05*math.sin(t*PI*3)**2*(y>0);return(x*(.93+.07*e),y*(.93+.07*e)*h,z)
    m.grid(56,20,fn,lambda p,u,t:mix(mix(H('#B8692A'),H('#DB9A50'),.5+.7*nz(p,3)),H('#F2CB8A'),.75*ss(.1,-.25,p.y)),.42)
    def face(u,t):a=u*T2;x,y=sec(a);return(x*.965*t,y*.965*t,.385+.02*math.sqrt(max(0,1-t**6)))
    m.grid(56,14,face,lambda p,u,t:mix(mix(H('#FFF0CE'),H('#F6DCA8'),.55*ss(.18,.5,nz(p,15)))if t<.93 else H('#C98444'),H('#E8C48A'),.35*ss(.82,.95,t)),.9);return finish(m,ao=.6)
def baguette():
    m=Mo();P=[(-.88,-.36,0),(-.8,-.33,0),(-.4,-.15,0),(0,.0,0),(.4,.15,0),(.8,.33,0),(.88,.36,0)];cut=[-.33,-.165,0,.165,.33]
    up=lambda a:-math.sin(a)*.78+math.cos(a)*.62
    def s1(t,a,c):x=(t-.5-c)*1.9;y=(math.cos(a)*.78+math.sin(a)*.62)*.21;return x*.55+y*.84,x*.84-y*.55
    def g(t,a,w=.042,o=0):
        if up(a)<.15:return 0
        q=0
        for c in cut:
            l,n=s1(t,a,c);q=max(q,math.exp(-((n-o)/w)**2)*ss(.19,.13,abs(l)))
        return q*ss(.15,.5,up(a))
    m.tube(P,lambda t:.225*(1-abs(2*t-1)**2.6)**.5+.012,40,96,lambda p,u,t:mix(mix(mix(H('#BE7430'),H('#E0A052'),.5+.8*nz(p,5)),H('#FCEBC4'),.95*ss(.3,.75,g(t,u*T2))),(1,.98,.93),.28*ss(.2,.5,nz(p,16,3))*ss(0,.6,up(u*T2))),.62,lambda a,t:1-.12*g(t,a)+.1*g(t,a,.024,.06));return finish(m,tris=4600,ao=.75)
def donut():
    m=Mo();random.seed(6);R0,r0=.42,.235
    def tor(off,a0,a1,wav=None):
        def fn(u,t):
            a=u*T2;e=a1(a)if callable(a1)else a1;s=a0(a)if callable(a0)else a0;b=s+(e-s)*t;r=r0+off*(1 if not wav else math.sin(PI*t)**.35);k=1+.03*nz((math.cos(a),math.sin(a),b),1.6);x=R0+math.cos(b)*r*k;return(math.cos(a)*x,math.sin(b)*r*k*.9,math.sin(a)*x)
        return fn
    m.grid(56,22,tor(0,0,T2),lambda p,u,t:mix(mix(H('#C98440'),H('#E3AE68'),.5+.7*nz(p,4)),H('#FBE3B0'),.85*math.exp(-((t-.5)/.05)**2)+.85*math.exp(-((t if t<.5 else t-1)/.05)**2)),.65)
    w=lambda a,k:.1*math.sin(a*5+k)+.09*math.sin(a*9+k*2);g0=lambda a:-.12+w(a,0);g1=lambda a:PI+.12+w(a,2);m.grid(72,16,tor(.03,g0,g1,1),lambda p,u,t:mix(H('#F57FA6'),H('#FBA6C2'),.5+.6*nz(p,3)),.12)
    CS=['#F9D23C','#5CB8F0','#FFFFFF','#7CD07A','#B48AF0','#F98A3C','#E8405C']
    for i in range(46):
        a=i*2.4+random.random()*.4;b=random.uniform(.45,PI-.45);r=r0+.033;x=R0+math.cos(b)*r;p=Vector((math.cos(a)*x,math.sin(b)*r*.9,math.sin(a)*x));n=Vector((math.cos(a)*math.cos(b),math.sin(b),math.sin(a)*math.cos(b))).normalized();q=n.orthogonal().normalized();q=(q*math.cos(i*1.7)+n.cross(q)*math.sin(i*1.7)).normalized();c=H(CS[i%7]);m.tube([tuple(p-q*.045),tuple(p),tuple(p+q*.045)],lambda t:.017*(1-abs(2*t-1)**4)**.5+.002,6,6,c,.3)
    m.xf(rot('X',PI/2));return finish(m,ao=.75)
def muffin():
    m=Mo();n=22
    m.grid(n*4,8,lambda u,t:((lambda a,r:(math.cos(a)*r,-.52+.56*t,math.sin(a)*r))(u*T2,(.31+.14*t)*(1+.05*(1 if int(round(u*n*4))%4<2 else-1)))),lambda p,u,t:mix(H('#7CC1EA'),H('#A9DAF6'),.5+.5*(1 if int(round(u*n*4))%4<2 else-1)),.7)
    D=[(random.Random(i).random()*T2,.1+.36*((i*7)%11)/11)for i in range(15)]
    def fn(u,t):a=u*T2;r=.57*math.sin(t*PI*.62)/math.sin(PI*.62)if t<.8 else .57-.13*((t-.8)/.2)**2;y=.46-.44*(t/.8)**2.2 if t<.8 else .02-.07*(t-.8)/.2;c=abs(fb((math.cos(a)*r*3,0,math.sin(a)*r*3),1,3));k=1-.05*ss(.1,0,c)*(t<.75);return(math.cos(a)*r,y*k+.03*nz((math.cos(a)*r*4,1,math.sin(a)*r*4)),math.sin(a)*r)
    def col(p,u,t):
        c=mix(H('#D08A3C'),H('#EDB96C'),.5+.7*fb(p,3));cr=abs(fb((p.x*3,0,p.z*3),1,3));c=mix(c,H('#FBE0A6'),.75*ss(.1,.02,cr)*(t<.75));return mix(c,H('#A05E22'),.4*ss(.62,.8,t)*ss(1,.8,t))
    m.grid(48,24,fn,col,.7)
    for i,(a,r)in enumerate(D):y=.46-.44*((math.asin(min(1,r/.57*math.sin(PI*.62)))/(PI*.62))/.8)**2.2;m.ball((math.cos(a)*r,y+.005,math.sin(a)*r),.05+.012*(i%3),mix(H('#4A2A1C'),H('#6E4430'),(i%3)/2),.3,8,5,(1,.75,1))
    return finish(m)
def cookie():
    m=Mo();random.seed(12);D=[(math.cos(i*2.4)*(.1+.045*i),math.sin(i*2.4)*(.1+.045*i),.055+.03*random.random())for i in range(10)]+[(math.cos(a)*r,math.sin(a)*r,.07)for a,r in((.75,.42),(1.45,.3),(2.2,.42),(-1.1,.36),(-1.9,.4),(-.35,.46))];D=[q for q in D if not(abs(q[0])<.33 and -.19<q[1]<.17)and math.hypot(q[0],q[1])<.5]
    def fn(u,t):
        a=u*T2
        if t<.7:r=t/.7*.5;y=.1-.02*(r/.5)**2+.02*nz((math.cos(a)*r*5,0,math.sin(a)*r*5));y-=.03*ss(.05,0,abs(nz((math.cos(a)*r*3,2,math.sin(a)*r*3))))*ss(.15,.3,r)
        else:q=(t-.7)/.3*PI;r=.5+.05*math.sin(q);y=.08*math.cos(q)
        if t>=.999:r=.001;y=-.08
        r*=1+.03*nz((math.cos(a)*2,math.sin(a)*2,0));return(math.cos(a)*r,math.sin(a)*r,y)
    m.grid(52,26,fn,lambda p,u,t:mix(mix(H('#D29244'),H('#EDBE78'),.5+.7*fb(p,4)),H('#A8662A'),.6*ss(.62,.8,t)+.35*ss(.05,0,abs(nz((p.x*3,2,p.y*3))))*(t<.7)),.8)
    for x,y,r in D:m.ball((x,y,.095),r,mix(H('#3E2218'),H('#5E3A28'),random.random()),.35,8,6,(1,.9,.6),mod=lambda d:1+.15*nz(d,3,x*9))
    return finish(m)
def cherry():
    m=Mo()
    for x,z in((-.3,0),(.3,.06)):
        m.ball((x,-.28,z),.27,lambda p,u,t:mix(mix(H('#B80E22'),H('#DE2A3A'),.5+.8*nz(p,2)),H('#7A0A18'),.4*ss(.12,0,t)),.08,28,20,(1,.95,1),mod=lambda d:1-.16*math.exp(-(1-d.y)/.03)-.04*math.exp(-(math.atan2(d.x,d.z)/.1)**2));m.tube([(x,-.06,z),(x*.8,.2,z),(x*.35,.45,z*.5),(.04,.62,0)],.02,5,12,H('#7C9A3E'),.6)
    m.ball((.04,.63,0),.04,H('#8A6A3C'),.7,7,5);m.leaf((.04,.62,0),.3,.48,.15,GR,None,.4,.6,.3);return finish(m)
F=dict(berry=lambda:strawberry('berry'),calyx=lambda:strawberry('calyx'),berryup=berryup,berryhalf=berryhalf,sprig=sprig,blueberry=blueberry,apple=apple,orange=orange,strawberry=strawberry,banana=banana,grapes=grapes,watermelon=watermelon,tomato=tomato,lemon=lemon,pineapple=pineapple,peach=peach,carrot=carrot,corn=corn,cucumber=cucumber,eggplant=eggplant,onion=onion,potato=potato,sweetpotato=sweetpotato,mushroom=mushroom,broccoli=broccoli,paprika=paprika,greenpepper=greenpepper,pumpkin=pumpkin,lettuce=lettuce,egg=egg,cheese=cheese,sausage=sausage,bacon=bacon,meat=meat,fish=fish,shrimp=shrimp,croissant=croissant,bread=bread,baguette=baguette,donut=donut,muffin=muffin,cookie=cookie,cherry=cherry)
FACE={'bread','cookie','berry','calyx','berryup','berryhalf','sprig','blueberry'}   # 얼굴이 붙는 것은 자리를 그대로
