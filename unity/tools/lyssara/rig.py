# LYSSARA: bones, weights, hands that close round the rifle, coat and hair on their own chains
import json,struct
exec(open('parts.py').read().split("if __name__")[0])
import scipy.sparse as sp
def ss(a,b_,v):v=np.clip((v-a)/(b_-a),0,1);return v*v*(3-2*v)
J={'root':(0,0,0),'hips':(0,1.12,.01),'spine':(0,1.21,.01),'chest':(0,1.33,.01),'neck':(0,1.535,.01),'head':(0,1.61,.03)}
for S,s in(('L',1),('R',-1)):
    J.update({'sh'+S:(.172*s,1.44,-.015),'el'+S:(.378*s,1.297,-.022),'ha'+S:(.509*s,1.125,0),'hip'+S:(.1*s,1.07,.02),'kn'+S:(.134*s,.6,.03),'an'+S:(.166*s,.135,-.0)})
CA=[62,118,180,242,298];CY=[.97,.77,.58];CT=.38
HX=[.105,0,-.105];HY=[1.66,1.52,1.38,1.25];HT=1.14
ang=np.degrees(np.arctan2(WP[:,0],WP[:,2]+.02))%360
par={'hips':'root','spine':'hips','chest':'spine','neck':'chest','head':'neck'}
for S in'LR':par.update({'sh'+S:'chest','el'+S:'sh'+S,'ha'+S:'el'+S,'hip'+S:'hips','kn'+S:'hip'+S,'an'+S:'kn'+S,'wp'+S:'ha'+S})
def at(m,yy,h=.05):
    q=m&(abs(y-yy)<h);return WP[q].mean(0) if q.sum()>2 else None
for c,a in enumerate(CA):
    m=sk&(abs(ang-a)<26);prev=None
    for i,yy in enumerate(CY):
        p=at(m,min(yy,.93))
        if p is None:p=prev
        n_=f'vc{c}{i}';J[n_]=(p[0]*(.9 if yy>.93 else 1),yy,p[2]*(.9 if yy>.93 else 1));par[n_]='hips' if i==0 else f'vc{c}{i-1}';prev=p
    p=at(m,CT,.07);p=prev if p is None else p;J[f'vc{c}3']=(p[0],CT,p[2]);par[f'vc{c}3']=f'vc{c}2'
for c,hx in enumerate(HX):
    m=hr&(abs(x-hx)<.06)
    for i,yy in enumerate(HY+[HT]):
        p=at(m,yy);p=J[f'vh{c}{i-1}'] if p is None else p;J[f'vh{c}{i}']=(p[0],yy,p[2]);par[f'vh{c}{i}']='head' if i==0 else f'vh{c}{i-1}'
E3=lambda v:np.array(v,float);nz=lambda v:E3(v)/np.linalg.norm(v)
# the grip of each hand in its rest pose
HD={};
for S,s in(('L',1),('R',-1)):
    d=nz(E3(J['ha'+S])-J['el'+S]);n_=nz(np.cross(d,[0,0,1])*s);th=nz(np.cross(n_,d)*s);HD[S]=(d,th,n_)  # fingers, thumb, palm
J['wpR']=tuple(E3(J['haR'])+HD['R'][0]*.092+HD['R'][2]*.03);J['wpL']=tuple(E3(J['haL'])+HD['L'][0]*.092+HD['L'][2]*.03)
names=list(J);ix={k:i for i,k in enumerate(names)};K=len(names);WT=np.zeros((W,K))
def chain(yv,L):
    o=np.zeros((len(yv),K));v=-yv
    for i,(k,a) in enumerate(L):
        a0=-L[i-1][1] if i else None;a1=-L[i+1][1] if i+1<len(L) else None;w0=np.ones(len(yv))
        if i:w0*=ss(a0,-a,v)
        if a1 is not None:w0*=1-ss(-a,a1,v)
        o[:,ix[k]]+=w0
    return o
def up(yv,L):  # rising along the trunk
    o=np.zeros((len(yv),K))
    for i,(k,a) in enumerate(L):
        w0=np.ones(len(yv))
        if i:w0*=ss(L[i-1][1],a,yv)
        if i+1<len(L):w0*=1-ss(a,L[i+1][1],yv)
        o[:,ix[k]]+=w0
    return o
def coat(q):
    a=ang[q];o=np.zeros((len(q),K));CC=np.array(CA,float);t=np.interp(a,CC,np.arange(5.));lo=np.clip(np.floor(t).astype(int),0,3);f=ss(0,1,t-lo)
    for c in range(5):
        w0=np.where(lo==c,1-f,0)+np.where(lo+1==c,f,0);o+=w0[:,None]*chain(y[q],[('hips',1.06),(f'vc{c}0',.89),(f'vc{c}1',.68),(f'vc{c}2',.5)])
    return o
def hair(q):
    o=np.zeros((len(q),K));t=np.interp(-x[q],[-.105,0,.105],[0,1,2]);lo=np.clip(np.floor(t).astype(int),0,1);f=t-lo
    for c in range(3):
        w0=np.where(lo==c,1-f,0)+np.where(lo+1==c,f,0);o+=w0[:,None]*chain(y[q],[('head',1.71),(f'vh{c}0',1.6),(f'vh{c}1',1.46),(f'vh{c}2',1.32),(f'vh{c}3',1.2)])
    return o
allq=np.arange(W);body=np.flatnonzero(~sk&~hr);yb=y[body];v=WP[body]
tr=up(yb,[('hips',1.13),('spine',1.24),('chest',1.36),('chest',1.5),('neck',1.565),('head',1.63)])
# collar stays with the chest
col=(yb<1.63)&(yb>1.47)&(np.hypot(v[:,0],v[:,2]-.02)>.085);tr[col]=0;tr[col,ix['chest']]=1
o=tr.copy()
# legs
lw=1-ss(1.0,1.13,yb);side=ss(-.03,.03,v[:,0]);lg=np.zeros_like(o)
for S,sd,s in(('L',side,1),('R',1-side,-1)):
    k_=1-ss(.55,.65,yb);a_=1-ss(.11,.19,yb);lg[:,ix['hip'+S]]+=sd*(1-k_);lg[:,ix['kn'+S]]+=sd*k_*(1-a_);lg[:,ix['an'+S]]+=sd*a_
ct_=center(yb,np.where(v[:,0]>=0,1,-1));rad=np.linalg.norm((v-ct_)[:,[0,2]],axis=1);lim=np.interp(yb,[.6,.85,1.1],[.13,.112,.1]);out=ss(lim,lim+.03,rad)*(yb>.8)
bl_=(B[body]>R[body]*1.02)&(yb>.8)&(yb<1.12)&((v[:,2]<-.03)|(abs(v[:,0])>.17));out=np.maximum(out,bl_*1.)
co=coat(body);o=o*(1-lw)[:,None]+lw[:,None]*(lg*(1-out)[:,None]+co*out[:,None])
# arms
for S,s in(('L',1),('R',-1)):
    sh,el,wr=[E3(J[k+S]) for k in('sh','el','ha')];d1=nz(el-sh);d2=nz(wr-el);al=(v-sh)@d1;rr=np.linalg.norm(v-sh-al[:,None]*d1,axis=1);m=(v[:,0]*s>.1)&(yb>.93)
    a=ss(-.05,.1,al)*m;ins=(np.abs(v[:,0])<.2)&(yb<1.36)&~arm[body];a[ins]=0;tp_=wr+d2*.14
    def sg(A_,B_):u_=B_-A_;t_=np.clip((v-A_)@u_/(u_@u_),0,1);return np.linalg.norm(v-A_-t_[:,None]*u_,axis=1)
    dd=np.minimum(np.minimum(sg(sh,el),sg(el,wr)),sg(wr,tp_));lowr=yb<J['sh'+S][1]-.1;a=np.where(lowr,a*(1-ss(.085,.115,dd)),a);a=np.where(arm[body]&m&(dd<.1),1,a);a=a*np.where((al<.24)&(v[:,2]<0),1-.75*ss(.065,.12,rr),np.where(al<.2,1-.4*ss(.11,.15,rr),1))
    b2=nz(d1+d2);e_=ss(-.05,.05,(v-el)@b2);h_=ss(-.03,.03,(v-wr)@d2);q=np.zeros_like(o);q[:,ix['sh'+S]]=1-e_;q[:,ix['el'+S]]=e_*(1-h_);q[:,ix['ha'+S]]=e_*h_;o=o*(1-a)[:,None]+q*a[:,None]
WT[body]=o;q=np.flatnonzero(sk);WT[q]=coat(q);q=np.flatnonzero(hr);WT[q]=hair(q)
# soften along the surface; hair and body do not pull at each other
gp=np.where(hr,1,0);e2=e[gp[e[:,0]]==gp[e[:,1]]];A2=sp.coo_matrix((np.ones(len(e2)*2),(np.r_[e2[:,0],e2[:,1]],np.r_[e2[:,1],e2[:,0]])),(W,W)).tocsr();dg=np.maximum(np.asarray(A2.sum(1)).ravel(),1)
for _ in range(8):
    n1=(A2@WT)/dg[:,None];n1=np.where(np.asarray(A2.sum(1))>0,n1,WT);WT=.5*WT+.5*n1
WT/=WT.sum(1,keepdims=True)
# faces that tie the hair to the coat are cut
k=hr[T].sum(1);hdw=WT[:,ix['head']]+WT[:,ix['neck']]+WT[:,[ix[a] for a in names if a[:2]=='vh']].sum(1);keep=~((k>0)&(k<3)&(hdw[T].min(1)<.5));I2=I[keep];print('cut',(~keep).sum())
# fingers close: right round the grip, left round the fore-end
Pn,Nn=P.copy(),N.astype(float).copy()
def bend(S,k0,turn,thumbturn):
    d,th,pn=HD[S];o=E3(J['ha'+S]);r=P-o;a=r@d;b_=r@th;c=r@pn;m=(WT[w][:,ix['ha'+S]]>.5)&(a>-.02)
    s=1 if S=='L' else -1;TH=m&(b_>.03)&(a<.115)&(a>.01)
    F=m&~TH&(a>k0);L=.075;ph=np.radians(turn)*np.clip((a-k0)/L,0,1.25);R0=L/np.radians(turn)
    na=k0+np.where(ph>0,(R0-c)*np.sin(ph),0);nc_=np.where(ph>0,R0-(R0-c)*np.cos(ph),c)
    q=F;Pn[q]=o+na[q,None]*d+b_[q,None]*.9*th+nc_[q,None]*pn;na_=Nn@d;nc2=Nn@pn;nb=Nn@th;Nn[q]=((na_*np.cos(ph)-nc2*np.sin(ph))[:,None]*d+nb[:,None]*th+(na_*np.sin(ph)+nc2*np.cos(ph))[:,None]*pn)[q]
    t=np.radians(thumbturn)*np.clip((b_-.03)/.04,0,1);q=TH;Pn[q]=o+a[q,None]*d+(.03+(b_-.03)*np.cos(t))[q,None]*th+(c+(b_-.03)*np.sin(t))[q,None]*pn;print(S,'hand',m.sum(),'fingers',F.sum(),'thumb',TH.sum(),'len',a[m].max().round(3),'b',b_[m].min().round(3),b_[m].max().round(3),'c',c[m].min().round(3),c[m].max().round(3))
if __name__=='__main__':
    bend('R',.085,150,50);bend('L',.085,120,30)
    # the rifle, its grip at the hand
    z2=np.load('rifle.npz');RS=1.16;G0=np.array([0,-.04,-.232]);Rp=(z2['P']-G0)*RS;Rn=z2['N'].copy();RI=z2['I'].astype(np.uint32);RU=z2['U']
    bin_=b'';g={'asset':{'version':'2.0','generator':'valoryx'},'scene':0,'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'materials':[{'name':'layal'},{'name':'weapon'}],'animations':[]}
    def acc(a,ty,ct,tgt=None,mm=False):
        global bin_
        bin_+=b'\0'*(-len(bin_)%4);raw=a.tobytes();v_={'buffer':0,'byteOffset':len(bin_),'byteLength':len(raw)}
        if tgt:v_['target']=tgt
        g['bufferViews'].append(v_);bin_+=raw;A_={'bufferView':len(g['bufferViews'])-1,'componentType':ct,'count':len(a),'type':ty}
        if mm:A_['min']=a.min(0).astype(float).tolist();A_['max']=a.max(0).astype(float).tolist()
        g['accessors'].append(A_);return len(g['accessors'])-1
    f4=lambda a:np.ascontiguousarray(a,'<f4')
    us,ni=np.unique(I2,return_inverse=True);w4=WT[w[us]];od=np.argsort(-w4,1)[:,:4];wv=np.take_along_axis(w4,od,1);wv/=wv.sum(1,keepdims=True)
    # only bones that carry skin go to the skin list
    for k_ in names:p_=par.get(k_);t=E3(J[k_])-(E3(J[p_]) if p_ else 0);g['nodes'].append({'name':k_,'translation':t.tolist()})
    q_=__import__('scipy.spatial.transform',fromlist=['Rotation']).Rotation.from_matrix(np.stack([np.cross(nz(HD['R'][1]),nz(HD['R'][0])),nz(HD['R'][1]),nz(HD['R'][0])],1)).as_quat();g['nodes'][ix['wpR']]['rotation']=q_.tolist()
    for k_ in names:
        if k_ in par:g['nodes'][ix[par[k_]]].setdefault('children',[]).append(ix[k_])
    nn=Nn/np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-9)
    pr={'attributes':{'POSITION':acc(f4(Pn[us]),'VEC3',5126,34962,True),'NORMAL':acc(f4(nn[us]),'VEC3',5126,34962),'TEXCOORD_0':acc(f4(U[us]),'VEC2',5126,34962),'JOINTS_0':acc(od.astype('u1'),'VEC4',5121,34962),'WEIGHTS_0':acc(f4(wv),'VEC4',5126,34962)},'indices':acc(ni.ravel().astype('<u4'),'SCALAR',5125,34963),'material':0};g['meshes'].append({'name':'layal','primitives':[pr]})
    ib=np.tile(np.eye(4,dtype='<f4'),(K,1,1))
    for i,k_ in enumerate(names):ib[i,3,:3]=-E3(J[k_])
    g['skins']=[{'joints':list(range(K)),'skeleton':0,'inverseBindMatrices':acc(ib.reshape(K,16),'MAT4',5126)}];g['nodes'].append({'name':'body','mesh':0,'skin':0})
    g['meshes'].append({'name':'weapon','primitives':[{'attributes':{'POSITION':acc(f4(Rp),'VEC3',5126,34962,True),'NORMAL':acc(f4(Rn),'VEC3',5126,34962),'TEXCOORD_0':acc(f4(RU),'VEC2',5126,34962)},'indices':acc(RI.ravel().astype('<u4'),'SCALAR',5125,34963),'material':1}]});g['nodes'].append({'name':'weaponR','mesh':1});g['nodes'][ix['wpR']].setdefault('children',[]).append(len(g['nodes'])-1)
    # the rifle in the resting hand: forward along the fingers' knuckles, up with the thumb
    d,th,pn=HD['R'];Z=nz(d*np.cos(.0)+0*pn);Y=nz(th);X_=np.cross(Y,Z);json.dump({'R':np.stack([X_,Y,Z],1).tolist(),'L':[a.tolist() for a in HD['L']],'RS':RS,'fore':((np.array([0,-.03,.015])-G0)*RS).tolist(),'butt':((np.array([0,.0,-.5])-G0)*RS).tolist(),'muzzle':((np.array([0,.042,.5])-G0)*RS).tolist()},open('grip.json','w'))
    g['scenes']=[{'nodes':[0,len(g['nodes'])-2]}];g['buffers']=[{'byteLength':len(bin_)}];s=json.dumps(g).encode();s+=b' '*(-len(s)%4);bin_+=b'\0'*(-len(bin_)%4);g['buffers'][0]['byteLength']=len(bin_)
    open('layal0.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(bin_))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(bin_),0x004E4942)+bin_);print('bones',K,'verts',len(us),'tris',len(I2),'rifle',len(RI),len(bin_)//1024,'KB');np.savez('rigd.npz',WT=WT,w=w,I=I2,P=Pn)
    C=tcol(U,I2,im);cv2.imwrite('/tmp/h.jpg',np.hstack([draw(Pn,I2,C,a,p_,W=500,H=500,z=1900,at=c) for a,p_,c in((0,0,(-.555,1.05,0)),(90,0,(-.555,1.05,0)),(-90,0,(-.555,1.05,0)),(-90,0,(.555,1.05,0)),(90,0,(.555,1.05,0)))]))
