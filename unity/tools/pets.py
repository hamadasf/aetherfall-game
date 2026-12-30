"""soldiers and beasts the owner made in Magnific (a million faces, no bones) made ready for the game:
   light mesh, its own picture (glow in the alpha), a skeleton, weights and moves.   python3 pets.py [names]   python3 pets.py rig [names] = bones and moves only"""
import sys,os,json,struct,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from scipy.sparse import coo_matrix
W='/home/claude/w/mg/';OUT='/home/claude/uwt/unity/Assets/'
A=np.array
def rot(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);return {'x':A([[1,0,0],[0,c,-s],[0,s,c]]),'y':A([[c,0,s],[0,1,0],[-s,0,c]]),'z':A([[c,-s,0],[s,c,0],[0,0,1]])}[ax]
# name: out, faces, picture, world size of one model height, yaw, middle
S={'melee':('mini0',3800,1024,1.42,0,(.14,0,-.02)),'ranged':('mini1',3800,1024,1.5,0,(.02,0,-.02)),'siege':('mini2',3600,1024,1.15,-7.8,(0,0,0)),'guardian':('mini3',4600,1024,1.72,0,(-.06,0,-.02)),
 'rift':('crystal',7000,1024,2.95,0,(-.04,0,.05)),'cinder':('treant',7000,1024,2.65,0,(0,0,.05)),'sporeback':('toad',7000,1024,2.25,-11,(.04,0,.1)),'crab':('wolf',7000,1024,1.75,0,(0,0,0)),'tidal':('bird',8000,1024,1.5,0,(0,0,.1)),'mosswood':('golem',7000,1024,2.75,0,(0,0,.05)),
 'colossus':('cobra',12000,2048,5.9,0,(.1,0,0)),'frostwing':('dragon',12000,2048,5.2,0,(0,0,0))}
def canon(n,P,N=None):
    P=np.stack([-P[:,2],P[:,1],P[:,0]],1);q=np.load(W+n+'_s.npz');lo=q['o'];k=q['k'];return P,k,lo
def load(n):
    m=trimesh.load(W+n+'.glb',force='mesh',process=False);V=np.asarray(m.vertices,np.float64);V=np.stack([-V[:,2],V[:,1],V[:,0]],1);V[:,1]-=V[:,1].min();V/=V[:,1].max();V[:,[0,2]]-=(V[:,[0,2]].min(0)+V[:,[0,2]].max(0))/2
    if n in('mosswood','frostwing'):V=np.stack([-V[:,2],V[:,1],V[:,0]],1)
    F=np.asarray(m.faces);c=V[F].mean(1)
    if n=='mosswood':F=F[~((c[:,2]<-.26)&(c[:,1]>.5)&(np.abs(c[:,0])<.4))]if 0 else F[~((c[:,2]<-.24)&(c[:,1]>.52))]
    if n=='crab':
        k=np.zeros(len(F),bool)
        for x,z,h in((-.57,.5,.16),(-.65,.2,.42),(.55,-.35,.4)):r=np.hypot(c[:,0]-x,c[:,2]-z);k|=(r<.045)&(c[:,1]<h);k|=(r<.17)&(c[:,1]<.032)
        F=F[~k]
    if n in('crab','mosswood'):
        from scipy.sparse.csgraph import connected_components as cc
        _,w=np.unique(np.round(V*2e4).astype(np.int64),axis=0,return_inverse=True);w=w.ravel();f=w[F];k=w.max()+1;l=cc(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(k,k)),False)[1][f[:,0]];F=F[l==np.bincount(l).argmax()]
    return V,F,m.visual.uv,np.asarray(m.visual.material.baseColorTexture.convert('RGB'))
def hsv(c):
    c=c/255.;mx=c.max(-1);mn=c.min(-1);d=mx-mn+1e-6;r,g,b=c[...,0],c[...,1],c[...,2];h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))/6;return h,d/(mx+1e-6),mx
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def glow(n,c):
    h,s,v=hsv(c);R=lambda a,b:ss(a-.03,a,h)*(1-ss(b,b+.03,h))
    if n in('melee','ranged','siege','guardian'):return R(.49,.58)*ss(.45,.7,s)*ss(.62,.85,v)
    if n=='rift':return ss(.66,.72,h)*ss(.68,.95,v)*ss(.2,.35,s)
    if n=='cinder':return R(.03,.17)*ss(.72,.9,s)*ss(.75,.95,v)
    if n=='colossus':return R(.66,.86)*ss(.3,.55,s)*ss(.45,.75,v)
    if n=='sporeback':return R(.17,.3)*ss(.55,.75,s)*ss(.72,.9,v)*.8
    if n=='tidal':return R(.47,.56)*ss(.6,.8,s)*ss(.7,.9,v)
    if n=='frostwing':return R(.55,.68)*(1-ss(.35,.6,s))*ss(.85,.99,v)*.35
    return 0*v
def ember(c):
    """the same soldier in the colours of the other team: dark stone, copper, red cloth and crystal"""
    h,s,v=hsv(c);b=ss(.5,.53,h)*(1-ss(.68,.72,h))*ss(.22,.4,s);b=np.maximum(b,ss(.46,.5,h)*(1-ss(.68,.72,h))*ss(.45,.6,s));g=ss(.03,.05,h)*(1-ss(.13,.16,h))*ss(.3,.42,s)*(1-b);st=1-np.maximum(b,g)
    red=np.stack([v*1.02,v*(1-np.minimum(s*1.12,.93)),v*(1-np.minimum(s*1.05,.88))],-1)*255;cop=c*A([1.02,.64,.46]);dark=(c.mean(-1,keepdims=True)*.8+c*.2)*A([.6,.54,.57]);return red*1.08*b[...,None]+cop*g[...,None]+dark*st[...,None]
def bake(n):
    out,FN,T,*_=S[n];V,F,uv,t=load(n);tri=V[F];ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1);rng=np.random.default_rng(1);f=rng.choice(len(F),2600000 if T>1024 else 1700000,p=ar/ar.sum());r=rng.random((len(f),2));s=r.sum(1)>1;r[s]=1-r[s];b=np.c_[1-r.sum(1),r]
    P=(tri[f]*b[...,None]).sum(1);U=(uv[F[f]]*b[...,None]).sum(1);H,Wd=t.shape[:2];C=t[np.clip(((1-U[:,1])%1*H).astype(int),0,H-1),np.clip((U[:,0]%1*Wd).astype(int),0,Wd-1)].astype(np.float32)
    w=trimesh.Trimesh(V,F,process=False);w.merge_vertices(merge_tex=True,merge_norm=True);v,q=fs.simplify(w.vertices.astype(np.float32),w.faces.astype(np.int32),target_count=60000,agg=3)
    for ag in(4,6,8):v,q=fs.simplify(v.astype(np.float32),q.astype(np.int32),target_count=FN,agg=ag) if len(q)>FN*1.05 else(v,q)
    o=trimesh.Trimesh(v,q,process=True);v,q=np.asarray(o.vertices),np.asarray(o.faces)
    vn=np.asarray(o.vertex_normals);fn=np.asarray(o.face_normals);vm,ix,u=xatlas.parametrize(v.astype(np.float32),q.astype(np.uint32));X=v[vm];N=np.zeros_like(X)
    for a,face in enumerate(ix):N[face]+=fn[a]*o.area_faces[a]**.5
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;N=N*.45+vn[vm]*.55;N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    # shade of the folds, felt from the corners
    d=rng.standard_normal((70,3));d/=np.linalg.norm(d,axis=1,keepdims=True);hit=np.zeros(len(v));tot=np.zeros(len(v))
    for x in d:
        g=vn@x;dd=x[None]*np.where(g<0,-1,1)[:,None];g=np.abs(g);loc,ri,_=o.ray.intersects_location(v+vn*.006,dd,multiple_hits=False);l=np.full(len(v),9.);l[ri]=np.linalg.norm(loc-v[ri],axis=1);hit+=g*np.clip(1-l/.35,0,1);tot+=g
    ao=np.clip(1-.8*hit/(tot+1e-6),.25,1)[vm]
    pos=np.zeros((T,T,3));sh=np.ones((T,T));ok=np.zeros((T,T),bool)
    for a in ix:
        Q=u[a]*T-.5;lo=np.maximum(np.floor(Q.min(0)).astype(int),0);hi=np.minimum(np.ceil(Q.max(0)).astype(int)+1,T)
        if(hi<=lo).any():continue
        gx,gy=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));D=(Q[1,1]-Q[2,1])*(Q[0,0]-Q[2,0])+(Q[2,0]-Q[1,0])*(Q[0,1]-Q[2,1])
        if abs(D)<1e-9:continue
        l0=((Q[1,1]-Q[2,1])*(gx-Q[2,0])+(Q[2,0]-Q[1,0])*(gy-Q[2,1]))/D;l1=((Q[2,1]-Q[0,1])*(gx-Q[2,0])+(Q[0,0]-Q[2,0])*(gy-Q[2,1]))/D;l2=1-l0-l1;i=(l0>-.02)&(l1>-.02)&(l2>-.02)
        pos[gy[i],gx[i]]=l0[i][:,None]*X[a[0]]+l1[i][:,None]*X[a[1]]+l2[i][:,None]*X[a[2]];sh[gy[i],gx[i]]=l0[i]*ao[a[0]]+l1[i]*ao[a[1]]+l2[i]*ao[a[2]];ok[gy[i],gx[i]]=True
    j=cKDTree(P).query(pos[ok],k=3,workers=-1)[1];img=np.zeros((T,T,3),np.float32);img[ok]=C[j].mean(1);g=distance_transform_edt(~ok,return_indices=True)[1];img=img[g[0],g[1]];sh=sh[g[0],g[1]]
    def save(im,name,gl):
        k=np.asarray(Image.fromarray((gl*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)));im=im*(1-(1-sh[...,None])*.55*(1-gl[...,None]));Image.fromarray(np.dstack([np.clip(im,0,255).astype(np.uint8),k])).save(OUT+f'Tex/{name}.png')
    gl=glow(n,img)*np.ones(img.shape[:2])
    if out.startswith('mini'):save(img,out+'_b',gl);save(ember(img),out+'_r',gl)
    else:
        for x in 'dmn':
            if os.path.exists(OUT+f'Tex/{out}_{x}.png'):os.rename(OUT+f'Tex/{out}_{x}.png',f'/home/claude/w/old/{out}_{x}.png')
        save(img,'p_'+out,gl)
    np.savez(W+n+'_lo.npz',v=X,n=N,u=u,i=ix,vm=vm,q=q);print(n,len(X),len(ix),ok.mean().round(2),gl.mean().round(3),flush=True)
# ---------------------------------------------------------------- bones: name,parent,head,tail,reach
def biped(pel,ch,neck,head,R,L,hipR,hipL,legs,r=(.13,.16,.14,.08,.07,.08)):
    B=[('Root',None,(pel[0],0,pel[2]),None,0),('Pelvis','Root',pel,ch,r[0]),('Chest','Pelvis',ch,neck,r[1]),('Head','Chest',neck,head,r[2])]
    for s,a,h,l in(('-1',R,hipR,legs[0]),('1',L,hipL,legs[1])):
        B+=[('UpperArm'+s,'Chest',a[0],a[1],r[3]),('Forearm'+s,'UpperArm'+s,a[1],a[2],r[4]),('Hand'+s,'Forearm'+s,a[2],A(a[2])*1.3-A(a[1])*.3,.05),('Thigh'+s,'Pelvis',h,l[0],r[5]),('Shin'+s,'Thigh'+s,l[0],l[1],.08),('Foot'+s,'Shin'+s,l[1],A(l[1])+[0,-.03,.06],.08)]
    return B
seg=lambda p,a,b:(lambda a,b:np.linalg.norm(p-(a+np.clip(((p-a)@(b-a))/((b-a)@(b-a)+1e-12),0,1)[:,None]*(b-a)),axis=1))(A(a,float),A(b,float))
def quad(pel,ch,neck,head,legs,tail,rs=(.17,.19,.13)):
    B=[('root',None,(0,0,0),None,0),('in','root',(0,0,0),None,0),('hips','in',pel,(A(pel)*.4+A(ch)*.6),rs[0]),('chest','hips',(A(pel)*.4+A(ch)*.6),neck,rs[1]),('head','chest',neck,head,rs[2])]
    p='hips'
    for i in range(len(tail)-1):B.append((f'tail{i}',p,tail[i],tail[i+1],.07));p=f'tail{i}'
    for k,(a,b,c) in legs.items():B+=[(k,'chest'if k[0]=='f'else'hips',a,b,.09),(k+'2',k,b,c,.08)]
    return B
def rigs(n):
    x=lambda p:p[:,0];y=lambda p:p[:,1];z=lambda p:p[:,2]
    if n=='melee':
        B=biped((.14,.34,-.07),(.14,.46,-.07),(.14,.67,-.03),(.14,.95,0),((-.1,.66,-.03),(-.15,.5,0),(-.17,.4,.04)),((.38,.66,-.07),(.42,.5,-.03),(.38,.44,.08)),(.05,.3,-.05),(.24,.3,-.05),(((-.04,.2,-.03),(-.08,.06,0)),((.33,.2,-.03),(.37,.06,0))))
        B+=[('Weapon','Hand-1',(-.17,.38,.05),(-.5,.14,.15),.04),('Shield','Forearm1',(.38,.46,.13),(.38,.4,.18),.05)]
        M=[('Shield',lambda p:(x(p)>.165)&(z(p)>.075+(x(p)-.17)*-.13)&(y(p)>.09)&(y(p)<.8)),('Weapon',lambda p:(x(p)<-.16)&(y(p)<.36-(x(p)+.16)*-.1)&(y(p)>.08)&(x(p)+.0<-.15)&~((x(p)>-.2)&(y(p)<.2))),('Head',lambda p:(y(p)>.69)&(np.hypot(x(p)-.14,z(p)+.02)<.175))]
    if n=='ranged':
        B=biped((0,.36,-.04),(0,.46,-.04),(0,.63,-.02),(0,.86,-.05),((-.17,.6,-.04),(-.27,.5,.0),(-.36,.47,.06)),((.17,.6,-.04),(.25,.5,.02),(.31,.5,.1)),(-.1,.3,-.02),(.1,.3,-.02),(((-.15,.17,0),(-.19,.06,.02)),((.15,.17,0),(.19,.06,.02))))
        B+=[('Weapon','Hand1',(.31,.5,.12),(.34,.95,.2),.06)]
        M=[('Weapon',lambda p:(seg(p,(.27,.05,.05),(.33,.66,.16))<.035)&(np.abs(y(p)-.5)>.055)|(x(p)>.17)&(y(p)>.655)&(z(p)>.03)),('Pelvis',lambda p:(y(p)<.42)&(y(p)>.085)&(np.abs(x(p))<.33)&(seg(p,(-.4,.45,.02),(-.38,.15,0))>.09)),('Head',lambda p:(y(p)>.665)&(np.abs(x(p))<.16)),('Chest',lambda p:(z(p)<-.13)&(y(p)<.6)&(y(p)>.1)),('Forearm-1',lambda p:seg(p,(-.38,.42,0),(-.4,.16,0))<.07)]
    if n=='guardian':
        c=(-.06,.66,-.04);B=biped((-.06,.33,-.05),(-.06,.44,-.05),(-.06,.72,.02),(-.06,.95,.05),((-.32,.68,-.0),(-.42,.5,.05),(-.36,.36,.17)),((.17,.7,-.08),(.22,.52,.02),(.15,.48,.15)),(-.17,.3,-.03),(.06,.3,-.03),(((-.24,.18,-.02),(-.3,.06,0)),((.13,.18,-.02),(.2,.06,0))),(.13,.16,.12,.09,.08,.1))
        B=[(b[0],'Arms' if b[0].startswith('UpperArm')else b[1],*b[2:]) for b in B];i=[b[0]for b in B].index('UpperArm-1');B.insert(i,('Arms','Chest',c,None,0));B+=[('Weapon','Arms',(-.1,.42,.17),(.4,.5,.18),.04)]
        M=[('Weapon',lambda p:(z(p)>.1)&((x(p)>.22)|(x(p)<-.47)&(y(p)<.42)|(seg(p,(-.55,.33,.18),(.2,.47,.18))<.05)&~((np.abs(x(p)+.36)<.09)|(np.abs(x(p)-.15)<.075)))),('Head',lambda p:(y(p)>.72)&(np.abs(x(p)+.06)<.1)&(z(p)>-.08)|(y(p)>.74)&(np.abs(x(p)+.06)<.24)&(z(p)>0)&(z(p)<.1)&((x(p)>-.25)&(x(p)<.13)))]
    if n=='siege':
        w=[(-.4,.2,-.29),(-.32,.2,.3),(.39,.2,-.41),(.42,.2,.2)];B=[('Root',None,(0,0,0),None,0),('Chest','Root',(0,.3,-.05),(0,.5,-.1),.3),('Barrel','Chest',(0,.62,.05),(.12,.84,.55),.16)]+[(f'Wheel{i}','Root',c,(c[0]+.01,c[1],c[2]),.15) for i,c in enumerate(w)]
        M=[('Chest',lambda p:x(p)>-9),('Barrel',lambda p:(z(p)>.09)&(y(p)>.56))]+[(f'Wheel{i}',(lambda c:lambda p:(np.hypot(z(p)-c[2],y(p)-c[1])<.225)&(np.abs(x(p)-c[0])<.115)&(np.abs(x(p))>(.22 if i==1 else .29)))(c)) for i,c in enumerate(w)]
    if n=='colossus':
        B=biped((.08,.31,0),(.08,.42,-.02),(.09,.61,.05),(.09,.68,.08),((-.17,.58,0),(-.29,.42,.05),(-.23,.27,.12)),((.32,.58,-.08),(.41,.42,-.05),(.4,.27,0)),(0,.28,.02),(.18,.28,-.03),(((-.05,.17,.05),(-.1,.05,.06)),((.25,.17,-.03),(.31,.05,-.06))),(.12,.17,.07,.1,.09,.09))
        B+=[('Weapon','Hand-1',(-.23,.26,.14),(-.42,.15,.25),.06),('Halo','Chest',(.165,.66,-.225),None,0)]
        M=[('Weapon',lambda p:(x(p)<-.27)&(y(p)<.36)&(z(p)>.14)|(seg(p,(-.4,.17,.25),(-.05,.38,.11))<.035)&(np.abs(x(p)+.22)>.05)&(y(p)<.42)),('Halo','disc')]
    if n=='mosswood':
        B=biped((0,.37,.02),(0,.48,.02),(-.07,.6,.12),(-.07,.62,.22),((-.28,.67,-.02),(-.42,.44,-.06),(-.47,.24,-.08)),((.28,.67,.03),(.44,.44,.12),(.5,.24,.16)),(-.12,.34,.03),(.12,.34,.05),(((-.22,.21,.05),(-.28,.05,.07)),((.2,.21,.07),(.25,.05,.1))),(.13,.2,.07,.13,.11,.1));M=[('Chest',lambda p:(y(p)>.79)|(np.abs(x(p))<.13)&(y(p)>.62))]
    if n=='rift':
        B=quad((-.02,.46,-.28),(-.03,.45,.18),(-.05,.43,.36),(-.05,.3,.64),{'fR':((-.15,.38,.28),(-.22,.2,.38),(-.28,.03,.54)),'fL':((.07,.38,.25),(.13,.2,.32),(.16,.03,.44)),'bR':((-.11,.42,-.27),(-.18,.24,-.3),(-.2,.03,-.38)),'bL':((.08,.42,-.28),(.2,.24,-.36),(.26,.03,-.44))},[(.05,.46,-.38),(.17,.45,-.62),(.24,.72,-.62),(.12,.9,.02)])
        M=[('tail2',lambda p:(y(p)>.72)&(z(p)<.1)),('head',lambda p:(z(p)>.42)&(np.abs(x(p)+.05)<.16)&(y(p)>.22))]
    if n=='cinder':
        B=quad((0,.5,-.35),(0,.5,.3),(0,.45,.55),(0,.22,.82),{'fR':((-.2,.42,.42),(-.26,.24,.5),(-.29,.04,.62)),'fL':((.2,.42,.42),(.26,.24,.5),(.29,.04,.62)),'bR':((-.15,.42,-.4),(-.2,.24,-.42),(-.22,.04,-.5)),'bL':((.15,.42,-.4),(.2,.24,-.42),(.22,.04,-.5))},[(0,.52,-.52),(.05,.46,-.72),(0,.72,-.85)],(.19,.24,.15))
        M=[('head',lambda p:(z(p)>.7)|(z(p)>.62)&(np.abs(x(p))<.2)&(y(p)>.12)),('hips+chest',lambda p:(y(p)>.6)&(z(p)>-.55))]
    if n=='sporeback':
        B=quad((-.03,.42,-.18),(.06,.42,.25),(.05,.38,.48),(.03,.24,.68),{'fR':((-.1,.34,.42),(-.12,.18,.48),(-.13,.03,.54)),'fL':((.26,.34,.36),(.3,.18,.42),(.32,.03,.48)),'bR':((-.22,.34,-.06),(-.25,.18,-.08),(-.25,.03,-.05)),'bL':((.18,.34,-.2),(.2,.18,-.22),(.2,.03,-.2))},[(-.1,.36,-.42),(-.15,.3,-.56),(-.2,.3,-.7)],(.24,.26,.13))
        M=[('hips+chest',lambda p:(y(p)>.44)&(z(p)<.62)&(z(p)>-.42)),('head',lambda p:(z(p)>.5)&(np.abs(x(p)-.03)<.16)&(y(p)>.13)&(y(p)<.5))]
    if n in('crab','tidal'):
        if n=='crab':
            tips=[(-.68,.06,.34),(-.85,.08,.1),(-.85,.08,-.35),(-.38,.08,-.67),(.85,.06,.35),(.76,.08,-.2),(.66,.08,-.46),(.55,.08,-.66),(.22,.08,-.67)];sh=((-.3,.45,.28),(-.52,.46,.44),(-.12,.05,.7));B=[('root',None,(0,0,0),None,0),('in','root',(0,0,0),None,0),('hips','in',(0,.6,-.1),(0,.6,.1),.45)];hip=lambda t:(t[0]*.42,.42,t[2]*.55);knee=lambda t:(t[0]*.8,.5,t[2]*.85);ends=[]
        else:
            tips=[(-.7,.05,.33),(-.8,.05,.05),(-.72,.05,-.22),(-.68,.05,-.42),(-.6,.05,-.62),(-.42,.05,-.78),(.7,.05,.55),(.82,.05,.2),(.77,.05,-.08),(.73,.05,-.37),(.62,.05,-.66)];sh=((-.36,.32,.62),(-.55,.32,.85),(-.27,.06,1.28));B=[('root',None,(0,0,0),None,0),('in','root',(0,0,0),None,0),('hips','in',(0,.5,-.3),(0,.5,.1),.36),('chest','hips',(0,.5,.1),(0,.45,.72),.36),('head','chest',(0,.4,.72),(0,.3,.96),.16),('tail0','hips',(.05,.45,-.55),(.24,.4,-.95),.17),('tail1','tail0',(.24,.4,-.95),(.3,.6,-1.24),.12),('tail2','tail1',(.3,.6,-1.24),(-.35,.9,-1.12),.12)];hip=lambda t:(np.sign(t[0])*.36,.32,t[2]*.8);knee=lambda t:(t[0]*.8,.36,t[2]*.92)
        for i,t in enumerate(tips):B+=[(f'leg{i}','chest'if n=='tidal'and t[2]>.1 else'hips',hip(t),knee(t),.06),(f'leg{i}b',f'leg{i}',knee(t),t,.055)]
        for s,k in((1,'R'),(-1,'L')):a,b,c=[(q[0]*s,q[1],q[2]) for q in sh];p='hips'if n=='crab'else'chest';B+=[('arm'+k,p,a,b,.08),('claw'+k,'arm'+k,b,c,.13)]
        M=[('hips',lambda p:(y(p)>.57))]if n=='crab'else[]
    if n=='frostwing':
        B=quad((0,.45,-.12),(0,.47,.1),(0,.5,.22),(0,.5,.44),{'fR':((-.12,.42,.13),(-.17,.33,.25),(-.17,.21,.42)),'fL':((.12,.42,.1),(.22,.34,.1),(.28,.25,.17)),'bR':((-.08,.42,-.1),(-.13,.3,-.1),(-.12,.21,-.15)),'bL':((.08,.42,-.1),(.13,.3,-.1),(.16,.21,-.17))},[(0,.42,-.22),(-.03,.36,-.34),(-.24,.22,-.38),(-.38,.12,-.1),(-.32,.05,.3)],(.13,.13,.1))
        B[4]=('neck','chest',(0,.5,.2),(0,.5,.4),.09);B.insert(5,('head','neck',(0,.5,.38),(0,.48,.56),.09))
        for s,k in((-1,'R'),(1,'L')):B+=[('wing'+k,'chest',(s*.09,.54,.05),(s*.32,.76,.1),.05),('wing2'+k,'wing'+k,(s*.32,.76,.1),(s*.6,.95,0),.05)]
        M=[('wing',None)]
    return B,M
def weights(n,V,q,B,M):
    names=[b[0]for b in B];K=len(B);D=np.full((len(V),K),9.)
    for i,b in enumerate(B):
        if b[3] is not None:D[:,i]=seg(V,b[2],b[3])/b[4]
    if n=='frostwing':
        ax=np.abs(V[:,0]);wg=((ax>.1)&(V[:,1]>.47)|(ax>.2)&(V[:,1]>.33)&(V[:,2]<.12))&~((V[:,2]<-.15)&(V[:,1]<.45)&(ax<.18))
        for i,b in enumerate(names):
            if b.startswith('wing'):D[~wg,i]=9
    H=np.exp(-2.2*np.minimum(D,6)**2)+1e-9*(1/(D+.01));H/=H.sum(1,keepdims=True);H=H**1.6;H/=H.sum(1,keepdims=True)
    hard=np.zeros(len(V),bool)
    for nm,f in M:
        if nm=='wing':
            for s,k in((-1,'R'),(1,'L')):
                m=wg&(V[:,0]*s>0);t=ax[m];c=1-ss(.09,.2,t);b=ss(.28,.42,t);H[m]=0;H[m,names.index('chest')]=c;H[m,names.index('wing'+k)]=(1-c)*(1-b);H[m,names.index('wing2'+k)]=(1-c)*b
            hard|=wg;continue
        if f=='disc':
            c=A((.165,.66,-.225));m=(V[:,2]<-.12)&(V[:,1]>.28)&(np.linalg.norm(V-c,axis=1)<.43);
            for _ in range(8):p=V[m];o=p.mean(0);nn=np.linalg.svd(p-o,full_matrices=False)[2][2];m=(np.abs((V-o)@nn)<.05)&(np.linalg.norm(V-c,axis=1)<.43)&(V[:,2]<-.1)
            rigs.n=nn*np.sign(nn[2])
        else:m=f(V)
        if '+' in nm:a,b=nm.split('+');i,j=names.index(a),names.index(b);z0,z1=B[i][2][2],B[j][3][2];t=ss(0,1,(V[m,2]-z0)/(z1-z0));H[m]=0;H[m,i]=1-t;H[m,j]=t
        else:H[m]=0;H[m,names.index(nm)]=1
        if n in('melee','ranged','guardian','siege','colossus') and nm not in('Pelvis','Head','Chest') or n=='siege':hard|=m
    E=np.r_[q[:,[0,1]],q[:,[1,2]],q[:,[2,0]]];G=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(V),)*2).tocsr();G.data[:]=1;dg=np.asarray(G.sum(1)).ravel()[:,None]+1e-9
    for _ in range({'siege':0,'frostwing':3}.get(n,2)):
        X=.5*H+.5*(G@H)/dg;H=np.where(hard[:,None],H,X)
    par=[names.index(b[1]) if b[1] else -1 for b in B];a=H.argmax(1);H2=H.copy()
    for i in range(len(V)):
        ok=[k for k in range(K) if k==a[i] or par[k]==a[i] or par[a[i]]==k];r=np.zeros(K);r[ok]=H[i,ok];o=np.argsort(-r)[:2];H2[i]=0;H2[i,o]=r[o]/r[o].sum()
    return H2
# ---------------------------------------------------------------- moves: turn(name)->(x,y,z degrees), shift(name)->offset, at time t of clip c
TAU=2*np.pi;sn,cs=np.sin,np.cos
def key(t,*k):
    """smooth path through (time,value) pairs"""
    for(a,x),(b,y) in zip(k,k[1:]):
        if t<=b:
            s=np.clip((t-a)/(b-a),0,1);return x+(y-x)*s*s*(3-2*s)
    return k[-1][1]
LEN={'mini':dict(idle=(1.6,1),walk=(.8,1),attack=(.96,0),hit=(.33,0),death=(.9,0)),'beast':dict(idle=(2.4,1),walk=(.8,1),attack=(.8,0),attack2=(.8,0),die=(.9,0))}
def pose(n,c,t,L):
    """turns and shifts of every bone at one moment"""
    R={};T={};p=t/L*TAU;kind='mini'if S[n][0].startswith('mini')else'beast'
    hit=.38 if kind=='mini'else .27;W0=lambda*k:key(t,*k)
    if n=='siege':
        if c=='walk':
            for i in range(4):R[f'Wheel{i}']=(t/L*180,0,0)
            T['Chest']=(0,.012*sn(p*2),0);R['Chest']=(1.2*sn(p),0,1.2*cs(p))
        if c=='idle':T['Barrel']=(0,.004*sn(p),0)
        if c=='attack':k=W0((0,0),(.3,-.35),(.38,1),(.62,.55),(.96,0));T['Barrel']=(0,-.015*k,-.1*k);R['Barrel']=(-9*max(0,k),0,0);R['Chest']=(-5*max(0,k),0,0);T['Chest']=(0,0,-.05*max(0,k))
        if c=='death':
            k=W0((0,0),(.35,1),(.9,1));R['Chest']=(9*k,0,-13*k);T['Chest']=(0,-.12*k,0);R['Barrel']=(28*k,10*k,0)
            for i in range(4):s=-1 if i<2 else 1;R[f'Wheel{i}']=(0,0,-s*W0((0,0),(.25+.08*i,62),(.6+.07*i,78),(.9,78)));T[f'Wheel{i}']=(s*.12*k,-.13*k,0)
        return R,T
    if n in('melee','ranged','guardian','colossus','mosswood'):
        big=n in('colossus','mosswood');g=n=='guardian'
        def add(b,x=0,y=0,z=0):a=R.get(b,(0,0,0));R[b]=(a[0]+x,a[1]+y,a[2]+z)
        if n=='colossus':add('Halo',0,0,0);R['Halo']=('disc',t/L*45 if c in('idle','walk') else 0)
        if c=='idle':
            b=sn(p);add('Chest',1.6*b,0,0);add('Head',-1.2*b,3*sn(p+1),0);T['Pelvis']=(0,.006*b-.004,0);add('UpperArm-1',0,0,-1.8*b);add('UpperArm1',0,0,1.8*b)
        if c=='walk':
            a=(24 if big else 30)*(.62 if n=='ranged'else 1)
            for s,f in(('-1',0),('1',np.pi)):q=sn(p+f);add('Thigh'+s,-a*q);add('Shin'+s,a*1.25*max(0,cs(p+f)));add('Foot'+s,a*.4*q-a*.5*max(0,cs(p+f)))
            T['Pelvis']=(.012*sn(p),.02*np.abs(cs(p))-.012,0);add('Pelvis',3,5*sn(p),2.5*sn(p));add('Chest',3 if not big else 5,-9*sn(p),-2*sn(p));add('Head',-4,4*sn(p),0);k=.35 if n=='ranged'else .55
            if g:add('Arms',4*cs(2*p),6*sn(p),0)
            else:add('UpperArm-1',a*k*sn(p)*(1.3 if big else 1));add('UpperArm1',-a*(k if big else .18)*sn(p)*(1.3 if big else 1));add('Forearm-1',-6)
        if c in('attack','attack2'):
            h=hit;a=W0((0,0),(h*.62,-1),(h,1),(h+.16,.85),(L,0));w=min(0,a);b=max(0,a)
            if n=='melee':add('Chest',-6*w*-1+10*b,30*w*-1*-1-38*b*-1,0);add('UpperArm-1',95*w-55*b,0,-18*b);add('Forearm-1',-25*b+35*w);add('Head',0,22*-b,0);T['Pelvis']=(0,-.02*b,.05*b);add('Thigh-1',-14*b);add('Thigh1',14*b);add('UpperArm1',12*b)
            if n=='ranged':add('Chest',7*w+9*b,-8*b);add('UpperArm1',30*w-38*b);add('Weapon',14*w+26*b);add('UpperArm-1',-40*b+10*w,0,-10*b);T['Pelvis']=(0,.012*-w,.025*b)
            if g:add('Chest',-5*-w+12*b,-26*-w+34*b);add('Arms',28*w+22*b,-34*-w+46*b,0);T['Pelvis']=(0,-.025*b,.05*b);add('Head',0,-20*b);add('Thigh-1',-14*b);add('Thigh1',14*b)
            if n=='colossus':
                if c=='attack':add('Chest',12*w+22*b,-16*w*-1+18*b);add('UpperArm-1',125*w-38*b,0,-12*w);add('Forearm-1',30*w-18*b);add('UpperArm1',18*w+20*b);T['Pelvis']=(0,-.03*b,.03*b)
                else:add('Chest',8*b,34*-w*-1-34*b+68*0);add('UpperArm1',40*w*-1-70*b,0,14*b);add('Forearm1',-50*-w-10*b);T['Pelvis']=(0,-.02*b,.03*b)
            if n=='mosswood':
                if c=='attack':
                    add('Chest',16*w+26*b)
                    for s,k in(('-1',-1),('1',1)):add('UpperArm'+s,115*w-42*b,0,k*10*b);add('Forearm'+s,35*w)
                    T['Pelvis']=(0,-.04*b,.02*b)
                else:add('Chest',10*b,-26*-w+40*b*-1*-1);add('UpperArm-1',45*-w-62*b,0,-14*b);add('Forearm-1',-30*b);T['Pelvis']=(0,-.02*b,.03*b)
        if c=='hit':a=sn(np.clip(t/L,0,1)*np.pi);add('Chest',-14*a,8*a);add('Head',-8*a)
        if c in('death','die'):
            a=W0((0,0),(.18,.25),(.62,1),(.74,.95),(L,1));add('Pelvis',-82*a,0,8*a);T['Pelvis']=(0,-.27*a*(1.05 if big else 1),-.12*a);add('Chest',-6*a);add('Head',-10*a)
            for s,k in(('-1',-1),('1',1)):
                if not g:add('UpperArm'+s,20*a,0,k*48*a)
                add('Thigh'+s,-20*a);add('Shin'+s,35*a)
        return R,T
    if n in('crab','tidal'):
        N=9 if n=='crab'else 11;half=4 if n=='crab'else 6
        def legs(sw,li,ph,f=1):
            for i in range(N):
                r=i<half;s=-1 if r else 1;q=ph*f+(i if r else i-half+1)*np.pi+(0 if r else 0);R[f'leg{i}']=(0,sw*sn(q)*-s*-1,s*li*max(0,cs(q)));R[f'leg{i}b']=(0,0,-s*li*.5*max(0,cs(q)))
        def claws(o,x=0,both=1):
            for k,s in(('R',-1),('L',1)):
                if both==1 or both==k:R['arm'+k]=(x,s*o,0);R['claw'+k]=(x*.6,-s*o*1.2,0)
        tail=lambda a,b:[R.__setitem__(f'tail{i}',(b*(1+i*.4),a*sn(p-i*.9),0)) for i in range(3)] if n=='tidal'else None
        if c=='idle':T['hips']=(0,.012*sn(p),0);claws(4*sn(p),2*sn(p+1));tail(6,0);legs(0,1.2,p)
        if c=='walk':legs(17,20,p);T['hips']=(0,.015*np.abs(sn(p)),0);R['hips']=(0,2.5*sn(p),2*sn(p));claws(5*sn(p),-4);tail(9,-2)
        if c in('attack','attack2'):
            a=W0((0,0),(.16,-1),(.27,1),(.42,.8),(L,0));w=min(0,a);b=max(0,a)
            if n=='tidal'and c=='attack2':
                for i in range(3):R[f'tail{i}']=(18*w*-1*-1-0*b,(-14 if i<2 else -20)*w+(30 if i<2 else 34)*b,0)
                T['hips']=(0,0,.05*b)
            else:claws(-26*w*-1*-1-22*b,38*w+10*b,1 if c=='attack'else'R');T['hips']=(0,-.03*b-.05*w,.16*b+.06*w);R['hips']=(6*w+7*b,0,0)
        if c=='die':
            a=W0((0,0),(.2,-.12),(.55,1),(L,1));T['hips']=(0,-(.3 if n=='crab'else .22)*max(a,0)+.05*max(0,-a),0);R['hips']=(0,0,9*a)
            for i in range(N):s=-1 if i<half else 1;R[f'leg{i}']=(0,0,s*42*a);R[f'leg{i}b']=(0,0,-s*60*a)
            claws(-14*a,22*a)
        return R,T
    # on four feet, and the dragon who never lands
    fly=n=='frostwing';tl=[f'tail{i}'for i in range(4 if fly else{'rift':3}.get(n,2))]
    def tail(a,b=0,ph=0):
        for i,k in enumerate(tl):R[k]=(b+a*.5*sn(p*1-i*.8+ph),a*sn(p-i*.8+ph+1),0)
    if fly:
        f=p*2 if c in('idle','walk')else t/.8*TAU
        flap=lambda a,up=0:[(R.__setitem__('wing'+k,(0,0,s*(a*sn(f)+up))),R.__setitem__('wing2'+k,(0,0,s*a*.75*sn(f-.9)))) for k,s in(('R',-1),('L',1))]
        if c in('idle','walk'):flap(17 if c=='idle'else 24,-6);T['in']=(0,.03*sn(f+2.2)+.02,0);tail(6);R['neck']=(3*sn(p),4*sn(p+.6),0);R['head']=(-3*sn(p-.5),2*sn(p),0);[R.__setitem__(k,(6*sn(p+i)+(8 if c=='walk'else 0),0,0)) for i,k in enumerate(('fR','fL','bR','bL'))];R['in']=((9 if c=='walk'else 0),0,0)
        if c in('attack','attack2'):
            a=W0((0,0),(.15,-1),(.27,1),(.45,.75),(L,0));w=min(0,a);b=max(0,a);T['in']=(0,.05*-w,.1*b+.05*w);R['in']=(14*w*1+8*b,0,0);R['neck']=(24*w+18*b,0,0);R['head']=(12*w+6*b,0,0);up=26*w*-1-30*b
            for k,s in(('R',-1),('L',1)):R['wing'+k]=(0,0,s*up);R['wing2'+k]=(0,0,s*up*.5)
            if c=='attack2':R['fR']=(34*w-52*b,0,0);R['fL']=(20*w-52*b,0,0);R['fR2']=(-20*b,0,0)
            tail(5)
        if c=='die':
            a=W0((0,0),(.2,.1),(.7,1),(L,1));T['in']=(0,-.17*a,0);R['in']=(10*a,0,14*a)
            for k,s in(('R',-1),('L',1)):R['wing'+k]=(0,0,-s*48*a);R['wing2'+k]=(0,0,-s*16*a)
            R['neck']=(22*a,20*a,0);R['tail0']=(24*a,0,0);R['tail1']=(-14*a,0,0)
        return R,T
    hv=n in('cinder','sporeback')
    if c=='idle':b=sn(p);R['chest']=(1.2*b,0,0);R['head']=(-2*b+2,4*sn(p+1),0);T['hips']=(0,.006*b,0);tail(7)
    if c=='walk':
        a={'rift':30,'cinder':25}.get(n,20);T['hips']=(0,.022*sn(2*p+1),0);R['hips']=(2.2*sn(2*p),0,2.5*sn(p));R['chest']=(-3*sn(2*p),4*sn(p),0);R['head']=(3*sn(2*p+1),0,0);tail(9)
        for k,f in(('fR',0),('bL',.5),('fL',np.pi),('bR',np.pi+.5)):R[k]=(-a*sn(p+f),0,0);R[k+'2']=(a*1.1*max(0,cs(p+f)),0,0)
    if c in('attack','attack2'):
        a=W0((0,0),(.15,-1),(.27,1),(.42,.8),(L,0));w=min(0,a);b=max(0,a);T['hips']=(0,-.03*b,.16*b+.09*w)
        if n=='rift'and c=='attack2':
            R['hips']=(4*b,0,0);R['tail0']=(-20*w*-1+14*b,0,0);R['tail1']=(-14*-w+30*b,0,0);R['tail2']=(-16*-w+36*b,0,0);R['head']=(10*b,0,0)
        elif n=='rift':R['hips']=(14*w,0,0);R['chest']=(12*w+8*b,0,0);R['fR']=(-46*-w-34*b,0,0);R['fR2']=(-20*-w,0,0);R['fL']=(-20*-w-14*b,0,0);R['head']=(-10*-w+12*b,0,0);tail(5)
        else:
            sd=1 if c=='attack'else-1;R['head']=(26*-w-24*b,sd*(-16*-w+20*b),sd*12*b);R['chest']=(8*-w-7*b,sd*5*b,0);R['hips']=(3*-w,0,0);tail(5)
            for k in('fR','fL','bR','bL'):R[k]=(-12*b-10*w,0,0)
    if c=='die':
        a=W0((0,0),(.18,-.1),(.6,1),(.72,.93),(L,1));wd={'rift':.13,'cinder':.24,'sporeback':.28}[n];R['in']=(0,0,82*a);T['in']=(0,wd*max(0,a),0)
        for i,k in enumerate(('fR','fL','bR','bL')):R[k]=((-18 if k[0]=='f'else 18)*a,0,-10*a);R[k+'2']=(22*a,0,0)
        R['head']=(16*a,0,0);tail(3)
    return R,T
def quat(m):
    from scipy.spatial.transform import Rotation as Q;q=Q.from_matrix(m).as_quat();return q
def rig(n):
    out,_,_,K,yaw,mid=S[n];z=np.load(W+n+'_lo.npz');V=z['v'];B,M=rigs(n);vm=z['vm'];base=np.zeros((vm.max()+1,3));base[vm]=V;H=weights(n,base,z['q'],B,M)[vm]
    names=[b[0]for b in B];par=[names.index(b[1])if b[1]else -1 for b in B];Y=rot('y',yaw);f=lambda p:((np.atleast_2d(A(p,float))-A(mid))@Y.T)*K
    drop=.2 if n=='frostwing'else 0
    HP=np.array([f(b[2])[0] if i>0 or 1 else 0 for i,b in enumerate(B)]);HP[0]=0
    if B[1][0]=='in':HP[1]=0
    X=f(V);NN=z['n']@Y.T;kind='mini'if out.startswith('mini')else'beast';clips={}
    def local(b,r,nn):
        if r[0]=='disc':
            from scipy.spatial.transform import Rotation as Q;return Q.from_rotvec(np.radians(r[1])*nn).as_matrix()
        return rot('y',r[1])@rot('x',r[0])@rot('z',r[2])
    nn=getattr(rigs,'n',A([0,0,1.]))
    for c,(L,loop) in LEN[kind].items():
        if n=='colossus'and c in('idle','walk'):L={'idle':3,'walk':1.1}[c]
        if n=='mosswood'and c=='walk':L=1.05
        if n in('sporeback',)and c=='walk':L=.95
        F=int(round(L*24));Rt=[];Tt=[]
        for i in range(F+1):
            R,T=pose(n,c,i/F*L,L);Rt.append([local(b,R[b],nn)if b in R else np.eye(3) for b in names]);Tt.append([A(T.get(b,(0,0,0)))*K for b in names])
        clips[c]=(np.linspace(0,L,F+1),np.array(Rt),np.array(Tt))
    np.savez(W+n+'_rig.npz',X=X,H=H,HP=HP,par=par,names=names,u=z['u'],i=z['i'],**{f'{c}_R':v[1]for c,v in clips.items()},**{f'{c}_T':v[2]for c,v in clips.items()})
    # ---- file
    bin=b'';bv=[];ac=[]
    def add(a,ty,ct,norm=0):
        nonlocal bin;bv.append({'buffer':0,'byteOffset':len(bin),'byteLength':a.nbytes});e={'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':ty}
        if ct==5126 and ty in('VEC3','SCALAR'):e['min']=np.atleast_1d(a.min(0)).tolist();e['max']=np.atleast_1d(a.max(0)).tolist()
        if norm:e['normalized']=True
        ac.append(e);bin+=a.tobytes()+b'\0'*(-a.nbytes%4);return len(ac)-1
    o=np.argsort(-H,1)[:,:4];w=np.take_along_axis(H,o,1);w[w<1e-4]=0;w/=w.sum(1,keepdims=True);o=np.where(w>0,o,0);f4=lambda a:np.ascontiguousarray(a.astype('<f4'));uvs=z['u'].copy()
    pr={'attributes':{'POSITION':add(f4(X),'VEC3',5126),'NORMAL':add(f4(NN),'VEC3',5126),'TEXCOORD_0':add(f4(uvs),'VEC2',5126),'JOINTS_0':add(np.ascontiguousarray(o.astype('<u2')),'VEC4',5123),'WEIGHTS_0':add(f4(w),'VEC4',5126)},'indices':add(z['i'].astype('<u4').reshape(-1,1),'SCALAR',5125)}
    ib=np.tile(np.eye(4),(len(B),1,1));ib[:,3,:3]=-HP;ibm=add(f4(ib.reshape(-1,16)),'MAT4',5126);nodes=[]
    for i,b in enumerate(names):
        d={'name':'root'if b=='Root'and kind=='beast'else b,'translation':(HP[i]-(HP[par[i]]if par[i]>=0 else 0)).tolist()};ch=[k for k in range(len(B))if par[k]==i]
        if ch:d['children']=ch
        nodes.append(d)
    nodes.append({'name':'body_mesh','mesh':0,'skin':0});m=len(nodes)-1
    if kind=='mini':nodes.append({'name':'Armature','children':[0,m]});nodes.append({'name':'ground'});top=[m+1,m+2]
    else:top=[0,m]
    an=[]
    for c,(t,R,T) in clips.items():
        sm=[];chn=[];ti={}
        def put(node,path,keep,val,ty):
            k=tuple(keep)
            if k not in ti:ti[k]=add(f4(t[list(keep)]).reshape(-1,1),'SCALAR',5126)
            sm.append({'input':ti[k],'output':add(f4(val[list(keep)]),ty,5126)});chn.append({'sampler':len(sm)-1,'target':{'node':node,'path':path}})
        def thin(v,tol):
            keep={0,len(t)-1};st=[(0,len(t)-1)]
            while st:
                a,b=st.pop()
                if b-a<2:continue
                k=((t[a+1:b]-t[a])/(t[b]-t[a]))[:,None];e=np.abs(v[a]*(1-k)+v[b]*k-v[a+1:b]).max(1);i=e.argmax()
                if e[i]>tol:keep.add(a+1+i);st+=[(a,a+1+i),(a+1+i,b)]
            return sorted(keep)
        for i in range(len(B)):
            q=quat(R[:,i]);
            for k in range(1,len(q)):
                if q[k]@q[k-1]<0:q[k]*=-1
            put(i,'rotation',thin(q,.004),q,'VEC4');p=T[:,i]+A(nodes[i]['translation'])
            if np.abs(T[:,i]).max()>1e-5 or any(np.abs(v[2][:,i]).max()>1e-5 for v in clips.values()):put(i,'translation',thin(p,.004),p,'VEC3')
        an.append({'name':c,'samplers':sm,'channels':chn})
    J=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':top}],'nodes':nodes,'meshes':[{'name':out,'primitives':[pr]}],'skins':[{'joints':list(range(len(B))),'inverseBindMatrices':ibm}],'animations':an,'buffers':[{'byteLength':len(bin)}],'bufferViews':bv,'accessors':ac}).encode();J+=b' '*(-len(J)%4)
    open(OUT+f'Models/{out}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(bin))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(bin),0x4E4942)+bin);print(n,'->',out,len(X),len(bin)//1024,'KB',X.min(0).round(2),X.max(0).round(2),flush=True)
if __name__=='__main__':
    a=sys.argv[1:];only='rig'in a;a=[x for x in a if x!='rig']or list(S)
    for n in a:
        if not only:bake(n)
        rig(n)
