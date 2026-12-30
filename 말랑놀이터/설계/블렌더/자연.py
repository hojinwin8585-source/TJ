"""나무 · 덤불 · 전나무 · 바위. 잎은 밝은 회색으로 만들어 앱에서 색을 입힘"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from 틀 import *
def lf(lo,hi):
    y0,y1=lo,hi
    def f(p,g,i):
        k=ss(y0,y1,p.y+.25*p.z);c=mix((.64,.74,.64),(1,1,.9),.62*k+.32*g**.8*(.5+k*.5));return mix(c,(1,1,.72),.2*((i*37)%10)/10)
    return f
def crown():
    m=Mo();B=[(0,.25,0,.85),(-.6,-.1,.12,.6),(.58,-.05,.1,.62),(.1,.75,.2,.5),(-.42,.3,.52,.42),(.52,.24,.42,.4),(-.45,.55,-.1,.45),(.5,.55,-.1,.42),(0,-.1,.5,.5),(0,.1,-.5,.55)];blob(m,B,(0,.2,0),lf(-.6,1.15),.9,5,230,.1,3);return finish(m,tris=2600,ao=.85,dist=.3)
def bush():
    m=Mo();B=[(0,.55,0,.8),(-.72,.36,.06,.56),(.74,.38,.02,.6),(-.3,.9,-.05,.52),(.36,.92,-.05,.5),(-.35,.35,.4,.45),(.4,.35,.4,.42)];blob(m,B,(0,.45,0),lf(-.1,1.3),.9,4,150,.1,8);m.v=[Vector((p.x,max(p.y,-.05),p.z*.82))for p in m.v];return finish(m,tris=900,ao=.85,dist=.3,ground=True)
def trunk():
    m=Mo()
    def fn(u,t):a=u*T2;r=(.17+.13*(1-t)**3+.05*ss(.8,1,t))*(1+.06*math.cos(5*a)*(1-t)+.05*nz((math.cos(a)*2,t*2,math.sin(a)*2)));return(math.cos(a)*r+.03*math.sin(t*3),1.35*t,math.sin(a)*r)
    m.grid(18,10,fn,lambda p,u,t:mix(mix(H('#8A5F40'),H('#B58A60'),.5+.6*math.sin(u*T2*7+2*nz(p,3))),H('#6E4A32'),.35*ss(.75,1,t)),.9);m.tube([(.05,.75,0),(.3,1.05,.05),(.45,1.35,.08)],.07,8,5,H('#9A6E4C'),.9);m.tube([(-.05,.85,0),(-.28,1.1,.08),(-.42,1.35,.1)],.06,8,5,H('#9A6E4C'),.9);return finish(m,ao=.8,ground=True)
def pine():
    m=Mo()
    for j,(r,h,y)in enumerate(((.92,1.0,.5),(.76,.95,.98),(.58,.85,1.5),(.38,.75,2.0))):
        n=13-j*2
        def fn(u,t):
            a=u*T2;w=abs(math.sin(a*n/2+j));R=r*t**.92*(1-.2*(1-w)*ss(.45,1,t))+.004;return(math.cos(a)*R,y+h*(1-t)-.12*w*ss(.6,1,t)*r+.03*nz((math.cos(a)*3,t*4,math.sin(a)*3+j)),math.sin(a)*R)
        m.grid(n*4,8,fn,lambda p,u,t:mix((.52,.68,.62),(1,1,.82),.15+.5*t+.3*abs(math.sin(u*PI*n+j))*ss(.3,1,t)+.25*nz(p,6)),.9);m.grid(n*4,2,lambda u,t:(lambda q:(q[0]*(1-t*.8),q[1]+.08*t,q[2]*(1-t*.8)))(fn(u,1)),(.4,.52,.5),.95)
    return finish(m,ao=.75)
def rock():
    m=Mo();V,F=ico(3);m.add([Vector((d.x*(.95+.3*nz(d,1.4)),max(-.1,d.y*.62*(1+.35*nz(d,1.9,3))),d.z*.75*(1+.25*nz(d,1.5,6))))for d in V],F,lambda p,i:mix((.72,.72,.78),(1,1,1),.35+.5*ss(-.1,.6,p.y)+.4*nz(p,4)),.9);return finish(m,tris=420,ao=.7,ground=True)
F=dict(crown=crown,bush=bush,trunk=trunk,pine=pine,rock=rock);FACE=set(F)
