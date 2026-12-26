"""말랑 놀이터 효과음 만들기 → snd-fx.js
   쓰는 법: python3 make_fx.py <ESC-50 폴더> <임시 폴더> <snd-fx.js>
   real(): 원작자가 권리를 푼 CC0 녹음(freesound.org, ESC-50 모음)에서 자른 것. 나머지는 여기서 계산해 만든 소리."""
import sys,glob,os,subprocess,base64,json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,sosfilt,resample_poly
ESC,TMP,OUT=sys.argv[1:4];SR=32000;R=np.random.default_rng(7);os.makedirs(TMP,exist_ok=True)
n=lambda d:int(d*SR);T=lambda d:np.arange(n(d))/SR
def flt(x,kind,f,o=2):
    f=np.clip(np.atleast_1d(f),20,SR/2*.97);return sosfilt(butter(o,f if len(f)>1 else f[0],kind,fs=SR,output='sos'),x)
bp=lambda x,a,b,o=2:flt(x,'bandpass',[a,b],o);hp=lambda x,f,o=2:flt(x,'highpass',f,o);lp=lambda x,f,o=2:flt(x,'lowpass',f,o)
nz=lambda d:R.standard_normal(n(d))
def ad(d,a=.004,k=5):t=T(d);return np.minimum(1,t/a)*np.exp(-k*np.maximum(0,t-a)/d)
def mix(d,*parts):
    y=np.zeros(n(d))
    for at,x,*g in parts:
        i=n(at);e=min(len(y),i+len(x))
        if e>i:y[i:e]+=x[:e-i]*(g[0] if g else 1)
    return y
def modal(d,f0,ratios,amps,decs,a=.0015):
    t=T(d);y=np.zeros(len(t))
    for r,g,k in zip(ratios,amps,decs):
        if f0*r<SR*.47:y+=g*np.sin(2*np.pi*f0*r*t+R.random()*6)*np.exp(-t/k)
    return y*np.minimum(1,t/a)
def sweep(d,f1,f2,p=1.,wob=0,wf=6):
    t=T(d);k=(t/d)**p;f=f1*(f2/f1)**k*(1+wob*np.sin(2*np.pi*wf*t));return np.sin(2*np.pi*np.cumsum(f)/SR)
def tilt(f,d,k=6,h=(1,.35,.12)):t=T(d);return sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h))*np.exp(-k*t/d)*np.minimum(1,t/.004)
def bubble(f,d=.07,r=1.8):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+r*t/d))/SR)*np.exp(-4.5*t/d)*np.minimum(1,t/.004)
def grains(d,rate,fn):
    y=np.zeros(n(d)+n(.6));t=0
    while True:
        t+=R.exponential(1/rate)
        if t>=d:break
        g=fn();i=n(t);y[i:i+len(g)]+=g*(.35+.65*R.random())
    return y[:n(d)]
def norm(x,p=.9):return x/(np.abs(x).max()+1e-9)*p
def fade(x,a=.003,b=.03):
    x=x.copy();i,j=n(a),n(b);x[:i]*=np.linspace(0,1,i);x[-j:]*=np.linspace(1,0,j)**1.5;return x
def room(x,w=.12,d=.35):
    ir=nz(d)*np.exp(-T(d)*14);ir=lp(ir,5200);ir/=np.sqrt((ir**2).sum());y=np.convolve(x,ir)*w;y[:len(x)]+=x;return y
def real(i,a,b,lo=70,hi=14500):
    r,x=wavfile.read(glob.glob(f'{ESC}/audio/{i}-*.wav')[0]);x=x.astype(float)/32768
    x=resample_poly(x,320,441) if r==44100 else x
    x=x-x.mean();x=sosfiltfilt(butter(2,[lo,min(hi,15000)],'bandpass',fs=SR,output='sos'),x);return x[n(a):n(b)]
def even(x,w=.25,k=.7):
    """크기를 고르게(반복용)"""
    e=np.sqrt(np.convolve(x**2,np.ones(n(w))/n(w),'same')+1e-9);return x*(e.mean()/e)**k
def loop(x,L,cf=.25):
    """끝과 처음을 겹쳐 이어 붙여, 어디서 돌려도 끊기지 않게. 0.1초부터 L 만큼 돌리면 됨"""
    c=min(n(cf),len(x)-n(L));assert c>n(.025),(len(x)/SR,L);x=x[:n(L)+c].copy();k=np.linspace(0,1,c);h=x[:c]*np.sqrt(k)+x[n(L):n(L)+c]*np.sqrt(1-k);y=np.concatenate([h,x[c:n(L)]]);return np.concatenate([y,y[:n(.25)]])
glock=lambda f,d=.9:modal(d,f,[1,2.76,5.4],[1,.22,.08],[d*.3,d*.12,d*.05])
def horn(f,d):t=T(d);return sum(np.sin(2*np.pi*f*k*t*(1+.003*np.sin(2*np.pi*5.5*t)))*a for k,a in((1,1),(2,.6),(3,.42),(4,.22),(5,.1)))*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)
F={};LOOP={}
def one(k,x,v=.9,a=.003,b=.03):F[k]=fade(norm(x,v),a,b)
def lp_(k,x,L,v=.6):F[k]=norm(loop(x,L),v);LOOP[k]=L
W=lambda c,d=.5:np.concatenate([np.sin(np.linspace(0,np.pi,n(c)))**1.4,np.zeros(max(0,n(d)-n(c)))])
# ---------- 진짜 녹음 ----------
lp_('pour',even(real('5-205589-A',1.75,4.6,160)),2.2)
one('splash',real('5-241846-A',3.2,4.05,90),b=.2)
one('drip',real('3-164594-A',.08,.75,120),b=.2)
lp_('teeth',even(real('5-218196-A',1.15,3.9,500),.4),2.24)
one('knock',real('5-235644-A',.1,.84,60),b=.1)
lp_('fire',even(real('4-181563-A',.3,4.6,180),.5,.5),3)
one('wave',real('5-208810-A',.35,3.3,90)*np.sin(np.linspace(0,np.pi,n(2.95)))**.6,b=.5,a=.4)
lp_('dryer',even(real('5-263902-A',.3,3,120)),2)
one('laugh',real('4-164243-A',.03,1.28,300),b=.12)
one('laugh2',real('4-164243-A',2.93,3.85,300),b=.15)
one('gulp',real('3-133977-A',0,.3,90),b=.06)
one('sneeze',real('5-221593-A',.36,1.2,200),b=.15)
one('snore',real('5-234145-A',2.25,3.4,80),b=.2)
lp_('engine',even(real('3-154758-A',.3,3,60)),2)
lp_('truck',even(real('3-128160-A',.3,3.3,55)),2.4)
one('firework',real('2-117616-A',1.93,3.25,50),b=.5)
one('firework2',real('2-117616-A',.72,1.75,50),b=.35)
one('hen',real('4-200330-A',1.15,2.9,250),b=.2)
one('sheep',real('2-182508-A',2.4,3.55,200),b=.15)
one('frog',real('5-187201-A',.95,1.9,900),b=.2,a=.05)
# ---------- 부엌 ----------
def chop(f=170,c=1.):  # 칼이 채소를 지나 도마에 '탁'
    cr=grains(.05,420,lambda:bp(nz(.006),1800,7500)*np.exp(-T(.006)*500))*np.linspace(1,.3,n(.05))
    th=modal(.16,f,[1,2.3,3.9,5.6],[1,.55,.3,.18],[.03,.02,.012,.008])+bp(nz(.16),500,2600)*np.exp(-T(.16)*90)*.35
    return mix(.26,(0,norm(cr),.55*c),(.045,norm(th),1))
for i,(f,c) in enumerate([(165,1),(182,.8),(150,1.25)]):one(f'chop{i+1}',room(chop(f,c),.06,.12))
one('slice',mix(.3,(0,bp(nz(.16),2600,9000)*W(.16,.16),.5),(0,grains(.16,260,lambda:bp(nz(.005),2500,9000)*np.exp(-T(.005)*600)),.5),(.15,modal(.14,190,[1,2.4,4.1],[1,.4,.2],[.028,.016,.01]),.9)))
one('bite',mix(.42,*[(.0+.13*i,norm(grains(.09,700,lambda:bp(nz(.005),900,5200)*np.exp(-T(.005)*500))*ad(.09,.004,4)),1-.25*i) for i in range(3)]))  # 아삭
one('munch',mix(.86,*[(.24*i,norm(lp(grains(.13,320,lambda:bp(nz(.012),300,2300)*np.exp(-T(.012)*220)),3000)*W(.13,.13)),.9-.12*i) for i in range(3)]))
one('dough',mix(.42,(0,lp(nz(.3),700)*W(.26,.3),1.2),(.02,sweep(.26,190,85)*W(.26,.26),.6),(.1,grains(.2,45,lambda:bubble(300+R.random()*300,.04,.6)),.3)))
one('pat',mix(.22,(0,lp(nz(.12),900)*ad(.12,.002,8),1),(0,modal(.18,120,[1,1.7],[1,.4],[.04,.02]),.9)))
lp_('sizzle',(lambda d:hp(real('4-161127-A',.2,4.6,2200),2600)[:n(d)]*(1+.25*np.sin(2*np.pi*1.3*T(d)))/.06*.05+grains(d,55,lambda:bp(nz(.004),3000,10000)*np.exp(-T(.004)*700))*.09+grains(d,9,lambda:bp(nz(.012),1500,6000)*np.exp(-T(.012)*260))*.12)(3.4),3)
lp_('boil',grains(3.4,34,lambda:bubble(R.uniform(190,620),R.uniform(.04,.1),R.uniform(.5,1.6)))+lp(nz(3.4),420)*.12+grains(3.4,10,lambda:bubble(R.uniform(650,1100),.035,1.2))*.4,3)
def ting(f):return modal(.16,f,[1,2.76,5.4],[1,.5,.25],[.05,.03,.015])
lp_('whisk',mix(2.3,*[(i*.145+R.random()*.02,mix(.2,(0,ting(2300+R.random()*900),.22),(0,bp(nz(.12),1400,6000)*W(.11,.12),.55),(.01,lp(nz(.12),700)*W(.12,.12),.8)),.7+.3*(i%2)) for i in range(15)]),2.03)
lp_('spread',mix(2.4,*[(i*.33,bp(nz(.3),500,2600)*W(.29,.3),1 if i%2 else .75) for i in range(7)])+grains(2.4,26,lambda:bubble(R.uniform(260,520),.05,.5))*.25,1.98)
lp_('sprinkle',grains(1.8,190,lambda:bp(nz(.003),4200,11500)*np.exp(-T(.003)*900))+grains(1.8,40,lambda:modal(.02,R.uniform(3500,6500),[1],[1],[.004]))*.35,1.4)
lp_('squeeze',(lp(nz(1.9),1500)*.6+grains(1.9,60,lambda:bubble(R.uniform(180,420),.05,.8)))*(1+.35*np.sin(2*np.pi*5*T(1.9))),1.6)
one('squirt',mix(.4,(0,bp(nz(.3),500,3200)*W(.28,.3)*(1+.7*np.sin(2*np.pi*26*T(.3))),1),(.05,sweep(.2,240,420)*W(.2,.2),.3)))
one('pan',room(mix(.5,(0,modal(.45,410,[1,1.52,2.4,3.6,5.1],[1,.7,.5,.35,.2],[.14,.1,.07,.05,.03])),(0,bp(nz(.05),1500,6000)*ad(.05,.001,8),.3)),.08,.2))
one('plate',modal(.6,1480,[1,2.32,3.86,5.2],[1,.6,.35,.2],[.16,.1,.06,.04])+modal(.6,1493,[1,2.33],[.6,.3],[.15,.09]))
one('clink',mix(.8,(0,modal(.7,2350,[1,2.71,4.9],[1,.45,.2],[.24,.13,.06])),(.045,modal(.7,2790,[1,2.7],[1,.35],[.22,.11]),.75)))
one('ovenbell',room(modal(1.2,2093,[1,2.0,2.98,4.2],[1,.4,.3,.12],[.42,.24,.16,.08]),.1,.3),b=.3)
one('fridge',mix(.6,(0,lp(nz(.09),900)*ad(.09,.003,6),1),(.02,modal(.18,95,[1,2.1],[1,.4],[.06,.03]),1),(.08,bp(nz(.42),500,2600)*np.exp(-T(.42)*7)*.18),(.12,grains(.3,18,lambda:ting(2600+R.random()*1500)*.18),.6)))
one('crinkle',grains(.55,330,lambda:bp(nz(.004),2600,11000)*np.exp(-T(.004)*650)*R.random()**2)*(.35+.65*np.abs(np.sin(2*np.pi*3.3*T(.55)))),b=.12)
one('tear',grains(.42,900,lambda:bp(nz(.003),1800,9000)*np.exp(-T(.003)*900))*np.linspace(.4,1,n(.42)),b=.06)
one('cork',mix(.3,(0,sweep(.07,380,1500,.6)*ad(.07,.002,3),1),(.01,bp(nz(.06),900,5000)*ad(.06,.001,7),.4)))
lp_('blender',(lambda t:sum(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*7*t))*a for f,a in((196,.5),(392,.35),(588,.3),(1180,.14)))+bp(nz(2.3),900,6000)*.4+grains(2.3,30,lambda:lp(nz(.02),900)*ad(.02,.002,5))*.7)(T(2.3)),2)
# ---------- 씻고 닦고 꾸미기 ----------
lp_('shower',hp(real('4-161127-A',.2,4.2,400),700)+grains(4,40,lambda:bubble(R.uniform(700,1900),.03,.8))[:n(4)]*.05,3)
lp_('scrub',mix(2.2,*[(i*.21,bp(nz(.2),1500,6500)*W(.18,.2)*(1 if i%2 else .7),1) for i in range(10)])+grains(2.2,60,lambda:bubble(R.uniform(500,1500),.025,.7))*.12,1.89)
lp_('sweep',mix(2.6,*[(i*.46,grains(.4,900,lambda:bp(nz(.003),1500,7500)*np.exp(-T(.003)*800))*W(.38,.4),1 if i%2 else .75) for i in range(6)]),2.3)
lp_('comb',mix(2.2,*[(i*.42,grains(.34,300,lambda:bp(nz(.004),2200,8500)*np.exp(-T(.004)*600))*W(.33,.34),1) for i in range(6)]),2.1)
lp_('paint',mix(2.2,*[(i*.37,bp(nz(.34),900,4200)*W(.33,.34),1 if i%2 else .7) for i in range(6)])+grains(2.2,14,lambda:bubble(R.uniform(400,800),.03,.4))*.1,1.85)
lp_('polish',mix(2.,*[(i*.24,bp(nz(.2),1800,5200)*W(.2,.2)*.6+sweep(.2,1500 if i%2 else 1250,1750 if i%2 else 1500)*W(.2,.2)*.16,1) for i in range(9)]),1.68)
lp_('spray',bp(nz(1.4),2600,12000)*(1+.15*np.sin(2*np.pi*9*T(1.4))),1.1)
one('snip',mix(.34,(0,mix(.1,(0,bp(nz(.05),3000,12000)*np.linspace(.2,1,n(.05)),.5),(.045,ting(4100),.8))),(.17,mix(.1,(0,bp(nz(.05),3000,12000)*np.linspace(.2,1,n(.05)),.5),(.045,ting(4450),.9)))))
lp_('sew',mix(1.9,*[(i*.075,mix(.07,(0,modal(.05,320,[1,2.8,5.3],[1,.6,.35],[.012,.008,.005]),1),(.03,bp(nz(.02),2500,8000)*ad(.02,.001,6),.4)),1 if i%2 else .8) for i in range(25)])+np.sin(2*np.pi*110*T(1.9))*.05,1.5)
one('fabric',bp(nz(.4),700,4200)*W(.36,.4)*(1+.4*R.standard_normal(n(.4))),b=.08)
one('zip',grains(.36,420,lambda:bp(nz(.003),2500,8000)*np.exp(-T(.003)*900))*np.linspace(.5,1,n(.36))+sweep(.36,500,1500)*.05)
one('snap',mix(.1,(0,modal(.06,900,[1,2.6,4.4],[1,.6,.4],[.01,.007,.004])),(.012,bp(nz(.03),2500,9000)*ad(.03,.001,7),.5)))
one('stamp',mix(.3,(0,modal(.2,140,[1,2.2,3.7],[1,.5,.2],[.05,.025,.012])),(0,lp(nz(.08),1800)*ad(.08,.002,7),.6),(.13,sweep(.05,500,900)*ad(.05,.003,4),.18)))
one('peel',mix(.35,(0,sweep(.22,240,820,1.4)*W(.24,.22+.0)[:n(.22)],.6),(0,grains(.24,300,lambda:bp(nz(.004),1500,6000)*np.exp(-T(.004)*600)),.35),(.23,sweep(.05,700,1300)*ad(.05,.002,4),.5)))
# ---------- 물건 ----------
one('coin',mix(.75,(0,modal(.3,2637,[1,2.41,3.9],[1,.5,.3],[.05,.035,.02]),.8),(.075,modal(.65,3520,[1,2.38,3.6],[1,.4,.2],[.2,.1,.05]),1)),b=.15)
one('register',mix(1.1,(0,modal(.08,300,[1,2.5,4.2],[1,.6,.4],[.02,.012,.008]),.7),(.06,modal(.08,360,[1,2.5],[1,.6],[.02,.012]),.6),(.15,modal(.9,2349,[1,2.0,3.01],[1,.45,.2],[.32,.18,.1]),.8)),b=.2)
one('doorbell',mix(1.5,(0,modal(1.,1319,[1,2.76,5.4],[1,.3,.1],[.36,.14,.06])),(.32,modal(1.15,1047,[1,2.76,5.4],[1,.3,.1],[.45,.16,.07]))),b=.3)
one('jingle',mix(.9,*[(i*.09+R.random()*.03,modal(.4,R.choice([3136,3520,3951,4186]),[1,1.51,2.7],[1,.5,.25],[.09,.06,.03]),.5+.5*R.random()) for i in range(6)]),b=.2)
one('shutter',mix(.3,(0,bp(nz(.02),2500,9000)*ad(.02,.001,6),1),(.0,modal(.05,700,[1,2.4,4.6],[1,.7,.5],[.01,.007,.005]),.8),(.09,bp(nz(.05),1800,7000)*ad(.05,.002,5),.7),(.1,modal(.05,520,[1,2.4],[1,.6],[.012,.008]),.7)))
one('paper',bp(nz(.34),1500,8000)*W(.3,.34)*(1+.8*np.clip(R.standard_normal(n(.34)),-1,1)),b=.08)
one('cardflip',mix(.18,(0,bp(nz(.09),1300,7500)*W(.09,.09),.8),(.075,bp(nz(.03),900,5000)*ad(.03,.001,6),1)))
one('open',mix(.5,(0,modal(.08,420,[1,2.3],[1,.4],[.015,.01]),.6),(.05,bp(nz(.3),300,1500)*W(.3,.3)*.35),(.05,sweep(.32,260,420,1,.02,13)*W(.32,.32),.22),(.36,modal(.12,150,[1,2.2],[1,.4],[.03,.015]),.7)))
one('machine',mix(.62,*[(i*.1,modal(.09,260+60*(i%2),[1,2.7,4.1],[1,.4,.2],[.02,.01,.007]),.7) for i in range(6)])+sweep(.62,170,240)*.12)
lp_('motor',(lambda t:np.sign(np.sin(2*np.pi*92*t))*.1+np.sin(2*np.pi*184*t+2*np.sin(2*np.pi*4*t))*.4+np.sin(2*np.pi*276*t)*.2+lp(nz(1.9),1200)*.15)(T(1.9)),1.5)
def chuff(v=1):return bp(nz(.2),260,2400)*ad(.2,.02,5)*v+lp(nz(.2),180)*ad(.2,.02,5)*1.2
lp_('chug',mix(2.4,*[(i*.25,chuff(1 if i%4==0 else .62),1) for i in range(9)]),2.0)
one('whistle',(lambda t:sum(np.sin(2*np.pi*f*t*(1+.004*np.sin(2*np.pi*6*t))) for f in(622,740,932))+bp(nz(.95),900,4000)*.25)(T(.95))*np.concatenate([np.linspace(0,1,n(.06)),np.ones(n(.29)),np.zeros(n(.09)),np.linspace(0,1,n(.05)),np.ones(n(.95)-n(.06)-n(.29)-n(.09)-n(.05))]),b=.2)
one('heartbeat',mix(.8,(0,lp(modal(.22,104,[1,2.1,3.2],[1,.6,.3],[.05,.035,.02]),900)),(.27,lp(modal(.2,124,[1,2.1,3.2],[1,.6,.3],[.045,.03,.02]),900),.75)),b=.1)
one('grow',mix(.6,(0,sweep(.55,220,880,1.3,.02,18)*W(.55,.55),.8),(0,sweep(.55,440,1760,1.3)*W(.55,.55),.2)))
one('hoof',mix(.62,*[(at,modal(.09,f,[1,2.2,3.6],[1,.5,.2],[.016,.01,.006]),v) for at,f,v in((0,820,1),(.12,680,.8),(.3,840,1),(.42,690,.8))]))
one('step',mix(.12,(0,modal(.09,230,[1,2.1],[1,.4],[.02,.01])),(0,bp(nz(.05),500,2600)*ad(.05,.003,6),.4)))
one('squeak',mix(.32,(0,sweep(.12,1250,1750)*W(.12,.12),1),(0,sweep(.12,2500,3500)*W(.12,.12),.3),(.15,sweep(.15,1700,1150)*W(.15,.15),.9),(.15,sweep(.15,3400,2300)*W(.15,.15),.25)))
one('clap',mix(.12,(0,bp(nz(.09),900,3400)*np.exp(-T(.09)*70)),(.007,bp(nz(.08),1200,4200)*np.exp(-T(.08)*90),.7)))
one('crack',mix(.7,(0,modal(.12,520,[1,2.2,3.9],[1,.7,.5],[.02,.012,.008]),1),(.01,grains(.16,160,lambda:bp(nz(.006),1500,9000)*np.exp(-T(.006)*500)),.7),(.06,glock(2637,.6),.5),(.13,glock(3520,.5),.35)),b=.15)
one('honk',mix(.5,(0,horn(392,.16)+horn(494,.16),.8),(.22,horn(392,.26)+horn(494,.26),.8)),b=.05)
# ---------- 만화 같은 소리 ----------
one('boing',(lambda t:np.sin(2*np.pi*np.cumsum(210*(1+.55*np.exp(-t*5)*np.sin(2*np.pi*(13-9*t)*t))+130*t)/SR)*np.exp(-t*5)+.3*np.sin(4*np.pi*np.cumsum(210*(1+.5*np.exp(-t*5)*np.sin(2*np.pi*(13-9*t)*t)))/SR)*np.exp(-t*7))(T(.6)),b=.1)
one('hop',mix(.2,(0,sweep(.15,300,640,.7)*ad(.15,.006,3.2),1),(0,sweep(.15,600,1280,.7)*ad(.15,.006,4),.18)))
one('land',mix(.2,(0,sweep(.09,210,95)*ad(.09,.003,4),1),(0,lp(nz(.09),700)*ad(.09,.002,6),.45)))
for i,f in enumerate([420,520,640]):one(f'pop{i+1}',mix(.12,(0,sweep(.06,f,f*2.3,.8)*ad(.06,.002,3),1),(0,bp(nz(.012),1500,6000)*ad(.012,.001,5),.25)))
one('pick',mix(.14,(0,sweep(.1,520,980,.8)*ad(.1,.004,3),1),(0,modal(.1,1560,[1],[1],[.03]),.15)))
one('put',mix(.2,(0,modal(.16,330,[1,2.02,3.1],[1,.3,.12],[.045,.025,.012])),(0,lp(nz(.03),2400)*ad(.03,.001,6),.35)))
one('swish',bp(nz(.32),700,5200)*W(.3,.32),b=.06)
one('swoosh',(lambda x:sum(bp(x,a,a*2.2)*np.exp(-((T(.6)/.6-c)**2)/.03) for a,c in((400,.15),(800,.35),(1500,.55),(2600,.75))))(nz(.6)),b=.12)
one('bubblepop',mix(.16,(0,bubble(700,.06,2.4)),(.05,bp(nz(.02),2500,9000)*ad(.02,.001,6),.4)))
one('bubbles',mix(.9,*[(R.random()*.75,bubble(R.uniform(420,1300),R.uniform(.05,.09),1.5),.5+.5*R.random()) for i in range(13)]),b=.1)
one('blow',bp(nz(.75),450,2600)*np.sin(np.linspace(0,np.pi,n(.75)))**.8*(1+.2*R.standard_normal(n(.75))),b=.15)
one('slidewhistle',sweep(.55,520,1500,1.,.012,9)*W(.55,.55),b=.05)
one('zoom',mix(.8,(0,sweep(.8,900,240,1.2)*W(.8,.8),.35),(0,bp(nz(.8),500,3500)*W(.8,.8),.7)),b=.1)
# ---------- 반짝이와 칭찬 ----------
P=[1047,1175,1319,1568,1760,2093,2349,2637,3136,3520]
one('twinkle',mix(1.1,*[(i*.055,glock(f,.8),.75-.05*i) for i,f in enumerate([1568,2093,2637,3136])]),b=.3)
one('magic',mix(1.7,*[(i*.045,glock(f*1.0,1.),.7) for i,f in enumerate(P)],(0,hp(nz(1.2),6500)*W(1.2,1.2),.05)),b=.4)
one('fairy',mix(1.5,*[(R.random()*1.,glock(R.choice(P[4:])*R.choice([1,1.5]),.5),.25+.4*R.random()) for i in range(26)]),b=.4)
one('harp',mix(1.7,*[(i*.06,modal(1.2,f,[1,2,3,4],[1,.45,.2,.1],[.34,.2,.12,.07]),.7) for i,f in enumerate([392,440,523,587,659,784,880,1047,1175,1319])]),b=.4)
one('tada',room(mix(1.3,(0,horn(523,.13)+horn(659,.13)+horn(784,.13),.7),(.17,horn(523,.95)+horn(659,.95)+horn(784,.95)+horn(1047,.95)*.7,.7),(.17,glock(2093,1.)*.9),(.17,hp(nz(.9),5000)*np.exp(-T(.9)*5)*.28)),.12,.35),b=.3)
one('correct',mix(.9,(0,glock(1047,.7)),(0,tilt(523,.4),.3),(.11,glock(1568,.8)),(.11,tilt(784,.5),.3)),b=.2)
one('drumroll',mix(1.1,*[(i*.045,bp(nz(.05),250,5500)*ad(.05,.001,7)+modal(.05,185,[1,1.6],[1,.6],[.02,.012])*.5,.35+.65*i/22) for i in range(23)]),b=.08)
one('oops',mix(.45,(0,sweep(.17,430,340)*W(.18,.17)[:n(.17)]),(.19,sweep(.24,360,250)*W(.24,.24),.9)))
# ---------- 짧은 목소리: 작은 동물들의 '히히', '와', '음~' ----------
def voice(d,f0,vow,env,br=.03):
    """목청 떨림 + 입 모양(공명). f0: 높이 곡선, vow: [(공명 주파수들)...] 차례로 바뀜"""
    m=n(d);f=np.interp(np.linspace(0,1,m),np.linspace(0,1,len(f0)),f0);f=f*(1+.012*np.sin(2*np.pi*6*T(d)));ph=np.cumsum(f)/SR
    y=np.zeros(m);vs=np.array(vow,float);fr=np.array([np.interp(np.linspace(0,1,m),np.linspace(0,1,len(vs)),vs[:,j]) for j in range(vs.shape[1])])
    for h in range(1,26):
        fh=f*h;g=np.zeros(m)
        for j,(bw,a) in enumerate(((130,1),(180,.55),(260,.25))):g+=a/(1+((fh-fr[j])/bw)**2)
        y+=np.sin(2*np.pi*h*ph)*g*(fh<SR*.45)/h**.35
    y+=bp(nz(d),1500,6000)*br*np.abs(y).max();e=np.interp(np.linspace(0,1,m),np.linspace(0,1,len(env)),env);return y*e
A,I,O,U,M_=(950,1500,3000),(400,2700,3500),(560,950,2900),(420,900,2800),(300,1100,2600)
hee=lambda f:mix(.13,(0,bp(nz(.035),1800,6000)*W(.035,.035),.1),(.025,norm(voice(.1,[f*1.05,f,f*.92],[I,I],[0,1,.8,0]))))
one('hehe',mix(.6,*[(i*.13,hee(f),.95-.1*i) for i,f in enumerate([560,620,580,540])]))
one('hihi',mix(.5,*[(i*.12,hee(f),.95-.1*i) for i,f in enumerate([700,760,700])]))
one('wow',voice(.55,[400,560,620,430],[U,A,A,U],[0,.7,1,.8,0]))
one('yay',voice(.62,[480,680,760,700],[I,A,(700,2000,3100),I],[0,.9,1,.8,0]))
one('mmm',voice(.6,[380,470,430,360],[M_,M_],[0,.9,1,.7,0],.01))
one('ah',voice(.5,[440,520,420],[A,A],[0,1,.7,0]))
one('ohh',voice(.4,[430,520,470],[O,O],[0,1,.8,0]))
# ---------- 저장 ----------
D={};tot=0;rep=[]
for k,x in F.items():
    rms=np.sqrt((x**2).mean());act=x[np.abs(x)>.02];lo=np.sqrt((act**2).mean()) if len(act) else 1
    if np.abs(x).max()>5.2*lo:x=np.tanh(x/lo/3.6)*3.6;act=x[np.abs(x)>.08];lo=np.sqrt((act**2).mean())  # 튀는 끝을 둥글게
    g=min(.95/np.abs(x).max(),.17/lo);x=x*g;assert np.isfinite(x).all(),k
    w=f'{TMP}/{k}.wav';wavfile.write(w,SR,(np.clip(x,-1,1)*32767).astype(np.int16));m=f'{TMP}/{k}.mp3'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','32000','-b:a','56k','-map_metadata','-1',m],check=True)
    b=open(m,'rb').read();tot+=len(b);D[k]=base64.b64encode(b).decode();rep.append((k,round(len(x)/SR,2),round(float(np.sqrt((x[np.abs(x)>.02]**2).mean())),3),round(float(np.abs(x).max()),2)))
js='''/* 말랑 놀이터 — 효과음 소리 파일(ML.FX). 설계/소리/make_fx.py 가 만듭니다. 손으로 고치지 마세요.
   진짜 녹음은 모두 원작자가 권리를 푼 CC0 입니다(freesound.org, ESC-50 모음에서 고름): 물 따르기 205589 · 첨벙 241846 · 물방울 164594 · 양치 218196 · 노크 235644 · 장작 181563 · 파도 208810 · 바람 263902 ·
   웃음 164243 · 꿀꺽 133977 · 에취 221593 · 코골이 234145 · 지프 154758 · 트럭 128160 · 불꽃놀이 117616 · 닭 200330 · 양 182508 · 개구리 187201 · 비 161127. 나머지는 계산으로 만든 소리입니다. */
(()=>{window.ML=window.ML||{};window.ML.FX={L:'''+json.dumps(LOOP)+''',D:'''+json.dumps(D,separators=(',',':'))+'''};})();
'''
open(OUT,'w',encoding='utf-8').write(js);print(len(F),'sounds',tot//1024,'KB mp3,',len(js)//1024,'KB js');print(' '.join(f'{a}:{b}/{c}/{d}' for a,b,c,d in rep))
