# the moves of LYSSARA: the rifle is placed first, and both hands go where it is
import sys,json
from pose import *
from gait import foot,C,HALF,DUTY
W='/home/claude/w/n19/'; GR=json.load(open(W+'grip.json')); RG=np.array(GR['R']); BL=np.stack(GR['L'],1); FORE=np.array(GR['fore'])
HL=np.stack([nz([-.8,0,.6]),nz(np.cross([0,1,0],nz([-.8,0,.6]))),[0,1,0]],1)   # fingers, thumb, palm of the left hand under the fore-end
def look(z,u):
    z=nz(z); x=nz(np.cross(u,z)); return np.stack([x,np.cross(z,x),z],1)
class Sniper(Rig):
    gap=0
    def solve(s,k):
        g=k.get; G={'root':np.eye(3)};P={'root':np.zeros(3)}
        def put(n,R): p=s.par[n]; P[n]=P[p]+G[p]@s.T[n]; G[n]=G[p]@R
        P['hips']=s.T['hips']+np.array(k['hip']); G['hips']=eu(k['hr']); put('spine',eu(np.array(k['sp'])*.45)); put('chest',eu(np.array(k['sp'])*.55)); c=G['chest']
        lk=look(k['lk'],[0,1,0])@ax('z',g('tilt',0)); H=c.T@lk; q=quat(H); q=q*np.sign(q[3] or 1); a=2*np.arccos(np.clip(q[3],-1,1)); x=q[:3]/(np.linalg.norm(q[:3])+1e-9)
        a=min(a,1.35); K=lambda t: np.eye(3)+np.sin(t)*np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]])+(1-np.cos(t))*np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]])@np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]); put('neck',K(a*.4)); put('head',K(a*.6))
        yw=ax('y',k['ry']); R=yw@look(k['rd'],k.get('ru',[0,1,0])); gp=P['chest']+yw@np.array(k['rp'])
        for S,sg in(('R',-1),('L',1)):
            if S=='R': GH=R@RG.T; w=gp-GH@s.T['wpR']
            else:
                GH=R@HL@BL.T; w=gp+R@FORE-GH@s.T['wpL']; f=k['lh']
                if f<1:
                    t=P['chest']+c@(s.T['shL']+np.array(k['L'])*(np.linalg.norm(s.T['elL'])+np.linalg.norm(s.T['haL']))); w=w*f+t*(1-f)
            d=np.linalg.norm(w-(P['chest']+c@s.T['sh'+S]))-(np.linalg.norm(s.T['el'+S])+np.linalg.norm(s.T['ha'+S])); s.gap=max(s.gap,d if S=='R' or k['lh']>.99 else 0)
            s.limb(G,P,'sh'+S,'el'+S,'ha'+S,w,yw@np.array(k['p'+S]),c,P['chest'])
            if S=='L' and k['lh']<1:
                free=G['elL']@ax('z',0); q0,q1=quat(free),quat(GH); q1=q1*(1 if q0@q1>0 else -1); q=q0*(1-k['lh'])+q1*k['lh']; q/=np.linalg.norm(q); from scipy.spatial.transform import Rotation as Ro; GH=Ro.from_quat(q).as_matrix()
            G['ha'+S]=GH
            f=np.array(k['f'+S]); r=s.foot0[0 if S=='L' else 1]; fw=ax('y',k['fy']); t=fw@(r+np.array([f[0]*sg,f[1],f[2]])); s.limb(G,P,'hip'+S,'kn'+S,'an'+S,t,fw@np.array([.22*sg+f[0]*sg*.8,.1,1.]),G['hips'],P['hips']); G['an'+S]=fw@ax('y',f[3]*sg)@ax('x',f[4])
        return G,P
    def keys(s,ks,fps=30):
        cur={};K=[]
        for t,k in ks: cur={**cur,**k}; K.append((t,dict(cur)))
        tm=np.array([t for t,_ in K]); n=int(round(tm[-1]*fps)); out=[]
        for i in range(n+1):
            t=min(tm[-1],i/fps); j=int(np.clip(np.searchsorted(tm,t+1e-9,'right')-1,0,len(K)-2)); u=np.clip((t-tm[j])/(tm[j+1]-tm[j]),0,1); e=K[j+1][1].get('e','s'); u=u*u*(3-2*u) if e=='s' else u**2.2 if e=='in' else 1-(1-u)**2.6 if e=='out' else u
            k={a:np.array(K[j][1][a],float)*(1-u)+np.array(K[j+1][1][a],float)*u for a in K[j][1] if a!='e'}; out.append((t,)+s.solve(k))
        return out
# standing ready, as on her sheet: the grip by the ribs, the muzzle low before her
B=dict(hip=[0,-.03,0],hr=[0,-10,0],sp=[1,8,0],lk=[0,-.02,1],tilt=0,ry=0,rp=[-.11,-.115,.15],rd=[.62,-.55,.56],ru=[.45,.8,.2],lh=1,L=[.5,-.7,.3],pR=[-.8,-.5,-.45],pL=[.75,-.6,-.1],fy=0,fL=[.0,0,.1,12,0],fR=[.02,0,-.1,26,0])
AIM=dict(hip=[0,-.09,.02],hr=[0,-34,0],sp=[4,-4,3],lk=[-.03,-.1,1],tilt=15,rp=[-.115,.185,.27],rd=[.03,.0,1],ru=[0,1,0],lh=1,pR=[-.85,-.35,-.2],pL=[.45,-.9,.0],fy=0,fL=[.06,0,.25,2,0],fR=[.09,0,-.22,44,0])
def shot(t0,k,A=AIM,e2=.36):   # the kick of one shot from an aimed stance
    r=np.array(A['rp']); up=lambda p,q,z: dict(rp=[r[0],r[1]+q,r[2]-z],rd=[A['rd'][0]+.02,p,1])
    return [(t0+.035,{**up(.2*k,.03*k,.085*k),'sp':[A['sp'][0]-9*k,A['sp'][1]-7*k,A['sp'][2]],'hip':[A['hip'][0],A['hip'][1]-.01,A['hip'][2]-.045*k],'lk':[-.02,.03,1],'e':'out'}),(t0+.11,{**up(.13*k,.02*k,.05*k),'e':'s'}),(t0+e2,{**A,'e':'s'})]
rs=lambda d: {**d}
A2={**AIM,'hip':[.01,-.12,.03],'hr':[0,-28,0],'sp':[6,-8,2]}
CLIPS={
 'atk1':[(0,B),(.13,{**AIM,'e':'out'}),(.2,AIM)]+shot(.2,1)+[(.87,B)],
 'atk2':[(0,B),(.13,{**A2,'e':'out'}),(.2,A2)]+shot(.2,1.15,A2)+[(.87,B)],
 # she draws the mist over herself and is gone
 'skill1':[(0,B),(.1,dict(hip=[0,-.2,-.02],hr=[10,-16,0],sp=[16,-10,0],lk=[0,-.25,1],rp=[-.2,-.2,.1],rd=[.35,-.75,.5],lh=0,L=[-.25,-.05,.75],pL=[.7,-.6,0],fL=[.04,0,.2,8,0],fR=[.06,0,-.26,34,14],e='out')),(.26,dict(hip=[0,-.16,.0],hr=[2,14,0],sp=[-4,26,0],lk=[0,.02,1],L=[.75,.55,.15],e='out')),(.42,dict(L=[.95,-.05,-.1],sp=[0,18,0])),(.9,B)],
 # a shot from the hip that throws them back, and her the other way
 'skill2':[(0,B),(.08,dict(hip=[0,-.2,.08],hr=[8,-40,0],sp=[8,-10,0],lk=[0,-.06,1],tilt=0,rp=[-.17,-.13,.26],rd=[.02,.02,1],ru=[.1,1,0],lh=1,fL=[.08,0,.36,4,0],fR=[.1,0,-.28,46,0],e='out')),(.11,{}),(.16,dict(hip=[0,-.12,-.2],hr=[-14,-46,0],sp=[-16,-14,0],lk=[0,.05,1],rp=[-.2,-.04,.06],rd=[.06,.62,1],fL=[.06,.16,.3,4,-24],fR=[.1,.03,-.3,46,8],e='out')),(.3,dict(hip=[0,-.26,-.16],hr=[4,-44,0],sp=[4,-10,0],lk=[0,-.02,1],rp=[-.18,-.1,.16],rd=[.05,.22,1],fL=[.08,0,.34,4,0],fR=[.12,0,-.42,48,16],e='s')),(.5,dict(hip=[0,-.2,-.06])),(1.0,B)]}
KN=dict(hip=[-.02,-.5,-.03],hr=[4,-38,0],sp=[8,-6,3],lk=[-.03,-.1,1],tilt=15,rp=[-.115,.185,.25],rd=[.03,0,1],ru=[0,1,0],lh=1,pR=[-.9,-.25,-.1],pL=[.35,-.95,.1],fL=[.05,0,.34,4,0],fR=[.04,.06,-.42,18,62])
ULT=[(0,B),(.16,dict(hip=[0,-.3,0],hr=[8,-24,0],sp=[8,0,0],rp=[-.15,.0,.24],rd=[.2,-.1,1],lk=[0,-.08,1],fL=[.05,0,.3,6,0],fR=[.05,.05,-.3,20,40],e='out')),(.34,{**KN,'e':'out'}),(.5,KN)]
for i in range(4): ULT+=[(.5+i*.42,KN)][:1 if i else 0]+shot(.5+i*.42,1.5 if i==3 else 1.0,KN,.33)
CLIPS['ult']=ULT+[(2.35,KN),(2.8,B)]
CLIPS['stun']=[(0,B),(.12,dict(hip=[-.02,-.1,-.06],hr=[-6,8,4],sp=[-14,10,6],lk=[.25,.25,1],tilt=-12,rp=[-.2,-.22,.14],rd=[.4,-.8,.5],lh=0,L=[.35,-.2,.6],e='out')),(.4,dict(hip=[.03,-.14,-.02],hr=[4,-4,-4],sp=[14,-8,-6],lk=[-.2,-.35,1],tilt=14,L=[.05,.25,.6])),(.75,dict(hip=[-.03,-.14,0],sp=[10,8,6],lk=[.2,-.3,1],tilt=-10)),(1.1,dict(hip=[.03,-.14,-.02],hr=[4,-4,-4],sp=[14,-8,-6],lk=[-.2,-.35,1],tilt=14))]
CLIPS['die']=[(0,B),(.14,dict(hip=[0,-.08,-.1],hr=[-10,6,0],sp=[-20,10,0],lk=[.1,.4,1],rp=[-.24,-.15,.2],rd=[.5,-.2,.8],lh=0,L=[.6,-.1,.35],fL=[.04,.05,.2,8,-12],fR=[.06,0,-.3,30,10],e='out')),(.45,dict(hip=[0,-.52,-.05],hr=[14,4,0],sp=[26,4,4],lk=[0,-.6,1],tilt=10,rp=[-.26,-.4,.26],rd=[.2,-.35,.9],L=[.35,-.75,.45],fL=[.04,.05,-.32,8,64],fR=[.04,.05,-.4,14,64],e='in')),(.62,dict(hip=[0,-.5,-.04],hr=[18,4,0])),(1.0,dict(hip=[.05,-.9,.12],hr=[78,20,8],sp=[14,8,6],lk=[.7,-.75,.5],tilt=20,rp=[-.3,-.02,.32],rd=[-.35,-.02,.95],ru=[.7,.7,0],L=[.6,.35,.35],fL=[.06,.0,-.75,10,86],fR=[.02,.0,-.82,20,88],pR=[-.8,.5,-.2],pL=[.8,.5,-.2],e='in')),(1.12,dict(hip=[.05,-.87,.12])),(1.4,dict(hip=[.05,-.9,.12]))]
def loop(r,N,T,f): return [(T*i/N,)+r.solve(f(i/N)) for i in range(N+1)]
def idle(p):
    b=C(2*p); l=C(2*p-.1); w=C(p); return {**B,'hip':[.026*w+.01,-.034+.012*b,0],'sp':[1+3*l,8+2.4*C(p-.2),-.8-1.6*w],'hr':[0,-10+2*w,1.2+1.8*w],'rp':[-.11,-.115+.011*l,.15],'rd':[.62+.04*w,-.55+.05*C(2*p-.18),.56],'lk':[.3*np.sin(2*np.pi*p),-.02+.02*l,1]}
def run(r):
    leg=np.linalg.norm(r.T['knL'])+np.linalg.norm(r.T['anL']); z=leg/.85
    def f(p):
        a,b=foot(p),foot(p+.5); y=-.125*z-.034*z*np.cos(4*np.pi*(p-.16)); s=C(p-.02); w=C(p-.17); c2=np.cos(4*np.pi*(p-.1))
        return dict(hip=[.02*w,y,.012*np.sin(4*np.pi*p)],hr=[11,-10*s,5*w],sp=[8+2*c2,8+15*s,-5*w],lk=[0,-.03+.01*c2,1],tilt=1.5*w,ry=5*s,rp=[-.085+.012*s,-.085+.016*c2,.16],rd=[.42+.04*s,-.4+.05*c2,.82],ru=[.45,.8,.2],lh=1,L=[0,-1,0],pR=[-.8,-.35,-.6],pL=[.8,-.6,-.1],fy=0,fL=[-.05,a[1]*z,a[0]*z,5,a[2]],fR=[-.05,b[1]*z,b[0]*z,5,b[2]])
    return loop(r,20,2/3,f)
# in the hall: weight on one leg, the rifle across her, a slow breath and a look around
def hall(p):
    u=lambda a,b_,e=.09:(lambda w:w*w*(3-2*w))(max(0,min((p-a)/e,(b_-p)/e,1)))
    b=np.cos(8*np.pi*p); l=np.cos(8*np.pi*(p-.03)); w=C(p); q=u(.1,.36); f=u(.48,.86,.1); return {**B,'hip':[-.05+.016*w,-.035+.007*b,0],'hr':[0,14+3*w,-4-1.2*w],'sp':[-1+2.6*l-4*f,-14-3*w+6*f,5],'lk':[.1+.1*np.sin(2*np.pi*p)-.5*q+.12*f,.02+.02*l+.16*f,1],'tilt':-4-4*q,'rp':[-.15,-.13+.008*l+.05*f,.18+.02*f],'rd':[.72-.12*f,.5+.02*l+.22*f,.48],'ru':[-.4,.85,.3],'pL':[.75,-.6,-.1],'fL':[.05,0,.17,26,0],'fR':[-.01,0,-.06,20,0]}
def all_(r):
    o={}
    for n,k in CLIPS.items(): r.gap=0; o[n]=r.keys(k); print(n,'reach',round(r.gap,3),end='  ')
    r.gap=0; o['idle']=loop(r,60,4.8,idle); print('idle',round(r.gap,3),end='  '); r.gap=0; o['run']=run(r); print('run',round(r.gap,3),end='  '); r.gap=0; o['pose']=loop(r,104,8.7,hall); print('hall',round(r.gap,3)); return o
if __name__=='__main__':
    r=Sniper(W+'layal0.glb'); r.j.setdefault('animations',[]); F=all_(r); r.bake=lambda k: k; r.write(F,W+'layal.glb')
