# every hero stands in a way of his own: he breathes, shifts his weight, looks about and does something that only he would do
import sys,json
from pose import *
from gait import old,mean,arms,C,HEAVY,LADY
O_='/tmp/orig/'; M='/home/claude/uwt/unity/Assets/Models/'
S=lambda p: np.sin(2*np.pi*p)
def bump(p,a,b,e=.08): u=np.clip((p-a)/e,0,1); v=np.clip((b-p)/e,0,1); w=min(u,v); return w*w*(3-2*w)
def add(k,**d):
    for a,v in d.items(): k[a]=np.array(k[a],float)+np.array(v,float)
def to(k,f,**d):
    for a,v in d.items(): k[a]=np.array(k.get(a,v),float)*(1-f)+np.array(v,float)*f
HIP=dict(L=[.13,-.74,.06],pL=[1,-.1,-.5])
F=dict(fL=[.02,0,.12,18,0],fR=[.02,0,-.08,26,0])
WD=dict(fL=[.07,0,.12,20,0],fR=[.07,0,-.1,30,0])
B={ # the stand of each: hands in lengths of the arm from the shoulder, and where the weapon points
 'thane': dict(**F,hr=[0,8,-2],sp=[-3,-8,3],hd=[0,2,-2],R=[-.42,-.84,.2],w=[-.03,1,.03],pR=[-.8,-.6,-.4],**HIP),
 'borgan':dict(**WD,hr=[0,6,0],sp=[-3,-4,0],hd=[2,0,0],R=[-.16,-.32,.42],w=[-.18,.72,-.66],pR=[-.8,-.8,0],L=[.3,-.62,.42],wL=[-.25,.93,.25]),
 'kairn': dict(**WD,hip=[0,-.1,0],hr=[10,-16,0],sp=[12,10,0],hd=[-18,6,0],R=[-.45,-.72,.25],w=[-.3,.25,.9],L=[.5,-.66,.3],wL=[.35,.3,.9]),
 'azar':  dict(**WD,hr=[0,0,0],sp=[-2,0,0],hd=[3,0,0],R=[.24,-.6,.5],w=[.02,-1,.12],L=[-.2,-.53,.56],pR=[-1,-.3,-.1],pL=[1,-.3,-.1]),
 'aylin': dict(**F,hr=[0,14,-4],sp=[-2,-16,5],hd=[0,4,-3],R=[-.2,-.22,.4],w=[-.1,.93,-.32],pR=[-.7,-.9,.1],**HIP),
 'nyra':  dict(**F,hr=[0,10,-3],sp=[-3,-12,4],hd=[-3,4,-2],R=[-.5,-.12,.62],pR=[-.7,-.8,0],L=[.32,-.86,.16],pL=[.8,-.3,-.6]),
 'cela':  dict(**F,hr=[0,-12,3],sp=[-2,10,-4],hd=[0,2,3],R=[-.14,-.74,.05],pR=[-1,-.1,-.5],L=[.42,-.6,.42],wL=[.1,.3,1]),
 'sidra': dict(**F,hr=[0,6,-2],sp=[-1,-4,2],hd=[2,0,-3],R=[-.42,-.5,.42],w=[-.1,1,.06],pR=[-1,-.5,0],L=[.3,-.86,.2],pL=[.8,-.3,-.6]),
 'zafir': dict(**WD,hip=[0,-.07,0],hr=[6,-14,0],sp=[8,6,0],hd=[-8,8,0],R=[-.3,-.62,.42],w=[-.15,-.25,1],L=[.42,-.72,.12],wL=[.25,-.5,.8]),
 'nawara':dict(**F,hr=[0,16,-4],sp=[-1,-14,6],hd=[0,2,-5],R=[-.1,-.1,.52],w=[-.35,.9,.25],pR=[-.8,-.8,0],**HIP),
 'liora': dict(**F,hr=[0,16,-2],sp=[-2,-10,3],hd=[0,0,-2],R=[-.3,-.86,.12],pR=[-.8,-.2,-.6],L=[.28,-.42,.62],wL=[.05,.45,.9]),
 'lotara':dict(**F,hr=[0,-10,5],sp=[-2,8,-7],hd=[0,2,5],R=[-.74,-.22,.34],w=[-.6,.5,.45],pR=[-.6,-.9,0],L=[.55,-.5,.3],wL=[.5,.3,.8]),
 'aldren':dict(**WD,hr=[0,0,0],sp=[-3,0,0],hd=[2,0,0],R=[-.3,-.52,.5],w=[.02,-1,.14],pR=[-1,-.2,-.3],L=[.46,-.72,.28],wL=[-.1,.95,.3]),
 'orrin': dict(**WD,hr=[0,4,0],sp=[-2,-3,0],hd=[2,0,2],R=[-.5,-.42,.45],w=[-.03,1,.05],L=[.3,-.5,.66],pL=[1,-.2,-.1]),
 'orun':  dict(**WD,hr=[0,-6,0],sp=[-3,4,0],hd=[2,0,0],R=[-.46,-.66,.3],w=[-.12,.8,.6],L=[.32,-.58,.42],wL=[-.25,.93,.25]),
 'neris': dict(**WD,hip=[0,-.08,0],hr=[4,-18,4],sp=[8,12,-5],hd=[-8,6,3],R=[-.3,-.4,.5],w=[-.3,.75,.6],L=[.5,-.7,.1],wL=[.4,-.3,.85]),
 'ziren': dict(**WD,hr=[0,-12,2],sp=[-2,10,-2],hd=[0,2,1],R=[-.18,-.24,.42],w=[-.2,.72,-.66],pR=[-.7,-.9,0],L=[.46,-.78,.18],wL=[.25,-.55,.8]),
 'sarmad':dict(**F,hr=[0,6,-2],sp=[-4,-4,2],hd=[-2,-2,0],R=[-.55,-.6,.42],w=[-.15,.96,.12],pR=[-.8,-.6,-.4],L=[.34,-.84,.18],pL=[.8,-.3,-.6]),
 'dahham':dict(**WD,hip=[0,-.06,0],hr=[6,0,0],sp=[10,0,0],hd=[-12,0,0],R=[-.5,-.62,.4],w=[-.1,.35,.93],L=[.55,-.66,.28],pL=[1,-.2,-.3])}
def look(k,p,a,b,yaw,pit=0,e=.07): f=bump(p,a,b,e); add(k,hd=[pit*f,yaw*f,0],sp=[0,yaw*.18*f,0])
def tap(p,at,h): u=np.clip((p-at)/.05,0,1); return h*np.sin(np.pi*u)
def thane(k,p):
    look(k,p,.12,.34,-26); f=bump(p,.5,.86,.09); to(k,f,R=[-.42,-.12,.6],w=[-.1,.9,.45],L=[.4,-.3,.5],sp=[-7,-14,3],hd=[-4,8,-2]); add(k,R=[0,tap(p,.4,.12)+tap(p,.92,.1),0])
def borgan(k,p):
    f=bump(p,.45,.72,.07); add(k,R=[0,.1*f*abs(S(p*7)),0],w=[0,.12*f*abs(S(p*7)),0]); look(k,p,.1,.36,24); f=bump(p,.76,.96,.06); add(k,sp=[-6*f,0,0],hd=[-10*f,0,0],L=[0,.1*f,.08*f])
def kairn(k,p):
    f=bump(p,.38,.78,.08); to(k,f,R=[-.02,-.02,.62],w=[.75,.5,.1],pR=[-.9,-.6,0],hd=[-10,-10,-6]); add(k,hd=[0,14*S(p*2)*(1-f),0],hip=[.02*S(p*2),0,0]); t=bump(p,.5,.7,.05); add(k,w=[0,.5*t*S((p-.5)*5),0])
def azar(k,p):
    f=bump(p,.5,.84,.08); to(k,f,R=[-.34,-.1,.62],w=[-.25,.85,.4],L=[.2,-.74,.1],pL=[1,-.2,-.5],pR=[-.8,-.8,-.1],sp=[-4,-16,0],hd=[-2,14,0]); look(k,p,.12,.38,20)
def aylin(k,p):
    look(k,p,.08,.3,24); f=bump(p,.42,.8,.08); to(k,f,R=[-.1,-.2,.75],w=[.2,.12,1],L=[.1,-.32,.72],pL=[.9,-.7,0],sp=[2,6,2],hd=[4,-8,0]); add(k,R=[0,.05*f*S(p*6),0])
def nyra(k,p):
    a=S(p*2); add(k,R=[.03*a,.06*a,0]); f=bump(p,.42,.8,.1); to(k,f,R=[-.34,-.02,.72],L=[.34,-.02,.72],pL=[.7,-.8,0],sp=[-8,0,0],hd=[-8,0,0]); add(k,R=[.1*f*S(p*5),.08*f*C(p*5),0],L=[-.1*f*S(p*5),-.08*f*C(p*5),0]); look(k,p,.1,.32,-20)
def cela(k,p):
    f=bump(p,.44,.82,.08); to(k,f,L=[.2,.02,.95],wL=[.05,.95,.3],R=[.06,-.02,.6],pR=[-1,.1,0],sp=[0,-26,-2],hd=[0,30,0]); q=bump(p,.56,.72,.05); add(k,R=[-.22*q,.04*q,-.28*q]); look(k,p,.1,.32,-22)
def sidra(k,p):
    look(k,p,.08,.32,16,5); f=bump(p,.44,.82,.1); to(k,f,R=[-.4,.02,.6],w=[-.2,.96,.1],L=[.5,-.1,.6],pL=[.6,-.9,0],sp=[-8,0,0],hd=[-10,0,0]); add(k,L=[0,.05*f*S(p*5),0])
def spin(k,key,p,a,b,n):
    u=np.clip((p-a)/(b-a),0,1); u=u*u*(3-2*u); t=2*np.pi*n*u; w=np.array(k[key],float); c,s=np.cos(t),np.sin(t); k[key]=np.array([w[0],w[1]*c-w[2]*s,w[1]*s+w[2]*c])
def zafir(k,p):
    look(k,p,.06,.28,-28); f=bump(p,.36,.74,.08); to(k,f,R=[-.18,-.2,.6]); spin(k,'w',p,.44,.66,2); look(k,p,.76,.95,24)
def nawara(k,p):
    f=bump(p,.36,.76,.07); add(k,w=[.35*f*S(p*9),0,.25*f*S(p*9)],R=[.05*f*S(p*9),.04,0],hd=[-4*f,0,6*f]); add(k,hip=[.018*S(p*4),.008*abs(S(p*4)),0],hr=[0,0,3*S(p*4)]); look(k,p,.08,.3,-22)
def liora(k,p):
    look(k,p,.06,.28,26); f=bump(p,.4,.84,.08); to(k,f,L=[.24,.0,.94],wL=[0,1,.12],R=[.1,-.02,.58],pR=[-1,.1,0],sp=[0,-24,0],hd=[0,26,0]); q=bump(p,.52,.74,.06); add(k,R=[-.24*q,.06*q,-.3*q])
def lotara(k,p):
    a=S(p*2); b=C(p*2); add(k,hip=[.03*a,.006*abs(b),0],hr=[0,6*b,5*a],sp=[0,-8*b,-7*a],hd=[0,4*b,5*a],R=[.1*a,.18*b,.05*a],L=[.1*a,.2*b,-.05*a],w=[.2*b,0,.2*a],wL=[-.2*b,0,-.2*a]); f=bump(p,.5,.8,.09); to(k,f,R=[-.55,.6,.25],L=[.5,.45,.4],pL=[.9,-.3,0],hd=[-12,0,0])
def aldren(k,p):
    look(k,p,.08,.32,-20); f=bump(p,.46,.84,.08); to(k,f,R=[.08,-.06,.5],w=[.03,1,.06],pR=[-1,-.6,0],hd=[8,0,0],sp=[-5,0,0])
def orrin(k,p):
    add(k,L=[0,.04*S(p*2),0]); f=bump(p,.42,.8,.09); to(k,f,R=[-.5,-.1,.62],w=[-.15,.97,.15],L=[.45,-.05,.75],hd=[-10,-8,0]); look(k,p,.08,.3,18,4)
def orun(k,p):
    look(k,p,.06,.3,22); f=bump(p,.42,.8,.08); to(k,f,R=[-.3,.1,.5],w=[-.15,.98,-.1],pR=[-.9,-.6,0],L=[.34,-.3,.62],sp=[-7,-6,0],hd=[-8,0,0]); add(k,R=[0,.05*f*S(p*6),0])
def neris(k,p):
    a=S(p*2); add(k,hip=[.035*a,.01*C(p*4),0],hr=[0,5*C(p*2),4*a],sp=[0,-6*C(p*2),-7*a],hd=[0,12*C(p*2),4*a]); f=bump(p,.46,.78,.07); to(k,f,R=[.12,-.12,.6],w=[.7,.7,.1],L=[-.05,-.2,.58],wL=[-.7,.7,.1],pL=[1,-.6,0]); 
def ziren(k,p):
    look(k,p,.06,.28,-24); f=bump(p,.4,.8,.07); to(k,f,R=[.1,-.1,.66],w=[.62,.75,.2],L=[-.08,-.18,.66],wL=[-.62,.75,.2],pL=[1,-.6,0],hd=[2,0,0]); q=bump(p,.6,.72,.04); add(k,R=[-.4*q,.05*q,0],L=[.45*q,.05*q,0],sp=[-5*q,0,0])
def dahham(k,p):
    add(k,w=[.18*S(p*2),0,0],R=[.04*S(p*2),0,.05*C(p*2)]); look(k,p,.08,.34,26); look(k,p,.36,.58,-22); f=bump(p,.62,.92,.08); to(k,f,R=[-.42,-.2,.5],w=[-.2,.8,.5],sp=[-4,0,0],hd=[-16,0,0],L=[.6,-.35,.45]); 
def sarmad(k,p):
    look(k,p,.08,.32,-24); f=bump(p,.44,.82,.09); to(k,f,L=[.38,.06,.72],pL=[.8,-.7,0],sp=[-8,8,0],hd=[-9,10,-3],R=[-.62,-.35,.4],w=[-.25,.95,.1]); add(k,L=[.05*f*S(p*4),.05*f*C(p*4),0])
class Stand(Rig):
    def solve(s,k):
        G,P=super().solve(k)
        if not s.R: G['haR']=G['elR']@ax('x',-8)
        if not s.L: G['haL']=G['elL']@ax('x',-8)
        return G,P
def rig(h):
    r=Stand(O_+h+'.glb'); nm=[n.get('name','') for n in r.j['nodes']]; r.R=any(n.startswith(('weaponR','sword')) for n in nm); r.L='weaponL' in nm; r.h=h; return r
T=9.0
def tails(r,O,L,p,g=1):
    for c,am,lg in(('c1',1.6,.05),('c2',2.4,.14),('c3',3.4,.24),('h1',1.4,.06),('h2',2.2,.15),('h3',3,.25)):
        if c in O: L[c]=ax('x',3+am*g*C(4*p-lg))@ax('z',-am*.9*g*C(p-lg))
def hall(r):
    h=r.h; O=old(r,'idle'); hv,ld=h in HEAVY,h in LADY; N=108; out=[]; b0=B[h]; am=1.35 if hv else 1
    for i in range(N+1):
        p=i/N; br=C(4*p); lag=C(4*p-.1); w=C(p); k=dict(flat=1,hip=[0,-.035,0],hr=[0,0,0],sp=[0,0,0],hd=[0,0,0],pL=[.6,-.7,-.4],pR=[-.6,-.7,-.4],w=[0,1,.1]); k.update({a:np.array(v,float) for a,v in b0.items()})
        if not r.L: k.pop('wL',None)
        k['pL'],k['pR']=np.array(k['pL'],float),np.array(k['pR'],float)
        globals()[h](k,p); add(k,hip=[.018*w,.008*br*am,0],hr=[0,2*w,1.6*w],sp=[-3*br*am,-2*w,-2*w],hd=[2.6*lag*am,3*S(p*2),1.2*w],L=[0,.022*lag*am,0],R=[0,.022*lag*am,0]); G,P=r.solve(k); L={}
        tails(r,O,L,p)
        for n in L: G[n]=G[r.par[n]]@L[n]; P[n]=P[r.par[n]]+G[r.par[n]]@r.T[n]
        for n in r.order:
            if n in O and n not in G: G[n]=G[r.par[n]]@mean(O[n]); P[n]=P[r.par[n]]+G[r.par[n]]@r.T[n]
        out.append((T*p,G,P))
    return out
# in a match: his fighting stand, but breathing, weighing from foot to foot, watching both sides
ST={'kairn':(-.05,8,1.3,5.2),'zafir':(-.04,6,1.2,5.6),'neris':(-.05,5,1.5,5),'nawara':(0,0,1.5,4.8),'lotara':(0,-1,1.7,5.2),'dahham':(-.04,6,1.5,6.4),'borgan':(-.02,2,1.4,6.4),'orun':(-.02,2,1.4,6),'orrin':(0,0,1.3,6),'aldren':(-.01,0,1.2,6.4),'nyra':(0,-2,1.1,6),'sidra':(0,0,1.1,6),'sarmad':(0,-2,1.1,6),'azar':(-.02,3,1.2,5.6),'thane':(-.02,2,1.1,5.6),'ziren':(-.03,3,1.3,5),'aylin':(-.01,1,1.2,5.2),'cela':(0,0,1.2,5.4),'liora':(0,0,1.2,5.6)}
def idle(r):
    h=r.h; O=old(r,'idle'); hv,ld=h in HEAVY,h in LADY; out=[]; rest={k:mean(v) for k,v in O.items()}; dy,ln,am,D=ST[h]; N=int(D*12); ph=(sum(map(ord,h))%10)/10
    for i in range(N+1):
        p=i/N; br=C(3*p); w=C(p); lag=C(3*p-.1); g1=bump(p,.12,.36,.07); g2=bump(p,.56,.78,.07); s1=1 if ph<.5 else -1
        k=dict(flat=1,hip=[(.036*w+.008)*am,-.04+dy+.012*br*am,.008*S(p)],hr=[1.5+ln*.4,-6+3.5*C(p-.1),(2.8*w+(1.6 if ld else .6))*am],sp=[-1.5+ln*.6+3.6*br*am,8-4*C(p-.16),(-3.8*w-(2 if ld else .6))*am],hd=[1-ln*.7-3*lag,-3+s1*(20*g1-17*g2),.9*w-3*s1*(g1-g2)],L=[0,-1,0],R=[0,-1,0],w=[0,0,1],fL=[.05 if hv else .02,0,.13,20,0],fR=[.05 if hv else .02,0,-.1,30,0])
        G,P=r.solve(k); L={}; q=bump(p,.4,.56,.06)
        for S_,sg in(('L',1),('R',-1)): L['sh'+S_]=ax('z',sg*(2.8*br*am+1))@ax('x',(3*C(3*p-.18)+2*C(p-.2)*sg)*am-(9*q if sg<0 else 0))@rest['sh'+S_]; L['el'+S_]=rest['el'+S_]@ax('x',-2-3.2*C(3*p-.25)*am-(12*q if sg<0 else 0)); L['ha'+S_]=rest['ha'+S_]@ax('x',3.2*C(3*p-.32)+(8*q if sg<0 else 0))
        tails(r,O,L,p,1.3)
        for n in O:
            if n not in L and n not in G and n in r.par: L[n]=rest[n]
        arms(r,G,P,{n:L[n] for n in r.order if n in L}); out.append((D*p,G,P))
    return out
if __name__=='__main__':
    ids=sys.argv[2].split(',') if len(sys.argv)>2 else list(ST)
    if sys.argv[1]=='w':
        for h in ids: r=rig(h); F={'idle':idle(r)}; F.update({'pose':hall(r)} if h in B else {}); r.bake=lambda k: k; r.write(F,M+h+'.glb'); print(h,end=' ')
    else:
        rows=[]
        for h in ids:
            r=rig(h); f=hall(r) if sys.argv[1]=='hall' else idle(r); im=Image.new('RGB',(260*7,310)); n=len(f)-1
            for i in range(7): t=f[int(n*i/7)]; q=r.draw(t[1],t[2],W=260,H=310,yaw=-12,pitch=6,z=118 if h!='orrin' else 84); ImageDraw.Draw(q).text((5,5),f'{h} {t[0]:.1f}',fill=(255,255,255)); im.paste(q,(i*260,0))
            rows.append(im)
        o=Image.new('RGB',(260*7,310*len(rows))); [o.paste(q,(0,310*i)) for i,q in enumerate(rows)]; o.save(sys.argv[3],quality=85)
