# the run and the stand of every hero: weight, hips against shoulders, feet that hold the ground
import sys,json
from pose import *
from scipy.spatial.transform import Rotation as Ro
M='/home/claude/uwt/unity/Assets/Models/'
HE='azar dahham aylin thane orrin nyra borgan zafir cela sidra sarmad yazan nawara layal kairn orun ziren liora lotara aldren neris'.split()
HEAVY={'dahham','borgan','orun','orrin','aldren'}; LADY={'aylin','nyra','cela','liora','lotara','neris','nawara','layal','sidra'}
GOWN={'nyra':.5,'sidra':.78,'lotara':.8,'aldren':.82}
T=2/3; DUTY=.34; HALF=.42   # one stride covers 2*HALF/DUTY of ground, scaled by the length of the leg
SW=[(0,-.42,.09,40),(.2,-.55,.33,78),(.45,-.1,.41,62),(.7,.36,.25,12),(.88,.5,.09,-14),(1,.42,0,-7)]
def cr(P,s):
    P=np.array(P); i=int(np.clip(np.searchsorted(P[:,0],s,'right')-1,0,len(P)-2)); a,b=P[i],P[i+1]; h=b[0]-a[0]; u=(s-a[0])/h
    v0=np.array([-2*HALF/DUTY*(1-DUTY),0,0]); m=lambda j: (P[j+1]-P[j-1])[1:]/(P[j+1]-P[j-1])[0] if 0<j<len(P)-1 else (np.array([v0[0],.5,120]) if j==0 else np.array([v0[0],-.35,40]))
    return (2*u**3-3*u*u+1)*a[1:]+(u**3-2*u*u+u)*h*m(i)+(-2*u**3+3*u*u)*b[1:]+(u**3-u*u)*h*m(i+1)
def foot(p):
    p%=1
    if p<DUTY: u=p/DUTY; r=max(0,(u-.55)/.45); return np.array([HALF-2*HALF*u,.09*r**1.6,-7*(1-u*4)*(u<.25)+40*r**1.4])
    return cr(SW,(p-DUTY)/(1-DUTY))
def old(r,name):
    a=[x for x in r.j['animations'] if x['name']==name][0]; o={}
    for c in a['channels']:
        if c['target']['path']=='rotation': o[r.j['nodes'][c['target']['node']]['name']]=acc(r.j,r.B,a['samplers'][c['sampler']]['output']).astype(float)
    return o
def mean(q): q=q*np.sign((q@q[0]))[:,None]; q=q.mean(0); return Ro.from_quat(q/np.linalg.norm(q)).as_matrix()
def C(x): return np.cos(2*np.pi*x)
def arms(r,G,P,loc):
    for n,L in loc.items(): p=r.par[n]; P[n]=P[p]+G[p]@r.T[n]; G[n]=G[p]@L
def run(r,h):
    O=old(r,'run'); hv,ld=h in HEAVY,h in LADY; leg=np.linalg.norm(r.T['knL'])+np.linalg.norm(r.T['anL']); z=leg/.85; N=20; out=[]; free={s:not any(n.get('name','').startswith(('weapon'+s,'sword' if s=='R' else '#')) for n in r.j['nodes']) for s in 'LR'}; gw=GOWN.get(h,1); rest={k:mean(v) for k,v in O.items()}
    fx=.03 if hv else -.055 if ld else -.03; roll=6 if hv else 5.5 if ld else 4; yw=10 if ld else 9
    for i in range(N+1):
        p=i/N; a,b=foot(p)*[gw,gw**1.3,gw],foot(p+.5)*[gw,gw**1.3,gw]; y=-.115*z*gw-(.042 if hv else .034)*z*np.cos(4*np.pi*(p-.16)); s=C(p-.02); w=C(p-.17)
        k=dict(flat=1,hip=[.022*w*(1.7 if hv else 1),y,.012*np.sin(4*np.pi*p)],hr=[8 if not hv else 6,-yw*s,roll*w],sp=[(7 if hv else 9)+2*np.cos(4*np.pi*(p-.1)),yw*2.1*s,-roll*1.35*w],hd=[-15-1.5*np.cos(4*np.pi*(p-.05)),-yw*1.05*s,roll*.35*w],L=[0,-1,0],R=[0,-1,0],w=[0,0,1],fL=[fx,a[1]*z,a[0]*z,5,a[2]],fR=[fx,b[1]*z,b[0]*z,5,b[2]])
        G,P=r.solve(k); L={}
        for S,sg,c in(('L',1,C(p-.03)),('R',-1,-C(p-.03))):
            if free[S]: am=30 if hv else 36; L['sh'+S]=ax('z',sg*(15 if hv else 9 if ld else 11))@ax('y',-sg*8)@ax('x',6+am*c); L['el'+S]=ax('x',-76+17*c); L['ha'+S]=ax('x',-6)
            else: L['sh'+S]=ax('x',9*c+3*np.cos(4*np.pi*(p-.12)))@ax('z',sg*2.5*w*sg)@rest['sh'+S]; L['el'+S]=rest['el'+S]@ax('x',-4-5*np.cos(4*np.pi*(p-.2))); L['ha'+S]=rest['ha'+S]@ax('x',4*np.cos(4*np.pi*(p-.28)))
        for c,b0,am,lag in(('c1',14,3,.05),('c2',16,6,.17),('c3',12,9,.29),('h1',10,3,.08),('h2',12,6,.2),('h3',9,8,.32)):
            if c in O: L[c]=ax('x',b0+am*np.cos(4*np.pi*(p-lag)))@ax('z',-am*.7*C(p-.17-lag))
        for n in O:
            if n not in L and n not in G and n in r.par: L[n]=rest[n]
        arms(r,G,P,{n:L[n] for n in r.order if n in L}); out.append((T*i/N,G,P))
    return out
def idle(r,h):
    O=old(r,'idle'); hv,ld=h in HEAVY,h in LADY; N=40; out=[]; rest={k:mean(v) for k,v in O.items()}
    for i in range(N+1):
        p=i/N; br=C(2*p); w=C(p); lag=C(2*p-.12)
        k=dict(flat=1,hip=[.034*w+.012,-.035+.007*C(2*p-.05),0],hr=[1.5,-6+2.5*C(p-.1),2.6*w+(1.6 if ld else .6)],sp=[-1.5+2.6*br,8-3*C(p-.16),-3.4*w-(2 if ld else .6)],hd=[1-2.2*lag,-3+7*C(p-.3),.9*w],L=[0,-1,0],R=[0,-1,0],w=[0,0,1],fL=[.05 if hv else .015,0,.13,20,0],fR=[.05 if hv else .015,0,-.1,30,0])
        G,P=r.solve(k); L={}
        for S,sg in(('L',1),('R',-1)): L['sh'+S]=ax('z',sg*(1.8*br+1))@ax('x',2.2*C(2*p-.18)+1.5*C(p-.2)*sg)@rest['sh'+S]; L['el'+S]=rest['el'+S]@ax('x',-2-2.2*C(2*p-.25)); L['ha'+S]=rest['ha'+S]@ax('x',2.5*C(2*p-.32))
        for c,am,lg in(('c1',1.6,.05),('c2',2.4,.14),('c3',3.4,.24),('h1',1.4,.06),('h2',2.2,.15),('h3',3,.25)):
            if c in O: L[c]=ax('x',3+am*C(2*p-lg))@ax('z',-am*.9*C(p-lg))
        for n in O:
            if n not in L and n not in G and n in r.par: L[n]=rest[n]
        arms(r,G,P,{n:L[n] for n in r.order if n in L}); out.append((4*i/N,G,P))
    return out
if __name__=='__main__':
    ids=sys.argv[2].split(',') if len(sys.argv)>2 else HE; rows=[]
    for h in ids:
        r=Rig(M+h+'.glb'); F={'run':run(r,h),'idle':idle(r,h)}
        if sys.argv[1]=='w':
            r.bake=lambda keys: keys; r.write(F,M+h+'.glb'); print(h,end=' ')
        else:
            im=Image.new('RGB',(1500,250)); kw=dict(pitch=22)
            for i,(q,f,y) in enumerate([('run',0,78),('run',4,78),('run',10,78),('run',15,30),('run',5,200),('idle',0,25)]): im.paste(r.draw(*F[q][f][1:],yaw=y,**kw),(i*250,0))
            ImageDraw.Draw(im).text((5,5),h,fill=(255,255,255))
            rows.append(im)
    if rows:
        n=(len(rows)+1)//2; o=Image.new('RGB',(3000,250*n))
        for i,q in enumerate(rows): o.paste(q,(i//n*1500,i%n*250))
        o.save('/tmp/gait.jpg',quality=88)
