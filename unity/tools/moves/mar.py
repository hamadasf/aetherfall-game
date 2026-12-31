# the moves of MARLOW: an entertainer. The mirror floats over his palm and obeys his hands
import sys,json
from pose import *
from gait import foot,C
from scipy.spatial.transform import Rotation as Ro
W='/home/claude/w/n21/'; GR=json.load(open(W+'grip.json')); BA={s:np.stack(GR[s],1) for s in 'LR'}  # fingers, thumb, palm at rest
def mix(A,B,f):
    a,b=quat(A),quat(B); b=b*(1 if a@b>0 else -1); q=a*(1-f)+b*f; return Ro.from_quat(q/np.linalg.norm(q)).as_matrix()
class Jester(Rig):
    slide=('wpR',)
    def solve(s,k):
        G={'root':np.eye(3)};P={'root':np.zeros(3)}
        def put(n,R): p=s.par[n]; P[n]=P[p]+G[p]@s.T[n]; G[n]=G[p]@R
        P['hips']=s.T['hips']+np.array(k['hip']); G['hips']=eu(k['hr']); put('spine',eu(np.array(k['sp'])*.45)); put('chest',eu(np.array(k['sp'])*.55)); put('neck',eu(np.array(k['hd'])*.4)); put('head',eu(np.array(k['hd'])*.6)); c,cp=G['chest'],P['chest']; yw=ax('y',k['ry'])
        for S,sg in(('L',1),('R',-1)):
            A=np.linalg.norm(s.T['el'+S])+np.linalg.norm(s.T['ha'+S]); t=cp+c@(s.T['sh'+S]+np.array(k[S])*A); s.limb(G,P,'sh'+S,'el'+S,'ha'+S,t,c@np.array(k['p'+S]),c,cp)
            f=nz(k['d'+S]); n=np.array(k['n'+S],float); n=nz(n-f*(n@f)); th=np.cross(n,f)*sg; own=G['el'+S]; G['ha'+S]=mix(own,yw@np.stack([f,th,n],1)@BA[S].T,float(k['h'+S]))
            f=np.array(k['f'+S]); r=s.foot0[0 if S=='L' else 1]; fw=ax('y',k['fy']); t=fw@(r+np.array([f[0]*sg,f[1],f[2]])); s.limb(G,P,'hip'+S,'kn'+S,'an'+S,t,fw@np.array([.25*sg+f[0]*sg*.8,.1,1.]),G['hips'],P['hips']); G['an'+S]=fw@ax('y',f[3]*sg)@ax('x',f[4])
        pal=P['haR']+G['haR']@BA['R']@np.array([.09,0,.03]); hov=pal+yw@np.array(k['pr']); fre=cp+yw@np.array(k['pa']); f=float(k['pf']); P['wpR']=hov*(1-f)+fre*f; G['wpR']=yw@ax('z',k['pt'])@ax('y',k['ps']); return G,P
    def keys(s,ks,fps=30):
        cur={};K=[]
        for t,k in ks: cur={**{a:v for a,v in cur.items() if a!='e'},**k}; K.append((t,dict(cur)))
        tm=np.array([t for t,_ in K]); n=int(round(tm[-1]*fps)); out=[]
        for i in range(n+1):
            t=min(tm[-1],i/fps); j=int(np.clip(np.searchsorted(tm,t+1e-9,'right')-1,0,len(K)-2)); u=np.clip((t-tm[j])/(tm[j+1]-tm[j]),0,1); e=K[j+1][1].get('e','s'); u=u*u*(3-2*u) if e=='s' else u**2.2 if e=='in' else 1-(1-u)**2.6 if e=='out' else u
            out.append((t,)+s.solve({a:np.array(K[j][1][a],float)*(1-u)+np.array(K[j+1][1][a],float)*u for a in K[j][1] if a!='e'}))
        return out
# at ease before a fight: the right palm up with the mirror over it, the left behind the hip, light on his feet
B=dict(hip=[0,-.035,0],hr=[0,-10,1],sp=[1,6,-1],hd=[0,4,3],ry=0,R=[-.22,-.42,.62],pR=[-.6,-.8,-.2],dR=[-.15,.05,1],nR=[0,1,-.1],hR=1,L=[.42,-.78,.02],pL=[.7,-.2,-.7],dL=[.2,-.9,.4],nL=[-1,-.2,0],hL=.6,pr=[0,.27,.02],pa=[0,.2,.5],pf=0,pt=0,ps=0,fy=0,fL=[.0,0,.12,14,0],fR=[.02,0,-.1,28,0])
CLIPS={
 # a flick of the wrist: the mirror tips and lets a splinter go
 'atk1':[(0,B),(.14,dict(hip=[0,-.06,-.03],hr=[-2,-28,0],sp=[-4,-22,0],hd=[2,40,0],R=[-.6,.1,.2],pR=[-.8,-.5,-.4],dR=[-.4,.7,.1],nR=[.2,.2,1],pr=[.02,.16,.12],pt=-20,L=[.35,-.3,.65],e='out')),(.29,dict(hip=[0,-.08,.05],hr=[5,14,0],sp=[8,20,0],hd=[-6,-28,0],R=[.06,-.02,.93],dR=[.1,-.1,1],nR=[.2,-.8,.2],pr=[0,.12,.22],pt=0,L=[.62,-.62,-.2],fL=[.03,0,.24,8,0],fR=[.04,0,-.2,34,14],e='in')),(.42,dict(R=[.12,-.12,.9])),(.87,B)],
 'atk2':[(0,B),(.14,dict(hip=[0,-.07,-.02],hr=[0,24,0],sp=[-2,30,0],hd=[2,-46,0],R=[.45,.0,.55],pR=[-.5,-.8,.1],dR=[.8,.4,.2],nR=[0,0,-1],pr=[.02,.16,.1],pt=24,L=[.6,-.5,.1],e='out')),(.3,dict(hip=[0,-.09,.05],hr=[4,-18,0],sp=[6,-26,0],hd=[-4,40,0],R=[-.55,.08,.78],dR=[-.5,.0,.9],nR=[-.6,-.6,.2],pr=[-.02,.12,.22],pt=-10,L=[.3,-.5,.55],fL=[.03,0,.22,8,0],fR=[.04,0,-.2,34,12],e='in')),(.44,dict(R=[-.68,-.05,.66])),(.87,B)],
 # both arms open like a fan, and the mirror stands before him while it breaks into shards
 'skill1':[(0,B),(.1,dict(hip=[0,-.14,-.05],hr=[2,-20,0],sp=[12,-14,0],hd=[-8,26,0],R=[.12,-.2,.62],pR=[-.7,-.6,-.3],dR=[.4,.2,.8],nR=[0,1,.2],L=[-.1,-.22,.62],pL=[.7,-.6,-.2],dL=[-.4,.2,.8],nL=[0,1,.2],hL=1,pa=[0,.16,.48],pf=1,ps=90,fL=[.04,0,.26,8,0],fR=[.05,0,-.22,36,12],e='out')),(.17,dict(hip=[0,-.08,.06],hr=[-2,6,0],sp=[-8,4,0],hd=[4,-6,0],R=[-.62,.14,.72],dR=[-.4,.5,.8],nR=[.3,-.1,1],L=[.6,.1,.74],dL=[.4,.5,.8],nL=[-.3,-.1,1],pa=[0,.24,.66],ps=180,e='out')),(.34,dict(R=[-.72,.2,.62],L=[.7,.18,.62],ps=420,e='l')),(.52,dict(R=[-.78,.1,.56],L=[.76,.06,.56],ps=660,e='l')),(.9,{**B,'ps':720})],
 # a turn on one heel, a bow, and he is elsewhere
 'skill2':[(0,B),(.08,dict(hip=[0,-.2,0],hr=[10,60,0],sp=[14,30,0],hd=[0,-20,0],R=[.1,-.2,.5],L=[-.05,-.35,.5],pf=.4,pa=[0,.5,.2],ps=120,fL=[.0,0,.06,20,0],fR=[.0,.04,-.06,20,20],e='out')),(.24,dict(hip=[0,.05,0],hr=[-4,240,0],sp=[-8,30,0],hd=[0,30,0],R=[-.8,.35,.1],L=[.8,.3,.1],dR=[-.9,.4,0],nR=[0,0,1],dL=[.9,.4,0],nL=[0,0,1],hL=1,pf=0,ps=300,fy=230,fL=[-.02,.05,.0,16,22],fR=[-.02,.05,-.04,16,28],e='s')),(.42,dict(hip=[0,-.16,0],hr=[4,372,0],sp=[8,16,0],hd=[-6,-6,0],R=[-.85,-.1,.3],L=[.7,-.3,.4],fy=360,fL=[.03,0,.24,14,0],fR=[.05,0,-.2,34,14],ps=360,e='out')),(.62,dict(hip=[0,-.13,-.04],hr=[22,356,0],sp=[26,4,0],hd=[-10,0,4],R=[-.75,-.35,.35],dR=[-.6,-.2,.8],nR=[0,1,0],L=[-.12,-.5,.55],dL=[-.9,.2,.3],nL=[0,-.2,-1])),(1.0,{**B,'hr':[0,350,1],'fy':360,'ps':360})],
 # the mirror goes up, turns in the light, and is hurled
 'ult':[(0,B),(.12,dict(hip=[0,-.2,-.04],hr=[6,-26,0],sp=[12,-20,0],hd=[-12,34,0],R=[-.3,-.5,.4],pf=.2,pa=[0,.6,.2],ps=60,L=[.5,-.4,.5],e='out')),(.24,dict(hip=[0,.02,.02],hr=[-8,-6,0],sp=[-18,-6,0],hd=[-10,8,0],R=[-.28,.92,.2],pR=[-.9,.1,-.1],dR=[0,1,.1],nR=[0,.1,1],L=[.8,.35,.2],dL=[.7,.6,.3],nL=[0,0,1],hL=1,pf=0,pr=[.02,.32,.02],ps=260,fL=[.02,.0,.16,12,0],fR=[.03,.03,-.18,30,30],e='out')),(.36,dict(hip=[0,-.13,.12],hr=[10,20,0],sp=[20,24,0],hd=[-14,-34,0],R=[.05,-.02,.96],pR=[-.8,-.5,0],dR=[.05,.1,1],nR=[0,-.3,1],pr=[0,.1,.36],ps=360,L=[.75,-.25,-.45],fL=[.04,0,.38,4,0],fR=[.06,0,-.3,40,24],e='in')),(.6,dict(hip=[0,-.12,.09],sp=[14,18,0],R=[.0,-.02,.95],dR=[.0,.7,.6],nR=[0,-.4,1])),(.85,dict(R=[-.1,.12,.88],dR=[.0,.9,.3],nR=[0,.2,1],hR=1)),(1.37,{**B,'ps':360})],
 'stun':[(0,B),(.12,dict(hip=[-.02,-.1,-.06],hr=[-6,8,4],sp=[-14,10,6],hd=[-10,20,-12],R=[-.6,-.25,.5],L=[.6,-.2,.5],dR=[-.4,-.4,.6],dL=[.4,.2,.8],nL=[0,-1,0],pf=.7,pa=[-.45,-.25,.35],pt=50,e='out')),(.4,dict(hip=[.03,-.14,-.02],hr=[4,-4,-4],sp=[14,-8,-6],hd=[16,-14,12],R=[-.35,-.45,.6],L=[.3,-.4,.6],pt=70)),(.75,dict(hip=[-.03,-.14,0],hr=[2,2,4],sp=[10,8,6],hd=[12,16,-12],pt=40)),(1.1,dict(hip=[.03,-.14,-.02],hr=[4,-4,-4],sp=[14,-8,-6],hd=[16,-14,12],pt=70))],
 'die':[(0,B),(.14,dict(hip=[0,-.08,-.1],hr=[-10,6,0],sp=[-20,10,0],hd=[-20,10,0],R=[-.6,.2,.5],L=[.7,.1,.4],pf=.6,pa=[-.3,.35,.4],pt=30,fL=[.04,.05,.2,8,-12],fR=[.06,0,-.3,30,10],e='out')),(.45,dict(hip=[0,-.42,-.05],hr=[14,4,0],sp=[26,4,4],hd=[30,0,6],R=[-.4,-.7,.45],L=[.35,-.75,.45],hL=0,hR=.3,pf=1,pa=[-.5,-.5,.35],pt=80,fL=[.04,.05,-.3,8,64],fR=[.04,.05,-.38,14,64],e='in')),(.62,dict(hip=[0,-.4,-.04],hr=[18,4,0])),(1.0,dict(hip=[.05,-.8,.12],hr=[78,20,8],sp=[14,8,6],hd=[0,50,10],R=[-.75,.3,.35],L=[.6,.35,.35],pa=[-.55,-.02,.3],pt=92,fL=[.06,.0,-.7,10,86],fR=[.02,.0,-.77,20,88],pR=[-.8,.5,-.2],pL=[.8,.5,-.2],e='in')),(1.12,dict(hip=[.05,-.77,.12])),(1.4,dict(hip=[.05,-.8,.12]))]}
def loop(r,N,T,f): return [(T*i/N,)+r.solve(f(i/N)) for i in range(N+1)]
S=lambda p: np.sin(2*np.pi*p)
def bump(p,a,b,e=.05): u=np.clip((p-a)/e,0,1); v=np.clip((b-p)/e,0,1); w=min(u,v); return w*w*(3-2*w)
# in a match: a light bounce, the mirror turning over the palm, a look to each side
def idle(p):
    b=C(3*p); l=C(3*p-.1); w=C(p); return {**B,'hip':[.022*w,-.035+.01*b,0],'hr':[0,-10+3*w,1+2.4*w],'sp':[1+2.4*l,6-3*w,-1-2.6*w],'hd':[-1.5*l,4+12*S(p),3-3*w],'R':[-.22,-.42+.03*l,.62],'L':[.42+.02*l,-.78+.02*b,.02],'pr':[.01*S(2*p),.27+.022*S(3*p),.02],'pt':5*S(2*p),'ps':360*p}
def run(r):
    leg=np.linalg.norm(r.T['knL'])+np.linalg.norm(r.T['anL']); z=leg/.85
    def f(p):
        a,b=foot(p),foot(p+.5); y=-.115*z-.036*z*np.cos(4*np.pi*(p-.16)); s=C(p-.02); w=C(p-.17); c2=np.cos(4*np.pi*(p-.1)); g=C(p-.03)
        return {**B,'hip':[.02*w,y,.012*np.sin(4*np.pi*p)],'hr':[9,-9*s,5*w],'sp':[8+2*c2,17*s,-6*w],'hd':[-15-1.5*c2,-9*s,2*w],'R':[-.3,-.4+.03*c2,.5+.08*g],'L':[.3-.1*g,-.6+.1*abs(g),.1-.5*g],'pL':[.6,-.3,-.9],'hL':.15,'pr':[-.02,.27+.02*c2,-.05],'pt':-8*w,'ps':-14*s,'fL':[-.03,a[1]*z,a[0]*z,5,a[2]],'fR':[-.03,b[1]*z,b[0]*z,5,b[2]]}
    return loop(r,20,2/3,f)
# in the hall: he plays with the mirror, passes it over his head from palm to palm, looks at the one who watches and tips his cap
def hall(p):
    b=C(4*p); l=C(4*p-.1); w=C(p); a=bump(p,.36,.74,.1); q=bump(p,.44,.66,.09); k=dict(B)
    k.update(hip=[-.035+.02*w,-.035+.006*b,0],hr=[0,8+3*w,-3+1.5*w],sp=[-1+2.2*l,-6-3*w,4-1.5*w],hd=[-2-1.4*l+4*a,-2+13*S(p)*(1-a)+4*a,-6+4*w+8*a],fL=[.05,0,.16,26,0],fR=[-.01,0,-.06,22,0],pt=6*S(2*p),ps=720*p)
    k['R']=np.array([-.34,-.4+.02*l,.55]); k['L']=np.array([.44,-.72+.02*l,.1])*(1-a)+np.array([.3,.42,.62])*a; k['pL']=np.array([.7,-.2,-.7])*(1-a)+np.array([.9,-.2,.2])*a
    k['dL']=np.array([.2,-.9,.4])*(1-a)+np.array([-.35,.75,-.1])*a; k['nL']=np.array([-1,-.2,0])*(1-a)+np.array([-.6,-.2,-.8])*a; k['hL']=.6+.4*a; k['pr']=[.01*S(2*p),.28+.025*S(3*p)+.12*q,.02]; return k
def all_(r):
    o={n:r.keys(k) for n,k in CLIPS.items()}; o['idle']=loop(r,72,4.8,idle); o['run']=run(r); o['pose']=loop(r,120,8,hall); return o
def make(): r=Jester(W+'yazan0.glb'); r.j.setdefault('animations',[]); return r
if __name__=='__main__':
    r=make(); F=all_(r)
    if len(sys.argv)>1 and sys.argv[1]=='w': r.bake=lambda k: k; r.write(F,W+'yazan.glb'); print('written')
    else:
        sys.path.insert(0,W); import cv2; from view import draw,tcol
        z=np.load(W+'body2.npz'); im=cv2.imread('/home/claude/w/n9/yazan_p.png'); iw=cv2.imread('/home/claude/uwt/unity/Assets/Tex/yazanW_d.png'); j,B_=r.j,r.B; A=lambda i:acc(j,B_,i); pr=j['meshes'][0]['primitives'][0]; q=j['meshes'][1]['primitives'][0]; p=pr['attributes']; V=A(p['POSITION']).astype(float); UV=A(p['TEXCOORD_0']); J=A(p['JOINTS_0']).astype(int); Wt=A(p['WEIGHTS_0']).astype(float); I=A(pr['indices']).reshape(-1,3).astype(int); nm=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]; wv,wu,wi=A(q['attributes']['POSITION']).astype(float),A(q['attributes']['TEXCOORD_0']),A(q['indices']).reshape(-1,3).astype(int); CO=np.r_[tcol(UV,I,im),tcol(wu,wi,iw)]; IA=np.r_[I,wi+len(V)]
        def sk(G,P):
            G=dict(G);P=dict(P)
            for k in nm:
                if k not in G: a=r.par[k]; G[k]=G[a]; P[k]=P[a]+G[a]@r.T[k]
            M=np.stack([np.c_[G[k],P[k]-G[k]@r.rest(k)] for k in nm]); return np.r_[np.einsum('ni,nijk,nk->nj',Wt,M[J],np.c_[V,np.ones(len(V))]),(G['wpR']@wv.T).T+P['wpR']]
        rows=[]
        for spec in sys.argv[2:]:
            n,ts,yaw=spec.split(':'); fr=F[n]; row=[]
            for t in ts.split(','):
                f=min(fr,key=lambda a:abs(a[0]-float(t))); m=draw(sk(f[1],f[2]),IA,CO,float(yaw),10,W=330,H=430,z=185,at=(0,.98,0)); cv2.putText(m,f'{n} {f[0]:.2f}',(6,18),0,.5,(0,255,255),1); row.append(m)
            rows.append(np.hstack(row))
        w=max(a.shape[1] for a in rows); cv2.imwrite(sys.argv[1],np.vstack([np.pad(a,((0,0),(0,w-a.shape[1]),(0,0))) for a in rows]))
