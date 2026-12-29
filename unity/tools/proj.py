# paints the model with the very pictures it was made from: front, back and sides, each where it looks at the surface
import sys,os,numpy as np,cv2
id=sys.argv[1];turn=float(sys.argv[2]) if len(sys.argv)>2 else 0;S=2048;V=1400
z=np.load(f'{id}_hi.npz');P,N,U,I=z['P'].astype(np.float32),z['N'],z['U'],z['I'].reshape(-1,3)
if turn:
    c,s=np.cos(turn),np.sin(turn);R=np.array([[c,0,s],[0,1,0],[-s,0,c]],np.float32);P=P@R.T;N=N@R.T
rng=np.random.default_rng(1)
def bary(k):
    a=rng.random((k,2));m=a.sum(1)>1;a[m]=1-a[m];return np.c_[1-a.sum(1),a].astype(np.float32)
BC=np.vstack([np.eye(3,dtype=np.float32),[[1/3]*3],[[.5,.5,0],[0,.5,.5],[.5,0,.5]],bary(17)])
# where every point of the picture lies on the body
tp=np.zeros((S,S,3),np.float32);tn=np.zeros((S,S,3),np.float32);cn=np.zeros((S,S),np.float32)
for b in BC:
    u=b@U[I].transpose(1,0,2).reshape(3,-1) if 0 else (U[I]*b[None,:,None]).sum(1);p=(P[I]*b[None,:,None]).sum(1);n=(N[I]*b[None,:,None]).sum(1)
    q=np.clip((u[:,1]*S).astype(int),0,S-1)*S+np.clip((u[:,0]*S).astype(int),0,S-1)
    for k in range(3):tp[...,k]+=np.bincount(q,p[:,k],S*S).reshape(S,S);tn[...,k]+=np.bincount(q,n[:,k],S*S).reshape(S,S)
    cn+=np.bincount(q,minlength=S*S).reshape(S,S)
have=cn>0;tp[have]/=cn[have][:,None];tn/=np.maximum(np.linalg.norm(tn,axis=2,keepdims=True),1e-9)
base=cv2.resize(cv2.imread(f'{id}_d.png'),(S,S),interpolation=cv2.INTER_AREA)
C=base.reshape(-1,3)
lo,hi=P.min(0),P.max(0);H=hi[1]-lo[1]
views={0:lambda p:(p[...,0],p[...,2]),1:lambda p:(-p[...,2],p[...,0]),2:lambda p:(-p[...,0],-p[...,2]),3:lambda p:(p[...,2],-p[...,0])}
# view: across, towards the eye. picture 1 shows him facing right, 3 facing left
views[1]=lambda p:(p[...,2],-p[...,0]);views[3]=lambda p:(-p[...,2],p[...,0])
acc=np.zeros((S,S,3),np.float32);wt=np.zeros((S,S),np.float32);dbg=[]
def smooth(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
for v,f in views.items():
    fn=f'{id}_{v}.jpg'
    if not os.path.exists(fn):continue
    im=cv2.imread(fn);k0=V/(H*1.12);mid=(lo+hi)/2
    def pix(p):
        x,d=f(p);cx,_=f(mid);return (x-cx)*k0+V/2,V/2-(p[...,1]-mid[1])*k0,d
    zb=np.full(V*V,-1e9,np.float32);co=np.zeros((V*V,3),np.uint8)
    for b in BC[:14]:
        p=(P[I]*b[None,:,None]).sum(1);x,y,d=pix(p);q=y.astype(int)*V+x.astype(int);u=(U[I]*b[None,:,None]).sum(1);t=np.clip((u[:,1]*S).astype(int),0,S-1)*S+np.clip((u[:,0]*S).astype(int),0,S-1)
        o=np.argsort(d);q,d,t=q[o],d[o],t[o];m=d>zb[q];zb[q[m]]=d[m];co[q[m]]=C[t[m]]
        m=np.isclose(zb[q],d);co[q[m]]=C[t[m]]
    zb=zb.reshape(V,V);mk=(zb>-1e8).astype(np.uint8);z2=cv2.dilate(zb,np.ones((3,3)));zb=np.where(mk>0,zb,z2);mk=(zb>-1e8).astype(np.uint8);rd=co.reshape(V,V,3);rd=np.where((rd.sum(2)>0)[...,None],rd,cv2.medianBlur(rd,3))
    # the figure in the picture: what differs from the plain ground
    g=im.astype(np.float32);bgx=cv2.GaussianBlur(np.linspace(0,1,8)[None].astype(np.float32),(1,1),0);
    gc=np.full(im.shape[:2],cv2.GC_PR_BGD,np.uint8);hs,ws=im.shape[:2]
    small=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA);edge=np.r_[small[:, :14].reshape(-1,3),small[:, -14:].reshape(-1,3)].astype(float)
    yy,xx=np.mgrid[0:512,0:512]/512;Q=np.stack([np.ones_like(xx),xx,yy,yy*yy],2);es=np.r_[Q[:, :14].reshape(-1,4),Q[:, -14:].reshape(-1,4)];bg=Q@np.linalg.lstsq(es,edge,rcond=None)[0];df=np.abs(small-bg).max(2)
    gm=np.where(df>38,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8);gm[:, :10]=0;gm[:, -10:]=0;gm[df>90]=1;cv2.grabCut(small,gm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);fg=((gm==1)|(gm==3)).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(fg);fg=(lb==1+st[1:,4].argmax()).astype(np.uint8)
    ys=np.where(fg.any(1))[0];xs=np.where(fg.any(0))[0];ya,yb=ys[0]*hs/512,(ys[-1]+1)*hs/512;xa,xb=xs[0]*ws/512,(xs[-1]+1)*ws/512
    my=np.where(mk.any(1))[0];mx=np.where(mk.any(0))[0]
    # best scale and shift by overlap
    fs=cv2.resize(fg*255,(ws,hs)).astype(np.uint8);best=(-1,)
    k1=(yb-ya)/(my[-1]-my[0]+1);cx=(xa+xb)/2;cy=(ya+yb)/2
    def warp(k,tx,ty,src,fl=cv2.INTER_LINEAR):
        M=np.array([[1/k,0,V/2-(cx+tx)/k],[0,1/k,V/2-(cy+ty)/k]],np.float32);return cv2.warpAffine(src,M,(V,V),flags=fl,borderMode=cv2.BORDER_REPLICATE)
    st=[1,0,0];step=[.03,12,12]
    def score(q):
        w=warp(k1*q[0],q[1],q[2],fs,cv2.INTER_NEAREST)>127;return (w&(mk>0)).sum()/((w|(mk>0)).sum())
    b=score(st)
    while step[0]>.001:
        imp=False
        for i in range(3):
            for s in(1,-1):
                q=list(st);q[i]+=s*step[i];c=score(q)
                if c>b:b,st,imp=c,q,True
        if not imp:step=[a/2 for a in step]
    k=k1*st[0];pic=warp(k,st[1],st[2],im,cv2.INTER_AREA);
    # the same marks found in both: a finer fit, free to stretch each way
    AF=np.array([[1,0,0],[0,1,0]],np.float64);sf=cv2.SIFT_create(9000,contrastThreshold=.012);ka,da=sf.detectAndCompute(cv2.cvtColor(rd,cv2.COLOR_BGR2GRAY),mk*255);kb,db=sf.detectAndCompute(cv2.cvtColor(pic,cv2.COLOR_BGR2GRAY),None)
    mt=[a for a,b2 in cv2.BFMatcher().knnMatch(da,db,k=2) if a.distance<.8*b2.distance];pa=np.float32([ka[a.queryIdx].pt for a in mt]);pb=np.float32([kb[a.trainIdx].pt for a in mt])
    if len(pa)>12:
        q=np.linalg.norm(pa-pb,axis=1)<170;R2,inl=cv2.estimateAffine2D(pa[q],pb[q],ransacReprojThreshold=9,maxIters=20000)
        if R2 is not None and inl.sum()>10 and abs(R2[0,0]-1)<.2 and abs(R2[1,1]-1)<.2 and abs(R2[0,1])<.08:AF=R2
        print('marks',int(inl.sum()),'of',int(q.sum()),AF.round(3).tolist())
    pic=cv2.warpAffine(pic,AF,(V,V),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
    # small shifts: the painted model against the picture
    ga=cv2.cvtColor(rd,cv2.COLOR_BGR2GRAY);gb=cv2.cvtColor(pic,cv2.COLOR_BGR2GRAY);cl=cv2.createCLAHE(3,(8,8));ga=np.where(mk>0,cl.apply(ga),128).astype(np.uint8);wm=cv2.warpAffine(warp(k,st[1],st[2],fs),AF,(V,V),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)>127;gb=np.where(wm,cl.apply(gb),128).astype(np.uint8)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);dis.setFinestScale(1);dis.setVariationalRefinementAlpha(40);fl=dis.calc(ga,gb,None);fl=cv2.GaussianBlur(cv2.medianBlur(fl,5),(0,0),5);mg=np.linalg.norm(fl,axis=2);lim=22;fl*=np.minimum(1,lim/np.maximum(mg,1e-6))[...,None]
    gx,gy=np.meshgrid(np.arange(V,dtype=np.float32),np.arange(V,dtype=np.float32));
    # sample straight from the full picture
    x,y,d=pix(tp);xi=x.astype(np.float32);yi=y.astype(np.float32);f0=cv2.remap(fl.astype(np.float32),xi,yi,cv2.INTER_LINEAR);xa_,ya_=xi+f0[...,0],yi+f0[...,1];X=(AF[0,0]*xa_+AF[0,1]*ya_+AF[0,2]-V/2)*k+cx+st[1];Y=(AF[1,0]*xa_+AF[1,1]*ya_+AF[1,2]-V/2)*k+cy+st[2]
    cs=cv2.remap(im,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC);dist=cv2.distanceTransform((fs>127).astype(np.uint8),cv2.DIST_L2,5);inn=cv2.remap(dist,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR)
    dz=cv2.remap(cv2.erode(np.where(zb<-1e8,zb.max(),zb).astype(np.float32),np.ones((3,3))),xi,yi,cv2.INTER_LINEAR);vis=smooth(.02,.006,(dz-d)/H*1.9)
    e=np.zeros_like(tn);_,fc=f(tn);w=smooth(.18,.62,fc)**1.5*vis*smooth(1.5,7,inn)*(1.0 if v in(0,2) else .55);w=np.where(have,w,0)
    if v in(1,3):w*=1-.85*smooth(.25,.6,views[0](tn)[1])  # the front picture owns the face
    acc+=cs.astype(np.float32)*w[...,None];wt+=w;print('view',v,'fit',round(float(b),3),'flow',round(float(mg[mk>0].mean()),1),'share',round(float((w>.3).sum()/have.sum()),2));dbg.append(np.hstack([rd,pic]))
own=acc/np.maximum(wt,1e-6)[...,None];a=smooth(.05,.5,wt)
# the rest keeps the maker's paint, brought to the same tones by looking near it in space
from scipy.spatial import cKDTree
bf=base.astype(np.float32);good=(wt>.6)&have;ids=np.flatnonzero(good.ravel());ids=rng.choice(ids,min(60000,len(ids)),replace=False)
feat=lambda q:np.c_[tn.reshape(-1,3)[q]*1.2,tp.reshape(-1,3)[q]*9/H*2,bf.reshape(-1,3)[q]/255*3.2]
tr=cKDTree(feat(ids));need=np.flatnonzero((have&(a<.999)).ravel());dd,nn=tr.query(feat(need),k=8);ww=1/(dd+.05)**2;ww/=ww.sum(1,keepdims=True);gn=((own.reshape(-1,3)[ids]-bf.reshape(-1,3)[ids])[nn]*ww[...,None]).sum(1);fix=bf.reshape(-1,3).copy();fix[need]+=np.clip(gn,-45,45)*(1-smooth(.45,1.1,dd[:,0]))[:,None];fix=fix.reshape(S,S,3)
out=np.clip(own*a[...,None]+fix*(1-a[...,None]),0,255).astype(np.uint8)
# past the seams
h8=have.astype(np.uint8);o=out.copy();o[~have]=0;m=h8.copy()
for _ in range(10):
    s=cv2.blur(o.astype(np.float32)*m[...,None],(3,3));c=cv2.blur(m.astype(np.float32),(3,3));t=(m==0)&(c>0);o[t]=(s[t]/c[t][:,None]).astype(np.uint8);m[t]=1
o=np.where((m>0)[...,None],o,base);cv2.imwrite(f'{id}_p.png',o);np.savez(f'{id}_uv.npz',tp=tp,tn=tn,have=have,wt=wt);cv2.imwrite(f'{id}_dbg.jpg',cv2.resize(np.vstack(dbg[:2]),None,fx=.5,fy=.5))
