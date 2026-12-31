"""크림 · 짠 꽃 · 아이스크림 · 마카롱. 하얗게 만들어 앱에서 색을 입힘"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from 틀 import *
W=(1,1,1)
def swirl(nu=48,nv=20,R=.27,h=.5,turn=4.4,rib=.17,n=8):
    m=Mo()
    def fn(u,t):
        if t>=1:return(0,h,0)
        a=u*T2;e=(1-t)**.72;r=R*(e*(1+.13*math.sin(t*3*T2))+.012)*(1+rib*math.cos(n*a));w=a+t*turn;return(math.cos(w)*r+.03*t*t,h*t,math.sin(w)*r)
    m.grid(nu,nv,fn,W,.42);return finish(m,ao=.8,ground=True)
def sheet(m,a,wd,prof,col=W,nu=6,nv=6,rough=.45,top=.3,p=(0,0,0)):
    """둥글게 감싸는 꽃잎. prof(t) → (반지름, 높이)"""
    p=Vector(p)
    def fn(u,t):
        k=(u-.5)*2;r,y=prof(t);e=math.sqrt(max(0,1-(abs(k)*.98)**2.6));y=prof(0)[1]+(y-prof(0)[1])*(1-top*(1-e)*t);w=wd*(.55+.45*math.sin(PI*min(1,.2+t*.62)));b=a+k*w;return p+Vector((math.cos(b)*r,y,math.sin(b)*r))
    m.grid(nu,nv,fn,lambda q,u,t:mix((.86,.84,.86),col,ss(0,.8,t)),rough,wrap=False)
def rose(part):
    m=Mo()
    if part==0:
        for i in range(3):sheet(m,i*2.1,1.25,lambda t,i=i:(.05+.012*i+.012*math.sin(t*3),.1+.2*t),top=.12)
        m.ball((0,.16,0),.06,(.9,.88,.9),.5,8,6,(1,1.5,1));return finish(m,ao=.85)
    for n,r0,r1,y0,h,wd,o in((4,.075,.125,.08,.2,.95,.3),(5,.1,.2,.05,.19,.85,.9),(6,.12,.285,.02,.15,.72,.1)):
        for i in range(n):sheet(m,(i+o)/n*T2,wd,lambda t:(r0+(r1-r0)*t**1.6,y0+h*math.sin(t*PI*.5)-.03*ss(.75,1,t)*(r1/.2)))
    return finish(m,ao=.85)
def tulip(part):
    m=Mo();n=4;o=.5 if part else 0
    for i in range(n):sheet(m,(i+o)/n*T2,.8,lambda t:((.03+(.17-.02*(1-part))*math.sin(PI*min(1,.1+t*.68))**.8),.02+(.36 if part else .39)*t),nv=8,top=.42)
    if not part:m.ball((0,.05,0),.07,(.85,.85,.85),.5,8,5)
    return finish(m,ao=.85)
def daisy(part):
    m=Mo()
    if part==0:
        m.ball((0,.12,0),.09,W,.6,14,8,(1,.6,1),mod=lambda d:1+.05*math.cos(9*math.atan2(d.z,d.x))*math.sin(d.y*14));return finish(m)
    for k,(n,L,y,l)in enumerate(((11,.31,.05,.12),(9,.23,.09,.42))):
        for i in range(n):
            a=(i+k*.5)/n*T2;d=Vector((math.cos(a),0,math.sin(a)));q=Vector((-d.z,0,d.x))
            def fn(u,t):s=(u-.5)*2;w=.066*math.sin(PI*min(1,.16+t*.68))**.7*(1-.65*ss(.86,1,t));return d*(.04+L*t)+Vector((0,y+L*l*math.sin(t*2.4)+.022*s*s,0))+q*s*w
            m.grid(4,6,fn,lambda p,u,t:mix((.82,.8,.84),W,ss(0,.6,t)),.45,wrap=False)
    return finish(m,ao=.85)
def puff(part):
    m=Mo();D=[d for d in sph(64)if d.y>-.25]
    for i,d in enumerate(D):
        if(i%3==0)!=(part==0):continue
        q=d.orthogonal().normalized();b=d.cross(q);c=Vector((0,.13,0))
        def fn(u,t):a=u*T2;r=.036*math.sin(PI*min(1,.22+t*.7))**.8*(1-.9*ss(.8,1,t));return c+d*(.07+.17*t)+(q*math.cos(a)+b*math.sin(a))*r+Vector((0,.035*t*t,0))
        m.grid(5,4,fn,lambda p,u,t:mix((.78,.76,.8),W,ss(0,.7,t)),.45)
    return finish(m,ao=.85)
def leafc():
    m=Mo()
    for s in(-1,1):m.leaf((0,.02,0),PI/2-s*.75,.34,.09,W,(.9,.9,.9),.3,.4,.4,6,8,.45,wave=.012)
    return finish(m)
def scoop():
    m=Mo();V,F=ico(5);P=[]
    for d in V:
        a=math.atan2(d.z,d.x);y=d.y;g=.030*nz((a*1.2+y*2.2,y*8,0),1.7)+.022*abs(nz((math.cos(a)*2.4,y*15,math.sin(a)*2.4)))+.02*nz(d,9)+.012*nz(d,22);r=.61*(1+g);p=Vector((d.x*r,.3+d.y*r*.9,d.z*r))
        if y<-.18:
            k=ss(-.18,-.5,y);R=(.60+.1*abs(nz((math.cos(a)*2.6,math.sin(a)*2.6,1),1.6))*2+.05*nz((math.cos(a)*7,math.sin(a)*7,y*5)))*math.sin(PI*min(1,max(0,(y+1.0)/.82))*.5)**.55 if y>-1 else 0;q=Vector((math.cos(a)*R,-.02+.13*ss(-.6,-.18,y)-.05*ss(-.4,-1,y)+.02*nz((a*3,y*6,2)),math.sin(a)*R));p=p.lerp(q,k)
        P.append(p)
    m.add(P,F,lambda p,i:mix((.93,.93,.94),W,.5+1.2*nz(p,6)),.72);return finish(m,tris=3400,ao=.8,warm=.7)
def cone():
    m=Mo();n=10
    def rr(t):return ramp([(0,(.04,)),(.03,(.1,)),(.92,(.585,)),(.95,(.64,)),(1,(.62,))],t)[0]
    def lat(u,t):a=u*n+t*4.2;b=u*n-t*4.2;f=lambda x:abs((x%1)-.5)*2;return max(f(a),f(b))**7
    def fn(u,t):r=rr(t)*(1+(.055*lat(u,t) if t<.92 else .012*math.sin(u*T2*20)));a=u*T2;return(math.cos(a)*r,-1.35+1.43*t,math.sin(a)*r)
    m.grid(80,44,fn,lambda p,u,t:mix(mix(H('#D9964A'),H('#F2C27C'),lat(u,t)if t<.92 else .8),H('#B8712E'),.3*max(0,nz(p,3))+.35*ss(.15,0,t)),.62)
    m.grid(40,4,lambda u,t:(math.cos(u*T2)*(.6*(1-t)),.075-.09*ss(0,.3,t),math.sin(u*T2)*(.6*(1-t))),H('#D9964A'),.7);return finish(m,tris=4200,ao=.7)
def macaron():
    m=Mo()
    for s in(1,-1):
        def fn(u,t):
            a=u*T2
            if t<.72:q=t/.72*PI/2;r=.3*math.sin(q);y=.07+.12*math.cos(q)**.8
            else:q=(t-.72)/.28;r=.3+.03*math.sin(q*PI)*(1+.4*nz((a*9,q*4,s)))-.05*ss(.8,1,q);y=.07-.05*q
            return(math.cos(a)*r,s*y,math.sin(a)*r)
        m.grid(40,14,fn,lambda p,u,t:mix(W,(.93,.91,.9),.6*ss(.72,.76,t)+.4*max(0,nz(p,40))),.55)
    m.grid(36,5,lambda u,t:(math.cos(u*T2)*(.27+.022*math.sin(t*PI)),-.03+.06*t,math.sin(u*T2)*(.27+.022*math.sin(t*PI))),(1,1,1),.5);return finish(m,ao=.8)
F=dict(swirl=swirl,swirl_s=lambda:swirl(24,9),rose0=lambda:rose(0),rose1=lambda:rose(1),tulip0=lambda:tulip(0),tulip1=lambda:tulip(1),daisy0=lambda:daisy(0),daisy1=lambda:daisy(1),puff0=lambda:puff(0),puff1=lambda:puff(1),leafc=leafc,scoop=scoop,cone=cone,macaron=macaron)
FACE=set(F)
