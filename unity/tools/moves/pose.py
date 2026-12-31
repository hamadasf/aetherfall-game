# writes new moves for a hero: poses in his own space (z forward, x to his left), limbs solved to points
import numpy as np, json, struct, sys
from gi import load, acc
from PIL import Image, ImageDraw
D=np.pi/180
def ax(a,t):
    c,s=np.cos(t*D),np.sin(t*D); return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[a])
def eu(e): return ax('y',e[1])@ax('x',e[0])@ax('z',e[2])
def nz(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-9)
def f2(a,b): # shortest turn from a to b
    a,b=nz(a),nz(b); c=a@b; v=np.cross(a,b)
    if c<-.9999: return ax('x',180)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def quat(m):
    t=np.trace(m)
    if t>0: s=2*np.sqrt(t+1); q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m))); j=(i+1)%3; k=(i+2)%3; s=2*np.sqrt(max(1e-9,1+m[i,i]-m[j,j]-m[k,k])); q=[0]*4; q[i]=s/4; q[j]=(m[j,i]+m[i,j])/s; q[k]=(m[k,i]+m[i,k])/s; q[3]=(m[k,j]-m[j,k])/s
    return np.array(q)
class Rig:
    def __init__(s,path):
        s.path=path; s.j,s.B=load(path); s.n={n['name']:i for i,n in enumerate(s.j['nodes']) if 'name' in n}; s.T={k:np.array(s.j['nodes'][i].get('translation',[0,0,0]),float) for k,i in s.n.items()}
        s.par={}
        for i,n in enumerate(s.j['nodes']):
            for c in n.get('children',[]): s.par[s.j['nodes'][c]['name']]=n['name']
        s.order=[k for k in s.n if k not in('body',) and not k.startswith(('weapon','sword'))]
        s.foot0=[s.rest('anL'),s.rest('anR')]
    def rest(s,k):
        p=np.zeros(3)
        while k: p=p+s.T[k]; k=s.par.get(k)
        return p
    def limb(s,G,P,a,b,c,tgt,pole,rootR,rootP):
        l1=np.linalg.norm(s.T[b]); l2=np.linalg.norm(s.T[c]); o=rootP+rootR@s.T[a]; d=tgt-o; L=np.clip(np.linalg.norm(d),abs(l1-l2)+.02,(l1+l2)*.998); d=nz(d); x=(l1*l1-l2*l2+L*L)/(2*L); h=np.sqrt(max(0,l1*l1-x*x)); pl=pole-d*(pole@d); pl=nz(pl); E=o+d*x+pl*h; H=o+d*L
        G[a]=f2(rootR@s.T[b],E-o)@rootR; P[a]=o; G[b]=f2(G[a]@s.T[c],H-E)@G[a]; P[b]=E; P[c]=H
    def solve(s,k):
        G={'root':np.eye(3)};P={'root':np.zeros(3)}
        def put(n,R): p=s.par[n]; P[n]=P[p]+G[p]@s.T[n]; G[n]=G[p]@R
        P['hips']=s.T['hips']+np.array(k['hip']); G['hips']=eu(k['hr']); put('spine',eu(np.array(k['sp'])*.45)); put('chest',eu(np.array(k['sp'])*.55)); put('neck',eu(np.array(k['hd'])*.4)); put('head',eu(np.array(k['hd'])*.6))
        C,cp=G['chest'],P['chest']; H=G['hips']; yw=np.eye(3) if k.get('flat') else ax('y',k['hr'][1])
        for S,sg in (('L',1),('R',-1)):
            sh=s.T['sh'+S]; A=np.linalg.norm(s.T['el'+S])+np.linalg.norm(s.T['ha'+S]); q=np.array(k[S]); t=cp+C@(sh+q*A); s.limb(G,P,'sh'+S,'el'+S,'ha'+S,t,C@np.array(k.get('p'+S,[.5*sg,-.7,-.5])),C,cp)
            if S=='R' or 'wL' in k:
                w=nz(k['w' if S=='R' else 'wL']); w=yw@w; up=nz(P['el'+S]-P['ha'+S]); z=w; x=nz(np.cross(up if abs(up@z)<.97 else C[:,1],z)); y=np.cross(z,x); G['ha'+S]=np.stack([x,y,z],1)
            else: G['ha'+S]=G['el'+S]
            f=np.array(k['f'+S]); r=s.foot0[0 if S=='L' else 1]; t=yw@(np.array([r[0],r[1],r[2]])+np.array([f[0]*sg,f[1],f[2]]))+np.array([k['hip'][0]*k.get('fx',0),0,0]); s.limb(G,P,'hip'+S,'kn'+S,'an'+S,t,yw@np.array([.25*sg,.1,1.]),H,P['hips']); G['an'+S]=yw@ax('y',f[3]*sg if len(f)>3 else 14*sg)@ax('x',f[4] if len(f)>4 else 0)
        return G,P
    def bake(s,keys,fps=30):
        base=dict(hip=[0,-.05,0],hr=[0,0,0],sp=[0,0,0],hd=[0,0,0],L=[.25,-.8,.25],R=[-.25,-.75,.3],w=[-.25,.75,.55],fL=[.05,0,.1],fR=[.05,0,-.12]); ks=[];cur=dict(base)
        for t,k in keys: cur={**cur,**k}; ks.append((t,dict(cur)))
        allk=set().union(*[set(k) for _,k in ks])&(set(base)|{'fx'}); out=[]; T=ks[-1][0]; n=int(round(T*fps)); tm=np.array([t for t,_ in ks])
        def val(name,t):
            V=[np.pad(np.atleast_1d(np.array(k.get(name,0),float)),(0,5))[:5] for _,k in ks]; i=int(np.clip(np.searchsorted(tm,t,'right')-1,0,len(ks)-2)); u=(t-tm[i])/(tm[i+1]-tm[i]); u=np.clip(u,0,1); e=ks[i+1][1].get('e','s'); u=u*u*(3-2*u) if e=='s' else u**2.2 if e=='in' else 1-(1-u)**2.4 if e=='out' else u; return V[i]*(1-u)+V[i+1]*u
        for f in range(n+1):
            t=min(T,f/fps); k={}
            for a in allk: v=val(a,t); k[a]=v[0] if a=='fx' else v if a[0]=='f' else v[:3]
            for q in('fL','fR'):
                src=next(kk for tt,kk in reversed(ks) if tt<=t+1e-6)
                if len(np.atleast_1d(src[q]))<4: k[q]=np.array([k[q][0],k[q][1],k[q][2],14,k[q][4]])
            out.append((t,)+s.solve(k))
        return out
    def local(s,fr):
        R={};n=[k for k in fr[0][1] if k!='root']
        for k in n: R[k]=np.array([quat(G[s.par[k]].T@G[k]) for _,G,P in fr])
        for k in n:
            for i in range(1,len(fr)):
                if R[k][i]@R[k][i-1]<0: R[k][i]*=-1
        return R,np.array([P['hips'] for _,G,P in fr]),np.array([t for t,_,_ in fr])
    def write(s,clips,out):
        j=json.loads(json.dumps(s.j)); B=bytearray(s.B)
        def add(a,ty,mm=False):
            a=np.asarray(a,'<f4'); 
            while len(B)%4: B.append(0)
            j['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':a.nbytes}); B.extend(a.tobytes()); d={'bufferView':len(j['bufferViews'])-1,'componentType':5126,'count':len(a),'type':ty}
            if mm: d['min']=[float(a.min())]; d['max']=[float(a.max())]
            j['accessors'].append(d); return len(j['accessors'])-1
        for name,keys in clips.items():
            R,H,t=s.local(s.bake(keys)); ti=add(t,'SCALAR',True); an={'name':name,'channels':[],'samplers':[]}
            def ch(node,path,o): an['samplers'].append({'input':ti,'output':o,'interpolation':'LINEAR'}); an['channels'].append({'sampler':len(an['samplers'])-1,'target':{'node':s.n[node],'path':path}})
            for k,q in R.items(): ch(k,'rotation',add(q,'VEC4'))
            ch('hips','translation',add(H,'VEC3'))
            for k in getattr(s,'slide',()): ch(k,'translation',add(np.array([G[s.par[k]].T@(P[k]-P[s.par[k]]) for _,G,P in s.bake(keys)]),'VEC3'))
            j['animations']=[a for a in j['animations'] if a['name']!=name]+[an]
        used=set()
        # drop the data of the clips that were replaced
        def walk(o):
            if isinstance(o,dict):
                for k,v in o.items():
                    if k in('input','output','indices','inverseBindMatrices') and isinstance(v,int): used.add(v)
                    elif k=='attributes': used.update(v.values())
                    else: walk(v)
            elif isinstance(o,list): [walk(v) for v in o]
        walk(j['animations']);walk(j['meshes']);walk(j.get('skins',[])); m={};acs=[];bvs=[];N=bytearray();vm={}
        imgs=[i['bufferView'] for i in j.get('images',[]) if 'bufferView' in i]
        def mv(v):
            if v in vm: return vm[v]
            q=dict(j['bufferViews'][v]); o=q.get('byteOffset',0); d=B[o:o+q['byteLength']]
            while len(N)%4: N.append(0)
            q['byteOffset']=len(N); N.extend(d); bvs.append(q); vm[v]=len(bvs)-1; return vm[v]
        for a in sorted(used): q=dict(j['accessors'][a]); q['bufferView']=mv(q['bufferView']); m[a]=len(acs); acs.append(q)
        for i in j.get('images',[]):
            if 'bufferView' in i: i['bufferView']=mv(i['bufferView'])
        def re(o):
            if isinstance(o,dict):
                for k,v in o.items():
                    if k in('input','output','indices','inverseBindMatrices') and isinstance(v,int): o[k]=m[v]
                    elif k=='attributes': o[k]={a:m[b] for a,b in v.items()}
                    else: re(v)
            elif isinstance(o,list): [re(v) for v in o]
        re(j['animations']);re(j['meshes']);re(j.get('skins',[])); j['accessors']=acs; j['bufferViews']=bvs
        while len(N)%4: N.append(0)
        j['buffers']=[{'byteLength':len(N)}]; J=json.dumps(j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
        open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(J)+len(N))+struct.pack('<I',len(J))+b'JSON'+J+struct.pack('<I',len(N))+b'BIN\0'+N)
    def mesh(s):
        if hasattr(s,'M'): return s.M
        b=[n for n in s.j['nodes'] if n.get('name')=='body'][0]; p=s.j['meshes'][b['mesh']]['primitives'][0]; sk=s.j['skins'][b['skin']]; a=p['attributes']; w=acc(s.j,s.B,a['WEIGHTS_0']).astype(float)
        w/=w.sum(1,keepdims=True); ws=[]
        for n in s.j['nodes']:
            if n.get('name','').startswith(('weapon','sword')) and 'mesh' in n: q=s.j['meshes'][n['mesh']]['primitives'][0]; ws.append(('wpL' if n['name'].endswith('L') else 'wpR',acc(s.j,s.B,q['attributes']['POSITION']).astype(float),acc(s.j,s.B,q['indices']).reshape(-1,3).astype(int)))
        s.M=(acc(s.j,s.B,a['POSITION']).astype(float),acc(s.j,s.B,a['JOINTS_0']).astype(int),w,acc(s.j,s.B,p['indices']).reshape(-1,3).astype(int),[s.j['nodes'][i]['name'] for i in sk['joints']],ws); return s.M
    def draw(s,G,P,W=250,H=250,yaw=65,pitch=38,z=88):
        v,J,w,ix,names,ws=s.mesh(); M=np.zeros((len(names),3,4))
        G=dict(G);P=dict(P)
        for k in s.order:
            if k not in G: p=s.par.get(k); G[k]=G[p]; P[k]=P[p]+G[p]@s.T[k]
        ib=acc(s.j,s.B,s.j['skins'][[n for n in s.j['nodes'] if n.get('name')=='body'][0]['skin']]['inverseBindMatrices']).astype(float).reshape(-1,4,4)
        for i,n in enumerate(names): R=G.get(n,np.eye(3)); M[i,:,:3]=R@ib[i,:3,:3].T; M[i,:,3]=P[n]+R@ib[i,3,:3]
        h=np.c_[v,np.ones(len(v))]; X=np.einsum('ni,nijk,nk->nj',w,M[J],h); V=X; I=ix
        for b,wv,wi in ws: I=np.r_[I,wi+len(V)]; V=np.r_[V,(G[b]@wv.T).T+P[b]]
        wi=I[len(ix):]; C=ax('x',pitch)@ax('y',yaw); q=(C@V.T).T; im=Image.new('RGB',(W,H),(92,124,70)); d=ImageDraw.Draw(im)
        g=(C@np.array([[np.cos(a)*.45,0,np.sin(a)*.45] for a in np.linspace(0,6.3,24)]).T).T; d.polygon([(W/2+a*z,H*.72-b*z) for a,b,_ in g],fill=(70,98,54)); f=(C@np.array([0,0,1.])); d.line([(W/2,H*.72),(W/2+f[0]*z,H*.72-f[1]*z)],fill=(255,240,90),width=2)
        t=q[I]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; sh=np.clip(.45+.55*np.abs(n@nz([.4,.7,.6])),0,1); o=np.argsort(t[:,:,2].mean(1)); nb=len(ix)
        hue=np.where(np.arange(len(I))>=nb,1,0); jl=J[I[:nb,0],np.argmax(w[I[:nb,0]],1)]; lr=np.array([2 if names[a].endswith('L') and names[a][:2] in('sh','el','ha','hi','kn','an') else 0 for a in jl]+[1]*len(wi))
        for i in o:
            k=sh[i]; c=[(200,185,170),(255,190,60),(120,170,235)][lr[i]]; d.polygon([(W/2+a*z,H*.72-b*z) for a,b,_ in t[i]],fill=tuple(int(k*x) for x in c))
        return im
    def sheet(s,clips,out,n=12,**kw):
        rows=[]
        for name,keys in clips.items():
            fr=s.bake(keys); r=Image.new('RGB',(250*n//2,500))
            for i in range(n):
                t,G,P=fr[round(i*(len(fr)-1)/(n-1))]; im=s.draw(G,P,**kw); ImageDraw.Draw(im).text((6,6),f'{name} {t:.2f}',fill=(255,255,255)); r.paste(im,(i%(n//2)*250,i//(n//2)*250))
            rows.append(r)
        o=Image.new('RGB',(rows[0].width,500*len(rows)))
        for i,r in enumerate(rows): o.paste(r,(0,500*i))
        o.save(out,quality=88)
